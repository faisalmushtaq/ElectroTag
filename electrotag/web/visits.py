"""Interaction logs of browser visits, in the desktop application's format.

A visit's log starts with the header of docs/interaction_logs.md, which includes what the browser
said about itself; then come the events the browser sends
in batches, numbered in the order received (``seq``), and a closing ``log_closed`` event. The
files store writes them as ``interaction_logs/annotator-<ID>/<time>_<mode>.jsonl`` at once; the
Firestore store keeps them as documents until ``electrotag-web export`` writes the same files.
Either way ``electrotag-activity`` reads them like desktop logs.

Only what the browser sends is recorded, apart from ``visit_started`` and ``log_closed``, which only the study
writes (once each; the browser's own are skipped), and the ``context_changed`` events of an administrator's change.
The browser may send its last events with the request that closes the visit, so that none arrives after the
closing line. Fields that could hold a password or a sign-in token are dropped, whatever the browser sends.

The part of these logs that belongs to each saved version of a recording is also kept beside that
version's result files (electrotag/web/recording_logs.py); on the ElectroTag server it is brought up to
date here, when a recording is finished or closed and when the visit's log closes.
"""

from __future__ import annotations

import hashlib
import json
import math
import platform
import re
import uuid
from datetime import datetime
from typing import TYPE_CHECKING, Any

from electrotag import __version__
from electrotag.app.common import now_local_iso
from electrotag.app.session.interaction_log import BROWSE_MODE, SCHEMA, SCHEMA_VERSION
from electrotag.web.errors import ApiError
from electrotag.web.store import MODES, User

if TYPE_CHECKING:
    from electrotag.web.service import StudyService

VISIT_RE = re.compile(r"^[0-9a-f]{32}$")
TYPE_RE = re.compile(r"^[a-z][a-z0-9_]{0,63}$")
MAX_EVENTS = 2000
MAX_EVENT_BYTES = 16 * 1024
#: Events that end a recording's segment, after which its saved version's log is brought up to date.
SEGMENT_ENDS = {"recording_finished", "closed_without_saving"}
DROPPED = {"password", "token", "id_token", "authorization", "seq"}
#: The lines only the study writes: the visit's first event and its closing line, each once.
WRITTEN_BY_SERVER = {"visit_started", "log_closed"}
#: A visit still open after this long is taken to have ended without closing (a page that crashed).
OPEN_VISIT_S = 24 * 3600


def _clean(value: Any, depth: int = 0) -> Any:
    if depth > 6:
        return None
    if isinstance(value, float):
        return round(value, 6) if math.isfinite(value) else None
    if isinstance(value, (str, int, bool)) or value is None:
        return value[:2000] if isinstance(value, str) else value
    if isinstance(value, dict):
        return {str(k)[:64]: _clean(v, depth + 1) for k, v in list(value.items())[:200]
                if str(k).lower() not in DROPPED}
    if isinstance(value, list):
        return [_clean(v, depth + 1) for v in value[:1000]]
    return str(value)[:200]


def _checked(events: Any) -> tuple[list[dict[str, Any]], int]:
    """The events of a batch that can be kept (``type``, ``t``, ``wall`` and their own fields, cleaned), and how
    many were skipped. A batch that is not a list of at most :data:`MAX_EVENTS` is refused."""
    if not isinstance(events, list) or len(events) > MAX_EVENTS:
        raise ApiError(400, "bad_request", f"events must be a list of at most {MAX_EVENTS} events")
    clean = []
    skipped = 0
    for e in events:
        if not isinstance(e, dict) or not isinstance(e.get("type"), str) or not TYPE_RE.match(e["type"]):
            skipped += 1
            continue
        t = e.get("t")
        if isinstance(t, bool) or not isinstance(t, (int, float)) or not math.isfinite(t) or t < 0:
            skipped += 1
            continue
        if e["type"] in WRITTEN_BY_SERVER:
            skipped += 1  # the study writes the visit's first and last lines itself
            continue
        rest = _clean({k: x for k, x in e.items() if k not in ("t", "wall", "type")})
        wall = e.get("wall") if isinstance(e.get("wall"), str) and len(e["wall"]) <= 40 else now_local_iso()
        ev = {"t": round(float(t), 4), "wall": wall, "type": e["type"], **rest}
        if len(json.dumps(ev)) > MAX_EVENT_BYTES:
            skipped += 1
            continue
        clean.append(ev)
    return clean, skipped


