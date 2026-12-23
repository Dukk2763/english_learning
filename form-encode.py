import wave,sys,json
from pathlib import Path
sys.path.insert(0,'.audio-tools')
import lameenc
for name,script in json.loads(Path('.test-tools/voice-sets.json').read_text('utf8')).items():
 enc=lameenc.Encoder()
 enc.set_bit_rate(56)
 buf=bytearray()
 for i in range(len(script.split('|'))):
  with wave.open(f'.test-tools/{name}-{i}.wav') as f:
   if i==0:
    enc.set_in_sample_rate(f.getframerate())
    enc.set_channels(f.getnchannels())
   assert f.getnframes()>1000
   buf+=enc.encode(f.readframes(f.getnframes())+bytes(f.getframerate()))
 buf+=enc.flush()
 Path('audio',name+'.mp3').write_bytes(buf)
