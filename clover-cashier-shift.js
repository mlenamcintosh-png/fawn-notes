const market = document.getElementById('clover-corner');
const shift = document.createElement('details');
shift.id = 'clover-cashier-shift';
shift.innerHTML = `
  <summary>Cashier shift</summary>
  <div class="clover-shift-counter">
    <h3>Produce checkout</h3>
    <p data-customer></p>
    <div class="clover-belt" aria-label="Produce conveyor">
      <div class="clover-belt-tread" aria-hidden="true"></div>
      <span class="clover-scan-line" aria-hidden="true"></span>
      <button class="clover-belt-produce" type="button" hidden></button>
    </div>
    <div class="clover-shift-receipt">
      <strong>Receipt</strong>
      <ul data-scan-lines></ul>
      <p data-shift-total></p>
    </div>
    <button type="button" data-shift-next>Start shift</button>
    <p data-shift-status role="status"></p>
  </div>
  <style>
    #clover-cashier-shift{margin:1rem 0;padding:.75rem;border:1px solid #d4afbd;border-radius:.8rem;background:#fff5fa;color:#533249}
    #clover-cashier-shift summary{font-weight:700;cursor:pointer}
    .clover-shift-counter h3{margin:.65rem 0 .2rem}
    .clover-belt{isolation:isolate;position:relative;height:7.2rem;border:5px solid #88808b;border-radius:.8rem;background:#3b3941;overflow:hidden;box-shadow:0 .27rem 0 #534b58,inset 0 0 1rem #211d24}
    .clover-belt-tread{position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 24px,#837b8638 24px 26px);animation:clover-tread .55s linear infinite paused}
    .clover-belt[data-moving=true] .clover-belt-tread{animation-play-state:running}
    .clover-scan-line{position:absolute;right:12%;width:18%;height:100%;border-inline:1px solid #f5b0be;background:#d1607b30;box-shadow:0 0 .5rem #ed93aa65}
    .clover-scan-line::after{content:"";position:absolute;inset:auto 0 22%;border-top:2px solid #ffacba}
    .clover-belt .clover-belt-produce{position:absolute;right:12%;top:12%;width:18%;min-width:3rem;display:grid;gap:.12rem;justify-items:center;background:#fff3e3;color:#4b332d;border:1px solid #d9a997;border-radius:.65rem;padding:.27rem;font-size:.7rem;box-shadow:0 .22rem .4rem #150e17a0}
    .clover-belt .clover-belt-produce[hidden]{display:none}
    .clover-belt-produce span{font-size:1.8rem}
    .clover-belt[data-moving=true] .clover-belt-produce{animation:clover-produce .76s ease-out both}
    .clover-shift-receipt{margin:.8rem 0;padding:.55rem;background:#fffdf2;border:1px dashed #ad8d83;border-radius:.3rem}
    .clover-shift-receipt ul{margin:.3rem 0;padding-left:1.25rem}
    .clover-shift-receipt p{margin:.3rem 0 0}
    @keyframes clover-tread{to{background-position:26px 0}}
    @keyframes clover-produce{from{right:100%}to{right:12%}}
    @media(prefers-reduced-motion:reduce){.clover-belt-tread,.clover-belt-produce{animation-duration:.01ms!important}}
  </style>`;
