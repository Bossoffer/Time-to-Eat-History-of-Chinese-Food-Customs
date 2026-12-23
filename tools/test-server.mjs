// 端到端自检：拉起 tools/serve.mjs，检查状态码与 Range，再把它关掉。
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const port = 4191;
const child = spawn(process.execPath, ['tools/serve.mjs', String(port), '.'], { stdio: ['ignore', 'pipe', 'pipe'] });
child.stdout.on('data', d => process.stdout.write('[serve] ' + d));
child.stderr.on('data', d => process.stderr.write('[serve] ' + d));

const base = `http://127.0.0.1:${port}`;
async function probe(path, headers) {
  try {
    const res = await fetch(base + path, { headers });
    const buf = await res.arrayBuffer();
    return { path, status: res.status, type: (res.headers.get('content-type') || '').split(';')[0], bytes: buf.byteLength, range: res.headers.get('content-range') };
  } catch (err) {
    return { path, error: err.message };
  }
}

let ok = true;
for (let i = 0; i < 20; i++) {
  try { await fetch(base + '/index.html'); break; } catch { await sleep(150); }
}

const rows = [
  await probe('/'),
  await probe('/audio/demo-tea.mp3', { Range: 'bytes=0-1023' }),
  await probe('/audio/demo-tea.mp3'),
  await probe('/nope.html'),
  await probe('/..%2f..%2f..%2fWindows%2fwin.ini')
];
for (const r of rows) console.log(JSON.stringify(r));

const checks = [
  ['首页 200', rows[0].status === 200 && rows[0].type === 'text/html'],
  ['音频 Range 206 且长度 1024', rows[1].status === 206 && rows[1].bytes === 1024 && /^bytes 0-1023\//.test(rows[1].range || '')],
  ['音频整段 200', rows[2].status === 200 && rows[2].type === 'audio/mpeg'],
  ['缺文件 404', rows[3].status === 404],
  ['越界路径被挡', rows[4].status === 403 || rows[4].status === 404]
];
for (const [name, pass] of checks) {
  console.log(`${pass ? 'PASS' : 'FAIL'} ${name}`);
  if (!pass) ok = false;
}
child.kill();
process.exitCode = ok ? 0 : 1;