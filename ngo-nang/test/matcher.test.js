import test from 'node:test'; import assert from 'node:assert/strict';
import { ACTS, PHRASES, TIPS } from '../src/data/content.js';
import { judge, best, tip, norm } from '../src/game/matcher.js';
const ctx = (a, t) => { const T = ACTS[a].turns[t]; return { cards: T.cards.map(c => c.p), k: T.k }; };
test('mọi câu mẫu đều trúng ở đúng lượt của nó', () => {
  for (const a of ACTS) for (const T of a.turns) for (const c of T.cards) {
    const j = judge(c.en, { cards: T.cards.map(x => x.p), k: T.k }); assert.equal(j.r, 'hit', c.en); assert.equal(j.p, c.p, c.en); assert.equal(j.tip ?? null, null, 'câu mẫu bị góp ý: ' + c.en); } });
const M1 = ctx(0, 0), cases = [
  ['i am really sorry your birthday slipped my mind yesterday', 'hit'], ['um your uh birthday it slipped uh my mind sorry', 'hit'],
  ['Meet, I am sorry, your birthday slipped my mind', 'hit'], ['sorry your birthday sleep my mind', 'hit'],
  ['I am so sorry I forgot your birthday', 'near'], ['sorry', 'near'], ['slipped my mind', 'only'],
  ["I don't care about your birthday", 'off'], ['the train leaves at seven tomorrow morning', 'off'], ['', 'silent'], ['um uh', 'silent'], ['banana', 'unclear'] ];
for (const [s, r] of cases) test(`"${s}" → ${r}`, () => assert.equal(judge(s, M1).r, r));
test('nói trái ý bằng chính cụm từ', () => { assert.equal(judge("you can't count on me next year", ctx(0, 4)).r, 'off'); assert.equal(judge("I won't make it up to you", ctx(0, 2)).r, 'off'); });
test('không nhầm câu rủ có "why don\'t"', () => assert.equal(judge("why don't you give it a try with me", ctx(2, 5)).r, 'hit'));
test('nghe lệch vẫn nhận', () => { assert.equal(judge('let me make up to you with dinner', ctx(0, 2)).r, 'hit'); assert.equal(judge('know wonder you are so tired', ctx(1, 0)).r, 'hit'); assert.equal(judge('nah the think is nobody knows your cakes', ctx(2, 2)).r, 'hit'); });
test('chọn phương án nghe tốt nhất', () => assert.equal(best(['your birthday slept in my mine', 'your birthday slipped my mind sorry'], M1).r, 'hit'));
test('phương án chính trái ý thì không cứu', () => assert.equal(best(["I don't care about it", 'sorry your birthday slipped my mind'], M1).r, 'off'));
test('câu của mình: không nhận câu mẫu, nhận câu tự đặt', () => {
  const o = { cards: ['slipped'], own: true, samples: ["I'm so sorry! Your birthday completely slipped my mind."] };
  assert.equal(judge('so sorry your birthday completely slipped my mind', o).r, 'copy'); assert.equal(judge('last week my meeting with the client slipped my mind', o).r, 'hit'); assert.equal(judge('it slipped my mind', o).r, 'only'); });
test('mỗi câu tối đa một góp ý, đúng chỗ', () => { assert.match(tip(norm('let me make up to you')), /it/); assert.match(tip(norm('I very sorry')), /m/); assert.equal(tip(norm("I'm so sorry I forgot")), null); });
test('mỗi cụm gặp ở ít nhất 2 nhân vật/hoàn cảnh', () => { for (const p in PHRASES) { const n = new Set(ACTS.flatMap(a => a.turns.filter(t => t.cards.some(c => c.p === p)).map(t => a.id))); assert.ok(n.size >= 2, p); } });
test('lượt nào cũng có lời đáp cho mọi thái độ, từ 2 lá trở lên', () => { ACTS.forEach((a, i) => a.turns.forEach((t, j) => { t.att.forEach(x => assert.ok(t.hit[x], a.id + j + x)); if (i || j) assert.ok(t.cards.length >= 2); })); });
test('lời nhân vật ngắn (mỗi câu tối đa 15 từ)', () => { const L = ACTS.flatMap(a => [...a.turns.flatMap(t => [t.s, t.near, t.off, ...Object.values(t.hit)]), ...a.own.flatMap(o => [o.s, o.r])]); for (const x of L) for (const s of x.en.split(/[.!?]+ /)) assert.ok(s.split(' ').length <= 15, s); });
import { reply } from '../src/game/matcher.js';
const full = (a, t) => { const T = ACTS[a].turns[t]; return { cards: T.cards.map(c => c.p), k: T.k, bad: T.bad, need: T.need }; };
test('câu mẫu không bị coi là trái ý theo luật từng lượt', () => { for (const a of ACTS) for (const T of a.turns) for (const c of T.cards) assert.equal(judge(c.en, { cards: T.cards.map(x => x.p), k: T.k, bad: T.bad, need: T.need }).r, 'hit', c.en); });
const said = [ [0,2,"To be honest, I don't want to pay for dinner",'off'], [0,5,'Yes, I bought a present for you. It is at my home','near'], [0,6,'Saturday I am busy, I can not come','off'], [1,0,'No wonder you are happy','off'], [1,2,'The thing is, it was not me, it was my neighbor','off'],
  [1,4,'We can work something out, I will sing louder','off'], [1,5,'I will stop singing at nine oclock','near'], [1,6,'Get out of here, you can count on me','off'], [1,6,"please don't leave, you can count on me",'hit'], [1,1,'to be honest that is terrible news','near'], [2,1,'to be honest it is not bad, I love it','hit'], [0,4,"you can count on me I won't forget",'hit'], [0,6,"I'll be there and I'll make it up to you",'hit'], [1,4,'we can work something out I will stop at 9:00','hit'] ];
