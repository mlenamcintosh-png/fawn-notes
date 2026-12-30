const toolsPanel = document.getElementById('resident-tools');
const phone = toolsPanel.querySelector('.resident-phone');
const number = document.getElementById('resident-phone-number');
const residentId = document.getElementById('resident-number');
const residentName = document.getElementById('resident-name');
const heading = document.getElementById('resident-phone-title');
const banking = document.getElementById('resident-wallet-app');
const messages = document.getElementById('resident-messages-app');
const wallet = document.getElementById('resident-wallet');
const messenger = document.getElementById('resident-messages');

const frame = document.createElement('div');
frame.className = 'profile-phone-top resident-device';
frame.innerHTML = `
  <img class="profile-phone-frame" src="decor/white-phone-template.webp" width="845" height="1536" alt="">
  <div class="fawn-device-screen resident-device-screen">
    <div class="resident-device-clock"><time></time><span data-device-date></span></div>
    <div class="resident-device-apps" aria-label="Resident phone apps"></div>
    <form class="resident-device-settings" hidden>
      <label>Phone name <input name="nickname" maxlength="30" placeholder="Your woodland phone"></label>
      <label>Wallpaper <select name="wallpaper"><option value="strawberry">Strawberry</option><option value="rose">Rose clouds</option><option value="fern">Fern green</option><option value="night">Twilight</option></select></label>
      <label>Accent colour <input name="accent" type="color" value="#975a79"></label>
      <button type="submit">Save appearance</button>
      <p role="status"></p>
    </form>
  </div>
  <button type="button" class="resident-device-home" aria-label="Return to home screen"></button>`;
phone.append(frame);
const screen = frame.querySelector('.resident-device-screen');
const apps = frame.querySelector('.resident-device-apps');
const settings = frame.querySelector('.resident-device-settings');
const note = settings.querySelector('[role=status]');
const clock = frame.querySelector('time');
const dateLine = frame.querySelector('[data-device-date]');
const time = new Intl.DateTimeFormat('en-BB',{timeZone:'America/Barbados',hour:'numeric',minute:'2-digit'});
const date = new Intl.DateTimeFormat('en-BB',{timeZone:'America/Barbados',weekday:'short',month:'short',day:'numeric'});
const wallpapers = {
  strawberry:'url("decor/strawberry-wallpaper.webp")',
  rose:'radial-gradient(at 15% 15%,#fff5fb,transparent 65%),linear-gradient(150deg,#e9b9ce,#f8deec)',
  fern:'radial-gradient(at 15% 15%,#f6f5da,transparent 65%),linear-gradient(150deg,#b6c7a2,#e3ebd0)',
  night:'radial-gradient(at 20% 16%,#e7dbff,transparent 65%),linear-gradient(150deg,#a297bd,#c4bbdd)'
};
const defaults = {nickname:'',wallpaper:'strawberry',accent:'#975a79'};
let account = '', preferences = {...defaults};

