import('./bramble-petal-services.js').catch(error=>console.error('Woodland services could not load',error));
const cashierShift = import('./clover-cashier-shift.js');
cashierShift.catch(error=>console.error('The cashier shift could not load',error));
import('./clover-atm-scene.js').catch(error=>console.error('The bank scene could not load',error));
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
updatePhoneClock();
setInterval(updatePhoneClock, 1000);

const phoneMail = document.getElementById('fawn-mail-dialog');
const mailSearch = document.getElementById('fawn-mail-search');
const mailList = document.getElementById('fawn-inbox-list');
const mailMessage = document.getElementById('fawn-mail-message');
const mailBack = document.getElementById('fawn-mail-back');
const messages = {
  fairy: {sender:'The Dewdrop Dispatch · Fairy magazine', subject:'December issue · A fairy’s guide to moonlit baking', body:'Dear Fawn, your monthly fairy magazine is here! This issue has sugared violet biscuits, a tiny interview with a moth who keeps eating the guest list, and three ways to dry your wings without smudging the glitter.'},
  welcome: { subject:'A note from Fawn ♡', body:'Hi! I’m glad you found my little corner. Make yourself at home.' },
  recipe: { subject:'Recipe book', body:'I’m keeping my baking notes in the recipe book. If anything looks pink enough to eat, it probably ended up in there.' }
};
let openedMail;
function openFawnMail() {
  mailList.hidden = false;
  mailMessage.hidden = true;
  mailSearch.value = '';
  filterFawnMail();
  if (!phoneMail.open) phoneMail.showModal();
}
document.getElementById('fawn-mail-app').addEventListener('click', openFawnMail);
function filterFawnMail() {
  const query = mailSearch.value.trim().toLowerCase();
  const rows = [...phoneMail.querySelectorAll('[data-mail]')];
  for (const row of rows) row.hidden = !row.textContent.toLowerCase().includes(query);
  document.getElementById('fawn-mail-empty').hidden = rows.some(row => !row.hidden);
}
mailSearch.addEventListener('input', filterFawnMail);
phoneMail.querySelector('.fawn-mail-rows').addEventListener('click', event => {
  const row = event.target.closest('[data-mail]');
  if (!row) return;
  const id = row.dataset.mail;
  const message = messages[id];
  document.getElementById('fawn-mail-subject').textContent = message.subject;
  document.getElementById('fawn-mail-sender').textContent = message.sender || 'Fawn · Pink Clover Woods';
  document.getElementById('fawn-mail-body').textContent = message.body;
  document.getElementById('fawn-mail-recipe-link').hidden = id !== 'recipe';
  visitWork.hidden = !message.route;
  if (message.route) visitWork.href = message.route;
  if (jobsState.mail[id] && !jobsState.mail[id].read) {
    jobsState.mail[id].read = true;
    saveJobState();
    renderJobMail();
  }
  openedMail = row;
  mailList.hidden = true;
  mailMessage.hidden = false;
  mailBack.focus();
});
mailBack.addEventListener('click', () => {
  mailMessage.hidden = true;
  mailList.hidden = false;
  openedMail?.focus();
});
document.getElementById('fawn-mail-recipe-link').addEventListener('click', () => phoneMail.close());

