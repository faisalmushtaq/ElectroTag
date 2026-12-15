// The study's online repository (docs/admin_area.md, "The online repository") on the real study server, with a
// stand-in Nextcloud on another port that serves the study's recordings at Nextcloud's WebDAV addresses for public
// shares: one share lets other web pages read its files (CORS), the other does not. The study team switches the
// repository on in Study settings, links the study's dataset to the shared folder in Recordings, and the page checks a
// link as an annotator's browser would; an annotator then opens a recording, a BrainVision recording of three files,
// which comes from the repository by itself, with its fingerprint checked; the link is never written to the
// interaction log. A recording whose share refuses other pages says so and offers the download and choice instead.
// Everything is put back afterwards: other tests share this study.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { clickDialogButton, signIn, waitForRoute, waitForTraces } from './helpers.mjs';
import { recordEvents, sentEvents } from './l_links.e2e.mjs';

const PASSWORD = 'electrotag';
const OPEN = 'Open123456';
const SHUT = 'Shut123456';
const SUB1 = 'sub-001/eeg/sub-001_task-rest_eeg.vhdr';

async function api(t, token, p, body) {
  const res = await fetch(`${t.study.base}api/v1${p}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-ElectroTag': '1', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body || {}) });
  const data = await res.json();
  if (!res.ok) throw new Error(`${p}: ${res.status} ${JSON.stringify(data)}`);
  return data;
}

/** A stand-in Nextcloud: /public.php/dav/files/<token>/<path> serves the file of the folder, with CORS for OPEN only. */
async function nextcloud(folder) {
  const seen = [];
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    const m = url.pathname.match(/^\/public\.php\/dav\/files\/([A-Za-z0-9]+)\/(.+)$/);
    seen.push({ path: url.pathname, token: m ? m[1] : '', headers: req.headers });
    const cors = m && m[1] === OPEN ? { 'Access-Control-Allow-Origin': '*', 'Access-Control-Expose-Headers': 'Content-Disposition, Content-Length' } : {};
    if (!m || ![OPEN, SHUT].includes(m[1])) { res.writeHead(404, cors); res.end(); return; }
    const rel = decodeURIComponent(m[2]);
    const file = path.join(folder, rel);
    if (rel.split('/').includes('..') || !fs.existsSync(file)) { res.writeHead(404, cors); res.end(); return; }
    const bytes = fs.readFileSync(file);
    res.writeHead(200, { ...cors, 'Content-Type': 'application/octet-stream', 'Content-Length': String(bytes.length),
      'Content-Disposition': `attachment; filename="${path.basename(file)}"` });
    res.end(bytes);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { base: `http://127.0.0.1:${server.address().port}`, seen, close: () => new Promise((r) => server.close(r)) };
}

export const tests = [
  {
    name: 'on the study server: the study team links a dataset to its online repository, and an annotator\'s recording comes from there by itself',
    needs: 'study',
    async run(t) {
      const { assert } = t;
      const repo = await nextcloud(path.join(t.study.dir, 'recordings', 'study'));
      const admin = (await api(t, null, '/login', { annotator_id: 'ADMIN', password: PASSWORD })).token;
      // An annotator of its own (other tests share this study and save work): given the BrainVision recording sub-001
      // and another, to try a share that refuses other pages.
      const listed = (await api(t, admin, '/admin/recordings_list', { scope: 'study' })).recordings;
      const usable = listed.filter((r) => !r.retired && r.power_line_hz);
      const picks = [usable.find((r) => r.recording_id === SUB1) || usable[0], usable.find((r) => r.recording_id !== SUB1 && r !== usable[0]) || usable[1]];
      assert.ok(picks[0] && picks[1] && picks[0] !== picks[1], 'the study has two recordings to give');
      const who = `R${String(Date.now()).slice(-6)}`;
      await api(t, admin, '/admin/user_add', { annotator_id: who, display_name: 'Repository tester', password: PASSWORD, roles: ['annotator'] });
      await api(t, admin, '/admin/assign', { annotator_ids: [who], recording_ids: picks.map((r) => r.recording_id) });
      await api(t, admin, '/admin/training_let_through', { annotator_id: who, open: true }).catch(() => {});
      const [first, other] = picks;
      const dataset = listed.find((r) => r.recording_id === first.recording_id).dataset_id || 'study-recordings';
      const linkedBefore = new Set((await api(t, admin, '/admin/repository_links_list', {})).recordings.map((r) => r.recording_id));
      try {
        // The study team: switched on in Study settings.
        const team = await t.newPage({ url: t.study.base, width: 1440, height: 900 });
        await signIn(team, 'ADMIN', PASSWORD);
        await team.waitForFunction(() => globalThis.ElectroTag && /^admin/.test(globalThis.ElectroTag.route || ''), null, { timeout: 30000 });
        await team.evaluate(() => globalThis.ElectroTag.showAdmin('admin-settings'));
        await waitForRoute(team, 'admin-settings');
        const box = team.locator('input[name="online_repository"]');
        await box.waitFor();
        assert.equal(await box.isChecked(), false, 'off by default');
        await box.check();
        await team.click('[data-log="settings-save"]');
        await team.locator('.success', { hasText: 'The settings are saved' }).waitFor({ timeout: 15000 });
        assert.equal((await api(t, admin, '/admin/settings_get', {})).settings.loading.online_repository, true);

        // Recordings: the dataset linked to the shared folder, and one link checked as an annotator's browser would.
        await team.evaluate(() => globalThis.ElectroTag.showAdmin('admin-recordings'));
        await waitForRoute(team, 'admin-recordings');
        const card = team.locator('[data-card="repository"]');
        await card.waitFor({ state: 'visible', timeout: 15000 });
        await card.locator('input[name="repository_folder"]').fill(`${repo.base}/s/${OPEN}`);
        await card.locator('select').selectOption(`dataset:${dataset}`);
        await card.locator('[data-log="repository-link-folder"]').click();
        await card.locator('.success', { hasText: 'ElectroTag can read' }).waitFor({ timeout: 30000 });
        assert.match(await card.textContent(), /Linked \d+ recordings?/);
        await t.screenshot(team, 'online_repository_linked');
        const linked = (await api(t, admin, '/admin/repository_links_list', {})).recordings;
        const mineLinked = linked.find((r) => r.recording_id === first.recording_id);
        assert.ok(mineLinked && mineLinked.how === 'folder', `${first.recording_id} is linked from its folder`);
        const row = team.locator(`tr[data-key="study|${first.recording_id}"]`);
        await row.locator('.chip', { hasText: 'Online' }).waitFor({ timeout: 15000 });
        await row.locator('button', { hasText: 'Manage' }).click();
        const links = team.locator('.repository-detail textarea[name="repository_links"]');
        await team.waitForFunction(() => (document.querySelector('.repository-detail textarea') || {}).value, null, { timeout: 15000 });
        assert.equal(await links.inputValue(), mineLinked.links.join('\n'));
        assert.ok(mineLinked.links[0].startsWith(`${repo.base}/public.php/dav/files/${OPEN}/`));
        const audit = await api(t, admin, '/admin/audit', {});
        assert.ok(!JSON.stringify(audit.entries.slice(0, 3)).includes(OPEN), 'the share link is not in the audit log');

        // The annotator: the recording (three BrainVision files, for sub-001) comes from the repository, with no file chosen.
        const page = await t.newPage({ url: t.study.base, width: 1440, height: 900 });
        await signIn(page, who, PASSWORD);
        await waitForRoute(page, 'home', 30000);
        await recordEvents(page);
        const item = await page.evaluate((rid) => globalThis.ElectroTag.assignments.items.find((i) => i.recording_id === rid), first.recording_id);
        assert.equal(item.status, 'todo');
        assert.deepEqual(item.repository.links, mineLinked.links);
        repo.seen.length = 0; // (the study team's check asked for one file already)
        await page.evaluate((rid) => globalThis.ElectroTag.openAssignment(globalThis.ElectroTag.assignments.items.find((i) => i.recording_id === rid)), first.recording_id);
        await waitForRoute(page, 'annotate', 60000);
        await waitForTraces(page);
        assert.equal(await page.evaluate(() => globalThis.ElectroTag.ws.s.recording.fileName), first.file_name);
        const asked = repo.seen.filter((r) => r.token === OPEN);
        if (first.recording_id === SUB1) assert.deepEqual(asked.map((r) => path.extname(r.path)).sort(), ['.eeg', '.vhdr', '.vmrk'], JSON.stringify(repo.seen.map((r) => r.path)));
        else assert.equal(asked.length, mineLinked.links.length);
        assert.ok(asked.every((r) => r.headers.cookie === undefined && r.headers.referer === undefined), 'no cookies or referrer go to the repository');
        const events = await sentEvents(page);
        assert.ok(events.some((e) => e.type === 'link_fetched' && e.from === 'repository' && e.files === mineLinked.links.length), 'link_fetched from the repository');
        assert.ok(!JSON.stringify(events).includes(OPEN), 'the link is never logged');
        await page.click('[data-log="close"]');
        await clickDialogButton(page, 'Discard and close');
        await waitForRoute(page, 'home');

        // A share that does not let other pages read its files: said in plain words, with the download and choice.
        await api(t, admin, '/admin/repository_links_set', { items: [{ recording_id: other.recording_id, links: [`${repo.base}/public.php/dav/files/${SHUT}/${other.recording_id}`] }] });
        await page.reload();
        await page.waitForFunction(() => globalThis.ElectroTag && globalThis.ElectroTag.route === 'home', null, { timeout: 30000 });
        await page.evaluate((rid) => globalThis.ElectroTag.openAssignment(globalThis.ElectroTag.assignments.items.find((i) => i.recording_id === rid)), other.recording_id);
        await waitForRoute(page, 'open');
        await page.waitForSelector('.link-status .banner', { timeout: 30000 });
        const said = await page.textContent('.link-status');
        assert.match(said, /could not be fetched from the study's online repository/);
        assert.match(said, /Let your study team know/);
        assert.ok(await page.locator('[data-log="link-download"]').count(), 'the download is offered');
        assert.equal(await page.inputValue('.link-panel textarea'), '', 'the link is not shown');
        await t.screenshot(page, 'online_repository_refused');
        // The browser itself reports the refused request on the console, as it should.
        for (let i = t.errors.length - 1; i >= 0; i--) if (t.errors[i].includes(SHUT) || /Access-Control-Allow-Origin|net::ERR_FAILED/.test(t.errors[i])) t.errors.splice(i, 1);
      } finally {
        // the links this test made taken off again (by place), and the setting off
        const made = (await api(t, admin, '/admin/repository_links_list', {}).catch(() => ({ recordings: [] }))).recordings.filter((r) => !linkedBefore.has(r.recording_id));
        for (const scope of new Set(made.map((r) => r.scope))) {
          await api(t, admin, '/admin/repository_links_set', { scope, items: made.filter((r) => r.scope === scope).map((r) => ({ recording_id: r.recording_id, links: [] })) }).catch(() => {});
        }
        await api(t, admin, '/admin/settings_update', { settings: { loading: { online_repository: false } } }).catch(() => {});
        await repo.close();
      }
    },
  },
];
