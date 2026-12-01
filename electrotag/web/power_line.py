"""The power-line frequency of each recording, which sets its notch filter (docs/admin_area.md, "Power-line frequency").

A recording's notch filter is set at the mains frequency of the place it was made: 50 Hz or 60 Hz. Registration reads
it from the recording's BIDS ``*_eeg.json`` (``PowerLineFrequency``, electrotag/app/eeg/power_line.py) into the
manifest's ``power_line``; :func:`electrotag.web.manifest.power_line_state` says where each recording stands:

* ``known``: 50 or 60 Hz, from the sidecar (``source`` ``eeg_json``), chosen by the study team for the recording
  (``admin``), or the dataset's default (``dataset_default``);
* ``missing``: the sidecar gave none the notch filter can use, and no one has chosen one;
* ``unchecked``: registered before ElectroTag read it (1 December 2026), so not yet looked for.

A recording is given to no one (an assignment, a task, a hand-out, a training programme, or an expert's dataset to look
through) until its frequency is known, unless the study fixes the notch filter off for everyone
(``filters.locked`` with ``notch_enabled`` false: :attr:`PowerLine.required` is false), when no one sees a notch
filter and the frequency is not needed; nothing is refused, left out or asked about then, and it is again once the
notch is on or not fixed. :meth:`PowerLine.require_known` refuses with 409 ``power_line_unknown``, and a
choice of "all" recordings, or a hand-out, leaves the others out with the reason ``power_line_unknown``. What was given
before stays given: recordings registered before 1 December 2026 (``power_line_legacy``) keep their assignments, and
experts keep looking through them; the notch filter of a recording whose frequency is not known is the study's setting,
as before.

The study team finds the frequency of the recordings that lack one in the admin area: the browser reads the eeg.json of
each from the folder chosen again (``power_line_check``, with the sidecar's fingerprint checked against the one kept at
registration), or they choose 50 or 60 Hz for some recordings, or a default for a dataset (``power_line_set``), which
also gives its frequency to the dataset's recordings registered later without one. ``power_line_status_get`` lists
what is left to do; the admin area asks about it when an administrator signs in.
"""

from __future__ import annotations

import copy
from collections.abc import Iterable
from typing import TYPE_CHECKING, Any

from electrotag.app.common import now_local_iso
from electrotag.app.eeg.power_line import MAX_HZ, POWER_LINE_HZ, is_mains, parse_hz, value_text
from electrotag.web import audit
from electrotag.web.datasets import DEFAULT_DATASET_ID
from electrotag.web.errors import ApiError
from electrotag.web.manifest import (
    FINGERPRINT_ROLE,
    SCOPE_STUDY,
    dataset_of,
    power_line_hz,
    power_line_legacy,
    power_line_state,
)
from electrotag.web.store import User

if TYPE_CHECKING:
    from electrotag.web.service import StudyService

READS = ("power_line_status_get",)
WRITES = ("power_line_set", "power_line_check")
#: The most recordings one call changes or checks.
MAX_ITEMS = 5000
#: The most recordings an error names.
NAMED = 10


def _bad(message: str, code: str = "bad_request") -> ApiError:
    return ApiError(400, code, message)


def _hz(value: Any, what: str) -> int | float:
    """A frequency the study team chose: any number above 0 Hz (50 and 60 are the mains frequencies), or one in
    quotes, taken as it is."""
    hz = parse_hz(value)
    if hz is None:
        raise _bad(f"{what} must be a frequency above 0 and at most {MAX_HZ:g} Hz (the mains are 50 or 60 Hz)")
    return hz


