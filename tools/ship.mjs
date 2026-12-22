// 上线：检查 → 提交 → 合并朋友的改动 → 再检查 → 推上 GitHub。
// 用法：npm run ship -- "在窗边放了一盆仙人掌"
import { execFileSync, spawnSync } from 'node:child_process';
import { ROOT } from './scan.mjs';

process.env.GIT_TERMINAL_PROMPT = '0'; // 没登录就直接说，不要停在那里等人输入密码
const stop = (msg) => { console.log(msg); process.exit(1); };
const git = (...a) => execFileSync('git', ['-c', 'core.quotepath=off', ...a], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const attempt = (...a) => { try { return { ok: true, out: git(...a) }; } catch (e) { return { ok: false, out: `${e.stdout ?? ''}${e.stderr ?? ''}`.trim() }; } };
const checked = () => spawnSync(process.execPath, ['tools/check.mjs'], { cwd: ROOT, stdio: 'inherit' }).status === 0;

const what = process.argv.slice(2).join(' ').trim();
if (!what) stop('要写一句改了什么，例如：npm run ship -- "在窗边放了一盆仙人掌"');
if (!attempt('rev-parse', '--git-dir').ok || attempt('rev-parse', '--show-prefix').out) stop('这个文件夹还不是 Git 仓库，先发布到 GitHub。');
const branch = git('branch', '--show-current');
if (branch !== 'main') stop(`现在在「${branch || '没有分支'}」，网站只看 main 分支。先切回 main。`);
if (!attempt('remote', 'get-url', 'origin').ok) stop('还没有连到 GitHub，先发布仓库。');

// 仓库是公开的，提交记录里的邮箱谁都看得到
const email = attempt('config', 'user.email').out;
if (!attempt('config', 'user.name').out || !email) stop('Git 还没设定名字和邮箱，先设定好。');
if (!/@users\.noreply\.github\.com$/i.test(email) && attempt('config', 'room.showemail').out !== 'true') {
  stop([
    '先停一下：你的 Git 用的是真实邮箱，上线后会公开在改动记录里。',
    '改用 GitHub 的隐藏邮箱（在 GitHub 网站 Settings → Emails 里可以找到）：',
    '  git config user.email "你的隐藏邮箱"',
    '如果本人不介意公开：git config room.showemail true',
  ].join('\n'));
}

if (!checked()) stop('\n还没上线。改好上面的问题再试一次。');
git('add', '-A', '--', 'room', 'site', 'tools', 'test', '.github', '.claude/launch.json', '.gitignore', 'package.json', 'CLAUDE.md', 'README.md');
if (git('diff', '--cached', '--name-only')) git('commit', '-m', what);
else if (attempt('rev-list', '--count', '@{u}..HEAD').out === '0') stop('没有新的改动要上线。');

for (let i = 0; i < 3; i++) {
  const exists = attempt('ls-remote', '--exit-code', 'origin', 'main').ok;
  if (exists) {
    const r = attempt('pull', '--rebase', '--autostash', 'origin', 'main');
    if (!r.ok) {
      const files = attempt('diff', '--name-only', '--diff-filter=U').out;
      attempt('rebase', '--abort');
      stop(`朋友刚好改了同一个文件，没办法自动合并：\n${files || r.out}\n\n还没上线，你的改动已经存在这台电脑上。先看双方各改了什么，合并好再上线。`);
    }
    if (!checked()) stop('\n还没上线。朋友刚加的东西和你的撞在一起了，挪一下自己的，再试一次。');
  }
  const p = attempt('push', '-u', 'origin', 'main');
  if (p.ok) { console.log(`上线了：${what}\n网站通常几分钟内会更新。`); process.exit(0); }
  if (/could not read (Username|Password)|Authentication failed|terminal prompts disabled|Permission denied \(publickey/i.test(p.out)) {
    stop('还差一步：改动已经存好，也和朋友的合并好了，但这台电脑的命令行没有登录 GitHub。\n打开 GitHub Desktop，按上方的「Push origin」就会上线。');
  }
  if (/\b403\b|Permission to .* denied|Repository not found/i.test(p.out)) {
    stop('还没上线：这个 GitHub 账号没有修改这个仓库的权限。请房主到仓库的 Settings → Collaborators 邀请你，接受邀请后再试一次。');
  }
  if (!/rejected|fetch first|non-fast-forward/i.test(p.out)) stop(`推不上 GitHub：\n${p.out}`);
}
stop('朋友一直在上线，稍等一下再试。你的改动已经存在这台电脑上。');