const woodlandJobs = {
  cashier: ['Cashier', 'Clover Corner Market', '#clover-corner', [
    ['Bramble is at the produce belt', 'Can you open a till and scan Bramble’s vegetables?'],
    ['Another basket at Clover Corner', 'The animals have more produce to check out. Open the cashier shift to help.']
  ]],
  chef: ['Chef', 'Moonbeam Bakery', '#recipes', [
    ['A vanilla cake for the picnic', 'The picnic order just came in. Can you pull the Vanilla Cloud Cake card before we start mixing?'],
    ['The jam jar is open', 'We have raspberry jam left over from the morning bake. Could you check the Little Lantern Jam Cookies card for the next batch?']
  ]],
  vet: ['Vet', 'Woodland Animal Rescue', '#animal-rescue', [
    ['Today’s patient check-in', 'Hi, Juniper here! The daily roster is up. Could you check in the first patient and look over their chart?'],
    ['Help with the afternoon charts', 'Could you review any waiting charts and help the patients who are ready to go home?']
  ]],
  librarian: ['Librarian', 'Bramble Library', '#bramble-library', [
    ['A book with a stowaway', 'Could you check the returns desk? One book came back with a pressed leaf and possibly a sleeping mouse.'],
    ['Room on the bottom shelf', 'The smallest readers are coming in. Could you help get the bottom shelf ready?']
  ]],
  courier: ['Courier', 'Petal Post Office', '#petal-post', [
    ['A parcel for Fawn', 'We need someone to check the collection shelf. Fawn’s parcel is wrapped in a leaf, and it keeps chirping.'],
    ['Butterfly on break', 'Our butterfly courier has stopped for a flower break. Could you check the post office for the next delivery?']
  ]],
  editor: ['Magazine editor', 'Dewdrop News Station', '#fairy-magazine', [
    ['We need a second pair of eyes', 'The moth has eaten a corner of the proof. Could you read the issue notice and tell us what’s still there?'],
    ['Violets on the cover', 'We’re putting the next proof together. Could you check the issue board before we send it to print?']
  ]],
  forecaster: ['Weather forecaster', 'Dewdrop News Station · Weather', '#firefly-weather', [
    ['Mist rolling in by the ferns', 'The frogs say it’s about to rain. Could you check tonight’s forecast at the desk?'],
    ['Firefly count at the pond', 'The fireflies are coming out early. Could you check the evening report before the lanterns go on?']
  ]]
};
const jobsKey = 'fawn-woodland-jobs-v1';
const jobPicker = document.getElementById('woodland-job');
const jobStatus = document.getElementById('woodland-job-status');
const soundToggle = document.getElementById('woodland-job-sound');
const jobAlert = document.getElementById('woodland-job-alert');
const jobAlertText = document.getElementById('woodland-job-alert-text');
const mailBadge = document.getElementById('woodland-mail-badge');
const inboxRows = phoneMail.querySelector('.fawn-mail-rows');
const visitWork = document.getElementById('woodland-job-visit');
const jobMail = new Map();
const workRows = new Map();
const requestDelays = [7000, 75000];
let jobsState = {job:'', joined:0, sound:false, mail:{}};
let requestTimer;
let jobAudio;

for (const [job, [label, sender, route, requests]] of Object.entries(woodlandJobs)) {
  jobPicker.add(new Option(label + ' · ' + sender, job));
  requests.forEach(([subject, body], i) => {
    jobMail.set(job + '-' + i, {sender, route, subject, body});
  });
}
try {
  const saved = JSON.parse(localStorage.getItem(jobsKey));
  if (saved) {
    if (Object.hasOwn(woodlandJobs, saved.job) && Number.isFinite(saved.joined)) {
      jobsState.job = saved.job;
      jobsState.joined = saved.joined;
    }
    jobsState.sound = saved.sound === true;
    for (const id of jobMail.keys()) {
      const entry = saved.mail?.[id];
      if (Number.isFinite(entry?.at)) jobsState.mail[id] = {at:entry.at, read:entry.read === true};
    }
  }
} catch {}
jobPicker.value = jobsState.job;
soundToggle.checked = jobsState.sound;

