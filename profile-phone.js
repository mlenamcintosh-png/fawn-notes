const phoneTime = document.getElementById('fawn-phone-time');
const phoneDate = document.getElementById('fawn-phone-date');
const phoneLock = document.getElementById('fawn-lock-screen');
const phoneHome = document.getElementById('fawn-home-screen');
const phoneUnlock = document.getElementById('fawn-unlock');
const phoneKey = document.getElementById('fawn-phone-key');
const clockFormat = new Intl.DateTimeFormat('en-BB', {timeZone:'America/Barbados', hour:'numeric', minute:'2-digit'});
const dateFormat = new Intl.DateTimeFormat('en-BB', {timeZone:'America/Barbados', weekday:'short', month:'short', day:'numeric'});
function updatePhoneClock() {
  const now = new Date();
  phoneTime.textContent = clockFormat.format(now);
  phoneDate.textContent = dateFormat.format(now);
}
function setPhoneLocked(locked) {
  phoneLock.hidden = !locked;
  phoneHome.hidden = locked;
  phoneKey.setAttribute('aria-label', locked ? 'Unlock phone' : 'Lock phone');
  (locked ? phoneUnlock : phoneHome.querySelector('a')).focus({preventScroll:true});
}
phoneUnlock.addEventListener('click', () => setPhoneLocked(false));
document.getElementById('fawn-lock').addEventListener('click', () => setPhoneLocked(true));
phoneKey.addEventListener('click', () => setPhoneLocked(phoneLock.hidden));
document.getElementById('fawn-settings-app').addEventListener('click', () => document.getElementById('settings-button').click());
document.getElementById('fawn-music-app').addEventListener('click', () => {
  const radioButton = document.getElementById('radio');
  if (radioButton.getAttribute('aria-pressed') !== 'true') radioButton.click();
});
updatePhoneClock();
setInterval(updatePhoneClock, 1000);

const phoneMail = document.getElementById('fawn-mail-dialog');
const mailSearch = document.getElementById('fawn-mail-search');
const mailList = document.getElementById('fawn-inbox-list');
const mailMessage = document.getElementById('fawn-mail-message');
const mailBack = document.getElementById('fawn-mail-back');
const mailRows = [...phoneMail.querySelectorAll('[data-mail]')];
const messages = {
  fairy: {sender:'The Dewdrop Dispatch · Fairy magazine', subject:'December issue · A fairy’s guide to moonlit baking', body:'Dear Fawn, your monthly fairy magazine is here! This issue has sugared violet biscuits, a tiny interview with a moth who keeps eating the guest list, and three ways to dry your wings without smudging the glitter.'},
  welcome: { subject:'A note from Fawn ♡', body:'Hi! I’m glad you found my little corner. Make yourself at home.' },
  recipe: { subject:'Recipe book', body:'I’m keeping my baking notes in the recipe book. If anything looks pink enough to eat, it probably ended up in there.' }
};
let openedMail;
document.getElementById('fawn-mail-app').addEventListener('click', () => phoneMail.showModal());
mailSearch.addEventListener('input', () => {
  const query = mailSearch.value.trim().toLowerCase();
  for (const row of mailRows) row.hidden = !row.textContent.toLowerCase().includes(query);
  document.getElementById('fawn-mail-empty').hidden = mailRows.some(row => !row.hidden);
});
for (const row of mailRows) {
  row.addEventListener('click', () => {
    const message = messages[row.dataset.mail];
    document.getElementById('fawn-mail-subject').textContent = message.subject;
    document.getElementById('fawn-mail-sender').textContent = message.sender || 'Fawn · Pink Clover Woods';
    document.getElementById('fawn-mail-body').textContent = message.body;
    document.getElementById('fawn-mail-recipe-link').hidden = row.dataset.mail !== 'recipe';
    openedMail = row;
    mailList.hidden = true;
    mailMessage.hidden = false;
    mailBack.focus();
  });
}
mailBack.addEventListener('click', () => {
  mailMessage.hidden = true;
  mailList.hidden = false;
  openedMail?.focus();
});
document.getElementById('fawn-mail-recipe-link').addEventListener('click', () => phoneMail.close());