class Visits:
    def __init__(self, service: StudyService) -> None:
        self.service = service

    @property
    def store(self) -> Any:
        return self.service.store

    def open(self, user: User, body: dict[str, Any]) -> dict[str, Any]:
        """``POST /visits``: start a visit's log; returns its ID and the study's logging settings."""
        logging = self.service.logging_info()
        if not logging["interactions"]:
            return {"visit_id": None, "logging": logging}
        s = self.service.settings
        programme = bool(body.get("programme"))
        set_id = self.store.programme(user.annotator_id) if programme else None
        mode = body.get("mode") if body.get("mode") in MODES else ("guided" if programme and set_id else "standard")
        if body.get("mode") == BROWSE_MODE and user.is_expert and not programme:
            # An expert looking for training recordings: a visit of its own, which the analyses leave out.
            mode = BROWSE_MODE
        context_id = set_id or (str(body.get("context_id") or "") if mode != "standard" else "")
        client = _clean(body.get("client")) if isinstance(body.get("client"), dict) else {}
        screen = client.get("screen") if isinstance(client.get("screen"), dict) else {}
        visit_id = uuid.uuid4().hex
        started = datetime.now()
        header = {
            "type": "header", "schema": SCHEMA, "schema_version": SCHEMA_VERSION, "started_at": now_local_iso(),
            "visit_id": visit_id,
            "annotator_id": user.annotator_id,
            "mode": mode,
            "context_id": context_id if mode != "standard" else "",
            "reference_set": context_id,
            "assessment_kind": "",
            "programme": bool(programme and set_id),
            "dataset_root": "",
            "output_root": "",
            "study_id": self.store.study_id,
            "versions": {"electrotag": __version__, "python": platform.python_version(),
                         "server": self.store.kind, "browser": str(client.get("user_agent", ""))[:300]},
            "os": str(client.get("platform") or client.get("user_agent") or "")[:300],
            "screens": [{"width": screen.get("width"), "height": screen.get("height"),
                         "device_pixel_ratio": screen.get("pixel_ratio")}] if screen else [],
            "settings_sha256": hashlib.sha256(json.dumps(s.raw, sort_keys=True, default=str).encode()).hexdigest(),
            "filters": s.filters.to_dict(),
            "logging": {"pointer_hz": s.logging_pointer_hz, "idle_after_s": s.logging_idle_after_s},
            "browser": client,
        }
        self.store.visit_open(visit_id, user.annotator_id, mode, header["context_id"], header, started)
        # only the moment the visit began: what it is for is in the header, and each recording's own mode and
        # reference set in its recording_opened
        self.store.visit_append(visit_id, [{"t": 0.0, "wall": header["started_at"], "type": "visit_started"}])
        return {"visit_id": visit_id, "logging": logging}

    def context_changed(self, annotator_id: str, previous: str | None, now: str | None, *, by: str) -> int:
        """Note in the person's open visits that an administrator changed their training programme.

        A visit's header keeps the context it opened in (``programme``, ``reference_set``), so a change made
        while the person is signed in is written as a ``context_changed`` event (``source`` ``admin``) in each
        of their visits still open, apart from visits looking for training recordings. The page writes its own
        ``context_changed`` (``source`` ``page``) when it learns of the change. A visit opened more than
        :data:`OPEN_VISIT_S` ago and never closed (a page that crashed) is left alone. Returns the number of
        visits written to; a log that cannot be written never stops the administrator's change."""
        if previous == now:
            return 0
        try:
            if not self.service.logging_info()["interactions"]:
                return 0
            rows = self.store.visit_records(annotator_id, 20)
        except Exception:  # noqa: BLE001 - the change is made whether or not it reaches the log
            return 0
        change = ("left_programme" if not now else "joined_programme" if not previous else "reference_set_changed")
        n = 0
        for r in rows:
            if r.get("closed_at") or r.get("mode") == BROWSE_MODE:
                continue
            try:
                v = self.store.visit(str(r["visit_id"]))
                if v is None or v["closed"]:
                    continue
                opened = datetime.fromisoformat(v["opened_at"])
                since = (datetime.now(opened.tzinfo) - opened).total_seconds()
                if since > OPEN_VISIT_S:
                    continue
                self.store.visit_append(str(r["visit_id"]), [{
                    "t": round(max(float(v.get("last_t", 0.0)), since), 4), "wall": now_local_iso(),
                    "type": "context_changed", "programme": bool(now), "reference_set": now or "",
                    "previous": {"programme": bool(previous), "reference_set": previous or ""},
                    "change": change, "source": "admin", "by": by}])
                n += 1
            except Exception:  # noqa: BLE001 - as above
                continue
        return n

    def _visit(self, user: User, body: dict[str, Any]) -> tuple[str, dict[str, Any]]:
        visit_id = body.get("visit_id")
        if not isinstance(visit_id, str) or not VISIT_RE.match(visit_id):
            raise ApiError(400, "bad_request", "visit_id is missing or not valid")
        v = self.store.visit(visit_id)
        if v is None or v["annotator_id"] != user.annotator_id:
            raise ApiError(404, "unknown_visit", "This visit's log was not found")
        return visit_id, v

    def events(self, user: User, body: dict[str, Any]) -> dict[str, Any]:
        """``POST /visits/{visit_id}/events``: append a batch in order (the server numbers them)."""
        visit_id, v = self._visit(user, body)
        if v["closed"]:
            raise ApiError(409, "visit_closed", "This visit's log is already closed")
        clean, skipped = _checked(body.get("events"))
        n = self.store.visit_append(visit_id, clean)
        if any(e["type"] in SEGMENT_ENDS for e in clean):
            self._recording_logs(user, visit_id, ended_only=True)
        return {"received": n, "skipped": skipped}

    def _recording_logs(self, user: User, visit_id: str, *, ended_only: bool = False) -> None:
        """Bring up to date the logs of the saved versions of the recordings this visit opened (those whose
        segment has ended, with ``ended_only``)."""
        from electrotag.web.recording_logs import refresh_files_store, visit_keys

        if getattr(self.store, "kind", "") != "files":
            return
        try:
            rows = [r for r in self.store.visit_index(visit_id) if not ended_only or r.get("outcome")]
        except Exception:  # noqa: BLE001 - the event batch is kept; the files are made again later
            return
        refresh_files_store(self.store, user.annotator_id, visit_keys(rows))

    def close(self, user: User, body: dict[str, Any]) -> dict[str, Any]:
        """``POST /visits/{visit_id}/close``: the visit's last events, if the page sends them with it (``events``,
        as for ``POST /visits/{visit_id}/events``, so that they cannot arrive after the closing line), then the
        closing line ``log_closed``, which only the study writes, once (closing twice does nothing)."""
        visit_id, v = self._visit(user, body)
        if v["closed"]:
            return {}
        last, _skipped = _checked(body.get("events") or [])
        if last:
            self.store.visit_append(visit_id, last)
        try:
            opened = datetime.fromisoformat(v["opened_at"])
            since = (datetime.now(opened.tzinfo) - opened).total_seconds()
        except (TypeError, ValueError):
            since = 0.0
        t = max([float(v.get("last_t", 0.0)), since] + [e["t"] for e in last])
        reason = str(body.get("reason") or "closed")[:200]
        self.store.visit_close(visit_id, {"t": round(t, 4), "wall": now_local_iso(), "type": "log_closed",
                                          "reason": reason})
        self._recording_logs(user, visit_id)
        return {}
