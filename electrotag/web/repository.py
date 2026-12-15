"""Recordings kept in the study's online repository (docs/admin_area.md, "The online repository").

A study may keep its recordings in an online repository, such as Nextcloud, or any file store that serves files at a
web address, so that annotators need neither an account there nor their own copy of the data. The feature is optional:
the study setting ``loading.online_repository`` switches it on, and while it is off nothing here reaches annotators.

Only the study team links recordings, in the admin area, when it adds them or at any time later
(``repository_links_set``): either the share link of each of a recording's files, pasted one per line, or one link to
the online copy of the folder the recordings were added from, from which the address of each recording's files is made
with their paths in the folder (:func:`folder_file_url`). The links are kept as one record per recording
(:data:`KIND`, keyed by the recording's place and ID), with the fingerprint of the file the recording was registered
from; a recording registered again from another file loses its link until it is linked again (``changed``).

Who receives a link: an annotator receives the links of their own recordings with their list of work
(``GET /assignments``, ``items[].repository``), and only while the setting is on; experts and administrators ask for
the links of any recording they open (the expert operation ``repository_link_get``). The browser fetches the files
straight from the repository and opens them as if chosen on the computer, so the fingerprint is checked as always; the
files never pass through the study. A share link is a secret (whoever has it can read the file): the links are never
written to the audit log (it keeps the recordings and the repository's host) or to the interaction log, and the page
never shows them to annotators.
"""

from __future__ import annotations

import hashlib
import re
from typing import TYPE_CHECKING, Any
from urllib.parse import quote, urlsplit, urlunsplit

from electrotag.app.common import now_local_iso
from electrotag.web import audit
from electrotag.web.datasets import DEFAULT_DATASET_ID
from electrotag.web.errors import ApiError
from electrotag.web.expert import expert_op
from electrotag.web.manifest import SCOPE_STUDY, dataset_of, fingerprint_of
from electrotag.web.store import User

if TYPE_CHECKING:
    from electrotag.web.service import StudyService

#: The kind of study record that holds the links (electrotag/web/store.py RECORD_KINDS).
KIND = "repository_links"
READS = ("repository_links_list",)
WRITES = ("repository_links_set",)
#: The most recordings one call links.
MAX_ITEMS = 1000
#: The most files one recording has (BrainVision's three, with its electrodes.tsv and coordsystem.json).
MAX_FILES = 5
#: The longest link kept.
MAX_URL = 2048
LOOPBACK = ("localhost", "127.0.0.1", "[::1]", "::1")
#: Services whose folder links do not lead to the files inside (each file has a share link of its own).
FOLDERLESS = {"dropbox": "Dropbox", "onedrive": "OneDrive", "sharepoint": "OneDrive for work or SharePoint",
              "google": "Google Drive"}
_TOKEN = r"[A-Za-z0-9]{6,64}"
#: A Nextcloud public share (also ownCloud's): https://host[/sub]/[index.php/]s/<token>[/download]
NEXTCLOUD_SHARE_RE = re.compile(rf"^(?P<base>.*?)(?:/index\.php)?/s/(?P<token>{_TOKEN})(?:/download)?/?$")
#: Nextcloud's WebDAV for public shares (Nextcloud 29 and later): https://host[/sub]/public.php/dav/files/<token>[/path]
NEXTCLOUD_DAV_RE = re.compile(rf"^(?P<base>.*?)/public\.php/dav/files/(?P<token>{_TOKEN})(?P<path>/.*)?$")


def _bad(message: str) -> ApiError:
    return ApiError(400, "bad_request", message)


def service_of(url: str) -> str:
    """The kind of service a link belongs to, as the browser's js/data/links.js tells them apart."""
    u = urlsplit(url)
    host = (u.hostname or "").lower()
    if host in ("www.dropbox.com", "dropbox.com", "dl.dropbox.com", "dl.dropboxusercontent.com"):
        return "dropbox"
    if host in ("1drv.ms", "onedrive.live.com"):
        return "onedrive"
    if host.endswith(".sharepoint.com"):
        return "sharepoint"
    if host in ("drive.google.com", "docs.google.com", "drive.usercontent.google.com"):
        return "google"
    if NEXTCLOUD_DAV_RE.match(u.path) or NEXTCLOUD_SHARE_RE.match(u.path):
        return "nextcloud"
    return "web"