function saveJobState() {
  try { localStorage.setItem(jobsKey, JSON.stringify(jobsState)); } catch {}
}
function prepareJobAudio() {
  if (!soundToggle.checked) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  try {
    jobAudio ??= new Audio();
    if (jobAudio.state === 'suspended') jobAudio.resume().catch(() => {});
  } catch {}
}
function playJobPing() {
  if (!jobsState.sound || jobAudio?.state !== 'running') return;
  const now = jobAudio.currentTime;
  const volume = jobAudio.createGain();
  volume.gain.setValueAtTime(.001 + .27 * window.woodlandVolume.master(), now);
  volume.gain.exponentialRampToValueAtTime(.001, now + .32);
  volume.connect(jobAudio.destination);
  const tone = jobAudio.createOscillator();
  tone.frequency.setValueAtTime(784, now);
  tone.frequency.setValueAtTime(1047, now + .09);
  tone.connect(volume);
  tone.onended = () => volume.disconnect();
  tone.start();
  tone.stop(now + .33);
}
function renderJobMail() {
  const delivered = Object.entries(jobsState.mail).sort((a,b) => a[1].at - b[1].at);
  for (const [id, entry] of delivered) {
    if (!workRows.has(id)) {
      const message = jobMail.get(id);
      const row = document.createElement('button');
      row.type = 'button';
      row.dataset.mail = id;
      const icon = document.createElement('span');
      icon.className = 'fawn-mail-avatar';
      icon.textContent = '✦';
      icon.setAttribute('aria-hidden','true');
      const details = document.createElement('span');
      const sender = document.createElement('strong');
      const subject = document.createElement('span');
      const tag = document.createElement('small');
      sender.textContent = message.sender;
      subject.textContent = message.subject;
      tag.textContent = 'Work request';
      details.append(sender, subject, tag);
      row.append(icon, details);
      inboxRows.prepend(row);
      messages[id] = message;
      workRows.set(id, row);
    }
    workRows.get(id).toggleAttribute('data-unread', !entry.read);
  }
  const unread = delivered.filter(([, entry]) => !entry.read);
  const latest = unread.at(-1)?.[0];
  jobAlert.hidden = !latest;
  mailBadge.hidden = !latest;
  mailBadge.textContent = String(unread.length);
  mailBadge.setAttribute('aria-label', unread.length + ' unread work requests');
  jobAlertText.textContent = latest ? 'New work mail from ' + jobMail.get(latest).sender : '';
  filterFawnMail();
}
function scheduleJobRequests() {
  clearTimeout(requestTimer);
  const job = jobsState.job;
  if (!job) return;
  let delivered = false;
  for (const [i, delay] of requestDelays.entries()) {
    const id = job + '-' + i;
    if (jobsState.mail[id]) continue;
    const remaining = jobsState.joined + delay - Date.now();
    if (remaining > 0) {
      requestTimer = setTimeout(scheduleJobRequests, remaining);
      break;
    }
    jobsState.mail[id] = {at:jobsState.joined + delay, read:false};
    delivered = true;
  }
  if (delivered) {
    saveJobState();
    renderJobMail();
    playJobPing();
  }
}
function updateJobStatus() {
  jobStatus.textContent = jobsState.job ? 'On duty as ' + woodlandJobs[jobsState.job][0] + '.' : 'You’re off duty.';
}
jobPicker.addEventListener('change', () => {
  jobsState.job = jobPicker.value;
  jobsState.joined = Date.now();
  saveJobState();
  prepareJobAudio();
  updateJobStatus();
  scheduleJobRequests();
});
soundToggle.addEventListener('change', () => {
  jobsState.sound = soundToggle.checked;
  saveJobState();
  prepareJobAudio();
});
document.addEventListener('pointerdown', prepareJobAudio);
document.getElementById('woodland-job-open-mail').addEventListener('click', () => openFawnMail());
visitWork.addEventListener('click', () => {
  phoneMail.close();
  if (visitWork.getAttribute('href') === '#clover-corner') {
    cashierShift.then(()=>document.dispatchEvent(new Event('clover:open-cashier-shift'))).catch(()=>{});
  }
});
updateJobStatus();
renderJobMail();
scheduleJobRequests();

const phoneCall = document.getElementById('fawn-call-dialog');
const dialScreen = document.getElementById('fawn-dial-screen');
const activeCall = document.getElementById('fawn-active-call');
const numberDisplay = document.getElementById('fawn-dial-number');
const dialError = document.getElementById('fawn-dial-error');
const callButton = document.getElementById('fawn-call-toggle');
const endButton = document.getElementById('fawn-end-call');
const callStatus = document.getElementById('fawn-call-status');
const callTranscript = document.getElementById('fawn-call-transcript');

