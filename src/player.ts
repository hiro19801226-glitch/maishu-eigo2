import { speak, type SpeakResult } from './speech';

const MESSAGES: Record<SpeakResult, string> = {
  ok: '',
  unsupported: 'このブラウザでは、音を出せません。',
  'no-voice': '英語の音声が見つかりません。端末の設定で、英語の音声を入れてください。',
  failed: '音を出せませんでした。もう一度タップしてください。',
};

const status = document.querySelector<HTMLElement>('#status')!;

let playing: HTMLElement | null = null;
let playCount = 0;

/** 読み上げている間だけ、source に playing クラスを付ける */
export async function play(source: HTMLElement, text: string) {
  const turn = ++playCount;
  playing?.classList.remove('playing');
  playing = source;
  source.classList.add('playing');
  status.textContent = '';

  const result = await speak(text);

  // 再生中に次の読み上げ（同じボタンを含む）が始まっていたら、表示はそちらに任せる
  if (turn !== playCount) return;
  source.classList.remove('playing');
  playing = null;
  status.textContent = MESSAGES[result];
}