for (const [a, t, s, r] of said) test(`${ACTS[a].id} lượt ${t + 1}: "${s}" → ${r}`, () => assert.equal(judge(s, full(a, t)).r, r));
test('nhân vật chỉ nhắc điều người chơi đã nói', () => { const r = (a, t, s, x) => reply(ACTS[a].turns[t], s, x).en; assert.match(r(1,4,'no singing after nine','bold'), /Nine/); assert.doesNotMatch(r(1,4,'we can work it out together my friend','bold'), /Nine/); assert.doesNotMatch(r(1,5,'what if we buy a karaoke together','sincere'), /Family/); assert.match(reply(ACTS[0].own[2], 'no one can count on me I am lazy', '').en, /come on/); });
test('sửa lỗi người Việt hay mắc', () => { assert.match(tip(norm('my wife birthday slipped my mind')), /'s/); assert.match(tip(norm('yesterday I forget the meeting')), /went/); assert.equal(tip(norm("my wife's birthday slipped my mind yesterday")), null); assert.match(tip(norm('I very like pizza')), /really/); assert.equal(tip(norm('she has a cake and he works late')), null); });
test('chuyện đời thật không bị chặn vì phủ định', () => assert.equal(judge('no one can count on me because I am not on time', { cards: ['count'], own: true }).r, 'hit'));
const said2 = [ [2,2,'You must not give up, I will help you sell cake on Facebook','near'], [2,6,'You are the best baker in the world','near'], [0,1,'Please forgive me my friend','near'], [1,0,'Your face is so sad, what happened?','near'], [3,0,"Let's eat in the bakery, it is dry",'near'], [2,4,'What if we sell the shop and go to the beach?','off'], [2,6,'No, never','unclear'], [2,2,'just give up','off'], [0,0,'the purple elephant drives a taxi','off'] ];
for (const [a, t, s, r] of said2) test(`vòng 2: ${ACTS[a].id} lượt ${t + 1}: "${s}" → ${r}`, () => assert.equal(judge(s, full(a, t)).r, r));
test('có cụm mà lạc chuyện thì bị hỏi lại, câu mẫu thì không', () => { assert.ok(judge('To be honest I am tired and I want go home', full(0, 1)).drift); for (const A of ACTS) A.turns.forEach(T => T.cards.forEach(c => assert.ok(!judge(c.en, { cards: T.cards.map(x => x.p), k: T.k }).drift, c.en))); });
test('thú nhận không cần cụm vẫn được hiểu', () => assert.ok(judge('I am sorry, I sing very loud', full(1, 1)).told));
test('mẹo mới', () => { assert.match(tip(norm('yesterday I help he move house')), /him|ed/); for (const s of ['because she know it','it smell bad','I have never give up','I want go home']) assert.ok(tip(norm(s)), s); for (const s of ['I helped him yesterday','she knows me','I want to go home','I have never given up','make it smell good','I love she is happy']) assert.equal(tip(norm(s)), null, s); });
test('không câu nào của game bị mẹo ngữ pháp bắt lỗi', () => { for (const A of ACTS) A.turns.forEach(T => { [T.s, T.near, T.off, T.no, ...(T.on || []).map(x => x[1]), ...Object.values(T.hit), ...T.cards].filter(Boolean).forEach(x => assert.equal(tip(norm(x.en)), null, x.en)); }); });
