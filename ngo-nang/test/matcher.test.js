import test from 'node:test'; import assert from 'node:assert/strict';
import { ACTS, PHRASES, TIPS, TOPICS, ALT } from '../src/data/content.js';
import { judge, best, tip, norm, reply, findPhrase } from '../src/game/matcher.js';
const full = (a, t) => { const T = ACTS[a].turns[t]; return { cards: T.cards.map(c => c.p), k: T.k, bad: T.bad, need: T.need, free: T.free }; };
const ownCtx = (a, i) => ({ cards: ACTS[a].own[i].cards, own: true, samples: ACTS.flatMap(x => x.turns.flatMap(t => t.cards.map(c => c.en))).concat(Object.values(PHRASES).map(p => p.s.en)) });
const all = f => ACTS.forEach((a, i) => a.turns.forEach((T, j) => f(a, i, T, j)));
const sum = (n, f) => test(n, f);

sum('đủ 8 topic Done, 66 cụm của Koe và 2 khung câu', () => { const n = Object.entries(TOPICS).map(([k, t]) => [k, t.ids.length]); assert.equal(n.length, 9); assert.equal(n.filter(x => x[0] !== 'frame').reduce((s, x) => s + x[1], 0), 66); });
sum('mỗi topic có trong đúng một màn, và cụm nào cũng dùng được ở phần tự kể', () => { const t = ACTS.flatMap(a => a.topics); assert.equal(new Set(t).size, 8); assert.equal(t.length, 8); for (const p in PHRASES) assert.ok(ACTS.some(a => a.own.some(o => o.cards.includes(p))), p); });
sum('hai khung câu có mặt ở cả bốn màn', () => ACTS.forEach(a => ['like','way'].forEach(p => assert.ok(a.turns.some(t => t.cards.some(c => c.p === p)), a.id + p))));
sum('câu mẫu trong file của Koe được nhận đúng cụm', () => { for (const p in PHRASES) { assert.ok(findPhrase(PHRASES[p].s.en, p), p); assert.equal(tip(norm(PHRASES[p].s.en)), null, p); } });
sum('mọi câu mẫu trúng ở đúng lượt, không lạc, không bị góp ý', () => all((a, i, T, j) => T.cards.forEach(c => { const r = judge(c.en, full(i, j)); assert.equal(r.r, 'hit', c.en); assert.equal(r.p, c.p, c.en); assert.ok(!r.drift, 'lạc: ' + c.en); assert.equal(r.tip ?? null, null, c.en); })));
sum('câu đọc đổi thái độ cũng là câu trong chuyện', () => ALT.forEach(([p, en, x]) => assert.ok(ACTS.some(a => a.turns.some(t => t.cards.some(c => c.p === p && c.en === en && c.a !== x))), en)));
sum('lượt nào cũng có lời đáp cho mọi thái độ, câu mẫu đúng thái độ có sẵn, từ 2 lá trở lên', () => all((a, i, T, j) => { T.att.forEach(x => assert.ok(T.hit[x], a.id + j + x)); T.cards.forEach(c => assert.ok(T.att.includes(c.a), c.en)); if (i || j) assert.ok(T.cards.length >= 2); }));
const lines = () => { const L = []; all((a, i, T) => L.push(T.s, T.near, T.off, T.no, ...(T.on || []).map(x => x[1]), ...Object.values(T.hit))); ACTS.forEach(a => a.own.forEach(o => L.push(o.s, o.r, ...o.on.map(x => x[1])))); return L.filter(Boolean); };
sum('lời nhân vật ngắn (mỗi câu tối đa 15 từ), không có gạch dài', () => lines().forEach(x => { assert.doesNotMatch(x.en + x.vi, /—/); for (const s of x.en.split(/[.!?]+ /)) assert.ok(s.split(' ').length <= 15, s); }));
sum('không câu nào của game bị mẹo ngữ pháp bắt lỗi', () => lines().forEach(x => assert.equal(tip(norm(x.en)), null, x.en)));
sum('lời đáp theo từ khoá luôn hợp thái độ của lượt', () => all((a, i, T) => (T.on || []).forEach(x => x[2] && assert.ok(T.att.includes(x[2])))));

