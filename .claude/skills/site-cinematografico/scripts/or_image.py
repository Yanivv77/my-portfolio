#!/usr/bin/env python3
# Cinematographic Site · © 2026 Labrego IA · LBG-SC-2026-v1
'Generates an image on OpenRouter (POST /api/v1/images) and saves it to disk.\n\nExamples:\n  or_image.py --list\n  or_image.py --prompt "..." --aspect 16:9 --resolution 2K --output source/services.png\n'
import argparse
import base64
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from or_comum import custo, requisicao  # noqa: E402

PADRAO = "google/gemini-3-pro-image"


def listar():
    dados = requisicao("GET", "/images/models", com_chave=False)
    for m in dados.get("data", []):
        linha = f"{m.get('id')}"
        if m.get("pricing"):
            linha += f"  preço={m['pricing']}"
        print(linha)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--listar", action="store_true", help='list image models')
    ap.add_argument("--prompt")
    ap.add_argument("--modelo", default=PADRAO)
    ap.add_argument("--aspect", default="16:9")
    ap.add_argument("--resolucao", default="2K")
    ap.add_argument("--saida", default="imagem.png")
    a = ap.parse_args()

    if a.listar:
        return listar()
    if not a.prompt:
        ap.error('--prompt is mandatory')

    corpo = {"model": a.modelo, "prompt": a.prompt, "aspect_ratio": a.aspect, "resolution": a.resolucao}
    r = requisicao("POST", "/images", corpo, timeout=300)
    itens = r.get("data") or []
    if not itens or not itens[0].get("b64_json"):
        sys.exit(f"Resposta sem imagem: {str(r)[:500]}")

    saida = Path(a.saida)
    tipo = itens[0].get("media_type", "image/png")
    ext = {"image/jpeg": ".jpg", "image/webp": ".webp"}.get(tipo, ".png")
    if saida.suffix.lower() != ext:
        saida = saida.with_suffix(ext)
    saida.parent.mkdir(parents=True, exist_ok=True)
    saida.write_bytes(base64.b64decode(itens[0]["b64_json"]))
    print(f"OK: {saida} {custo(r.get('usage'))}")


if __name__ == "__main__":
    main()
