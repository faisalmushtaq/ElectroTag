"""Each recording's power-line frequency, which sets its notch filter (electrotag/app/eeg/power_line.py,
electrotag/web/power_line.py; docs/admin_area.md, "Power-line frequency"): read from the BIDS eeg.json, chosen by the
study team where it is missing, required before a recording is given to anyone, and found again for the recordings
registered before ElectroTag read it, which keep what was given out."""

from __future__ import annotations

import copy
from pathlib import Path

import pytest

from electrotag.app.eeg.events import OriginalEvents
from electrotag.app.eeg.power_line import parse_hz, power_line_from_sidecar, power_line_warning, usable_hz
from electrotag.web import admin as admin_mod
from electrotag.web.errors import ApiError
from electrotag.web.manifest import (
    FINGERPRINT_ROLE,
    SCHEMA,
    SCHEMA_VERSION,
    events_to_dict,
    manifest_head,
    power_line_hz,
    power_line_legacy,
    power_line_state,
    public_manifest,
)
from electrotag.web.manifest_check import ManifestProblem, _power_line
from electrotag.web.service import StudyService
from electrotag.web.store import User
from electrotag.web.store_files import FilesStore
from electrotag.web.study import WebStudy

ADMIN = User("ADMIN", "Study administrator", role="admin")
EXPERT = User("E01", "An expert", roles=("expert",))
ANNOTATOR = User("A01", "An annotator", role="annotator")
SIDECAR_SHA = "ab" * 32
UNSET = object()


def _manifest(rid: str, dataset_id: str = "", n: int = 1, power_line: object = UNSET) -> dict:
    """A small study manifest made by hand; without ``power_line`` it is one registered before 1 December 2026."""
    ev = OriginalEvents(source="none", path=None, columns=[], rows=[])
    stem = rid.rsplit("/", 1)[-1].rsplit(".", 1)[0]
    m = {"schema": SCHEMA, "schema_version": SCHEMA_VERSION, "recording_id": rid, "scope": "study",
         "file_name": rid.rsplit("/", 1)[-1], "format": "EDF", "relative_path": rid,
         "files": {"stem": stem, "path": rid, "eeg_json_chain": [f"{rid.rsplit('/', 1)[0]}/{stem}_eeg.json"]},
         "timing": {"sfreq": 250.0, "n_samples": 250 * 60}, "ch_names": ["Fp1", "Fp2", "Cz"],
         "hidden_channels": [], "channel_types": {}, "original_events": events_to_dict(ev),
         "fingerprint": {FINGERPRINT_ROLE: {"path": rid, "sha256": f"{n:064x}", "size": 1000 + n},
                         "eeg_json": {"path": f"{rid.rsplit('/', 1)[0]}/{stem}_eeg.json", "sha256": SIDECAR_SHA,
                                      "size": 80}},
         "registration": {"dataset_id": dataset_id, "registered_at": "2026-11-16T10:00:00+00:00",
                          "registered_by": "ADMIN", "retired": False}}
    if power_line is not UNSET:
        m["power_line"] = power_line
    return m


KNOWN = {"hz": 60, "source": "eeg_json", "value": None}
MISSING = {"hz": None, "source": "none", "value": None}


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
    _admin(svc, "dataset_create", request_id=f"{1:032x}", dataset_id="youth", name="Youth low-density")
    _admin(svc, "dataset_create", request_id=f"{2:032x}", dataset_id="adults", name="Adults")
    store.add_manifest(_manifest("youth/sub-001.edf", "youth", 1, KNOWN))  # 60 Hz from its eeg.json
    store.add_manifest(_manifest("youth/sub-002.edf", "youth", 2, MISSING))  # none in its eeg.json
    store.add_manifest(_manifest("adults/sub-003.edf", "adults", 3))  # registered before: unchecked
    store.add_manifest(_manifest("adults/sub-004.edf", "adults", 4))  # registered before, given out already
    store.assign("A01", ["adults/sub-004.edf"])
    yield svc
    store.close()


def _admin(svc: StudyService, op: str, **body: object) -> dict:
    return svc.call("admin", ADMIN, {"op": op, **body})