const R = [
  // màn 1
  [0,0,'I am so sorry I forgot your birthday','near'], [0,0,'to be honest I forgot, sorry','hit'], [0,0,'sorry','near'], [0,0,'to be honest','only'], [0,0,"I don't care about your birthday",'off'], [0,0,'the purple elephant drives a taxi','off'], [0,0,'','silent'], [0,0,'um uh','silent'], [0,0,'banana','unclear'], [0,0,'To be honest I am not sorry','off'],
  [0,1,"I'm really into football and coffee",'hit'], [0,1,'I used to live in Da Nang with my grandmother','hit'], [0,1,'I like to read books at night','near'], [0,1,"I don't want to tell you",'off'],
  [0,2,'I am good at listening to people','hit'], [0,2,'dancing is my hidden talent','hit'], [0,2,'I can play the guitar very well','near'],
  [0,3,"I'm a big fan of horror movies",'hit'], [0,3,'watching a comedy cheers me up every time','hit'], [0,3,'Do you want to watch a movie with me','near'], [0,3,"I don't like movies",'off'],
  [0,4,'what I like the most about the movie is the music','hit'], [0,4,'What I like most about it is the main actor','hit'], [0,4,'it is a boring movie','off'],
  [0,5,'crying is a perfect way to feel better','hit'], [0,5,'I cried my eyes out when I watched it','hit'], [0,5,"please don't cry",'off'],
  [0,6,'What I like the most about you is your smile','hit'], [0,6,"I don't want you to come",'off'], [0,6,'because you are my best friend','near'],
  // màn 2
  [1,0,'You need to take a break my friend you look tired','hit'], [1,0,'you should go to bed and sleep','near'], [1,0,'you look so happy today','off'], [1,0,'Your face is so sad, what happened?','near'],
  [1,1,'to be honest that is terrible news','near'], [1,1,'it was me, I sing to unwind','hit'], [1,1,'It was my neighbor','off'],
  [1,2,'singing is the best way to relax for me','hit'], [1,2,'it helps me to clear my mind after work','hit'], [1,2,'to be honest it was not me','off'],
  [1,3,'my favorite spot is the balcony with your plants','hit'], [1,3,'your room is small and ugly','off'], [1,4,'let us take a stroll in the park','hit'], [1,4,'we can go out to get fresh air','hit'], [1,4,'we should walk to the lake','near'],
  [1,5,'I will stop singing at nine oclock','near'], [1,5,'no singing after ten so you can recharge your battery','hit'], [1,5,'I will sing louder','off'],
  [1,6,'what I like the most about this lane is you','hit'], [1,6,'Get out of here','off'], [1,6,"please don't leave, you should feel at home here",'hit'],
  // màn 3
  [2,0,'sorry I ate out with my friends','hit'], [2,1,'the smell of this cake makes me hungry','hit'], [2,1,'can I have another helping please','hit'], [2,1,'it is not good, too sweet','off'], [2,1,'it is not bad, I love it','near'],
  [2,2,'your shop is the best part of my morning','hit'], [2,2,'just give up','off'], [2,2,'You must not give up, we love your cakes','near'],
  [2,3,'a new oven can save you so much time','hit'], [2,3,'a machine makes your work easier','hit'], [2,3,'I will help you every day','near'], [2,4,'it is worth every penny','only'], [2,4,'the machine is worth every penny','hit'], [2,4,'It is too expensive','off'], [2,4,'it is on sale now half price','hit'],
  [2,5,'you can sell your cakes online','hit'], [2,5,'people can order take out from your shop','hit'], [2,5,'what if we sell the shop and go to the beach','off'], [2,6,"you won't regret it, we will help you",'hit'], [2,6,'at first I hesitated but now I love my new job','hit'], [2,6,'You are the best baker in the world','near'], [2,6,'you will regret it','off'], [2,6,'No, never','unclear'],
  // màn 4
  [3,0,"it didn't go as planned but the food is good",'hit'], [3,0,"Let's eat in the bakery, it is dry",'near'], [3,0,"let's make the best of it and eat under the umbrella",'hit'], [3,1,'you cannot live without your phone','hit'], [3,1,'put it in rice','near'],
  [3,2,'I stay in touch with my family by phone','hit'], [3,2,'I use it to call my mother every day','near'], [3,3,'we got stuck in a traffic jam on the way to Ha Long','hit'], [3,3,'last year I went to Sapa and it rained','near'],
  [3,4,'we can gather around this table every week','hit'], [3,4,'having dinner is a great way to stay together','hit'], [3,4,'this is the last time','off'], [3,5,'it turned out to be our grandma','hit'], [3,5,'it was grandma','near'], [3,5,'what I like the most about grandma is her smile','hit'],
];
for (const [a, t, s, r] of R) test(`${ACTS[a].id} ${t + 1}: "${s}" → ${r}`, () => assert.equal(judge(s, full(a, t)).r, r));
sum('có cụm mà lạc chuyện thì bị hỏi lại', () => { assert.ok(judge('To be honest I am cooking a purple elephant', full(1, 0)).drift); assert.ok(judge('what I like the most about London is the queen', full(1, 6)).drift); });
sum('thú nhận không cần cụm vẫn được hiểu', () => assert.ok(judge('I am sorry, I sing very loud', full(1, 1)).told));
const O = [ [0,0,'I used to be a singer in a small bar','hit'], [0,0,'People are surprised that I can speak Korean','hit'], [0,0,"I'm an introvert but I love parties",'hit'], [0,0,'I have two cats and one dog','near'], [0,1,'the plot twist made me cry my eyes out','hit'], [0,1,'I can relate to the mother in the story','hit'], [0,1,'I am good at football','near'], [0,2,'for me sleeping is a perfect way to feel better','hit'],
  [1,0,'I curl up on the sofa and watch my phone','hit'], [1,0,'I spend most of my time in the kitchen with my two cats','hit'], [1,1,'I sit on a bench near the lake and listen to music','hit'], [1,1,'the park is within walking distance from my office','hit'], [1,2,'what I like the most about my street is the coffee shop','hit'],
  [2,0,'my father makes a big meal and we eat together','hit'], [2,0,'I order takeout because I am lazy','hit'], [2,1,"I bought an air fryer and I don't regret it",'hit'], [2,1,'I use it every day to cook dinner for my kids','hit'], [2,2,'What I like the most about weekends is sleeping late','hit'],
  [3,0,'we missed the last bus and it started pouring','hit'], [3,0,'We had to change our plan and stay in the hotel','hit'], [3,1,'I would feel anxious because I pay by phone','hit'], [3,1,'I check my phone every five minutes','hit'], [3,1,"I can't live without my phone",'copy'] ];
