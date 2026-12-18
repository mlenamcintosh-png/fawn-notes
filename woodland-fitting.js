const canvas = document.getElementById('fitting-preview');
const ctx = canvas.getContext('2d');
const form = document.getElementById('fitting-form');
const options = {
  hair: ['Hair','none|No hair','bob|Ribbon bob','braids|Twin braids','curls|Cloud curls'],
  bottoms: ['Bottoms','none|None','skirt|Pleated skirt','trousers|Corduroy trousers','shorts|Linen shorts']
};
for (const [name,[caption,...choices]] of Object.entries(options)) {
  const label = document.createElement('label');
  label.textContent = caption+' ';
  const select = document.createElement('select');
  select.name = name;
  for (const choice of choices) {
    const [value,text] = choice.split('|');
    select.add(new Option(text,value));
  }
  label.append(select);
  form.elements.shirt.closest('label').before(label);
}
const hairColour = document.createElement('label');
hairColour.textContent = 'Hair colour ';
const hairSwatch = document.createElement('input');
hairSwatch.type = 'color';
hairSwatch.name = 'hairColour';
hairColour.append(hairSwatch);
form.elements.hair.closest('label').after(hairColour);
for (const [name,value,label] of [
  ['shirt','lace','Lace blouse'],
  ['hat','bonnet','Lace bonnet'],
  ['accessory','glasses','Round spectacles'],
  ['accessory','satchel','Leaf-stitched satchel'],
  ['shoes','mary','Mary Janes']
]) form.elements[name].add(new Option(label,value));
const status = document.getElementById('fitting-status');
const defaults = {skin:'#fce2db', eyes:'#e87ab1', hair:'none', hairColour:'#724837', bottoms:'none', shirt:'none', shoes:'none', hat:'none', accessory:'none'};
const clothing = {
  sage:['#465b43','#81936a','#b2be8f','#e9d2a1'],
  berry:['#793d58','#b46782','#deb0bf','#f3d1ad'],
  denim:['#304a64','#5c7e99','#95b4c5','#e6bf84'],
  lace:['#b58886','#f1dbcc','#fff7e7','#d99c9e']
};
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

const pattern = document.getElementById('fitting-pattern');
const eraser = document.getElementById('fitting-eraser');
const thread = document.getElementById('fitting-thread');
const mirror = document.getElementById('fitting-mirror');
const width = 22;
const margins = [5,4,3,2,1,0,0,0,1,2,3,3,2];
const size = width*margins.length;
const inside = (x,y) => x >= margins[y] && x < width-margins[y];
let stitches = [];

function plaid() {
  return Array.from({length:size},(_,index)=>{
    const x = index%width, y = Math.floor(index/width);
    const distance = Math.floor(Math.abs(x-10.5));
    if (!inside(x,y)) return null;
    if (y < 7 && distance >= 6) return y >= 5 ? '#eed6ad' : '#d4af80';
    if (y < 4 && distance < 4-y) return '#fff0d5';
    if (y === 6) return '#f0d7af';
    if (y === 12) return '#664334';
    if (distance%5 === 2 || y%4 === 0) return '#454957';
    if (distance%5 === 4 || y%4 === 2) return '#d4ad79';
    return '#a3653d';
  });
}

function refreshPattern() {
  for (const cell of pattern.querySelectorAll('button')) {
    const colour = stitches[Number(cell.dataset.stitch)];
    cell.style.setProperty('--stitch',colour || '#fffcf8');
  }
}

function paint(cell) {
  if (!cell?.matches('button[data-stitch]') || !pattern.contains(cell)) return;
  const index = Number(cell.dataset.stitch);
  const colour = eraser.getAttribute('aria-pressed') === 'true' ? null : thread.value;
  stitches[index] = colour;
  if (mirror.checked) {
    const row = Math.floor(index/width);
    stitches[row*width + width-1-index%width] = colour;
  }
  form.elements.shirt.value = 'custom';
  refreshPattern();
  draw();
}

