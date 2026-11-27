"""
Judge0 "de mentirinha" para DESENVOLVIMENTO e DEMONSTRAÇÃO.

Use só quando não tiver um Judge0 de verdade (docker ou RapidAPI).
Ele imita a rota POST /submissions do Judge0 e roda o código Python direto
na sua máquina, com limite de tempo. NÃO é isolado como o Judge0 (não cumpre
RNF01): nunca use em produção nem deixe aberto na internet.

Como usar:
    python3 scripts/judge0-local.py          # sobe em http://localhost:2358
e no .env:  JUDGE0_URL="http://localhost:2358"
"""

import base64
import json
import subprocess
import sys
import tempfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORTA = 2358


def b64(texto):
    return base64.b64encode(texto.encode("utf-8")).decode("ascii") if texto else None


def rodar(codigo, entrada, limite_segundos):
    with tempfile.NamedTemporaryFile("w", suffix=".py", delete=False, encoding="utf-8") as f:
        f.write(codigo)
        caminho = f.name
    try:
        p = subprocess.run(
            [sys.executable, "-I", caminho],
            input=entrada,
            capture_output=True,
            text=True,
            timeout=limite_segundos,
            cwd=tempfile.gettempdir(),
        )
    except subprocess.TimeoutExpired:
        return {"status": {"id": 5, "description": "Time Limit Exceeded"}, "stdout": None, "stderr": None}
    status = {"id": 3, "description": "Accepted"} if p.returncode == 0 else {"id": 11, "description": "Runtime Error (NZEC)"}
    return {"status": status, "stdout": b64(p.stdout), "stderr": b64(p.stderr)}


class Handler(BaseHTTPRequestHandler):
    def do_POST(self):
        if not self.path.startswith("/submissions"):
            self.send_error(404)
            return
        corpo = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or "{}")
        codigo = base64.b64decode(corpo.get("source_code") or "").decode("utf-8")
        entrada = base64.b64decode(corpo.get("stdin") or "").decode("utf-8")
        limite = float(corpo.get("wall_time_limit") or 5)
        resposta = json.dumps(rodar(codigo, entrada, limite)).encode()
        self.send_response(201)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(resposta)))
        self.end_headers()
        self.wfile.write(resposta)

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    print(f"Judge0 local (só para desenvolvimento) em http://localhost:{PORTA}")
    ThreadingHTTPServer(("127.0.0.1", PORTA), Handler).serve_forever()
