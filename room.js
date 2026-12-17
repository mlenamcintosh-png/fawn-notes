'use strict';

const byId = id => document.getElementById(id);
const pages = [...document.querySelectorAll('main > section')];

function showPage(focus = false) {
  const route = location.hash.slice(1);
  const newsSegments = {
    'news-station':'studio', 'news-weather':'weather', 'news-print':'print',
    'firefly-weather':'weather', 'fairy-magazine':'print'
  };
  const segment = Object.hasOwn(newsSegments,route) ? newsSegments[route] : '';
  const requested = segment ? 'news-station' : route === 'study' ? 'bramble-library' : route === 'bramble-library' ? 'bramble-greeting' : route;
  if (segment) {
    for (const panel of document.querySelectorAll('[data-news-segment]')) panel.hidden = panel.dataset.newsSegment !== segment;
    for (const tab of document.querySelectorAll('[data-news-link]')) {
      if (tab.dataset.newsLink === segment) tab.setAttribute('aria-current','page');
      else tab.removeAttribute('aria-current');
    }
  }
  const active = pages.find(page => page.id === requested) ?? pages[0];
  pages.forEach(page => { page.hidden = page !== active; });
  for (const link of document.querySelectorAll('.masthead nav a')) {
    if (link.hash === '#' + (active.id === 'bramble-greeting' ? 'bramble-library' : active.id)) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  if (focus) {
    const heading = (segment && active.querySelector('[data-news-segment]:not([hidden]) h3')) || active.querySelector('h1, h2');
    heading.tabIndex = -1;
    heading.focus({preventScroll:true});
    window.scrollTo(0, 0);
  }
}
window.addEventListener('hashchange', () => showPage(true));
showPage();
if (ownerPreview) document.querySelectorAll('[data-owner-only]').forEach(node => { node.hidden = false; });

const readRoom = (key, fallback) => {
  if (!ownerPreview && Object.hasOwn(publishedFawn, key)) return publishedFawn[key];
  try {
    return JSON.parse(localStorage.getItem('fawn-room-' + key)) ?? fallback;
  } catch {
    return fallback;
  }
};
function saveRoom(key, value, status) {
  if (!ownerPreview && Object.hasOwn(publishedFawn, key)) return false;
  try {
    localStorage.setItem('fawn-room-' + key, JSON.stringify(value));
    if (status) status.textContent = '';
    return true;
  } catch {
    if (status) status.textContent = 'Your browser couldn’t save this change. Storage may be full or unavailable.';
    return false;
  }
}

for (const id of ['welcome-terms', 'settings-terms']) {
  byId(id).addEventListener('click', () => byId('terms-dialog').showModal());
}

const settingsStatus = byId('welcome-storage-message');
for (const [id, attribute] of [['large-text', 'data-large-text'], ['quiet-patterns', 'data-soft-patterns']]) {
  const input = byId(id);
  input.checked = readRoom(id, false);
  document.documentElement.toggleAttribute(attribute, input.checked);
  input.addEventListener('change', () => {
    document.documentElement.toggleAttribute(attribute, input.checked);
    if (saveRoom(id, input.checked, settingsStatus)) settingsStatus.textContent = 'This preference is saved in this browser.';
  });
}

const today = () => {
  const date = new Date();
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(part => String(part).padStart(2, '0')).join('-');
};
const moodKey = {
  Amazing: ['✦', '#f4b9d0'],
  Good: ['☺', '#f7d7a8'],
  Okay: ['•', '#f5e9b6'],
  Sad: ['☂', '#cbdcf2'],
  Stressed: ['!', '#f2c4bc'],
  Overwhelmed: ['≈', '#e1c7e6'],
  Calm: ['☾', '#cee7d7'],
  Tired: ['z', '#ddd5ee'],
  Grateful: ['♡', '#f9dce8']
};
const legacyMoods = { Happy: 'Good', Excited: 'Amazing' };
let moodYear = Number(new Intl.DateTimeFormat('en', {
  year: 'numeric', timeZone: 'America/Barbados'
}).format());
const moodDateLabel = new Intl.DateTimeFormat('en', {
  month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC'
});

function moodColor(node, mood) {
  const [symbol, color] = moodKey[legacyMoods[mood] || mood] || ['•', '#eee0e7'];
  node.style.setProperty('--mood-color', color);
  return symbol;
}

function renderMoodSheet(container, items) {
  const dates = new Map();
  for (const item of items) if (!dates.has(item.date)) dates.set(item.date, item);
  const years = element('div', '', 'mood-year');
  const year = element('strong', String(moodYear));
  year.setAttribute('aria-live', 'polite');
  for (const [offset, label, arrow] of [[-1, 'Previous year', '‹'], [1, 'Next year', '›']]) {
    const button = element('button', arrow);
    button.type = 'button';
    button.setAttribute('aria-label', label);
    button.addEventListener('click', () => {
      moodYear += offset;
      renderCollection('moods');
      container.querySelector('[aria-label="' + label + '"]').focus();
    });
    years.append(button);
    if (offset === -1) years.append(year);
  }

  const sheet = element('div', '', 'mood-sheet');
  const scroll = element('div', '', 'mood-scroll');
  scroll.tabIndex = 0;
  scroll.setAttribute('role', 'region');
  scroll.setAttribute('aria-label', 'Yearly mood grid');
  const table = element('table', '', 'mood-table');
  table.setAttribute('aria-label', 'Mood tracker for ' + moodYear);
  const datesRow = table.createTHead().insertRow();
  const dayHeading = element('th', 'Day');
  dayHeading.scope = 'col';
  datesRow.append(dayHeading);
  const monthFormat = new Intl.DateTimeFormat('en', {month: 'short', timeZone: 'UTC'});
  const months = Array.from({length: 12}, (_, month) => {
    const name = monthFormat.format(new Date(Date.UTC(moodYear, month, 1)));
    const heading = element('th', name);
    heading.scope = 'col';
    datesRow.append(heading);
    return new Date(Date.UTC(moodYear, month + 1, 0)).getUTCDate();
  });

  const side = element('aside', '', 'mood-side');
  const legend = element('section', '', 'mood-panel');
  const key = element('ul', '', 'mood-key');
  for (const mood of Object.keys(moodKey)) {
    const swatch = element('span', '', 'mood-swatch');
    moodColor(swatch, mood);
    swatch.setAttribute('aria-hidden', 'true');
    const entry = element('li', '');
    entry.append(swatch, element('span', mood));
    key.append(entry);
  }
  legend.append(element('h3', 'Mood key'), key);
  const notes = element('section', '', 'mood-panel');
  const noteText = element('p', 'Select a marked day to read Fawn’s note.', 'mood-notes');
  noteText.setAttribute('aria-live', 'polite');
  notes.append(element('h3', 'Notes'), noteText);
  side.append(legend, notes);

  const body = table.createTBody();
  for (let day = 1; day <= 31; day++) {
    const row = body.insertRow();
    const label = element('th', String(day));
    label.scope = 'row';
    row.append(label);
    months.forEach((lastDay, month) => {
      const cell = row.insertCell();
      if (day > lastDay) {
        cell.className = 'invalid';
        return;
      }
      const date = [moodYear, month + 1, day].map(part => String(part).padStart(2, '0')).join('-');
      const item = dates.get(date);
      if (!item && !ownerPreview) return;
      const button = element('button', item ? moodColor(cell, item.title) : '');
      button.type = 'button';
      const label = moodDateLabel.format(new Date(date + 'T00:00:00Z'));
      button.setAttribute('aria-label', label + (item ? ', ' + item.title : ', log a mood'));
      button.addEventListener('click', () => {
        if (ownerPreview) openCollection('moods', item, date);
        else noteText.textContent = label + ' · ' + item.title + '\n' + (item.note || 'No note for this day.');
      });
      cell.append(button);
    });
  }
  scroll.append(table);
  sheet.append(scroll, side);
  container.append(years, sheet);
}

const collections = {
  recipes: {singular:'recipe', empty:'Your recipe book is ready for its first recipe.', fields:[
    ['title','Recipe name','text',true], ['ingredients','Ingredients','textarea',true], ['directions','Directions','textarea',true]
  ]},
  moods: {singular:'mood', empty:'Your logged moods will appear here.', fields:[
    ['title','Mood','select',Object.keys(moodKey)], ['date','Date','date',true], ['note','What was on your mind?','textarea']
  ]},
  study: {singular:'study task', empty:'Add something you want to study at your desk.', fields:[
    ['title','Task','text',true], ['subject','Subject','text'], ['note','Notes','textarea'], ['finished','Mark as complete','checkbox']
  ]},
  bookshelf: {singular:'book', empty:'Add a book you’ve read to start your shelf.', fields:[
    ['title','Book title','text',true], ['author','Author','text'], ['rating','Your rating out of five stars','rating'], ['summary','Little summary','textarea']
  ]}
};
const collectionDialog = byId('collection-dialog');
const collectionForm = byId('collection-form');
const collectionFields = byId('collection-fields');
const collectionStatus = byId('collection-status');
const removeItem = byId('collection-remove');
let currentCollection;
let currentId;

const bakerySearch = byId('bakery-search');
const bakeryLetters = byId('bakery-letters');
const bakeryAll = document.querySelector('[data-recipe-letter]');
let bakeryLetter = '';
const recipeLetter = recipe => recipe.title.trim().charAt(0).toUpperCase();

function addRecipePhoto(recipe) {
  const tile = element('div', '', 'bakery-atlas-photo');
  tile.style.backgroundImage = 'url("decor/' + recipe.photoSheet + '")';
  tile.style.backgroundPosition = recipe.photoX + '% ' + recipe.photoY + '%';
  tile.setAttribute('role','img');
  tile.setAttribute('aria-label',recipe.title);
  return tile;
}
function renderBakery(container, items) {
  const sorted = [...items].sort((a, b) => a.title.localeCompare(b.title, 'en'));
  const availableLetters = new Set(sorted.map(recipeLetter));
  if (!availableLetters.has(bakeryLetter)) bakeryLetter = '';
  bakeryAll.setAttribute('aria-pressed', String(!bakeryLetter));
  for (const button of bakeryLetters.children) {
    const letter = button.dataset.recipeLetter;
    button.disabled = !availableLetters.has(letter);
    button.setAttribute('aria-pressed', String(letter === bakeryLetter));
  }

  const words = bakerySearch.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const visible = sorted.filter(recipe => {
    const searchable = [recipe.title, recipe.category, recipe.ingredients].join(' ').toLowerCase();
    return (!bakeryLetter || recipeLetter(recipe) === bakeryLetter)
      && words.every(word => searchable.includes(word));
  });
  const status = byId('bakery-status');
  status.hidden = Boolean(visible.length);
  status.textContent = visible.length ? '' : 'No recipes found. Try another search or letter.';
  for (const recipe of visible) {
    const card = element('button', '', 'collection-card');
    card.type = 'button';
    if (recipe.photoSheet) card.append(addRecipePhoto(recipe));
    else {
      const cover = element('div', '♡', 'recipe-atlas-missing');
      cover.setAttribute('aria-hidden', 'true');
      card.append(cover);
    }
    card.append(element('span', recipe.title));
    card.addEventListener('click', () => openCollection('recipes', recipe));
    container.append(card);
  }
}

for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
  const button = element('button', letter);
  button.type = 'button';
  button.dataset.recipeLetter = letter;
  bakeryLetters.append(button);
}
byId('recipes').querySelector('.bakery-index').addEventListener('click', event => {
  const button = event.target.closest('[data-recipe-letter]');
  if (!button) return;
  bakeryLetter = button.dataset.recipeLetter;
  bakerySearch.value = '';
  renderCollection('recipes');
});
bakerySearch.addEventListener('input', () => {
  bakeryLetter = '';
  renderCollection('recipes');
});

