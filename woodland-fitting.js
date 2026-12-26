const canvas = document.getElementById('fitting-preview');
const ctx = canvas.getContext('2d');
const form = document.getElementById('fitting-form');
const status = document.getElementById('fitting-status');
const designer = document.getElementById('fitting-designer');
for (const label of form.querySelectorAll(':scope > label')) label.remove();
designer.querySelector('summary').textContent = 'Design clothes, hair and accessories';
designer.querySelector('p').textContent = 'Choose a layer, then paint pixels directly onto your character. Erase a pixel to reveal the layer underneath.';
document.getElementById('fitting-plaid').remove();
const defaults = {skin:'#fce2db', eyes:'#e87ab1', hairColour:'#724837'};
const layers = {
  top: {name:'Top', x:12,y:27,w:24,h:14},
  bottom: {name:'Bottom',x:14,y:36,w:20,h:9},
  shoes: {name:'Shoes',x:15,y:41,w:18,h:7},
  hair: {name:'Hair',x:7,y:3,w:34,h:30},
  necklace: {name:'Necklace',x:16,y:26,w:16,h:10},
  earrings: {name:'Earrings',x:8,y:22,w:32,h:8},
  bracelet: {name:'Bracelet',x:11,y:30,w:26,h:10},
  hat: {name:'Hat',x:7,y:0,w:34,h:15}
};
const layerPicker = document.createElement('select');
layerPicker.id = 'fitting-layer';
const pickerLabel = document.createElement('label');
pickerLabel.textContent = 'Design layer ';
pickerLabel.append(layerPicker);
for (const [key,layer] of Object.entries(layers)) layerPicker.add(new Option(layer.name,key));
const hairLabel = document.createElement('label');
hairLabel.textContent = 'Hair colour ';
const hairSwatch = document.createElement('input');
hairSwatch.type='color';
hairSwatch.name='hairColour';
hairLabel.append(hairSwatch);
const hairBase = document.createElement('button');
hairBase.type='button';
hairBase.textContent='Add a hair base';
designer.querySelector('.fitting-tools').prepend(pickerLabel,hairLabel,hairBase);
let account, designs = {};
const pattern = document.getElementById('fitting-pattern');
const eraser = document.getElementById('fitting-eraser');
const thread = document.getElementById('fitting-thread');
const mirror = document.getElementById('fitting-mirror');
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


