(() => {
  const select = document.getElementById('bramble-sound-preset');
  const volume = document.getElementById('bramble-volume');
  const button = document.getElementById('bramble-sound-toggle');
  const status = document.getElementById('bramble-sound-status');
  const groups = {
    Rain: {'Light rain':'rain', 'Rain on glass':'glass', 'Rain on a roof':'roof', 'Rain with distant thunder':'rain thunder'},
    Nature: {'Forest birds':'birds wind', 'Crickets':'crickets', 'Stream':'stream', 'Waterfall':'falls', 'Ocean waves':'ocean', 'Wind through trees':'wind'},
    Focus: {'White noise':'white', 'Pink noise':'pink', 'Brown noise':'brown', 'Office ambience':'fan keys', 'Library ambience':'air pages', 'Speech-masking noise':'mask'},
    Sleep: {'Gentle rain':'gentle', 'Distant thunder':'thunder', 'Sleep ocean waves':'softocean', 'Fan noise':'fan', 'Steady brown noise':'brown'},
    Relaxation: {'Japanese garden':'stream birds bells', 'Irish coast':'ocean wind birds', 'Fireplace':'fire', 'Rain on a tent':'tent', 'Meditation background':'pad bells'},
    Atmosphere: {'Cinematic pads':'pad', 'Low drone':'drone', 'Forest at dusk':'wind crickets stream'}
  };
  for (const [category, sounds] of Object.entries(groups)) {
    const group = document.createElement('optgroup');
    group.label = category;
    for (const [label,layers] of Object.entries(sounds)) {
      const option = new Option(label,layers);
      group.append(option);
    }
    select.append(group);
  }
  try {
    const saved = localStorage.getItem('bramble-ambient-choice');
    if (saved && [...select.options].some(option => option.value === saved)) select.value = saved;
    volume.value = localStorage.getItem('bramble-ambient-volume') ?? volume.value;
  } catch {}
  let playing, request = 0;

  const noise = {
    white:[1,0,0,.30], pink:[.38,.85,0,.43], brown:[0,.17,1,.65],
    rain:[.67,.35,0,.37], glass:[.53,.31,0,.41], roof:[.19,.81,.35,.44], gentle:[.24,.51,0,.34],
    tent:[.23,.78,.39,.50], thunder:[0,.15,.95,.61], stream:[.38,.64,.15,.43],
    falls:[.29,.91,.62,.44], wind:[.1,.45,.92,.4], ocean:[.18,.63,.64,.42],
    softocean:[.05,.31,.82,.36], fan:[.25,.42,.63,.33], air:[.1,.36,.4,.14], mask:[.13,.95,.38,.45],
    fire:[.08,.32,.32,.56]
  };
  function makeLayer(context, kind) {
    const buffer = context.createBuffer(1,context.sampleRate*16,context.sampleRate);
    const samples = buffer.getChannelData(0);
    let middle = 0, slow = 0, decay = 0, depth = 0;
    const tau = 2*Math.PI;
    const [bright,mid,low,mix] = noise[kind] || [0,0,0,.35];
    for (let i = 0; i < samples.length; i++) {
      const t = i/context.sampleRate;
      const raw = Math.random()*2-1;
      middle = .91*middle + .09*raw;
      slow = .996*slow + .004*raw;
      let value = bright*raw + mid*middle*2 + low*slow*6;
      if (kind === 'pink') value = .22*raw + 1.25*middle + 2.2*slow;
      if (kind === 'brown') value = 7*slow;
      if (kind === 'ocean' || kind === 'softocean' || kind === 'wind') value *= .25+.75*Math.sin(t*tau/8)**2;
      if (kind === 'thunder') value *= Math.max(0,Math.sin(t*tau/16))**7;
      if (kind === 'stream' || kind === 'glass') value *= .65+.35*Math.sin(t*tau*2.75)**2;
      if (kind === 'fire' || kind === 'keys' || kind === 'pages' || kind === 'glass' || kind === 'tent') {
        if (Math.random() < (kind === 'fire' ? .00055 : .00023)) { decay = 1; depth = Math.random()*.45; }
        decay *= kind === 'pages' ? .9996 : kind === 'glass' ? .996 : .993;
        value += decay*depth*(kind === 'pages' ? middle*2 : raw);
      }
      if (kind === 'fan') value += Math.sin(t*tau*58)*.15;
      if (kind === 'birds' || kind === 'crickets' || kind === 'bells') {
        const period = kind === 'birds' ? 4 : kind === 'crickets' ? .5 : 8;
        const note = (t+1)%period;
        const duration = kind === 'birds' ? .58 : kind === 'crickets' ? .13 : 1.9;
        const hz = kind === 'birds' ? 1580 : kind === 'crickets' ? 3170 : 544;
        value = note<duration ? Math.sin(tau*(hz*note + (kind === 'birds' ? 380*note*note : 0)))
          *Math.sin(Math.PI*note/duration)**2*(kind === 'birds' ? .72 : kind === 'crickets' ? .16 : .48) : 0;
      }
      if (kind === 'pad' || kind === 'drone') {
        value = Math.sin(t*tau*55)*.4 + Math.sin(t*tau*82.5)*.17 + Math.sin(t*tau*(kind === 'pad' ? 110 : 56.25))*.18;
        value *= .7+.3*Math.cos(t*tau/16);
      }
      const edge = Math.min(1,t*45,(16-t)*45);
      samples[i] = value*mix*edge;
    }
    return buffer;
  }

  function setVolume() {
    if (playing) playing.gain.gain.setTargetAtTime(Number(volume.value)/100 * window.woodlandVolume.master(),playing.context.currentTime,.035);
  }
  function stop() {
    request++;
    if (playing) playing.context.close().catch(() => {});
    playing = undefined;
    button.textContent = 'Start sound';
    button.setAttribute('aria-pressed','false');
  }
  async function start() {
    const ticket = ++request;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) { status.textContent = 'This browser cannot play generated ambience.'; return; }
    let context;
    try {
      context = new Audio();
      await context.resume();
      if (ticket !== request) { await context.close(); return; }
      const gain = context.createGain();
      const limiter = context.createDynamicsCompressor();
      gain.connect(limiter).connect(context.destination);
      const kinds = select.value.split(' ');
      for (const kind of kinds) {
        const source = context.createBufferSource(), channel = context.createGain();
        source.buffer = makeLayer(context,kind);
        source.loop = true;
        channel.gain.value = 1/Math.sqrt(kinds.length);
        source.connect(channel).connect(gain);
        source.start();
      }
      playing = {context,gain};
      setVolume();
      button.textContent = 'Stop sound';
      button.setAttribute('aria-pressed','true');
      status.textContent = 'Playing ' + select.selectedOptions[0].textContent + '.';
    } catch {
      if (context && context.state !== 'closed') context.close().catch(() => {});
      status.textContent = 'Couldn’t start this sound.';
    }
  }
  button.addEventListener('click', () => {
    if (playing) { stop(); status.textContent = ''; }
    else void start();
  });
  select.addEventListener('change', () => {
    try { localStorage.setItem('bramble-ambient-choice',select.value); } catch {}
    if (playing) { stop(); void start(); }
  });
  volume.addEventListener('input', () => {
    try { localStorage.setItem('bramble-ambient-volume',volume.value); } catch {}
    setVolume();
  });
  window.addEventListener('woodland-volume-change',setVolume);
})();
