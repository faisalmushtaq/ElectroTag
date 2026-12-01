"""The power-line (mains) frequency of a recording, from its BIDS ``*_eeg.json`` sidecar.

BIDS gives the mains frequency of the place a recording was made as ``PowerLineFrequency`` in the
``*_eeg.json`` sidecar (inherited from the folders above it as BIDS allows). ElectroTag sets the notch
filter of each recording at that frequency, so a study can hold recordings from 50 Hz and 60 Hz
countries side by side.

Any positive number is taken, written as a number or as a number in quotes (``"50"``), as it is,
without rounding (:func:`parse_hz`). Mains are 50 Hz or 60 Hz (:data:`POWER_LINE_HZ`), so another
number is flagged for the study team to confirm in the admin area (electrotag/web/power_line.py)
before the recording is given to anyone; anything else (text such as ``"n/a"``, true or false, an
object) leaves the frequency to them.

:func:`power_line_from_sidecar` is what a manifest keeps as ``power_line``: ``{"hz": number | null,
"source": "eeg_json" | "none", "value": text | null}``, with ``"confirmed": false`` when ``hz`` is neither
50 nor 60; ``value`` is what the sidecar said when it is not 50 or 60 (``None`` when it said nothing). The
browser's registration builds the same (js/eeg/register.js, ``powerLineFromSidecar``); the parity tests
compare them.
"""

from __future__ import annotations

import math
import re
from typing import Any

#: The mains frequencies of the world: any other is confirmed by the study team before it is used.
POWER_LINE_HZ = (50, 60)
#: The sidecar's key (BIDS, ``*_eeg.json``).
SIDECAR_KEY = "PowerLineFrequency"
#: The highest frequency taken (a notch above it is no mains frequency at all).
MAX_HZ = 1000.0
#: A number written as text: digits with an optional sign, decimal point and exponent (ASCII digits only, the same
#: pattern as js/eeg/register.js).
NUMBER_TEXT = re.compile(r"^\s*[+-]?([0-9]+(\.[0-9]*)?|\.[0-9]+)([eE][+-]?[0-9]+)?\s*$")


def parse_hz(value: Any) -> int | float | None:
    """The frequency ``value`` gives: a number (never a bool), or a number in quotes, above 0 and at most
    :data:`MAX_HZ`, as it is (a whole number as an int). None for anything else."""
    if isinstance(value, bool):
        return None
    if not isinstance(value, (int, float)) and not (isinstance(value, str) and NUMBER_TEXT.match(value)):
        return None
    try:
        x = float(value)
    except OverflowError:  # an integer too large for a float
        return None
    if not math.isfinite(x) or not 0 < x <= MAX_HZ:
        return None
    return int(x) if x.is_integer() else x


def is_mains(hz: Any) -> bool:
    """50 or 60 Hz: a frequency used without asking."""
    return not isinstance(hz, bool) and isinstance(hz, (int, float)) and float(hz) in (50.0, 60.0)


def usable_hz(value: Any) -> int | None:
    """50 or 60 when ``value`` gives that frequency (a number or a number in quotes), else None."""
    hz = parse_hz(value)
    return int(hz) if hz is not None and is_mains(hz) else None


def value_text(value: Any) -> str:
    """What the sidecar said, in words (as Python prints it; the browser mirrors this with pyValueText)."""
    if isinstance(value, (str, int, float)):  # bool is an int: True and False
        return f"{value}"
    return "an object or a list"


def power_line_from_sidecar(eeg_sidecar: dict[str, Any] | None) -> dict[str, Any]:
    """The ``power_line`` of a manifest, from the merged ``*_eeg.json`` sidecar."""
    sidecar = eeg_sidecar or {}
    raw = sidecar.get(SIDECAR_KEY)
    if raw is None:
        return {"hz": None, "source": "none", "value": None}
    hz = parse_hz(raw)
    if hz is None:
        return {"hz": None, "source": "none", "value": value_text(raw)}
    if is_mains(hz):
        return {"hz": hz, "source": "eeg_json", "value": None}
    return {"hz": hz, "source": "eeg_json", "value": value_text(raw), "confirmed": False}


def power_line_warning(eeg_sidecar: dict[str, Any] | None) -> str | None:
    """The registration's warning when the sidecar's power-line frequency is not 50 or 60 Hz, or not a number."""
    sidecar = eeg_sidecar or {}
    raw = sidecar.get(SIDECAR_KEY)
    if raw is None:
        return None
    hz = parse_hz(raw)
    if hz is None:
        return (f"eeg.json gives a power-line frequency of {value_text(raw)}, which is not a frequency: choose the "
                "recording's power-line frequency in the admin area")
    if is_mains(hz):
        return None
    return (f"eeg.json gives a power-line frequency of {value_text(raw)}, not 50 or 60 Hz: the study team confirms it "
            "in the admin area before the recording is given out")


__all__ = ["MAX_HZ", "NUMBER_TEXT", "POWER_LINE_HZ", "SIDECAR_KEY", "is_mains", "parse_hz", "power_line_from_sidecar",
           "power_line_warning", "usable_hz", "value_text"]