let onlineMoods = [];
window.addEventListener('fawn-public-moods', event => {
  onlineMoods = event.detail;
  const latest = onlineMoods[0];
  const card = byId('home-fawn-mood');
  card.hidden = !latest;
  if (latest) {
    byId('home-fawn-mood-label').textContent = moodDateLabel.format(new Date(latest.date+'T12:00:00Z')) + ' · ' + latest.title;
    byId('home-fawn-mood-note').textContent = latest.note;
  }
  renderCollection('moods');
});

function renderCollection(key) {
  const config = collections[key];
  const container = byId(key + '-list');
  const items = readRoom(key, publishedFawn[key]);
  container.replaceChildren();
  if (key === 'recipes') {
    renderBakery(container, items);
    return;
  }
  if (key === 'moods') {
    const updatedDates = new Set(onlineMoods.map(entry => entry.date));
    renderMoodSheet(container, [...onlineMoods, ...items.filter(entry => !updatedDates.has(entry.date))]);
    return;
  }
  if (!items.length) {
    if (key === 'bookshelf') {
      const display = element('div', '', 'bramble-empty-books');
      display.setAttribute('aria-hidden','true');
      for (let i = 0; i < 5; i++) display.append(element('span',''));
      container.append(display, element('p', 'Fawn hasn’t shelved a review yet.', 'bramble-empty-label'));
    } else container.append(element('p', config.empty));
    return;
  }
  for (const item of items) {
    const button = element('button', '', 'collection-card');
    button.type = 'button';
    const detail = {
      study: item.finished ? 'Complete' : item.subject || 'To study',
      bookshelf: item.author
    }[key];
    if (key === 'bookshelf') {
      button.classList.add('bramble-book');
      button.append(element('span', item.title, 'bramble-book-title'));
      button.setAttribute('aria-label', [item.title,item.author].filter(Boolean).join(' by '));
    } else button.append(element('span', item.title), element('small', detail));
    button.addEventListener('click', () => {
      if (key === 'bookshelf') void pullFromShelf(button,item);
      else openCollection(key,item);
    });
    container.append(button);
  }
}

