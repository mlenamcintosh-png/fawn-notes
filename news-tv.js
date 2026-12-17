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
  const speech = document.getElementById('news-spoken-line');
  const speaker = document.getElementById('news-current-speaker');
  const speechRow = document.getElementById('news-speech-row');
  let dialogueTimer;
  let speaking = 'percy';
  let linesPlayed = 0;

  function stopDialogue() {
    clearTimeout(dialogueTimer);
    window.woodlandDialogue.stop(speech);
  }

  function deliver(who) {
    stopDialogue();
    if (!on || station.hidden || location.hash === '#news-weather' || location.hash === '#news-print'
        || location.hash === '#firefly-weather' || location.hash === '#fairy-magazine') return;
    speaking = who;
    linesPlayed++;
    speaker.textContent = who === 'percy' ? 'Percy Paws' : 'Pip Clover';
    speechRow.dataset.speaker = who;
    const text = who === 'percy'
      ? (window.dewdropHeadline || 'Welcome to Dewdrop News Station. The latest job listings and plans are in today’s Dispatch.') + ' Over to you, Pip!'
      : document.getElementById('news-weather-line').textContent;
    window.woodlandDialogue.speak(speech,text,{
      pitch:who === 'percy' ? 245 : 335,
      level:() => muted ? 0 : Number(volume.value)/100,
      done:() => {
        if (linesPlayed === 1) dialogueTimer = setTimeout(() => deliver('pip'),Math.max(6500,text.length * 45));
      }
    });
  }
  document.getElementById('news-skip-dialogue').addEventListener('click', () => {
    linesPlayed = 1;
    deliver(speaking === 'percy' ? 'pip' : 'percy');
  });
  function beginBroadcast() {
    linesPlayed = 0;
    dialogueTimer = setTimeout(() => deliver('percy'),1500);
  }

  function setVolume() {
    if (bus) bus.gain.setTargetAtTime(muted ? 0 : Number(volume.value) / 100 * window.woodlandVolume.master(), context.currentTime, .02);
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
        gain.gain.exponentialRampToValueAtTime(note < 65 ? .23 : .093,time + .025);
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
    if (on) {
      void playTheme();
      station.dispatchEvent(new Event('dewdrop-tv-on'));
      beginBroadcast();
    } else {
      stopDialogue();
      speech.replaceChildren();
      cutTheme();
    }
  });
  volume.addEventListener('input',setVolume);
  window.addEventListener('woodland-volume-change',setVolume);
  mute.addEventListener('click', () => {
    muted = !muted;
    mute.setAttribute('aria-pressed',String(muted));
    mute.textContent = muted ? 'Unmute' : 'Mute';
    setVolume();
  });
  window.addEventListener('hashchange', () => {
    stopDialogue();
    if (station.hidden) cutTheme();
    else if (on && location.hash === '#news-station') beginBroadcast();
  });
})();
