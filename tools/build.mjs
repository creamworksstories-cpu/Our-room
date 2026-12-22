// 打包成网站，放到 dist/。GitHub 会自动执行，平时不用手动跑。
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, manifest } from './scan.mjs';
import { check, report } from './check.mjs';

if (!report(await check())) process.exit(1);
const m = await manifest();
const dist = join(ROOT, 'dist');
rmSync(dist, { recursive: true, force: true });
// 每个版本放在自己的文件夹，浏览器才不会拿到旧的
const base = `v-${m.rev}`;
mkdirSync(join(dist, base), { recursive: true });
for (const dir of ['site', 'room']) cpSync(join(ROOT, dir), join(dist, base, dir), { recursive: true });
cpSync(join(ROOT, 'site/index.html'), join(dist, 'index.html'));
writeFileSync(join(dist, 'manifest.json'), JSON.stringify({ ...m, base: `${base}/` }));
writeFileSync(join(dist, '.nojekyll'), '');
console.log(`打包好了：dist/，版本 ${m.rev}`);