const phoneCall = document.getElementById('fawn-call-dialog');
const dialScreen = document.getElementById('fawn-dial-screen');
const activeCall = document.getElementById('fawn-active-call');
const numberDisplay = document.getElementById('fawn-dial-number');
const dialError = document.getElementById('fawn-dial-error');
const callButton = document.getElementById('fawn-call-toggle');
const endButton = document.getElementById('fawn-end-call');
const callStatus = document.getElementById('fawn-call-status');
const callTranscript = document.getElementById('fawn-call-transcript');

const woodlandContacts = [
  ['0427', 'Fawn', [
    'Oh, hello! Fawn speaking. I’d stay and chat, but I put icing on a warm cake and it’s making a run for the edge. Bye, darling!',
    'Oh hi! I can’t stay. There’s a ribbon tied to the kettle and I’m about to learn why. Bye, darling!',
    'Hello, love! I’d chat longer, but the rain just started and I’ve left my book open on the windowsill.'
  ]],
  ['0314', 'Woodland Animal Rescue', [
    'Juniper speaking! Our smallest patient got stuck in a teacup. The teacup has been discharged and the hedgehog is demanding a biscuit.',
    'Today we rescued a duckling from a flowerpot. The duckling is adamant it was gardening.',
    'A siskin flew into our waiting room, inspected the seed mix, and left a strongly worded chirp.'
  ]],
  ['0816', 'Fairy Magazine Desk', [
    'The Dewdrop Dispatch! Your issue is in Fawn Mail. I’d read you the cover story, but our moth editor has eaten half the proof.',
    'Next month we are interviewing a fairy who rents out umbrellas to beetles.',
    'Our mushroom recipe called for a pinch of moonlight, which is unfortunately not sold by the spoonful.'
  ]],
  ['0240', 'Moonbeam Bakery', [
    'The strawberry buns are cooling by the window. If anyone asks, the missing one was a quality control incident.',
    'The cake is ready, but the sugar mice have negotiated first slice.',
    'The oven is warm and the jam tarts are cooling. Please disregard the flour tracks. They are our baker’s.'
  ]],
  ['0612', 'Bramble Library', [
    'Your book is ready. A mouse is still using page forty as a blanket, but we’ll have a word.',
    'The reading room is open. Whisper gently today, the encyclopedias are napping.'
  ]],
  ['0735', 'Petal Post Office', [
    'We can send that letter by butterfly, but she takes a flower break every three minutes.',
    'One parcel for Fawn arrived wrapped in a leaf. The return address just says under the big mushroom.'
  ]],
  ['0528', 'Thimble & Bow Tailors', [
    'Your dress is ready. We had to let the pockets out to fit two emergency biscuits.',
    'The ribbon fitting ran late. A beetle insisted on trying every shade of pink.'
  ]],
  ['0903', 'Firefly Weather Desk', [
    'Tonight’s forecast is a little mist, a little moon, and an unreasonable number of glittery bugs.',
    'We’re expecting a chance of rain. The frogs have already cancelled their indoor plans.'
  ]]
];
const contactsByNumber = new Map(woodlandContacts.map(([number, name, replies]) => [number, {name, replies}]));
const callContact = document.getElementById('fawn-call-contact');
const contactPages = new Map([['0427', 'profile'], ['0314', 'animal-rescue'], ['0816', 'fairy-magazine'], ['0240', 'recipes'], ['0612', 'bramble-library'], ['0735', 'petal-post'], ['0528', 'thimble-and-bow'], ['0903', 'firefly-weather']]);
const contactList = document.getElementById('fawn-woodland-contacts');
for (const [number, name] of woodlandContacts) {
  const entry = document.createElement('button');
  const extension = document.createElement('strong');
  entry.type = 'button';
  extension.textContent = number;
  entry.append(name + ' ', extension);
  entry.addEventListener('click', () => {
    dialed = number;
    showDigits();
    callButton.focus();
  });
  const row = document.createElement('div');
  const pageLink = document.createElement('a');
  row.className = 'woodland-contact-row';
  pageLink.href = '#' + contactPages.get(number);
  pageLink.textContent = 'Visit page';
  pageLink.setAttribute('aria-label', 'Visit ' + name);
  pageLink.addEventListener('click', () => phoneCall.close());
  row.append(entry, pageLink);
  contactList.append(row);
}

