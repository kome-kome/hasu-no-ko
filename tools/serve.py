"""確認用のサーバー。このPCの中 (127.0.0.1) からしか開けない。
使い方: python tools/serve.py 8765
標準の http.server は、同時に受け付ける数が5つで、たくさんの <script> を読むときに取りこぼすことがある。
"""
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class Server(ThreadingHTTPServer):
    request_queue_size = 128
    daemon_threads = True


class Handler(SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'  # つなぎっぱなしにして、つなぎ直しを減らす

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')  # 直したファイルが、すぐ反映されるように
        super().end_headers()

    def log_message(self, *args):
        pass


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    root = Path(__file__).resolve().parent.parent
    Server(('127.0.0.1', port), partial(Handler, directory=str(root))).serve_forever()
