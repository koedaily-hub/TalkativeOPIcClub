// Hiểu câu nói: tìm cụm từ + ý phù hợp, chấp nhận nghe lệch, không xét tên nhân vật.
import { PHRASES, TIPS } from '../data/content.js';

export const norm = s => (s || '').toLowerCase().replace(/[’`]/g, "'").replace(/'/g, ' ').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const FILL = new Set(['uh','um','uhm','er','ah','hmm','like','well','so','oh']);
const toks = s => norm(s).split(' ').filter(Boolean);

function lev(a, b) {
  if (a === b) return 0;
  const d = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i;
    for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j-1] + 1, p + (a[i-1] === b[j-1] ? 0 : 1)); p = t; } }
  return d[b.length];
}
const SAME = new Set(['beach bench']); // từ có thật, nghĩa khác hẳn
const near = (a, b) => a === b || (!SAME.has(a + ' ' + b) && Math.min(a.length, b.length) >= 5 && a[0] === b[0] && lev(a, b) <= 1);

// tìm cụm trong câu, bỏ qua tiếng ngập ngừng chen giữa
export function findPhrase(text, id) {
  const T = toks(text).filter(w => !['uh','um','uhm','er','ah','hmm'].includes(w));
  const go = (V, j, i, u) => { // khớp từng từ, ~ cho phép chen tối đa 2 từ; trả các vị trí đã khớp
    if (j === V.length) return u;
    if (V[j][0] === '~') { for (let g = 0; g <= 2; g++) { const e = go(V, j + 1, i + g, u); if (e) return e; } return null; }
    return i < T.length && V[j].some(w => near(T[i], w)) ? go(V, j + 1, i + 1, [...u, i]) : null; };
  for (const V of PHRASES[id].v) for (let i = 0; i < T.length; i++) { const u = go(V, 0, i, []); if (u) return { at: i, use: new Set(u), T }; }
  return null;
}
const YES = new Set(['yes','yeah','no','never','maybe','okay','ok','sure','really','thanks']);
const NEG = new Set(['not','never','cannot','nobody']);
function negated(m) {
  const b = m.T.slice(Math.max(0, m.at - 3), m.at), s = b.join(' ');
  if (/why (don t|not)|can t (we|you|i)|couldn t|if (we|you) don t/.test(m.T.slice(Math.max(0, m.at - 4), m.at).join(' '))) return false;
  return b.some(w => NEG.has(w)) || /\b(don|won|can|didn|doesn|wouldn|isn) t\b/.test(s);
}
const CONTRA = /\b(i )?(don t|do not|didn t|doesn t) (really )?care\b|\bhate (you|your|this|it)\b|\bshut up\b|\bgo away\b|\bnot sorry\b|\byour fault\b|\bleave me alone\b|\b(you are|you re|your) (stupid|ugly|boring|annoying)\b|\bget lost\b|\bi will forget again\b|\bi won t (come|help|stop|be there)\b|\b(please|just) (move out|leave|close)\b|\bgive up\b/;

// Lời hỏi thăm, xin lỗi, động viên: luôn được coi là đang dỗ dành
const SOCIAL = /\b(sorry|forgive|please|happened|worry|sad|okay|all right|help you|with you|for you|best|love you|like you|proud|believe|together|let s|friend|understand|thank|keep going|try again|cry|hug|wonderful|great)\b/;
function hasIdea(T, k) { const s = ' ' + T.join(' ') + ' '; return (k || []).some(w => s.includes(' ' + norm(w) + ' ')); }

// kq: hit | near | only | off | unclear | copy
export function judge(text, { cards, k = [], own = false, samples = [], bad = null, need = null, free = 0 }) {
  const T = toks(text), content = T.filter(w => !FILL.has(w)), s = T.join(' ');
  if (!content.length) return { r: 'silent' };
  if (content.every(w => YES.has(w))) return { r: 'unclear' };
  const sx = s.replace(/\b(not|never|don t|won t|can t|cannot) (\w+ )?give up\b/g, 'keep going'), contra = !own && (CONTRA.test(sx) || !!bad?.test(sx));
  const order = [...cards, ...Object.keys(PHRASES).filter(p => !cards.includes(p))];
  let m = null, id = null;
  for (const p of order) { const f = findPhrase(text, p); if (f) { m = f; id = p; break; } }
  if (m) {
    if (contra || (!own && PHRASES[id].neg && negated(m))) return { r: 'off', why: 'contra', p: id };
    const extra = m.T.filter((_, i) => !m.use.has(i)).filter(w => !FILL.has(w));
    if (own) {
      const me = new Set(content);
      const same = samples.some(x => { const S = new Set(toks(x).filter(w => !FILL.has(w))); let n = 0; S.forEach(w => me.has(w) && n++); return n / Math.max(S.size, me.size) > 0.75; });
      if (same) return { r: 'copy', p: id };
      if (!cards.includes(id)) return { r: 'near', tip: tip(s) };
      return extra.length >= 2 ? { r: 'hit', p: id, tip: tip(s) } : { r: 'only', p: id };
    }
    if (need && !need.test(extra.join(' '))) return { r: 'near', p: id };
    if (extra.length >= 3 || (extra.length && hasIdea(extra, k))) return { r: 'hit', p: id, tip: tip(s), drift: !free && k.length > 0 && !hasIdea(extra, k) };
    return { r: 'only', p: id, tip: tip(s) };
  }
  if (contra) return { r: 'off', why: 'contra' };
  if (own) return content.length >= 3 ? { r: 'near', tip: tip(s) } : { r: 'unclear' };
  if (content.length >= 3 && (hasIdea(T, k) || SOCIAL.test(s) || need?.test(s) || (free && content.length >= 4 && /\b(i|my|me|we|our)\b/.test(s)))) return { r: 'near', tip: tip(s), told: !!need?.test(s) && !/\b(not|didn t|wasn t)\b/.test(s) };
  if (content.length <= 2 && (hasIdea(T, k) || SOCIAL.test(s))) return content.some(w => w.length > 3 && w !== 'never') ? { r: 'near', short: true } : { r: 'unclear' };
  return content.length >= 2 ? { r: 'off', why: 'topic' } : { r: 'unclear' };
}
export function tip(s) { for (const [re, t] of TIPS) if (re.test(s)) return t; return null; }

const RANK = { hit: 6, copy: 5, only: 4, near: 3, off: 2, unclear: 1, silent: 0 };
// Máy nghe đưa ra nhiều phương án: lấy phương án có lợi nhất, trừ khi phương án chính nói trái ý
export function best(alts, ctx) {
  let b = null;
  alts.forEach((t, i) => { const j = { ...judge(t, ctx), text: t };
    if (i === 0) b = j;
    else if (b.why !== 'contra' && RANK[j.r] > RANK[b.r]) b = j; });
  return b || { r: 'silent', text: '' };
}

// Lời đáp khớp với điều vừa nói: ưu tiên nội dung thật sự được nhắc tới, sau đó mới tới thái độ
export function reply(T, text, att) { const s = norm(text || ''); if (s) for (const [re, x, a] of T.on || []) if ((!a || a === att) && re.test(s)) return x; return T.hit ? (T.hit[att] || Object.values(T.hit)[0]) : T.r; }
