import wave,sys,json
from pathlib import Path
sys.path.insert(0,'.audio-tools')
import lameenc
for name,parts in json.loads(Path('jobs.json').read_text('utf8')).items():
 out=Path('audio')/(name+'.mp3')
 if out.exists():continue
 enc=lameenc.Encoder()
 enc.set_bit_rate(64)
 buf=bytearray()
 for i in range(len(parts)):
  with wave.open(f'audio/{name}-{i}.wav') as f:
   if i==0:
    enc.set_in_sample_rate(f.getframerate())
    enc.set_channels(f.getnchannels())
   buf+=enc.encode(f.readframes(f.getnframes())+bytes(f.getframerate()//2*2))
 buf+=enc.flush()
 out.write_bytes(buf)
