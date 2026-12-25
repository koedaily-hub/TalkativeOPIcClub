import './ui/style.css';
import { fonts } from './ui/fonts.js'; import { ART, I } from './ui/art.js';
import { ACTS, PHRASES, ATT, NAMES, COMMON, ALT, DRIFT } from './data/content.js';
import { best, reply, tip, norm } from './game/matcher.js'; import { ear, listen, record, inApp } from './game/ear.js';
import * as au from './game/audio.js'; import { S, save, wipe, credit, lvl } from './game/save.js';
import { Stage } from './three/stage.js';

const $ = (q, r = document) => r.querySelector(q), ui = $('#ui'), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));
const el = (h, p = ui) => { const t = document.createElement('template'); t.innerHTML = h.trim(); const e = t.content.firstElementChild; p?.append(e); return e; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const EMO = 'https://emoshadowing.koedaily.com';
let st, run = 0, act, skipFn = null; // run: mã lượt chơi hiện tại, đổi số là mọi việc cũ dừng lại
class Stop extends Error {}
const alive = r => { if (r !== run) throw new Stop(); };
const safe = p => p.catch(e => { if (!(e instanceof Stop)) { console.error(e); toast('Có trục trặc nhỏ. Mở lại màn giúp mình nhé.', 't'); } });

/* ---------- giao diện nền ---------- */
el(`<div id="top"><div><button class="ic" data-a="map" aria-label="Bản đồ ngõ">${I.map}</button></div><div><button class="ic" data-a="book" aria-label="Sổ tay ngõ">${I.book}</button><button class="ic" data-a="set" aria-label="Cài đặt">${I.gear}</button></div></div>`);
const subE = el('<button id="sub" class="off" aria-live="polite"></button>'), pan = el('<div id="pan" class="off"></div>'), toastE = el('<div id="toast" aria-live="polite"></div>');
const layout = () => { const land = innerWidth >= 900 && innerWidth / innerHeight >= 1.2, on = !pan.classList.contains('off'), h = on && !land ? pan.offsetHeight : 0; document.documentElement.style.setProperty('--ph', h + 'px'); if (!st) return; st.offXTo = land && (on || !subE.classList.contains('off')) ? (innerWidth >= 1600 ? 285 : 228) : 0; const sh = subE.classList.contains('off') ? 0 : subE.getBoundingClientRect().height + (land ? 44 : 30); st.free = innerHeight - h - sh; };
const clampN = (x, a, b) => Math.min(b, Math.max(a, x)); new ResizeObserver(layout).observe(pan); addEventListener('resize', () => setTimeout(layout, 60));
function toast(h, c = '') { const t = el(`<div class="${c}">${h}</div>`, toastE); setTimeout(() => t.remove(), c === 't' ? 6500 : 2600); }
const hidePan = () => { pan.classList.add('off'); layout(); }, showPan = h => { pan.innerHTML = h; pan.classList.remove('off'); layout(); };
let subData; function sub(who, en, vi) { subData = { who, en, vi }; const only = !en; subE.innerHTML = `<b class="n">${NAMES[who][0]}</b>${en ? `<div class="en" lang="en">${esc(en)}</div>` : ''}${only || S.vi || subE.dataset.v === '1' ? `<div class="vi">${esc(vi)}</div>` : '<div class="tg">Chạm để xem tiếng Việt</div>'}`; subE.classList.remove('off'); layout(); }
const hideSub = () => { subE.classList.add('off'); layout(); };
subE.onclick = () => { if (!subData?.en) return skipFn?.(); subE.dataset.v = subE.dataset.v === '1' ? '' : '1'; sub(subData.who, subData.en, subData.vi); };
$('#cv').onclick = () => skipFn?.();

async function speak(who, x, r, { cam = 'talk', keep } = {}) {
  alive(r); subE.dataset.v = ''; sub(who, x.en, x.vi); if (st.people[who]) { st.people[who].mood(x.f || 'smile'); st.go(st.frame(who, cam), 3); }
  talker = who; let skip; const s = new Promise(res => { skip = skipFn = () => { au.hush(); res(); }; });
  if (x.en) await Promise.race([au.say(who, x.en), s]); else { au.sfx('ba'); await Promise.race([wait(Math.max(1900, x.vi.length * 62)), s]); }
  if (skipFn === skip) skipFn = null; talker = null; alive(r); if (!keep) { await wait(260); alive(r); }
}
let talker = null;

/* ---------- lá bài ---------- */
const stars = n => `<span class="st" aria-label="Cấp ${n}">${I.star.repeat(n)}</span>`;
const card = (p, o = {}) => { const P = PHRASES[p], n = lvl(p); return `<button class="card l${n} ${o.solo ? 'solo' : ''}" data-p="${p}" aria-pressed="${!!o.on}"><span class="art">${ART[p]}</span><span class="tx"><span class="en" lang="en" style="display:block">${P.en}</span><span class="vi" style="display:block">${P.vi}</span></span>${n ? stars(n) : ''}</button>`; };

/* ---------- xin micro ---------- */
function sheet(h, onClose) { const s = el(`<div class="sheet" role="dialog" aria-modal="true"><div>${h}</div></div>`); const close = v => { s.remove(); onClose?.(v); }; s.addEventListener('click', e => { if (e.target === s && !s.dataset.lock) close(); const x = e.target.closest('[data-x]'); if (x) close(x.dataset.x); }); s.close = close; $('button,a', s)?.focus({ preventScroll:true }); return s; }
const PRIV = 'Trình duyệt có thể gửi giọng nói tới Google, Apple hoặc Microsoft để chuyển thành chữ. Ngõ Nắng không lưu bản ghi âm của bạn.';
const askMic = () => S.mic ? Promise.resolve(true) : new Promise(res => sheet(`<h2>Cho Ngõ Nắng nghe bạn nói nhé?</h2><p>Trong game này, <b>giọng nói của bạn là cách duy nhất để làm trời nắng lại</b>. Trình duyệt sắp hỏi quyền dùng micro, bạn bấm “Cho phép” giúp mình.</p><p style="font-size:15px;color:var(--ink2)">${PRIV}</p><div class="row"><button class="b p" data-x="ok">Bật micro và nói</button></div>`, v => { if (v === 'ok') { S.mic = true; save(); } res(v === 'ok'); }));
function helpMic(code) { const ios = /iPhone|iPad/i.test(navigator.userAgent), and = /Android/i.test(navigator.userAgent);
  const claude = /(^|\.)claude\.ai$|claudeusercontent/.test(location.hostname) || window.claude;
  const how = inApp ? 'Bạn đang mở game trong ứng dụng khác nên micro bị chặn. Hãy bấm “Sao chép link”, mở <b>Chrome</b> hoặc <b>Safari</b> rồi dán vào.' : code === 'audio-capture' ? 'Mình không tìm thấy micro. Hãy cắm tai nghe có micro hoặc kiểm tra micro trong cài đặt âm thanh của máy.' : ios ? 'Trên iPhone: bấm biểu tượng bên trái thanh địa chỉ, chọn <b>Cài đặt trang web</b>, để Micro là <b>Cho phép</b>. Nếu vẫn chưa được, vào Cài đặt, chọn Safari, chọn Micro.' : and ? 'Trên Android: bấm biểu tượng bên trái thanh địa chỉ, chọn <b>Quyền</b>, bật <b>Micro</b>, rồi tải lại trang.' : 'Trên máy tính: bấm biểu tượng bên trái thanh địa chỉ, để <b>Micro</b> là <b>Cho phép</b>, rồi tải lại trang. Trên Windows, kiểm tra thêm: Cài đặt, Quyền riêng tư, Micro.';
  return new Promise(res => { const s = sheet(`<h2>Mình chưa nghe được bạn</h2><p>${how}</p>${claude && !inApp ? '<p>Nếu đang mở trong ứng dụng Claude, hãy mở link này bằng Chrome hoặc Safari.</p>' : ''}<p>Câu chuyện chờ bạn ở đây. Trong lúc đó bạn có thể vào Phòng tập để nghe mẫu và nói theo.</p><div class="row"><button class="b p" data-x="retry">Thử lại micro</button><button class="b" data-c>Sao chép link</button></div><div class="row" style="justify-content:center"><button class="lk" data-x="gym">Vào Phòng tập</button></div>`, v => { if (v === 'gym') book(true); res(v); });
    $('[data-c]', s).onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(location.href); b.textContent = 'Đã chép link'; } catch { b.outerHTML = `<input readonly value="${esc(location.href)}" style="flex:1;min-height:48px;font-size:16px" onfocus="this.select()">`; } }; }); }

