// テーマ別のページから印刷する、書いて覚える練習プリント（A4）。画面には出さない。

import fontUrl from '@fontsource/edu-sa-beginner/files/edu-sa-beginner-latin-400-normal.woff2?url';
import { drawMonster } from './art';
import { el } from './dom';
import { findOpponent } from './monsters';
import { gradeName, SHEET_ROWS, SITE_URL } from './theme-html';
import type { GradeBand, Theme } from './types';
import type { ListedWord } from './words';

/** お手本の字。端末の字だと「a」や「g」の形が手書きと違い、4本線にも合わない */
const FONT = 'Edu SA Beginner';
const font = new FontFace(FONT, `url(${fontUrl})`);
document.fonts.add(font);
const fontReady = font.load().catch(() => undefined);

// 4本線の寸法。単位は mm で、線の高さは、お手本の字に合わせてある
const FONT_SIZE = 11;
const BASE = FONT_SIZE * 0.781 + 0.5;
const LINES = [0.5, BASE - FONT_SIZE * 0.422, BASE, BASE + FONT_SIZE * 0.359];

/** 左はうすい字をなぞるところ、右は自分で書くところ */
function drawLines(word: string): HTMLElement {
  const lines = LINES.map(
    (y) => `<path d="M0 ${y}H71M75 ${y}H146" stroke="${y === BASE ? '#e0705f' : '#9fb0c0'}" stroke-width="${y === BASE ? 0.4 : 0.2}"/>`,
  );
  const node = el('div', 'sheet-lines');
  // もとの字は少しななめなので、まっすぐに起こす
  node.innerHTML =
    `<svg viewBox="0 0 146 ${LINES[3]! + 0.5}">${lines.join('')}` +
    `<text transform="translate(2 ${BASE}) skewX(6)" font-family="${FONT}" font-size="${FONT_SIZE}" fill="#9a9a9a"></text></svg>`;
  node.querySelector('text')!.textContent = word;
  return node;
}

function createRow(meaning: string, word: string): HTMLElement {
  const row = el('div', 'sheet-row');
  row.append(el('p', 'sheet-meaning', meaning), drawLines(word));
  return row;
}

function createSheets(theme: Theme, grade: GradeBand, words: ListedWord[]): HTMLElement[] {
  const heading = document.querySelector('h1')!.textContent!;
  const count = Math.ceil(words.length / SHEET_ROWS);
  return Array.from({ length: count }, (_, page) => {
    const sheet = el('div', 'sheet');
    const head = el('div', 'sheet-head');
    const title = el('div', 'sheet-title');
    title.append(
      el('p', 'sheet-heading', `${heading} れんしゅうプリント`),
      el('p', '', `${gradeName(grade)}　うすい字をなぞってから、右に自分で書こう。`),
    );
    head.append(drawMonster(findOpponent({ theme }).look), title, el('p', 'sheet-name', 'なまえ'));

    const own = words.slice(page * SHEET_ROWS, (page + 1) * SHEET_ROWS);
    const rows = own.map((w) => createRow(w.meaning_ja, w.word));
    // 残りの行も、4本線だけは引いておく
    while (rows.length < SHEET_ROWS) rows.push(createRow(rows.length === own.length ? 'すきなことば' : '', ''));

    const address = `${SITE_URL}words/${theme}/`.replace(/^https:\/\/|\/$/g, '');
    const foot = el('div', 'sheet-foot');
    foot.append(el('p', '', `まいしゅうえいご　音はここで聞けるよ → ${address}`), el('p', '', `${page + 1} / ${count}`));
    sheet.append(head, ...rows, foot);
    return sheet;
  });
}

/** 「3・4年」などのボタンを押したら、その学年のプリントを印刷する */
export function setUpPrint(theme: Theme, words: ListedWord[]) {
  const sheets = el('div', 'sheets');
  document.body.append(sheets);

  const fill = (grades: GradeBand[]) =>
    sheets.replaceChildren(
      ...grades.flatMap((grade) => createSheets(theme, grade, words.filter((w) => w.grade_band === grade))),
    );
  // ブラウザのメニューから印刷したときは、両方の学年を出す
  fill(['3-4', '5-6']);

  for (const node of document.querySelectorAll<HTMLElement>('[data-print]')) {
    node.addEventListener('click', async () => {
      fill([node.dataset.print as GradeBand]);
      await fontReady;
      window.print();
    });
  }
}
