"""Optional loopback-only CareSim server for offline microphone input."""
import argparse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Lock
from faster_whisper import WhisperModel
import numpy as np

ROOT = Path(__file__).resolve().parent.parent / 'dist'
HOST = '127.0.0.1:5216'
lock = Lock()


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_POST(self):
        if (self.path != '/recognise' or self.headers.get('Host') != HOST or
                self.headers.get('Origin') != 'http://' + HOST or
                self.headers.get('Content-Type') != 'application/octet-stream'):
            self.send_error(403)
            return
        length = int(self.headers.get('Content-Length', '0'))
        if not 0 < length <= 16000*4*26 or length % 4:
            self.send_error(400)
            return
        data = np.frombuffer(self.rfile.read(length), dtype='<f4').copy()
        with lock:
            segments, _ = model.transcribe(data, language='hi' if self.headers.get('Language') == 'hi' else 'en',
                                           beam_size=3, condition_on_previous_text=False)
            text = ' '.join(s.text.strip() for s in segments).encode('utf8')
        self.send_response(200)
        self.send_header('Content-Type', 'text/plain; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(text)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('model', type=Path, help='Local faster-whisper model directory')
    args = parser.parse_args()
    model = WhisperModel(str(args.model.resolve()), device='cpu', compute_type='int8', cpu_threads=4, local_files_only=True)
    print('http://' + HOST + '/?voice=offline', flush=True)
    ThreadingHTTPServer(('127.0.0.1', 5216), Handler).serve_forever()