/* ---------- nút micro ---------- */
const micRow = (l = '', r = '') => `<div class="mr"><div class="ml l">${l}</div><button class="mic" id="mic" aria-label="Bấm để nói">${I.mic}<i></i><i></i></button><div class="ml r">${r}</div></div>`;
function micState(s, txt) { const m = $('#mic'); if (!m) return; m.className = 'mic ' + (s === 'live' || s === 'voice' ? 'live' : s === 'work' ? 'work' : ''); m.firstElementChild.outerHTML = s === 'live' || s === 'voice' ? I.stop : s === 'work' ? I.work : s === 'bad' ? I.micoff : I.mic; m.setAttribute('aria-label', s === 'live' || s === 'voice' ? 'Đang nghe, chạm để dừng' : 'Bấm để nói'); const r = $('.mr .r'); if (r && txt !== undefined) r.innerHTML = txt; }
const wave = '<div class="wave">' + '<u></u>'.repeat(9) + '</div>'; let wt = 0;
function waves(v) { const w = document.querySelectorAll('.wave u'); w.forEach((u, i) => u.style.height = 14 + Math.max(0, v * 86 * (.45 + .55 * Math.abs(Math.sin(wt * 9 + i * 1.3)))) + '%'); }

// Nghe một lần. Trả {kind, alts|url}
async function hear(r, forceRec) {
  if (ear.mode === 'none') { await helpMic('nomic'); alive(r); return { kind:'retry' }; }
  if (!await askMic()) { alive(r); return { kind:'retry' }; } alive(r); au.hush(); au.setMic(true); st.listening = true;
  const rec = forceRec || ear.mode === 'rec' || !navigator.onLine; let out; if (!navigator.onLine && ear.mode === 'sr' && !forceRec) toast('Đang mất mạng. Mình chuyển sang ghi âm để bạn chơi tiếp.', 't'); let voice = 0;
  const on = { onState: s => { voice = s === 'voice' ? 1 : voice; micState(s, s === 'work' ? 'Đang xử lý…' : (rec ? wave : `<b>${s === 'voice' ? 'Đang nghe bạn' : 'Mình đang nghe…'}</b><br>Chạm để dừng`)); }, onText: t => { const b = $('#live'); if (b) { b.hidden = false; b.innerHTML = `<span class="h">Mình nghe được là:</span>“${esc(t)}”`; layout(); } } };
  try { if (rec && !ear.canRec()) out = { kind:'error', code:'nomic' }; else out = rec ? await record(on) : await listen(on); } finally { au.setMic(false); st.listening = false; micState('', 'Chạm để nói'); }
  alive(r); if (out.kind === 'error') { micState('bad', 'Không nghe được');
    if (['network','service-not-allowed','language-not-supported','start'].includes(out.code) && ear.canRec()) { ear.mode = 'rec'; ear.why = out.code; toast('Trình duyệt này không chuyển được giọng nói thành chữ. Mình chuyển sang ghi âm nhé, chuyện vẫn đi tiếp.', 't'); return { kind:'switch' }; }
    if (out.code === 'aborted') return { kind:'retry' }; await helpMic(out.code); alive(r); return { kind:'retry' }; }
  return out;
}

/* ---------- một lượt nói ---------- */
const sampleFor = (p, att) => { const all = ACTS.flatMap(a => a.turns.flatMap(t => t.cards)).filter(c => c.p === p).map(c => ({ en:c.en, a:c.a, vi:c.vi })).concat(ALT.filter(a => a[0] === p).map(a => ({ en:a[1], a:a[2] }))); return all.find(x => x.a === att) || all[0]; };
const ALLS = ACTS.flatMap(a => a.turns.flatMap(t => t.cards.map(c => c.en)));
let bad2 = 0, silents = 0; const said = [];