market.querySelector('h2').after(shift);
const customers = [
  {name:'Bramble the rabbit',icon:'🐇',order:['carrot','lettuce','tomato'],thanks:'These are for my tea sandwiches!'},
  {name:'Pip the duck',icon:'🦆',order:['corn','potato','carrot','corn'],thanks:'One corn for me and one for my little brother.'},
  {name:'Hazel the squirrel',icon:'🐿️',order:['broccoli','tomato','potato'],thanks:'You’ve saved me a trip to the garden.'},
  {name:'Clover the mouse',icon:'🐭',order:['lettuce','pepper','broccoli','carrot'],thanks:'Now I can make my tiny Sunday roast.'}
];
const produce = {
  carrot:['Carrot','🥕',165],lettuce:['Lettuce','🥬',220],tomato:['Tomato','🍅',150],
  corn:['Corn','🌽',175],potato:['Potato','🥔',125],broccoli:['Broccoli','🥦',260],pepper:['Sweet pepper','🫑',210]
};
const currency = new Intl.NumberFormat('en-BB',{style:'currency',currency:'BBD'});
const customerLine = shift.querySelector('[data-customer]');
const lines = shift.querySelector('[data-scan-lines]');
const totalLine = shift.querySelector('[data-shift-total]');
const status = shift.querySelector('[data-shift-status]');
const next = shift.querySelector('[data-shift-next]');
const belt = shift.querySelector('.clover-belt');
const item = shift.querySelector('.clover-belt-produce');
let guestIndex = 0, scanned = 0, served = 0, total = 0, phase = 'start';
let audio;
function prepSound() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  try { audio ??= new Audio(); void audio.resume().catch(()=>{}); } catch {}
}
function scanBeep() {
  const volume = window.woodlandVolume?.master() ?? 1;
  if (!volume || audio?.state !== 'running') return;
  const time = audio.currentTime, tone = audio.createOscillator(), gain = audio.createGain();
  tone.frequency.value = 1180;
  gain.gain.setValueAtTime(.1*volume,time);
  gain.gain.exponentialRampToValueAtTime(.001,time+.09);
  tone.connect(gain).connect(audio.destination);
  tone.start(time);
  tone.stop(time+.1);
  tone.onended = ()=>gain.disconnect();
}
function sendProduce() {
  const [name,emoji] = produce[customers[guestIndex].order[scanned]];
  const icon = document.createElement('span');
  icon.textContent = emoji;
  item.replaceChildren(icon,document.createTextNode('Scan '+name));
  item.hidden = false;
  item.disabled = true;
  phase = 'moving';
  belt.dataset.moving = 'true';
  status.textContent = name+' is coming down the belt.';
  setTimeout(()=>{
    if (phase !== 'moving') return;
    phase = 'scan';
    belt.dataset.moving = 'false';
    item.disabled = false;
    status.textContent = 'Ready to scan '+name+'.';
  },window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 20 : 760);
}
function startOrder() {
  scanned = 0;
  total = 0;
  lines.replaceChildren();
  totalLine.textContent = currency.format(0);
  const guest = customers[guestIndex];
  customerLine.textContent = `${guest.icon} ${guest.name} · ${guest.order.length} vegetables`;
  next.hidden = true;
  sendProduce();
}
item.addEventListener('click',()=>{
  if (phase !== 'scan') return;
  prepSound();
  scanBeep();
  const [name,,cents] = produce[customers[guestIndex].order[scanned++]];
  total += cents;
  const line = document.createElement('li');
  line.textContent = name+' · '+currency.format(cents/100);
  lines.append(line);
  totalLine.textContent = currency.format(total/100);
  item.hidden = true;
  if (scanned < customers[guestIndex].order.length) sendProduce();
  else {
    phase = 'bag';
    next.hidden = false;
    next.textContent = 'Bag and hand over';
    status.textContent = 'Everything is scanned. Hand over the bag and receipt.';
    next.focus({preventScroll:true});
  }
});
next.addEventListener('click',()=>{
  prepSound();
  if (phase === 'bag') {
    const guest = customers[guestIndex];
    phase = 'done';
    served++;
    status.textContent = `${guest.name} says “${guest.thanks}” · ${served} served this shift`;
    next.textContent = 'Next customer';
    return;
  }
  if (phase === 'done') guestIndex = (guestIndex+1)%customers.length;
  startOrder();
});
document.addEventListener('clover:open-cashier-shift',()=>{
  shift.open = true;
  requestAnimationFrame(()=>shift.scrollIntoView({block:'start'}));
});