def _refused(fn, code: str) -> ApiError:
    with pytest.raises(ApiError) as exc:
        fn()
    assert exc.value.code == code, (exc.value.code, exc.value.message)
    return exc.value


# ------------------------------------------------------------------ reading the sidecar
@pytest.mark.parametrize(("sidecar", "expected"), [
    ({"PowerLineFrequency": 50}, {"hz": 50, "source": "eeg_json", "value": None}),
    ({"PowerLineFrequency": 60.0}, {"hz": 60, "source": "eeg_json", "value": None}),
    ({}, {"hz": None, "source": "none", "value": None}),
    (None, {"hz": None, "source": "none", "value": None}),
    ({"PowerLineFrequency": None}, {"hz": None, "source": "none", "value": None}),
    ({"PowerLineFrequency": "50"}, {"hz": 50, "source": "eeg_json", "value": None}),
    ({"PowerLineFrequency": " 60.0 "}, {"hz": 60, "source": "eeg_json", "value": None}),
    ({"PowerLineFrequency": 55.5}, {"hz": 55.5, "source": "eeg_json", "value": "55.5", "confirmed": False}),
    ({"PowerLineFrequency": "49.9"}, {"hz": 49.9, "source": "eeg_json", "value": "49.9", "confirmed": False}),
    ({"PowerLineFrequency": 100}, {"hz": 100, "source": "eeg_json", "value": "100", "confirmed": False}),
    ({"PowerLineFrequency": "n/a"}, {"hz": None, "source": "none", "value": "n/a"}),
    ({"PowerLineFrequency": "50 Hz"}, {"hz": None, "source": "none", "value": "50 Hz"}),
    ({"PowerLineFrequency": 0}, {"hz": None, "source": "none", "value": "0"}),
    ({"PowerLineFrequency": -50}, {"hz": None, "source": "none", "value": "-50"}),
    ({"PowerLineFrequency": True}, {"hz": None, "source": "none", "value": "True"}),
    ({"PowerLineFrequency": [50]}, {"hz": None, "source": "none", "value": "an object or a list"}),
])
def test_the_frequency_is_read_from_the_eeg_json(sidecar: dict | None, expected: dict) -> None:
    assert power_line_from_sidecar(sidecar) == expected


def test_any_number_is_taken_as_it_is_and_one_other_than_50_or_60_is_flagged() -> None:
    assert usable_hz(50) == 50 and usable_hz(60.0) == 60 and usable_hz("50") == 50 and usable_hz(True) is None
    assert usable_hz(55) is None, "taken, but not used without the study team's confirmation"
    assert parse_hz("1e2") == 100 and parse_hz(".5") == 0.5 and parse_hz("49.95") == 49.95, "never rounded"
    assert parse_hz(10**400) is None and parse_hz("inf") is None and parse_hz(1001) is None and parse_hz("٥٠") is None
    assert power_line_warning({"PowerLineFrequency": 50}) is None
    assert power_line_warning({"PowerLineFrequency": "60"}) is None
    assert power_line_warning({}) is None
    assert power_line_warning({"PowerLineFrequency": 400}) == (
        "eeg.json gives a power-line frequency of 400, not 50 or 60 Hz: the study team confirms it in the admin area "
        "before the recording is given out")
    assert power_line_warning({"PowerLineFrequency": "n/a"}) == (
        "eeg.json gives a power-line frequency of n/a, which is not a frequency: choose the recording's power-line "
        "frequency in the admin area")


def test_the_manifest_says_where_each_recording_stands() -> None:
    known, missing, old = (_manifest("a/x.edf", power_line=KNOWN), _manifest("a/y.edf", power_line=MISSING),
                           _manifest("a/z.edf"))
    assert [power_line_state(m) for m in (known, missing, old)] == ["known", "missing", "unchecked"]
    assert [power_line_hz(m) for m in (known, missing, old)] == [60, None, None]
    assert [power_line_legacy(m) for m in (known, missing, old)] == [False, False, True]
    assert public_manifest(known)["power_line_hz"] == 60 and public_manifest(old)["power_line_hz"] is None
    head = manifest_head(missing)
    assert (head["power_line"], head["power_line_hz"], head["power_line_legacy"]) == ("missing", None, False)


