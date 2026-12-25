// Nhân vật gốc của Ngõ Nắng: Mít, Tèo, Na, bà cụ, chó Tí
import { THREE, Bag, G, solid, toon, inkMat, smoothOn, lerp, damp, clamp, mat } from './kit.js';
import { Face } from './face.js';
const V = (x,y,z) => new THREE.Vector3(x,y,z);

function headGeo(o) {
  const g = new THREE.SphereGeometry(1, 48, 36), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const d = Math.max(0,-y), ch = Math.exp(-((y+.32)**2)/.09)*Math.max(0,z*.5+.5);
    x *= 1 + ch*(o.cheek ?? .07) - d*d*(o.jaw ?? .26); z *= (z<0 ? .94 : .93) - d*d*.12; y *= y<0 ? (o.chin ?? .98) : 1.0; p.setXYZ(i, x*(o.hw||1), y*(o.hh||1), z); }
  g.computeVertexNormals(); return g;
}
const HAIR = {
  mit(b, c, c2) {
    b.add(new THREE.SphereGeometry(1.09,32,20,0,7,0,Math.PI*.56), c, [0,.03,-.05], [-.62,0,0]);
    b.add(G.sph(.98), c, [0,.02,-.3], 0||[0,0,0], [1.06,1,.82]);
    b.add(G.sph(.5), c, [.05,1.36,-.28], [0,0,.2], [1.1,.92,1]); b.add(G.tor(.27,.075), '#7bb241', [.03,1.03,-.2], [1.45,.05,0]);
    for (const [a,z] of [[.15,.1],[-.25,.16],[.42,-.02]]) b.add(G.lock([[a*.5,1.62,.02],[a*1.6,1.8,.1+z],[a*2.6,1.62,.16+z]],.09,.02), c, [0,0,0]);
    b.add(G.lock([[.1,1.05,.42],[-.35,.93,.82],[-.78,.52,.76],[-.98,.02,.5]],.3,.05,.5), c); b.add(G.lock([[.12,1.07,.4],[.5,.98,.72],[.84,.56,.66],[1.0,.08,.42]],.27,.05,.5), c);
    b.add(G.lock([[.02,1.1,.35],[-.12,.98,.86],[-.42,.68,.98],[-.55,.42,.94]],.2,.03,.5), c2); b.add(G.lock([[.2,1.08,.38],[.3,.93,.88],[.5,.72,.92]],.15,.03,.5), c2);
    for (const s of [-1,1]) { b.add(G.lock([[s*.96,.3,.28],[s*1.12,-.15,.32],[s*1.02,-.6,.36],[s*1.16,-.92,.3]],.19,.03,.7), c); b.add(G.lock([[s*.85,.2,-.1],[s*1.12,-.3,-.02],[s*1.06,-.85,.02],[s*1.2,-1.12,-.05]],.26,.04,.8), c); }
    // kẹp tóc hình trái mít
    b.add(G.sph(.17,10,8), '#c9b13a', [.88,.62,.5], [0,0,-.6], [.8,1.2,.7]); for (let i=0;i<12;i++) b.add(new THREE.ConeGeometry(.026,.06,5), '#9d9a2c', [.88+Math.cos(i*2.4)*.11,.62+Math.sin(i*2.4)*.15,.6], [1.3,0,0]); b.add(G.cyl(.02,.025,.12,6), '#5b7f2e', [.98,.8,.5], [0,0,-.6]);
  },
  teo(b, c, c2) {
    b.add(new THREE.SphereGeometry(1.08,32,20,0,7,0,Math.PI*.5), c, [0,.1,-.06], [-.6,0,0]); b.add(G.sph(.95), c, [0,.12,-.22], [0,0,0], [1.03,.96,.85]);
    const spike = [[-.7,.75,.3,-1.15,1.15,.35],[-.4,1.0,.35,-.8,1.6,.42],[-.05,1.08,.35,-.12,1.78,.3],[.3,1.05,.35,.52,1.68,.5],[.62,.85,.3,1.12,1.3,.42],[.85,.5,.1,1.38,.72,.12],[-.86,.45,.1,-1.35,.6,.1],[.1,1.05,-.3,.3,1.7,-.5],[-.4,1,-.3,-.7,1.5,-.55]];
    spike.forEach((s,i) => b.add(G.lock([[s[0],s[1],s[2]],[(s[0]*1.6+s[3])/2.7,(s[1]*1.25+s[4])/2.05,(s[2]+s[5])/2+.1],[s[3],s[4],s[5]]],.27,.02,.55), i%3===1?c2:c));
    b.add(G.lock([[-.1,1.08,.45],[-.45,.92,.88],[-.62,.6,.9]],.2,.02,.5), c); b.add(G.lock([[.05,1.1,.45],[.1,.92,.95],[-.08,.68,1.02]],.17,.02,.5), c2); b.add(G.lock([[.2,1.08,.42],[.55,.92,.8],[.72,.62,.8]],.2,.02,.5), c);
    for (const s of [-1,1]) b.add(G.lock([[s*.98,.35,.15],[s*1.03,.02,.2],[s*.98,-.25,.22]],.11,.03,.6), c);
  },
  na(b, c, c2) {
    b.add(new THREE.SphereGeometry(1.08,32,20,0,7,0,Math.PI*.52), c, [0,.05,-.06], [-.62,0,0]);
    const R = (n,r,y,z,s,ph=0) => { for (let i=0;i<n;i++) { const a = ph+i/n*Math.PI*2; b.add(G.sph(s,12,9), i%4===1?c2:c, [Math.cos(a)*r, y+Math.sin(a*3)*.04, z+Math.sin(a)*r*.86]); } };
    R(11,.98,.32,-.16,.32,.2); R(10,.8,.86,-.1,.34); R(6,.42,1.18,-.1,.33,.3); b.add(G.sph(.36,12,9), c, [0,1.3,-.1]);
    for (let i=0;i<5;i++) { const a = -.62+i*.31; b.add(G.sph(.2,12,9), i%2?c2:c, [Math.sin(a)*1.02, .84+Math.cos(a*1.6)*.1, .32+Math.cos(a)*.42]); }
    for (const s of [-1,1]) { b.add(G.sph(.24,12,9), c, [s*1.0,-.1,-.1]); b.add(G.sph(.07,10,8), '#e8b23a', [s*1.02,-.36,.16]); }
  },
  ba(b, c) {
    b.add(new THREE.SphereGeometry(1.05,28,18,0,7,0,Math.PI*.5), '#d9d5cf', [0,.06,-.05], [-.66,0,0]);
    b.add(G.tor(.86,.24,10,30), c, [0,.55,-.02], [1.28,0,0], [1.06,1,1]); b.add(G.tor(.86,.05,6,30), '#5b4a63', [0,.68,.05], [1.28,0,0], [1.17,1.1,1]);
  },
};
const LOOK = {
  mit: { skin:'#f2b48c', iris:'#4f8a3c', brow:'#5b2d1e', hair:'#7a3b24', hair2:'#96502f', eye:1.12, lash:1, freckles:1, lips:1, cheek:.09, w:1,
    body(b){ const c='#f3c22f', d='#d89f17'; b.add(G.lathe([[0,1],[.78,1],[.86,1.15],[.82,1.7],[.72,2.4],[.6,2.95],[.36,3.2],[0,3.25]]),c); b.add(G.tor(.4,.17,10,24),d,[0,3.16,.02],[1.45,0,0],[1.12,1,1]); b.add(G.sph(.52,16,10),d,[0,2.98,-.42],[.3,0,0],[1.1,.8,.6]);
      b.add(G.rbox(.86,.42,.1,.1),d,[0,1.52,.76],[-.08,0,0]); for (const s of [-1,1]) { b.add(G.tube([[s*.16,3.05,.42],[s*.17,2.8,.62],[s*.15,2.5,.72]],.028,8,5),'#fff4d8'); b.add(G.sph(.055,8,6),'#fff4d8',[s*.15,2.46,.73]); }
      for (let i=0;i<14;i++) { const a=i*2.4,y=1.75+(i%5)*.22; b.add(new THREE.ConeGeometry(.045,.07,5),d,[Math.sin(a)*.72,y,Math.cos(a)*.72*(Math.cos(a)>0?1:1)],[Math.PI/2*Math.cos(a),0,-Math.PI/2*Math.sin(a)]); }
      b.add(G.cyl(.62,.7,.5),'#3e6f8e',[0,.85,0]); for (const s of [-1,1]) b.add(G.cap(.24,.6),'#3e6f8e',[s*.32,.4,0]); }, sleeve:'#f3c22f', cuff:'#d89f17' },
  teo: { skin:'#f6c6a4', iris:'#3f7fb0', brow:'#a8742c', hair:'#e0a83e', hair2:'#f0c163', eye:.96, bags:1, stubble:1, hw:.9, hh:1.08, jaw:.2, cheek:.02, w:.92, browW:.028, tall:.42,
    body(b){ const c='#8fc3dd', d='#f7fbff'; b.add(G.lathe([[0,1],[.62,1],[.64,1.2],[.62,2],[.62,2.6],[.56,2.98],[.3,3.2],[0,3.25]]),c); for (let y=1.3;y<2.95;y+=.36) b.add(G.lathe([[.6,y-.05],[.655,y-.045],[.655,y+.045],[.6,y+.05]]),d);
      for (const s of [-1,1]) b.add(G.rbox(.34,.3,.07,.06),d,[s*.2,3.02,.44],[-.55,s*.3,s*-.5]); for (const y of [2.6,2.25,1.9]) b.add(G.sph(.045,8,6),'#e2873f',[0,y,.66]);
      b.add(G.tor(.5,.075,8,24,Math.PI*1.25),'#33323c',[0,3.12,.06],[1.62,0,-.4]); for (const s of [-1,1]) b.add(G.cyl(.2,.2,.16,18),'#e2543f',[s*.52,2.98,.34],[1.2,0,s*.5]);
      b.add(G.cyl(.56,.6,.5),'#8fc3dd',[0,.85,0]); for (const s of [-1,1]) b.add(G.cap(.2,.7),'#8fc3dd',[s*.28,.4,0]); }, sleeve:'#8fc3dd', cuff:'#f7fbff' },
  na: { skin:'#e9ab86', iris:'#6b4a34', brow:'#b9b2ad', hair:'#d8d3cf', hair2:'#efebe6', eye:.92, wrinkle:1, lips:1, cheek:.13, jaw:.16, w:1.16, browW:.026,
    body(b){ const c='#b23b4c', d='#fdf3df'; b.add(G.lathe([[0,.9],[1.05,.9],[1.08,1.2],[1.0,1.8],[.88,2.4],[.7,2.92],[.4,3.18],[0,3.24]]),c);
      const ap=G.lathe([[1.1,.9],[1.13,1.2],[1.055,1.8],[.935,2.35],[.9,2.35],[.9,.9]],20); b.add(new THREE.LatheGeometry([[1.09,.9],[1.125,1.2],[1.045,1.8],[.925,2.4],[.80,2.75]].map(p=>new THREE.Vector2(...p)),20,-.85,1.7),d);
      b.add(G.tor(.42,.1,8,24),d,[0,3.12,.02],[1.5,0,0],[1.1,1,1]); for (const s of [-1,1]) b.add(G.tube([[s*.5,2.75,.62],[s*.52,3.0,.3],[s*.42,3.1,-.1]],.06,8,6),d); b.add(G.rbox(.6,.36,.06,.08),'#f4dfb4',[0,1.62,1.08],[-.12,0,0]);
      b.add(G.tube([[.12,1.7,1.12],[.14,2.0,1.12],[.12,2.12,1.1]],.045,6,6),'#c98d52'); b.add(G.cyl(.95,1,.5),c,[0,.7,0]); for (const s of [-1,1]) b.add(G.cap(.22,.5),'#6b4a34',[s*.36,.35,0]); }, sleeve:'#b23b4c', cuff:'#fdf3df',
    glasses:1 },
  ba: { skin:'#e2a87e', iris:'#4a3026', brow:'#cfc9c2', hair:'#2e2433', eye:.8, wrinkle:1, cheek:.1, jaw:.16, w:.9, face:'smile', eyeGap:.15,
    body(b){ const c='#8a5a3a'; b.add(G.lathe([[0,.9],[.85,.9],[.84,1.4],[.76,2.2],[.64,2.9],[.36,3.16],[0,3.2]]),c); b.add(G.tube([[0,3.1,.42],[.2,2.75,.66],[.32,2.2,.72],[.34,1.5,.8]],.025,10,5),'#5d3a24'); for (const y of [2.6,2.1,1.6]) b.add(G.sph(.05,8,6),'#e9c987',[.3,y,.76]); b.add(G.tor(.36,.09,8,20),'#fff3df',[0,3.12,.02],[1.5,0,0]); }, sleeve:'#8a5a3a', cuff:'#8a5a3a' },
};
const POSE = {
  idle:  { L:[.95,1.35,.25], R:[-.95,1.35,.25], pole:.4 }, cross: { L:[-.34,2.5,1.16], R:[.34,2.16,1.24], pole:.8, pz:.3 }, hips: { L:[.82,1.62,.2], R:[-.82,1.62,.2], pole:1.3 },
  chin:  { L:[-.3,2.1,.8], R:[-.32,3.08,1.0], pole:.5 }, cheeks:{ L:[.72,3.4,.95], R:[-.72,3.4,.95], pole:.9 }, open: { L:[1.42,2.45,.75], R:[-1.42,2.45,.75], pole:.4 },
  belly: { L:[.3,1.75,.95], R:[-.3,1.9,.95], pole:.9 }, heart: { L:[.13,2.52,.95], R:[-.13,2.6,.98], pole:.7 }, up: { L:[1.35,3.95,.5], R:[-1.35,3.95,.5], pole:.8 }, droop:{ L:[.72,1.15,.45], R:[-.72,1.15,.45], pole:.2 },
};
const FACE_POSE = { angry:'cross', sad:'droop', doubt:'hips', surprise:'cheeks', hold:'cross', smile:'open', laugh:'belly', touched:'heart', sleepy:'droop', neutral:'idle' };

