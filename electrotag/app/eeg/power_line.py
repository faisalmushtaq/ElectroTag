"""The power-line (mains) frequency of a recording, from its BIDS ``*_eeg.json`` sidecar.

BIDS gives the mains frequency of the place a recording was made as ``PowerLineFrequency`` in the
``*_eeg.json`` sidecar (inherited from the folders above it as BIDS allows). ElectroTag sets the notch
filter of each recording at that frequency, so a study can hold recordings from 50 Hz and 60 Hz
countries side by side. The notch filter knows 50 and 60 Hz (:data:`POWER_LINE_HZ`), so another value,
or none, leaves the frequency to the study team, who choose it in the admin area
(electrotag/web/power_line.py) before the recording can be given to anyone.

:func:`power_line_from_sidecar` is what a manifest keeps as ``power_line``: ``{"hz": 50 | 60 | null,
"source": "eeg_json" | "none", "value": text | null}``, ``value`` being what the sidecar said when it could
not be used (``None`` when it said nothing). The browser's registration builds the same
(js/eeg/register.js, ``powerLineFromSidecar``); the parity tests compare them.
"""

from __future__ import annotations

from typing import Any

#: The mains frequencies the notch filter is set at (electrotag/config/settings.py, NOTCH_FREQUENCIES).
POWER_LINE_HZ = (50, 60)
#: The sidecar's key (BIDS, ``*_eeg.json``).
SIDECAR_KEY = "PowerLineFrequency"


def usable_hz(value: Any) -> int | None:
    """50 or 60 when ``value`` is that number (an int or a float, never a bool), else None."""
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None
    return int(value) if float(value) in (50.0, 60.0) else None


def value_text(value: Any) -> str:
    """What the sidecar said, in words (as Python prints it; the browser mirrors this with pyValueText)."""
    if isinstance(value, (str, int, float)):  # bool is an int: True and False
        return f"{value}"
    return "an object or a list"


def power_line_from_sidecar(eeg_sidecar: dict[str, Any] | None) -> dict[str, Any]:
    """The ``power_line`` of a manifest, from the merged ``*_eeg.json`` sidecar."""
    sidecar = eeg_sidecar or {}
    if SIDECAR_KEY not in sidecar or sidecar.get(SIDECAR_KEY) is None:
        return {"hz": None, "source": "none", "value": None}
    raw = sidecar[SIDECAR_KEY]
    hz = usable_hz(raw)
    if hz is not None:
        return {"hz": hz, "source": "eeg_json", "value": None}
    return {"hz": None, "source": "none", "value": value_text(raw)}


def unusable_warning(eeg_sidecar: dict[str, Any] | None) -> str | None:
    """The registration's warning when the sidecar gives a power-line frequency the notch filter cannot use."""
    sidecar = eeg_sidecar or {}
    raw = sidecar.get(SIDECAR_KEY)
    if raw is None or usable_hz(raw) is not None:
        return None
    return (f"eeg.json gives a power-line frequency of {value_text(raw)}, which the notch filter cannot use "
            "(50 or 60 Hz): choose the recording's power-line frequency in the admin area")


__all__ = ["POWER_LINE_HZ", "SIDECAR_KEY", "power_line_from_sidecar", "unusable_warning", "usable_hz", "value_text"]
