// Khuôn mặt vẽ mực 2D trên bề mặt đầu 3D: đổi nét mặt bằng cách trộn các con số
import { THREE, toon, lerp } from './kit.js';
// eo độ mở mắt, sq mí dưới, by/ba lông mày cao/nghiêng, mw miệng rộng, mc cong, mo mở, t răng, bl má hồng, te nước mắt, px/py nhìn, ps con ngươi, sw mồ hôi, asym lệch mày
const F = {
  neutral:{eo:1,sq:0,by:0,ba:0,mw:.5,mc:.15,mo:0,bl:.25},
  angry:{eo:.72,sq:.15,by:-.55,ba:.95,mw:.46,mc:-.65,mo:0,bl:.35,ps:.92,px:-.25},
  sad:{eo:.8,sq:.05,by:.2,ba:-.85,mw:.36,mc:-.5,mo:0,bl:.15,py:.25,te:.35,ps:1.08},
  doubt:{eo:.75,sq:.25,by:.1,ba:.15,mw:.32,mc:-.12,mo:0,bl:.2,px:.3,asym:.85},
  surprise:{eo:1.32,sq:0,by:.95,ba:-.1,mw:.3,mc:0,mo:.85,bl:.3,ps:.68},
  hold:{eo:.82,sq:.5,by:.3,ba:-.25,mw:.42,mc:.5,mo:0,bl:.9,px:.35,wob:1},
  smile:{eo:1,sq:.22,by:.3,ba:-.15,mw:.62,mc:.8,mo:.3,bl:.55,t:1},
  laugh:{eo:0,sq:0,by:.65,ba:-.2,mw:.78,mc:.9,mo:.95,bl:.85,t:1},
  touched:{eo:1.08,sq:.28,by:.4,ba:-.7,mw:.4,mc:.55,mo:.05,bl:.75,te:1,ps:1.25},
  sleepy:{eo:.38,sq:.1,by:.05,ba:-.35,mw:.3,mc:-.2,mo:.08,bl:.05,py:.2},
};
const KEYS = ['eo','sq','by','ba','mw','mc','mo','bl','te','px','py','ps','asym','wob','t'], D = { ps: 1 };
export class Face {
  constructor(headGeo, o) {
    this.o = o; const S = this.S = 512; this.c = document.createElement('canvas'); this.c.width = this.c.height = S; this.x = this.c.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.generateMipmaps = false; this.tex.minFilter = THREE.LinearFilter;
    const g = headGeo.toNonIndexed(), p = g.attributes.position, uv = [], keep = [], n = g.attributes.normal, nn = [];
    for (let i = 0; i < p.count; i += 3) { if ([0,1,2].every(j => p.getZ(i+j) > .12)) for (let j = 0; j < 3; j++) { const x = p.getX(i+j), y = p.getY(i+j), z = p.getZ(i+j); keep.push(x*1.004,y*1.004,z*1.006+.002); nn.push(n.getX(i+j),n.getY(i+j),n.getZ(i+j)); uv.push(x/2+.5, (y+.12)/2+.5); } }
    const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(keep,3)); f.setAttribute('normal', new THREE.Float32BufferAttribute(nn,3)); f.setAttribute('uv', new THREE.Float32BufferAttribute(uv,2));
    this.mesh = new THREE.Mesh(f, toon({ map: this.tex, transparent: true, depthWrite: false })); this.mesh.renderOrder = 2;
    this.cur = {}; KEYS.forEach(k => this.cur[k] = F.neutral[k] ?? D[k] ?? 0); this.set(o.face || 'neutral'); this.talk = 0; this.blink = 1; this.nb = 2; this.last = -1; this.t = 0;
  }
  set(n) { this.name = n; this.to = F[n] || F.neutral; }
  update(dt, talk = 0) {
    this.t += dt; this.nb -= dt; if (this.nb < 0) { this.nb = 1.8 + Math.random()*3; this.bt = 0; }
    if (this.bt !== undefined) { this.bt += dt; const q = this.bt/.16; this.blink = q >= 1 ? 1 : Math.abs(q*2-1); if (q >= 1) this.bt = undefined; }
    const k = 1 - Math.exp(-11*dt); KEYS.forEach(i => this.cur[i] = lerp(this.cur[i], this.to[i] ?? D[i] ?? 0, k)); this.talk = lerp(this.talk, talk, 1 - Math.exp(-28*dt));
    if (this.t - this.last > .032) { this.last = this.t; const c = this.cur, sig = KEYS.reduce((a,i,n) => a+Math.round(c[i]*90)*(n+7)*1.37,0)+Math.round(this.blink*20)*1e4+Math.round(this.talk*24)*1e6; if (sig !== this.sig || c.te > .7 || c.wob > .5) { this.sig = sig; this.draw(); } }
  }
  draw() {
    const { x, S, cur: c, o } = this, ink = '#2a1a1e'; x.clearRect(0,0,S,S); x.lineCap = x.lineJoin = 'round';
    const cx = S/2, ey = S*.485, ex = S*(o.eyeGap || .155), ew = S*.062*(o.eye || 1), eh = S*.092*(o.eye || 1);
    // má hồng
    for (const s of [-1,1]) { const g = x.createRadialGradient(cx+s*S*.235,S*.605,2,cx+s*S*.235,S*.605,S*.075); const a = .15+c.bl*.5; g.addColorStop(0,`rgba(238,96,84,${a})`); g.addColorStop(1,'rgba(238,96,84,0)'); x.fillStyle = g; x.fillRect(cx+s*S*.235-S*.08,S*.52,S*.16,S*.17); }
    if (o.freckles) { x.fillStyle = 'rgba(150,80,50,.55)'; for (const s of [-1,1]) for (const [a,b] of [[.19,.575],[.225,.592],[.255,.57],[.21,.612],[.245,.618]]) { x.beginPath(); x.arc(cx+s*S*a,S*b,S*.0062,0,7); x.fill(); } }
    if (o.bags) { x.strokeStyle = 'rgba(96,70,120,.55)'; x.lineWidth = S*.012; for (const s of [-1,1]) for (const d of [0,.022]) { x.beginPath(); x.ellipse(cx+s*ex,ey+eh*.82+S*d,ew*(1-d*8),S*.02,0,.35,Math.PI-.35); x.stroke(); } }
    if (o.wrinkle) { x.strokeStyle = 'rgba(120,64,50,.5)'; x.lineWidth = S*.007; for (const s of [-1,1]) { x.beginPath(); x.moveTo(cx+s*S*.165,S*.61); x.quadraticCurveTo(cx+s*S*.205,S*.65,cx+s*S*.2,S*.7); x.stroke(); for (const d of [0,.02]) { x.beginPath(); x.moveTo(cx+s*(ex+ew*1.35),ey+S*(d-.01)); x.lineTo(cx+s*(ex+ew*1.75),ey+S*(d*1.8-.02)); x.stroke(); } } }
    if (o.stubble) { x.fillStyle = 'rgba(120,80,50,.22)'; for (let i = 0; i < 90; i++) { const a = i*2.4, r = Math.sqrt(i/90); x.beginPath(); x.arc(cx+Math.cos(a)*r*S*.17,S*.735+Math.sin(a)*r*S*.075,S*.0042,0,7); x.fill(); } }
    // mắt
    const open = c.eo*this.blink;
    for (const s of [-1,1]) {
      const X = cx+s*ex, h = eh*Math.max(.001,open);
      if (open < .16 || (this.to.eo < .1 && c.eo < .72)) { x.strokeStyle = ink; x.lineWidth = S*.016; x.beginPath(); const happy = c.mc > .3; if (happy) { x.moveTo(X-ew,ey+S*.02); x.quadraticCurveTo(X,ey-S*.055,X+ew,ey+S*.02); } else { x.moveTo(X-ew,ey+S*.01); x.quadraticCurveTo(X,ey+S*.032,X+ew,ey+S*.01); } x.stroke(); }
      else { x.save(); x.beginPath(); x.ellipse(X,ey,ew,h,0,0,7); x.fillStyle = '#fffaf0'; x.fill(); x.clip();
        const ix = X+c.px*ew*.42, iy = ey+c.py*h*.35, r = ew*.8*(c.ps||1); x.fillStyle = o.iris; x.beginPath(); x.ellipse(ix,iy,r,r*1.16,0,0,7); x.fill(); x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.ellipse(ix,iy-r*.3,r,r*.95,0,0,7); x.fill(); x.fillStyle = '#1b1014'; x.beginPath(); x.ellipse(ix,iy,r*.5,r*.62,0,0,7); x.fill();
        x.fillStyle = '#fff'; x.beginPath(); x.arc(ix-r*.32,iy-r*.45,r*.3,0,7); x.fill(); x.beginPath(); x.arc(ix+r*.36,iy+r*.42,r*(.13+.1*c.te),0,7); x.fill();
        if (c.sq > .02) { x.fillStyle = o.skin; x.beginPath(); x.ellipse(X,ey+eh*(1.55-c.sq*.75),ew*1.7,eh*.72,0,0,7); x.fill(); }
        if (c.te > .1) { x.fillStyle = `rgba(150,214,255,${.75*c.te})`; x.beginPath(); x.ellipse(X,ey+h*.86,ew*.95,h*.3,0,0,7); x.fill(); }
        x.restore();
        x.strokeStyle = ink; x.lineWidth = S*.017; x.beginPath(); x.ellipse(X,ey,ew*1.03,h,0,Math.PI*1.06,Math.PI*1.94); x.stroke();
        x.lineWidth = S*.006; x.beginPath(); x.ellipse(X,ey+(c.sq>.05?-eh*c.sq*.1:0),ew,h*(1-c.sq*.25),0,Math.PI*.2,Math.PI*.8); x.stroke();
        if (o.lash) { x.lineWidth = S*.0115; for (const [a,d] of [[.02,.028],[.2,.03]]) { const q = s>0 ? Math.PI*(1.9-a) : Math.PI*(1.1+a); x.beginPath(); x.moveTo(X+Math.cos(q)*ew,ey+Math.sin(q)*h); x.lineTo(X+Math.cos(q)*ew+s*S*d,ey+Math.sin(q)*h-S*.013); x.stroke(); } } }
      // lông mày
      const as = s>0 ? c.asym*.95 : -c.asym*.25, bY = ey-eh*1.42-S*.048*(c.by+as), tl = S*.042*c.ba;
      x.strokeStyle = o.brow; x.lineWidth = S*(o.browW || .024); x.beginPath(); x.moveTo(X-s*ew*1.0,bY+tl); x.quadraticCurveTo(X+s*ew*.1,bY-S*.026,X+s*ew*1.15,bY-tl*.55+S*.008); x.stroke();
      if (c.te > .7) { x.fillStyle = 'rgba(130,205,250,.9)'; const dy = (this.t*.35+(s>0?.5:0))%1; x.beginPath(); x.ellipse(X+s*ew*.7,ey+eh+dy*S*.14,S*.0105,S*.016,0,0,7); x.fill(); }
    }
    if (c.ba > .6) { x.strokeStyle = 'rgba(42,26,30,.55)'; x.lineWidth = S*.007; for (const s of [-1,1]) { x.beginPath(); x.moveTo(cx+s*S*.014,S*.375); x.lineTo(cx+s*S*.02,S*.405); x.stroke(); } }
    // miệng
    const my = S*.7, w = S*.15*c.mw/.6*(o.mouth || 1), op = Math.max(c.mo*.8, this.talk*.75), cv = c.mc*S*.055, wob = c.wob*Math.sin(this.t*17)*S*.004;
    x.strokeStyle = ink; x.lineWidth = S*.0135;
    if (op > .07) { const H = S*(.115*op+(c.mc>.3?.03:0)), W = w*(1-this.talk*.18*(c.mc<.3?1:.4)); const M = new Path2D(); M.moveTo(cx-W,my-cv*.55); M.quadraticCurveTo(cx,my+cv*.5-(c.mc<.2?H*.55:0),cx+W,my-cv*.55); M.bezierCurveTo(cx+W*.85,my+H*1.15,cx-W*.85,my+H*1.15,cx-W,my-cv*.55); M.closePath(); x.fillStyle = '#6d1f2a'; x.fill(M); x.save(); x.clip(M); x.fillStyle = '#ef7a78'; x.beginPath(); x.ellipse(cx,my+H*1.02,W*.62,H*.45,0,0,7); x.fill(); if (c.t > .3 || op > .3) { x.fillStyle = '#fffaf0'; x.fillRect(cx-W,my-S*.06,W*2,S*.06+Math.min(S*.018,H*.16)); } x.restore(); x.stroke(M); }
    else { x.beginPath(); x.moveTo(cx-w,my-cv+wob); x.quadraticCurveTo(cx+wob*2,my+cv,cx+w,my-cv-wob); x.stroke(); if (c.mc > .4) for (const s of [-1,1]) { x.lineWidth = S*.009; x.beginPath(); x.moveTo(cx+s*(w-S*.006),my-cv-S*.012); x.lineTo(cx+s*(w+S*.012),my-cv+S*.007); x.stroke(); } }
    if (o.lips) { x.strokeStyle = 'rgba(196,72,72,.5)'; x.lineWidth = S*.01; x.beginPath(); x.moveTo(cx-w*.35,my+cv+S*(.02+.1*op)); x.quadraticCurveTo(cx,my+cv+S*(.028+.1*op),cx+w*.35,my+cv+S*(.02+.1*op)); x.stroke(); }
    this.tex.needsUpdate = true;
  }
}
