// "Đôi tai" của game – bộ phận thay được. Sau này gắn dịch vụ nhận giọng nói khác chỉ cần viết lại listen().
// Chế độ: sr = trình duyệt nhận giọng nói; rec = ghi âm và tự xác nhận; none = không có micro
const SR = window.SpeechRecognition || window.webkitSpeechRecognition, AND = /Android/i.test(navigator.userAgent);
const canRec = () => !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
export const inApp = /FBAN|FBAV|FB_IAB|Instagram|Zalo|TikTok|musical_ly|BytedanceWebview|Line\//i.test(navigator.userAgent);
export const ear = { mode: SR ? 'sr' : canRec() ? 'rec' : 'none', why: SR ? '' : 'nosr', active: null, canRec };
const n = s => s.toLowerCase().replace(/[^a-z0-9' ]/g,'').trim();
function collect(res) { // ghép các đoạn, bỏ đoạn lặp (lỗi thường gặp trên Android), thử cả phương án phụ
  const segs = []; for (let i=0;i<res.length;i++) { const a = []; for (let j=0;j<res[i].length;j++) a.push(res[i][j].transcript.trim()); const top = n(a[0]||''); if (!top) continue; const p = segs[segs.length-1]; if (p && top.startsWith(n(p[0]))) segs[segs.length-1] = a; else segs.push(a); }
  const base = segs.map(s => s[0]).join(' '), out = [base]; segs.forEach((s,i) => s.slice(1).forEach(alt => out.length < 16 && out.push(segs.map((q,j) => j===i ? alt : q[0]).join(' ')))); return out; }
export function listen({ onState, onText }) {
  return new Promise(resolve => {
    let done = false, started = false, last = null, t1, t2, t3, err = null; const r = new SR(); r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 5; r.continuous = !AND;
    const fin = () => { if (done) return; done = true; [t1,t2,t3].forEach(clearTimeout); ear.active = null; r.onresult = r.onerror = r.onend = null; if (err && !(last && last[0])) return resolve({ kind:'error', code:err }); resolve(last && last[0] ? { kind:'text', alts:last } : { kind:'silent' }); };
    const stop = () => { onState?.('work'); try { r.stop(); } catch {} clearTimeout(t3); t3 = setTimeout(() => { try { r.abort(); } catch {} fin(); }, 2500); };
    ear.active = { stop, cancel: () => { try { r.abort(); } catch {} last = null; err = 'aborted'; fin(); } };
    r.onstart = () => { started = true; onState?.('live'); t1 = setTimeout(stop, 8000); t2 = setTimeout(stop, 15000); };
    r.onspeechstart = () => onState?.('voice');
    r.onresult = e => { last = collect(e.results); onText?.(last[0]); clearTimeout(t1); t1 = setTimeout(stop, 1700); };
    r.onerror = e => { if (e.error === 'no-speech') return; err = e.error; if (['not-allowed','service-not-allowed','network','language-not-supported','audio-capture'].includes(e.error)) { if (!last) fin(); } };
    r.onend = fin; try { r.start(); } catch (e) { err = 'start'; fin(); }
  }); }
export async function record({ onState, max = 15000 }) {
  let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation:true, noiseSuppression:true } }); } catch (e) { return { kind:'error', code: e.name === 'NotFoundError' ? 'audio-capture' : 'not-allowed' }; }
  return new Promise(resolve => { const C = window.AudioContext || window.webkitAudioContext, A = new C(), an = A.createAnalyser(), b = new Uint8Array(2048), ch = []; an.fftSize = 2048; A.createMediaStreamSource(st).connect(an); A.resume();
    const T = ['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(t => MediaRecorder.isTypeSupported(t)), m = new MediaRecorder(st, T ? { mimeType:T } : {}); let voiced = 0, quiet = 0, floor = 6, dead = false, cancel = false; const t0 = performance.now(); let pt = t0;
    m.ondataavailable = e => e.data.size && ch.push(e.data); const stop = () => { if (dead) return; dead = true; onState?.('work'); m.stop(); };
    m.onstop = () => { st.getTracks().forEach(t => t.stop()); A.close(); ear.active = null; if (cancel) return resolve({ kind:'error', code:'aborted' }); resolve(voiced < .7 ? { kind:'silent' } : { kind:'audio', url: URL.createObjectURL(new Blob(ch,{ type:m.mimeType })), voiced }); };
    st.getAudioTracks()[0].onended = () => { cancel = true; stop(); }; ear.active = { stop, cancel: () => { cancel = true; stop(); }, level: 0 };
    const tick = () => { if (dead) return; an.getByteTimeDomainData(b); let v = 0; for (const x of b) v = Math.max(v, Math.abs(x-128)); const now = performance.now(), dt = (now-pt)/1000; pt = now; floor = now-t0 < 250 ? Math.max(3,Math.min(9,v)) : Math.min(9, floor + (v < floor ? (v-floor)*.2 : .03)); const on = v > floor+7; if (ear.active) ear.active.level = Math.min(1,v/60); if (on) { voiced += dt; quiet = 0; } else quiet += dt; if ((voiced > .7 && quiet > 1.7) || (voiced < .3 && now-t0 > 8000) || now-t0 > max) return stop(); }; m.start(); onState?.('live'); const iv = setInterval(() => dead ? clearInterval(iv) : tick(), 45); }); }