class PowerLine:
    """The study's power-line frequencies: what blocks giving recordings out, and the study team's operations."""

    def __init__(self, service: StudyService) -> None:
        self.service = service

    @property
    def store(self) -> Any:
        return self.service.store

    def _audit(self, user: User, op: str, summary: str, **details: Any) -> None:
        audit.record(self.store, user.annotator_id, op, summary, details)

    # ------------------------------------------------------------- what blocks giving recordings out
    @property
    def required(self) -> bool:
        """False while the study fixes the notch filter off for everyone (Study settings, Display filters: the notch
        unticked with Fix these filters): no one sees a notch, so recordings are given out without a frequency."""
        f = self.service.settings.filters
        return not (bool(f.locked) and not bool(f.notch_enabled))

    def unknown(self, manifests: Iterable[dict[str, Any]]) -> list[str]:
        """The recording IDs among ``manifests`` whose power-line frequency is not known yet ([] while it is not
        :attr:`required`)."""
        if not self.required:
            return []
        return [m["recording_id"] for m in manifests if power_line_hz(m) is None]

    def blocks(self, head: dict[str, Any]) -> bool:
        """A head row (:meth:`Store.manifest_heads`) that cannot be given out yet for want of a frequency."""
        return self.required and head.get("power_line", "known") != "known"

    @staticmethod
    def error(rids: list[str], doing: str) -> ApiError:
        """409 ``power_line_unknown``: ``doing`` says what was refused (``be given to anyone``)."""
        named = ", ".join(rids[:NAMED]) + (f" and {len(rids) - NAMED} more" if len(rids) > NAMED else "")
        whose = "its" if len(rids) == 1 else "their"
        return ApiError(409, "power_line_unknown",
                        f"{audit.count(len(rids), 'recording')} cannot {doing} until {whose} power-line frequency is "
                        f"known, which sets the notch filter: {named}. Find it under Recordings, Power-line "
                        "frequency: choose the recordings' folder again so that ElectroTag reads it from their "
                        "eeg.json, confirm a frequency other than 50 or 60 Hz that it gives, or choose it yourself.",
                        recording_ids=rids[:200], n=len(rids))

    def require_known(self, manifests: Iterable[dict[str, Any]], doing: str = "be given to anyone") -> None:
        """Refuse (409 ``power_line_unknown``) when any of ``manifests`` lacks a power-line frequency."""
        missing = self.unknown(manifests)
        if missing:
            raise self.error(missing, doing)

    def require_dataset(self, dataset_id: str, doing: str) -> None:
        """Refuse when any recording in use of a study dataset lacks a power-line frequency (by its head row)."""
        missing = [h["recording_id"] for h in self.service.datasets.heads()
                   if h["dataset_id"] == dataset_id and not h["retired"] and self.blocks(h)]
        if missing:
            raise self.error(missing, doing)

    def hidden_from_experts(self, head: dict[str, Any]) -> bool:
        """A recording registered since 1 December 2026 without a known frequency: not offered to experts to look
        through until it is. Those registered before stay offered (they may have been looked at already)."""
        return self.blocks(head) and not head.get("power_line_legacy", True)

    # ------------------------------------------------------------- the dataset's default
    def dataset_default(self, dataset_id: str | None) -> int | float | None:
        rec = self.service.datasets.dataset_record(dataset_id or "") if dataset_id else None
        return parse_hz((rec or {}).get("power_line_default"))

    def on_register(self, m: dict[str, Any], user: User, old: dict[str, Any] | None = None) -> dict[str, Any]:
        """A manifest being registered (``old``: the one it replaces). A recording registered before 1 December 2026
        stays one (``legacy``); without a frequency from its eeg.json, it keeps one the study team chose for it, or
        takes its dataset's default; a manifest from a browser older than this keeps the old one's."""
        m = keep_on_register(m, old)
        pl = m.get("power_line")
        if not isinstance(pl, dict):
            return m
        if pl.get("hz") is None and m.get("scope") == SCOPE_STUDY:
            hz = self.dataset_default(dataset_of(m) or DEFAULT_DATASET_ID)
            if hz is not None:
                pl = {**pl, "hz": hz, "source": "dataset_default", "set_by": user.annotator_id,
                      "set_at": now_local_iso()}
        return {**m, "power_line": pl}

    # ------------------------------------------------------------- the study team's operations
    def _rows(self) -> list[dict[str, Any]]:
        """Every registered recording whose frequency is not known, as the admin area lists them."""
        datasets = {d["dataset_id"]: d for d in self.service.datasets.all_datasets()}
        assigned: dict[tuple[str, str], int] = {}
        for a in self.store.assignments():
            key = (self.service.scope_for(a.mode, a.context_id), a.recording_id)
            assigned[key] = assigned.get(key, 0) + 1
        browsed = {g.get("dataset_id") for g in self.service.candidates.grants()}
        out = []
        for m in self.store.manifests():
            state = power_line_state(m)
            if state == "known":
                continue
            reg = m.get("registration") or {}
            did = (dataset_of(m) or DEFAULT_DATASET_ID) if m["scope"] == SCOPE_STUDY else None
            pl = m.get("power_line") if isinstance(m.get("power_line"), dict) else {}
            fp = m.get("fingerprint") or {}
            sidecars = {k: {"path": v.get("path", ""), "sha256": v.get("sha256", "")}
                        for k, v in fp.items() if isinstance(v, dict) and str(k).startswith("eeg_json")}
            data = fp.get(FINGERPRINT_ROLE) or {}
            out.append({"scope": m["scope"], "recording_id": m["recording_id"], "file_name": m.get("file_name", ""),
                        "relative_path": m.get("relative_path") or m["recording_id"],
                        "dataset_id": did, "dataset_name": (datasets.get(did) or {}).get("name", "") if did else "",
                        "state": state, "legacy": power_line_legacy(m), "value": pl.get("value"),
                        "hz": pl.get("hz") if state == "unconfirmed" else None,
                        "retired": bool(reg.get("retired")),
                        "assigned": assigned.get((m["scope"], m["recording_id"]), 0),
                        "browsed": did in browsed if did else False,
                        "eeg_json_chain": list((m.get("files") or {}).get("eeg_json_chain") or []),
                        "eeg_json_fingerprints": sidecars,
                        "data_file": {"path": data.get("path", ""), "size": int(data.get("size", 0) or 0)},
                        "checked_at": pl.get("checked_at")})
        out.sort(key=lambda r: (r["scope"] != SCOPE_STUDY, r["scope"], r["recording_id"]))
        return out

    def op_power_line_status_get(self, user: User, body: dict[str, Any]) -> dict[str, Any]:
        """The recordings whose power-line frequency is not known, the counts and the datasets' defaults."""
        rows = self._rows()
        counts = {k: sum(1 for r in rows if r["state"] == k) for k in ("unchecked", "missing", "unconfirmed")}
        counts["known"] = sum(1 for m in self.store.manifests()) - sum(counts.values())
        defaults = [{"dataset_id": d["dataset_id"], "name": d.get("name", ""),
                     "default_hz": parse_hz(d.get("power_line_default"))}
                    for d in self.service.datasets.all_datasets() if d.get("state", "active") != "removed"]
        required = self.required
        # ``needed`` is what blocks giving recordings out (and what the admin area's notice counts): none while the
        # study fixes the notch filter off; the recordings are still listed, to find their frequency beforehand.
        return {"recordings": rows, "counts": counts, "needed": len(rows) if required else 0, "required": required,
                "datasets": defaults, "frequencies": list(POWER_LINE_HZ)}

    def _manifests(self, items: Any, what: str) -> list[tuple[dict[str, Any], dict[str, Any]]]:
        if not isinstance(items, list) or not items or len(items) > MAX_ITEMS:
            raise _bad(f"{what} must be a list of 1 to {MAX_ITEMS} recordings")
        out, seen = [], set()
        for it in items:
            if not isinstance(it, dict) or not isinstance(it.get("recording_id"), str):
                raise _bad(f"Each of {what} needs its recording_id")
            scope = it.get("scope") or SCOPE_STUDY
            if not isinstance(scope, str):
                raise _bad("scope must be text")
            key = (scope, it["recording_id"])
            if key in seen:
                raise _bad(f"{what} names {it['recording_id']} twice")
            seen.add(key)
            m = self.store.manifest(scope, it["recording_id"])
            if m is None:
                raise ApiError(404, "unknown_recording", f"{it['recording_id']} is not registered ({scope})")
            out.append((it, m))
        return out

    @staticmethod
    def _kept(m: dict[str, Any]) -> dict[str, Any]:
        """What a change keeps of the recording's power_line: whether it is one registered before 1 December 2026,
        and what its eeg.json said."""
        pl = m.get("power_line") if isinstance(m.get("power_line"), dict) else None
        return {"legacy": pl is None or bool(pl.get("legacy")), "value": (pl or {}).get("value")}

    def op_power_line_set(self, user: User, body: dict[str, Any]) -> dict[str, Any]:
        """Choose the frequency: ``{"items": [{"scope"?, "recording_id", "hz"}]}`` for some recordings, and/or
        ``{"dataset_id", "default_hz": hz | null}`` for a dataset: its recordings without a frequency (none from their
        eeg.json) take it now, and so do those registered in it later without one. ``hz`` is any frequency above 0 Hz
        (or one in quotes), taken as it is. Choosing for a recording the frequency its eeg.json gives confirms it
        (``confirmed``: a frequency other than 50 or 60 Hz waits for this); another is the study team's choice
        (``"source": "admin"``)."""
        now = now_local_iso()
        changed: list[str] = []
        if body.get("items") is not None:
            for it, m in self._manifests(body.get("items"), "items"):
                hz = _hz(it.get("hz"), "hz")
                pl = m.get("power_line") if isinstance(m.get("power_line"), dict) else {}
                if power_line_hz(m) == hz and (pl.get("source") == "admin" or pl.get("confirmed") is True):
                    continue
                if pl.get("source") == "eeg_json" and parse_hz(pl.get("hz")) == hz:
                    # the eeg.json's own frequency, confirmed (one that is 50 or 60 Hz needs no confirming)
                    new = {**pl, "confirmed": True, "confirmed_by": user.annotator_id, "confirmed_at": now}
                else:
                    new = {"hz": hz, "source": "admin", **self._kept(m), "set_by": user.annotator_id, "set_at": now}
                self.store.add_manifest({**m, "power_line": new})
                changed.append(m["recording_id"])
        default_changed = None
        if "dataset_id" in body:
            rec = self.service.datasets.need_dataset(body.get("dataset_id"))
            did = rec["dataset_id"]
            default = None if body.get("default_hz") is None else _hz(body.get("default_hz"), "default_hz")
            if parse_hz(rec.get("power_line_default")) != default:
                self.service.datasets.set_field(user, did, "power_line_default", default)
                default_changed = {"dataset_id": did, "default_hz": default}
            if default is not None:
                for m in self.store.manifests():
                    if m["scope"] != SCOPE_STUDY or (dataset_of(m) or DEFAULT_DATASET_ID) != did:
                        continue
                    if power_line_state(m) not in ("missing", "unchecked"):
                        continue  # known, or a frequency from its eeg.json that waits to be confirmed
                    self.store.add_manifest({**m, "power_line": {"hz": default, "source": "dataset_default",
                                                                 **self._kept(m), "set_by": user.annotator_id,
                                                                 "set_at": now}})
                    changed.append(m["recording_id"])
        elif body.get("items") is None:
            raise _bad("Give items (recordings with their hz), or dataset_id with default_hz")
        if changed or default_changed:
            words = [f"set the power-line frequency of {audit.count(len(changed), 'recording')}"] if changed else []
            if default_changed:
                words.append(f"made {default_changed['default_hz'] or 'no frequency'}"
                             f"{' Hz' if default_changed['default_hz'] else ''} the default of the dataset "
                             f"{default_changed['dataset_id']}")
            self._audit(user, "power_line_set", "; ".join(words).capitalize(), recording_ids=changed[:500],
                        n=len(changed), dataset_default=default_changed)
        return {"changed": changed, "dataset_default": default_changed, **self.op_power_line_status_get(user, {})}

    def op_power_line_check(self, user: User, body: dict[str, Any]) -> dict[str, Any]:
        """What the browser read from the recordings' folder chosen again: ``{"items": [{"scope"?, "recording_id",
        "found": bool, "value"?: the merged eeg.json's PowerLineFrequency, "sidecars": [{"path", "sha256"}]}]}``. A
        sidecar whose path was kept at registration must have the same fingerprint (409 ``sidecar_changed`` names it,
        and nothing of that recording changes). A frequency is kept (``eeg_json``): 50 or 60 Hz is known at once, and
        another waits for the study team to confirm it (``unconfirmed``, result ``to_confirm``), unless they confirmed
        that frequency for the recording before; without one, the dataset's default if it has one, or the recording
        stays ``missing``, now checked."""
        now = now_local_iso()
        results = []
        for it, m in self._manifests(body.get("items"), "items"):
            rid = m["recording_id"]
            sidecars = it.get("sidecars") or []
            if not isinstance(sidecars, list) or len(sidecars) > 20 or not all(
                    isinstance(s, dict) and isinstance(s.get("path"), str) and isinstance(s.get("sha256"), str)
                    for s in sidecars):
                raise _bad("sidecars must be a list of {path, sha256}")
            kept = {v.get("path"): str(v.get("sha256", "")).lower() for k, v in (m.get("fingerprint") or {}).items()
                    if isinstance(v, dict) and str(k).startswith("eeg_json")}
            changed = [s["path"] for s in sidecars if s["path"] in kept and kept[s["path"]]
                       and kept[s["path"]] != s["sha256"].lower()]
            if changed:
                results.append({"recording_id": rid, "scope": m["scope"], "state": power_line_state(m),
                                "result": "sidecar_changed",
                                "message": f"{', '.join(changed)} is not the file registered with {rid}: it has "
                                           "changed since. Register the recording again to use it."})
                continue
            if power_line_state(m) == "known" and (m.get("power_line") or {}).get("source") in ("eeg_json", "admin"):
                results.append({"recording_id": rid, "scope": m["scope"], "state": "known", "result": "already",
                                "hz": power_line_hz(m)})
                continue
            raw = it.get("value") if it.get("found") else None
            if raw is not None and not isinstance(raw, (str, int, float)):
                raw = "an object or a list"
            hz = parse_hz(raw)
            said = None if raw is None or (hz is not None and is_mains(hz)) else value_text(raw)
            base = {**self._kept(m), "value": said, "checked_at": now, "checked_by": user.annotator_id}
            if hz is not None and is_mains(hz):
                pl = {**base, "hz": hz, "source": "eeg_json"}
            elif hz is not None:
                before = m.get("power_line") if isinstance(m.get("power_line"), dict) else {}
                same = parse_hz(before.get("hz")) == hz and before.get("confirmed") is True
                pl = {**base, "hz": hz, "source": "eeg_json", "confirmed": same,
                      **({k: before[k] for k in ("confirmed_by", "confirmed_at") if k in before} if same else {})}
            else:
                study = m["scope"] == SCOPE_STUDY
                default = self.dataset_default(dataset_of(m) or DEFAULT_DATASET_ID) if study else None
                pl = ({**base, "hz": default, "source": "dataset_default", "set_by": user.annotator_id, "set_at": now}
                      if default is not None else {**base, "hz": None, "source": "none"})
            new = {**m, "power_line": pl}
            self.store.add_manifest(new)
            state = power_line_state(new)
            results.append({"recording_id": rid, "scope": m["scope"], "state": state,
                            "result": ("not_found" if hz is None else "to_confirm" if state == "unconfirmed"
                                       else "found"),
                            "hz": power_line_hz(new) if state != "unconfirmed" else hz, "value": pl.get("value")})
        found = sum(1 for r in results if r["result"] == "found")
        self._audit(user, "power_line_check", "Read the power-line frequency of "
                    f"{audit.count(len(results), 'recording')} from their eeg.json: found for {found}",
                    recording_ids=[r["recording_id"] for r in results][:500], found=found,
                    not_found=sum(1 for r in results if r["result"] == "not_found"),
                    to_confirm=sum(1 for r in results if r["result"] == "to_confirm"),
                    sidecar_changed=sum(1 for r in results if r["result"] == "sidecar_changed"))
        return {"results": results, **self.op_power_line_status_get(user, {})}