const callCounts = Object.create(null);
let dialed = '';
let ringContext;
let keypadContext;
let keypadTone;
const keypadDigits = '123456789*0#';
const keypadRows = [697, 770, 852, 941];
const keypadColumns = [1209, 1336, 1477];

function playKeypadTone(digit) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  try {
    keypadContext ??= new Audio();
    if (keypadContext.state === 'suspended') keypadContext.resume().catch(() => {});
    const index = keypadDigits.indexOf(digit);
    const start = keypadContext.currentTime;
    for (const oscillator of keypadTone || []) oscillator.stop(start);
    const envelope = keypadContext.createGain();
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(.075, start + .006);
    envelope.gain.setValueAtTime(.075, start + .085);
    envelope.gain.linearRampToValueAtTime(0, start + .11);
    envelope.connect(keypadContext.destination);
    keypadTone = [keypadRows[Math.floor(index / 3)], keypadColumns[index % 3]].map(frequency => {
      const oscillator = keypadContext.createOscillator();
      oscillator.frequency.value = frequency;
      oscillator.connect(envelope);
      oscillator.start(start);
      oscillator.stop(start + .115);
      return oscillator;
    });
    keypadTone[0].onended = () => envelope.disconnect();
  } catch {
    // The keypad remains usable when browser audio is unavailable.
  }
}
function enterDialDigit(digit) {
  playKeypadTone(digit);
  if (dialed.length < 8) dialed += digit;
  showDigits();
}
let answerTimer;
let hangupTimer;
let callVoice;
function showDigits() {
  numberDisplay.textContent = dialed || 'Enter an extension';
  callButton.disabled = !dialed;
  dialError.textContent = '';
}
function stopRinging() {
  if (ringContext) {
    ringContext.close().catch(() => {});
    ringContext = undefined;
  }
}
function ring() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  try {
    ringContext = new Audio();
    ringContext.resume().catch(() => {});
    const start = ringContext.currentTime + .05;
    for (const offset of [0, .45, 2.6, 3.05]) {
      for (const hz of [440, 480]) {
        const oscillator = ringContext.createOscillator();
        const gain = ringContext.createGain();
        oscillator.frequency.value = hz;
        gain.gain.value = .045;
        oscillator.connect(gain).connect(ringContext.destination);
        oscillator.start(start + offset);
        oscillator.stop(start + offset + .32);
      }
    }
  } catch {
    stopRinging();
  }
}
function endFawnCall() {
  clearTimeout(answerTimer);
  clearTimeout(hangupTimer);
  stopRinging();
  if (callVoice) {
    callVoice.onend = null;
    callVoice.onerror = null;
    window.speechSynthesis.cancel();
    callVoice = undefined;
  }
  callStatus.textContent = 'Call ended';
  endButton.textContent = 'Back to keypad';
}
function resetDialer() {
  endFawnCall();
  dialed = '';
  showDigits();
  activeCall.hidden = true;
  dialScreen.hidden = false;
  callTranscript.textContent = '';
  endButton.textContent = 'End call';
}
function answerFawnCall(reply) {
  stopRinging();
  callStatus.textContent = 'Connected';
  callTranscript.textContent = reply;
  hangupTimer = setTimeout(endFawnCall, 14000);
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
  callVoice = new SpeechSynthesisUtterance(reply);
  callVoice.lang = 'en-GB';
  callVoice.pitch = 1.2;
  callVoice.rate = .95;
  callVoice.onend = endFawnCall;
  window.speechSynthesis.speak(callVoice);
}
function openWoodlandPhone(number = '') {
  resetDialer();
  dialed = number;
  showDigits();
  phoneCall.showModal();
  if (number) callButton.focus();
}
document.getElementById('fawn-call-app').addEventListener('click', () => openWoodlandPhone());
for (const button of document.querySelectorAll('[data-dial-contact]')) {
  button.addEventListener('click', () => openWoodlandPhone(button.dataset.dialContact));
}
phoneCall.addEventListener('close', () => {
  endFawnCall();
  if (keypadContext) keypadContext.close().catch(() => {});
  keypadContext = undefined;
  keypadTone = undefined;
});
for (const key of phoneCall.querySelectorAll('[data-digit]')) {
  key.addEventListener('click', () => enterDialDigit(key.dataset.digit));
}
phoneCall.addEventListener('keydown', event => {
  if (dialScreen.hidden || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key.length !== 1 || !keypadDigits.includes(event.key)) return;
  event.preventDefault();
  if (!event.repeat) enterDialDigit(event.key);
});
document.getElementById('fawn-dial-delete').addEventListener('click', () => {
  dialed = dialed.slice(0, -1);
  showDigits();
});
callButton.addEventListener('click', () => {
  const contact = contactsByNumber.get(dialed);
  if (!contact) {
    dialError.textContent = 'That extension isn’t listed. Choose a number from the woodland directory.';
    return;
  }
  dialScreen.hidden = true;
  activeCall.hidden = false;
  callContact.textContent = contact.name;
  callStatus.textContent = 'Ringing…';
  endButton.focus();
  ring();
  const {replies} = contact;
  const count = callCounts[dialed] || 0;
  callCounts[dialed] = count + 1;
  answerTimer = setTimeout(() => answerFawnCall(replies[count % replies.length]), 5000);
});
endButton.addEventListener('click', () => {
  if (callStatus.textContent === 'Call ended') {
    resetDialer();
    phoneCall.querySelector('[data-digit]').focus();
  } else {
    endFawnCall();
  }
});

