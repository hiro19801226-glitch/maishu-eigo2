// テーマ別の単語ページ。ビルドのあとに月曜日が来た週の単語も出し、タップで読み上げる。

import './style.css';
import { el } from './dom';
import { createCards } from './screens/card';
import { setUpPrint } from './print';
import { gradeTitle, printTitle } from './theme-html';
import type { GradeBand, Theme } from './types';
import { allWords } from './words';

const theme = document.querySelector<HTMLElement>('#app')!.dataset.theme as Theme;
const themeWords = allWords.filter((w) => w.theme === theme);

for (const section of document.querySelectorAll<HTMLElement>('section[data-grade]')) {
  const grade = section.dataset.grade as GradeBand;
  const words = themeWords.filter((w) => w.grade_band === grade);
  section.hidden = words.length === 0;
  section.replaceChildren(el('h2', 'theme-title', gradeTitle(grade, words.length)), createCards(words));

  const printButton = document.querySelector<HTMLElement>(`[data-print="${grade}"]`)!;
  printButton.hidden = words.length === 0;
  printButton.textContent = printTitle(grade, words.length);
}

setUpPrint(theme, themeWords);
