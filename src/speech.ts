const LANG = 'en-US';

export type SpeakResult = 'ok' | 'unsupported' | 'no-voice' | 'failed';

// Chrome では参照を残しておかないと、再生中に破棄されて onend が来ないことがある
let current: SpeechSynthesisUtterance | null = null;

/** 端末内の en-US → ブラウザ経由の en-US → その他の英語、の順に選ぶ */
function pickVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  // Android は en_US のようにアンダースコアで返すことがある
  const lang = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-').toLowerCase();
  const us = voices.filter((v) => lang(v) === 'en-us');
  return us.find((v) => v.localService) ?? us[0] ?? voices.find((v) => lang(v).startsWith('en'));
}

/** 英語で読み上げる。読み終わるか、次の読み上げに切り替わると解決する */
export function speak(text: string): Promise<SpeakResult> {
  if (!('speechSynthesis' in window)) return Promise.resolve('unsupported');

  const synth = window.speechSynthesis;
  const voices = synth.getVoices();
  const voice = pickVoice(voices);
  // 一覧が空のときは読み込み前か、一覧を返さない端末なので、lang の指定だけで試す
  if (voices.length > 0 && !voice) return Promise.resolve('no-voice');

  if (synth.speaking || synth.pending) synth.cancel();

  return new Promise((resolve) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = LANG;
    utterance.rate = 0.9;
    if (voice) utterance.voice = voice;
    utterance.onend = () => resolve('ok');
    utterance.onerror = (e) => {
      const switched = e.error === 'canceled' || e.error === 'interrupted';
      resolve(switched ? 'ok' : 'failed');
    };
    current = utterance;
    synth.speak(current);
  });
}

// 最初のタップまでに音声の一覧を用意させる
if ('speechSynthesis' in window) window.speechSynthesis.getVoices();
