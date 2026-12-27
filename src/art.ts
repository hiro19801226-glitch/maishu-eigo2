// 主人公とモンスターの絵。画像ファイルは使わず、SVG の部品を組み合わせて描く。

import { el } from './dom';

export interface Look {
  /** COLORS、BODIES、TOPS、MOUTHS の番号 */
  color: number;
  body: number;
  top: number;
  mouth: number;
  /** おなかに付ける印 */
  mark?: string;
}

/** normal = ふつう、hit = こうげきが当たった、down = たおされて白旗をあげた */
export type Mood = 'normal' | 'hit' | 'down';

const DARK = '#2b2b3a';

/** [体の色, ふちの色] */
export const COLORS = [
  ['#6cc3f0', '#2f86bd'],
  ['#7fd18b', '#3c9950'],
  ['#a58be8', '#6b4fc0'],
  ['#ffc857', '#c98a22'],
  ['#ff9d7a', '#d5613a'],
  ['#f58fb4', '#c94f7c'],
  ['#dfe8f2', '#8195ab'],
] as const;

export const BODIES = [
  'M60 22C92 22 104 52 104 78 104 101 86 110 60 110S16 101 16 78C16 52 28 22 60 22Z',
  'M60 12C70 34 102 52 102 80 102 101 84 110 60 110S18 101 18 80C18 52 50 34 60 12Z',
  'M26 34Q60 18 94 34 108 62 100 94 92 110 60 110T20 94Q12 62 26 34Z',
  'M34 44Q36 22 60 24 84 22 86 44 108 50 104 78 108 110 60 110T16 78Q12 50 34 44Z',
];

/** 頭の飾り。色はふちの色 */
export const TOPS = [
  (c: string) => `<path d="M30 40 18 8 50 27ZM90 40 102 8 70 27Z" fill="${c}"/>`,
  (c: string) => `<circle cx="30" cy="30" r="14" fill="${c}"/><circle cx="90" cy="30" r="14" fill="${c}"/>`,
  (c: string) => `<path d="M42 32 48 4 60 20 72 4 78 32Z" fill="${c}"/>`,
  (c: string) => `<path d="M60 28V8" stroke="${c}" stroke-width="5"/><circle cx="60" cy="8" r="7" fill="#ffcf3f"/>`,
  (c: string) => `<path d="M60 28Q58 14 60 10 34 14 32 0 58-2 60 10 62-2 88 0 86 14 60 10" fill="${c}"/>`,
];

export const MOUTHS = [
  `<path d="M46 80Q60 92 74 80" fill="none" stroke="${DARK}" stroke-width="4" stroke-linecap="round"/>`,
  '<path d="M45 79Q60 97 75 79Z" fill="#7a2338"/><path d="M50 79h7l-3 7ZM63 79h7l-4 7Z" fill="#fff"/>',
  '<ellipse cx="60" cy="84" rx="8" ry="8" fill="#7a2338"/>',
];

