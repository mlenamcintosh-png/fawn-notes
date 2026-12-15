(() => {
  const id = name => document.getElementById(name);
  const form = id('bramble-task-form');
  const search = id('bramble-search');
  const list = id('bramble-tasks');
  const chips = [...document.querySelectorAll('[data-bramble-course]')];
  const courses = chips.map(button => button.dataset.brambleCourse);
  const storageKey = 'fawn-bramble-checklist-v1';
  let active = '';
  let tasks = [];
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved)) tasks = saved.filter(item => typeof item.id === 'string'
      && typeof item.title === 'string' && courses.includes(item.course) && typeof item.done === 'boolean');
  } catch {}
  function save() {
    try {
      localStorage.setItem(storageKey,JSON.stringify(tasks));
      id('bramble-task-status').textContent = 'Your checklist stays in this browser.';
    } catch { id('bramble-task-status').textContent = 'Changes will last until you leave this page.'; }
  }
  function render(focusId) {
    const complete = tasks.filter(task=>task.done).length;
    const percent = tasks.length ? Math.round(100*complete/tasks.length) : 0;
    id('bramble-progress').style.setProperty('--done',percent+'%');
    id('bramble-percent').textContent = percent+'%';
    id('bramble-progress-count').textContent = complete+' of '+tasks.length+' complete';
    for (const button of chips) {
      const course = button.dataset.brambleCourse;
      const group = tasks.filter(task=>task.course===course);
      button.setAttribute('aria-pressed',String(course===active));
      button.querySelector('small').textContent = group.length ? group.filter(task=>task.done).length+' of '+group.length+' complete' : 'No tasks yet';
    }
    id('bramble-clear-filter').hidden = !active;
    const text = search.value.trim().toLowerCase();
    const matches = tasks.filter(task => (!active || active === task.course)
      && (task.title+' '+task.course).toLowerCase().includes(text));
    list.replaceChildren();
    if (!matches.length) {
      const empty = document.createElement('li');
      empty.textContent = tasks.length ? 'No tasks match this view.' : 'Your study checklist is empty.';
      list.append(empty);
    }
    for (const task of matches) {
      const row = document.createElement('li');
      const label = document.createElement('label');
      const check = document.createElement('input');
      check.type = 'checkbox';
      check.checked = task.done;
      check.addEventListener('change', () => { task.done = check.checked; save(); render(task.id); });
      const title = document.createElement('span');
      title.textContent = task.title;
      label.append(check,title);
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.setAttribute('aria-label','Remove '+task.title);
      remove.textContent = '×';
      remove.addEventListener('click',()=>{ tasks = tasks.filter(item=>item.id!==task.id); save(); render(); form.elements.title.focus(); });
      row.append(label,remove);
      list.append(row);
      if (focusId===task.id) check.focus();
    }
  }
  for (const chip of chips) chip.addEventListener('click',()=>{
    active = active===chip.dataset.brambleCourse ? '' : chip.dataset.brambleCourse;
    if (active) form.elements.course.value = active;
    render();
  });
  search.addEventListener('input',()=>render());
  id('bramble-clear-filter').addEventListener('click',()=>{ active='';render(); });
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const title=form.elements.title.value.trim();
    if (!title) return;
    const course=form.elements.course.value;
    tasks.push({id:crypto.randomUUID(),title,course,done:false});
    form.elements.title.value='';
    search.value='';
    if (active && active!==course) active=course;
    save();
    render();
  });
  render();

  const shelf=id('bookshelf-list');
  shelf.tabIndex=0;
  shelf.setAttribute('aria-label','Book review shelf');
  const back=id('bramble-books-prev');
  const next=id('bramble-books-next');
  function updateShelf() {
    const hasBooks=Boolean(shelf.querySelector('.bramble-book'));
    back.disabled=!hasBooks || shelf.scrollLeft<=2;
    next.disabled=!hasBooks || shelf.scrollLeft+shelf.clientWidth>=shelf.scrollWidth-2;
  }
  for (const [control, direction] of [[back,-1],[next,1]]) {
    control.addEventListener('click',()=>shelf.scrollBy({left:direction*Math.max(130,shelf.clientWidth*.7),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
  }
  shelf.addEventListener('scroll',updateShelf,{passive:true});
  new ResizeObserver(updateShelf).observe(shelf);
  new MutationObserver(updateShelf).observe(shelf,{childList:true});
  updateShelf();
})();