function turnUI(T, o) { // vẽ bảng chọn
  if (!o.a && T.att) o.a = T.att.includes(S.att) ? S.att : T.att[0];
  const solo = T.cards.length === 1; const cards = `<div class="cards">${T.cards.map(c => card(c.p, { on: c.p === o.p, solo })).join('')}</div>`, att = T.att ? `<div class="att" role="group" aria-label="Chọn thái độ">${T.att.map(a => `<button data-t="${a}" aria-pressed="${a === o.a}">${I[a]}${ATT[a].vi}</button>`).join('')}</div>` : '';
  const ready = o.p || ear.mode !== 'rec';
  const maxed = (o.hv || 0) >= 3; showPan(`<div class="ask">${T.own ? I.star : I.aim}<span>${T.ask}</span></div>${o.note || ''}<div id="live" class="note" hidden></div><div id="hint"></div><div class="${T.att ? 'duo' : ''}">${att}${cards}</div>${micRow(`<button class="hb" id="hb">${I.bulb}${maxed && !T.own ? 'Nghe mẫu' : 'Gợi ý'}</button>${o.self ? `<button class="hb" id="selfb" style="margin-top:5px;font-size:13px">${I.micoff}Máy nghe nhầm</button>` : ''}`, ready ? (ear.mode === 'rec' ? 'Chạm để ghi âm' : o.p ? 'Chạm rồi nói' : 'Chạm rồi nói với một cụm ở trên') : 'Chọn một lá bài')}`);
  $('#mic').disabled = !ready;
}
// Chờ người chơi chọn và nói. Trả {j, att, p, self}
async function take(T, r, o) {
  const known = !!S.cards[o.p || T.cards[0].p]; let hintLv = o.hint || 0, timers = []; const used = { h: 0 };
  const cd = () => T.cards.find(c => c.p === o.p) || (T.cards.length === 1 ? T.cards[0] : null);
  const hint = n => { hintLv = Math.max(hintLv, n); const c = cd(), h = $('#hint'); if (!h) return; used.h = Math.max(used.h, hintLv); const idea = T.own ? T.idea : c ? c.idea : T.cards.map(x => x.idea)[0]; const frame = c && (T.own ? `${OPEN[(o.oi || 0) % OPEN.length]} ${PHRASES[c.p].en} …` : c.frame); o.hv = hintLv; const hb = $('#hb'); if (hb && hintLv >= 3 && c && !T.own) hb.innerHTML = I.ear + 'Nghe mẫu';
    h.innerHTML = `<div class="hint">${o.note && hintLv >= 2 && frame ? '' : esc(idea)}${hintLv >= 2 && frame ? `<b class="fr" lang="en">${esc(frame)}</b>` : hintLv >= 2 ? '<br>Chọn một lá bài để xem khung câu.' : ''}${hintLv >= 3 && c && !T.own ? `<div style="margin-top:6px"><button class="hb" id="hear">${I.ear}Nghe câu mẫu</button></div>` : ''}</div>`;
    const b = $('#hear'); if (b) b.onclick = async () => { b.innerHTML = I.ear + 'Đang đọc mẫu…'; arm(true); h.querySelector('.fr').textContent = c.en; await au.say('mau', c.en, c.a); if (b.isConnected) b.innerHTML = I.ear + 'Nghe lại mẫu'; }; layout(); };
  const arm = off => { timers.forEach(clearTimeout); timers = off ? [] : [[5,1],[10,2],[15,3]].filter(x => x[1] > hintLv && !(T.own && x[1] === 3)).map(([s, n]) => setTimeout(() => hint(n), s * 1000)); };
  try { for (;;) {
    turnUI(T, o); if (hintLv) hint(hintLv); arm();
    const ev = await new Promise(res => { pan.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.t) res(['a', b.dataset.t]); else if (b.dataset.p) res(['p', b.dataset.p]); else if (b.id === 'hb') { if (T.own && hintLv >= 2) o.oi = (o.oi || 0) + 1; if (!T.own && hintLv >= 3 && $('#hear')) $('#hear').click(); else { if (hintLv >= 2 && !cd()) { o.p = T.cards[0].p; hintLv = 2; pan.querySelectorAll('.card').forEach(q => q.setAttribute('aria-pressed', q.dataset.p === o.p)); } hint(Math.min(T.own ? 2 : 3, hintLv + 1)); arm(); } } else if (b.id === 'mic') res(['mic']); else if (b.id === 'selfb') res(['self']); }; cancelTurn = () => res(['stop']); });
    timers.forEach(clearTimeout); alive(r); if (ev[0] === 'a') { o.a = S.att = ev[1]; au.sfx('pick'); continue; } if (ev[0] === 'p') { if (o.p !== ev[1] && hintLv > 1) hintLv = 1; o.p = ev[1]; au.sfx('pick'); continue; }
    if (ev[0] === 'stop') throw new Stop(); au.hush(); const self = ev[0] === 'self', c = cd(); micState('live', 'Chuẩn bị…'); $('#mic').disabled = false; let stopped = false; $('#mic').onclick = e => { e.stopPropagation(); if (!stopped) { stopped = true; ear.active?.stop(); } };
    if (self && !c) { o.note = '<div class="note warn">Chọn lá bài bạn vừa dùng rồi bấm lại nhé.</div>'; continue; } const x = await hear(r, self); if (x.kind === 'retry' || x.kind === 'switch') continue; if (x.kind === 'silent') { silents++; o.note = `<div class="note warn">Mình chưa nghe thấy gì. Cứ từ từ, nói gần micro hơn một chút nhé.</div>`; if (silents >= 3 && ear.canRec()) o.self = true; hintLv = Math.min(3, hintLv + 1); continue; }
    silents = 0; if (x.kind === 'audio') { if (!c) continue; const ok = await selfCheck(x, c, T, o, r); if (!ok) { o.note = ''; continue; } return { j: { r:'hit', p:c.p, text:null }, att:o.a, p:c.p, self:true, h:used.h, known, url:x.url }; }
    return { j: best(x.alts, { cards: T.cards.map(k => k.p), k: T.k, own: !!T.own, samples: ALLS, bad: T.bad, need: T.need }), att:o.a, p:o.p, self:false, h:used.h, known };
  } } finally { timers.forEach(clearTimeout); pan.onclick = null; cancelTurn = null; }
}
let cancelTurn = null; const OPEN = ['Last month,', 'One time at work,', 'My best friend', 'When I was a student,', 'These days,'];
const LV = { 1:'cấp 1: đã dùng được', 2:'cấp 2: dùng ở hai câu chuyện', 3:'cấp 3: có câu của riêng bạn' };
const win = (text, p, up) => { toastE.querySelectorAll('.t').forEach(t => t.remove()); if (up) au.sfx('card'); if (text || up) toast(`${text ? `<span>“${esc(text)}”</span>` : ''}${up ? `<em>${I.star}${PHRASES[p].en}, ${LV[up]}</em>` : ''}`, 'w'); };
async function selfCheck(x, c, T, o, r) { // ghi âm: nghe mình, nghe mẫu, tự xác nhận
  showPan(`<div class="ask">${I.ear}<span>Nghe lại rồi tự xác nhận nhé</span></div><div class="note">Bạn có dùng cụm <b lang="en">${PHRASES[c.p].en}</b> trong một câu trọn vẹn không?</div><div class="row" style="margin-bottom:11px"><button class="b s" data-v="me">${I.ear.replace('<svg','<svg width="22"')}Giọng mình</button>${T.own ? '' : `<button class="b s" data-v="mau">${I.ear.replace('<svg','<svg width="22"')}Câu mẫu</button>`}</div><div class="row"><button class="b" data-v="no">Nói lại</button><button class="b p" data-v="ok" disabled style="opacity:.45">Mình đã dùng</button></div>`);
  au.playBlob(x.url).then(() => { const b = $('[data-v=ok]'); if (b) { b.disabled = false; b.style.opacity = 1; } });
  const v = await new Promise(res => { cancelTurn = () => res('stop'); pan.onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; const k = b.dataset.v; if (k === 'me') au.playBlob(x.url); else if (k === 'mau') { const s = T.own ? sampleFor(c.p, o.a) : c; au.say('mau', s.en, s.a); } else if (!b.disabled) res(k); }; }); au.hush(); alive(r); if (v === 'stop') throw new Stop(); return v === 'ok'; }