def test_a_browser_registration_cannot_claim_the_study_teams_choice() -> None:
    assert _power_line({"hz": 50, "source": "admin"}) == {"hz": 50, "source": "eeg_json", "value": None}
    assert _power_line({"hz": None, "value": "n/a"}) == {"hz": None, "source": "none", "value": "n/a"}
    assert _power_line({"hz": 55, "value": "55", "confirmed": True}) == {
        "hz": 55, "source": "eeg_json", "value": "55", "confirmed": False}, "only the study team confirms"
    for bad in ({"hz": 0}, {"hz": True}, {"hz": "50"}, "50", {"hz": None, "value": 50}, {"hz": 5000}):
        with pytest.raises(ManifestProblem):
            _power_line(bad)


# ------------------------------------------------------------------ giving recordings out
def test_a_recording_is_given_to_no_one_until_its_frequency_is_known(service: StudyService) -> None:
    err = _refused(lambda: _admin(service, "assign", annotator_ids=["A02"],
                                  recording_ids=["youth/sub-001.edf", "youth/sub-002.edf"]), "power_line_unknown")
    assert err.extra["recording_ids"] == ["youth/sub-002.edf"] and "youth/sub-002.edf" in err.message
    assert service.store.assignments("A02") == [], "nothing is given when one of them is refused"
    out = _admin(service, "assign", annotator_ids=["A02"], all=True)
    assert out["added"] == 1 and out["power_line_unknown"] == 3, "all: those without a frequency are left out"
    assert [a.recording_id for a in service.store.assignments("A02")] == ["youth/sub-001.edf"]
    # A task, a hand-out and an expert's dataset to look through wait for it too.
    _refused(lambda: _admin(service, "tasks_preview_get", annotator_ids=["A01", "A02"],
                            recording_ids=["youth/sub-002.edf"], k=2), "power_line_unknown")
    _refused(lambda: _admin(service, "browse_access_set", dataset_id="youth", annotator_id="E01", access=True),
             "power_line_unknown")


def test_what_was_given_out_before_is_kept(service: StudyService) -> None:
    """A recording registered before 1 December 2026 and given out already stays given, and opens with the
    study's notch filter meanwhile (no frequency in its manifest)."""
    assert [a.recording_id for a in service.store.assignments("A01")] == ["adults/sub-004.edf"]
    status = _admin(service, "power_line_status_get")
    row = next(r for r in status["recordings"] if r["recording_id"] == "adults/sub-004.edf")
    assert row["state"] == "unchecked" and row["legacy"] and row["assigned"] == 1
    assert status["counts"] == {"unchecked": 2, "missing": 1, "unconfirmed": 0, "known": 1} and status["needed"] == 3
    assert service.store.assignments("A01")[0].recording_id == "adults/sub-004.edf"
    m = service.public_manifest(service.store.manifest("study", "adults/sub-004.edf"))
    assert m["power_line_hz"] is None


def test_the_study_team_chooses_it_for_some_recordings(service: StudyService) -> None:
    out = _admin(service, "power_line_set", items=[{"recording_id": "youth/sub-002.edf", "hz": 50}])
    assert out["changed"] == ["youth/sub-002.edf"] and out["needed"] == 2
    m = service.store.manifest("study", "youth/sub-002.edf")
    assert (m["power_line"]["hz"], m["power_line"]["source"], m["power_line"]["set_by"]) == (50, "admin", "ADMIN")
    assert _admin(service, "assign", annotator_ids=["A02"], recording_ids=["youth/sub-002.edf"])["added"] == 1
    _refused(lambda: _admin(service, "power_line_set", items=[{"recording_id": "youth/sub-002.edf", "hz": -50}]),
             "bad_request")
    _refused(lambda: _admin(service, "power_line_set", items=[{"recording_id": "nowhere.edf", "hz": 50}]),
             "unknown_recording")
    _refused(lambda: _admin(service, "power_line_set"), "bad_request")
    _refused(lambda: service.call("admin", ANNOTATOR, {"op": "power_line_set", "items": []}), "forbidden")
    entries = [e for e in service.store.audit_page(None, 50)[0] if e["op"] == "power_line_set"]
    assert len(entries) == 1, "each change the study team makes is audited"


