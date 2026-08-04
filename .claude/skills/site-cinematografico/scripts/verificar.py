#!/usr/bin/env python3
# Cinematographic Site · © 2026 Labrego IA · LBG-SC-2026-v1
'Check the site before delivery. Exits with code 1 if there is an error.\n\nUsage: verificar.py <site-folder>\n'
import json
import re
import sys
from pathlib import Path

site = Path(sys.argv[1] if len(sys.argv) > 1 else ".")
erros, avisos = [], []

html_p, cfg_p = site / "index.html", site / "config.js"
if not html_p.exists() or not cfg_p.exists():
    sys.exit(f"ERRO: index.html ou config.js ausente em {site}")
html, cfg = html_p.read_text(), cfg_p.read_text()
html = re.sub(r"<!--.*?-->", "", html, flags=re.S)  # ignore comments (logo examples etc.)

# 1. Forgotten placeholders
for arq, t in (("index.html", html), ("config.js", cfg), ("estilo.css", (site / "estilo.css").read_text())):
    sobras = sorted(set(re.findall(r"\{\{[A-Z0-9_]+\}\}", t)))
    if sobras:
        erros.append(f"{arq}: placeholders sem preencher: {', '.join(sobras)}")

# 2. WhatsApp and email
num = re.search(r'numero:\s*"([^"]*)"', cfg)
num = re.sub(r"\D", "", num.group(1)) if num else ""
if not (12 <= len(num) <= 13):
    erros.append(f"config.js: WhatsApp '{num}' precisa ter DDI + DDD + número (ex.: 5511999998888)")
email = re.search(r'email:\s*"([^"]*)"', cfg)
if not email or not re.match(r"^[^\s@]+@[^\s@]+\.[^\s@]+$", email.group(1)):
    erros.append('config.js: invalid destination e-mail for the form')

# 3. Frames
total = re.search(r"total:\s*(\d+)", cfg)
total = int(total.group(1)) if total else 0
for tipo in ("desktop", "mobile"):
    pasta = site / "assets" / "frames" / tipo
    n = len(list(pasta.glob("f_*.*"))) if pasta.exists() else 0
    if n == 0:
        erros.append(f"frames/{tipo}: nenhum frame encontrado")
    elif n != total:
        erros.append(f"frames/{tipo}: {n} arquivos, mas config.js diz total={total}")
manifesto = site / "assets" / "frames" / "frames.json"
if manifesto.exists() and json.loads(manifesto.read_text()).get("total") != total:
    avisos.append("frames.json e config.js discordam do total")

# 4. Images: exist, use the 'arte' class (blended) and there is no raw <img> of content
for m in re.finditer(r"<img\b[^>]*>", html):
    tag = m.group(0)
    src = re.search(r'src="([^"]+)"', tag)
    if not src:
        continue
    caminho = src.group(1)
    if not caminho.startswith("http") and not (site / caminho).exists():
        erros.append(f"imagem ausente: {caminho}")
    if "assets/img/" in caminho and 'class="arte' not in tag:
        erros.append(f"{caminho}: imagem de seção sem classe 'arte' (vai aparecer quadrada)")

# 4b. Other cited local files (preload, og:image, logo, css)
for caminho in re.findall(r'(?:href|content)="(assets/[^"]+)"', html):
    if not (site / caminho).exists():
        erros.append(f"arquivo citado e ausente: {caminho}")

# 5. One h1 title, sections with h2
if len(re.findall(r"<h1\b", html)) != 1:
    erros.append('the page needs exactly one <h1>')

# 6. Weight
peso = sum(f.stat().st_size for f in site.rglob("*") if f.is_file()) / 1e6
mob = sum(f.stat().st_size for f in (site / "assets/frames/mobile").glob("*")) / 1e6 if (site / "assets/frames/mobile").exists() else 0
if mob > 12:
    avisos.append(f"frames do celular somam {mob:.1f} MB (ideal < 12 MB): reduza a quantidade ou a qualidade")

for a in avisos:
    print(f"AVISO: {a}")
for e in erros:
    print(f"ERRO:  {e}")
print(f"\nPeso total: {peso:.1f} MB · frames mobile: {mob:.1f} MB")
if erros:
    sys.exit(1)
print("Tudo certo para entregar.")
