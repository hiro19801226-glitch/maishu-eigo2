import { button, el } from '../dom';
import { getRecord } from '../progress';
import { filterWords, ROUND_SIZE, type Selection } from '../quiz';
import { allWords, groupByTheme, type ListedWord } from '../words';

const GRADES: [Selection['grade'], string][] = [
  ['3-4', '3・4年'],
  ['5-6', '5・6年'],
  ['all', 'ぜんぶ'],
];

// クイズから戻ったときに、前の選択を残す
const selection: Selection = { grade: '3-4', theme: 'all' };

function createOptions<T extends string>(
  name: string,
  title: string,
  options: [T, string][],
  selected: T,
  onSelect: (value: T) => void,
): HTMLElement {
  const fieldset = el('fieldset', 'options');
  fieldset.append(el('legend', '', title));
  for (const [value, label] of options) {
    const input = el('input');
    input.type = 'radio';
    input.name = name;
    input.checked = value === selected;
    input.addEventListener('change', () => onSelect(value));
    const option = el('label', 'option');
    option.append(input, el('span', '', label));
    fieldset.append(option);
  }
  return fieldset;
}

export function createHome(onStart: (pool: ListedWord[]) => void, onList: () => void): HTMLElement {
  const screen = el('div', 'home');
  const themes = el('div');
  const learned = el('p', 'learned');
  const start = button('main-button', '', () => onStart(filterWords(allWords, selection)));

  function updateStart() {
    const pool = filterWords(allWords, selection);
    const count = pool.filter((w) => getRecord(w.id)?.lastCorrect).length;
    learned.textContent = `おぼえたことば ${count} / ${pool.length}`;
    start.textContent = `はじめる（${Math.min(pool.length, ROUND_SIZE)}もん）`;
  }

  // 選んだ学年に単語がないテーマは出さない
  function updateThemes() {
    const groups = groupByTheme(filterWords(allWords, { ...selection, theme: 'all' }));
    if (!groups.some((g) => g.theme === selection.theme)) selection.theme = 'all';
    const options = groups.map((g): [string, string] => [g.theme, g.label]);
    themes.replaceChildren(
      createOptions('theme', 'テーマ', [['all', 'ぜんぶ'], ...options], selection.theme, (theme) => {
        selection.theme = theme;
        updateStart();
      }),
    );
    updateStart();
  }

  updateThemes();
  screen.append(
    el('p', 'lead', 'えいごの音を聞いて、いみをえらぼう。'),
    createOptions('grade', '学年', GRADES, selection.grade, (grade) => {
      selection.grade = grade;
      updateThemes();
    }),
    themes,
    learned,
    start,
    button('sub-button', 'ことばいちらんを見る', onList),
  );
  return screen;
}