const calendar = document.getElementById('fawn-calendar-dialog');
const calendarDays = document.getElementById('fawn-calendar-days');
const calendarTitle = document.getElementById('fawn-calendar-month');
const calendarEvents = document.getElementById('fawn-calendar-events');
const monthFormat = new Intl.DateTimeFormat('en-BB', {month:'long', year:'numeric'});
const dateParts = new Intl.DateTimeFormat('en-CA', {timeZone:'America/Barbados', year:'numeric', month:'numeric', day:'numeric'});
const holidays = {
  0: [[1,'First Dawn'],[18,'Warm Cocoa Day']],
  1: [[14,'Ribbon Letters Day']],
  2: [[20,'First Clover Day']],
  3: [[12,'Fawn’s birthday'],[26,'Wildflower Picnic']],
  4: [[9,'Strawberry Picking Day']],
  5: [[21,'Firefly Evening']],
  6: [[14,'Rainy Window Reading Day']],
  7: [[8,'Fairy Post Day']],
  8: [[22,'Pressed Flower Day']],
  9: [[31,'Lanterns in the Woods']],
  10: [[15,'The Woodland Book Swap']],
  11: [[14,'Dewdrop Dispatch Day'],[25,'Holly & Honey Feast']]
};
let calendarMonth;
function renderCalendar() {
  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();
  const today = Object.fromEntries(dateParts.formatToParts(new Date()).map(part => [part.type, Number(part.value)]));
  const firstWeekday = calendarMonth.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const events = new Map(holidays[month]);
  calendarTitle.textContent = monthFormat.format(calendarMonth);
  calendarDays.replaceChildren();
  for (let index = 0; index < firstWeekday + daysInMonth; index += 7) {
    const row = calendarDays.insertRow();
    for (let column = 0; column < 7; column++) {
      const cell = row.insertCell();
      const day = index + column - firstWeekday + 1;
      if (day < 1 || day > daysInMonth) continue;
      cell.textContent = day;
      if (events.has(day)) {
        cell.classList.add('fawn-holiday');
        cell.setAttribute('aria-label', day + ', ' + events.get(day));
      }
      if (year === today.year && month + 1 === today.month && day === today.day) cell.setAttribute('aria-current', 'date');
    }
  }
  calendarEvents.replaceChildren();
  for (const [day, title] of events) {
    const item = document.createElement('li');
    item.textContent = day + ' · ' + title;
    calendarEvents.append(item);
  }
}
document.getElementById('fawn-calendar-app').addEventListener('click', () => {
  const today = Object.fromEntries(dateParts.formatToParts(new Date()).map(part => [part.type, Number(part.value)]));
  calendarMonth = new Date(today.year, today.month - 1, 1);
  renderCalendar();
  calendar.showModal();
});
for (const [button, offset] of [['fawn-calendar-prev', -1], ['fawn-calendar-next', 1]]) {
  document.getElementById(button).addEventListener('click', () => {
    calendarMonth.setMonth(calendarMonth.getMonth() + offset);
    renderCalendar();
  });
}

