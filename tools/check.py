"""公開してよいかを確かめる。1つでも落ちたら、終わりの値が1になる。
使い方: python tools/check.py
1. 遊ぶ人に届くファイルを変えたのに、version.js の番号を上げ忘れていないか
2. test.html を画面なしのブラウザで開いて、全部のテストに通るか
"""
import html
import re
import shutil
import subprocess
import sys
import tempfile
import threading
from functools import partial
from pathlib import Path

from serve import Handler, Server

ROOT = Path(__file__).resolve().parent.parent
BROWSERS = [r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', 'google-chrome', 'chromium', 'microsoft-edge',
            '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']


def git(*args):
    return subprocess.run(['git', *args], cwd=ROOT, capture_output=True, text=True, encoding='utf-8', check=True).stdout.strip()


def forgotten():
    """最後に番号を変えた後で、変わったファイル。番号がいま変わっているなら、上げ忘れではない"""
    if git('rev-parse', '--is-shallow-repository') == 'true':
        raise RuntimeError('git の履歴が全部そろっていないので、番号を確かめられません')
    last = git('log', '-1', '--format=%H', '-G', 'HASU_VERSION', '--', 'version.js')
    number = lambda text: re.search(r"HASU_VERSION = '([^']+)'", text).group(1)
    if number(git('show', f'{last}:version.js')) != number((ROOT / 'version.js').read_text(encoding='utf-8')):
        return []
    listed = re.search(r'const FILES = \[(.*?)\];', (ROOT / 'sw.js').read_text(encoding='utf-8'), re.S).group(1)
    files = re.findall(r"'\./([^']+)'", listed)
    return git('diff', '--name-only', last, '--', *files).splitlines()


def tests():
    """test.html の結果を [(合格か, 文)] で返す"""
    browser = next((b for b in BROWSERS if shutil.which(b)), None)
    if not browser:
        raise RuntimeError('Edge か Chrome が見つかりません')
    server = Server(('127.0.0.1', 0), partial(Handler, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
        page = subprocess.run([browser, '--headless=new', '--disable-gpu', '--no-first-run', f'--user-data-dir={profile}', '--virtual-time-budget=30000',
                               '--dump-dom', f'http://127.0.0.1:{server.server_port}/test.html'], capture_output=True, timeout=90).stdout.decode('utf-8')
    server.shutdown()
    if not re.search(r'id="summary" class="(ok|ng)"', page):
        raise RuntimeError('テストが最後まで走りませんでした')
    return [(kind == 'ok', html.unescape(text)) for kind, text in re.findall(r'<li class="(ok|ng)">(.*?)</li>', page, re.S)]


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    bad = [f'{f} を変えたのに、version.js の番号が上がっていません' for f in forgotten()]
    results = tests()
    bad += [text for ok, text in results if not ok]
    print(*bad, sep='\n', end='\n' if bad else '')
    print(f'公開できません ({len(bad)}件)' if bad else f'公開できます (テスト{len(results)}件に合格)')
    sys.exit(1 if bad or not results else 0)