const dispatchExtension = '7000';
const woodlandContacts = [
  [dispatchExtension, 'Woodland Emergency Dispatch (in game)', []],
  ['86142739', 'Fawn', [
    'Oh, hello! Fawn speaking. I’d stay and chat, but I put icing on a warm cake and it’s making a run for the edge. Bye, darling!',
    'Oh hi! I can’t stay. There’s a ribbon tied to the kettle and I’m about to learn why. Bye, darling!',
    'Hello, love! I’d chat longer, but the rain just started and I’ve left my book open on the windowsill.'
  ]],
  ['82431976', 'Woodland Animal Rescue', [
    'Juniper speaking! Our smallest patient got stuck in a teacup. The teacup has been discharged and the hedgehog is demanding a biscuit.',
    'Today we rescued a duckling from a flowerpot. The duckling is adamant it was gardening.',
    'A siskin flew into our waiting room, inspected the seed mix, and left a strongly worded chirp.'
  ]],
  ['87961825', 'Dewdrop News Station', [
    'The Dewdrop Dispatch! Your issue is in Fawn Mail. I’d read you the cover story, but our moth editor has eaten half the proof.',
    'Next month we are interviewing a fairy who rents out umbrellas to beetles.',
    'Our mushroom recipe called for a pinch of moonlight, which is unfortunately not sold by the spoonful.'
  ]],
  ['83570246', 'Moonbeam Bakery', [
    'The strawberry buns are cooling by the window. If anyone asks, the missing one was a quality control incident.',
    'The cake is ready, but the sugar mice have negotiated first slice.',
    'The oven is warm and the jam tarts are cooling. Please disregard the flour tracks. They are our baker’s.'
  ]],
  ['89261437', 'Bramble Library', [
    'Your book is ready. A mouse is still using page forty as a blanket, but we’ll have a word.',
    'The reading room is open. Whisper gently today, the encyclopedias are napping.'
  ]],
  ['85374619', 'Petal Post Office', [
    'We can send that letter by butterfly, but she takes a flower break every three minutes.',
    'One parcel for Fawn arrived wrapped in a leaf. The return address just says under the big mushroom.'
  ]],
  ['87649253', 'Pink Clover Bank', [
    'Pink Clover Bank. Our teller is at the counter. For cash, the pink ATM is beside the door.',
    'Pink Clover Bank speaking. Your balance and recent activity are in the banking app in My Space.'
  ]],
  ['86490327', 'Dewdrop News Station · Weather', [
    'Tonight’s forecast is a little mist, a little moon, and an unreasonable number of glittery bugs.',
    'We’re expecting a chance of rain. The frogs have already cancelled their indoor plans.'
  ]]
];
const contactsByNumber = new Map(woodlandContacts.map(([number, name, replies]) => [number, {name, replies}]));
const callContact = document.getElementById('fawn-call-contact');
const contactPages = new Map([['86142739', 'profile'], ['82431976', 'animal-rescue'], ['87961825', 'news-station'], ['83570246', 'recipes'], ['89261437', 'bramble-library'], ['85374619', 'petal-post'], ['86490327', 'news-weather'], ['87649253', 'clover-bank']]);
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
  row.append(entry);
  if (contactPages.has(number)) row.append(pageLink);
  contactList.append(row);
}

const dispatchPanel = document.createElement('div');
dispatchPanel.className = 'woodland-dispatch';
dispatchPanel.hidden = true;
dispatchPanel.innerHTML = `
  <p class="dispatch-fineprint">Fictional call for Fawn Notes. For a real emergency, use your own phone to call local emergency services.</p>
  <ol class="dispatch-transcript" aria-label="Call conversation" aria-live="polite"></ol>
  <div class="dispatch-choices" aria-label="Quick replies"></div>
  <form class="dispatch-response">
    <label>Type a reply <input name="reply" maxlength="150" required autocomplete="off"></label>
    <button type="submit">Reply</button>
  </form>`;
