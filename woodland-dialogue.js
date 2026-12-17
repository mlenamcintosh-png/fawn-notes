(() => {
  const toggle = document.getElementById('woodland-voice-toggle');
  const active = new WeakMap();
  let audio;
  try { toggle.checked = localStorage.getItem('woodland-voices') !== 'off'; } catch {}
  toggle.addEventListener('change', () => {
    try { localStorage.setItem('woodland-voices',toggle.checked ? 'on' : 'off'); } catch {}
    if (toggle.checked) unlock();
  });
  function unlock() {
    if (!toggle.checked) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      audio ||= new Audio();
      if (audio.state !== 'running') audio.resume().catch(() => {});
    } catch {}
  }
  document.addEventListener('click',unlock,{capture:true});
  const vowels = {
    a:[920,1800], e:[600,2220], i:[435,2700], o:[655,1200], u:[430,1010], y:[520,2350]
  };
  function chirp(letter,pitch,level,accent) {
    if (!toggle.checked || audio?.state !== 'running' || level <= 0) return;
    const now = audio.currentTime;
    const voice = audio.createOscillator(), envelope = audio.createGain();
    const lowFormant = audio.createBiquadFilter(), highFormant = audio.createBiquadFilter();
    const upper = audio.createGain();
    const vowel = vowels[letter.toLowerCase()];
    const [low,high] = vowel || [590,1830 + (letter.codePointAt(0)%5)*160];
    const duration = vowel ? .062 : .035;
    const start = pitch*(vowel ? 1.36 : 1.19) + (letter.codePointAt(0)%6)*13 + (accent ? 32 : 0);
    voice.type = vowel ? 'sawtooth' : 'square';
    voice.frequency.setValueAtTime(start,now);
    voice.frequency.exponentialRampToValueAtTime(start*(accent ? 1.14 : .84),now+duration*.72);
    lowFormant.type = highFormant.type = 'bandpass';
    lowFormant.frequency.value = low;
    highFormant.frequency.value = high;
    lowFormant.Q.value = 1.25;
    highFormant.Q.value = 2.7;
    upper.gain.value = .42;
    envelope.gain.setValueAtTime(.0001,now);
    envelope.gain.exponentialRampToValueAtTime((vowel ? .43 : .27)*level+.001,now+.008);
    envelope.gain.exponentialRampToValueAtTime(.0001,now+duration);
    voice.connect(lowFormant).connect(envelope);
    voice.connect(highFormant).connect(upper).connect(envelope);
    envelope.connect(audio.destination);
    voice.start(now);
    voice.stop(now+duration+.005);
    voice.onended = () => {
      for (const node of [voice,lowFormant,highFormant,upper,envelope]) node.disconnect();
    };
  }
  function stop(target) {
    clearTimeout(active.get(target));
    active.delete(target);
  }
  function speak(target,text,{pitch=260,level=()=>1,done=()=>{}}={}) {
    stop(target);
    const visible = document.createElement('span'), accessible = document.createElement('span');
    visible.setAttribute('aria-hidden','true');
    accessible.className = 'woodland-dialogue-accessible';
    accessible.textContent = text;
    target.replaceChildren(visible,accessible);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) visible.textContent = text;
    const letters = Array.from(text);
    let index = 0;
    function step() {
      if (target.getClientRects().length === 0) { stop(target); return; }
      const letter = letters[index++];
      if (!letter) { stop(target); done(); return; }
      if (!reduced) visible.textContent += letter;
      if (/\p{L}/u.test(letter)) {
        const accent = index === 1 || /\s/.test(letters[index-2]);
        chirp(letter,pitch,level() * window.woodlandVolume.master() * window.woodlandVolume.chatter(),accent);
      }
      active.set(target,setTimeout(step,/[.!?]/.test(letter) ? 120 : /[,–]/.test(letter) ? 72 : 32));
    }
    step();
  }
  window.woodlandDialogue = {speak,stop};
})();
