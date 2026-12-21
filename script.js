const catButton = document.querySelector("#catButton");
const sunglassesToggle = document.querySelector("#sunglassesToggle");
const sunglasses = document.querySelector("#sunglasses");
const status = document.querySelector("#status");

let audioContext;

async function playMeow() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    throw new Error("Web Audio is not supported by this browser.");
  }

  audioContext ??= new AudioContextClass();
  if (audioContext.state === "suspended") {
    await audioContext.resume();
  }

  const now = audioContext.currentTime;
  const oscillator = audioContext.createOscillator();
  const vibrato = audioContext.createOscillator();
  const vibratoDepth = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();
  const volume = audioContext.createGain();

  oscillator.type = "triangle";
  oscillator.frequency.setValueAtTime(540, now);
  oscillator.frequency.exponentialRampToValueAtTime(760, now + 0.16);
  oscillator.frequency.exponentialRampToValueAtTime(320, now + 0.68);

  vibrato.type = "sine";
  vibrato.frequency.value = 5.5;
  vibratoDepth.gain.value = 12;
  vibrato.connect(vibratoDepth);
  vibratoDepth.connect(oscillator.detune);

  filter.type = "bandpass";
  filter.frequency.setValueAtTime(900, now);
  filter.frequency.exponentialRampToValueAtTime(650, now + 0.68);
  filter.Q.value = 1.2;

  volume.gain.setValueAtTime(0.0001, now);
  volume.gain.exponentialRampToValueAtTime(0.22, now + 0.035);
  volume.gain.setValueAtTime(0.14, now + 0.2);
  volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);

  oscillator.connect(filter);
  filter.connect(volume);
  volume.connect(audioContext.destination);

  for (const source of [oscillator, vibrato]) {
    source.start(now);
    source.stop(now + 0.74);
  }
}

catButton.addEventListener("click", () => {
  catButton.classList.remove("is-meowing");
  void catButton.offsetWidth;
  catButton.classList.add("is-meowing");

  playMeow()
    .then(() => {
      status.textContent = "Meow!";
    })
    .catch((error) => {
      console.error("Unable to play the meow sound.", error);
      status.textContent = "Sound didn't play. Check your device or browser volume.";
    });

  window.setTimeout(() => {
    catButton.classList.remove("is-meowing");
  }, 740);
});

sunglassesToggle.addEventListener("change", () => {
  const isVisible = sunglassesToggle.checked;
  sunglasses.classList.toggle("is-visible", isVisible);
  status.textContent = isVisible ? "Looking cool!" : "";
});