def keep_on_register(m: dict[str, Any], old: dict[str, Any] | None) -> dict[str, Any]:
    """A manifest registered again (``old``: the one it replaces), from the admin area or the command line: a recording
    registered before 1 December 2026 stays one (``legacy``); without a frequency from its eeg.json, it keeps one chosen
    for it before; a manifest from a browser older than this keeps the old one's ``power_line``."""
    pl = m.get("power_line")
    old_pl = old.get("power_line") if old is not None and isinstance(old.get("power_line"), dict) else None
    if not isinstance(pl, dict):
        return {**m, "power_line": copy.deepcopy(old_pl)} if old_pl is not None else m
    if old is not None and power_line_legacy(old):
        pl = {**pl, "legacy": True}
    if pl.get("hz") is None and old_pl is not None and power_line_hz(old) is not None and old_pl.get("source") in (
            "admin", "dataset_default", "command"):
        pl = {**copy.deepcopy(old_pl), "legacy": bool(pl.get("legacy")), "value": pl.get("value")}
    elif pl.get("confirmed") is False and old_pl is not None and old_pl.get("confirmed") is True and parse_hz(
            old_pl.get("hz")) == parse_hz(pl.get("hz")):
        # the same frequency as the study team confirmed before
        pl = {**pl, "confirmed": True, **{k: old_pl[k] for k in ("confirmed_by", "confirmed_at") if k in old_pl}}
    return {**m, "power_line": pl}


def with_default(m: dict[str, Any], hz: int | float | None, source: str = "command") -> dict[str, Any]:
    """``m`` with the frequency ``hz`` when its eeg.json gives none (``electrotag-web register --power-line``, and the
    demonstration, whose simulated recordings carry 50 Hz mains); one its eeg.json gives, confirmed or not, stays."""
    if hz is None or power_line_state(m) not in ("missing", "unchecked"):
        return m
    pl = m.get("power_line") if isinstance(m.get("power_line"), dict) else {"value": None}
    return {**m, "power_line": {**pl, "hz": _hz(hz, "the power-line frequency"), "source": source}}


__all__ = ["MAX_ITEMS", "READS", "WRITES", "PowerLine", "keep_on_register", "with_default"]