def test_a_datasets_default_fills_its_recordings_and_those_registered_later(service: StudyService) -> None:
    out = _admin(service, "power_line_set", dataset_id="adults", default_hz=60)
    assert sorted(out["changed"]) == ["adults/sub-003.edf", "adults/sub-004.edf"]
    assert out["dataset_default"] == {"dataset_id": "adults", "default_hz": 60}
    assert next(d for d in out["datasets"] if d["dataset_id"] == "adults")["default_hz"] == 60
    m = service.store.manifest("study", "adults/sub-003.edf")
    assert m["power_line"]["source"] == "dataset_default" and m["power_line"]["legacy"] is True
    later = _manifest("adults/sub-005.edf", "adults", 5, MISSING)
    registered = service.power_line.on_register(later, ADMIN)
    assert registered["power_line"]["hz"] == 60 and registered["power_line"]["source"] == "dataset_default"
    _refused(lambda: _admin(service, "power_line_set", dataset_id="adults", default_hz="mains"), "bad_request")
    cleared = _admin(service, "power_line_set", dataset_id="adults", default_hz=None)
    assert cleared["dataset_default"]["default_hz"] is None


def test_registering_again_keeps_what_was_chosen_and_that_it_was_given_out_before(service: StudyService) -> None:
    _admin(service, "power_line_set", items=[{"recording_id": "adults/sub-003.edf", "hz": 50}])
    old = service.store.manifest("study", "adults/sub-003.edf")
    again = service.power_line.on_register(_manifest("adults/sub-003.edf", "adults", 3, MISSING), ADMIN, old)
    assert again["power_line"]["hz"] == 50 and again["power_line"]["source"] == "admin"
    assert again["power_line"]["legacy"] is True
    fresh = service.power_line.on_register(_manifest("adults/sub-003.edf", "adults", 3, KNOWN), ADMIN, old)
    assert fresh["power_line"]["hz"] == 60 and fresh["power_line"]["source"] == "eeg_json", "the eeg.json comes first"
    browser_of_old = service.power_line.on_register(_manifest("adults/sub-003.edf", "adults", 3), ADMIN, old)
    assert browser_of_old["power_line"] == old["power_line"]


# ------------------------------------------------------------------ the folder chosen again
def test_the_folder_chosen_again_gives_the_frequency_from_the_eeg_json(service: StudyService) -> None:
    sidecar = {"path": "adults/sub-003_eeg.json", "sha256": SIDECAR_SHA}
    out = _admin(service, "power_line_check", items=[
        {"recording_id": "adults/sub-003.edf", "found": True, "value": 60, "sidecars": [sidecar]},
        {"recording_id": "adults/sub-004.edf", "found": False, "sidecars": []},
        {"recording_id": "youth/sub-002.edf", "found": True, "value": 60,
         "sidecars": [{"path": "youth/sub-002_eeg.json", "sha256": "cd" * 32}]},
    ])
    by_id = {r["recording_id"]: r for r in out["results"]}
    assert by_id["adults/sub-003.edf"]["result"] == "found" and by_id["adults/sub-003.edf"]["hz"] == 60
    assert by_id["adults/sub-004.edf"]["result"] == "not_found" and by_id["adults/sub-004.edf"]["state"] == "missing"
    assert by_id["youth/sub-002.edf"]["result"] == "sidecar_changed"
    assert service.store.manifest("study", "youth/sub-002.edf")["power_line"] == MISSING, "left as it was"
    m = service.store.manifest("study", "adults/sub-003.edf")
    assert m["power_line"]["source"] == "eeg_json" and m["power_line"]["legacy"]
    assert m["power_line"]["checked_by"] == "ADMIN"
    # Checked and still without one: it stays given to A01 and offered to experts, and still needs a choice.
    head = next(h for h in service.datasets.heads() if h["recording_id"] == "adults/sub-004.edf")
    assert head["power_line"] == "missing" and head["power_line_legacy"] is True
    assert not service.power_line.hidden_from_experts(head)
    assert [a.recording_id for a in service.store.assignments("A01")] == ["adults/sub-004.edf"]
    assert out["needed"] == 2
    again = _admin(service, "power_line_check", items=[{"recording_id": "adults/sub-003.edf", "found": True,
                                                        "value": 50, "sidecars": [sidecar]}])
    assert again["results"][0]["result"] == "already", "a frequency read from the eeg.json is kept"