def check_url(value: Any, what: str = "The link") -> str:
    """A link that can be kept: a web address (https, or http to this computer for testing) without a user name or
    password in it. Errors are worded for the study team."""
    if not isinstance(value, str) or not value.strip():
        raise _bad(f"{what} is empty: paste the whole link, starting with https://")
    text = value.strip()
    if len(text) > MAX_URL:
        raise _bad(f"{what} is longer than {MAX_URL} characters, which is not a link ElectroTag can keep")
    if any(c.isspace() for c in text):
        raise _bad(f"{what} has a space in it: paste one link per line")
    try:
        u = urlsplit(text)
        host = (u.hostname or "").lower()
    except ValueError as exc:
        raise _bad(f"{what} is not a web address: {exc}") from exc
    if u.scheme == "http" and host not in LOOPBACK:
        raise _bad(f"{what} starts with http://, which is not private. Use the https:// link the repository gives.")
    if u.scheme not in ("https", "http") or not host:
        raise _bad(f"{what} is not a web address. Copy the whole link, starting with https://")
    if u.username or u.password:
        raise _bad(f"{what} has a user name or password in it. Use a public share link instead, which needs neither.")
    return text


def folder_file_url(folder: str, relative_path: str) -> str:
    """The address of a file inside a folder shared from the repository: a Nextcloud share of the folder becomes its
    public WebDAV address (Nextcloud 29 and later) with the file's path after it; any other web address has the path
    added after its own (a query, such as a storage service's signature, stays at the end)."""
    folder = check_url(folder, "The folder link")
    service = service_of(folder)
    if service in FOLDERLESS:
        raise _bad(f"A {FOLDERLESS[service]} folder link does not lead to the files inside it. Link each recording "
                   "with the share links of its own files instead (on the recording's page).")
    rel = "/".join(p for p in str(relative_path).replace("\\", "/").split("/") if p not in ("", "."))
    if not rel or ".." in rel.split("/"):
        raise _bad(f"{relative_path!r} is not a path inside the folder")
    u = urlsplit(folder)
    path = u.path
    share = NEXTCLOUD_SHARE_RE.match(path)
    if share and not u.query.strip("&"):
        path = f"{share['base']}/public.php/dav/files/{share['token']}"
    elif share:  # a share opened at a subfolder (?dir=/sub or ?path=/sub): the files are below it
        from urllib.parse import parse_qs

        q = parse_qs(u.query)
        sub = (q.get("dir") or q.get("path") or [""])[0].strip("/")
        path = f"{share['base']}/public.php/dav/files/{share['token']}" + (f"/{quote(sub, safe='/')}" if sub else "")
        return urlunsplit((u.scheme, u.netloc, f"{path}/{quote(rel, safe='/')}", "", ""))
    return urlunsplit((u.scheme, u.netloc, f"{path.rstrip('/')}/{quote(rel, safe='/')}", u.query, ""))


def record_id(scope: str, recording_id: str) -> str:
    """The record of a recording's links: its place and ID, hashed into the characters a record ID allows."""
    return hashlib.sha256(f"{scope}\n{recording_id}".encode()).hexdigest()[:40]


def recording_paths(m: dict[str, Any], prefix: str = "") -> list[str]:
    """The paths of a recording's files in the folder it was added from (BrainVision's header, markers and data; the
    one file of EDF and BDF), without the dataset's path prefix, which the study adds to them."""
    files = m.get("files") if isinstance(m.get("files"), dict) else {}
    keys = ("vhdr", "vmrk", "eeg") if m.get("format") == "brainvision" else ("path",)
    out = []
    for k in keys:
        p = files.get(k) if isinstance(files, dict) else None
        if not isinstance(p, str) or not p:
            continue
        if prefix and p.startswith(f"{prefix}/"):
            p = p[len(prefix) + 1:]
        out.append(p)
    if not out:
        out = [str(m.get("relative_path") or m.get("recording_id") or "")]
    return out