class Arm {
  constructor(root, side, o) { this.s = side; this.a = .82; this.b = .8;
    const seg = (r0, r1, len, col, extra) => { const b = new Bag(); b.add(G.cyl(r1,r0,len,14), col, [0,len/2,0]); b.add(G.sph(r0,14,10), col); extra?.(b); const g = b.build({ ink:.022 }); root.add(g); return g; };
    this.u = seg(.235,.19,this.a,o.sleeve); this.f = seg(.19,.165,this.b,o.sleeve, b => { b.add(G.cyl(.2,.2,.13,14),o.cuff,[0,this.b-.1,0]); });
    const h = new Bag(); h.add(G.sph(.19,14,10),o.skin,[0,.12,0],[0,0,0],[1,1.12,.72]); h.add(G.cap(.058,.12,8),o.skin,[side*-.16,.12,.06],[0,0,side*.7]); for (let i=0;i<3;i++) h.add(G.cap(.06,.1,8),o.skin,[-.1+i*.1,.29,0]); this.h = h.build({ ink:.02 }); root.add(this.h);
    this.S = V(side*.56*o.w,2.86,0); this.T = V(side,1.3,.2); this.pole = .5; this.pz = -.35; }
  solve() { const { S, T, a, b } = this, d = T.clone().sub(S); let L = clamp(d.length(), .25, a+b-.01); d.normalize(); const x = (a*a-b*b+L*L)/(2*L), h = Math.sqrt(Math.max(0,a*a-x*x));
    let P = V(this.s*this.pole,-.55,this.pz); P.sub(d.clone().multiplyScalar(P.dot(d))).normalize(); const E = S.clone().addScaledVector(d,x).addScaledVector(P,h), W = S.clone().addScaledVector(d,L), up = V(0,1,0);
    this.u.position.copy(S); this.u.quaternion.setFromUnitVectors(up,E.clone().sub(S).normalize()); this.f.position.copy(E); const fd = W.clone().sub(E).normalize(); this.f.quaternion.setFromUnitVectors(up,fd); this.h.position.copy(W); this.h.quaternion.copy(this.f.quaternion); }
}