const react = { hit(who) { au.sfx('hit'); st.people[who]?.hop(.8); }, off() { au.sfx('off'); st.dog.bark(); setTimeout(() => au.sfx('bark'), 500); } };
async function playTurn(A, T, i, r) {
  const who = T.who || A.who, o = { a: null, n: 0, p: T.cards.length === 1 ? T.cards[0].p : null, hint: i === 0 && A.no === 1 ? 2 : (A.easy ? 2 : 0) }, w = st.w[who]; let tries = 0;
  await speak(who, T.s, r, { cam: T.big ? 'near' : 'talk', keep: true }); st.go(st.frame(who, T.big ? 'near' : 'mid'), 1.6);
  const n = A.turns.length, base = A.w0 + (.8 - A.w0) * (i / n), goal = T.big ? 1 : A.w0 + (.8 - A.w0) * ((i + 1) / n);
  for (;;) {
    const x = await take(T, r, o), j = x.j; tries++; const heard = j.text ? `<span class="h">Mình nghe được là: “${esc(j.text)}”</span>` : '';
    o.self = tries >= 2 && ear.canRec();
    if (j.r === 'hit' && j.drift && !o.drift && T.cards.length > 1) { o.drift = 1; au.sfx('near'); hidePan(); const D = DRIFT[who]; await speak(who, D[i % D.length], r, { keep: true }); const c = T.cards.find(c => c.p === j.p) || T.cards[0]; o.note = `<div class="note ok">${heard}Dùng cụm đúng rồi! Giờ nối vào chuyện này nhé: ${esc(c.idea)}</div>`; o.hint = Math.max(o.hint, 2); continue; }
    if (j.r === 'near' && !j.p && !j.short && (++o.n >= 2 || j.told)) { // đúng ý hai lần mà chưa dùng cụm: chuyện vẫn đi tiếp, lá bài chưa lên cấp
      hidePan(); S.step = i + 1; save(); au.sfx('hit'); w.set(goal); if (A.finale) for (const k in st.w) if (st.people[k].root.visible) st.w[k].set(goal); st.people[who].hop(.6); await speak(who, reply(T, j.text, x.att), r, { cam: T.big ? 'near' : 'talk' }); toast(j.tip ? `Mẹo nhỏ: ${j.tip}` : `Lần sau thử cụm <b lang="en">${PHRASES[o.p || T.cards[0].p].en}</b> xem, nghe tự nhiên hơn đấy.`, 't'); return; }
    if (j.r === 'hit') { const c = S.cards[j.p], h = c ? S.hintOld : S.hintNew; h[0]++; if (x.h) h[1]++; A.easy = false; bad2 = x.h >= 2 ? bad2 + 1 : 0; if (bad2 >= 2) { A.easy = true; bad2 = 0; }
      said.push({ text: j.text, p: j.p, a: x.att }); S.said = said.slice(-12); S.step = i + 1; hidePan(); const up = credit(j.p, A.id, { self: x.self }); au.sfx(T.big ? 'big' : 'hit'); w.set(goal); if (A.finale) for (const k in st.w) if (st.people[k].root.visible) st.w[k].set(goal); st.people[who].hop(.8);
      if (T.big) { el('<div class="flash"></div>').addEventListener('animationend', e => e.target.remove()); st.slowTo = S.reduce ? 1 : .32; st.go(st.frame(who, 'face'), 1.5); setTimeout(() => st.slowTo = 1, 1700); }
      win(j.text, j.p, up); const rep = reply(T, j.text, x.att);
      await speak(who, rep, r, { cam: T.big ? 'face' : 'talk' }); if (j.tip) toast(`Mẹo nhỏ: ${j.tip}`, 't'); return; }
    if (j.r === 'near') { au.sfx('near'); w.set(Math.min(goal - .02, base + .07)); hidePan(); await speak(who, T.near, r, { keep: true }); const k = o.p ? PHRASES[o.p].en : PHRASES[T.cards[0].p].en; o.note = `<div class="note ok">${heard}${j.p ? 'Gần rồi! Nói rõ hơn ý này nhé: ' + esc(T.cards.find(c => c.p === j.p)?.idea || T.cards[0].idea) : `Nghe được đấy! Thử một lần với cụm <b lang="en">${k}</b> nhé, hoặc cứ kể tiếp theo cách của bạn.`}</div>`; o.hint = Math.max(o.hint, 2); }
    else if (j.r === 'only') { au.sfx('near'); w.set(base + .04); o.note = `<div class="note ok">${heard}Có cụm rồi! Thêm một ý nữa để thành câu trọn vẹn nhé.</div>`; o.hint = 2; }
    else if (j.r === 'off') { react.off(); w.set(Math.max(0, base - .03)); hidePan(); const P = st.people[who]; if (T.prop && P.shades && !o.offs) P.shades.visible = true; P.hop(1); const contra = j.why === 'contra' && T.no, again = !contra && o.offs; o.offs = 1; if (contra && P.shades) P.shades.visible = false; await speak(who, contra ? T.no : again ? DRIFT[who][i % 2] : T.off, r, { cam:'near', keep: true }); await wait(500); alive(r); if (P.shades) P.shades.visible = false; P.mood(T.s.f); st.go(st.frame(who, 'mid'), 2);
      o.note = `<div class="note warn">${heard}${contra ? 'Câu này hơi ngược ý rồi. Nói cách khác nhé.' : `Ối, ${NAMES[who][0]} hiểu nhầm mất rồi! Gỡ lại nào.`}</div>`; o.hint = Math.max(o.hint, 1); }
    else { au.sfx('near'); hidePan(); await speak(who, COMMON.unclear, r, { keep: true }); o.note = `<div class="note warn">${heard}Nói lại một câu dài hơn chút nhé.</div>`; }
  }
}

