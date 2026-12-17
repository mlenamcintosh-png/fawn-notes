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
  function chirp(letter,pitch,level) {
    if (!toggle.checked || audio?.state !== 'running' || level <= 0) return;
    const now = audio.currentTime;
    const voice = audio.createOscillator(), envelope = audio.createGain(), vowel = audio.createBiquadFilter();
    voice.type = 'sawtooth';
    voice.frequency.setValueAtTime(pitch + (letter.codePointAt(0)%11)*12,now);
    voice.frequency.exponentialRampToValueAtTime(pitch*.91,now+.058);
    vowel.type = 'bandpass';
    vowel.frequency.value = 850 + (letter.codePointAt(0)%7)*190;
    vowel.Q.value = .65;
    envelope.gain.setValueAtTime(.001,now);
    envelope.gain.exponentialRampToValueAtTime(.49*level+.001,now+.016);
    envelope.gain.exponentialRampToValueAtTime(.0001,now+.067);
    voice.connect(vowel).connect(envelope).connect(audio.destination);
    voice.start(now); voice.stop(now+.075);
    voice.onended = () => { voice.disconnect(); vowel.disconnect(); envelope.disconnect(); };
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
      if (/\p{L}/u.test(letter)) chirp(letter,pitch,level() * window.woodlandVolume.master() * window.woodlandVolume.chatter());
      active.set(target,setTimeout(step,/[.!?]/.test(letter) ? 105 : 29));
    }
    step();
  }
  window.woodlandDialogue = {speak,stop};
})();
