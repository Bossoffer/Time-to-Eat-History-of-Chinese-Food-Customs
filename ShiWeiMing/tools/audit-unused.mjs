// 找出没有被任何页面 / CSS / JS 引用的本地文件（清掉模板残留）
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, join, resolve, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const skip = new Set(['tools', 'preview', 'node_modules']);
const all = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (skip.has(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full); else all.push(full);
  }
})(root);

const refs = new Set();
const texts = [];
for (const f of all.filter(f => /\.(html|css|js|md)$/i.test(f))) texts.push(readFileSync(f, 'utf8'));
for (const t of texts) {
  for (const m of t.matchAll(/(?:["'(])((?:\.\.\/)?(?:img|css|js|audio)\/[^"'()\s]+|[\w-]+\.html)(?:["')])/g)) {
    refs.add(m[1].replace(/^(\.\.\/)+/, '').split(/[?#]/)[0]);
  }
}

const unreferenced = all
  .map(f => relative(root, f).replace(/\\/g, '/'))
  .filter(rel => !/\.(html)$/.test(rel) && !refs.has(rel))
  .filter(rel => !rel.startsWith('使用说明') && rel !== 'README.md');

const total = all.reduce((n, f) => n + statSync(f).size, 0);
console.log(`文件总数 ${all.length}，合 ${(total / 1048576).toFixed(2)} MB，引用 ${refs.size} 条`);
console.log(unreferenced.length ? `未被引用：\n  ${unreferenced.join('\n  ')}` : '没有被遗弃的文件。');
const unusedBytes = unreferenced.reduce((n, rel) => n + statSync(join(root, rel)).size, 0);
console.log(`未被引用合计 ${(unusedBytes / 1024).toFixed(0)} KB`);