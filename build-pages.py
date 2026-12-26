"""Copy only public client files. Media is restored from dev in the Pages worktree."""
import json
import shutil
from pathlib import Path

site = Path('.test-tools/pages/english_learning')
if not (site / '.git').is_file():
    raise SystemExit('Prepare the gh-pages worktree first (see README.md).')
files = ['word-groups.json', 'exam.css', 'icon.svg', 'icon-192.png', 'icon-512.png', 'offline-list.json', 'CMU-LICENSE.txt']
files += [name + '.js' for name in (
    'data art library academic skills-bank bank ai original-papers reading-sources thpt exam learner basics picture-art picture-extra pictures app '
    'lexicon extra-forms practice-plus workshop patterns desk plus sw'
).split()]
shutil.copytree('dictionary', site/'dictionary', dirs_exist_ok=True)
for file in files:
    shutil.copyfile(file, site / file)
for url in json.loads(Path('offline-list.json').read_text('utf8')):
    if not (site / url.lstrip('/')).is_file():
        raise FileNotFoundError(url)
home = Path('index.html').read_text('utf8').replace('<html lang="vi">','<html lang="vi" data-static>')
(site / 'index.html').write_text(home, 'utf8')
(site / '.nojekyll').touch()
manifest = json.loads(Path('app.webmanifest').read_text('utf8'))
manifest.update(start_url='./#/hoc',scope='./',id='./')
for icon in manifest['icons']:
    icon['src'] = './' + icon['src'].lstrip('/')
(site / 'app.webmanifest').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),'utf8')