callTranscript.after(dispatchPanel);
const dispatchLog = dispatchPanel.querySelector('ol');
const dispatchChoices = dispatchPanel.querySelector('.dispatch-choices');
const dispatchForm = dispatchPanel.querySelector('form');
const dispatchStyle = document.createElement('style');
dispatchStyle.textContent = `
.woodland-dispatch {text-align:left;max-width:26rem;margin:.55rem auto;color:#512d43}
.dispatch-fineprint {font-size:.74rem;line-height:1.35}
.dispatch-transcript {display:grid;gap:.4rem;max-height:13rem;overflow:auto;margin:.55rem 0;padding:.4rem;list-style:none;background:#f9e5f1;border:1px solid #d7aec6;border-radius:.65rem}
.dispatch-transcript li {width:fit-content;max-width:94%;overflow-wrap:anywhere;background:#fff7fa;border-radius:.55rem;padding:.38rem .5rem;font-size:.84rem}
.dispatch-transcript li[data-caller] {justify-self:end;background:#ead9f4}
.dispatch-choices {display:flex;flex-wrap:wrap;gap:.3rem;margin:.4rem 0}
.dispatch-response {display:flex;align-items:end;flex-wrap:wrap;gap:.4rem;margin:.4rem 0}
.dispatch-response label {display:grid;gap:.2rem;flex:1;min-width:8rem}
.dispatch-response input {min-width:0;width:100%;box-sizing:border-box}
`;
document.head.append(dispatchStyle);
let dispatchStep = '', dispatchService = '', dispatchPlace = '';
const dispatchServices = {
  police:{name:'Woodland police',question:'Is the trouble still happening, or has it stopped?',answers:['Still happening','It has stopped','I’m not sure']},
  fire:{name:'fire brigade',question:'Is anyone still inside or near the smoke?',answers:['Someone is still inside','Everyone is outside','I’m not sure']},
  medical:{name:'hospital ambulance team',question:'Is the person awake and talking?',answers:['Awake and talking','Not responding','I’m not sure']}
};
function dispatchMessage(text, caller=false) {
  const bubble = document.createElement('li');
  bubble.toggleAttribute('data-caller',caller);
  bubble.textContent = (caller?'You: ':'Dispatcher: ')+text;
  dispatchLog.append(bubble);
  dispatchLog.scrollTop = dispatchLog.scrollHeight;
}
function dispatchQuickReplies(replies) {
  dispatchChoices.replaceChildren();
  for (const reply of replies) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = reply;
    button.addEventListener('click',()=>handleDispatchReply(reply));
    dispatchChoices.append(button);
  }
}
function beginDispatch() {
  stopRinging();
  callStatus.textContent = 'Connected · In-game dispatch';
  dispatchPanel.hidden = false;
  dispatchLog.replaceChildren();
  dispatchForm.hidden = false;
  dispatchForm.reset();
  dispatchStep = 'service';
  dispatchMessage('Woodland Emergency Dispatch. What’s happening?');
  dispatchQuickReplies(['Police','Fire brigade','Hospital / ambulance']);
  dispatchChoices.querySelector('button').focus();
}
function handleDispatchReply(value) {
  const reply=value.trim();
  if(!dispatchStep||!reply)return;
  dispatchMessage(reply,true);
  if(dispatchStep==='service'){
    const service = /fire|smoke|burning/i.test(reply) ? 'fire'
      : /hospital|ambulance|medic|injur|hurt|unwell|fell|sick|unconscious/i.test(reply) ? 'medical'
      : /police|stol|theft|break.in|disturbance|lost|missing/i.test(reply) ? 'police' : '';
    if(!service){
      dispatchMessage('Should I send the police, fire brigade, or an ambulance?');
      dispatchChoices.querySelector('button')?.focus();
      return;
    }
    dispatchService=service;
    dispatchStep='place';
    dispatchMessage('Where in the woodland should the crew go?');
    dispatchQuickReplies(['Clover Corner Market','Moonbeam Bakery','Bramble Library','Petal Post']);
  }else if(dispatchStep==='place'){
    dispatchPlace=reply;
    dispatchStep='details';
    const service=dispatchServices[dispatchService];
    dispatchMessage(service.question);
    dispatchQuickReplies(service.answers);
  }else if(dispatchStep==='details'){
    const uncertain=/unsure|not sure|don.t know|unknown|uncertain/i.test(reply);
    const needsMedical = dispatchService==='fire' && (uncertain || /still inside|trapped|someone.*inside|^yes/i.test(reply)) && !/no one|nobody|everyone.*out/i.test(reply);
    const crew=needsMedical?'the fire brigade and an ambulance':dispatchServices[dispatchService].name;
    const note=dispatchService==='medical' && /not responding|unconscious|not awake/i.test(reply)
      ? 'I’ve told the team the person is unresponsive. '
      : dispatchService==='police' && /stopped|over|left/i.test(reply)
        ? 'I’ve told the officers the trouble has stopped. '
        : uncertain ? 'I’ve told the crew some details are still unclear. ' : '';
    dispatchMessage(note+'I’m sending '+crew+' to '+dispatchPlace+'.');
    callStatus.textContent='Help dispatched · In game';
    dispatchStep='';
    dispatchForm.hidden=true;
    dispatchQuickReplies([]);
    endButton.focus();
    return;
  }
  dispatchForm.elements.reply.focus({preventScroll:true});
}
dispatchForm.addEventListener('submit',event=>{
  event.preventDefault();
  const reply=dispatchForm.elements.reply.value;
  dispatchForm.reset();
  handleDispatchReply(reply);
});