function phoneApp(control,icon,title){
  control.replaceChildren();
  const picture = document.createElement('img');
  picture.src = 'decor/'+icon;
  picture.alt = '';
  control.append(picture,document.createTextNode(title));
  apps.append(control);
}
phoneApp(banking,'app-wrapped.webp','Banking');
phoneApp(messages,'app-jelly.webp','Messages');
const mail = document.createElement('a');
mail.href = '#petal-post';
mail.addEventListener('click',()=>document.querySelector('[data-petal-open="letters"]')?.click());
phoneApp(mail,'app-cake.webp','Petal Post');
const personalize = document.createElement('button');
personalize.type = 'button';
personalize.setAttribute('aria-expanded','false');
phoneApp(personalize,'app-swirl.webp','Customize');
screen.querySelector('.resident-device-clock').after(number);
screen.append(wallet,messenger);
function hideSettings(){
  settings.hidden = true;
  personalize.setAttribute('aria-expanded','false');
}
function home(){
  hideSettings();
  wallet.hidden = true;
  messenger.hidden = true;
  banking.setAttribute('aria-expanded','false');
  messages.setAttribute('aria-expanded','false');
  screen.scrollTop = 0;
}
banking.addEventListener('click',hideSettings);
messages.addEventListener('click',hideSettings);
frame.querySelector('.resident-device-home').addEventListener('click',home);
personalize.addEventListener('click',()=>{
  const opening = settings.hidden;
  home();
  if(opening){
    settings.hidden = false;
    personalize.setAttribute('aria-expanded','true');
    settings.elements.nickname.focus();
  }
});
function updateClock(){
  const now=new Date();
  clock.textContent=time.format(now);
  clock.dateTime=now.toISOString();
  dateLine.textContent=date.format(now);
}
updateClock();
setInterval(updateClock,15000);
function applyAppearance(){
  const {nickname,wallpaper,accent}=preferences;
  settings.elements.nickname.value=nickname;
  settings.elements.wallpaper.value=wallpaper;
  settings.elements.accent.value=accent;
  heading.textContent=nickname || (residentName.textContent.trim() ? residentName.textContent.trim()+'’s phone' : 'Your woodland phone');
  screen.style.setProperty('--resident-wallpaper',wallpapers[wallpaper]);
  frame.style.setProperty('--resident-accent',accent);
}
function syncPhone(){
  const id=residentId.textContent.trim();
  const next=!toolsPanel.hidden && /^PCW-[0-9]+$/.test(id)?id:'';
  if(next!==account){
    account=next;
    home();
    note.textContent='';
    preferences={...defaults};
    try {
      const saved=account?JSON.parse(localStorage.getItem('fawn-phone-appearance:'+account)):null;
      if(saved){
        if(typeof saved.nickname==='string')preferences.nickname=saved.nickname.slice(0,30);
        if(Object.hasOwn(wallpapers,saved.wallpaper))preferences.wallpaper=saved.wallpaper;
        if(/^#[0-9a-f]{6}$/i.test(saved.accent))preferences.accent=saved.accent;
      }
    }catch{}
  }
  applyAppearance();
}
settings.addEventListener('submit',event=>{
  event.preventDefault();
  if(!account||toolsPanel.hidden)return;
  preferences=Object.fromEntries(new FormData(settings));
  preferences.nickname=preferences.nickname.trim().slice(0,30);
  applyAppearance();
  try {
    localStorage.setItem('fawn-phone-appearance:'+account,JSON.stringify(preferences));
    note.textContent='Appearance saved in this browser.';
  }catch {note.textContent='Appearance couldn’t be saved in this browser.';}
});
new MutationObserver(syncPhone).observe(toolsPanel,{attributes:true,attributeFilter:['hidden']});
for(const source of [residentId,residentName]){
  new MutationObserver(syncPhone).observe(source,{childList:true,characterData:true,subtree:true});
}
syncPhone();
const style=document.createElement('style');
style.textContent=`
#resident-tools .resident-phone {box-sizing:border-box;max-width:25rem;width:100%;min-height:0;padding:.65rem;background:#fff7fb;border:1px solid #dfb1ca;}
#resident-tools .resident-device {max-width:24rem;margin:auto;}
#resident-tools .resident-device-screen {background:var(--resident-wallpaper) center/cover;color:#542c43;padding:clamp(.25rem,2vw,.6rem);scrollbar-width:thin;}
#resident-tools .resident-device-screen [hidden]{display:none!important}
#resident-tools .resident-device-clock{display:grid;gap:.1rem;text-align:center;background:#fff8fbc9;border-radius:.45rem;padding:.3rem;font-size:clamp(.65rem,4.5cqw,.9rem)}
#resident-tools .resident-device-clock time{font-size:1.35em;font-weight:700}
#resident-tools #resident-phone-number{font-size:clamp(.59rem,4.6cqw,.85rem);background:#fff8fbe0;border-radius:.35rem;margin:.28rem 0;padding:.2rem;overflow-wrap:anywhere}
#resident-tools .resident-device-apps{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.2rem;margin:.15rem 0}
#resident-tools .resident-device-apps :is(button,a){display:grid;justify-items:center;gap:.15rem;align-content:start;min-width:0;margin:0;padding:.15rem;border:0;background:#fff5fbcc;border-radius:.4rem;color:#593249;text-decoration:none;box-shadow:none;font:inherit;font-size:clamp(.55rem,5cqw,.8rem);line-height:1.15;text-align:center}
#resident-tools .resident-device-apps img{width:min(75%,2rem);height:auto;aspect-ratio:1;object-fit:contain}
#resident-tools .resident-device-home{position:absolute;left:43.6%;top:85.1%;width:12.9%;height:7.2%;margin:0;padding:0;border:0;border-radius:50%;background:transparent;box-shadow:none}
#resident-tools .resident-device-home:focus-visible{outline:2px solid var(--resident-accent);outline-offset:1px}
#resident-tools .resident-device-settings,#resident-tools .resident-device-screen :is(#resident-wallet,#resident-messages){background:#fff6fa;border:1px solid var(--resident-accent);border-radius:.45rem;margin:.4rem 0;padding:.35rem;text-align:left;font-size:clamp(.64rem,5cqw,.84rem);overflow-wrap:anywhere}
#resident-tools .resident-device-screen :is(label,form){display:grid;gap:.2rem}
#resident-tools .resident-device-screen :is(input,textarea,select){box-sizing:border-box;width:100%;min-width:0;font:inherit}
#resident-tools .resident-device-settings input[type=color]{height:1.5rem}
#resident-tools .resident-device-settings button{background:var(--resident-accent);color:white;font-size:inherit}
`;
document.head.append(style);
