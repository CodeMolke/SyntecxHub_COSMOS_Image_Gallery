// Original synthesized ambience. No audio is fetched or started before a gesture.
export function createAmbience() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) throw new Error("Web Audio is unavailable");
  const context = new AudioContext();
  const master = context.createGain();
  master.gain.value = 0.12;
  master.connect(context.destination);
  const oscillators = [55, 82.41, 110.15].map((frequency) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = frequency;
    gain.gain.value = 0.065;
    oscillator.connect(gain).connect(master);
    oscillator.start();
    return oscillator;
  });
  const buffer = context.createBuffer(
    1,
    context.sampleRate * 8,
    context.sampleRate,
  );
  const samples = buffer.getChannelData(0);
  let previous = 0;
  for (let i = 0; i < samples.length; i++) {
    previous = (previous + (Math.random() * 2 - 1) * 0.018) / 1.018;
    samples[i] = previous * 2;
  }
  const noise = context.createBufferSource();
  const filter = context.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 280;
  noise.buffer = buffer;
  noise.loop = true;
  noise.connect(filter).connect(master);
  noise.start();
  return {
    async play() {
      await context.resume();
    },
    async pause() {
      await context.suspend();
    },
    volume(value) {
      master.gain.setTargetAtTime(value * 0.4, context.currentTime, 0.2);
    },
    dispose() {
      noise.stop();
      oscillators.forEach((oscillator) => oscillator.stop());
      context.close();
    },
  };
}