export class Person {
  constructor(id) {
    const o = this.o = { hw:1, w:1, ...LOOK[id] }; this.id = id; const R = this.root = new THREE.Group(); this.body = new THREE.Group(); R.add(this.body);
    const b = new Bag(); o.body(b); b.add(G.cyl(.27,.32,.5,16), o.skin, [0,3.3,0]); this.torso = b.build({ ink:.028 }); this.body.add(this.torso);
    const H = this.head = new THREE.Group(); H.position.set(0,4.28,.04); this.body.add(H);
    const hg = headGeo(o); smoothOn(hg); const hm = new THREE.Mesh(hg, toon({ color:o.skin })); hm.castShadow = true; H.add(hm, new THREE.Mesh(hg, inkMat(.028)));
    const hb = new Bag(); for (const s of [-1,1]) { hb.add(G.sph(.2,12,10), o.skin, [s*.98*o.hw,-.12,-.02],[0,s*.4,0],[.5,1,.8]); } hb.add(G.sph(.115,14,10), o.skin, [0,-.16,.96],[0,0,0],[id==='na'?1.35:1.05,.85,.75]); H.add(hb.build({ ink:.014 }));
    const hr = new Bag(); HAIR[id](hr, o.hair, o.hair2||o.hair); H.add(hr.build({ ink:.026 }));
    if (o.glasses) { const g = new Bag(); for (const s of [-1,1]) g.add(G.tor(.27,.032,8,28),'#7b2f3a',[s*.31,.0,.99],[0,s*.2,0]); g.add(G.tube([[-.06,.02,1.03],[0,.06,1.05],[.06,.02,1.03]],.025,6,5),'#7b2f3a'); for (const s of [-1,1]) g.add(G.tube([[s*.57,.03,.9],[s*.9,.05,.5],[s*1.0,.02,0]],.022,8,5),'#7b2f3a'); H.add(g.build({ ink:0, cast:false })); }
    this.face = new Face(hg, o); H.add(this.face.mesh);
    if (id === 'teo') { const g = new Bag(); for (const s of [-1,1]) g.add(G.rbox(.52,.36,.08,.12),'#1c1a24',[s*.31,.02,1.02],[0,s*.25,0]); g.add(G.box(.16,.05,.06),'#1c1a24',[0,.08,1.07]); for (const s of [-1,1]) g.add(G.tube([[s*.56,.08,.92],[s*.86,.08,.5],[s*.92,.05,0]],.03,8,5),'#1c1a24'); this.shades = g.build({ ink:.01 }); this.shades.visible = false; H.add(this.shades); }
    this.arms = [new Arm(this.body,1,o), new Arm(this.body,-1,o)]; if (o.tall) { this.body.scale.y = 1.04; } this.t = Math.random()*9; this.talking = 0; this.mood('neutral'); this.kick = 0; this.look = { x:0, y:0 }; this.tilt = 0;
  }
  mood(n, pose) { this.m = n; this.face.set(n); this.pose = POSE[pose || FACE_POSE[n] || 'idle']; }
  hop(p = 1) { this.kick = p; }
  update(dt, talk = 0) {
    this.t += dt; const t = this.t, m = this.m; this.face.update(dt, talk); this.kick = damp(this.kick,0,3.2,dt); this.talking = damp(this.talking,talk>.02?1:0,8,dt);
    const br = Math.sin(t*1.9)*.012, laugh = m==='laugh' ? Math.sin(t*15)*.035 : 0, shiver = m==='hold' ? Math.sin(t*38)*.006 : 0;
    this.body.position.y = Math.abs(Math.sin(this.kick*Math.PI*2))*this.kick*.32 + laugh*.5; this.body.position.x = shiver; this.torso.scale.set(1-br*.4,1+br,1-br*.4);
    const tz = { angry:-.03, sad:.09, doubt:-.13, surprise:.02, hold:.1, smile:.05, laugh:.1, touched:.12, sleepy:.14+Math.sin(t*.8)*.07 }[m]||0, tx = { angry:.06, sad:.2, surprise:-.12, laugh:-.16, sleepy:.22+Math.max(0,Math.sin(t*.8))*.12, touched:.05, hold:.06 }[m]||0;
    this.tilt = damp(this.tilt,tz,6,dt); this.tx = damp(this.tx||0,tx,6,dt); this.ty = damp(this.ty||0,(m==='hold'?-.24:m==='angry'?.16:0)+this.look.x,5,dt);
    this.head.rotation.set(this.tx+Math.sin(t*5.1)*.035*this.talking+laugh, this.ty+Math.sin(t*2.3)*.05*this.talking, this.tilt+Math.sin(t*3.3)*.03*this.talking); this.head.position.y = 4.28+br*2.2+laugh; this.body.rotation.z = -this.tilt*.18; this.body.rotation.y = damp(this.body.rotation.y,this.turn||0,5,dt);
    const g = this.talking*.12; this.arms.forEach((a,i) => { const p = i ? this.pose.R : this.pose.L; a.T.set(damp(a.T.x,p[0]*this.o.w,7,dt),damp(a.T.y,p[1]+Math.sin(t*4.4+i*2)*g*.5+br*2,7,dt),damp(a.T.z,p[2]*(this.o.w>1.1?1.12:1)+Math.sin(t*3.7+i)*g*.4,7,dt)); a.pole = damp(a.pole,this.pose.pole,7,dt); a.pz = damp(a.pz,this.pose.pz ?? -.35,7,dt); a.solve(); });
  }
}

