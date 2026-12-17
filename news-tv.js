(() => {
  const station = document.getElementById('news-station');
  const power = document.getElementById('news-tv-power');
  const broadcast = document.getElementById('news-tv-broadcast');
  const standby = document.getElementById('news-tv-off');
  const volume = document.getElementById('news-tv-volume');
  const mute = document.getElementById('news-tv-mute');
  let on = false;
  let muted = false;
  let context;
  let bus;
  let theme = [];

  function setVolume() {
    if (bus) bus.gain.setTargetAtTime(muted ? 0 : Number(volume.value) / 100, context.currentTime, .02);
  }

  function cutTheme() {
    for (const voice of theme) {
      try { voice.stop(); } catch {}
    }
    theme = [];
  }

  async function playTheme() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      if (!context) {
        context = new Audio();
        bus = context.createGain();
        bus.connect(context.destination);
      }
      await context.resume();
      if (!on || station.hidden) return;
      cutTheme();
      setVolume();
      const start = context.currentTime + .025;
      const cue = [
        [0,55,.19],[.15,55,.18],[.31,62,.34],[.66,50,.23],
        [0,67,.18],[.15,71,.16],[.31,74,.28],[.62,76,.15],[.78,74,.16],[.95,79,.42],
        [.95,55,.42],[.95,67,.42],[.95,71,.42]
      ];
      for (const [offset,note,length] of cue) {
        const time = start + offset;
        const voice = context.createOscillator();
        const gain = context.createGain();
        voice.type = note < 65 ? 'triangle' : 'sawtooth';
        voice.frequency.value = 440 * 2 ** ((note - 69) / 12);
        gain.gain.setValueAtTime(.0001,time);
        gain.gain.exponentialRampToValueAtTime(note < 65 ? .14 : .055,time + .025);
        gain.gain.exponentialRampToValueAtTime(.0001,time + length);
        voice.connect(gain).connect(bus);
        voice.start(time);
        voice.stop(time + length + .02);
        voice.addEventListener('ended', () => { voice.disconnect(); gain.disconnect(); }, {once:true});
        theme.push(voice);
      }
    } catch {}
  }

  power.addEventListener('click', () => {
    on = !on;
    power.setAttribute('aria-pressed',String(on));
    standby.hidden = on;
    broadcast.hidden = !on;
    if (on) void playTheme();
    else cutTheme();
  });
  volume.addEventListener('input',setVolume);
  mute.addEventListener('click', () => {
    muted = !muted;
    mute.setAttribute('aria-pressed',String(muted));
    mute.textContent = muted ? 'Unmute' : 'Mute';
    setVolume();
  });
  window.addEventListener('hashchange', () => { if (station.hidden) cutTheme(); });
})();