/* ---------- Góc của mình ---------- */
async function playOwn(A, O, i, r) {
  const T = { own: true, ask: O.s.vi, idea: O.idea, cards: O.cards.map(p => ({ p, idea: O.idea })), k: [] }, o = { p: O.cards.length === 1 ? O.cards[0] : null, hint: 1, n: 0 }; let tries = 0;
  if (i === 0) await title('Góc của mình', 'Trả lời bằng chuyện thật của bạn. Không có câu mẫu đâu nhé!', r, 2100);
  await speak(A.who, O.s, r, { keep: true }); st.go(st.frame(A.who, 'mid'), 1.6);
  for (;;) { const x = await take(T, r, o), j = x.j; tries++; const heard = j.text ? `<span class="h">Mình nghe được là: “${esc(j.text)}”</span>` : ''; o.self = tries >= 2 && ear.canRec();
    if (j.r === 'hit') { hidePan(); const up = credit(j.p, A.id, { own: true, self: x.self }); S.own.push({ t: j.text || '(câu ghi âm, tự đánh giá)', p: j.p, a: A.id, self: x.self }); if (S.own.length > 60) S.own.shift(); save(); said.push({ text: j.text, p: j.p, a: 'sincere' }); S.said = said.slice(-12); S.step = A.turns.length + i + 1; save(); au.sfx('hit'); st.people[A.who].hop(.8); win(j.text || 'Đã ghi một câu của riêng bạn', j.p, up); await speak(A.who, reply(O, j.text), r); if (j.tip) toast(`Mẹo nhỏ: ${j.tip}`, 't'); return; }
    if (j.r === 'near' && !j.short && ++o.n >= 2) { hidePan(); S.step = A.turns.length + i + 1; save(); au.sfx('hit'); st.people[A.who].hop(.6); await speak(A.who, reply(O, j.text), r); toast(j.tip ? `Mẹo nhỏ: ${j.tip}` : 'Chuyện hay đấy! Câu có cụm từ thì mới được ghi vào sổ tay nhé.', 't'); return; }
    if (j.r === 'off') { react.off(); st.people[A.who].mood('surprise'); } else au.sfx('near'); const k = o.p ? PHRASES[o.p].en : '';
    o.note = `<div class="note ${j.r === 'near' || j.r === 'only' ? 'ok' : 'warn'}">${heard}${{ near:`Hay đấy! Thử kể lại với cụm <b lang="en">${k || O.cards.map(p => PHRASES[p].en).join('</b> hoặc <b lang="en">')}</b>, hoặc cứ kể tiếp.`, only:'Có cụm rồi! Kể thêm vài chữ nữa nào.', copy:'Câu này giống câu mẫu. Thử kể chuyện của chính bạn xem!', off:'Câu này nghe hơi ngược ý. Thử nói cách khác nhé.' }[j.r] || 'Nói dài hơn một chút nhé.'}</div>`; }
}

/* ---------- Góc nghe lại ---------- */
async function echo(A, r) {
  const L = said.filter(s => s.text && !tip(norm(s.text))).slice(-12).reverse().filter((s, i, a) => a.findIndex(q => q.p === s.p) === i).slice(0, 3); if (!L.length) said.slice(-2).forEach(s => L.push({ ...s, text: sampleFor(s.p, s.a).en })); if (!L.length || !ear.canRec()) return;
  await title('Góc nghe lại', 'Nói lại một câu bạn thích, lần này thêm cảm xúc.', r, 2100); hideSub(); st.go(st.frame(A.who, 'mid'), 2); st.people[A.who].mood('smile');
  showPan(`<div class="ask">${I.star}<span>Chọn câu bạn muốn nghe lại</span></div>${L.map((s, i) => `<button class="pick" data-i="${i}"><b lang="en">“${esc(s.text)}”</b><span>${ATT[s.a]?.vi || 'Chân thành'}, ${PHRASES[s.p].en}</span></button>`).join('')}<div style="text-align:center"><button class="lk" data-i="-1">Để lần khác</button></div>`);
  const pick = q => new Promise(res => { cancelTurn = () => res(null); pan.onclick = e => { const b = e.target.closest(q); if (b && !b.disabled) res(b); }; }); let b = await pick('[data-i]'); alive(r); if (!b || b.dataset.i === '-1') return hidePan(); const s = L[+b.dataset.i], a = ATT[s.a] ? s.a : 'sincere', m = sampleFor(s.p, a), at = ATT[m.a].vi.toLowerCase(); let note = '', mine = true;
  for (;;) { showPan(`<div class="ask">${I[m.a]}<span>Nói lại với giọng ${at}</span></div><div class="seg"><button data-w="1" aria-pressed="${mine}">Câu của mình</button><button data-w="0" aria-pressed="${!mine}">Câu mẫu</button></div><div class="note"><b lang="en">“${esc(mine ? s.text : m.en)}”</b><br>${ATT[m.a].tip}</div>${note}${micRow(`<button class="hb" data-w="mau">${I.ear}Nghe giọng mẫu</button>`, 'Chạm để ghi âm')}`);
    const g = await pick('#mic,[data-w]'); if (!g) return; alive(r); if (g.id !== 'mic') { au.hush(); if (g.dataset.w === 'mau') au.say('mau', m.en, m.a); else mine = g.dataset.w === '1'; continue; } au.hush(); $('#mic').onclick = e => { e.stopPropagation(); ear.active?.stop(); }; const x = await hear(r, true); if (x.kind === 'silent') { note = '<div class="note warn">Mình chưa nghe thấy tiếng bạn. Thử lại gần micro hơn nhé.</div>'; continue; } if (x.kind !== 'audio') { if (x.kind === 'retry' && S.mic) { hidePan(); return; } continue; }
    showPan(`<div class="ask">${I.ear}<span>Nghe câu của bạn có giống đang ${at} không?</span></div><div class="row" style="margin-bottom:11px"><button class="b s" data-v="me">Giọng mình</button><button class="b s" data-v="mau">Giọng mẫu${au.isKoe(m.en, m.a) ? '' : ' tạm'}</button></div><p style="font-size:14px;color:var(--ink2);margin:0 0 10px">${mine ? `Mẫu là câu “<span lang="en">${esc(m.en)}</span>”. So giọng điệu thôi, không so từng chữ.` : 'Cùng một câu, nghe xem giọng điệu giống tới đâu.'} Game không chấm điểm.</p><div class="row"><button class="b" data-v="no">Nói lại</button><button class="b p" data-v="ok">Giống rồi</button></div>`);
    (async () => { await au.playBlob(x.url); await wait(250); if ($('[data-v=mau]')) await au.say('mau', m.en, m.a); })(); let v; do { const q = await pick('[data-v]'); v = q?.dataset.v; if (v === 'me') au.playBlob(x.url); if (v === 'mau') au.say('mau', m.en, m.a); } while (v === 'me' || v === 'mau'); au.hush(); URL.revokeObjectURL(x.url); alive(r); if (v !== 'no') { hidePan(); return; } note = ''; }
}

