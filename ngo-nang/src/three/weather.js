// Mây mưa trên đầu người đang buồn. w: 0 = mưa to, 1 = nắng đẹp
import { THREE, Bag, G, toon, inkMat, rng, damp, clamp, lerp } from './kit.js';
export class Weather {
  constructor() {
    this.root = new THREE.Group(); const r = rng(5), b = new Bag(); const P = [[0,0,0,.62],[-.62,-.06,.08,.48],[.62,-.04,.05,.5],[-1.08,-.16,0,.32],[1.1,-.15,0,.33],[-.3,.34,-.05,.46],[.34,.36,-.02,.42],[.05,-.1,.34,.44],[-.42,-.1,.34,.34],[.46,-.12,.32,.33]];
    P.forEach(p => b.add(G.sph(p[3],18,13),'#ffffff',[p[0],p[1],p[2]],[0,0,0],[1.08,.9,1])); this.cloud = b.build({ ink:.03, cast:false, receive:false }); this.cm = this.cloud.mesh.material; this.root.add(this.cloud);
    const N = this.N = 170, g = new THREE.CylinderGeometry(.013,.024,.36,5), m = new THREE.MeshBasicMaterial({ color:'#cfeaff', transparent:true, opacity:.85, depthWrite:false }); this.rain = new THREE.InstancedMesh(g,m,N); this.rain.frustumCulled = false; this.root.add(this.rain);
    this.d = Array.from({ length:N },() => { const a = r()*6.28, q = .35+Math.sqrt(r())*1.05; return { x:Math.cos(a)*q*1.05, z:Math.sin(a)*q*.75, y:-r()*5, v:6.5+r()*2.5, o:r() }; });
    // tia nắng
    this.rays = new THREE.Group(); const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'), im = x.createImageData(64,256); for (let j=0;j<256;j++) for (let i=0;i<64;i++) { const u=1-Math.abs(i/31.5-1), v=j/255, k=(j*64+i)*4; im.data[k]=255; im.data[k+1]=232; im.data[k+2]=160; im.data[k+3]=255*Math.pow(u,1.4)*Math.pow(1-v,1.2)*Math.min(1,v*8); } x.putImageData(im,0,0); const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace;
    for (let i=0;i<6;i++) { const q = new THREE.Mesh(new THREE.PlaneGeometry(.8+i%3*.4,9), new THREE.MeshBasicMaterial({ map:T, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false, opacity:0 })); q.position.set(-1.9+i*.8,-1.2,-1.4-i*.12); q.rotation.z = -.34; this.rays.add(q); } this.root.add(this.rays);
    this.w = 0; this.to = 0; this.t = 0; this.quality = 1; this._m = new THREE.Matrix4(); this.dark = new THREE.Color('#515a78'); this.mid = new THREE.Color('#a9b3c9'); this.lite = new THREE.Color('#ffffff');
  }
  set(w) { this.to = w; } snap(w) { this.to = this.w = w; }
  update(dt, reduce) {
    this.t += dt; this.w = damp(this.w,this.to,1.8,dt); const w = this.w, t = this.t, storm = clamp(1-w/.62); if (w < .5) this.cm.color.lerpColors(this.dark,this.mid,w*2); else this.cm.color.lerpColors(this.mid,this.lite,(w-.5)*2);
    const s = w > .8 ? lerp(.62,.0001,clamp((w-.8)/.17)) : lerp(1,.62,w/.8); this.cloud.visible = s > .02; this.cloud.scale.setScalar(s*(1+Math.sin(t*1.7)*.015)); this.cloud.position.set(Math.sin(t*.7)*.07+clamp((w-.75)/.25)*1.6, Math.sin(t*1.3)*.05+clamp((w-.75)/.25)*.5, 0);
    const n = Math.floor(this.N*storm*(reduce?.35:1)*this.quality); this.rain.count = n; for (let i=0;i<n;i++) { const d = this.d[i]; d.y -= d.v*dt; if (d.y < -5.2) d.y = -.25; this._m.makeTranslation(d.x*s,d.y,d.z); this.rain.setMatrixAt(i,this._m); } this.rain.instanceMatrix.needsUpdate = true;
    const sun = clamp((w-.45)/.5); this.rays.visible = sun > .01; this.rays.children.forEach((q,i) => q.material.opacity = sun*(.34+.14*Math.sin(t*.8+i*1.7))*(this.rayK??1)); return storm;
  }
}
