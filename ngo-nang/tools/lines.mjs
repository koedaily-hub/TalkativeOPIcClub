import fs from 'node:fs'; import { ACTS, COMMON, ALT, ATT, PHRASES, DRIFT } from '../src/data/content.js'; import { vid } from '../src/data/voice-id.js';
const V = { mit: ['af_heart', 1.02], teo: ['am_puck', .96], na: ['bf_emma', .93], mau: ['af_sarah', .92] }, SP = { plead: .9, sincere: .84, bold: .98, joke: 1.03 };
const out = new Map(), add = (who, en, att) => { if (!en) return; const id = vid(who, en, att); out.set(id, { id, say: en.replace(/Tèo/g, 'Tay-oh').replace(/Mít/g, 'Meet').replace(/\bTí\b/g, 'Tee'), voice: V[who][0], speed: att ? SP[att] : V[who][1] }); };
for (const a of ACTS) { for (const t of a.turns) { const w = t.who || a.who; [t.s, t.near, t.off, t.no, ...(t.on || []).map(x => x[1]), ...Object.values(t.hit)].filter(Boolean).forEach(x => add(w, x.en)); t.cards.forEach(c => add('mau', c.en, c.a)); }
  a.end.forEach(e => e.who && e.who !== 'ba' && add(e.who, e.en)); a.own.forEach(o => { add(a.who, o.s.en); add(a.who, o.r.en); (o.on || []).forEach(x => add(a.who, x[1].en)); }); }
for (const w of ['mit', 'teo', 'na']) { add(w, COMMON.unclear.en); COMMON.silent.forEach(x => add(w, x.en)); }
ALT.forEach(([p, en, a]) => add('mau', en, a));
for (const p in PHRASES) add('mau', PHRASES[p].s.en, 'sincere');
for (const w in DRIFT) DRIFT[w].forEach(x => add(w, x.en));
for (const f of fs.readdirSync('audio/may')) if (!out.has(f.slice(0, -4))) fs.unlinkSync('audio/may/' + f); // bỏ giọng của câu không còn dùng
fs.writeFileSync('/tmp/lines.json', JSON.stringify([...out.values()])); console.log(out.size, 'câu');
// danh sách thu âm cho Koe: làm phần 1 trước, phần 2 và 3 khi có thời gian
const all = ACTS.flatMap(a => a.turns.flatMap(t => t.cards)), done = new Set(); let n = 0, md = '';
const row = (en, a) => { const f = vid('mau', en, a); if (done.has(f)) return; done.add(f); md += `| ${++n} | ${en} | ${ATT[a].vi} | ${ATT[a].tip} | \`${f}.mp3\` |\n`; };
const head = h => { md += `\n## ${h}\n\n| # | Câu | Thái độ | Cách đọc | Tên tệp |\n|---|---|---|---|---|\n`; };
head('Phần 1. Hai khung câu chính (nên thu trước)'); all.filter(c => PHRASES[c.p].t === 'frame').forEach(c => row(c.en, c.a)); ALT.forEach(([p, en, a]) => row(en, a)); const n1 = n;
head('Phần 2. Câu mẫu trong chuyện'); all.forEach(c => row(c.en, c.a)); const n2 = n - n1;
head('Phần 3. Câu trong file của Koe (không bắt buộc)'); for (const p in PHRASES) row(PHRASES[p].s.en, 'sincere');
fs.writeFileSync('docs/danh-sach-thu-am.md', `# Danh sách thu âm cho Koe\n\nPhần 1 có ${n1} câu, phần 2 có ${n2} câu, phần 3 có ${n - n1 - n2} câu. Thu mỗi câu thành một tệp mp3, đặt đúng tên ở cột cuối, chép vào \`audio/koe/\` rồi nhờ AI lập trình "đóng gói lại". Câu nào chưa có thì game tự dùng giọng máy tạm.\n${md}`);
