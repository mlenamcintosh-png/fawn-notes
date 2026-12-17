const canvas = document.getElementById('fitting-preview');
const ctx = canvas.getContext('2d');
const form = document.getElementById('fitting-form');
const status = document.getElementById('fitting-status');
const initial = {animal:'deer',fur:'hazel',shirt:'sage',shoes:'boots',hat:'none',accessory:'none'};
const furs = {hazel:'#bf8c60',oat:'#dec8a5',russet:'#c27755',ash:'#a89ca0'};
const shirts = {sage:'#82916d',berry:'#af647a',denim:'#668aa5'};
const animals = {
  deer:{head:[.94,.77,.72],body:.75,ear:[.32,.42,.15],earX:.71,earY:3.12,tail:[.23,.31,.22],snout:.29},
  rabbit:{head:[.9,.8,.74],body:.73,ear:[.21,.72,.17],earX:.38,earY:3.55,tail:[.3,.3,.3],snout:.26},
  fox:{head:[.96,.75,.73],body:.78,ear:[.32,.42,.20],earX:.57,earY:3.31,tail:[.40,.53,.65],snout:.43},
  bear:{head:[1,.83,.76],body:.89,ear:[.28,.30,.23],earX:.73,earY:3.30,tail:[.22,.22,.21],snout:.29}
};
let look = {...initial}, angle = -.23, drag, account;

