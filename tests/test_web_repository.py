"""Recordings kept in the study's online repository (electrotag/web/repository.py; docs/admin_area.md, "The online
repository"): the study team links recordings by their files' share links or by the folder they were added from,
annotators receive the links of their own recordings only while the study setting is on, experts and administrators
ask for any recording's, a recording registered again from another file loses its link, and the links stay out of the
audit log."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from electrotag.app.eeg.events import OriginalEvents
from electrotag.config.settings import Settings, SettingsError, load_default_settings_dict
from electrotag.web import admin as admin_mod
from electrotag.web.errors import ApiError
from electrotag.web.manifest import FINGERPRINT_ROLE, SCHEMA, SCHEMA_VERSION, events_to_dict
from electrotag.web.repository import (
    check_url,
    folder_file_url,
    record_id,
    recording_paths,
    service_of,
)
from electrotag.web.service import StudyService
from electrotag.web.store import RECORD_ID_RE, RECORD_KINDS, User
from electrotag.web.store_files import FilesStore
from electrotag.web.study import WebStudy

ADMIN = User("ADMIN", "Study administrator", role="admin")
EXPERT = User("E01", "An expert", roles=("expert",))
ANNOTATOR = User("A01", "An annotator", role="annotator")
OTHER = User("A02", "Another annotator", role="annotator")
NEXTCLOUD = "https://cloud.example.ac.uk/s/Ab12Cd34Ef56Gh7"


def _manifest(rid: str, dataset_id: str = "", n: int = 1, fmt: str = "EDF") -> dict:
    ev = OriginalEvents(source="none", path=None, columns=[], rows=[])
    stem = rid.rsplit("/", 1)[-1].rsplit(".", 1)[0]
    files: dict = {"stem": stem, "path": rid}
    if fmt == "brainvision":
        base = rid.rsplit(".", 1)[0]
        files.update({"vhdr": rid, "vmrk": f"{base}.vmrk", "eeg": f"{base}.eeg"})
    return {"schema": SCHEMA, "schema_version": SCHEMA_VERSION, "recording_id": rid, "scope": "study",
            "file_name": rid.rsplit("/", 1)[-1], "format": fmt, "relative_path": rid, "files": files,
            "timing": {"sfreq": 250.0, "n_samples": 250 * 60}, "ch_names": ["Fp1", "Fp2", "Cz"],
            "hidden_channels": [], "channel_types": {}, "original_events": events_to_dict(ev),
            "fingerprint": {FINGERPRINT_ROLE: {"path": rid, "sha256": f"{n:064x}", "size": 1000 + n}},
            "power_line": {"hz": 50, "source": "eeg_json", "value": None},
            "registration": {"dataset_id": dataset_id, "registered_at": "2026-12-15T10:00:00+00:00",
                             "registered_by": "ADMIN", "retired": False}}


@pytest.fixture
def service(tmp_path: Path):
    folder = tmp_path / "study"
    WebStudy.init(folder, study_id="pilot", name="Pilot")
    store = FilesStore(folder)
    try:
        store.db.add_user("ADMIN", "password-1234", display_name="Study administrator", roles=["admin"])
        store.db.add_user("E01", "password-1234", display_name="An expert", roles=["expert"])
        store.db.add_user("A01", "password-1234", display_name="An annotator", roles=["annotator"])
        store.db.add_user("A02", "password-1234", display_name="Another annotator", roles=["annotator"])
    finally:
        store.close()
    store = FilesStore(folder)
    svc = StudyService(store)
    _admin(svc, "dataset_create", request_id=f"{1:032x}", dataset_id="youth", name="Youth", path_prefix="youth")
    store.add_manifest(_manifest("sub-001/eeg/sub-001_task-rest_eeg.edf", "", 1))
    store.add_manifest(_manifest("sub-002/eeg/sub-002_task-rest_eeg.vhdr", "", 2, "brainvision"))
    store.add_manifest(_manifest("youth/sub-003/eeg/sub-003_eeg.edf", "youth", 3))
    store.assign("A01", ["sub-001/eeg/sub-001_task-rest_eeg.edf", "sub-002/eeg/sub-002_task-rest_eeg.vhdr"])
    store.assign("A02", ["youth/sub-003/eeg/sub-003_eeg.edf"])
    yield svc
    store.close()


def _admin(svc: StudyService, op: str, **body: object) -> dict:
    return svc.call("admin", ADMIN, {"op": op, **body})


def _switch(svc: StudyService, on: bool) -> None:
    _admin(svc, "settings_update", settings={"loading": {"online_repository": on}})


def _links(svc: StudyService, user: User) -> dict[str, object]:
    return {i["recording_id"]: i["repository"] for i in svc.assignments(user)["items"]}


# ------------------------------------------------------------------------------------------- links and folders
def test_a_nextcloud_folder_share_gives_each_file_its_public_webdav_address() -> None:
    rel = "sub-001/eeg/sub-001_task-rest_eeg.edf"
    want = f"https://cloud.example.ac.uk/public.php/dav/files/Ab12Cd34Ef56Gh7/{rel}"
    for link in (NEXTCLOUD, f"{NEXTCLOUD}/", "https://cloud.example.ac.uk/index.php/s/Ab12Cd34Ef56Gh7",
                 f"{NEXTCLOUD}/download"):
        assert folder_file_url(link, rel) == want, link
    # installed below a path, and opened at a subfolder of the share
    assert folder_file_url("https://example.ac.uk/nextcloud/s/Ab12Cd34Ef56Gh7", "a.edf") == \
        "https://example.ac.uk/nextcloud/public.php/dav/files/Ab12Cd34Ef56Gh7/a.edf"
    assert folder_file_url(f"{NEXTCLOUD}?dir=/data/raw", "a.edf") == \
        "https://cloud.example.ac.uk/public.php/dav/files/Ab12Cd34Ef56Gh7/data/raw/a.edf"
    # its WebDAV address of a folder works too
    assert folder_file_url("https://cloud.example.ac.uk/public.php/dav/files/Ab12Cd34Ef56Gh7/data", "a b.edf") == \
        "https://cloud.example.ac.uk/public.php/dav/files/Ab12Cd34Ef56Gh7/data/a%20b.edf"


def test_any_other_folder_address_has_the_path_added_and_keeps_its_query() -> None:
    assert folder_file_url("https://store.example.org/eeg", "sub-01/x.edf") == "https://store.example.org/eeg/sub-01/x.edf"
    assert folder_file_url("https://acct.blob.core.windows.net/eeg/?sv=2024&sig=abc", "x.edf") == \
        "https://acct.blob.core.windows.net/eeg/x.edf?sv=2024&sig=abc"


@pytest.mark.parametrize("folder", ["https://www.dropbox.com/scl/fo/abc/xyz?rlkey=1", "https://1drv.ms/f/s!abc",
                                    "https://drive.google.com/drive/folders/abc"])
def test_folder_links_of_services_that_share_file_by_file_are_refused_with_the_reason(folder: str) -> None:
    with pytest.raises(ApiError, match="does not lead to the files inside it"):
        folder_file_url(folder, "x.edf")


@pytest.mark.parametrize("bad, why", [("", "empty"), ("http://cloud.example.org/s/abcdef", "not private"),
                                      ("ftp://example.org/x.edf", "not a web address"),
                                      ("https://me:pw@cloud.example.org/x.edf", "user name or password"),
                                      ("https://example.org/a b.edf", "space")])
def test_links_that_cannot_be_kept_are_refused_in_plain_words(bad: str, why: str) -> None:
    with pytest.raises(ApiError, match=why):
        check_url(bad)
    assert check_url("http://localhost:8123/x.edf") == "http://localhost:8123/x.edf"  # tests on this computer
    with pytest.raises(ApiError, match="not a path inside the folder"):
        folder_file_url(NEXTCLOUD, "../x.edf")


def test_services_are_told_apart_as_the_browser_tells_them() -> None:
    assert service_of(NEXTCLOUD) == "nextcloud"
    assert service_of("https://cloud.example.ac.uk/public.php/dav/files/Ab12Cd34Ef56Gh7/a.edf") == "nextcloud"
    assert service_of("https://www.dropbox.com/scl/fi/a/b.edf?rlkey=x") == "dropbox"
    assert service_of("https://contoso.sharepoint.com/:u:/g/x") == "sharepoint"
    assert service_of("https://store.example.org/eeg/a.edf") == "web"


def test_record_ids_suit_the_store_and_paths_lose_the_dataset_prefix() -> None:
    assert RECORD_ID_RE.match(record_id("set:training-1", "sub-01/eeg/" + "x" * 300))
    assert "repository_links" in RECORD_KINDS
    bv = _manifest("youth/sub-9/eeg/r.vhdr", "youth", 9, "brainvision")
    assert recording_paths(bv, "youth") == ["sub-9/eeg/r.vhdr", "sub-9/eeg/r.vmrk", "sub-9/eeg/r.eeg"]
    assert recording_paths(_manifest("a/b.edf"), "") == ["a/b.edf"]


# ------------------------------------------------------------------------------------------------ the setting
def test_the_setting_is_off_by_default_and_takes_only_true_or_false() -> None:
    d = load_default_settings_dict()
    assert d["loading"]["online_repository"] is False
    assert Settings.from_dict(d).online_repository is False
    d["loading"]["online_repository"] = "yes"
    with pytest.raises(SettingsError, match="online_repository must be true or false"):
        Settings.from_dict(d)


def test_switching_it_on_and_off_is_in_the_admin_area_and_audited(service: StudyService) -> None:
    _switch(service, True)
    assert _admin(service, "settings_get")["settings"]["loading"]["online_repository"] is True
    assert _admin(service, "repository_links_list")["enabled"] is True
    entry = _admin(service, "audit")["entries"][0]
    assert entry["op"] == "settings_update" and "online_repository" in json.dumps(entry)


# ------------------------------------------------------------------------------------------------ linking
def test_linking_by_folder_makes_each_recordings_addresses_and_annotators_get_their_own(service: StudyService) -> None:
    out = _admin(service, "repository_links_set", folder=NEXTCLOUD,
                 recording_ids=["sub-001/eeg/sub-001_task-rest_eeg.edf", "sub-002/eeg/sub-002_task-rest_eeg.vhdr",
                                "sub-404/eeg/missing.edf"])
    assert out["linked"] == ["sub-001/eeg/sub-001_task-rest_eeg.edf", "sub-002/eeg/sub-002_task-rest_eeg.vhdr"]
    assert out["skipped"] == [{"recording_id": "sub-404/eeg/missing.edf", "reason": "Not registered in study"}]
    dav = "https://cloud.example.ac.uk/public.php/dav/files/Ab12Cd34Ef56Gh7"
    # off: the study keeps the links, and annotators receive none
    assert _links(service, ANNOTATOR) == {"sub-001/eeg/sub-001_task-rest_eeg.edf": None,
                                          "sub-002/eeg/sub-002_task-rest_eeg.vhdr": None}
    _switch(service, True)
    got = _links(service, ANNOTATOR)
    assert got["sub-001/eeg/sub-001_task-rest_eeg.edf"] == {"links": [f"{dav}/sub-001/eeg/sub-001_task-rest_eeg.edf"]}
    assert got["sub-002/eeg/sub-002_task-rest_eeg.vhdr"] == {"links": [
        f"{dav}/sub-002/eeg/sub-002_task-rest_eeg.vhdr", f"{dav}/sub-002/eeg/sub-002_task-rest_eeg.vmrk",
        f"{dav}/sub-002/eeg/sub-002_task-rest_eeg.eeg"]}
    # another annotator, who has neither recording, receives no link of them
    assert _links(service, OTHER) == {"youth/sub-003/eeg/sub-003_eeg.edf": None}
    listed = {r["recording_id"]: r for r in _admin(service, "recordings_list")["recordings"]}
    assert listed["sub-001/eeg/sub-001_task-rest_eeg.edf"]["repository"]["n_files"] == 1
    assert listed["sub-002/eeg/sub-002_task-rest_eeg.vhdr"]["repository"]["service"] == "nextcloud"
    assert listed["youth/sub-003/eeg/sub-003_eeg.edf"]["repository"] is None


def test_a_dataset_with_a_path_prefix_is_linked_from_the_folder_it_was_added_from(service: StudyService) -> None:
    _switch(service, True)
    _admin(service, "repository_links_set", folder="https://store.example.org/youth-data/",
           recording_ids=["youth/sub-003/eeg/sub-003_eeg.edf"])
    assert _links(service, OTHER) == {"youth/sub-003/eeg/sub-003_eeg.edf": {
        "links": ["https://store.example.org/youth-data/sub-003/eeg/sub-003_eeg.edf"]}}


def test_links_pasted_file_by_file_are_kept_changed_and_taken_off(service: StudyService) -> None:
    _switch(service, True)
    rid = "sub-001/eeg/sub-001_task-rest_eeg.edf"
    link = "https://www.dropbox.com/scl/fi/abc/sub-001_task-rest_eeg.edf?rlkey=k&dl=0"
    assert _admin(service, "repository_links_set", items=[{"recording_id": rid, "links": [link]}])["linked"] == [rid]
    assert _links(service, ANNOTATOR)[rid] == {"links": [link]}
    listed = _admin(service, "repository_links_list")
    assert [(r["recording_id"], r["links"], r["how"], r["service"]) for r in listed["recordings"]] == \
        [(rid, [link], "files", "dropbox")]
    assert _admin(service, "repository_links_set", items=[{"recording_id": rid, "links": []}])["cleared"] == [rid]
    assert _links(service, ANNOTATOR)[rid] is None
    assert _admin(service, "repository_links_list")["recordings"] == []


def test_a_recording_registered_again_from_another_file_loses_its_link(service: StudyService) -> None:
    _switch(service, True)
    rid = "sub-001/eeg/sub-001_task-rest_eeg.edf"
    _admin(service, "repository_links_set", folder=NEXTCLOUD, recording_ids=[rid])
    service.store.add_manifest(_manifest(rid, "", 99))  # another file under the same ID
    assert _links(service, ANNOTATOR)[rid] is None
    listed = {r["recording_id"]: r for r in _admin(service, "recordings_list")["recordings"]}
    assert listed[rid]["repository"]["changed"] is True
    assert _admin(service, "repository_links_list")["recordings"][0]["changed"] is True
    _admin(service, "repository_links_set", folder=NEXTCLOUD, recording_ids=[rid])  # linked again
    assert _links(service, ANNOTATOR)[rid] is not None


def test_requests_that_cannot_be_used_are_refused(service: StudyService) -> None:
    with pytest.raises(ApiError, match="Give items"):
        _admin(service, "repository_links_set")
    with pytest.raises(ApiError, match="recording_ids must list"):
        _admin(service, "repository_links_set", folder=NEXTCLOUD, recording_ids=[])
    with pytest.raises(ApiError, match="at most 5 links"):
        _admin(service, "repository_links_set", items=[{"recording_id": "x", "links": [NEXTCLOUD] * 6}])
    with pytest.raises(ApiError, match="does not lead to the files"):
        _admin(service, "repository_links_set", folder="https://www.dropbox.com/scl/fo/a/b?rlkey=1",
               recording_ids=["sub-001/eeg/sub-001_task-rest_eeg.edf"])
    with pytest.raises(ApiError) as exc:
        service.call("admin", EXPERT, {"op": "repository_links_set", "folder": NEXTCLOUD, "recording_ids": ["x"]})
    assert exc.value.status == 403


def test_the_audit_log_names_the_recordings_and_host_but_never_the_links(service: StudyService) -> None:
    _admin(service, "repository_links_set", folder=NEXTCLOUD, recording_ids=["sub-001/eeg/sub-001_task-rest_eeg.edf"])
    entry = _admin(service, "audit")["entries"][0]
    assert entry["op"] == "repository_links_set"
    assert entry["summary"] == "Linked 1 recording to the online repository (cloud.example.ac.uk) in study"
    assert "Ab12Cd34Ef56Gh7" not in json.dumps(entry)
    # linking again with the same links changes nothing, and leaves no entry
    before = len(_admin(service, "audit")["entries"])
    again = _admin(service, "repository_links_set", folder=NEXTCLOUD,
                   recording_ids=["sub-001/eeg/sub-001_task-rest_eeg.edf"])
    assert again["linked"] == [] and again["unchanged"] == ["sub-001/eeg/sub-001_task-rest_eeg.edf"]
    assert len(_admin(service, "audit")["entries"]) == before
    assert "repository_links_list" in admin_mod.READ_ONLY and "repository_links_set" not in admin_mod.READ_ONLY


# -------------------------------------------------------------------------------------------- experts
def test_experts_and_administrators_ask_for_any_recordings_links_annotators_cannot(service: StudyService) -> None:
    rid = "youth/sub-003/eeg/sub-003_eeg.edf"
    _admin(service, "repository_links_set", folder="https://store.example.org/youth-data", recording_ids=[rid])
    off = service.call("expert", EXPERT, {"op": "repository_link_get", "recording_id": rid})
    assert off == {"enabled": False, "links": None}
    _switch(service, True)
    want = ["https://store.example.org/youth-data/sub-003/eeg/sub-003_eeg.edf"]
    for who in (EXPERT, ADMIN):
        assert service.call("expert", who, {"op": "repository_link_get", "recording_id": rid})["links"] == want
    # a reference set that uses the study's own recordings finds them in the study
    assert service.call("expert", EXPERT, {"op": "repository_link_get", "recording_id": rid,
                                           "scope": "set:training"})["links"] == want
    assert service.call("expert", EXPERT, {"op": "repository_link_get",
                                           "recording_id": "sub-001/eeg/sub-001_task-rest_eeg.edf"})["links"] is None
    with pytest.raises(ApiError) as exc:
        service.call("expert", ANNOTATOR, {"op": "repository_link_get", "recording_id": rid})
    assert exc.value.status == 403
