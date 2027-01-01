import { drawConfetti, drawHero, drawMonster, drawTarget, type Mood } from '../art';
import { currentHp, isBigHit, maxHp, streak } from '../battle';
import { el } from '../dom';
import { isNewest, type Monster } from '../monsters';
import type { Session } from '../quiz';

function createScene(className: string, ...children: HTMLElement[]): HTMLElement {
  const scene = el('div', `scene ${className}`);
  scene.append(...children);
  return scene;
}

function setBar(bar: HTMLElement, value: number, max: number) {
  (bar.firstElementChild as HTMLElement).style.width = `${(value / max) * 100}%`;
}

/** 割合を表す棒。数は文字でも出すので、読み上げソフトには伝えない */
export function createBar(className: string, value: number, max: number): HTMLElement {
  const bar = el('div', `bar ${className}`);
  bar.setAttribute('aria-hidden', 'true');
  bar.append(el('div'));
  setBar(bar, value, max);
  return bar;
}

/** ホームに出す、次にたたかうモンスター */
export function createEncounter(monster: Monster): HTMLElement {
  return createScene(
    'encounter',
    el('p', 'badge', isNewest(monster) ? '今週のモンスター' : `${monster.place}のモンスター`),
    drawHero(),
    drawMonster(monster.look),
    el('p', 'scene-text', `${monster.name}が あらわれた！`),
  );
}

/** cheer = 当てる相手がいないときの正解 */
export type BattleEvent = 'hit' | 'bigHit' | 'win' | 'cheer' | 'miss';

export interface BattleScene {
  scene: HTMLElement;
  /** session.results に答えを足したあとに呼ぶ。場面を動かして、起きたことを返す */
  react: () => BattleEvent;
}

export function createBattle(session: Session): BattleScene {
  const { monster, results } = session;
  const text = el('p', 'scene-text', 'いみは どれかな？');
  const enemy = el('div', 'enemy');
  const top = el('div', 'scene-top');
  const hpText = el('span');
  const hpBar = createBar('hp', currentHp(session), maxHp(session));
  if (monster) {
    const label = el('p');
    label.append(el('b', '', monster.name), hpText);
    top.append(label, hpBar);
  } else {
    top.append(el('p', '', 'とっくん'));
  }
  const scene = createScene('battle', top, drawHero(), enemy, text);

  function draw(mood: Mood) {
    enemy.replaceChildren(monster ? drawMonster(monster.look, mood) : drawTarget());
    hpText.textContent = `体力 ${currentHp(session)} / ${maxHp(session)}`;
    setBar(hpBar, currentHp(session), maxHp(session));
  }

  function react(): BattleEvent {
    const correct = results.at(-1)!;
    const big = isBigHit(results);
    const combo = `${streak(results)}れんぞく！`;

    // とっくんの間と、たおしたあとの残りの問題では、モンスターに当てない
    if (!monster || currentHp(session, results.slice(0, -1)) === 0) {
      if (correct) scene.classList.add('cheer');
      text.textContent = !correct ? 'おしい！' : big ? combo : 'いいね！';
      return correct ? 'cheer' : 'miss';
    }

    const won = currentHp(session) === 0;
    draw(won ? 'down' : correct ? 'hit' : 'normal');
    scene.classList.add(correct ? 'attack' : 'dodge');
    text.textContent = won ? 'たおした！' : !correct ? 'ひょいっ！' : big ? `${combo} 大ヒット！` : 'ヒット！';
    return won ? 'win' : !correct ? 'miss' : big ? 'bigHit' : 'hit';
  }

  draw(monster && currentHp(session) === 0 ? 'down' : 'normal');
  return { scene, react };
}

/** けっかに出す場面 */
export function createEnding(session: Session): HTMLElement {
  const { monster } = session;
  if (!monster) {
    return createScene('ending', el('h2', 'scene-text', 'とっくん おわり！'), drawHero(), drawTarget());
  }
  if (currentHp(session) > 0) {
    return createScene('ending escaped', el('h2', 'scene-text', `${monster.name}に にげられた！`), drawHero(), drawMonster(monster.look));
  }
  return createScene(
    'ending won',
    drawConfetti(),
    el('h2', 'scene-text', `${monster.name}を たおした！`),
    drawHero(),
    drawMonster(monster.look),
  );
}