function ratingField(value) {
  const fieldset = document.createElement('fieldset');
  fieldset.append(element('legend', 'Your rating out of five stars'));
  const row = element('div', '', 'rating');
  for (let i = 1; i <= 5; i++) {
    const label = element('label', '');
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'rating';
    radio.value = i;
    radio.checked = Number(value) === i;
    radio.setAttribute('aria-label', i + (i === 1 ? ' star' : ' stars'));
    const star = element('span', '★');
    star.setAttribute('aria-hidden', 'true');
    label.append(star, radio);
    row.append(label);
  }
  fieldset.append(row);
  return fieldset;
}

function renderBakeryCard(item) {
  const card = element('article', '', 'bakery-card');
  const art = document.createElement('img');
  art.src = 'decor/recipe-bunny.webp';
  art.alt = '';
  art.className = 'bakery-bunny';
  const header = element('div', '', 'bakery-card-heading');
  header.append(element('p', 'Moonbeam Bakery', 'eyebrow'));
  if (item.difficulty) {
    const dots = element('span', '●'.repeat(item.difficulty) + '○'.repeat(5 - item.difficulty));
    dots.setAttribute('aria-hidden', 'true');
    const difficulty = element('p', '', 'bakery-difficulty');
    difficulty.append(dots, element('small', 'Difficulty ' + item.difficulty + '/5'));
    header.append(difficulty);
  }
  const stats = element('dl', '', 'bakery-stats');
  for (const [label, value] of [
    ['Category', item.category], ['Prep time', item.prep], ['Cook time', item.cook], ['Makes', item.yield]
  ]) {
    if (!value) continue;
    const pair = element('div', '');
    pair.append(element('dt', label), element('dd', value));
    stats.append(pair);
  }
  const columns = element('div', '', 'bakery-columns');
  for (const [label, value, listType] of [
    ['Ingredients', item.ingredients, 'ul'], ['Directions', item.directions, 'ol']
  ]) {
    const section = element('section', '');
    const list = element(listType, '');
    for (const line of (value || '').split('\n').filter(Boolean)) list.append(element('li', line));
    section.append(element('h3', label), list);
    if (label === 'Ingredients' && item.note) {
      const note = element('aside', '', 'bakery-note');
      note.append(element('h4', 'Baker’s note'), element('p', item.note));
      section.append(note);
    }
    columns.append(section);
  }
  const whisk = document.createElement('img');
  whisk.src = 'decor/recipe-whisk.webp';
  whisk.alt = '';
  whisk.className = 'bakery-whisk';
  card.append(whisk, art, header);
  if (item.photoSheet) card.append(addRecipePhoto(item));
  card.append(stats, columns);
  if (item.photoCredit) {
    const credit = element('a', 'Photo source');
    credit.href = item.photoCredit;
    card.append(credit);
  }
  return card;
}