for (let i=0;i<size;i++) {
  const x = i%width, y = Math.floor(i/width);
  const cell = document.createElement(inside(x,y) ? 'button' : 'span');
  if (cell.tagName === 'BUTTON') {
    cell.type = 'button';
    cell.dataset.stitch = i;
    cell.setAttribute('aria-label',`Row ${y+1}, column ${x+1}`);
    cell.addEventListener('click',()=>paint(cell));
  }
  pattern.append(cell);
}
pattern.addEventListener('pointerdown',event=>{
  if (event.button !== 0 || !event.target.matches('button[data-stitch]')) return;
  pattern.setPointerCapture(event.pointerId);
  paint(event.target);
});
pattern.addEventListener('pointermove',event=>{
  if (pattern.hasPointerCapture(event.pointerId)) paint(document.elementFromPoint(event.clientX,event.clientY));
});
eraser.addEventListener('click',()=>eraser.setAttribute('aria-pressed',String(eraser.getAttribute('aria-pressed') !== 'true')));
function usePattern(next) {
  stitches = next;
  form.elements.shirt.value = 'custom';
  refreshPattern();
  draw();
}
document.getElementById('fitting-plaid').addEventListener('click',()=>usePattern(plaid()));
document.getElementById('fitting-clear').addEventListener('click',()=>usePattern(Array(size).fill(null)));

function rgb(hex) {
  return hex.slice(1).match(/../g).map(part => parseInt(part, 16));
}

function tint(hex, target, amount) {
  return 'rgb(' + rgb(hex).map((channel, index) =>
    Math.round(channel + (target[index] - channel) * amount)).join(',') + ')';
}