/* ---------- màn chơi ---------- */
async function title(h, p, r, ms = 2300) { alive(r); hidePan(); hideSub(); const t = el(`<div class="ttl"><h2>${h}</h2><p>${p}</p></div>`); let done; skipFn = () => done(); await Promise.race([wait(ms), new Promise(x => done = x)]); skipFn = null; t.remove(); alive(r); }
async function mail(e, r) { hidePan(); hideSub(); au.sfx('card'); const m = el(`<div id="mail"><div class="env"><p class="q" lang="en">${esc(e.card)}</p><p class="v">${esc(e.vi)}</p><p class="fr">${esc(e.from)}</p><button class="b p">Cất thiệp</button></div></div>`); $('button', m).focus({ preventScroll:true }); await new Promise(x => { $('button', m).onclick = x; cancelTurn = x; }); m.remove(); alive(r); }
function castOf(A, w = A.w0) { if (A.finale) return { mit:{ at:[-2.95,0,.1], cloud:w, ry:.12 }, na:{ at:[0,0,-.7], cloud:w }, teo:{ at:[2.95,0,.1], cloud:w, ry:-.12 }, ba:{ at:[1.5,0,-2.0], s:.95 } }; const ba = { tea:{ at:[-2.3,-.55,-3], ry:.35, s:.85 }, door:{ at:[-2.6,-.4,-5.4], ry:.3, s:.85 }, bakery:{ at:[-1.9,-.5,-2.9], ry:.35, s:.8 } }[A.set]; return { [A.who]:{ at:[0,0,0], cloud:w }, ...(A.set === 'bakery' ? {} : { ba }) }; }
function setup(A, step = 0) { act = A; const n = A.turns.length, w = step ? A.w0 + (.8 - A.w0) * Math.min(1, step / n) : A.w0; st.load(A.set, castOf(A, step >= n ? 1 : w)); au.place(A.set); const who = A.turns[0].who || A.who; st.people[A.who].mood(step >= n ? 'smile' : A.turns[Math.min(step, n - 1)].s.f); if (A.finale) { ['mit','na','teo'].forEach(k => st.people[k].mood('sad')); } st.people.ba?.mood('smile', 'idle'); return who; }
function stopAll() { run++; cancelTurn?.(); ear.active?.cancel(); au.hush(); au.setMic(false); skipFn = null; st.slowTo = 1; document.querySelectorAll('#intro,.ttl,#mail,.sheet').forEach(e => e.remove()); hidePan(); hideSub(); }
async function playAct(ai, step = 0, intro = true) {
  stopAll(); const r = run, A = ACTS[ai]; said.length = 0; if (step) said.push(...(S.said || [])); else S.said = []; bad2 = 0; S.act = ai; S.step = step; save(); const n = A.turns.length, who = setup(A, step);
  if (intro) { st.go(st.frame(who, 'wide'), 9, true); st.go(st.frame(who, 'mid'), 1.1); await title(A.title, `${A.place}. ${A.goal}`, r, 2900); }
  for (let i = step; i < n; i++) { S.step = i; save(); await playTurn(A, A.turns[i], i, r); }
  if (step < n) { S.step = n; save(); }
  for (let i = Math.max(0, step - n); i < A.own.length; i++) { S.step = n + i; save(); await playOwn(A, A.own[i], i, r); }
  if (!A.finale) await echo(A, r); if (A.id === 'teo') st.people.ba.root.position.set(-1.55, -.35, -2.6);
  for (const e of A.end) { if (e.card) await mail(e, r); else await speak(e.who, e, r, { cam: e.who === 'ba' ? 'mid' : 'talk' }); }
  S.unlocked = Math.max(S.unlocked, ai + 1); S.act = Math.min(ai + 1, ACTS.length - 1); S.step = 0; S.seen[A.id] = 1; save(); finish(A, ai);
}
function finish(A, ai) { hideSub(); hidePan(); au.sfx('big'); const ps = [...new Set(A.turns.flatMap(t => t.cards.map(c => c.p)))].filter(p => lvl(p)), last = ai === ACTS.length - 1, me = S.own.filter(o => o.a === A.id).slice(-1)[0];
  const s = sheet(`<h2>${last ? 'Cả ngõ nắng rồi!' : `Trời nắng lại trên đầu ${NAMES[A.who][0]}!`}</h2><p>${last ? 'Bạn đã dỗ được cả ngõ' : `Bạn đã dỗ được ${NAMES[A.who][0]}`} chỉ bằng giọng nói của mình.</p>${me && !me.self ? `<div class="mine"><span>Câu của riêng bạn</span><b lang="en">“${esc(me.t)}”</b></div>` : ''}<div class="grid sm">${ps.map(p => card(p)).join('')}</div><div class="emo"><p>Muốn luyện nói có cảm xúc kỹ hơn? Sang Emoshadowing của Koe nhé.</p><div class="row"><a class="b o s" href="${EMO}" target="_blank" rel="noopener">Mở Emoshadowing</a><button class="b s" data-later>Để sau</button></div></div><div class="row"><button class="b" data-x="book">Xem sổ tay</button><button class="b p" data-x="next">${last ? 'Xem bản đồ' : ACTS[ai + 1].finale ? 'Tới bữa tối' : `Gặp ${NAMES[ACTS[ai + 1].who][0]}`}</button></div>`, v => { if (v === 'next') last ? map() : safe(playAct(ai + 1)); else if (v === 'book') book(false, () => finish(A, ai)); else map(); }); s.dataset.lock = 1; $('[data-later]', s).onclick = () => $('.emo', s).remove(); s.querySelectorAll('.card').forEach(c => c.disabled = true); }

/* ---------- bản đồ, sổ tay, cài đặt ---------- */
function map() { const more = [['Hội An','bên dòng sông đèn lồng'],['Hạ Long','giữa những đảo đá'],['Đà Lạt','trong sương và hoa']];
  sheet(`<div class="hd"><h2>Bản đồ ngõ</h2><button class="x" data-x="" aria-label="Đóng">${I.x}</button></div>${ACTS.map((A, i) => { const ok = i <= S.unlocked, here = i === S.act && S.step > 0; return `<button class="li ${ok ? '' : 'lock'}" ${ok ? `data-x="${i}"` : 'disabled'}>${ok ? (S.seen[A.id] ? I.sun : I.cloud) : I.lock}<div><b>${A.title}</b><span>${ok ? (here ? 'Đang chơi dở' : S.seen[A.id] ? 'Đã nắng. Chơi lại lúc nào cũng được' : A.place) : 'Mở khi dỗ xong màn trước'}</span></div></button>`; }).join('')}<h3>Sắp mở</h3>${more.map(([a, b]) => `<div class="li lock">${I.lock}<div><b>${a}</b><span>${b}</span></div></div>`).join('')}`, v => { if (v !== undefined && v !== '') { const i = +v; safe(playAct(i, i === S.act ? S.step : 0)); } else if (!running()) home(); }); }