let shelfPullInProgress = false;
async function pullFromShelf(spine,item) {
  if (shelfPullInProgress || collectionDialog.open) return;
  if (ownerPreview || matchMedia('(prefers-reduced-motion: reduce)').matches || !spine.animate) {
    openCollection('bookshelf',item);
    return;
  }
  shelfPullInProgress = true;
  const rect = spine.getBoundingClientRect();
  const prop = getComputedStyle(spine);
  const movingSpine = spine.cloneNode(true);
  movingSpine.classList.add('bramble-pulled-spine');
  movingSpine.setAttribute('aria-hidden','true');
  movingSpine.tabIndex = -1;
  Object.assign(movingSpine.style,{
    left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px',
    background:prop.backgroundColor,color:prop.color
  });
  document.body.append(movingSpine);
  spine.style.opacity = '0';
  try {
    await movingSpine.animate([
      {transform:'perspective(560px) translateY(0) translateZ(0) rotateY(0)'},
      {transform:'perspective(560px) translateY(-21px) translateZ(62px) rotateY(-14deg)',offset:.65},
      {transform:'perspective(560px) translateY(-26px) translateZ(87px) rotateY(-75deg)',opacity:.35}
    ],{duration:340,easing:'ease-in-out',fill:'forwards'}).finished;
  } finally {
    movingSpine.remove();
    spine.style.opacity = '';
    shelfPullInProgress = false;
  }
  if (spine.isConnected && !byId('bookshelf').hidden) {
    openCollection('bookshelf',item);
    collectionFields.querySelector('.bramble-review-cover')?.animate([
      {transform:'perspective(700px) rotateY(-78deg) translateX(-.6rem)',opacity:.25},
      {transform:'perspective(700px) rotateY(0deg)',opacity:1}
    ],{duration:370,easing:'ease-out'});
  }
}