function draw() {
  const look = Object.fromEntries(new FormData(form));
  ctx.clearRect(0,0,48,48);
  const fill = (x,y,w,h,colour) => {
    ctx.fillStyle = colour;
    ctx.fillRect(x,y,w,h);
  };
  const pixel = (x,y,colour)=>fill(x,y,1,1,colour);
  const rows = (y,bands,colour)=>bands.forEach(([left,right],i)=>fill(left,y+i,right-left+1,1,colour));
  const hair = look.hairColour;
  const hairDark = tint(hair,[33,18,24],.48);
  const hairShine = tint(hair,[255,222,183],.38);

  if (look.hair !== 'none') {
    const edge = look.hair === 'curls' ? 8 : 10;
    fill(edge,13,48-2*edge,12,hairDark);
    fill(edge+1,15,46-2*edge,8,hair);
  }

  const palette = {
    b:look.skin, s:tint(look.skin,[96,46,57],.22), o:'#70434c',
    i:look.eyes, j:tint(look.eyes,[255,255,255],.75), w:'#fff8f8'
  };
  sprite.forEach((row,y)=>[...row].forEach((part,x)=>{
    if (part !== '.') pixel(x,y,palette[part]);
  }));

  if (look.bottoms === 'skirt') {
    rows(36,[[18,29],[17,30],[16,31],[16,31],[15,32],[15,32]],'#573b48');
    rows(37,[[18,29],[17,30],[17,30],[16,31]],'#a36676');
    for (const x of [19,23,27]) fill(x,38,1,3,'#ce92a0');
    for (const x of [21,25,29]) fill(x,37,1,4,'#814b61');
    fill(16,40,16,1,'#dab0ae');
    fill(18,36,12,1,'#e4b98c');
  }
  if (look.bottoms === 'trousers' || look.bottoms === 'shorts') {
    const shorts = look.bottoms === 'shorts';
    const [edge,main,stitch] = shorts ? ['#8a6550','#d5ad85','#f5ddbc'] : ['#4b382f','#86634b','#ba9473'];
    fill(17,36,14,4,edge);
    for (const x of [18,25]) {
      fill(x,39,5,shorts ? 2 : 4,main);
      fill(x+1,39,1,shorts ? 2 : 3,stitch);
      fill(x,shorts ? 41 : 42,5,1,edge);
    }
    fill(18,37,12,2,main);
    fill(18,36,12,1,stitch);
    pixel(23,37,'#ead0a2');
  }

  const fabric = clothing[look.shirt];
  if (fabric) {
    const [edge,main,light,trim] = fabric;
    sprite.forEach((row,y)=>{
      if (y < 29 || y > 37) return;
      [...row].forEach((part,x)=>{
        if (part !== 'b') return;
        if (y > 34 && (x < 18 || x > 29)) return;
        const shaded = y === 37 || x < 17 || x > 30;
        pixel(x,y,shaded ? edge : (x+y)%6 === 0 ? light : main);
      });
    });
    if (look.shirt === 'denim') {
      for (const x of [19,27]) {
        fill(x,29,2,5,light);
        pixel(x,33,trim);
      }
      fill(20,33,8,4,edge);
      fill(21,33,6,3,main);
      fill(22,34,4,1,light);
    } else {
      rows(29,[[19,21],[20,22],[21,22]],light);
      rows(29,[[26,28],[25,27],[25,26]],light);
      fill(23,31,2,6,edge);
      for (const y of [32,34,36]) pixel(23,y,trim);
      fill(18,35,3,1,light);
      fill(27,35,3,1,light);
      if (look.shirt === 'lace') {
        for (const x of [18,20,22,25,27,29]) pixel(x,37,trim);
      }
    }
  }
  if (look.shirt === 'custom') {
    stitches.forEach((colour,index)=>{
      if (colour) pixel(13+index%width,28+Math.floor(index/width),colour);
    });
  }

  if (look.shoes !== 'none') {
    const [sole,upper,shine] = {
      boots:['#432b2b','#875740','#bd8a68'],
      slippers:['#734757','#ce839f','#f4bdd1'],
      mary:['#372932','#685467','#e8bd91']
    }[look.shoes];
    for (const x of [17,25]) {
      fill(x+1,44,5,3,sole);
      fill(x,43,7,3,upper);
      fill(x+1,43,3,1,shine);
      fill(x,46,7,1,sole);
      if (look.shoes === 'boots') {
        fill(x+1,42,5,1,sole);
        pixel(x+3,44,shine);
      } else if (look.shoes === 'mary') {
        fill(x+1,44,5,1,sole);
        pixel(x+4,44,shine);
      } else pixel(x+3,44,'#fff4e9');
    }
  }

  if (look.hair !== 'none') {
    rows(5,[[18,29],[16,31],[14,33],[13,34],[12,35],[12,35],[11,36],[11,36]],hairDark);
    rows(6,[[18,29],[16,31],[14,33],[13,34],[13,34],[12,35]],hair);
    rows(10,[[15,22],[14,22],[13,21],[13,19],[12,17],[12,15]],hair);
    rows(10,[[25,33],[25,34],[26,34],[28,35],[30,35],[32,35]],hair);
    fill(17,8,6,1,hairShine);
    fill(15,9,4,1,hairShine);
    fill(26,8,5,1,hairShine);
    fill(29,9,3,1,hairShine);
    if (look.hair === 'bob') {
      for (const x of [11,34]) {
        fill(x,13,3,10,hairDark);
        fill(x+1,14,2,8,hair);
        fill(x+1,16,1,4,hairShine);
      }
      fill(31,13,4,2,'#e7a2b3');
      pixel(32,13,'#fff0d7');
    }
    if (look.hair === 'braids') {
      for (const x of [11,32]) {
        for (const y of [17,21,25,29]) {
          fill(x+1, y, 4, 4, hairDark);
          fill(x+2, y, 3, 2, hair);
          fill(x+2, y, 2, 1, hairShine);
        }
        fill(x+1,30,4,1,'#e8a8bc');
      }
    }
    if (look.hair === 'curls') {
      for (const [x,y] of [[11,9],[16,6],[22,5],[28,6],[33,9],[10,15],[34,15],[9,20],[35,20]]) {
        fill(x,y+1,5,3,hairDark);
        fill(x+1,y,3,4,hair);
        fill(x+1,y+1,2,1,hairShine);
        pixel(x+3,y+3,hairDark);
      }
    }
  }

  if (look.hat === 'beret') {
    rows(3,[[25,26],[18,30],[15,33],[14,34],[14,34],[16,33],[18,31]],'#713b57');
    rows(5,[[17,30],[15,33],[16,32]],'#ad6683');
    fill(18,5,6,1,'#de9db0');
    fill(18,8,14,1,'#8b4e6c');
    pixel(30,7,'#ebbb86');
  }
  if (look.hat === 'straw') {
    rows(3,[[19,28],[17,30],[16,31],[16,31],[16,31],[13,34],[10,37],[11,36]],'#976741');
    rows(4,[[19,28],[17,30],[17,30]],'#e7c188');
    fill(16,7,16,1,'#994f70');
    fill(12,9,24,1,'#d8a76b');
    for (const x of [14,18,22,26,30,34]) pixel(x,9,'#f4dba5');
    fill(29,7,3,2,'#d27e9a');
  }
  if (look.hat === 'bonnet') {
    rows(4,[[18,29],[16,31],[14,33],[13,34],[12,35],[11,36],[11,36]],'#a36275');
    rows(5,[[18,29],[16,31],[14,33],[13,34]],'#d890aa');
    for (let x=12;x<36;x+=2) fill(x,9,1,2,'#fff1dc');
    fill(11,10,2,9,'#e9b1be');
    fill(35,10,2,9,'#e9b1be');
    pixel(12,19,'#fff1dc');
    pixel(35,19,'#fff1dc');
  }

  if (look.accessory === 'bow') {
    rows(27,[[19,20],[18,29],[18,29],[19,28]],'#ac5e7a');
    fill(19,28,4,2,'#e5a0b7');
    fill(25,28,4,2,'#e5a0b7');
    fill(23,28,2,2,'#f3bdd0');
    pixel(21,31,'#ac5e7a');
    pixel(26,31,'#ac5e7a');
  }
  if (look.accessory === 'scarf') {
    rows(27,[[18,29],[17,30],[18,30]],'#c09366');
    fill(18,28,12,1,'#eed1a6');
    fill(26,29,4,6,'#d9af80');
    fill(26,32,4,1,'#af6d70');
    for (const x of [26,28]) pixel(x,35,'#eed1a6');
  }
  if (look.accessory === 'glasses') {
    const frame = '#694e51';
    for (const x of [14,26]) {
      fill(x+1,20,6,1,frame);
      fill(x,21,1,4,frame);
      fill(x+7,21,1,4,frame);
      fill(x+1,25,6,1,frame);
      pixel(x+1,21,'#f5d2bd');
    }
    fill(22,22,4,1,frame);
  }
  if (look.accessory === 'satchel') {
    for (let i=0;i<9;i++) pixel(19+i,28+i,'#724b38');
    fill(26,35,7,5,'#664638');
    fill(27,35,5,4,'#b68153');
    fill(27,36,5,1,'#e6ad77');
    pixel(29,37,'#768a59');
    pixel(30,36,'#a6af6d');
    pixel(29,38,'#e7ca91');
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
  stitches = Array.isArray(saved?.stitches) && saved.stitches.length === size
    ? saved.stitches.map((colour,index)=>inside(index%width,Math.floor(index/width)) && /^#[0-9a-f]{6}$/i.test(colour) ? colour : null)
    : plaid();
  refreshPattern();
  controls.forEach(sync=>sync());
  hairSwatch.closest('label').style.display = form.elements.hair.value === 'none' ? 'none' : '';
  draw();
  status.textContent = 'Looks save to your account in this browser.';
}

form.addEventListener('input',()=>{
  const label = hairSwatch.closest('label');
  label.style.display = form.elements.hair.value === 'none' ? 'none' : '';
  draw();
});
form.addEventListener('submit',event=>{
  event.preventDefault();
  if (!account) return;
  try {
    localStorage.setItem('fawn-fitting-v2:'+account,JSON.stringify({...Object.fromEntries(new FormData(form)),stitches}));
    status.textContent = 'Look saved.';
  } catch {
    status.textContent = 'This browser couldn’t save the look.';
  }
});
window.addEventListener('woodland-fitting-account',event=>{account=event.detail;load();});
load();