const callCounts = Object.create(null);
let dialed = '';
let ringContext;
let keypadContext;
let keypadTone;
const keypadDigits = '123456789*0#';
const keypadRows = [697, 770, 852, 941];
const keypadColumns = [1209, 1336, 1477];

function playKeypadTone(digit) {
  if (!window.woodlandVolume.master()) return;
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
    envelope.gain.linearRampToValueAtTime(.17 * window.woodlandVolume.master(), start + .006);
    envelope.gain.setValueAtTime(.17 * window.woodlandVolume.master(), start + .085);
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
  if (!window.woodlandVolume.master()) return;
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
        gain.gain.value = .115 * window.woodlandVolume.master();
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
  dispatchStep = '';
  dispatchForm.hidden = true;
  dispatchQuickReplies([]);
  clearTimeout(answerTimer);
  clearTimeout(hangupTimer);
  stopRinging();
  window.woodlandDialogue?.stop(callTranscript);
  callStatus.textContent = 'Call ended';
  endButton.textContent = 'Back to keypad';
}
function resetDialer() {
  endFawnCall();
  dispatchPanel.hidden = true;
  dispatchLog.replaceChildren();
  dialed = '';
  showDigits();
  activeCall.hidden = true;
  dialScreen.hidden = false;
  window.woodlandDialogue?.stop(callTranscript);
  callTranscript.textContent = '';
  endButton.textContent = 'End call';
}
function answerFawnCall(reply) {
  stopRinging();
  callStatus.textContent = 'Connected';
  if (window.woodlandDialogue) {
    window.woodlandDialogue.speak(callTranscript,reply,{
      pitch:285, done:() => { hangupTimer = setTimeout(endFawnCall,2500); }
    });
  } else {
    callTranscript.textContent = reply;
    hangupTimer = setTimeout(endFawnCall,14000);
  }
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
  if (dialed === dispatchExtension) {
    answerTimer = setTimeout(beginDispatch,1200);
    return;
  }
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




if (!document.documentElement.hasAttribute('data-town-only')) import('./new-leaf.js?v=20261231-access-2').catch(error=>console.error('New Leaf could not load',error));
