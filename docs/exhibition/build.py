#!/usr/bin/env python3
"""Inline the QR codes into poster.html -> poster.built.html (run before rendering the PDF)."""
import re
html = open('poster.html').read()
for div_id, svg_file in [('qrGit', 'qr-github.svg'), ('qrLive', 'qr-live.svg')]:
    svg = open(svg_file).read()
    svg = svg[svg.index('<svg'):]
    svg = re.sub(r'\s(width|height)="[^"]*"', '', svg, count=2)
    html = html.replace(f'<div class="qr" id="{div_id}"></div>', f'<div class="qr">{svg}</div>')
open('poster.built.html', 'w').write(html)
print('poster.built.html written')
