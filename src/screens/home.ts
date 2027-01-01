import { button, el } from '../dom';
import { allMonsters, defeatedMonsters, findOpponent, isDefeated } from '../monsters';
import { getRecord } from '../progress';
import { filterWords, ROUND_SIZE, type Selection } from '../quiz';
import { changeSettings, settings } from '../settings';
import { playSound } from '../sound';
import { allWords, groupByTheme } from '../words';
import { createLevel } from './level';
import { createEncounter } from './scene';
import { createTiles, createZukanTitle } from './zukan';

interface HomeActions {
  onStart: () => void;
  onList: () => void;
  onZukan: () => void;
}

const GRADES: [Selection['grade'], string][] = [
  ['3-4', '3・4年'],
  ['5-6', '5・6年'],
  ['all', 'ぜんぶ'],
];

function createOptions<T extends string>(
  name: string,
  title: string,
  options: [T, string][],
  selected: T,
  onSelect: (value: T) => void,
): HTMLElement {
  const fieldset = el('fieldset', 'options');
  fieldset.setAttribute('aria-label', title);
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

/** 見出しと、その右に置くボタン */
function createSectionHead(title: HTMLElement, action: HTMLElement): HTMLElement {
  const head = el('div', 'section-head');
  head.append(title, action);
  return head;
}

/** テーマ別のページへのリンク。検索のロボットも、ここからたどる */
function createThemeLinks(): HTMLElement {
  const links = el('nav', 'theme-links');
  for (const { theme, label } of groupByTheme(allWords)) {
    const link = el('a', '', label);
    link.href = `words/${theme}/`;
    links.append(link);
  }
  return links;
}

export function createHome({ onStart, onList, onZukan }: HomeActions): HTMLElement {
  const screen = el('div', 'home');
  const encounter = el('div');
  const learned = el('p', 'learned');
  const start = button('main-button', '', onStart);
  const themes = el('div');
  const themeTitle = el('summary');
  const themePicker = el('details', 'theme-picker');
  themePicker.append(themeTitle, themes);

  function update() {
    const pool = filterWords(allWords, settings);
    const count = pool.filter((w) => getRecord(w.id)?.lastCorrect).length;
    learned.textContent = `おぼえたことば ${count} / ${pool.length}`;
    start.textContent = `たたかう（${Math.min(pool.length, ROUND_SIZE)}もん）`;
    encounter.replaceChildren(createEncounter(findOpponent(settings)));
  }

  function updateThemes() {
    // 選んだ学年に単語がないテーマは出さない
    const groups = groupByTheme(filterWords(allWords, { ...settings, theme: 'all' }));
    if (!groups.some((g) => g.theme === settings.theme)) changeSettings({ theme: 'all' });
    const options: [string, string][] = [['all', 'ぜんぶ'], ...groups.map((g): [string, string] => [g.theme, g.label])];
    const updateTitle = () => {
      themeTitle.textContent = `テーマ：${options.find(([theme]) => theme === settings.theme)![1]}`;
    };
    themes.replaceChildren(
      createOptions('theme', 'テーマ', options, settings.theme, (theme) => {
        changeSettings({ theme });
        updateTitle();
        update();
      }),
    );
    updateTitle();
    update();
  }

  const status = createLevel();
  status.classList.add('level-sky');
  status.append(learned);

  const soundLabel = () => `こうかおん：${settings.sound ? 'あり' : 'なし'}`;
  const soundButton = button('sub-button sound', soundLabel(), (self) => {
    changeSettings({ sound: !settings.sound });
    self.textContent = soundLabel();
    playSound('hit');
  });

  updateThemes();
  screen.append(
    status,
    encounter,
    createOptions('grade', '学年', GRADES, settings.grade, (grade) => {
      changeSettings({ grade });
      updateThemes();
    }),
    themePicker,
    start,
    createSectionHead(createZukanTitle(), button('sub-button', 'ずかんを見る', onZukan)),
    // さいきんたおした3体と、まだのもの
    createTiles([...defeatedMonsters().slice(0, 3), ...allMonsters.filter((m) => !isDefeated(m))].slice(0, 4)),
    createSectionHead(
      el('h2', 'theme-title', 'テーマ別の英単語'),
      button('sub-button', 'ことばいちらんを見る', onList),
    ),
    createThemeLinks(),
    soundButton,
  );
  return screen;
}
