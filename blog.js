const categories = ['Everyday', 'Creative', 'Faith', 'Study'];
const samples = [
  {id:'sample-creative', category:'Creative', title:'Turning a photo into a tiny character', body:'Start with a photo you like and choose the detail that makes the person instantly recognizable. It might be their glasses, their hair, or the way they tilt their head.\n\nSketch a big head and a small body. Keep that one favorite detail, simplify the folds in the clothes, then try a tiny expression with just a few lines.'},
  {id:'sample-faith', category:'Faith', title:'A Sunday thought on gratitude', body:'Job 1:21 makes room for a hard question. What does gratitude sound like when the thing you’re thankful for has been taken away?\n\nJob tears his robe before he worships. I want to sit with that order for a while. There is room for grief and worship in the same moment.'},
  {id:'sample-study', category:'Study', title:'A tiny microscope note', body:'Magnification is image size divided by actual size. Put both sizes in the same unit first.\n\nIf a drawing is 4 cm long and the real cell is 10 μm, turn 4 cm into 40,000 μm. Divide 40,000 by 10 and the drawing is magnified 4,000 times.'},
];
const storageKey = 'fawn-notes-entries-v1';
let notes = publishedFawn.notes;
let storageAvailable = true;
try {
  if (ownerPreview) notes = JSON.parse(localStorage.getItem(storageKey) || JSON.stringify(notes));
  if (!Array.isArray(notes)) throw new Error('Invalid saved entries');
} catch {
  notes = [];
  storageAvailable = false;
}
let activeCategory = 'All';
let currentEntry;
let editingId;
const entries = document.querySelector('#entries');
const filters = document.querySelector('#filters');
const reader = document.querySelector('#reader');
const editor = document.querySelector('#editor');
const form = document.querySelector('#note-form');
const editButton = document.querySelector('#edit');
const error = document.querySelector('#error');

function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function openEntry(entry) {
  currentEntry = entry;
  document.querySelector('#read-category').textContent = entry.category + (samples.includes(entry) ? ' · Starter post' : '');
  document.querySelector('#read-title').textContent = entry.title;
  document.querySelector('#read-body').replaceChildren(
    ...entry.body.split(/\n[\t ]*\n/).map(paragraph => element('p', paragraph))
  );
  editButton.hidden = !ownerPreview || samples.includes(entry);
  reader.showModal();
}

function renderEntries() {
  const visible = [...notes, ...samples].filter(entry => activeCategory === 'All' || activeCategory === entry.category);
  entries.replaceChildren();
  if (!visible.length) {
    entries.append(element('p', 'No notes here yet.'));
    return;
  }
  for (const entry of visible) {
    const card = element('article', '', 'entry');
    card.dataset.category = entry.category;
    const excerpt = entry.body.split('\n')[0];
    const button = element('button', 'Read entry');
    button.type = 'button';
    button.setAttribute('aria-label', 'Read ' + entry.title);
    button.addEventListener('click', () => openEntry(entry));
    card.append(
      element('p', entry.category + (samples.includes(entry) ? ' · Starter post' : ''), 'eyebrow'),
      element('h3', entry.title),
      element('p', excerpt.length > 118 ? excerpt.slice(0, 118).trimEnd() + '…' : excerpt, 'excerpt'),
      button
    );
    entries.append(card);
  }
}

function selectCategory(category) {
  activeCategory = category;
  for (const button of filters.children) {
    button.setAttribute('aria-pressed', String(button.textContent === category));
  }
  renderEntries();
}

for (const category of ['All', ...categories]) {
  const button = element('button', category);
  button.type = 'button';
  button.addEventListener('click', () => selectCategory(category));
  filters.append(button);
}

function openEditor(entry) {
  if (!ownerPreview) return;
  form.reset();
  editingId = entry?.id;
  document.querySelector('#editor-title').textContent = editingId ? 'Edit note' : 'Write a note';
  if (entry) {
    form.elements.title.value = entry.title;
    form.elements.category.value = entry.category;
    form.elements.body.value = entry.body;
  }
  error.textContent = '';
  editor.showModal();
  form.elements.title.focus();
}

document.querySelector('#write').addEventListener('click', () => openEditor());
document.querySelector('#cancel').addEventListener('click', () => editor.close());
editButton.addEventListener('click', () => {
  reader.close();
  openEditor(currentEntry);
});
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!ownerPreview) return;
  const data = new FormData(form);
  const title = data.get('title').trim();
  const body = data.get('body').trim();
  if (!title || !body) {
    error.textContent = 'Add both a title and an entry before saving.';
    return;
  }
  const entry = {id:editingId || crypto.randomUUID(), title, category:data.get('category'), body};
  const updated = editingId ? notes.map(note => note.id === editingId ? entry : note) : [entry, ...notes];
  try {
    if (!storageAvailable) throw new Error('Storage unavailable');
    localStorage.setItem(storageKey, JSON.stringify(updated));
  } catch {
    error.textContent = 'This browser couldn’t save your note. Your text is still here.';
    return;
  }
  notes = updated;
  editor.close();
  selectCategory(entry.category);
  document.querySelector('#journal').scrollIntoView();
});

selectCategory('All');

const welcomeDialog = document.querySelector('#welcome-dialog');
const settingsDialog = document.querySelector('#settings-dialog');
const skipWelcome = document.querySelector('#skip-welcome');
const showWelcome = document.querySelector('#show-welcome');
const storageMessage = document.querySelector('#welcome-storage-message');
const welcomeKey = 'fawn-notes-hide-welcome';
let hideWelcome = false;

try {
  hideWelcome = localStorage.getItem(welcomeKey) === 'true';
} catch {
  storageMessage.textContent = 'This browser could not load your preference.';
}

function setWelcomePreference(hidden) {
  hideWelcome = hidden;
  skipWelcome.checked = hidden;
  showWelcome.checked = !hidden;
  try {
    localStorage.setItem(welcomeKey, String(hidden));
    storageMessage.textContent = 'This preference is saved in this browser.';
  } catch {
    storageMessage.textContent = 'This browser could not save your preference for next time.';
  }
}

skipWelcome.checked = hideWelcome;
showWelcome.checked = !hideWelcome;
skipWelcome.addEventListener('change', () => setWelcomePreference(skipWelcome.checked));
showWelcome.addEventListener('change', () => setWelcomePreference(!showWelcome.checked));
document.querySelector('#settings-button').addEventListener('click', () => settingsDialog.showModal());
const terms = document.getElementById('terms-dialog');
const termsKey = 'fawn-house-rules-1';
let acceptedTerms = false;
try { acceptedTerms = localStorage.getItem(termsKey) === 'true'; } catch {}
const termsForm = document.getElementById('terms-accept-form');
const termsClose = document.getElementById('terms-close');
function setupTerms() {
  termsClose.hidden = !acceptedTerms;
  termsForm.hidden = acceptedTerms;
}
setupTerms();
terms.addEventListener('cancel', event => { if (!acceptedTerms) event.preventDefault(); });
termsForm.addEventListener('submit', event => {
  event.preventDefault();
  acceptedTerms = true;
  setupTerms();
  try { localStorage.setItem(termsKey,'true'); } catch {}
  terms.addEventListener('close', () => {
    if (!hideWelcome && !welcomeDialog.open) welcomeDialog.showModal();
  }, {once:true});
  terms.close();
});
if (!acceptedTerms) terms.showModal();
else if (!hideWelcome) welcomeDialog.showModal();


