// モンスターの一覧と、たおした記録。
// 週のモンスターは部品の組み合わせで作るので、週の単語を足すだけで新しいモンスターが増える。

import { BODIES, COLORS, MOUTHS, TOPS, type Look } from './art';
import type { Selection } from './quiz';
import { KEYS, load, save } from './storage';
import { THEME_LABELS, type Theme } from './types';
import { mondayOf } from './weeks';
import { everyWeek, releasedWeeks } from './words';

export interface Monster {
  id: string;
  name: string;
  /** どこに出るか（例: どうぶつ、1月4日の週） */
  place: string;
  look: Look;
}

/** 名前、COLORS・BODIES・TOPS・MOUTHS の番号、おなかの印 */
const THEME_MONSTERS: Record<Theme, [string, number, number, number, number, string]> = {
  animals: ['ガオーン', 3, 0, 1, 1, '🐾'],
  colors: ['ニジイロン', 5, 3, 3, 0, '🌈'],
  food: ['モグモグン', 4, 2, 4, 2, '🍙'],
  body: ['ムキムキン', 0, 2, 0, 1, '💪'],
  family: ['ナカヨシン', 5, 0, 1, 0, '🏠'],
  school: ['チャイムン', 1, 2, 3, 0, '🔔'],
  weather: ['モクモクン', 6, 3, 2, 2, '☀️'],
  numbers: ['カゾエール', 2, 0, 3, 2, '🔢'],
  days: ['カレンダン', 6, 2, 0, 0, '📅'],
  sports: ['スポコーン', 1, 1, 2, 1, '⚽'],
  actions: ['バタバタン', 2, 3, 1, 2, '👟'],
};

/** COLORS と同じ順 */
const COLOR_NAMES = ['みず', 'もり', 'よる', 'ひかり', 'もえ', 'さくら', 'ゆき'];
const NAME_ENDS = [
  'ポヨン', 'ドスン', 'ピョコ', 'ゴロン', 'ムニュ', 'パタン', 'クルリ', 'モコリ',
  'トテン', 'コロン', 'プルン', 'ニョロ', 'バウン', 'カポン', 'ポワン', 'ゴツン',
];

const themeMonsters = Object.entries(THEME_MONSTERS).map(
  ([theme, [name, color, body, top, mouth, mark]]): Monster => ({
    id: `theme-${theme}`,
    name,
    place: THEME_LABELS[theme as Theme],
    look: { color, body, top, mouth, mark },
  }),
);

function createWeekMonster(week: string): Monster {
  const [year, number] = week.split('-w').map(Number) as [number, number];
  // 部品の数はどの2つも公約数を持たないので、420週の間は同じ姿にならず、続く週は全部の部品が変わる
  const n = year * 53 + number;
  const color = n % COLORS.length;
  const monday = mondayOf(week);
  return {
    id: `week-${week}`,
    name: `${COLOR_NAMES[color]}${NAME_ENDS[n % NAME_ENDS.length]}`,
    place: `${monday.getMonth() + 1}月${monday.getDate()}日の週`,
    look: { color, body: n % BODIES.length, top: n % TOPS.length, mouth: n % MOUTHS.length },
  };
}

const saved = load(KEYS.monsters);
/** たおした順 */
let defeated: string[] = Array.isArray(saved) ? saved : [];

/** 先の週も入れた、すべての週のモンスター。新しい週が先頭 */
const everyWeekMonster = everyWeek.map(createWeekMonster);

/** もう出ている週のモンスター */
const weekMonsters = everyWeekMonster.filter((_, i) => releasedWeeks.includes(everyWeek[i]!));

/** ずかんにのせるモンスター。先の週のものも、もうたおしていればのせる */
export const allMonsters = [
  ...everyWeekMonster.filter((m) => weekMonsters.includes(m) || isDefeated(m)),
  ...themeMonsters,
];

export function isDefeated({ id }: Monster): boolean {
  return defeated.includes(id);
}

export function defeat(monster: Monster) {
  if (isDefeated(monster)) return;
  defeated = [...defeated, monster.id];
  save(KEYS.monsters, defeated);
}

/** 新しくたおしたものが先頭 */
export function defeatedMonsters(): Monster[] {
  return allMonsters.filter(isDefeated).sort((a, b) => defeated.indexOf(b.id) - defeated.indexOf(a.id));
}

/** テーマを選んでいればそのテーマ、「ぜんぶ」ならまだたおしていない新しい週のモンスター */
export function findOpponent({ theme }: Pick<Selection, 'theme'>): Monster {
  return (
    themeMonsters.find((m) => m.id === `theme-${theme}`) ??
    weekMonsters.find((m) => !isDefeated(m)) ??
    weekMonsters[0]!
  );
}

export function isNewest(monster: Monster): boolean {
  return monster === weekMonsters[0];
}
