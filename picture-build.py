from pathlib import Path
import wave,zipfile,json,sys,base64
sys.path.insert(0,'.audio-tools')
import lameenc
for w in json.load(open('picture-data.json',encoding='utf8')):
 if len(sys.argv)>1 and w["id"]<int(sys.argv[1]): continue
 for field in ['en','example']:
  if '--examples' in sys.argv and field=='en':continue
  file=Path('audio')/f"pic-{w['id']}-{field}.wav"
  with wave.open(str(file)) as f:
   enc=lameenc.Encoder()
   enc.set_bit_rate(64)
   enc.set_in_sample_rate(f.getframerate())
   enc.set_channels(f.getnchannels())
   data=f.readframes(f.getnframes())
   assert len(data)>5000 and len(set(data))>50
   file.with_suffix('.mp3').write_bytes(enc.encode(data)+enc.flush())