function openCollection(key, item, selectedDate) {
  collectionDialog.classList.toggle('bramble-review', key === 'bookshelf');
  currentCollection = key;
  currentId = item?.id;
  const config = collections[key];
  byId('collection-title').textContent = item ? item.title : 'Add a ' + config.singular;
  collectionFields.replaceChildren();
  collectionDialog.classList.toggle('bakery-dialog', key === 'recipes' && !ownerPreview);
  collectionStatus.textContent = '';
  removeItem.hidden = !ownerPreview || !item;
  if (!ownerPreview) {
    if (!item) return;
    if (key === 'recipes') {
      collectionFields.append(renderBakeryCard(item));
      collectionDialog.showModal();
      return;
    }
    const details = element('dl', '', 'collection-read');
    for (const [name, caption] of config.fields) {
      if (name === 'title' || !item[name]) continue;
      const value = name === 'rating' ? item[name] + '/5 stars'
        : name === 'finished' ? 'Complete' : item[name];
      const label = key === 'bookshelf' && name === 'rating' ? 'Reader rating'
        : key === 'bookshelf' && name === 'summary' ? 'Spoiler-free review' : caption;
      details.append(element('dt', label), element('dd', value));
    }
    if (key === 'bookshelf' && (item.cover || item.id === 'the-day-of-the-door')) {
      const layout = element('div','','bramble-cover-layout');
      const cover = element('img','','bramble-review-cover');
      cover.src = item.cover || 'study-decor/day-of-door.webp';
      cover.alt = 'Cover of '+item.title;
      layout.append(cover,details);
      collectionFields.append(layout);
    } else collectionFields.append(details);
    if (key === 'bookshelf' && item.ratingSource) {
      const source = element('a', item.ratingLabel || 'Goodreads community rating');
      source.href = item.ratingSource;
      source.target = '_blank';
      source.rel = 'noopener noreferrer';
      const reviewLayout = collectionFields.querySelector('.bramble-cover-layout');
      if (reviewLayout) reviewLayout.append(source);
      else collectionFields.append(source);
    }
    collectionDialog.showModal();
    return;
  }
  for (const [name, caption, type, option] of config.fields) {
    const value = item?.[name] ?? (type === 'date' ? selectedDate || today() : '');
    if (type === 'rating') {
      collectionFields.append(ratingField(value));
      continue;
    }
    const label = element('label', caption, type === 'checkbox' ? 'preference' : '');
    const input = document.createElement(type === 'select' || type === 'textarea' ? type : 'input');
    input.name = name;
    if (type === 'select') {
      for (const choice of new Set([...option, ...(value ? [value] : [])])) input.append(new Option(choice));
      if (value) input.value = value;
    } else if (type === 'checkbox') {
      input.type = type;
      input.checked = Boolean(value);
    } else {
      if (type === 'textarea') input.rows = 4;
      else input.type = type;
      input.maxLength = type === 'textarea' ? 10000 : 150;
      input.value = value;
      input.required = Boolean(option);
    }
    label.append(input);
    collectionFields.append(label);
  }
  collectionDialog.showModal();
}

