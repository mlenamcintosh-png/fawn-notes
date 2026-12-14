'use strict';

const byId = id => document.getElementById(id);
const pages = [...document.querySelectorAll('main > section')];
const bedroomPages = new Set(['wardrobe', 'study', 'bookshelf', 'journal']);

function showPage(focus = false) {
  const requested = location.hash.slice(1);
  const active = pages.find(page => page.id === requested) ?? pages[0];
  pages.forEach(page => { page.hidden = page !== active; });
  byId('room-back').hidden = !bedroomPages.has(active.id);
  for (const link of document.querySelectorAll('.masthead nav a')) {
    if (link.hash === '#' + active.id) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  if (focus) {
    const heading = active.querySelector('h1, h2');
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
    if (recipe.photo) {
      const image = document.createElement('img');
      image.className = 'bakery-tile-photo';
      image.src = 'decor/' + recipe.photo;
      image.alt = '';
      image.width = 480;
      image.height = 360;
      image.loading = 'lazy';
      card.append(image);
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
    renderMoodSheet(container, items);
    return;
  }
  if (!items.length) {
    container.append(element('p', config.empty));
    return;
  }
  for (const item of items) {
    const button = element('button', '', 'collection-card');
    button.type = 'button';
    const detail = {
      study: item.finished ? 'Complete' : item.subject || 'To study',
      bookshelf: [item.author, item.rating ? item.rating + '/5 stars' : 'Unrated'].filter(Boolean).join(' · ')
    }[key];
    button.append(element('span', item.title), element('small', detail));
    button.addEventListener('click', () => openCollection(key, item));
    container.append(button);
  }
}

function ratingField(value) {
  const fieldset = document.createElement('fieldset');
  fieldset.append(element('legend', 'Your rating out of five stars'));
  const row = element('div', '', 'rating');
  for (let i = 1; i <= 5; i++) {
    const label = element('label', '');
    const pixelRoom = byId('pixel-room');
const decorateRoom = byId('decorate-room');
const decorOptions = byId('room-decor-options');
const decorStatus = byId('room-decor-status');
const pieceSelect = byId('room-piece');
const pieceToggle = byId('toggle-room-piece');
const nudgeButtons = [...decorOptions.querySelectorAll('[data-room-move]')];
const decorFields = ['theme', 'layout', 'rug'].map(name => [name, byId('room-' + name)]);
const roomPieces = new Map([...pixelRoom.querySelectorAll('[data-room-piece]')]
  .map(piece => [piece.dataset.roomPiece, piece]));
const savedDecor = readRoom('decor', {}) || {};
const piecePositions = new Map();
const hiddenPieces = new Set();
let roomDrag;

for (const [name, field] of decorFields) {
  if ([...field.options].some(option => option.value === savedDecor[name])) field.value = savedDecor[name];
}
for (const [name, piece] of roomPieces) {
  pieceSelect.add(new Option(piece.dataset.pieceLabel, name));
  const position = savedDecor.positions?.[name];
  if (Array.isArray(position) && position.length === 2 && position.every(Number.isFinite)) {
    piecePositions.set(name, position);
  }
  if (Array.isArray(savedDecor.hidden) && savedDecor.hidden.includes(name)) hiddenPieces.add(name);
}

function markRoomChanged() {
  decorStatus.textContent = 'Room changed. Select Save room to keep it on this browser.';
}
function displayRoomPieces() {
  for (const [name, field] of decorFields) pixelRoom.dataset[name] = field.value;
  for (const [name, piece] of roomPieces) {
    const position = piecePositions.get(name);
    piece.style.left = position ? position[0] + '%' : '';
    piece.style.top = position ? position[1] + '%' : '';
    piece.style.bottom = position ? 'auto' : '';
    piece.hidden = hiddenPieces.has(name) || (name === 'rug' && pixelRoom.dataset.rug === 'none');
    piece.toggleAttribute('data-selected', name === pieceSelect.value && !piece.hidden);
  }
  const name = pieceSelect.value;
  const selected = roomPieces.get(name);
  pieceToggle.textContent = selected.hidden ? 'Show piece' : 'Hide piece';
  for (const button of nudgeButtons) button.disabled = selected.hidden;
}
function moveRoomPiece(piece, left, top) {
  const width = pixelRoom.clientWidth;
  const height = pixelRoom.clientHeight;
  if (!width || !height) return;
  const x = Math.max(0, Math.min(left, width - piece.offsetWidth));
  const y = Math.max(0, Math.min(top, height - piece.offsetHeight));
  piecePositions.set(piece.dataset.roomPiece, [100 * x / width, 100 * y / height]);
  displayRoomPieces();
  markRoomChanged();
}

decorateRoom.addEventListener('click', () => {
  decorOptions.hidden = !decorOptions.hidden;
  pixelRoom.classList.toggle('is-decorating', !decorOptions.hidden);
  decorateRoom.setAttribute('aria-expanded', String(!decorOptions.hidden));
  decorateRoom.textContent = decorOptions.hidden ? 'Decorate room' : 'Done decorating';
});
pieceSelect.addEventListener('change', displayRoomPieces);
pieceToggle.addEventListener('click', () => {
  const name = pieceSelect.value;
  if (roomPieces.get(name).hidden) {
    hiddenPieces.delete(name);
    if (name === 'rug' && byId('room-rug').value === 'none') byId('room-rug').value = 'soft';
  } else {
    hiddenPieces.add(name);
  }
  displayRoomPieces();
  markRoomChanged();
});
for (const button of nudgeButtons) {
  button.addEventListener('click', () => {
    const piece = roomPieces.get(pieceSelect.value);
    const [dx, dy] = button.dataset.roomMove.split(',').map(Number);
    moveRoomPiece(piece, piece.offsetLeft + dx * pixelRoom.clientWidth / 40,
      piece.offsetTop + dy * pixelRoom.clientHeight / 40);
  });
}
pixelRoom.addEventListener('pointerdown', event => {
  const piece = event.target.closest('[data-room-piece]');
  if (decorOptions.hidden || !piece || !event.isPrimary || event.button !== 0) return;
  pieceSelect.value = piece.dataset.roomPiece;
  displayRoomPieces();
  roomDrag = {piece, id: event.pointerId, x: event.clientX, y: event.clientY,
    left: piece.offsetLeft, top: piece.offsetTop};
  pixelRoom.setPointerCapture(event.pointerId);
});
pixelRoom.addEventListener('pointermove', event => {
  if (roomDrag?.id !== event.pointerId) return;
  const dx = event.clientX - roomDrag.x;
  const dy = event.clientY - roomDrag.y;
  if (Math.hypot(dx, dy) < 3 && !roomDrag.moved) return;
  roomDrag.moved = true;
  moveRoomPiece(roomDrag.piece, roomDrag.left + dx, roomDrag.top + dy);
});
pixelRoom.addEventListener('lostpointercapture', () => { roomDrag = undefined; });
pixelRoom.addEventListener('click', event => {
  const piece = event.target.closest('[data-room-piece]');
  if (decorOptions.hidden || !piece) return;
  event.preventDefault();
  event.stopPropagation();
  pieceSelect.value = piece.dataset.roomPiece;
  displayRoomPieces();
}, true);
for (const [name, field] of decorFields) {
  field.addEventListener('change', () => {
    if (name === 'layout') piecePositions.clear();
    if (name === 'rug' && field.value !== 'none') hiddenPieces.delete('rug');
    displayRoomPieces();
    markRoomChanged();
  });
}
byId('save-room-decor').addEventListener('click', () => {
  const decor = Object.fromEntries(decorFields.map(([name, field]) => [name, field.value]));
  decor.positions = Object.fromEntries(piecePositions);
  decor.hidden = [...hiddenPieces];
  if (saveRoom('decor', decor, decorStatus)) decorStatus.textContent = 'Your room is saved in this browser.';
});
byId('reset-room-decor').addEventListener('click', () => {
  for (const [, field] of decorFields) field.selectedIndex = 0;
  piecePositions.clear();
  hiddenPieces.clear();
  displayRoomPieces();
  markRoomChanged();
});
displayRoomPieces();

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
  card.append(whisk, art, header, stats, columns);
  if (item.photoCredit) {
    const credit = element('a', 'Photo source');
    credit.href = item.photoCredit;
    card.append(credit);
  }
  return card;
}

function openCollection(key, item, selectedDate) {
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
      details.append(element('dt', caption), element('dd', value));
    }
    collectionFields.append(details);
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


