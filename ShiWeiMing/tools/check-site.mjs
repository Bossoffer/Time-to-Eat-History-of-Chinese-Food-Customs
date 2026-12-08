// 静态站点自检：本地资源是否存在、站内锚点是否有落点。
// 用法：在 shiweiming 目录执行 `node tools/check-site.mjs`
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pages = readdirSync(root).filter(f => f.endsWith('.html'));
const problems = [];
const pageIds = new Map();

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

for (const page of pages) {
  const html = readFileSync(join(root, page), 'utf8');
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
  pageIds.set(page, ids);
}

for (const page of pages) {
  const html = readFileSync(join(root, page), 'utf8');
  const ids = pageIds.get(page);
  const refs = [
    ...[...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => ({ value: m[1], kind: 'ref' })),
    ...[...html.matchAll(/(?:srcset|data-src)="([^"]+)"/g)].map(m => ({ value: m[1], kind: 'ref' }))
  ];
  for (const { value } of refs) {
    if (/^(https?:|mailto:|tel:|javascript:|data:)/i.test(value)) continue;
    const [target, hashPart] = value.split('#');
    const [filePart] = target.split('?');
    if (!filePart) {
      const id = hashPart || '';
      if (id && !ids.has(id)) problems.push(`${page}: 锚点 #${id} 在本页不存在`);
      continue;
    }
    const file = resolve(root, filePart);
    if (!existsSync(file)) {
      problems.push(`${page}: 文件缺失 ${value}`);
      continue;
    }
    if (hashPart && extname(file) === '.html') {
      const targetPage = relative(root, file).replace(/\\/g, '/');
      const targetIds = pageIds.get(targetPage);
      if (targetIds && !targetIds.has(hashPart)) {
        problems.push(`${page}: ${value} 的目标页没有 id="${hashPart}"`);
      }
    }
  }
}

for (const file of walk(root).filter(f => f.endsWith('.css'))) {
  const css = readFileSync(file, 'utf8');
  for (const match of css.matchAll(/url\((['"]?)([^'")]+)\1\)/g)) {
    const url = match[2].trim();
    if (/^(https?:|data:)/i.test(url)) continue;
    const target = resolve(dirname(file), url.split(/[?#]/)[0]);
    if (!existsSync(target)) problems.push(`${relative(root, file).replace(/\\/g, '/')}: CSS 资源缺失 ${url}`);
  }
}

if (problems.length) {
  console.error(`发现 ${problems.length} 个问题：`);
  for (const line of problems) console.error(' - ' + line);
  process.exitCode = 1;
} else {
  console.log(`OK：${pages.length} 个页面，本地资源与站内锚点全部有效。`);
}