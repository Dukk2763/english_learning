"""Copy only public client files. Media is restored from dev in the Pages worktree."""
import json
import shutil
from pathlib import Path

site = Path('.test-tools/pages/english_learning')
if not (site / '.git').is_file():
    raise SystemExit('Prepare the gh-pages worktree first (see README.md).')
files = ['FSRS-LICENSE.txt','PDF-LICENSE.txt','pdf.min.mjs','pdf.worker.min.mjs','word-groups.json', 'exam.css', 'icon.svg', 'icon-192.png', 'icon-512.png', 'offline-list.json', 'CMU-LICENSE.txt']
files += [name + '.js' for name in (
    'data art library academic skills-bank bank ai original-papers reading-sources thpt exam learner basics picture-art picture-extra pictures app '
    'lexicon extra-forms spoken-vi practice-plus workshop patterns desk practice-data study fsrs practice-reviews upgrade plus features sw'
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

# Run the actual Pages bundle at its repository subpath before publication.
import http.server
import functools
import threading
import subprocess
import sys

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

for script in ('features.js','practice-reviews.js','upgrade.js','desk.js','study.js','practice-data.js','exam.js','plus.js','sw.js'):
    subprocess.run(['node','--check',script],check=True)
http.server.ThreadingHTTPServer.request_queue_size=128
handler=functools.partial(QuietHandler,directory=str(site.parent))
with http.server.ThreadingHTTPServer(('127.0.0.1',0),handler) as server:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/{site.name}/'
    try:
        for test in ('collections-test.py','independent-test.py','features-test.py','shuffle-ui-test.py','desk-test.py','layout-test.py','rotation-test.py','navigation-test.py','resume-test.py','exam-navigation-test.py','study-test.py','section-test.py','upgrade-test.py'):
            subprocess.run([sys.executable,'-X','utf8',test,url],check=True)
        subprocess.run([sys.executable,'-X','utf8','audio-test.py',url+'#/tai-lieu'],check=True)
    finally:
        server.shutdown()