document.querySelectorAll('[data-add]').forEach(button => {
  button.addEventListener('click', () => openCollection(button.dataset.add));
});
byId('collection-close').addEventListener('click', () => collectionDialog.close());
collectionForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!ownerPreview) return;
  const data = new FormData(collectionForm);
  const values = Object.fromEntries([...data].map(([name, value]) => [name, value.trim()]));
  const required = collections[currentCollection].fields.filter(field => field[3] === true);
  if (required.some(([name]) => !values[name])) {
    collectionStatus.textContent = 'Fill in the required fields before saving.';
    return;
  }
  if (currentCollection === 'study') values.finished = data.has('finished');
  const items = readRoom(currentCollection, publishedFawn[currentCollection]);
  const item = {...values, id: currentId ?? crypto.randomUUID()};
  const updated = currentId ? items.map(old => old.id === currentId ? item : old) : [item, ...items];
  if (saveRoom(currentCollection, updated, collectionStatus)) {
    renderCollection(currentCollection);
    collectionDialog.close();
  }
});
removeItem.addEventListener('click', () => {
  if (!ownerPreview || !currentId || !window.confirm('Delete this item?')) return;
  const items = readRoom(currentCollection, publishedFawn[currentCollection]).filter(item => item.id !== currentId);
  if (saveRoom(currentCollection, items, collectionStatus)) {
    renderCollection(currentCollection);
    collectionDialog.close();
  }
});
Object.keys(collections).forEach(renderCollection);

const stage = byId('fitting-stage');
const layers = byId('garment-layers');
const garmentSelect = byId('garment-select');
const fitControls = byId('fit-controls');
const fitStatus = byId('fit-status');
const fitInputs = [...fitControls.querySelectorAll('[data-fit]')];
let garments = readRoom('garments', publishedFawn.garments);
let selected = garments.at(-1)?.id;
let dragging;
const selectedGarment = () => garments.find(item => item.id === selected);
const persistFit = () => saveRoom('garments', garments, fitStatus);

function positionPhoto(photo, garment) {
  photo.style.left = garment.x + '%';
  photo.style.top = garment.y + '%';
  photo.style.width = garment.size + '%';
  photo.style.transform = 'translate(-50%, -50%) rotate(' + garment.angle + 'deg)';
}
function showSelection() {
  const garment = selectedGarment();
  garmentSelect.value = selected ?? '';
  fitControls.disabled = !garment;
  if (garment) fitInputs.forEach(input => { input.value = garment[input.dataset.fit]; });
  for (const photo of layers.children) photo.toggleAttribute('data-active', photo.dataset.garment === selected);
}
function renderGarments() {
  garmentSelect.replaceChildren();
  layers.replaceChildren();
  if (!garments.length) garmentSelect.append(new Option('No clothing photos yet', ''));
  garmentSelect.disabled = !garments.length;
  for (const garment of garments) {
    garmentSelect.append(new Option(garment.name, garment.id));
    const photo = document.createElement('img');
    photo.src = garment.src;
    photo.alt = garment.name;
    photo.draggable = false;
    if (!ownerPreview) photo.style.pointerEvents = 'none';
    photo.dataset.garment = garment.id;
    positionPhoto(photo, garment);
    layers.append(photo);
  }
  showSelection();
}
garmentSelect.addEventListener('change', () => {
  selected = garmentSelect.value;
  showSelection();
});
for (const input of fitInputs) {
  input.addEventListener('input', () => {
    const garment = selectedGarment();
    if (!garment) return;
    garment[input.dataset.fit] = Number(input.value);
    const photo = [...layers.children].find(node => node.dataset.garment === selected);
    positionPhoto(photo, garment);
  });
  input.addEventListener('change', persistFit);
}

layers.addEventListener('pointerdown', event => {
  const photo = event.target.closest('img[data-garment]');
  if (!ownerPreview || !photo || event.button !== 0) return;
  selected = photo.dataset.garment;
  const garment = selectedGarment();
  showSelection();
  dragging = {photo, garment, x:event.clientX, y:event.clientY, left:garment.x, top:garment.y, pointer:event.pointerId};
  layers.setPointerCapture(event.pointerId);
});
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
layers.addEventListener('pointermove', event => {
  if (dragging?.pointer !== event.pointerId) return;
  const {width, height} = stage.getBoundingClientRect();
  const {photo, garment, x, y, left, top} = dragging;
  garment.x = clamp(left + (event.clientX - x) / width * 100, 0, 100);
  garment.y = clamp(top + (event.clientY - y) / height * 100, 0, 100);
  positionPhoto(photo, garment);
  showSelection();
});
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  layers.addEventListener(type, event => {
    if (dragging?.pointer !== event.pointerId) return;
    dragging = undefined;
    persistFit();
  });
}