const running = () => !pan.classList.contains('off') || !subE.classList.contains('off') || !!$('#intro,.ttl,#mail,.sheet');
function book(gym, back) { const sr = S.sr, sf = S.self, rate = a => a[0] ? Math.round(a[1] / a[0] * 100) + '%' : '0%'; const two = Object.keys(PHRASES).filter(p => lvl(p) >= 2).length;
  const s = sheet(`<div class="hd"><h2>${gym ? 'Phòng tập' : 'Sổ tay ngõ'}</h2><button class="x" data-x="" aria-label="Đóng">${I.x}</button></div>${gym ? '<p>Chạm vào lá bài để nghe mẫu và nói theo. Ở đây lá bài không lên cấp, vì chỉ lời bạn nói trong chuyện mới làm trời nắng.</p>' : `<div class="stat"><div><b>${Object.keys(PHRASES).filter(lvl).length}/10</b>cụm đã dùng</div><div><b>${two}/10</b>cụm ở 2 hoàn cảnh</div><div><b>${S.own.length}</b>câu của riêng bạn</div></div><p style="font-size:14.5px;color:var(--ink2)">${sr || sf ? `Bạn đã nói được <b>${sr + sf}</b> câu có cụm từ${sf ? `, trong đó <b>${sf}</b> câu bạn tự xác nhận` : ''}.${S.hintNew[0] && S.hintOld[0] ? ` Cần gợi ý ở cụm mới: <b>${rate(S.hintNew)}</b> số lượt, ở cụm đã gặp: <b>${rate(S.hintOld)}</b>.` : ''}` : 'Nói câu đầu tiên trong chuyện để mở lá bài.'} Lá bài lên cấp khi bạn dùng cụm đó ở câu chuyện khác và trong câu của riêng mình.</p>`}<div class="grid">${Object.keys(PHRASES).map(p => card(p)).join('')}</div>${!gym && S.own.length ? `<h3>Câu của bạn</h3>${S.own.slice(-8).reverse().map(o => `<div class="q1"><div class="en" lang="en">${esc(o.t)}</div><div class="vi">${PHRASES[o.p].en}${o.self ? ', tự đánh giá' : ''}</div></div>`).join('')}` : ''}`, () => back?.());
  s.addEventListener('click', e => { const c = e.target.closest('.card'); if (c) one(c.dataset.p); }); }
function one(p) { const L = ACTS.flatMap(a => a.turns.flatMap(t => t.cards.filter(c => c.p === p).map(c => ({ ...c, at: a.title })))).slice(0, 6), c = S.cards[p];
  const s = sheet(`<div class="hd"><h2 lang="en">${PHRASES[p].en}</h2><button class="x" data-x="" aria-label="Đóng">${I.x}</button></div><p>${PHRASES[p].vi}. ${c ? `Cấp ${lvl(p)}. Máy nhận ${c.sr} lượt, tự đánh giá ${c.self} lượt.` : 'Bạn chưa dùng cụm này.'}</p><p style="font-size:14.5px;color:var(--ink2)">Cấp 1: dùng được. Cấp 2: dùng ở hai câu chuyện. Cấp 3: có thêm câu của riêng bạn.</p>${L.map((x, i) => `<div class="q1"><div class="en" lang="en">${esc(x.en)}</div><div class="vi">${esc(x.vi)}</div><div class="row"><button class="hb" data-i="${i}">${I.ear}Nghe giọng ${ATT[x.a].vi.toLowerCase()}</button></div></div>`).join('')}`); s.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { au.unlock(); const x = L[+b.dataset.i]; au.say('mau', x.en, x.a); } }); }
function settings() { const t = (k, l) => `<button class="tgl" role="switch" aria-checked="${!!S[k]}" data-k="${k}">${l}<i></i></button>`;
  const s = sheet(`<div class="hd"><h2>Cài đặt</h2><button class="x" data-x="" aria-label="Đóng">${I.x}</button></div>${t('music','Nhạc nền')}${t('vi','Luôn hiện phụ đề tiếng Việt')}${t('reduce','Giảm chuyển động')}<h3>Hình ảnh</h3><div class="row">${[['-1','Tự chỉnh'],['2','Đẹp'],['1','Vừa'],['0','Nhẹ']].map(([v, l]) => `<button class="b s ${S.quality == v ? 'p' : ''}" data-q="${v}">${l}</button>`).join('')}</div><h3>Công cụ</h3><div class="row"><button class="b s" data-x="test">Kiểm tra giọng</button><button class="b s" data-x="photo">Chụp ảnh (P)</button><button class="b s" data-x="gym">Phòng tập</button></div><h3>Riêng tư</h3><p style="font-size:15px">${PRIV} Tiến độ chỉ nằm trên máy này.</p><button class="lk" data-w>Xoá tiến độ và chơi lại từ đầu</button><p style="font-size:13.5px;color:var(--ink2);margin-top:12px">Giọng nhân vật và giọng mẫu tạm do máy đọc. Phím H ẩn giao diện, phím P chụp ảnh. Tốc độ hiện tại: ${Math.round(st.fps)} khung hình mỗi giây.</p>`, v => { if (v === 'test') voiceTest(); if (v === 'photo') photo(); if (v === 'gym') book(true); });
  s.addEventListener('click', e => { const k = e.target.closest('[data-k]'), q = e.target.closest('[data-q]'), w = e.target.closest('[data-w]'); if (k) { S[k.dataset.k] = !S[k.dataset.k]; k.setAttribute('aria-checked', S[k.dataset.k]); save(); apply(); if (k.dataset.k === 'vi' && subData && !subE.classList.contains('off')) sub(subData.who, subData.en, subData.vi); } if (q) { S.quality = +q.dataset.q; save(); apply(); s.querySelectorAll('[data-q]').forEach(b => b.classList.toggle('p', b === q)); } if (w) { if (w.dataset.sure) { wipe(); s.remove(); stopAll(); setup(ACTS[0]); home(); } else { w.dataset.sure = 1; w.textContent = 'Bấm lần nữa để xoá thật'; } } }); }
const apply = () => { au.setMusic(S.music); st.reduce = S.reduce; st.lock = S.quality >= 0; if (S.quality >= 0) st.quality(S.quality); };

