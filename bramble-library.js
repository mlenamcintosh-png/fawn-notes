(() => {
  const id = name => document.getElementById(name);
  const create = (tag,text) => {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    return el;
  };
  const form = id('bramble-task-form');
  const search = id('bramble-search');
  const chips = [...document.querySelectorAll('[data-bramble-course]')];
  const courses = chips.map(button=>button.dataset.brambleCourse);
  const panelButtons = [...document.querySelectorAll('[data-bramble-panel]')];
  const panels = [...document.querySelectorAll('[data-bramble-view]')];
  const dateKey = new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Barbados',year:'numeric',month:'2-digit',day:'2-digit'});
  const dayLabel = new Intl.DateTimeFormat('en-BB',{month:'short',day:'numeric',timeZone:'UTC'});
  const monthLabel = new Intl.DateTimeFormat('en-BB',{month:'long',year:'numeric',timeZone:'UTC'});
  const storageKey = 'fawn-bramble-checklist-v1';
  const prefsKey = 'fawn-bramble-study-prefs-v1';
  let active = '';
  let tasks = [];
  let prefs = {};
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved)) tasks = saved.filter(item=>item && typeof item.id==='string'
      && typeof item.title==='string' && courses.includes(item.course) && typeof item.done==='boolean');
    const settings = JSON.parse(localStorage.getItem(prefsKey));
    if (settings && typeof settings==='object') prefs=settings;
  } catch {}
  function store(key,value) {
    try { localStorage.setItem(key,JSON.stringify(value)); return true; } catch { return false; }
  }
  function saveTasks(){
    id('bramble-task-status').textContent=store(storageKey,tasks)
      ? 'Your assignments stay in this browser.' : 'Changes last until you leave this page.';
  }
  function showPanel(name) {
    for (const panel of panels) panel.hidden=panel.id!=='bramble-panel-'+name && !(name==='study' && panel.id==='bramble-panel-courses');
    for (const button of panelButtons) button.setAttribute('aria-pressed',String(button.dataset.bramblePanel===name));
  }
  for (const button of panelButtons) button.addEventListener('click',()=>showPanel(button.dataset.bramblePanel));
  id('bramble-open-tasks').addEventListener('click',()=>{showPanel('tasks');form.elements.title.focus();});

  const getToday = () => dateKey.format();
  let month = new Date(getToday()+'T12:00:00Z');
  function dueText(due) { return dayLabel.format(new Date(due+'T12:00:00Z')); }
  function renderCalendar() {
    const year=month.getUTCFullYear(), which=month.getUTCMonth();
    const first=new Date(Date.UTC(year,which,1));
    const last=new Date(Date.UTC(year,which+1,0)).getUTCDate();
    const entries=[];
    for (const label of ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']) entries.push(create('li',label));
    for (let i=0;i<first.getUTCDay();i++) entries.push(create('li'));
    for (let day=1;day<=last;day++) {
      const date=new Date(Date.UTC(year,which,day)).toISOString().slice(0,10);
      const tile=create('li');
      if (date===getToday()) tile.dataset.today='';
      tile.append(create('strong',day));
      for (const task of tasks.filter(task=>task.due===date)) {
        const text=create('small',task.title);
        if (task.done) text.dataset.done='';
        tile.append(text);
      }
      entries.push(tile);
    }
    id('bramble-month-title').textContent=monthLabel.format(first);
    id('bramble-calendar').replaceChildren(...entries);
  }
  for (const [name,offset] of [['bramble-month-prev',-1],['bramble-month-next',1]]) {
    id(name).addEventListener('click',()=>{ month=new Date(Date.UTC(month.getUTCFullYear(),month.getUTCMonth()+offset,1));renderCalendar(); });
  }

  function renderGroup(target,label,group,heading,focusId) {
    id(label).textContent=heading+' · '+group.length;
    const nodes=group.map(task=>{
      const row=create('li'), label=create('label'), check=create('input');
      check.type='checkbox';check.checked=task.done;
      check.addEventListener('change',()=>{
        task.done=check.checked;saveTasks();render(task.id);
      });
      const text=create('span',task.title);
      if (task.due) text.append(create('small','Due '+dueText(task.due)));
      label.append(check,text);
      const remove=create('button','×');
      remove.type='button';
      remove.setAttribute('aria-label','Remove '+task.title);
      remove.addEventListener('click',()=>{tasks=tasks.filter(item=>item.id!==task.id);saveTasks();render();id('bramble-open-tasks').focus();});
      row.append(label,remove);
      if(focusId===task.id) setTimeout(()=>check.focus(),0);
      return row;
    });
    id(target).replaceChildren(...(nodes.length?nodes:[create('li','None')]));
  }
  function render(focusId) {
    const complete=tasks.filter(task=>task.done).length;
    const percent=tasks.length?Math.round(100*complete/tasks.length):0;
    id('bramble-progress').style.setProperty('--done',percent+'%');
    id('bramble-percent').textContent=percent+'%';
    id('bramble-progress-count').textContent=complete+' of '+tasks.length+' complete';
    for(const chip of chips){
      const course=chip.dataset.brambleCourse;
      const group=tasks.filter(task=>task.course===course);
      chip.setAttribute('aria-pressed',String(course===active));
      chip.querySelector('small').textContent=group.length?group.filter(task=>task.done).length+' of '+group.length+' complete':'No assignments yet';
    }
    id('bramble-clear-filter').hidden=!active;
    const query=search.value.trim().toLowerCase();
    const matches=tasks.filter(task=>(!active||active===task.course)&&(task.title+' '+task.course).toLowerCase().includes(query))
      .sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999'));
    const today=getToday();
    renderGroup('bramble-late','bramble-late-label',matches.filter(task=>!task.done&&task.due&&task.due<today),'Overdue',focusId);
    renderGroup('bramble-tasks','bramble-todo-label',matches.filter(task=>!task.done&&(!task.due||task.due>=today)),'To do',focusId);
    renderGroup('bramble-done','bramble-done-label',matches.filter(task=>task.done),'Done',focusId);
    renderCalendar();
  }
  for(const chip of chips) chip.addEventListener('click',()=>{
    active=active===chip.dataset.brambleCourse?'':chip.dataset.brambleCourse;
    if(active) form.elements.course.value=active;
    render();
  });
  search.addEventListener('input',()=>render());
  id('bramble-clear-filter').addEventListener('click',()=>{active='';render();});
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const title=form.elements.title.value.trim(), course=form.elements.course.value;
    if(!title || !courses.includes(course)) return;
    tasks.push({id:crypto.randomUUID(),title,course,done:false,due:form.elements.due.value});
    form.elements.title.value='';
    form.elements.due.value='';
    search.value='';
    if(active) active=course;
    saveTasks();
    render();
  });

  function field(name,fallback='') {const node=id(name);node.value=prefs[name]??fallback;return node;}
  function remember(control) {
    if(!control.checkValidity()) return;
    prefs[control.id]=control.value;
    store(prefsKey,prefs);
  }
  for(const name of ['bramble-gpa-current','bramble-gpa-total']) {
    const gpa=field(name);
    gpa.addEventListener('change',()=>{if(gpa.checkValidity()) remember(gpa);});
  }
  const notes=field('bramble-personal-notes');
  id('bramble-save-note').addEventListener('click',()=>{
    prefs[notes.id]=notes.value;
    id('bramble-note-status').textContent=store(prefsKey,prefs)?'Notes saved in this browser.':'Couldn’t save notes in this browser.';
  });

  const focus=field('bramble-focus-min',25), rest=field('bramble-break-min',5), phase=id('bramble-phase');
  const timerStart=id('bramble-timer-start'), timerStatus=id('bramble-timer-status');
  let deadline=0, timer=0, remaining=0;
  function duration() {
    const control=phase.value==='focus'?focus:rest;
    return Math.min(180,Math.max(1,Number(control.value)|| (phase.value==='focus'?25:5)))*60000;
  }
  function paintTimer() {
    if(deadline) {
      remaining=Math.max(0,deadline-Date.now());
      if(!remaining) {
        clearInterval(timer);deadline=0;timerStart.textContent='Start';
        timerStatus.textContent=phase.value==='focus'?'Focus session finished.':'Break finished.';
      }
    }
    const seconds=Math.ceil(remaining/1000);
    id('bramble-time').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  }
  function resetTimer() {
    clearInterval(timer);deadline=0;remaining=duration();timerStart.textContent='Start';timerStatus.textContent='';paintTimer();
  }
  timerStart.addEventListener('click',()=>{
    if(deadline){
      remaining=Math.max(0,deadline-Date.now());clearInterval(timer);deadline=0;timerStart.textContent='Resume';paintTimer();return;
    }
    if(!remaining) remaining=duration();
    deadline=Date.now()+remaining;timerStatus.textContent='';timerStart.textContent='Pause';
    timer=setInterval(paintTimer,250);paintTimer();
  });
  id('bramble-timer-reset').addEventListener('click',resetTimer);
  phase.addEventListener('change',resetTimer);
  for(const control of [focus,rest]) control.addEventListener('change',()=>{ remember(control);if(!deadline)resetTimer();});
  resetTimer();

  render();

  const shelf=id('bookshelf-list');
  shelf.tabIndex=0;
  shelf.setAttribute('aria-label','Book review shelf');
  const back=id('bramble-books-prev'),next=id('bramble-books-next');
  function updateShelf(){
    const hasBooks=Boolean(shelf.querySelector('.bramble-book'));
    back.disabled=!hasBooks||shelf.scrollLeft<=2;
    next.disabled=!hasBooks||shelf.scrollLeft+shelf.clientWidth>=shelf.scrollWidth-2;
  }
  for(const [control,direction] of [[back,-1],[next,1]]) control.addEventListener('click',()=>{
    shelf.scrollBy({left:direction*Math.max(130,shelf.clientWidth*.7),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  });
  shelf.addEventListener('scroll',updateShelf,{passive:true});
  new ResizeObserver(updateShelf).observe(shelf);
  new MutationObserver(updateShelf).observe(shelf,{childList:true});
  updateShelf();
})();
