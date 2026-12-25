# Tạo giọng máy tạm bằng Kokoro (Apache-2.0). Chạy: node tools/lines.mjs && python tools/tts.py <thư mục model>
import json,sys,os,subprocess,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
d=sys.argv[1]; part=int(sys.argv[2]); of=int(sys.argv[3]); k=Kokoro(f'{d}/kokoro-v1.0.onnx',f'{d}/voices-v1.0.bin')
for i,x in enumerate(json.load(open('/tmp/lines.json'))):
    o=f"audio/may/{x['id']}.mp3"
    if i%of!=part or os.path.exists(o): continue
    a,sr=k.create(x['say'],voice=x['voice'],speed=x['speed'],lang='en-gb' if x['voice'][0]=='b' else 'en-us')
    a=np.concatenate([a,np.zeros(int(sr*.08),dtype=a.dtype)]); w=f'/tmp/t{part}.wav'; sf.write(w,a,sr)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-af','loudnorm=I=-17:TP=-2','-ar','24000','-ac','1','-b:a','40k',o],check=True)
