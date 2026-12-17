const canvas = document.getElementById('fitting-preview');
const ctx = canvas.getContext('2d');
const form = document.getElementById('fitting-form');
const status = document.getElementById('fitting-status');
const defaults = {skin:'#fce2db', eyes:'#e87ab1', shirt:'none', shoes:'none', hat:'none', accessory:'none'};
const clothing = {sage:'#82916d', berry:'#af647a', denim:'#668aa5'};
let account;
// Pixel masks sampled from the supplied template. The green background is transparent.
const sprite = [
  '................................................',
  '................................................',
  '................................................',
  '................................................',
  '................................................',
  '................................................',
  '................................................',
  '...................bbbbbbbbbb...................',
  '.................bbbbbbbbbbbbbb.................',
  '................bbbbbbbbbbbbbbbb................',
  '...............bbbbbbbbbbbbbbbbbb...............',
  '..............bbbbbbbbbbbbbbbbbbbb..............',
  '..............bbbbbbbbbbbbbbbbbbbb..............',
  '..............bbbbbbbbbbbbbbbbbbbb..............',
  '.............bbbbbbbbbbbbbbbbbbbbbb.............',
  '.............bbbbbbbbbbbbbbbbbbbbbb.............',
  '............obbbbbbbbbbbbbbbbbbbbbbo............',
  '............obbbbbbbbbbbbbbbbbbbbbbo............',
  '............osbbbbbbbbbbbbbbbbbbbbso............',
  '............osbbbbbbbbbbbbbbbbbbbbso............',
  '...........oosbbbooobbbbbbbbooobbbsoo...........',
  '..........ossosbooooobbbbbbooooobsosso..........',
  '..........ossosoowiiibbbbbbiiiwoososso..........',
  '..........ossosowwijibbbbbbijiwwososso..........',
  '...........ossoswwijibbbbbbijiwwsosso...........',
  '............ooosswiiibbbbbbiiiwssooo............',
  '...............ossssbbbbbbbbsssso...............',
  '................oossbbbbbbbbssoo................',
  '..................oooooooooooo..................',
  '.................obbbbbbbbbbbbo.................',
  '................obbobbbbbbbbobbo................',
  '...............obbbobbbbbbbbobbbo...............',
  '..............obbbobbbbbbbbbbobbbo..............',
  '.............obbbbobbbbbbbbbbobbbbo.............',
  '............obbbbbobbbbbbbbbbobbbbbo............',
  '............obbbbobbbbbbbbbbbbobbbbo............',
  '............obbbbobbbbbbbbbbbbobbbbo............',
  '.............obbbobbbbbbbbbbbbobbbo.............',
  '..............oooobbbbbbbbbbbboooo..............',
  '.................obbbobbbbobbbo.................',
  '.................obbbboooobbbbo.................',
  '.................obbbbboobbbbbo.................',
  '.................obbbbboobbbbbo.................',
  '.................obbbbboobbbbbo.................',
  '..................obbbboobbbbo..................',
  '..................obbbo..obbbo..................',
  '...................ooo....ooo...................',
  '................................................'
];

function rgb(hex) {
  return hex.slice(1).match(/../g).map(part => parseInt(part, 16));
}

function tint(hex, target, amount) {
  return 'rgb(' + rgb(hex).map((channel, index) =>
    Math.round(channel + (target[index] - channel) * amount)).join(',') + ')';
}

function draw() {
  const look = Object.fromEntries(new FormData(form));
  const palette = {
    b:look.skin, s:tint(look.skin,[96,46,57],.22), o:'#70434c',
    i:look.eyes, j:tint(look.eyes,[255,255,255],.75), w:'#fff8f8'
  };
  const fill = (x,y,width,height,colour) => {
    ctx.fillStyle = colour;
    ctx.fillRect(x,y,width,height);
  };
  ctx.clearRect(0,0,48,48);
  sprite.forEach((row,y)=>[...row].forEach((pixel,x)=>{
    if (pixel === '.') return;
    const fabric = clothing[look.shirt];
    let colour = palette[pixel];
    if (fabric && pixel === 'b' && y >= 29 && y <= 37) {
      colour = (x <= 17 || x >= 30) ? tint(fabric,[53,45,55],.18) : fabric;
    }
    if (look.shoes !== 'none' && pixel === 'b' && y >= 42) {
      colour = look.shoes === 'boots' ? '#80523f' : '#d98aa4';
    }
    fill(x,y,1,1,colour);
  }));
  if (look.shirt === 'denim') {
    fill(20,29,2,5,'#9cbbcf');
    fill(26,29,2,5,'#9cbbcf');
    fill(21,33,6,3,'#52718d');
  } else if (clothing[look.shirt]) {
    for (const y of [31,34,37]) fill(23,y,2,1,'#ead5aa');
  }
  if (look.hat === 'beret') {
    fill(17,5,13,5,'#a45368');
    fill(15,8,17,3,'#884259');
    fill(22,4,2,2,'#884259');
  }
  if (look.hat === 'straw') {
    fill(17,4,14,7,'#ddb77d');
    fill(17,9,14,2,'#a56270');
    fill(13,11,22,2,'#c69b63');
  }
  if (look.accessory === 'bow') {
    fill(19,28,10,2,'#d989a5');
    fill(19,30,3,1,'#d989a5');
    fill(26,30,3,1,'#d989a5');
    fill(23,28,2,3,'#ae627b');
  }
  if (look.accessory === 'scarf') {
    fill(17,27,14,3,'#e4c79d');
    fill(26,30,4,4,'#e4c79d');
    fill(26,33,4,1,'#c69b63');
  }
}