def test_without_one_in_the_eeg_json_the_datasets_default_is_taken(service: StudyService) -> None:
    _admin(service, "power_line_set", dataset_id="youth", default_hz=50)
    out = _admin(service, "power_line_check", items=[{"recording_id": "adults/sub-004.edf", "found": True,
                                                       "value": "n/a", "sidecars": []}])
    assert out["results"][0]["state"] == "missing" and out["results"][0]["value"] == "n/a"
    _admin(service, "power_line_set", dataset_id="adults", default_hz=50)
    assert power_line_hz(service.store.manifest("study", "adults/sub-004.edf")) == 50


def test_experts_are_not_offered_new_recordings_without_a_frequency(service: StudyService) -> None:
    service.store.add_manifest(_manifest("youth/sub-006.edf", "youth", 6, MISSING))
    heads = {h["recording_id"]: h for h in service.datasets.heads()}
    assert service.power_line.hidden_from_experts(heads["youth/sub-006.edf"])
    assert not service.power_line.hidden_from_experts(heads["adults/sub-003.edf"]), "registered before: offered"
    assert not service.power_line.hidden_from_experts(heads["youth/sub-001.edf"])


def test_the_operations_are_declared() -> None:
    assert "power_line_status_get" in admin_mod.READ_ONLY
    assert {"power_line_status_get", "power_line_set", "power_line_check"} <= set(admin_mod.OPERATIONS)
    assert "power_line_set" not in admin_mod.READ_ONLY


def test_a_new_registration_without_a_frequency_is_offered_to_no_one(service: StudyService) -> None:
    m = copy.deepcopy(_manifest("youth/sub-007.edf", "youth", 7, MISSING))
    service.store.add_manifest(service.power_line.on_register(m, ADMIN))
    _refused(lambda: _admin(service, "assign", annotator_ids=["A02"], recording_ids=["youth/sub-007.edf"]),
             "power_line_unknown")


def test_nothing_waits_for_the_frequency_while_the_study_fixes_the_notch_off(service: StudyService) -> None:
    """The study team turned the notch filter off as a fixed rule: no one sees a notch, so the frequency is not
    needed. Recordings are given out without it, and the admin area asks for nothing; once the notch is on again (or
    no longer fixed), the frequency is needed again."""
    _admin(service, "settings_update", settings={"filters": {"locked": True, "notch_enabled": False}})
    assert not service.power_line.required
    status = _admin(service, "power_line_status_get")
    assert status["required"] is False and status["needed"] == 0 and len(status["recordings"]) == 3
    assert _admin(service, "assign", annotator_ids=["A02"], recording_ids=["youth/sub-002.edf"])["added"] == 1
    assert _admin(service, "browse_access_set", dataset_id="youth", annotator_id="E01", access=True)["grants"]
    service.store.add_manifest(_manifest("youth/sub-006.edf", "youth", 6, MISSING))
    head = next(h for h in service.datasets.heads() if h["recording_id"] == "youth/sub-006.edf")
    assert not service.power_line.hidden_from_experts(head)
    # Unlocked, or locked with the notch on: needed again for what is given out from then on.
    _admin(service, "settings_update", settings={"filters": {"locked": False, "notch_enabled": False}})
    assert service.power_line.required
    _refused(lambda: _admin(service, "assign", annotator_ids=["A02"], recording_ids=["youth/sub-006.edf"]),
             "power_line_unknown")
    _admin(service, "settings_update", settings={"filters": {"locked": True, "notch_enabled": True}})
    assert service.power_line.required and _admin(service, "power_line_status_get")["needed"] == 4
    assert "youth/sub-002.edf" in {a.recording_id for a in service.store.assignments("A02")}, "given before: kept"


# ------------------------------------------------------------------ a frequency other than 50 or 60 Hz
UNCONFIRMED = {"hz": 55, "source": "eeg_json", "value": "55", "confirmed": False}