function colorMix(hex, target, fraction) {
  const n = Number.parseInt(hex.slice(1),16);
  const parts = [n>>16,(n>>8)&255,n&255].map((c,i)=>Math.round(c+(target[i]-c)*fraction));
  return 'rgb(' + parts.join(',') + ')';
}
function paintRoom() {
  const wall = ctx.createLinearGradient(0,0,0,650);
  wall.addColorStop(0,'#f8ebd0');
  wall.addColorStop(.75,'#e9bc9b');
  wall.addColorStop(1,'#b07f60');
  ctx.fillStyle=wall;ctx.fillRect(0,0,600,650);
  ctx.fillStyle='#f4dfbb';
  for(let x=18;x<600;x+=69)ctx.fillRect(x,0,3,492);
  ctx.fillStyle='#fff4db';ctx.fillRect(42,41,125,174);
  ctx.fillStyle='#b7c9ae';ctx.fillRect(49,48,111,160);
  ctx.fillStyle='#fff4db';ctx.fillRect(101,48,7,160);ctx.fillRect(49,125,111,7);
  ctx.fillStyle='#a67657';ctx.fillRect(0,494,600,156);
  ctx.strokeStyle='#81583f';ctx.lineWidth=2;
  for(let y=511;y<650;y+=29){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(600,y);ctx.stroke();}
  const rug=ctx.createRadialGradient(296,550,13,296,550,247);
  rug.addColorStop(0,'#c98b8a');rug.addColorStop(1,'#b57375');
  ctx.fillStyle=rug;ctx.beginPath();ctx.ellipse(300,547,232,74,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#f4c5ac';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(300,547,216,62,0,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle='rgba(74,47,31,.22)';ctx.beginPath();ctx.ellipse(305,543,103,26,0,0,Math.PI*2);ctx.fill();
}
function draw() {
  if(!ctx)return;
  paintRoom();
  const c=Math.cos(angle),s=Math.sin(angle), a=animals[look.animal], fur=furs[look.fur], shirt=shirts[look.shirt];
  const pieces=[];
  const sphere=(x,y,z,rx,ry,rz,color,turn=0)=>pieces.push({x:x*c+z*s,y,z:z*c-x*s,rx:Math.hypot(rx*c,rz*s),ry,color,turn:turn*c});
  const cream='#eed6b8',deep='#46302a';
  sphere(.21,.95,-.57,...a.tail,look.animal==='fox'?fur:cream,.28);
  for(const side of [-1,1]){
    sphere(.36*side,.49,0,.22,.41,.24,look.shirt==='denim'?'#607f98':fur);
    const shoe=look.shoes==='boots'?'#78533d':look.shoes==='slippers'?'#c98692':fur;
    sphere(.36*side,.18,.15,.29,.17,.39,shoe);
    sphere((a.body+.1)*side,1.39,.01,.24,.46,.24,shirt,side*.28);
    sphere((a.body+.2)*side,1.14,.03,.23,.22,.22,fur,side*.18);
    sphere(a.earX*side,a.earY,-.06,...a.ear,fur,side*.3);
    sphere(a.earX*side,a.earY,.07,a.ear[0]*.59,a.ear[1]*.74,a.ear[2]*.6,'#d89e99',side*.3);
  }
  sphere(0,1.32,0,a.body,.65,.49,shirt);
  sphere(0,1.77,0,.41,.30,.36,fur);
  sphere(0,2.59,0,...a.head,fur);
  sphere(0,2.30,.65,a.snout+.22,.31,.26,cream);
  for(const side of [-1,1]){
    sphere(side*.33,2.67,.68,.081,.125,.055,deep);
    sphere(side*.33-.023,2.706,.727,.021,.026,.014,'#fff0dc');
    sphere(side*.49,2.47,.65,.135,.06,.038,'#d6968b');
  }
  sphere(0,2.38,.90,.105,.071,.046,deep);
  if(look.animal==='deer'){
    for(const [x,y] of [[-.22,2.87],[0,2.97],[.22,2.87]])sphere(x,y,.67,.043,.028,.023,'#f3dec2');
  }
  if(look.shirt==='sage'||look.shirt==='berry'){
    for(const y of [1.27,1.48,1.68])sphere(0,y,.49,.048,.049,.026,'#e9cc8b');
  }else{
    for(const x of [-.30,.30]){
      sphere(x,1.62,.40,.086,.29,.057,'#7aa1bb');
      sphere(x,1.44,.49,.05,.06,.028,'#f2ce93');
    }
  }
  if(look.hat==='beret'){
    sphere(.16,3.28,-.01,.65,.22,.55,'#a45368',.15);
    sphere(.15,3.49,.02,.095,.09,.09,'#984e60');
  }
  if(look.hat==='straw'){
    sphere(0,3.19,.03,.80,.09,.62,'#cda66a');
    sphere(0,3.32,.03,.52,.24,.44,'#deb984');
    sphere(0,3.22,.03,.54,.08,.48,'#9d6376');
  }
  if(look.accessory==='bow'){
    sphere(-.14,1.87,.43,.14,.08,.08,'#d18f9b',-.30);
    sphere(.14,1.87,.43,.14,.08,.08,'#d18f9b',.30);
    sphere(0,1.87,.50,.07,.08,.055,'#b46879');
  }
  if(look.accessory==='scarf'){
    sphere(0,1.93,.06,.5,.11,.43,'#e4c79d');
    sphere(.26,1.71,.43,.13,.29,.075,'#e4c79d',.19);
  }
  pieces.sort((first,next)=>first.z-next.z);
  for(const p of pieces){
    const x=300+p.x*107,y=545-p.y*118-p.z*11,rx=p.rx*107,ry=p.ry*118;
    ctx.save();ctx.translate(x,y);ctx.rotate(p.turn);ctx.scale(rx,ry);
    const shadow=ctx.createRadialGradient(-.31,-.46,.08,0,0,1.07);
    shadow.addColorStop(0,colorMix(p.color,[255,245,223],.53));
    shadow.addColorStop(.51,p.color);
    shadow.addColorStop(1,colorMix(p.color,[51,32,30],.38));
    ctx.fillStyle=shadow;ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.fill();
    ctx.restore();
  }
  canvas.setAttribute('aria-label',[...Object.keys(look).map(key=>form.elements[key].selectedOptions[0].textContent)].join(', '));
}
function load() {
  look={...initial};angle=-.23;
  try {
    const saved=account?JSON.parse(localStorage.getItem('fawn-fitting-v2:'+account)):null;
    for(const key of Object.keys(initial))if([...form.elements[key].options].some(option=>option.value===saved?.[key]))look[key]=saved[key];
  }catch{}
  for(const [key,value] of Object.entries(look))form.elements[key].value=value;
  status.textContent='Looks save to your account in this browser.';
  draw();
}
form.addEventListener('change',()=>{look=Object.fromEntries(new FormData(form));draw();});
form.addEventListener('submit',event=>{
  event.preventDefault();
  if(!account)return;
  try{localStorage.setItem('fawn-fitting-v2:'+account,JSON.stringify(look));status.textContent='Look saved.';}
  catch{status.textContent='This browser couldn’t save the look.';}
});
window.addEventListener('woodland-fitting-account',event=>{account=event.detail;load();});
function turn(change){angle+=change;draw();}
document.getElementById('fitting-left').addEventListener('click',()=>turn(-Math.PI/4));
document.getElementById('fitting-right').addEventListener('click',()=>turn(Math.PI/4));
canvas.addEventListener('pointerdown',event=>{
  if(!event.isPrimary||event.button!==0)return;
  drag=event.clientX;canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove',event=>{
  if(drag===undefined||!event.isPrimary)return;
  turn((event.clientX-drag)*.018);drag=event.clientX;
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{drag=undefined;});
load();
