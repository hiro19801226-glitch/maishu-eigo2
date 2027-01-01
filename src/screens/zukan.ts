import { drawMonster } from '../art';
import { button, el } from '../dom';
import { allMonsters, defeatedMonsters, isDefeated, type Monster } from '../monsters';

function createTile(monster: Monster): HTMLElement {
  const known = isDefeated(monster);
  const tile = el('li', known ? 'tile' : 'tile unknown');
  // まだのモンスターは、style.css でかげにする
  tile.append(drawMonster(monster.look), known ? el('p', 'tile-name', monster.name) : el('p', 'question', '？'));
  tile.append(el('p', 'tile-place', monster.place));
  return tile;
}

export function createTiles(monsters: Monster[]): HTMLElement {
  const tiles = el('ul', 'tiles');
  tiles.append(...monsters.map(createTile));
  return tiles;
}

export function createZukanTitle(): HTMLElement {
  return el('h2', 'theme-title', `モンスターずかん ${defeatedMonsters().length} / ${allMonsters.length}`);
}

export function createZukan(onHome: () => void): HTMLElement {
  const screen = el('div', 'zukan');
  screen.append(
    button('sub-button', 'さいしょにもどる', onHome),
    createZukanTitle(),
    el('p', 'lead', 'テーマをえらんで たたかうと、そのテーマのモンスターに会えるよ。'),
    createTiles(allMonsters),
  );
  return screen;
}
