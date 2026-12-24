// 模拟两个人各自在自己的电脑上改，再先后上线
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const tmp = mkdtempSync(join(tmpdir(), 'room-'));
test.after(() => rmSync(tmp, { recursive: true, force: true }));

// 不读电脑上真正的 Git 设定
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' };
const git = (cwd, ...a) => execFileSync('git', a, { cwd, env, encoding: 'utf8', stdio: 'pipe' }).trim();
const run = (cwd, script, ...a) => { const r = spawnSync(process.execPath, [`tools/${script}.mjs`, ...a], { cwd, env, encoding: 'utf8' }); return { code: r.status, out: r.stdout + r.stderr }; };
const iam = (cwd, name, email = `${name}@users.noreply.github.com`) => { git(cwd, 'config', 'user.name', name); git(cwd, 'config', 'user.email', email); };
const box = (name, at, extra = '') => `export default { name: '${name}', at: [${at}], size: [1, 1, 1], ${extra} build(k) { k.box('berry', [0.9, 0.9, 0.9]); } };\n`;

const hub = join(tmp, 'hub.git');
const a = join(tmp, 'a');
const b = join(tmp, 'b');

test('两个人一起改', async (t) => {
  git(tmp, 'init', '--bare', '-b', 'main', hub);
  cpSync(ROOT, a, { recursive: true, filter: (p) => !['.git', 'node_modules', 'dist'].includes(basename(p)) });
  // 用空房间来测，不受真房间内容影响
  for (const f of readdirSync(join(a, 'room/things'))) rmSync(join(a, 'room/things', f));
  writeFileSync(join(a, 'room/people/friend.js'), "export default { name: '阿明', git: ['ming'] };\n");
  git(a, 'init', '-b', 'main');
  git(a, 'remote', 'add', 'origin', hub);
  iam(a, 'mei');
  writeFileSync(join(a, 'room/things/lamp.js'), box('灯', '1, 1'));

  await t.test('第一次上线', () => {
    const r = run(a, 'ship', '房间开张');
    assert.equal(r.code, 0, r.out);
    git(tmp, 'clone', hub, b);
    iam(b, 'ming');
  });

  await t.test('同时加不同的东西，两边都保留', () => {
    writeFileSync(join(a, 'room/things/cat.js'), box('猫', '3, 1'));
    writeFileSync(join(b, 'room/things/dog.js'), box('狗', '5, 1'));
    assert.equal(run(a, 'ship', '加了一只猫').code, 0);
    const r = run(b, 'ship', '加了一只狗');
    assert.equal(r.code, 0, r.out);
    assert.deepEqual(readdirSync(join(b, 'room/things')).sort(), ['cat.js', 'dog.js', 'lamp.js']);
  });

  await t.test('放到同一个位置会被挡下，挪开就能上线', () => {
    git(a, 'pull', '--rebase', 'origin', 'main');
    writeFileSync(join(a, 'room/things/tree.js'), box('树', '7, 7'));
    writeFileSync(join(b, 'room/things/rock.js'), box('石头', '7.5, 7'));
    assert.equal(run(a, 'ship', '种了一棵树').code, 0);
    const r = run(b, 'ship', '搬来一块石头');
    assert.equal(r.code, 1);
    assert.match(r.out, /重叠/);
    assert.doesNotMatch(git(hub, 'log', '--format=%s', 'main'), /石头/);
    writeFileSync(join(b, 'room/things/rock.js'), box('石头', '5, 7'));
    assert.equal(run(b, 'ship', '石头挪开一点').code, 0);
  });

  await t.test('改到同一个文件：不会盖掉对方，也不会卡在一半', () => {
    git(a, 'pull', '--rebase', 'origin', 'main');
    writeFileSync(join(a, 'room/things/cat.js'), box('黑猫', '3, 1'));
    writeFileSync(join(b, 'room/things/cat.js'), box('白猫', '3, 1'));
    assert.equal(run(a, 'ship', '猫变黑了').code, 0);
    const r = run(b, 'ship', '猫变白了');
    assert.equal(r.code, 1);
    assert.match(r.out, /room\/things\/cat\.js/);
    assert.match(git(hub, 'show', 'main:room/things/cat.js'), /黑猫/);
    assert.match(readFileSync(join(b, 'room/things/cat.js'), 'utf8'), /白猫/);
    assert.equal(git(b, 'status', '--porcelain'), '');
    git(b, 'reset', '--hard', 'origin/main');
  });

  await t.test('坏掉的东西不能上线', () => {
    writeFileSync(join(b, 'room/things/bad.js'), 'export default { name: "坏的", at: [1, 5], size: [1, 1, 1], build(k) { k.box("berry", [3, 1, 1]); } };\n');
    const r = run(b, 'ship', '加了坏东西');
    assert.equal(r.code, 1);
    assert.match(r.out, /超出 size/);
    rmSync(join(b, 'room/things/bad.js'));
  });

  await t.test('真实邮箱会先提醒', () => {
    iam(b, 'ming', 'ming@example.com');
    writeFileSync(join(b, 'room/things/cup.js'), box('杯子', '1, 5'));
    const r = run(b, 'ship', '加了杯子');
    assert.equal(r.code, 1);
    assert.match(r.out, /真实邮箱/);
    iam(b, 'ming');
    assert.equal(run(b, 'ship', '加了杯子').code, 0);
  });

  await t.test('命令行没登录或没有权限时，会说清楚下一步', async () => {
    // 假的 GitHub：一律要求登录（401）或拒绝（403）
    const fake = spawn(process.execPath, ['-e', `
      const s = require('http').createServer((q, r) => { const c = q.url.startsWith('/401') ? 401 : 403; r.writeHead(c, c === 401 ? { 'www-authenticate': 'Basic realm="x"' } : {}); r.end(); });
      s.listen(0, '127.0.0.1', () => console.log(s.address().port));`]);
    const port = await new Promise((ok) => { fake.stdout.once('data', (d) => ok(String(d).trim())); });
    try {
      writeFileSync(join(b, 'room/things/pot.js'), box('锅', '3, 5'));
      git(b, 'config', 'remote.origin.pushurl', `http://127.0.0.1:${port}/401/x.git`);
      assert.match(run(b, 'ship', '加了一口锅').out, /Push origin/);
      git(b, 'config', 'remote.origin.pushurl', `http://127.0.0.1:${port}/403/x.git`);
      assert.match(run(b, 'ship', '再试一次').out, /没有修改这个仓库的权限/);
      git(b, 'config', '--unset', 'remote.origin.pushurl');
      const r = run(b, 'ship', '登录好了再试');
      assert.equal(r.code, 0, r.out);
      assert.match(git(hub, 'log', '-1', '--format=%s', 'main'), /加了一口锅/);
    } finally { fake.kill(); }
  });

  await t.test('打包后的网站知道谁加的、谁改的，而且不含邮箱', () => {
    git(a, 'pull', '--rebase', 'origin', 'main');
    writeFileSync(join(a, 'room/things/pot.js'), box('大锅', '3, 5'));
    git(a, 'commit', '-am', '悄悄换了锅');
    const r = run(a, 'build');
    assert.equal(r.code, 0, r.out);
    const raw = readFileSync(join(a, 'dist/manifest.json'), 'utf8');
    const m = JSON.parse(raw);
    const by = Object.fromEntries(m.floors[0].things.map((x) => [x.id, x]));
    assert.equal(by.dog.added.who, '阿明');
    assert.equal(by.cat.added.who, 'mei');
    assert.deepEqual(m.floors.map((f) => f.id), ['room', 'basement', 'hall']);
    assert.ok(m.floors.flatMap((f) => [...f.things, ...f.guests, f]).every((x) => readFileSync(join(a, 'dist', m.base, x.file), 'utf8').length > 0));
    assert.equal(m.changes[0].what, '加了一口锅'); // 「悄悄」开头的改动不写出来
    assert.doesNotMatch(raw, /悄悄/);
    assert.equal(by.pot.changed.when, by.pot.added.when);
    assert.doesNotMatch(raw, /@/);
    assert.ok(readFileSync(join(a, 'dist', m.base, 'site/main.js'), 'utf8').length > 0);
  });
});
