// Bộ đồ nghề hoạt hình 3D: vật liệu mảng màu, viền mực, gom khối
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export { THREE };

const ramp = new THREE.DataTexture(new Uint8Array([138,138,138,255, 206,206,206,255, 240,240,240,255, 255,255,255,255]), 4, 1);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
export const toon = (o = {}) => new THREE.MeshToonMaterial({ gradientMap: ramp, ...o });

const INK = '#2a1a1e';
export const inkMat = (w = .02, color = INK) => new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { w: { value: w }, c: { value: new THREE.Color(color) } },
  vertexShader: `attribute vec3 on; uniform float w; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); vec3 n=normalize(normalMatrix*on); p.xyz+=n*w*clamp(-p.z*.16,.45,1.7); gl_Position=projectionMatrix*p; }`,
  fragmentShader: `uniform vec3 c; void main(){ gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n }` });

// pháp tuyến mượt theo vị trí để viền không bị nứt ở góc
export function smoothOn(g) {
  const p = g.attributes.position, n = g.attributes.normal, m = new Map(), key = i => `${Math.round(p.getX(i)*2e3)},${Math.round(p.getY(i)*2e3)},${Math.round(p.getZ(i)*2e3)}`;
  for (let i = 0; i < p.count; i++) { const k = key(i); let v = m.get(k); if (!v) m.set(k, v = [0,0,0]); v[0]+=n.getX(i); v[1]+=n.getY(i); v[2]+=n.getZ(i); }
  const a = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const v = m.get(key(i)), L = Math.hypot(...v) || 1; a[i*3]=v[0]/L; a[i*3+1]=v[1]/L; a[i*3+2]=v[2]/L; }
  g.setAttribute('on', new THREE.BufferAttribute(a, 3)); return g;
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
export const mat = (p = [0,0,0], r = [0,0,0], s = 1) => _m.compose(_p.set(...p), _q.setFromEuler(_e.set(...r)), Array.isArray(s) ? _s.set(...s) : _s.setScalar(s));

// Bag: gom nhiều khối thành 1 lưới + 1 lưới viền
export class Bag {
  constructor() { this.g = []; }
  add(geo, color, p, r, s) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone(); g.deleteAttribute('uv'); g.deleteAttribute('uv1');
    g.applyMatrix4(mat(p, r, s)); if (!g.attributes.normal) g.computeVertexNormals();
    _c.set(color); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i*3]=_c.r; a[i*3+1]=_c.g; a[i*3+2]=_c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); smoothOn(g); this.g.push(g); return this;
  }
  build({ ink = .02, cast = true, receive = true, inkColor } = {}) {
    const o = new THREE.Group(); if (!this.g.length) return o;
    const g = mergeGeometries(this.g), m = new THREE.Mesh(g, toon({ vertexColors: true })); m.castShadow = cast; m.receiveShadow = receive; o.add(m); o.mesh = m;
    if (ink) o.add(new THREE.Mesh(g, inkMat(ink, inkColor)));
    return o;
  }
}
export const G = {
  box: (w,h,d) => new THREE.BoxGeometry(w,h,d),
  rbox(w,h,d,r=.05) { const s = new THREE.Shape(), a=w/2-r, b=h/2-r; s.moveTo(-a,-h/2); s.lineTo(a,-h/2); s.quadraticCurveTo(w/2,-h/2,w/2,-b); s.lineTo(w/2,b); s.quadraticCurveTo(w/2,h/2,a,h/2); s.lineTo(-a,h/2); s.quadraticCurveTo(-w/2,h/2,-w/2,b); s.lineTo(-w/2,-b); s.quadraticCurveTo(-w/2,-h/2,-a,-h/2);
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001,d-r*1.2), bevelEnabled: true, bevelSize: r*.5, bevelThickness: r*.6, bevelSegments: 2, curveSegments: 4 }); g.translate(0,0,-(d-r*1.2)/2); return g; },
  sph: (r,a=20,b=14) => new THREE.SphereGeometry(r,a,b),
  cyl: (a,b,h,n=16) => new THREE.CylinderGeometry(a,b,h,n),
  cap: (r,h,n=12) => new THREE.CapsuleGeometry(r,h,5,n),
  tor: (r,t,a=8,b=24,arc=Math.PI*2) => new THREE.TorusGeometry(r,t,a,b,arc),
  lathe: (pts,n=24) => new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),n),
  tube: (pts,r,n=20,k=6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),n,r,k),
  // lọn tóc: ống thon dần, dẹt
  lock(pts, r0, r1 = .02, flat = .6, n = 14, k = 8) {
    const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), fr = c.computeFrenetFrames(n), pos = [], idx = [];
    for (let i = 0; i <= n; i++) { const t = i/n, P = c.getPoint(t), R = (r0*(1-t)+r1*t)*(.55+.9*Math.sin(Math.PI*Math.min(1,t*.85+.15))*.75);
      const out = P.clone().setY(P.y*.4).normalize(), T = fr.tangents[i], S = new THREE.Vector3().crossVectors(T,out).normalize(), U = new THREE.Vector3().crossVectors(S,T).normalize();
      for (let j = 0; j < k; j++) { const a = j/k*Math.PI*2, x = Math.cos(a)*R, y = Math.sin(a)*R*flat; pos.push(P.x+S.x*x+U.x*y, P.y+S.y*x+U.y*y, P.z+S.z*x+U.z*y); } }
    const s = pos.length/3, A = c.getPoint(0), B = c.getPoint(1); pos.push(A.x,A.y,A.z,B.x,B.y,B.z);
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a=i*k+j, b=i*k+(j+1)%k, d=a+k, e=b+k; idx.push(a,b,d,b,e,d); }
    for (let j = 0; j < k; j++) { idx.push(s,(j+1)%k,j); idx.push(s+1,n*k+j,n*k+(j+1)%k); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals();
    // bảo đảm mặt hướng ra ngoài
    const nrm=g.attributes.normal, mid=c.getPoint(.5), i0=Math.floor(n/2)*k; const v=new THREE.Vector3(pos[i0*3]-mid.x,pos[i0*3+1]-mid.y,pos[i0*3+2]-mid.z);
    if (v.dot(new THREE.Vector3(nrm.getX(i0),nrm.getY(i0),nrm.getZ(i0)))<0) { for (let i=0;i<idx.length;i+=3){const t=idx[i];idx[i]=idx[i+1];idx[i+1]=t;} g.setIndex(idx); g.computeVertexNormals(); }
    return g;
  },
};
export const solid = (geo, color, ink = .02) => new Bag().add(geo, color).build({ ink });
export function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; }
export const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
