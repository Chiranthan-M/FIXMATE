"""Generate labelled 2D concept hero art for the brand-expansion records.

These are original vector illustrations, not product photographs. The render is
stored as an SVG so it stays sharp on the catalogue cards and is small enough to
ship with the static frontend. The seed command records the file as a concept
image and the API never labels it as verified photography.
"""

from __future__ import annotations

import re
import shutil
import sys
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'backend'))

from api.brand_expansion_data import (  # noqa: E402
    BRAND_EXPANSION, LEGACY_CONCEPT_DEVICES, REMOVED_DEVICE_IDS,
)
from api.major_brand_models import MAJOR_BRAND_MODELS  # noqa: E402

OUTPUT_ROOT = ROOT / 'frontend' / 'public' / 'devices'


def _hex_to_rgb(value: str) -> tuple[int, int, int]:
    value = value.lstrip('#')
    if len(value) == 3:
        value = ''.join(ch * 2 for ch in value)
    return tuple(int(value[i:i + 2], 16) for i in (0, 2, 4))


def _mix(hex_color: str, target: str, amount: float) -> str:
    a = _hex_to_rgb(hex_color)
    b = _hex_to_rgb(target)
    mixed = tuple(round(x + (y - x) * amount) for x, y in zip(a, b))
    return '#%02x%02x%02x' % mixed


def _safe_text(value: str) -> str:
    return escape(value)


def _fit(text: str, limit: int = 22) -> str:
    """Keep the concept label readable without inventing an ellipsis glyph."""
    text = re.sub(r'\s+', ' ', text).strip()
    return text if len(text) <= limit else text[:limit - 1].rstrip() + '.'


def _defs(accent: str) -> str:
    light = _mix(accent, '#ffffff', 0.28)
    deep = _mix(accent, '#000000', 0.58)
    dark = _mix(accent, '#000000', 0.82)
    return f"""
  <defs>
    <radialGradient id="bg" cx="22%" cy="12%" r="105%">
      <stop offset="0%" stop-color="{dark}" stop-opacity="0.95"/>
      <stop offset="52%" stop-color="#11161e"/>
      <stop offset="100%" stop-color="#07090d"/>
    </radialGradient>
    <linearGradient id="body" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#4a505a"/>
      <stop offset="38%" stop-color="#222831"/>
      <stop offset="100%" stop-color="#0b0e13"/>
    </linearGradient>
    <linearGradient id="back" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="{light}"/>
      <stop offset="32%" stop-color="{accent}"/>
      <stop offset="100%" stop-color="{deep}"/>
    </linearGradient>
    <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="{light}"/>
      <stop offset="42%" stop-color="{accent}"/>
      <stop offset="100%" stop-color="{dark}"/>
    </linearGradient>
    <linearGradient id="glare" x1="0" y1="0" x2="0.9" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.42"/>
      <stop offset="36%" stop-color="#ffffff" stop-opacity="0.04"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="metal" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#0b0d11"/>
      <stop offset="45%" stop-color="#6b727d"/>
      <stop offset="100%" stop-color="#11151b"/>
    </linearGradient>
    <filter id="shadow" x="-45%" y="-35%" width="190%" height="190%">
      <feDropShadow dx="0" dy="28" stdDeviation="26" flood-color="#000000" flood-opacity="0.62"/>
    </filter>
    <filter id="soft" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="28"/>
    </filter>
    <clipPath id="screenClip">
      <rect x="-172" y="-372" width="344" height="744" rx="38"/>
    </clipPath>
    <pattern id="grid" width="46" height="46" patternUnits="userSpaceOnUse">
      <path d="M 46 0 L 0 0 0 46" fill="none" stroke="#ffffff" stroke-opacity="0.035" stroke-width="1"/>
    </pattern>
  </defs>"""


def _background(accent: str, brand: str) -> str:
    return f"""
  <rect width="1200" height="1500" fill="url(#bg)"/>
  <rect width="1200" height="1500" fill="url(#grid)"/>
  <circle cx="170" cy="240" r="300" fill="{_mix(accent, '#000000', 0.55)}" opacity="0.20" filter="url(#soft)"/>
  <circle cx="1040" cy="1040" r="240" fill="{accent}" opacity="0.10" filter="url(#soft)"/>
  <text x="600" y="150" text-anchor="middle" fill="#ffffff" fill-opacity="0.10"
        font-family="Segoe UI, Arial, sans-serif" font-size="170" font-weight="800"
        letter-spacing="8">{_safe_text(_fit(brand, 12).upper())}</text>
  <text x="72" y="88" fill="#c8ced8" fill-opacity="0.75"
        font-family="Consolas, monospace" font-size="22" letter-spacing="5">FIXMATE DEVICE INDEX</text>
  <rect x="936" y="54" width="190" height="44" rx="22" fill="{accent}" fill-opacity="0.16"
        stroke="{accent}" stroke-opacity="0.8"/>
  <text x="1031" y="82" text-anchor="middle" fill="{_mix(accent, '#ffffff', 0.45)}"
        font-family="Consolas, monospace" font-size="18" letter-spacing="2">2D CONCEPT</text>"""