export class Dog {
  constructor() { const R = this.root = new THREE.Group(), c='#d9964a', l='#f6dfb6', d='#6a3d22'; this.b = new THREE.Group(); R.add(this.b);
    const b = new Bag(); b.add(G.cap(.34,.5),c,[0,.62,-.1],[1.1,0,0]); b.add(G.sph(.28,12,10),l,[0,.62,.24],[0,0,0],[.9,1.1,.7]); for (const s of [-1,1]) { b.add(G.cap(.1,.36,8),c,[s*.18,.24,.28]); b.add(G.sph(.13,10,8),l,[s*.18,.07,.33],[0,0,0],[1,.7,1.3]); b.add(G.sph(.24,10,8),c,[s*.26,.3,-.3],[0,0,0],[.8,1,1.1]); } this.b.add(b.build({ ink:.02 }));
    const t = new Bag(); t.add(G.lock([[0,0,0],[0,.35,-.14],[0,.55,.04],[0,.42,.18]],.14,.05,.9),c); this.tail = t.build({ ink:.02 }); this.tail.position.set(0,.62,-.48); this.b.add(this.tail);
    const h = new Bag(); h.add(G.sph(.44,18,14),c,[0,0,0],[0,0,0],[1.05,.95,.95]); h.add(G.sph(.25,14,10),l,[0,-.13,.34],[0,0,0],[1,.78,1]); h.add(G.sph(.085,10,8),'#2a1a1e',[0,-.03,.58],[0,0,0],[1.2,.8,.8]); for (const s of [-1,1]) { h.add(new THREE.ConeGeometry(.17,.42,10),d,[s*.32,.42,-.02],[0,0,s*-.28],[1,1,.6]); h.add(G.sph(.075,10,8),'#1c1216',[s*.17,.06,.4]); h.add(G.sph(.025,8,6),'#ffffff',[s*.17-.02,.09,.465]); h.add(G.sph(.055,8,6),l,[s*.17,.21,.37]); }
    this.head = h.build({ ink:.02 }); this.head.position.set(0,1.18,.22); this.b.add(this.head); const m = solid(G.sph(.12,10,8),'#d9606a',.01); m.scale.set(1,.5,1); this.mouth = m; m.position.set(0,-.27,.45); this.head.add(m); this.t = 0; this.j = 0; this.happy = .3; this.bk = 0; }
  bark() { this.j = 1; this.bk = 1; }
  update(dt) { this.t += dt; this.j = damp(this.j,0,3,dt); this.bk = damp(this.bk,0,4,dt); const t = this.t; this.b.position.y = Math.abs(Math.sin(this.j*9))*this.j*.4; this.tail.rotation.z = Math.sin(t*(6+this.happy*12))*(.2+this.happy*.5); this.head.rotation.z = Math.sin(t*.9)*.14; this.head.rotation.x = -this.bk*.35; const o = .15+Math.abs(Math.sin(t*(this.bk>.1?16:5)))*(.35+this.bk); this.mouth.scale.set(1,o,1); }
}