const gallery = document.getElementById('fawn-gallery-dialog');
const galleryTitle = document.getElementById('fawn-gallery-title');
const galleryContent = document.getElementById('fawn-gallery-content');
const galleryBack = document.getElementById('fawn-gallery-back');
const galleryAlbums = {
  Fawn: [
    ['fawn-portrait.webp', 'Fawn in the wildflowers'],
    ['fawn-closeup.webp', 'A cheeky close-up'],
    ['fawn-laptop.webp', 'Study time in the grass'],
    ['fawn-roadtrip.webp', 'Fawn’s iced drink road trip'],
    ['fawn-soup.webp', 'I feel like soup']
  ],
  'Sweet treats': []
};
let lastAlbumButton;

function galleryImage([file, caption], albumCover = false) {
  const img = document.createElement('img');
  img.src = 'decor/' + file;
  img.alt = albumCover ? '' : caption;
  return img;
}
function showGalleryAlbum(name) {
  galleryTitle.textContent = name;
  galleryBack.hidden = false;
  galleryContent.replaceChildren();
  if (!galleryAlbums[name].length) {
    galleryContent.append(element('p', 'No photos yet.'));
  }
  for (const photo of galleryAlbums[name]) {
    const figure = document.createElement('figure');
    const caption = document.createElement('figcaption');
    caption.textContent = photo[1];
    figure.append(galleryImage(photo), caption);
    galleryContent.append(figure);
  }
  galleryBack.focus();
}
function showGalleryAlbums(focusName) {
  galleryTitle.textContent = 'Gallery';
  galleryBack.hidden = true;
  galleryContent.replaceChildren();
  for (const [name, photos] of Object.entries(galleryAlbums)) {
    const button = document.createElement('button');
    button.type = 'button';
    const label = document.createElement('strong');
    label.textContent = name;
    const count = document.createElement('small');
    count.textContent = photos.length + (photos.length === 1 ? ' photo' : ' photos');
    const cover = photos.length ? galleryImage(photos[0], true) : element('span', '♡', 'empty-album');
    cover.classList.add('album-cover');
    cover.setAttribute('aria-hidden', 'true');
    button.append(cover, label, count);
    button.addEventListener('click', () => {
      lastAlbumButton = name;
      showGalleryAlbum(name);
    });
    galleryContent.append(button);
    if (name === focusName) button.focus();
  }
}
document.getElementById('fawn-gallery-app').addEventListener('click', () => {
  showGalleryAlbums();
  gallery.showModal();
});
galleryBack.addEventListener('click', () => showGalleryAlbums(lastAlbumButton));

