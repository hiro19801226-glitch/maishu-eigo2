import { getLevel, type Level } from '../battle';
import { el } from '../dom';
import { createBar } from './scene';

/** レベルと、次のレベルまでの棒 */
export function createLevel(before?: Level): HTMLElement {
  const now = getLevel();
  const box = el('div', 'level');
  const row = el('p', 'level-row');
  const up = before !== undefined && now.level > before.level;
  row.append(
    el('b', '', up ? `レベルアップ！ ${before.level} → ${now.level}` : `レベル ${now.level}`),
    el('span', '', `つぎまで あと${now.needed - now.done}もん`),
  );
  box.append(row, createBar('exp', now.done, now.needed));
  return box;
}
