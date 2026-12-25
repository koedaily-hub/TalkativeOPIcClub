// Sân khấu: máy quay, ánh sáng, đổi cảnh, tự chỉnh độ nét theo sức máy
import { THREE, damp, lerp, clamp } from './kit.js';
import { Person, Dog } from './people.js'; import { Weather } from './weather.js'; import { buildSet } from './sets.js';
const V = (x,y,z) => new THREE.Vector3(x,y,z);
export class Stage {
  constructor(canvas) {
    const R = this.R = new THREE.WebGLRenderer({ canvas, antialias:true, powerPreference:'high-performance' }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NoToneMapping;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(30,1,.1,120); this.sun = new THREE.DirectionalLight('#fff',2.5); this.sun.castShadow = true; this.sun.shadow.mapSize.set(1024,1024); Object.assign(this.sun.shadow.camera,{ left:-6,right:6,top:9,bottom:-4,near:1,far:40 }); this.sun.shadow.bias = -.0012; this.sun.shadow.normalBias = .035; this.sun.shadow.radius = 3; this.hemi = new THREE.HemisphereLight('#fff','#a86',1.5); this.scene.add(this.sun,this.sun.target,this.hemi);
    this.people = {}; this.w = {}; this.dog = new Dog(); this.scene.add(this.dog.root); this.t = 0; this.slow = 1; this.slowTo = 1; this.level = 2; this.fps = 60; this.acc = 0; this.frames = 0; this.pos = V(0,4,16); this.at = V(0,4,0); this.shot = { p:V(0,4,16), a:V(0,4,0), k:2.5 }; this.talk = {}; this.orbit = null; this.offY = .2; this.offTo = .2; this.reduce = false; this.resize(); addEventListener('resize',() => this.resize());
  }
  person(id) { if (!this.people[id]) { const p = new Person(id); this.people[id] = p; this.scene.add(p.root); const w = new Weather(); w.root.position.y = 6.35 + (id==='teo'?.35:id==='mit'?.12:0); p.root.add(w.root); this.w[id] = w; } return this.people[id]; }
  load(setId, cast) {
    if (this.set?.id !== setId) { if (this.set) { this.scene.remove(this.set.root); this.set.root.traverse(o => { o.geometry?.dispose(); }); } this.set = buildSet(setId); this.scene.add(this.set.root); const c = this.set.conf; this.scene.background = this.set.bg; this.scene.fog = new THREE.Fog(...c.fog); this.sun.color.set(c.sun[0]); this.sunI = c.sun[1]; this.sun.position.set(...c.sun[2]); this.hemi.color.set(c.hemi[0]); this.hemi.groundColor.set(c.hemi[1]); this.hemiI = c.hemi[2]; this.dog.root.position.set(...this.set.dogAt); this.dog.root.rotation.y = this.set.dogAt[0]>0?-.45:.45; this.night = setId==='well'; }
    for (const id in this.people) this.people[id].root.visible = false;
    for (const id in cast) { const p = this.person(id); p.root.visible = true; p.root.position.set(...cast[id].at); p.root.rotation.y = cast[id].ry||0; p.root.scale.setScalar(cast[id].s||1); this.w[id].root.visible = cast[id].cloud !== undefined; if (cast[id].cloud !== undefined) this.w[id].snap(cast[id].cloud); this.w[id].rayK = this.night ? .45 : 1; }
    this.R.compile(this.scene,this.cam);
  }
  // góc quay tính theo khung nhìn: người đứng gọn ở nửa trên
  frame(id, kind = 'mid') { const q = this.people[id].root.position, g = this.W/this.H > 1.2 && this.people.teo && this.people.na && kind === 'mid', p = g ? { x:q.x*.35+.75, y:q.y, z:q.z+4 } : q, s = this.people[id].root.scale.x, tall = id==='teo'?.18:0; const land = this.W/this.H; const base = land > .62 ? .86 : clamp(.47/land,1,1.32); const K = { mid:[0,4.35,16.4*base], talk:[.7,4.5,14.6*base], near:[-.45,4.55,11.2*base], face:[.25,4.5,10.4*base], wide:[-1.5,5.4,21*base], low:[1.7,3.5,14.2*base] }[kind]; const aY = { mid:4.62, talk:4.55, near:4.5, face:4.42, wide:4.6, low:4.75 }[kind]+tall; return { p:V(p.x+K[0],p.y+K[1]*s+tall,p.z+K[2]*(s<1?s:1)), a:V(p.x,p.y+aY*s,p.z) }; }
  go(shot, k = 2.4, cut) { this.shot = { ...shot, k }; if (cut) { this.pos.copy(shot.p); this.at.copy(shot.a); } }
  resize() { const w = this.R.domElement.clientWidth||innerWidth, h = this.R.domElement.clientHeight||innerHeight; this.W = w; this.H = h; const pr = Math.min(devicePixelRatio||1,[1,1.5,2][this.level ?? 2]); this.R.setPixelRatio(pr); this.R.setSize(w,h,false); this.cam.aspect = w/h; this.cam.updateProjectionMatrix(); }
  quality(l) { if (l === this.level) return; this.level = l; this.R.shadowMap.enabled = l > 0; this.sun.castShadow = l > 0; for (const k in this.w) this.w[k].quality = [.4,.7,1][l]; this.scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); this.resize(); }
  tick(raw) {
    this.acc += raw; this.frames++; if (this.acc > 1.5) { this.fps = this.frames/this.acc; this.acc = this.frames = 0; this.minFps = Math.min(this.minFps ?? 999,this.fps); if (!this.lock && this.t > 4) { if (this.fps < 27 && this.level > 0) this.bad = (this.bad||0)+1; else this.bad = 0; if (this.bad >= 2) { this.quality(this.level-1); this.bad = 0; } } }
    let dt = Math.min(raw,.07); this.slow = damp(this.slow,this.slowTo,6,dt); if (this.frozen) dt = 0; else dt *= this.slow; this.t += dt; const t = this.t;
    let storm = 0, sunny = 1; for (const id in this.people) { const p = this.people[id]; if (!p.root.visible) continue; if (dt) p.update(dt,this.talk[id]||0); if (this.w[id].root.visible) { if (dt) storm = Math.max(storm,this.w[id].update(dt,this.reduce)); sunny = Math.min(sunny,this.w[id].w); } }
    if (dt) { this.dog.happy = sunny; this.dog.update(dt); this.set?.anim.forEach(f => f(t)); const day = lerp(.66,1.06,clamp(sunny*1.15)); this.sun.intensity = damp(this.sun.intensity,(this.sunI||2)*day,3,dt); this.hemi.intensity = damp(this.hemi.intensity,(this.hemiI||1.5)*lerp(.86,1.05,sunny),3,dt); }
    const k = 1-Math.exp(-this.shot.k*Math.min(raw,.12)*(this.slowTo<1?.8:1)); this.pos.lerp(this.shot.p,k); this.at.lerp(this.shot.a,k); const c = this.cam;
    if (this.orbit) { const o = this.orbit, d = this.pos.distanceTo(this.at)*o.z; c.position.set(this.at.x+Math.sin(o.a)*Math.cos(o.b)*d,this.at.y+Math.sin(o.b)*d,this.at.z+Math.cos(o.a)*Math.cos(o.b)*d); } else { const m = this.reduce?0:1; c.position.set(this.pos.x+Math.sin(t*.37)*.16*m,this.pos.y+Math.sin(t*.51)*.07*m,this.pos.z); }
    if (!this.orbit) { // giữ mặt nhân vật luôn nằm trên khung thoại
      const F = this.free ?? this.H*.6, D = this.pos.distanceTo(this.at), ppu = this.H/(2*D*Math.tan(Math.PI/12)), near = D < 13 && D > 0, need = near ? 2.7 : 3.55, z = clamp(need*ppu/Math.max(120,F-56),1,1.75); this.zoom = damp(this.zoom||1,z,5,Math.min(raw,.12)); c.position.sub(this.at).multiplyScalar(this.zoom).add(this.at);
      const q = ppu/this.zoom, fit = (this.H/2+(this.at.y-3.2)*q-F+12)/this.H; this.offTo = clamp(fit,.015,.36); }
    c.lookAt(this.at); this.offY = damp(this.offY,this.orbit ? .05 : this.offTo,5,Math.min(raw,.12)); this.offX = damp(this.offX||0,this.orbit?0:this.offXTo||0,5,Math.min(raw,.12)); c.setViewOffset(this.W,this.H,this.offX,this.H*this.offY,this.W,this.H); this.R.render(this.scene,c);
  }
}