def _floor(accent: str) -> str:
    return f"""
  <ellipse cx="600" cy="1190" rx="380" ry="70" fill="#000000" opacity="0.5" filter="url(#soft)"/>
  <ellipse cx="600" cy="1184" rx="300" ry="32" fill="{accent}" opacity="0.13" filter="url(#soft)"/>"""


def _camera_island(x: int, y: int, accent: str, count: int = 3) -> str:
    lenses = []
    for index in range(count):
        row, col = divmod(index, 2)
        cx = x + 48 + col * 78
        cy = y + 46 + row * 78
        lenses.append(f"""
      <circle cx="{cx}" cy="{cy}" r="34" fill="#090b0f" stroke="#5b626d" stroke-width="3"/>
      <circle cx="{cx}" cy="{cy}" r="24" fill="#141b24" stroke="{accent}" stroke-opacity="0.55" stroke-width="2"/>
      <circle cx="{cx - 7}" cy="{cy - 8}" r="7" fill="#ffffff" opacity="0.34"/>""")
    return f"""
    <rect x="{x}" y="{y}" width="176" height="{188 if count > 2 else 116}" rx="34"
          fill="#10141a" stroke="#4b525c" stroke-width="3"/>
    {''.join(lenses)}"""


def _rear_phone(accent: str, brand: str, rugged: bool = False) -> str:
    bumpers = ''
    if rugged:
        bumpers = f"""
      <rect x="-194" y="-386" width="388" height="772" rx="58" fill="#14191f" stroke="{accent}" stroke-opacity="0.55" stroke-width="7"/>
      <path d="M -175 -300 L -135 -300 M -175 300 L -135 300" stroke="{accent}" stroke-opacity="0.5" stroke-width="12" stroke-linecap="round"/>"""
    return f"""
  <g transform="translate(408 735) rotate(-9)" filter="url(#shadow)">
    {bumpers}
    <rect x="-176" y="-370" width="352" height="740" rx="46" fill="url(#back)" stroke="#717985" stroke-width="3"/>
    <rect x="-157" y="-351" width="314" height="702" rx="34" fill="url(#back)" opacity="0.58"/>
    {_camera_island(-134, -300, accent, 3)}
    <circle cx="0" cy="74" r="28" fill="#0b0e13" opacity="0.5" stroke="#ffffff" stroke-opacity="0.10"/>
    <text x="0" y="86" text-anchor="middle" fill="#ffffff" fill-opacity="0.72"
          font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="700"
          letter-spacing="2">{_safe_text(_fit(brand, 12).upper())}</text>
    <text x="0" y="312" text-anchor="middle" fill="#ffffff" fill-opacity="0.24"
          font-family="Consolas, monospace" font-size="15" letter-spacing="3">CONCEPT RENDER</text>
  </g>"""


def _front_phone(accent: str, gaming: bool = False) -> str:
    glow = ''
    if gaming:
        glow = f"""
      <path d="M -206 -300 L -206 300" stroke="{accent}" stroke-width="8" stroke-linecap="round" opacity="0.9"/>
      <path d="M 206 -300 L 206 300" stroke="{accent}" stroke-width="8" stroke-linecap="round" opacity="0.9"/>
      <path d="M -206 -300 L -206 300" stroke="{_mix(accent, '#ffffff', 0.4)}" stroke-width="2" stroke-linecap="round" opacity="0.9"/>"""
    return f"""
  <g transform="translate(704 735) rotate(8)" filter="url(#shadow)">
    {glow}
    <rect x="-196" y="-390" width="392" height="780" rx="54" fill="url(#body)" stroke="#69717c" stroke-width="4"/>
    <rect x="-181" y="-375" width="362" height="750" rx="42" fill="#080b10"/>
    <g clip-path="url(#screenClip)">
      <rect x="-172" y="-372" width="344" height="744" rx="38" fill="url(#screen)"/>
      <circle cx="94" cy="-96" r="230" fill="#ffffff" opacity="0.10"/>
      <circle cx="-116" cy="230" r="260" fill="#000000" opacity="0.18"/>
      <path d="M -172 250 C -40 120 76 370 190 170 L 190 380 L -172 380 Z" fill="#ffffff" opacity="0.08"/>
      <rect x="-172" y="-372" width="344" height="744" fill="url(#glare)"/>
      <path d="M -150 -372 L -30 -372 L -172 -210 L -172 -300 Z" fill="#ffffff" opacity="0.10"/>
    </g>
    <circle cx="0" cy="-330" r="10" fill="#05070a"/>
    <rect x="-54" y="334" width="108" height="5" rx="2.5" fill="#ffffff" opacity="0.35"/>
    <path d="M 196 -230 L 202 -230 L 202 230 L 196 230" fill="#343b45"/>
    <path d="M -200 -260 L -206 -260 L -206 160 L -200 160" fill="#343b45"/>
  </g>"""