for (const [a, i, s, r] of O) test(`tự kể ${ACTS[a].id} ${i + 1}: "${s}" → ${r}`, () => assert.equal(judge(s, ownCtx(a, i)).r, r));
sum('không nhận nhầm cụm nghe gần giống', () => { const no = [['my favorite sport is football','spot'], ['I love about it','laugh'], ['I am on the beach','bench'], ['good and nice','good'], ['I like it','like'], ['the best way','way'], ['stuck in the rain','traffic'], ['I live with my mother','without']]; for (const [s, p] of no) assert.equal(findPhrase(s, p), null, s + ' ~ ' + p); });
sum('phương án nghe tốt nhất, trừ khi câu chính trái ý', () => { assert.equal(best(['to bee on nest I forgot your birthday sorry', 'to be honest I forgot your birthday sorry'], full(0, 0)).r, 'hit'); assert.equal(best(["I don't care about it", 'to be honest sorry I forgot'], full(0, 0)).r, 'off'); });
sum('nhân vật chỉ nhắc điều người chơi đã nói', () => { const r = (a, t, s, x) => reply(ACTS[a].turns[t], s, x).en; assert.match(r(1,5,'no singing after nine','bold'), /Nine/); assert.doesNotMatch(r(1,5,'I will be quiet at night my friend','bold'), /Nine/); assert.doesNotMatch(r(0,3,'I am a fan of action movies','plead'), /Cartoon|Scary|Funny/); assert.match(r(0,3,'I love scary movies','bold'), /Scary/); });
const T1 = ['my wife birthday was yesterday','yesterday I forget the meeting','I very like pizza','because she know it','it smell bad','I have never give up','I want go home','what I like the most about it the music','singing is a perfect way to relaxing','for me cook is a perfect way to relax','I use to live here','I am good in cooking','I really into music','yesterday I help he move house'];
const T0 = ["my wife's birthday was yesterday",'she has a cake and he works late','she knows me','I want to go home','I have never given up','what I like the most about it is the music','singing is a perfect way to relax','cooking is a perfect way to relax','I used to live here','I am good at cooking',"I'm really into music",'I helped him yesterday','a perfect way to bring people together','I like to cook because cooking is a great way to relax',"what I like the most is the food"];
sum('mẹo ngữ pháp: bắt đúng lỗi, không sửa nhầm câu đúng', () => { T1.forEach(s => assert.ok(tip(norm(s)), 'sót: ' + s)); T0.forEach(s => assert.equal(tip(norm(s)), null, 'sửa nhầm: ' + s)); });