/* ---------- trang kiểm tra giọng ---------- */
const TEST = Object.keys(PHRASES).map(p => ACTS.flatMap(a => a.turns.flatMap(t => t.cards)).find(c => c.p === p));
function voiceTest() { const R = Array(10).fill(null); if (running()) stopAll();
  const s = sheet(`<div class="hd"><h2>Kiểm tra giọng</h2><button class="x" data-x="" aria-label="Đóng">${I.x}</button></div><p>Đọc to 10 câu này. Trang cho biết máy có bắt đúng <b>cụm từ</b> không. Đây là thử máy, không phải chấm phát âm của bạn.</p><div class="note" id="tr">Chưa thử câu nào.</div>${TEST.map((c, i) => `<div class="q1" data-n="${i}"><div class="en" lang="en">${esc(c.en)}</div><div class="vi">Cụm cần bắt: ${PHRASES[c.p].en}</div><div class="row"><button class="hb" data-m="${i}">${I.mic}Bấm rồi đọc</button><span class="vi" data-o></span></div></div>`).join('')}`, () => { ear.active?.cancel(); if (!running()) { setup(ACTS[S.act], S.step); home(); } }); let busy = false;
  s.addEventListener('click', async e => { const b = e.target.closest('[data-m]'); if (!b) return; if (busy) { ear.active?.stop(); return; } if (ear.mode !== 'sr') { $('#tr', s).innerHTML = 'Trình duyệt này không có nhận giọng nói. Hãy mở bằng Chrome, Edge hoặc Safari.'; return; } if (!await askMic()) return; busy = true; const i = +b.dataset.m, o = $(`[data-n="${i}"] [data-o]`, s); b.innerHTML = I.stop + 'Đang nghe, chạm để dừng'; au.setMic(true); const x = await listen({ onText: t => o.textContent = t }); au.setMic(false); busy = false; b.innerHTML = I.mic + 'Đọc lại';
    if (x.kind === 'error') { o.textContent = ''; if (x.code !== 'aborted') $('#tr', s).textContent = `Micro hoặc dịch vụ nhận giọng nói báo lỗi (${x.code}). Kiểm tra quyền micro và mạng rồi thử lại.`; return; } if (x.kind === 'silent') { o.textContent = 'Không nghe thấy gì. Câu này chưa tính.'; return; }
    const j = best(x.alts, { cards:[TEST[i].p], k:[] }), ok = j.p === TEST[i].p; R[i] = ok; o.innerHTML = `${ok ? 'Bắt đúng cụm' : 'Chưa bắt được cụm'}. Máy nghe: “${esc(j.text || x.alts[0])}”`; const d = R.filter(v => v !== null).length, g = R.filter(Boolean).length; $('#tr', s).innerHTML = `Bắt đúng <b>${g}/${d}</b> câu đã thử.${d === 10 ? (g >= 8 ? ' Đạt mốc 8/10.' : ' Dưới mốc 8/10, nên cân nhắc dịch vụ nhận giọng nói trả phí.') : ''}`; }); }

/* ---------- chụp ảnh ---------- */
function photo() { if ($('#photo')) { $('#photo').remove(); $('#pad').remove(); st.frozen = false; st.orbit = null; document.body.classList.remove('hide'); return; }
  document.body.classList.add('hide'); st.frozen = true; const o = st.orbit = { a: 0, b: .02, z: 1 }; const pad = el('<div id="pad"></div>'), ph = el(`<div id="photo"><button class="b p" data-s>Lưu ảnh</button><button class="b" data-q>Xong</button></div>`); pad.style.cssText += 'opacity:1!important;pointer-events:auto!important'; let d = null; pad.onpointerdown = e => { d = [e.clientX, e.clientY]; pad.setPointerCapture(e.pointerId); }; pad.onpointermove = e => { if (!d) return; o.a = clampN(o.a - (e.clientX - d[0]) * .005, -1.1, 1.1); o.b = clampN(o.b + (e.clientY - d[1]) * .004, -.12, .7); d = [e.clientX, e.clientY]; }; pad.onpointerup = () => d = null; pad.onwheel = e => o.z = clampN(o.z + e.deltaY * .0006, .5, 1.5); $('[data-q]', ph).onclick = photo;
  $('[data-s]', ph).onclick = e => { const b = e.currentTarget; st.tick(0); st.R.domElement.toBlob(x => { const a = document.createElement('a'); a.href = URL.createObjectURL(x); a.download = 'ngo-nang.png'; a.click(); b.textContent = 'Đã lưu ảnh'; if (window.claude) b.textContent = 'Hãy chụp màn hình'; setTimeout(() => b.textContent = 'Lưu ảnh', 2200); }); }; }
addEventListener('keydown', e => { if (e.repeat || /INPUT|TEXTAREA/.test(e.target.tagName)) return; const k = e.key.toLowerCase(); if (k === 'h' && !$('#photo')) document.body.classList.toggle('hide'); if (k === 'p') photo(); if (k === 'escape') { const s = [...document.querySelectorAll('.sheet')].pop(); if (s && !s.dataset.lock) s.close(); else if ($('#photo')) photo(); } if (k === ' ' && $('#mic') && !$('.sheet') && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); $('#mic').click(); } });
$('#top').onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return; au.unlock(); au.sfx('tap'); ({ map, book: () => book(false), set: settings })[a](); };

/* ---------- mở đầu ---------- */
function home() { hidePan(); hideSub(); $('#intro')?.remove(); const A = ACTS[S.act], fresh = !S.sr && !S.self && !S.step && !S.unlocked, who = A.turns[0].who || A.who, r = run; st.go(st.frame(who, 'wide'), 9, true); st.go(st.frame(who, 'low'), .55); setTimeout(() => { if (r === run && $('#intro')) st.go(st.frame(who, 'mid'), .8); }, 3000);
  const e = el(`<div id="intro"><div class="sign"><h1>Ngõ Nắng</h1><p>Nói một câu, trời nắng lại</p></div><div class="start"><span>${fresh ? A.goal : S.step ? 'Bạn đang chơi dở. Mọi người vẫn chờ!' : A.goal}</span><button class="b p" autofocus>${fresh ? 'Vào ngõ' : S.step ? 'Chơi tiếp' : A.finale ? 'Tới bữa tối' : `Vào màn ${S.act + 1}`}</button></div></div>`);
  if (inApp) toast('Bạn đang mở trong ứng dụng khác. Nếu micro không chạy, hãy mở bằng Chrome hoặc Safari.', 't');
  $('button', e).onclick = () => { au.unlock(); au.setMusic(S.music); au.place(A.set); e.remove(); safe(playAct(S.act, S.step, !fresh && !S.step)); }; }

(async () => {
  try { await Promise.race([fonts(), wait(4000)]); st = new Stage($('#cv')); } catch (e) { console.error(e); ui.innerHTML = '<div class="sheet"><div><h2>Máy này chưa vẽ được 3D</h2><p>Hãy mở game bằng Chrome, Edge hoặc Safari bản mới nhất. Trên máy tính, kiểm tra mục “Tăng tốc phần cứng” trong cài đặt trình duyệt đang bật.</p></div></div>'; return; }
  apply(); S.act = clampN(S.act, 0, ACTS.length - 1); const A = ACTS[S.act]; if (S.step > A.turns.length + A.own.length) S.step = A.turns.length; setup(A, S.step); home(); layout();
  let p = performance.now(), sw = 0; const loop = t => { const dt = Math.min(.25, Math.max(0, (t - p) / 1000)); p = t; wt += dt; const lv = au.level(); for (const k in st.people) st.talk[k] = k === talker ? (lv || (talker === 'ba' ? .35 + .35 * Math.sin(t / 70) : 0)) : 0; if (ear.active?.level !== undefined) waves(ear.active.level); if ((sw += dt) > .5) { sw = 0; const w = act && st.w[act.who]; if (w) au.storm(Math.max(0, 1 - w.w / .62)); } if (!document.hidden) st.tick(dt); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { ear.active?.cancel(); au.hush(); } p = performance.now(); });
})();