def _feature_phone(accent: str) -> str:
    keys = []
    for row in range(4):
        for col in range(3):
            x = -122 + col * 122
            y = 152 + row * 60
            keys.append(f'<rect x="{x}" y="{y}" width="96" height="40" rx="12" fill="#262c34" stroke="#4a525e"/>')
            keys.append(f'<text x="{x + 48}" y="{y + 26}" text-anchor="middle" fill="#c9d0db" font-family="Consolas, monospace" font-size="18">{row * 3 + col + 1}</text>')
    return f"""
  <g transform="translate(600 690) rotate(-4)" filter="url(#shadow)">
    <rect x="-184" y="-360" width="368" height="720" rx="58" fill="url(#body)" stroke="#7b838f" stroke-width="4"/>
    <rect x="-163" y="-339" width="326" height="678" rx="42" fill="#0b0e13"/>
    <rect x="-145" y="-315" width="290" height="245" rx="26" fill="url(#screen)"/>
    <rect x="-145" y="-315" width="290" height="245" rx="26" fill="url(#glare)" opacity="0.55"/>
    <circle cx="0" cy="-287" r="7" fill="#05070a"/>
    <text x="0" y="-150" text-anchor="middle" fill="#ffffff" fill-opacity="0.82"
          font-family="Segoe UI, Arial, sans-serif" font-size="32" font-weight="700">12:40</text>
    <text x="0" y="-108" text-anchor="middle" fill="#ffffff" fill-opacity="0.45"
          font-family="Consolas, monospace" font-size="15" letter-spacing="2">FIXMATE INDEX</text>
    <rect x="-142" y="2" width="284" height="1" fill="#ffffff" opacity="0.12"/>
    {''.join(keys)}
    <circle cx="0" cy="430" r="27" fill="#2b323b" stroke="#6a737f" stroke-width="2"/>
    <text x="0" y="437" text-anchor="middle" fill="#c9d0db" font-family="Consolas, monospace" font-size="17">OK</text>
    <text x="0" y="530" text-anchor="middle" fill="#ffffff" fill-opacity="0.30"
          font-family="Consolas, monospace" font-size="14" letter-spacing="3">CONCEPT RENDER</text>
  </g>"""


def _keyboard_phone(accent: str) -> str:
    keys = []
    for row in range(4):
        for col in range(6):
            x = -140 + col * 47
            y = 86 + row * 42
            keys.append(f'<rect x="{x}" y="{y}" width="39" height="32" rx="8" fill="#20262e" stroke="#46505c"/>')
    return f"""
  <g transform="translate(600 735) rotate(-5)" filter="url(#shadow)">
    <rect x="-194" y="-380" width="388" height="760" rx="48" fill="url(#body)" stroke="#737b86" stroke-width="4"/>
    <rect x="-176" y="-360" width="352" height="430" rx="30" fill="#070a0f"/>
    <rect x="-160" y="-344" width="320" height="396" rx="22" fill="url(#screen)"/>
    <rect x="-160" y="-344" width="320" height="396" rx="22" fill="url(#glare)" opacity="0.5"/>
    <text x="0" y="-120" text-anchor="middle" fill="#ffffff" fill-opacity="0.80"
          font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="700">FIXMATE</text>
    <text x="0" y="-78" text-anchor="middle" fill="#ffffff" fill-opacity="0.45"
          font-family="Consolas, monospace" font-size="15" letter-spacing="2">SECURE WORKSPACE</text>
    {''.join(keys)}
    <rect x="-154" y="326" width="308" height="26" rx="13" fill="#171c23" stroke="#4d5662"/>
    <text x="0" y="470" text-anchor="middle" fill="#ffffff" fill-opacity="0.30"
          font-family="Consolas, monospace" font-size="14" letter-spacing="3">CONCEPT RENDER</text>
  </g>"""


