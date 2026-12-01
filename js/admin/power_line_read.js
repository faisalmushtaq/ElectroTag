// Reading the power-line frequency of registered recordings from their folder chosen again (docs/admin_area.md,
// "Power-line frequency"). For each recording the study lists as lacking a frequency (power_line_status_get), the
// recording is found among the files by its path, checked by its data file's size, and the PowerLineFrequency of its
// eeg.json read as BIDS inherits it (js/eeg/bids.js); the sidecars' fingerprints go with it, so that the study checks
// them against those kept at registration (power_line_check). Only the value and the fingerprints leave the computer.

import { findDatasetRecordings } from '../eeg/register.js';
import { loadJsonChain } from '../eeg/bids.js';
import { sha256Blob } from '../eeg/sha256.js';

const baseName = (p) => String(p || '').split('/').pop();

/** The found recording a registered one is: the same path, or the path below a dataset's prefix. */
export function matchRecording(row, found) {
  const id = row.relative_path || row.recording_id;
  return found.find((r) => r.recordingId === id) || found.find((r) => id.endsWith(`/${r.recordingId}`))
    || found.find((r) => r.recordingId.endsWith(`/${id}`)) || null;
}

/** The registered path of a sidecar read now (the fingerprints kept at registration name it), or its own path. */
export function keptPath(entryPath, kept) {
  const paths = Object.values(kept || {}).map((k) => k.path).filter(Boolean);
  return paths.find((p) => p === entryPath) || paths.find((p) => p.endsWith(`/${entryPath}`) || entryPath.endsWith(`/${p}`)) || entryPath;
}

/**
 * The items of power_line_check for `rows` (power_line_status_get's recordings) from the files chosen, and what was
 * not found: {items, notFound: [{recording_id, reason}]}. `progress(done, total)` is told as it goes.
 */
export async function readPowerLines(files, rows, { settings = undefined, progress = null } = {}) {
  const { recordings } = findDatasetRecordings(files, { settings });
  const items = [];
  const notFound = [];
  let done = 0;
  for (const row of rows) {
    const rec = matchRecording(row, recordings);
    done += 1;
    if (progress) progress(done, rows.length);
    if (!rec) { notFound.push({ recording_id: row.recording_id, reason: 'not_in_folder' }); continue; }
    const data = row.data_file || {};
    const dataFile = data.path ? rec.files.find((f) => f.name === baseName(data.path)) : null;
    if (dataFile && data.size && dataFile.size !== data.size) {
      notFound.push({ recording_id: row.recording_id, reason: 'different_file' });
      continue;
    }
    const chain = (rec.sidecars && rec.sidecars.eegJsonChain) || [];
    const merged = chain.length ? await loadJsonChain(chain) : { merged: {} };
    const sidecars = [];
    for (const entry of chain) {
      sidecars.push({ path: keptPath(entry.path, row.eeg_json_fingerprints), sha256: await sha256Blob(entry.file) });
    }
    const value = merged.merged ? merged.merged.PowerLineFrequency : undefined;
    items.push({ scope: row.scope, recording_id: row.recording_id, found: chain.length > 0 && value !== undefined,
      ...(value !== undefined ? { value } : {}), sidecars });
  }
  return { items, notFound };
}
