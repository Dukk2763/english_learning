from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import json
files=['README.md','CMU-LICENSE.txt','picture-extra.js','pictures.js','picture-art.js','basics.js','Setup-AI.cmd','setup-ai.ps1','.gitignore','ai.js','grading.cjs','server.cjs','learner.js','index.html','app.js','academic.js','skills-bank.js','art.js','data.js','library.js','bank.js','exam.js','exam.css','test.cjs','jobs.json']
files += ['audio/'+f+'.mp3' for f in json.loads(Path('jobs.json').read_text('utf8'))]
files += ['photos/'+str(i)+'.jpg' for i in range(12)]
files += sorted(p.as_posix() for p in Path('audio').glob('p-*-*.mp3'))
files += ['audio/basic-'+str(i)+'.mp3' for i in range(219)]
files += sorted(p.as_posix() for p in Path('audio').glob('say-*.mp3'))
files += [f'audio/pic-{i}-{field}.mp3' for i in range(3000) for field in ('en','example')]
files += [f'photos/{10000+i}.jpg' for i in range(3000)]
files.append('photo-sources.json')
files+=['extra-forms.js']+sorted(p.as_posix() for p in Path('audio').glob('*set-*.mp3'))
files += sorted(p.as_posix() for p in Path('dictionary').glob('*'))
Path('offline-list.json').write_text(json.dumps(['/'+f for f in files if f.endswith(('.jpg','.mp3')) or f.startswith('dictionary/')]),'utf8')
files+=['offline-list.json','icon.svg','icon-192.png','icon-512.png','app.webmanifest','sw.js','accounts.cjs','community.cjs','workshop.js','patterns.js','daily.json','plus.js','practice-plus.js','lexicon.js']
assert len(files)==9904
assert all(Path(x).is_file() for x in files)
with ZipFile('Lingo.zip','w',ZIP_DEFLATED) as z:
 for f in files:z.write(f)
with ZipFile('Lingo.zip') as z:
 assert not z.testzip() and set(z.namelist())==set(files)
 print(len(files), 'files checked',Path('Lingo.zip').stat().st_size)
