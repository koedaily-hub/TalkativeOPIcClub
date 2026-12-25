// Gộp mọi tệp giọng thành một khối. Tệp trong audio/koe được ưu tiên hơn audio/may.
import fs from 'node:fs'; const m = new Map(); for (const d of ['audio/may','audio/koe']) for (const f of fs.readdirSync(d)) if (f.endsWith('.mp3')) m.set(f.slice(0,-4), [d, f]);
let at = 0; const idx = {}, bufs = []; for (const [k,[d,f]] of m) { const b = fs.readFileSync(`${d}/${f}`); idx[k] = [at, b.length, d.endsWith('koe') ? 1 : 0]; at += b.length; bufs.push(b); }
fs.writeFileSync('src/data/voices.bin', Buffer.concat(bufs)); fs.writeFileSync('src/data/voices.json', JSON.stringify(idx)); console.log(m.size,'giọng', (at/1e6).toFixed(1)+'MB', Object.values(idx).filter(x=>x[2]).length+' giọng Koe');
