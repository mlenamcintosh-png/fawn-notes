(() => {
  const byId = id => document.getElementById(id);
  const preference = byId('fawn-appearance');
  const themeKey = 'fawn-appearance-v1';
  try { preference.value = localStorage.getItem(themeKey) === 'dark' ? 'dark' : 'light'; } catch {}
  function theme() {
    document.documentElement.dataset.fawnTheme = preference.value;
  }
  preference.addEventListener('change', () => {
    theme();
    try { localStorage.setItem(themeKey,preference.value); } catch {}
  });
  theme();

  const cover = byId('journal-open');
  const book = byId('journal-book');
  const leaves = byId('journal-pages');
  const close = byId('journal-close');
  function openBook(open) {
    book.classList.toggle('is-open',open);
    leaves.hidden = !open;
    cover.hidden = open;
    cover.setAttribute('aria-expanded',String(open));
    (open ? close : cover).focus();
  }
  cover.addEventListener('click',() => openBook(true));
  close.addEventListener('click',() => openBook(false));

  const pages = [...document.querySelectorAll('[data-dispatch-page]')];
  const prev = byId('dispatch-prev');
  const next = byId('dispatch-next');
  let page = 0;
  function showPaper(direction = 0) {
    page = Math.max(0,Math.min(page+direction,pages.length-1));
    pages.forEach((leaf,index) => {
      leaf.hidden = index !== page;
      if (index === page && direction && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        leaf.animate([{transform:'perspective(900px) rotateY('+(-20*direction)+'deg)',opacity:.45},
          {transform:'perspective(900px) rotateY(0)',opacity:1}],{duration:360,easing:'ease-out'});
      }
    });
    prev.disabled = page === 0;
    next.disabled = page === pages.length-1;
    if (direction === 1 && next.disabled) prev.focus({preventScroll:true});
    if (direction === -1 && prev.disabled) next.focus({preventScroll:true});
    byId('dispatch-page-number').textContent = 'Page '+(page+1)+' of '+pages.length;
  }
  prev.addEventListener('click',() => showPaper(-1));
  next.addEventListener('click',() => showPaper(1));
  showPaper();

  const player = byId('fawn-music-player');
  const position = byId('player-position');
  const play = byId('player-play');
  const volume = byId('radio-volume');
  const trackList = byId('player-track-list');
  const tracks = [
    {name:'Rosewater Window', notes:[60,64,67,71,67,64,62,65,69,72,69,65,64,62,60,55], roots:[48,50,45,43], beat:.51, wave:'sine'},
    {name:'First Light at Bramble', notes:[67,69,71,74,71,69,67,64,64,67,69,72,69,67,64,62], roots:[55,48,52,50], beat:.45, wave:'triangle'},
    {name:'Rain on Pink Clover', notes:[57,60,64,67,64,62,60,57,55,59,62,65,62,59,55,57], roots:[45,41,48,43], beat:.61, wave:'sine'},
    {name:'The Last Firefly', notes:[62,65,69,74,72,69,67,65,60,64,67,72,71,67,65,62], roots:[50,46,48,45], beat:.54, wave:'triangle'}
  ];
  const buffers = new Map();
  let active = 0, offset = 0, audio, mix, source, start = 0, request = 0;
  function length(index = active) { return tracks[index].beat*96+1.4; }
  function elapsed() { return offset+(source ? audio.currentTime-start : 0); }
  function clock(value) { return Math.floor(value/60)+':'+String(Math.floor(value%60)).padStart(2,'0'); }
  function update() {
    position.value = Math.min(elapsed(),length());
    byId('player-time').textContent = clock(Number(position.value))+' / '+clock(length());
    play.textContent = source ? 'Pause' : 'Play';
  }
  async function renderTrack(index) {
    if (buffers.has(index)) return buffers.get(index);
    const track = tracks[index];
    const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!Offline) throw new Error('Audio unavailable');
    const offline = new Offline(1,Math.ceil(length(index)*22050),22050);
    function note(midi, at, duration, level, wave) {
      const oscillator = offline.createOscillator();
      const envelope = offline.createGain();
      oscillator.type = wave;
      oscillator.frequency.value = 440*Math.pow(2,(midi-69)/12);
      envelope.gain.setValueAtTime(.0001,at);
      envelope.gain.linearRampToValueAtTime(level,at+.035);
      envelope.gain.exponentialRampToValueAtTime(.0001,at+duration);
      oscillator.connect(envelope).connect(offline.destination);
      oscillator.start(at);
      oscillator.stop(at+duration);
    }
    for (let i=0;i<96;i++) {
      const at = i*track.beat;
      const pitch = track.notes[i%track.notes.length];
      note(pitch,at,track.beat*1.6,.17,track.wave);
      if (i%4 === 0) {
        const root = track.roots[Math.floor(i/4)%4];
        note(root,at,track.beat*3,.075,'sine');
        note(root+7,at+.12,track.beat*2.5,.04,'sine');
      }
    }
    const buffer = await offline.startRendering();
    buffers.set(index,buffer);
    return buffer;
  }
  function pause() {
    request++;
    if (source) {
      offset = elapsed();
      source.onended = null;
      source.stop();
      source = null;
    }
    update();
  }
  function paint() {
    if (!source) return;
    update();
    requestAnimationFrame(paint);
  }
  function select(index) {
    pause();
    active = (index+tracks.length)%tracks.length;
    offset = 0;
    byId('player-track-name').textContent = tracks[active].name;
    position.max = length();
    [...trackList.children].forEach((row,i)=>row.setAttribute('aria-pressed',String(i===active)));
    byId('player-feedback').textContent = '';
    update();
  }
  async function startTrack() {
    const ticket = ++request;
    byId('player-feedback').textContent = '';
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) throw new Error('Audio unavailable');
      if (!audio) {
        audio = new Audio();
        mix = audio.createGain();
        mix.connect(audio.destination);
      }
      mix.gain.value = Number(volume.value)/100;
      await audio.resume();
      const buffer = await renderTrack(active);
      if (ticket !== request) return;
      if (offset >= buffer.duration) offset = 0;
      source = audio.createBufferSource();
      source.buffer = buffer;
      source.connect(mix);
      source.onended = () => { select(active+1); startTrack(); };
      start = audio.currentTime;
      source.start(start,offset);
      paint();
    } catch {
      if (ticket === request) byId('player-feedback').textContent = 'Music couldn’t start in this browser.';
    }
  }
  tracks.forEach((track,index) => {
    const row = document.createElement('button');
    row.type = 'button';
    row.textContent = track.name;
    row.addEventListener('click',() => { select(index); startTrack(); });
    trackList.append(row);
  });
  play.addEventListener('click',() => source ? pause() : startTrack());
  function skip(direction) {
    const playing = Boolean(source);
    select(active+direction);
    if (playing) startTrack();
  }
  byId('player-prev').addEventListener('click',() => skip(-1));
  byId('player-next').addEventListener('click',() => skip(1));
  position.addEventListener('input',() => {
    const value = Number(position.value);
    const playing = Boolean(source);
    pause();
    offset = value;
    update();
    if (playing) startTrack();
  });
  volume.addEventListener('input',()=>{ if (mix) mix.gain.value = Number(volume.value)/100; });
  byId('fawn-music-app').addEventListener('click',()=> player.showModal());
  select(0);
})();