const lines = (d: string) =>
  `<path d="${d}" fill="none" stroke="${DARK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;

const EYES: Record<Mood, string> = {
  normal: [43, 77]
    .map(
      (x) =>
        `<circle cx="${x}" cy="62" r="11" fill="#fff"/><circle cx="${x}" cy="64" r="6" fill="${DARK}"/>` +
        `<circle cx="${x + 2}" cy="61" r="2" fill="#fff"/>`,
    )
    .join(''),
  hit: lines('M36 55 49 62 36 69M84 55 71 62 84 69'),
  down: lines('M34 60Q42 69 50 60M70 60Q78 69 86 60'),
};

const WHITE_FLAG =
  '<path d="M106 104V44" stroke="#7a5230" stroke-width="4" stroke-linecap="round"/>' +
  '<path d="M106 44Q118 38 128 46T146 44V68Q136 74 126 68T106 68Z" fill="#fff" stroke="#8b98a8" stroke-width="2"/>';

function drawing(className: string, viewBox: string, content: string): HTMLElement {
  const node = el('div', className);
  // 名前や結果は文字でも出すので、読み上げソフトには伝えない
  node.setAttribute('aria-hidden', 'true');
  node.innerHTML = `<svg viewBox="${viewBox}">${content}</svg>`;
  return node;
}

export function drawMonster({ color, body, top, mouth, mark }: Look, mood: Mood = 'normal'): HTMLElement {
  const [main, edge] = COLORS[color]!;
  const belly = mark
    ? `<text x="60" y="106" font-size="16" text-anchor="middle">${mark}</text>`
    : '<ellipse cx="60" cy="99" rx="20" ry="8" fill="#fff" opacity=".35"/>';
  return drawing(
    'monster',
    '0 -4 120 124',
    '<ellipse cx="60" cy="112" rx="42" ry="6" opacity=".15"/>' +
      TOPS[top]!(edge) +
      `<ellipse cx="42" cy="109" rx="12" ry="7" fill="${edge}"/><ellipse cx="78" cy="109" rx="12" ry="7" fill="${edge}"/>` +
      `<path d="${BODIES[body]}" fill="${main}" stroke="${edge}" stroke-width="3"/>` +
      belly +
      EYES[mood] +
      MOUTHS[mouth] +
      '<g fill="#ff6b7d" opacity=".45"><circle cx="28" cy="77" r="5"/><circle cx="92" cy="77" r="5"/></g>' +
      (mood === 'down' ? WHITE_FLAG : ''),
  );
}

export function drawHero(): HTMLElement {
  return drawing(
    'hero',
    '10 8 90 112',
    '<ellipse cx="48" cy="114" rx="28" ry="5" opacity=".15"/>' +
      '<path d="M28 66Q14 92 22 108H74Q82 92 68 66Z" fill="#d8413f"/>' +
      '<rect x="33" y="66" width="30" height="36" rx="9" fill="#2f78c4"/>' +
      '<path d="M33 86H63V92H33Z" fill="#7a5230"/>' +
      '<rect x="35" y="99" width="11" height="14" rx="4" fill="#5a3b22"/>' +
      '<rect x="51" y="99" width="11" height="14" rx="4" fill="#5a3b22"/>' +
      '<circle cx="48" cy="42" r="25" fill="#ffdcb8"/>' +
      '<path d="M22 42C18 10 78 8 74 42 66 30 56 27 48 28S28 32 22 42Z" fill="#5b3a21"/>' +
      '<path d="M23 36Q48 22 73 36V30Q48 15 23 30Z" fill="#ffcf3f"/><circle cx="48" cy="24" r="4" fill="#d8413f"/>' +
      `<circle cx="40" cy="45" r="3.4" fill="${DARK}"/><circle cx="57" cy="45" r="3.4" fill="${DARK}"/>` +
      '<path d="M42 54Q48 60 55 54" fill="none" stroke="#a5483a" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M70 82 92 44 97 47 77 86Z" fill="#e9eef4" stroke="#8b98a8" stroke-width="2"/>' +
      '<path d="M66 78 82 88" stroke="#c9952a" stroke-width="6" stroke-linecap="round"/>' +
      '<circle cx="69" cy="84" r="6" fill="#ffdcb8"/>',
  );
}

/** とっくんで使う的 */
export function drawTarget(): HTMLElement {
  return drawing(
    'monster',
    '0 -4 120 124',
    '<ellipse cx="60" cy="112" rx="34" ry="6" opacity=".15"/>' +
      '<path d="M54 70H66V112H54Z" fill="#9a6b3f"/>' +
      '<circle cx="60" cy="48" r="42" fill="#fff" stroke="#8b98a8" stroke-width="2"/>' +
      '<circle cx="60" cy="48" r="30" fill="#e8574f"/><circle cx="60" cy="48" r="19" fill="#fff"/>' +
      '<circle cx="60" cy="48" r="9" fill="#e8574f"/>',
  );
}

export function drawConfetti(): HTMLElement {
  const confetti = el('div', 'confetti');
  confetti.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 28; i++) {
    const piece = el('i');
    piece.style.left = `${(i * 37) % 100}%`;
    piece.style.top = `${(i * 23) % 90}%`;
    piece.style.background = COLORS[i % COLORS.length]![1];
    piece.style.animationDelay = `${(i % 7) * -0.4}s`;
    confetti.append(piece);
  }
  return confetti;
}