def _swivel_phone(accent: str) -> str:
    return f"""
  <g transform="translate(600 735) rotate(-5)" filter="url(#shadow)">
    <rect x="-190" y="-380" width="380" height="760" rx="48" fill="url(#body)" stroke="#737b86" stroke-width="4"/>
    <rect x="-172" y="-362" width="344" height="724" rx="34" fill="#080b10"/>
    <rect x="-160" y="-350" width="320" height="700" rx="26" fill="url(#screen)"/>
    <rect x="-160" y="-350" width="320" height="700" rx="26" fill="url(#glare)" opacity="0.45"/>
    <g transform="translate(130 120) rotate(90)">
      <rect x="-148" y="-74" width="296" height="148" rx="24" fill="url(#back)" stroke="{_mix(accent, '#ffffff', 0.3)}" stroke-width="3"/>
      <rect x="-132" y="-58" width="264" height="116" rx="16" fill="#080b10"/>
      <rect x="-120" y="-46" width="240" height="92" rx="12" fill="url(#screen)" opacity="0.85"/>
    </g>
    <text x="0" y="520" text-anchor="middle" fill="#ffffff" fill-opacity="0.30"
          font-family="Consolas, monospace" font-size="14" letter-spacing="3">CONCEPT RENDER</text>
  </g>"""


def _labels(brand: str, model: str, year: int, accent: str) -> str:
    return f"""
  <text x="600" y="1280" text-anchor="middle" fill="#ffffff"
        font-family="Segoe UI, Arial, sans-serif" font-size="52" font-weight="700"
        letter-spacing="2">{_safe_text(_fit(brand, 22).upper())}</text>
  <text x="600" y="1338" text-anchor="middle" fill="#d4d9e2"
        font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="400">{_safe_text(_fit(model, 28))}</text>
  <line x1="480" y1="1372" x2="720" y2="1372" stroke="{accent}" stroke-opacity="0.75" stroke-width="2"/>
  <text x="600" y="1416" text-anchor="middle" fill="#8f98a6"
        font-family="Consolas, monospace" font-size="20" letter-spacing="2">{year}  /  MOBILE  /  ILLUSTRATIVE 2D RENDER - NOT A PHOTOGRAPH</text>"""


def build_svg(brand: dict) -> str:
    model = brand['model']
    accent = model['accent']
    form = model.get('form_factor', 'slab')

    if form == 'feature':
        device = _feature_phone(accent)
    elif form == 'keyboard':
        device = _keyboard_phone(accent)
    elif form == 'swivel':
        device = _swivel_phone(accent)
    else:
        device = _rear_phone(accent, brand['name'], rugged=(form == 'rugged')) + _front_phone(
            accent, gaming=(form == 'gaming')
        )

    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1500" viewBox="0 0 1200 1500" role="img" aria-label="{_safe_text(brand['name'])} {_safe_text(model['model_name'])} 2D concept render">
{_defs(accent)}
{_background(accent, brand['name'])}
{_floor(accent)}
{device}
{_labels(brand['name'], model['model_name'], model['release_year'], accent)}
</svg>
"""


def main() -> int:
    OUTPUT_ROOT.mkdir(parents=True, exist_ok=True)

    # Delete stale concept folders for records removed by the reliability audit.
    for device_id in REMOVED_DEVICE_IDS:
        stale = OUTPUT_ROOT / device_id
        if stale.is_dir():
            shutil.rmtree(stale)

    written = 0
    for brand in BRAND_EXPANSION:
        target = OUTPUT_ROOT / brand['model']['id'] / 'hero.svg'
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(build_svg(brand), encoding='utf-8')
        written += 1

    for model in MAJOR_BRAND_MODELS:
        major_brand = {
            'name': model['manufacturer_name'],
            'model': {
                'id': model['id'],
                'model_name': model['model_name'],
                'release_year': model['release_year'],
                'form_factor': model['form_factor'],
                'accent': model['accent'],
            },
        }
        target = OUTPUT_ROOT / model['id'] / 'hero.svg'
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(build_svg(major_brand), encoding='utf-8')
        written += 1

    for device in LEGACY_CONCEPT_DEVICES:
        legacy_brand = {
            'name': device['name'],
            'model': {
                'id': device['id'],
                'model_name': device['model_name'],
                'release_year': device['release_year'],
                'form_factor': device.get('form_factor', 'slab'),
                'accent': device['accent'],
            },
        }
        target = OUTPUT_ROOT / device['id'] / 'hero.svg'
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(build_svg(legacy_brand), encoding='utf-8')
        written += 1

    print(f'Generated {written} 2D concept renders in {OUTPUT_ROOT}')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
