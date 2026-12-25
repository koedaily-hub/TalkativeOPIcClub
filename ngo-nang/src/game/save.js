// Tiến độ chỉ lưu trên máy người chơi
const K = 'ngo-nang-2', blank = () => ({ v:1, act:0, step:0, unlocked:0, seen:{}, cards:{}, own:[], said:[], sr:0, self:0, hintNew:[0,0], hintOld:[0,0], music:true, vi:false, reduce:matchMedia('(prefers-reduced-motion: reduce)').matches, mic:false, quality:-1 });
export const S = Object.assign(blank(), (() => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch { return {}; } })());
export const save = () => { try { localStorage.setItem(K, JSON.stringify(S)); } catch {} };
export const wipe = () => { const { music, vi, reduce, quality, mic } = S; for (const k in S) delete S[k]; Object.assign(S, blank(), { music, vi, reduce, quality, mic }); save(); };
// cấp lá: 1 dùng được, 2 hai tình huống, 3 dùng trong câu của mình. self = tự đánh giá
export function credit(p, place, { own, self }) { const c = S.cards[p] ??= { at:[], own:0, sr:0, self:0 }, b = lvl(p); if (!c.at.includes(place)) c.at.push(place); if (own) c.own++; if (self) { c.self++; S.self++; } else { c.sr++; S.sr++; } save(); return lvl(p) > b ? lvl(p) : 0; }
export const lvl = p => { const c = S.cards[p]; if (!c || !c.at.length) return 0; return c.at.length >= 2 ? (c.own ? 3 : 2) : 1; };