function toHsl(hex) {
  const [r,g,b] = rgb(hex).map(channel => channel / 255);
  const max = Math.max(r,g,b), min = Math.min(r,g,b), delta = max-min;
  const l = (max+min)/2;
  if (!delta) return [0,0,l];
  const hue = max === r ? (g-b)/delta : max === g ? (b-r)/delta+2 : (r-g)/delta+4;
  return [(hue+6)%6/6, delta/(1-Math.abs(2*l-1)), l];
}

function toHex(h,s,l) {
  const a = s*Math.min(l,1-l);
  return '#' + [0,8,4].map(offset=>{
    const k = (offset+h*12)%12;
    const channel = l-a*Math.max(-1,Math.min(k-3,9-k,1));
    return Math.round(255*channel).toString(16).padStart(2,'0');
  }).join('');
}

const controls = [...form.querySelectorAll('[data-colour]')].map(group => {
  const input = form.elements[group.dataset.colour];
  const wheel = group.querySelector('.fitting-wheel');
  const marker = wheel.firstElementChild;
  const light = group.querySelector('[type=range]');
  let hue, saturation;
  function mark() {
    marker.style.left = (50 + 50*saturation*Math.sin(hue*2*Math.PI))+'%';
    marker.style.top = (50 - 50*saturation*Math.cos(hue*2*Math.PI))+'%';
  }
  function sync() {
    let lightness;
    [hue,saturation,lightness] = toHsl(input.value);
    light.value = Math.round(lightness*100);
    mark();
  }
  function apply() {
    input.value = toHex(hue,saturation,Number(light.value)/100);
    mark();
    draw();
  }
  function pick(event) {
    const bounds = wheel.getBoundingClientRect();
    const x = (event.clientX-bounds.left)/bounds.width*2-1;
    const y = (event.clientY-bounds.top)/bounds.height*2-1;
    hue = (Math.atan2(x,-y)/(2*Math.PI)+1)%1;
    saturation = Math.min(1,Math.hypot(x,y));
    apply();
  }
  wheel.addEventListener('pointerdown',event=>{
    if (event.button !== 0) return;
    wheel.setPointerCapture(event.pointerId);
    pick(event);
  });
  wheel.addEventListener('pointermove',event=>{
    if (wheel.hasPointerCapture(event.pointerId)) pick(event);
  });
  light.addEventListener('input',apply);
  input.addEventListener('input',sync);
  return sync;
});

function load() {
  let saved;
  try {
    saved = account ? JSON.parse(localStorage.getItem('fawn-fitting-v2:'+account)) : null;
  } catch {}
  for (const [key,fallback] of Object.entries(defaults)) {
    const input = form.elements[key];
    const value = saved?.[key];
    const valid = input.type === 'color' ? /^#[0-9a-f]{6}$/i.test(value) :
      [...input.options].some(option=>option.value===value);
    input.value = valid ? value : fallback;
  }
  controls.forEach(sync=>sync());
  draw();
  status.textContent = 'Looks save to your account in this browser.';
}

form.addEventListener('input',draw);
form.addEventListener('submit',event=>{
  event.preventDefault();
  if (!account) return;
  try {
    localStorage.setItem('fawn-fitting-v2:'+account,JSON.stringify(Object.fromEntries(new FormData(form))));
    status.textContent = 'Look saved.';
  } catch {
    status.textContent = 'This browser couldn’t save the look.';
  }
});
window.addEventListener('woodland-fitting-account',event=>{account=event.detail;load();});
load();