function currentLayer(){return layers[layerPicker.value];}
function paint(cell, colour) {
  if (!cell?.matches('button[data-stitch]') || !pattern.contains(cell)) return;
  const pixels = designs[layerPicker.value], {w}=currentLayer();
  const index=Number(cell.dataset.stitch);
  pixels[index]=colour;
  if (mirror.checked) pixels[Math.floor(index/w)*w+w-1-index%w]=colour;
  refresh();
}
function refresh(){
  const pixels = designs[layerPicker.value];
  for(const [i,cell] of [...pattern.children].entries()){
    const value=pixels[i];
    const {w,x,y}=currentLayer();
    const base=sprite[y+Math.floor(i/w)]?.[x+i%w];
    const guide=base && base!=='.' ? '#e2c9c6' : '#fff9f7';
    cell.style.setProperty('--stitch',value==='hair' ? hairSwatch.value : value||guide);
  }
  draw();
}
function rebuildGrid(){
  const {w,h,name}=currentLayer();
  hairBase.hidden=layerPicker.value!=='hair';
  pattern.setAttribute('aria-label',name+' design grid');
  pattern.style.gridTemplateColumns='repeat('+w+',minmax(0,1fr))';
  const cells=Array.from({length:w*h},(_,index)=>{
    const cell=document.createElement('button');
    cell.type='button';
    cell.dataset.stitch=index;
    cell.setAttribute('aria-label','Row '+(Math.floor(index/w)+1)+', column '+(index%w+1));
    cell.tabIndex=index===0?0:-1;
    cell.addEventListener('click',()=>paint(cell,brush()));
    return cell;
  });
  pattern.replaceChildren(...cells);
  refresh();
}
function brush() {
  if(eraser.getAttribute('aria-pressed')==='true')return null;
  return layerPicker.value==='hair'&&thread.value===hairSwatch.value?'hair':thread.value;
}
pattern.addEventListener('keydown',event=>{
  const index=Number(event.target.dataset.stitch);
  const {w}=currentLayer();
  const offset={ArrowLeft:-1,ArrowRight:1,ArrowUp:-w,ArrowDown:w}[event.key];
  if(!Number.isFinite(index)||offset===undefined)return;
  const next=pattern.children[index+offset];
  if(!next)return;
  event.preventDefault();
  for(const current of pattern.querySelectorAll('[tabindex="0"]'))current.tabIndex=-1;
  next.tabIndex=0;
  next.focus();
});
pattern.addEventListener('pointerdown',event=>{
  if(event.button!==0||!event.target.matches('button[data-stitch]'))return;
  pattern.setPointerCapture(event.pointerId);
  paint(event.target,brush());
});
pattern.addEventListener('pointermove',event=>{
  if(pattern.hasPointerCapture(event.pointerId))paint(document.elementFromPoint(event.clientX,event.clientY),brush());
});
layerPicker.addEventListener('change',()=>{
  if(layerPicker.value==='hair')thread.value=hairSwatch.value;
  rebuildGrid();
});
hairSwatch.addEventListener('input',()=>{
  if(layerPicker.value==='hair')thread.value=hairSwatch.value;
  refresh();
});
hairBase.addEventListener('click',()=>{
  const {x,y,w}=layers.hair;
  const bands=[[17,30],[15,32],[13,34],[12,35],[11,36],[11,36],[11,36]];
  for(const [i,[left,right]] of bands.entries())for(let column=left;column<=right;column++)
    designs.hair[(i+5-y)*w+column-x]='hair';
  for(let row=12;row<25;row++)for(const column of [11,12,13,34,35,36])
    designs.hair[(row-y)*w+column-x]='hair';
  refresh();
});
eraser.addEventListener('click',()=>eraser.setAttribute('aria-pressed',String(eraser.getAttribute('aria-pressed')!=='true')));
document.getElementById('fitting-clear').addEventListener('click',()=>{
  designs[layerPicker.value].fill(null);
  refresh();
});
function draw(){
  const look=Object.fromEntries(new FormData(form));
  ctx.clearRect(0,0,48,48);
  function pixel(x,y,value){ctx.fillStyle=value;ctx.fillRect(x,y,1,1);}
  const palette={b:look.skin,s:tint(look.skin,[96,46,57],.22),o:'#70434c',i:look.eyes,j:tint(look.eyes,[255,255,255],.75),w:'#fff8f8'};
  sprite.forEach((row,y)=>[...row].forEach((part,x)=>{if(part!=='.')pixel(x,y,palette[part]);}));
  for(const [key,{x,y,w}] of Object.entries(layers)){
    designs[key]?.forEach((value,index)=>{
      if(value)pixel(x+index%w,y+Math.floor(index/w),value==='hair'?look.hairColour:value);
    });
  }
}
function rgb(hex) {
  return hex.slice(1).match(/../g).map(part => parseInt(part, 16));
}

function tint(hex, target, amount) {
  return 'rgb(' + rgb(hex).map((channel, index) =>
    Math.round(channel + (target[index] - channel) * amount)).join(',') + ')';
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


function load(){
  let saved;
  try {saved=account?JSON.parse(localStorage.getItem('fawn-fitting-v2:'+account)):null;} catch {}
  for(const [key,fallback] of Object.entries(defaults)){
    form.elements[key].value=/^#[0-9a-f]{6}$/i.test(saved?.[key])?saved[key]:fallback;
  }
  designs=Object.fromEntries(Object.entries(layers).map(([key,{w,h}])=>[
    key,Array.from({length:w*h},(_,index)=>{
      const value=saved?.designs?.[key]?.[index];
      return /^#[0-9a-f]{6}$/i.test(value)||key==='hair'&&value==='hair'?value:null;
    })
  ]));
  if(!saved?.designs&&saved?.shirt==='custom'&&Array.isArray(saved.stitches)){
    for(const [i,value] of saved.stitches.slice(0,286).entries()){
      const row=1+Math.floor(i/22);
      if(row<layers.top.h&&/^#[0-9a-f]{6}$/i.test(value))designs.top[row*24+i%22+1]=value;
    }
  }
  controls.forEach(sync=>sync());
  rebuildGrid();
  status.textContent='Looks save to your account in this browser.';
}
form.addEventListener('input',draw);
form.addEventListener('submit',event=>{
  event.preventDefault();
  if(!account)return;
  try {
    localStorage.setItem('fawn-fitting-v2:'+account,JSON.stringify({...Object.fromEntries(new FormData(form)),designs}));
    status.textContent='Look saved.';
  } catch {status.textContent='This browser couldn’t save the look.';}
});
window.addEventListener('woodland-fitting-account',event=>{account=event.detail;load();});
load();