class Repository:
    """The study's links to its online repository: what annotators and experts receive, and the admin operations."""

    def __init__(self, service: StudyService) -> None:
        self.service = service

    @property
    def store(self) -> Any:
        return self.service.store

    @property
    def enabled(self) -> bool:
        """The study setting ``loading.online_repository``."""
        return bool(self.service.settings.online_repository)

    def index(self) -> dict[tuple[str, str], dict[str, Any]]:
        """Every recording's record of links, by ``(scope, recording_id)`` (records with no links left out)."""
        out: dict[tuple[str, str], dict[str, Any]] = {}
        for r in self.store.records(KIND):
            if isinstance(r, dict) and r.get("links"):
                out[(str(r.get("scope", "")), str(r.get("recording_id", "")))] = r
        return out

    @staticmethod
    def usable(record: dict[str, Any] | None, m: dict[str, Any]) -> list[str] | None:
        """The links of a recording, when they were made for the file it is registered from now (None otherwise)."""
        if not record or not record.get("links"):
            return None
        if record.get("sha256") and record["sha256"] != fingerprint_of(m)[0]:
            return None
        return [str(x) for x in record["links"]]

    def state(self, m: dict[str, Any], index: dict[tuple[str, str], dict[str, Any]] | None = None
              ) -> dict[str, Any] | None:
        """What the admin area's list shows of a recording's link: the number of files, the service and whether the
        recording was registered again from another file since (``changed``); None when it has no link."""
        idx = self.index() if index is None else index
        r = idx.get((m["scope"], m["recording_id"]))
        if r is None:
            return None
        links = [str(x) for x in r.get("links", [])]
        return {"n_files": len(links), "service": service_of(links[0]) if links else "web",
                "changed": self.usable(r, m) is None, "set_at": r.get("set_at", ""), "set_by": r.get("set_by", "")}

    def for_items(self, items: list[Any]) -> dict[str, dict[str, Any]]:
        """The links of an annotator's work items (``WorkItem``), by item key, while the setting is on."""
        if not self.enabled or not items:
            return {}
        idx = self.index()
        out: dict[str, dict[str, Any]] = {}
        for i in items:
            scope = self.service.scope_for(i.mode, i.context_id)
            links = self.usable(idx.get((scope, i.recording_id)), i.manifest)
            if links:
                out[i.key] = {"links": links}
        return out

    # ------------------------------------------------------------------- admin
    def op_repository_links_list(self, user: User, body: dict[str, Any]) -> dict[str, Any]:
        """The study's links, with whether the setting is on; ``scope`` keeps one place's."""
        scope = body.get("scope")
        idx = self.index()
        manifests = {(m["scope"], m["recording_id"]): m for m in self.store.manifests()}
        out = []
        for (sc, rid), r in sorted(idx.items()):
            if scope is not None and sc != scope:
                continue
            m = manifests.get((sc, rid))
            links = [str(x) for x in r.get("links", [])]
            out.append({"scope": sc, "recording_id": rid, "links": links,
                        "service": service_of(links[0]) if links else "web",
                        "registered": m is not None, "changed": m is not None and self.usable(r, m) is None,
                        "set_at": r.get("set_at", ""), "set_by": r.get("set_by", ""), "how": r.get("how", "files")})
        return {"enabled": self.enabled, "recordings": out, "linked": len(out)}

    def _prefix(self, m: dict[str, Any], prefixes: dict[str, str]) -> str:
        if m.get("scope") != SCOPE_STUDY:
            return ""
        did = dataset_of(m) or DEFAULT_DATASET_ID
        if did not in prefixes:
            rec = next((d for d in self.store.records("datasets") if d.get("dataset_id") == did), None)
            prefixes[did] = str((rec or {}).get("path_prefix") or "").strip("/")
        return prefixes[did]

    def op_repository_links_set(self, user: User, body: dict[str, Any]) -> dict[str, Any]:
        """Link recordings to the repository, change their links or take them off.

        ``scope`` ('study' by default, or 'set:<id>'), then either ``items``: ``[{recording_id, links: [url, ...]}]``
        (an empty list takes the link off), or ``folder``: the link of the online copy of the folder the recordings
        were added from, with ``recording_ids``. Answers ``{linked, cleared, unchanged, skipped: [{recording_id,
        reason}]}``; a call that changes nothing leaves no entry in the audit log."""
        scope = self.service.administration._scope(body.get("scope"))
        folder = body.get("folder")
        wanted: list[tuple[str, list[str] | None]] = []  # (recording ID, links, or None: made from the folder)
        if folder is not None:
            folder = check_url(folder, "The folder link")
            if service_of(folder) in FOLDERLESS:
                folder_file_url(folder, "x")  # (says why)
            ids = body.get("recording_ids")
            if not isinstance(ids, list) or not ids or not all(isinstance(x, str) and x for x in ids):
                raise _bad("recording_ids must list the recordings to link to the folder")
            wanted = [(x, None) for x in dict.fromkeys(ids)]
        else:
            items = body.get("items")
            if not isinstance(items, list) or not items:
                raise _bad("Give items (each recording with its links) or folder with recording_ids")
            for it in items:
                rid = it.get("recording_id") if isinstance(it, dict) else None
                if not isinstance(it, dict) or not isinstance(it.get("recording_id"), str) or not it["recording_id"]:
                    raise _bad("Each item needs a recording_id")
                links = it.get("links")
                if not isinstance(links, list):
                    raise _bad(f"{rid}: links must be a list of links (an empty list takes the link off)")
                if len(links) > MAX_FILES:
                    raise _bad(f"{rid}: at most {MAX_FILES} links, one for each of the recording's files")
                wanted.append((rid, [check_url(x, f"A link of {rid}") for x in links]))
        if len(wanted) > MAX_ITEMS:
            raise ApiError(413, "too_large", f"At most {MAX_ITEMS} recordings can be linked at once; send the rest in "
                           "another request")
        manifests = self.store.manifests_for([(scope, rid) for rid, _ in wanted])
        prefixes: dict[str, str] = {}
        linked: list[str] = []
        cleared: list[str] = []
        skipped: list[dict[str, str]] = []
        unchanged: list[str] = []  # linked already, with the same links
        hosts: set[str] = set()
        now = now_local_iso()
        for rid, links in wanted:
            m = manifests.get((scope, rid))
            if m is None:
                skipped.append({"recording_id": rid, "reason": f"Not registered in {scope}"})
                continue
            if links is None:
                links = [folder_file_url(str(folder), p) for p in recording_paths(m, self._prefix(m, prefixes))]
                how = "folder"
            else:
                how = "files"
            hosts.update((urlsplit(x).hostname or "") for x in links)
            sha = fingerprint_of(m)[0]
            record = {"scope": scope, "recording_id": rid, "annotator_id": "", "links": links, "sha256": sha,
                      "how": how, "set_at": now, "set_by": user.annotator_id}

            changed: list[bool] = []

            def change(old: dict[str, Any] | None, record: dict[str, Any] = record,
                       changed: list[bool] = changed) -> dict[str, Any] | None:
                changed.clear()
                if (old is None or not old.get("links")) and not record["links"]:
                    return None  # nothing to take off
                if old is not None and old.get("links") == record["links"] and old.get("sha256") == record["sha256"]:
                    return None  # the same links: nothing changes
                changed.append(True)
                return record

            self.store.update_record(KIND, record_id(scope, rid), "", change)
            if changed:
                (linked if links else cleared).append(rid)
            elif links:
                unchanged.append(rid)
        if linked or cleared:
            said = []
            if linked:
                said.append(f"Linked {audit.count(len(linked), 'recording')} to the online repository"
                            + (f" ({', '.join(sorted(h for h in hosts if h))})" if hosts - {""} else ""))
            if cleared:
                said.append(f"took the online-repository link off {audit.count(len(cleared), 'recording')}")
            summary = "; ".join(said)
            summary = f"{summary[0].upper()}{summary[1:]} in {scope}"
            self.service.administration._audit(user, "repository_links_set", summary, scope=scope,
                                               linked=linked, cleared=cleared,
                                               skipped=[s["recording_id"] for s in skipped],
                                               hosts=sorted(h for h in hosts if h),
                                               how="folder" if folder is not None else "files")
        return {"linked": linked, "cleared": cleared, "unchanged": unchanged, "skipped": skipped}


@expert_op("repository_link_get")
def repository_link_get(service: StudyService, user: User, body: dict[str, Any]) -> dict[str, Any]:
    """The links of one recording, for an expert or administrator who opens it (a review, a correction, a replay,
    everyone's marks): ``recording_id`` and ``scope`` ('study' by default). ``links`` is null while the setting is
    off, or when the recording has no link that fits the file it is registered from."""
    rid = body.get("recording_id")
    if not isinstance(rid, str) or not rid:
        raise _bad("recording_id is missing")
    scope = body.get("scope") or SCOPE_STUDY
    if not isinstance(scope, str) or not (scope == SCOPE_STUDY or scope.startswith("set:")):
        raise _bad("scope must be 'study' or 'set:<reference set ID>'")
    repo = service.repository
    if not repo.enabled:
        return {"enabled": False, "links": None}
    m = service.store.manifest(scope, rid)
    if m is None and scope != SCOPE_STUDY:  # a reference set that uses the study's own recordings
        m = service.store.manifest(SCOPE_STUDY, rid)
    if m is None:
        return {"enabled": True, "links": None}
    rec = repo.index().get((m["scope"], rid))
    return {"enabled": True, "links": repo.usable(rec, m)}
