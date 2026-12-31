const extras = document.getElementById('resident-extras');
const residentNumber = document.getElementById('resident-number');
const section = document.getElementById('new-leaf');
if (section) {
section.innerHTML = `
  <header class="new-leaf-heading">
    <h2 id="new-leaf-title" tabindex="-1">My New Leaf</h2>
    <p>2027 · Personal planner</p>
  </header>
  <div class="leaf-gate">Sign in and set up your Resident ID to open your planner. <a href="#my-space">Go to My Space</a></div>
  <div class="leaf-dashboard" hidden>
  <article class="leaf-today"><h3>Today’s checklist</h3><ul></ul><form><label for="leaf-task">New task</label><div><input id="leaf-task" maxlength="160" required><button type="submit">Add</button></div></form><p class="leaf-task-status" role="status"></p></article>
  <div class="leaf-work"><h3>My workspaces</h3>
  <div class="new-leaf-folders" aria-label="Planner folders"></div>
  <div class="new-leaf-page" hidden>
    <button type="button" class="new-leaf-back">‹ All folders</button>
    <h4></h4>
    <label for="new-leaf-notes">Notes</label>
    <textarea id="new-leaf-notes" rows="7" maxlength="12000"></textarea>
    <p class="new-leaf-status" role="status"></p>
  </div>
  <p class="new-leaf-storage">Your notes are saved to this browser for your Resident ID.</p></div></div>`;

const style = document.createElement('style');
style.textContent = `
#new-leaf {--leaf-ink:#503344;--leaf-line:#dfc1c6;padding:clamp(.8rem,3vw,1.35rem);color:var(--leaf-ink);background:linear-gradient(150deg,#fff4f6,#faf0e3);border:1px solid var(--leaf-line);border-radius:.95rem;overflow:hidden}
#new-leaf [hidden]{display:none!important}
#new-leaf .new-leaf-heading{margin-bottom:1rem;padding-bottom:.7rem;border-bottom:1px solid var(--leaf-line)}
#new-leaf .new-leaf-heading h3{font-family:Fraunces,Georgia,serif;font-size:clamp(1.35rem,4vw,2rem);margin:.1rem 0}
#new-leaf .new-leaf-heading h3 span{font:inherit;font-size:.58em;color:#8b5269;margin-left:.35rem}
#new-leaf .new-leaf-heading p,#new-leaf .new-leaf-storage{margin:.3rem 0 0;font-size:.82rem}
#new-leaf .new-leaf-folders{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(.4rem,2vw,.85rem)}
#new-leaf .new-leaf-folder{background:none;color:inherit;box-shadow:none;border:0;min-width:0;display:grid;justify-items:center;gap:.4rem;padding:.35rem;text-align:center;cursor:pointer;font:inherit;font-weight:700;font-size:.85rem;min-height:44px}
#new-leaf .new-leaf-folder:focus-visible,#new-leaf .new-leaf-back:focus-visible{outline:2px solid #975a79;outline-offset:3px}
#new-leaf .new-leaf-tab{position:relative;width:100%;max-width:10rem;aspect-ratio:1.62;display:block;margin-top:.6rem;isolation:isolate;transition:transform .18s ease}
#new-leaf .new-leaf-tab::before{content:"";position:absolute;top:-.5rem;left:0;width:49%;height:.7rem;background:var(--folder-edge);border-radius:.32rem .6rem 0 0;z-index:-1}
#new-leaf .new-leaf-tab::after{content:"";position:absolute;inset:0;border:1px solid var(--folder-edge);border-radius:.24rem .46rem .46rem .46rem;background:var(--folder-pattern);box-shadow:0 .2rem 0 var(--folder-edge),0 .4rem .55rem #6749562a,inset 0 1px 2px #ffffffb0}
#new-leaf .new-leaf-folder:hover .new-leaf-tab{transform:translateY(-3px) rotate(-2deg)}
#new-leaf [data-folder=today]{--folder-edge:#b77d9a;--folder-pattern:radial-gradient(ellipse at center,#a74d77 0 13%,transparent 15%) 0 0/13px 13px,radial-gradient(ellipse at center,#d186a9 0 23%,transparent 26%) 6px 6px/13px 13px,#f0bacb}
#new-leaf [data-folder=money]{--folder-edge:#819572;--folder-pattern:repeating-linear-gradient(90deg,#8da38139 0 3px,transparent 3px 9px),repeating-linear-gradient(0deg,#6f8a681f 0 3px,transparent 3px 9px),#c7d4af}
#new-leaf [data-folder=career]{--folder-edge:#78485f;--folder-pattern:repeating-linear-gradient(5deg,#a56984 0 1px,transparent 1px 12px),repeating-linear-gradient(91deg,#ad7286 0 1px,transparent 1px 16px),#885269}
#new-leaf [data-folder=home]{--folder-edge:#b59773;--folder-pattern:radial-gradient(ellipse at center,#956d53 0 15%,transparent 17%) 0 0/12px 13px,radial-gradient(ellipse at center,#b68868 0 18%,transparent 20%) 6px 6px/12px 13px,#efd9b5}
#new-leaf .new-leaf-page{background:#fffbf3;border:1px solid var(--leaf-line);border-radius:.6rem;padding:.75rem}
#new-leaf .new-leaf-page h4{font-family:Fraunces,Georgia,serif;margin:.65rem 0}
#new-leaf .new-leaf-page label{display:block;font-weight:600;font-size:.82rem;margin-bottom:.25rem}
#new-leaf textarea{display:block;box-sizing:border-box;width:100%;resize:vertical;min-height:8rem;border:1px solid #c7a8b6;border-radius:.4rem;background:#fffdf8;color:#503344;padding:.55rem;line-height:1.55}
#new-leaf .new-leaf-status{min-height:1.25em;margin:.35rem 0 0;font-size:.8rem}
#new-leaf .new-leaf-storage{margin-top:.85rem;color:#71485b}
@media(max-width:520px){#new-leaf .new-leaf-folders{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(prefers-reduced-motion:reduce){#new-leaf .new-leaf-tab{transition:none}}
`;
style.textContent += `
#new-leaf {background:#f7f1e6;color:#392b29;max-width:72rem;margin-inline:auto;padding:clamp(1rem,4vw,3rem);border-color:#d8c9b4}
#new-leaf .new-leaf-heading {background:#572b3a;color:#fff8ec;padding:clamp(1rem,4vw,2.5rem);border-radius:1rem 1rem .3rem .3rem;border-bottom:4px solid #a8ab79}
#new-leaf .new-leaf-heading h2 {font:clamp(2rem,6vw,4rem)/1.1 Georgia,serif;margin:0;color:inherit}
#new-leaf .leaf-dashboard {display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:1.4rem;align-items:start}
#new-leaf .leaf-today {background:#e5e8d7;border-left:4px solid #79825e;padding:1rem;border-radius:.4rem;box-shadow:0 6px 16px #392b2915}
#new-leaf .leaf-today h3,#new-leaf .leaf-work>h3 {font:1.35rem Georgia,serif;margin:0 0 .9rem}
#new-leaf .leaf-today ul {padding:0;list-style:none}
#new-leaf .leaf-today li {border-bottom:1px solid #bfc4af;padding:.5rem 0;overflow-wrap:anywhere}
#new-leaf .leaf-today input[type=checkbox] {width:auto;margin-right:.5rem}
#new-leaf .leaf-today form div {display:flex;gap:.35rem}
#new-leaf #leaf-task {min-width:0;width:100%}
#new-leaf .leaf-task-status:empty {display:none}
#new-leaf .new-leaf-folder {--folder-edge:#89765d;--folder-pattern:repeating-linear-gradient(135deg,#ffffff32 0 2px,transparent 2px 10px),#dac7ab}
#new-leaf [data-folder=study] {--folder-edge:#637764;--folder-pattern:repeating-linear-gradient(130deg,#afc4a5 0 2px,transparent 2px 10px),#91a88a}
#new-leaf [data-folder=goals] {--folder-edge:#87652f;--folder-pattern:radial-gradient(circle,#fff1b6 1px,transparent 2px) 0 0/9px 9px,#cfad61}
#new-leaf [data-folder=wellness] {--folder-edge:#706487;--folder-pattern:repeating-linear-gradient(90deg,#fff4 0 2px,transparent 2px 8px),#baa8cc}
#new-leaf [data-folder=travel] {--folder-edge:#49697a;--folder-pattern:repeating-linear-gradient(-35deg,#fff4 0 2px,transparent 2px 10px),#8cb3be}
@media(max-width:760px){#new-leaf .leaf-dashboard{grid-template-columns:1fr}}
`;
document.head.append(style);

const folders = new Map([['today','Today'],['money','Money'],['career','Career'],['home','Home & Chores'],['study','Studies'],['goals','Goals'],['wellness','Wellness'],['travel','Travel']]);
const shelf = section.querySelector('.new-leaf-folders');
const page = section.querySelector('.new-leaf-page');
const notes = section.querySelector('textarea');
const status = section.querySelector('.new-leaf-status');
let activeFolder = '';
let activeResident = '';
const drafts = new Map();

function residentId(){
  const id=residentNumber.textContent.trim();
  return !extras.hidden && /^PCW-[0-9]+$/.test(id) ? id : '';
}
function storageKey(id,key){return 'fawn-new-leaf-2027:'+id+':'+key;}
for(const [key,label] of folders){
  const button=document.createElement('button');
  button.type='button';
  button.className='new-leaf-folder';
  button.dataset.folder=key;
  const tab=document.createElement('span');
  tab.className='new-leaf-tab';
  tab.setAttribute('aria-hidden','true');
  button.append(tab,document.createTextNode(label));
  button.addEventListener('click',()=>openFolder(key));
  shelf.append(button);
}
function openFolder(key){
  activeResident=residentId();
  if(!activeResident)return;
  activeFolder=key;
  const id=storageKey(activeResident,key);
  let value=drafts.get(id);
  let unavailable=false;
  if(value===undefined){
    try{value=localStorage.getItem(id);}
    catch{unavailable=true;}
  }
  notes.value=value??'';
  page.querySelector('h4').textContent=folders.get(key);
  status.textContent=unavailable?'This browser is blocking local saves.':'';
  shelf.hidden=true;
  page.hidden=false;
  notes.focus();
}
function closeFolder(restoreFocus){
  const previous=activeFolder;
  activeFolder='';
  page.hidden=true;
  notes.value='';
  status.textContent='';
  shelf.hidden=false;
  if(restoreFocus && previous)shelf.querySelector('[data-folder="'+previous+'"]')?.focus();
}
notes.addEventListener('input',()=>{
  const id=residentId();
  if(!id||id!==activeResident||!activeFolder)return;
  const key=storageKey(id,activeFolder);
  drafts.set(key,notes.value);
  try{
    localStorage.setItem(key,notes.value);
    status.textContent='Saved';
  }catch{
    status.textContent='Unable to save in this browser.';
  }
});
page.querySelector('.new-leaf-back').addEventListener('click',()=>closeFolder(true));
function syncResident(){
  const id=residentId();
  section.querySelector(".leaf-dashboard").hidden = !id;
  section.querySelector(".leaf-gate").hidden = Boolean(id);
  if(id!==activeResident){
    drafts.clear();
    activeResident=id;
    closeFolder(false);
    loadTasks(id);
  }
}
new MutationObserver(syncResident).observe(extras,{attributes:true,attributeFilter:['hidden']});
new MutationObserver(syncResident).observe(residentNumber,{childList:true,characterData:true,subtree:true});

const taskList=section.querySelector('.leaf-today ul');
const taskForm=section.querySelector('.leaf-today form');
const taskStatus=section.querySelector('.leaf-task-status');
const taskDate=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Barbados',dateStyle:'short'}).format(new Date());
let tasks=[];
function loadTasks(id){
  tasks=[];
  taskForm.reset();
  taskStatus.textContent='';
  if(id){
    try {
      const stored=JSON.parse(localStorage.getItem(storageKey(id,'checklist-'+taskDate)));
      if(Array.isArray(stored)) tasks=stored;
    } catch { taskStatus.textContent='Could not load saved tasks.'; }
  }
  renderTasks();
}
function renderTasks(){
  taskList.replaceChildren();
  if(!tasks.length){
    const empty=document.createElement('li');
    empty.textContent='Nothing on the list yet.';
    taskList.append(empty);
  }
  for(const task of tasks){
    const item=document.createElement('li');
    const label=document.createElement('label');
    const check=document.createElement('input');
    check.type='checkbox';
    check.checked=task.done;
    check.addEventListener('change',()=>{
      if(!activeResident||residentId()!==activeResident) return;
      task.done=check.checked;
      saveTasks();
    });
    label.append(check,document.createTextNode(task.text));
    item.append(label);
    taskList.append(item);
  }
}
function saveTasks(){
  try {
    localStorage.setItem(storageKey(activeResident,'checklist-'+taskDate),JSON.stringify(tasks));
    taskStatus.textContent='';
  } catch { taskStatus.textContent='Could not save tasks in this browser.'; }
}
taskForm.addEventListener('submit',event=>{
  event.preventDefault();
  if(!activeResident||residentId()!==activeResident) return;
  const text=taskForm.querySelector('input').value.trim();
  if(!text) return;
  tasks.push({text,done:false});
  saveTasks();
  taskForm.reset();
  renderTasks();
});
syncResident();

}