function clothingSource(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      try {
        const scale = Math.min(1, 800 / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/webp', 0.9));
      } catch (error) {
        reject(error);
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not open ' + file.name));
    };
    image.src = url;
  });
}

byId('garment-add').addEventListener('change', async event => {
  if (!ownerPreview) return;
  const input = event.target;
  const files = [...input.files];
  input.disabled = true;
  const errors = [];
  for (const file of files) {
    try {
      if (!['image/png','image/jpeg','image/webp'].includes(file.type)) throw new Error('Use PNG, JPEG, or WebP for ' + file.name);
      const src = await clothingSource(file);
      const garment = {id:crypto.randomUUID(), name:file.name, src, x:50, y:39, size:48, angle:0};
      const updated = [...garments, garment];
      if (!saveRoom('garments', updated, fitStatus)) {
        errors.push(fitStatus.textContent);
        break;
      }
      garments = updated;
      selected = garment.id;
    } catch (error) {
      errors.push(error.message);
    }
  }
  renderGarments();
  fitStatus.textContent = errors.join(' ');
  input.value = '';
  input.disabled = false;
});
byId('garment-delete').addEventListener('click', () => {
  const updated = garments.filter(item => item.id !== selected);
  if (!saveRoom('garments', updated, fitStatus)) return;
  garments = updated;
  selected = garments.at(-1)?.id;
  renderGarments();
});
byId('garment-front').addEventListener('click', () => {
  const garment = selectedGarment();
  if (!garment) return;
  const updated = [...garments.filter(item => item.id !== selected), garment];
  if (!saveRoom('garments', updated, fitStatus)) return;
  garments = updated;
  renderGarments();
});
renderGarments();

const radio = byId('radio');
const volume = byId('radio-volume');
volume.value = readRoom('volume', 45);
const melody = [72,76,79,76,74,77,81,77,72,76,79,84,81,79,76,74];
let audio;
let master;
let interval;
let beat = 0;
let nextBeat;
function scheduleRadio() {
  while (nextBeat < audio.currentTime + 0.13) {
    const note = audio.createOscillator();
    const envelope = audio.createGain();
    note.type = 'sine';
    note.frequency.value = 440 * 2 ** ((melody[beat % melody.length] - 69) / 12);
    envelope.gain.setValueAtTime(0.001, nextBeat);
    envelope.gain.exponentialRampToValueAtTime(0.16, nextBeat + 0.024);
    envelope.gain.exponentialRampToValueAtTime(0.001, nextBeat + 0.58);
    note.connect(envelope).connect(master);
    note.start(nextBeat);
    note.stop(nextBeat + 0.6);
    nextBeat += 0.44;
    beat++;
  }
}
volume.addEventListener('input', () => {
  if (master) master.gain.value = Number(volume.value) / 100;
});
volume.addEventListener('change', () => {
  if (saveRoom('volume', Number(volume.value), settingsStatus)) settingsStatus.textContent = 'This preference is saved in this browser.';
});
radio.addEventListener('click', async () => {
  radio.disabled = true;
  try {
    if (interval) {
      await audio.suspend();
      clearInterval(interval);
      interval = undefined;
    } else {
      if (!audio) {
        audio = new AudioContext();
        master = audio.createGain();
        master.connect(audio.destination);
      }
      master.gain.value = Number(volume.value) / 100;
      await audio.resume();
      if (nextBeat === undefined) nextBeat = audio.currentTime + 0.05;
      scheduleRadio();
      interval = setInterval(scheduleRadio, 65);
    }
    radio.setAttribute('aria-pressed', String(Boolean(interval)));
    byId('radio-label').textContent = interval ? 'Pause music' : 'Play music';
    byId('radio-status').textContent = '';
  } catch {
    byId('radio-status').textContent = 'The radio couldn’t start in this browser.';
  } finally {
    radio.disabled = false;
  }
});







