// Tiny Web Audio "Jingle Bells" chorus (public-domain melody).
const N: Record<string, number> = {
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99,
};

const MELODY: [string, number][] = [
  ["E5", 1], ["E5", 1], ["E5", 2],
  ["E5", 1], ["E5", 1], ["E5", 2],
  ["E5", 1], ["G5", 1], ["C5", 1.5], ["D5", 0.5], ["E5", 4],
  ["F5", 1], ["F5", 1], ["F5", 1.5], ["F5", 0.5],
  ["F5", 1], ["E5", 1], ["E5", 1], ["E5", 0.5], ["E5", 0.5],
  ["G5", 1], ["G5", 1], ["F5", 1], ["D5", 1], ["C5", 4],
];

export function playJingle(): number {
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AC();
  const beat = 0.22;
  let t = ctx.currentTime + 0.05;
  for (const [note, len] of MELODY) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = N[note];
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + len * beat * 0.95);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + len * beat);

    // little sleigh-bell "tsh"
    const bell = ctx.createOscillator();
    const bg = ctx.createGain();
    bell.type = "square";
    bell.frequency.value = 2400 + Math.random() * 600;
    bg.gain.setValueAtTime(0.02, t);
    bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    bell.connect(bg).connect(ctx.destination);
    bell.start(t);
    bell.stop(t + 0.1);

    t += len * beat;
  }
  const total = (t - ctx.currentTime) * 1000;
  setTimeout(() => ctx.close(), total + 300);
  return total;
}