def test_a_frequency_other_than_50_or_60_waits_for_the_study_team_to_confirm_it(service: StudyService) -> None:
    service.store.add_manifest(_manifest("youth/sub-008.edf", "youth", 8, UNCONFIRMED))
    m = service.store.manifest("study", "youth/sub-008.edf")
    assert power_line_state(m) == "unconfirmed" and power_line_hz(m) is None
    assert public_manifest(m)["power_line_hz"] is None, "the study's notch setting until it is confirmed"
    _refused(lambda: _admin(service, "assign", annotator_ids=["A02"], recording_ids=["youth/sub-008.edf"]),
             "power_line_unknown")
    status = _admin(service, "power_line_status_get")
    row = next(r for r in status["recordings"] if r["recording_id"] == "youth/sub-008.edf")
    assert (row["state"], row["hz"], row["value"]) == ("unconfirmed", 55, "55") and status["counts"]["unconfirmed"] == 1
    # A dataset's default never replaces what the eeg.json gives.
    _admin(service, "power_line_set", dataset_id="youth", default_hz=50)
    assert power_line_state(service.store.manifest("study", "youth/sub-008.edf")) == "unconfirmed"
    # Confirmed as it is: the notch is then at 55 Hz.
    out = _admin(service, "power_line_set", items=[{"recording_id": "youth/sub-008.edf", "hz": 55}])
    assert out["changed"] == ["youth/sub-008.edf"]
    m = service.store.manifest("study", "youth/sub-008.edf")
    assert m["power_line"]["source"] == "eeg_json" and m["power_line"]["confirmed"] is True
    assert m["power_line"]["confirmed_by"] == "ADMIN" and public_manifest(m)["power_line_hz"] == 55
    assert _admin(service, "assign", annotator_ids=["A02"], recording_ids=["youth/sub-008.edf"])["added"] == 1
    # Registered again with the same file: the confirmation stays; with another frequency, it is asked again.
    again = service.power_line.on_register(_manifest("youth/sub-008.edf", "youth", 8, dict(UNCONFIRMED)), ADMIN, m)
    assert power_line_hz(again) == 55 and again["power_line"]["confirmed_by"] == "ADMIN"
    other = {**UNCONFIRMED, "hz": 57, "value": "57"}
    assert power_line_state(service.power_line.on_register(_manifest("youth/sub-008.edf", "youth", 8, other), ADMIN,
                                                           m)) == "unconfirmed"


def test_the_study_team_may_choose_any_frequency(service: StudyService) -> None:
    out = _admin(service, "power_line_set", items=[{"recording_id": "youth/sub-002.edf", "hz": "49.5"}])
    m = service.store.manifest("study", "youth/sub-002.edf")
    assert out["changed"] == ["youth/sub-002.edf"] and m["power_line"]["source"] == "admin"
    assert power_line_hz(m) == 49.5, "taken as it is, never rounded"
    _refused(lambda: _admin(service, "power_line_set", items=[{"recording_id": "youth/sub-002.edf", "hz": 0}]),
             "bad_request")
    _refused(lambda: _admin(service, "power_line_set", items=[{"recording_id": "youth/sub-002.edf", "hz": "n/a"}]),
             "bad_request")


def test_the_folder_chosen_again_flags_a_frequency_other_than_50_or_60(service: StudyService) -> None:
    sidecar = {"path": "adults/sub-003_eeg.json", "sha256": SIDECAR_SHA}
    out = _admin(service, "power_line_check", items=[
        {"recording_id": "adults/sub-003.edf", "found": True, "value": "59.9", "sidecars": [sidecar]},
        {"recording_id": "adults/sub-004.edf", "found": True, "value": "60", "sidecars": []}])
    by_id = {r["recording_id"]: r for r in out["results"]}
    assert (by_id["adults/sub-003.edf"]["result"], by_id["adults/sub-003.edf"]["hz"]) == ("to_confirm", 59.9)
    assert (by_id["adults/sub-004.edf"]["result"], by_id["adults/sub-004.edf"]["hz"]) == ("found", 60)
    assert power_line_state(service.store.manifest("study", "adults/sub-003.edf")) == "unconfirmed"
