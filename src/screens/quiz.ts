import { currentHp, getLevel } from '../battle';
import { button, el } from '../dom';
import { defeat, isDefeated } from '../monsters';
import { play } from '../player';
import { recordAnswer } from '../progress';
import { missedWords, type Question, type Session } from '../quiz';
import { playSound } from '../sound';
import type { ListedWord } from '../words';
import { createCards } from './card';
import { createLevel } from './level';
import { createBattle, createEnding, type BattleEvent } from './scene';

interface QuizActions {
  onRetry: () => void;
  onReview: (words: ListedWord[]) => void;
  onHome: () => void;
}

const PRAISE: Record<Exclude<BattleEvent, 'miss'>, string> = {
  hit: 'せいかい！ こうげきが当たった！',
  bigHit: 'せいかい！ 大ヒット！',
  win: 'せいかい！ たおした！',
  cheer: 'せいかい！',
};

/** app にクイズ画面を出す。最後まで答えると、同じ場所にけっかを出す */
export function showQuiz(app: HTMLElement, session: Session, actions: QuizActions) {
  const { monster } = session;
  const levelBefore = getLevel();
  const isNew = monster !== null && !isDefeated(monster);
  const screen = el('div', 'quiz');
  // 画面が変わったことを、キーボードや読み上げソフトの利用者にも伝わるようにする
  screen.tabIndex = -1;

  function next() {
    const question = session.questions[session.results.length];
    screen.replaceChildren(...(question ? createQuestion(question) : createResult()));
    window.scrollTo(0, 0);
    screen.focus({ preventScroll: true });
    // タップの処理の中で呼ばないと、音を出せないブラウザがある
    if (question) void play(screen.querySelector<HTMLElement>('.listen')!, question.word.word);
  }

  function createQuestion({ word, choices }: Question): HTMLElement[] {
    const number = session.results.length + 1;
    const total = session.questions.length;

    const top = el('div', 'quiz-top');
    top.append(el('p', '', `${number} / ${total}もん`), button('sub-button', 'やめる', actions.onHome));

    const battle = createBattle(session);

    const prompt = el('div', 'prompt');
    prompt.append(
      el('h2', 'prompt-word', word.word, 'en'),
      button('listen', 'もう1回聞く', (self) => void play(self, word.word)),
    );

    const feedback = el('div', 'feedback');
    feedback.setAttribute('role', 'status');
    const answers = el('div', 'choices');
    const buttons = choices.map((choice) =>
      button('choice', choice.meaning_ja, (self) => {
        const correct = choice === word;
        session.results.push(correct);
        recordAnswer(word.id, correct);

        for (const [i, b] of buttons.entries()) {
          b.disabled = true;
          if (choices[i] === word) b.classList.add('correct');
        }
        if (!correct) self.classList.add('wrong');

        const event = battle.react();
        playSound(event === 'cheer' ? 'hit' : event);
        if (event === 'win') defeat(monster!);

        feedback.classList.add(correct ? 'good' : 'bad');
        feedback.append(
          el('p', 'verdict', event === 'miss' ? `ざんねん。こたえは「${word.meaning_ja}」` : PRAISE[event]),
          el('p', '', word.example_en, 'en'),
          el('p', 'example-ja', word.example_ja),
        );
        const nextButton = button('main-button', number < total ? 'つぎへ' : 'けっかを見る', next);
        const bottom = el('div', 'quiz-bottom');
        bottom.append(
          button('listen', 'れいぶんを聞く', (b) => void play(b, word.example_en)),
          nextButton,
        );
        screen.append(bottom);
        nextButton.focus({ preventScroll: true });
        bottom.scrollIntoView({ block: 'nearest' });
      }),
    );
    answers.append(...buttons);

    return [top, battle.scene, prompt, answers, feedback];
  }

  function createResult(): HTMLElement[] {
    const missed = missedWords(session);
    const total = session.questions.length;
    const escaped = monster !== null && currentHp(session) > 0;
    const won = monster !== null && !escaped;

    const score = el('div', 'score');
    score.append(el('p', 'score-count', `${total}もん中 ${total - missed.length}もん せいかい！`));
    if (missed.length === 0) score.append(el('p', '', 'ぜんぶせいかい。すごい！'));
    else if (escaped) score.append(el('p', '', 'とっくんして、もう1回たたかおう。'));
    if (won && isNew) score.append(el('p', '', `${monster.name}が ずかんに入った！`));
    score.append(createLevel(levelBefore));

    const buttons = el('div', 'result-buttons');
    if (missed.length > 0) {
      buttons.append(
        button('main-button', 'おしかったことばで とっくん', () => actions.onReview(missed)),
      );
    }
    buttons.append(
      button(
        missed.length > 0 ? 'sub-button' : 'main-button',
        escaped ? 'もう1回 たたかう' : 'つぎの たたかいへ',
        actions.onRetry,
      ),
      button('sub-button', 'さいしょにもどる', actions.onHome),
    );

    const result = [createEnding(session), score, buttons];
    if (missed.length === 0) return result;
    return [
      ...result,
      el('h2', 'theme-title', 'おしかったことば（タップすると音が聞こえるよ）'),
      createCards(missed),
    ];
  }

  app.replaceChildren(screen);
  next();
}
