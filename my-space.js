import './woodland-fitting.js?v=3';
import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.89.0';

const byId = id => document.getElementById(id);
const returnedFromEmail = new URLSearchParams(location.search).has('code');
const client = createClient('https://gjsoaxehzgbapsxozium.supabase.co',
  'sb_publishable_RFOLNch3AZ5s_Ft2W9fl6w_1Ftn1ady',
  {auth:{flowType:'pkce', storageKey:'fawn-my-space-auth'}});
const authDialog = byId('space-auth');
const authForm = byId('space-auth-form');
const profileForm = byId('resident-form');
const phoneForm = byId('resident-text');
const conversationPicker = byId('resident-conversations');
const status = byId('space-status');
let user;
let resident;
let messages = [];
let sessionVersion = 0;
let loadingMail = false;

const months = Array.from({length:12}, (_, i) =>
  new Intl.DateTimeFormat('en', {month:'long', timeZone:'UTC'}).format(new Date(Date.UTC(2024, i, 1))));
months.forEach((month,i) => profileForm.elements.birth_month.add(new Option(month, i + 1)));

function displayText(id, value) { byId(id).textContent = value; }
function siteHome() { return new URL('./', location.href).href; }
function authNotice(message) { displayText('space-auth-status', message); }

function drawBarcode(code) {
  const patterns = [0x034,0x121,0x061,0x160,0x031,0x130,0x070,0x025,0x124,0x064];
  const canvas = byId('resident-barcode');
  const context = canvas.getContext('2d');
  if (!context) return;
  const chars = [0x094, ...[...code].map(digit => patterns[Number(digit)]), 0x094];
  const unit = Math.floor(canvas.width / (chars.length * 16 + 20));
  let x = Math.floor((canvas.width - unit * (chars.length * 16 - 1)) / 2);
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#392733';
  for (const pattern of chars) {
    for (let i = 0; i < 9; i++) {
      const width = pattern & (1 << (8-i)) ? 3 * unit : unit;
      if (i % 2 === 0) context.fillRect(x, 4, width, canvas.height - 8);
      x += width;
    }
    x += unit;
  }
  canvas.setAttribute('aria-label', 'Resident barcode ' + code);
}

function renderResident() {
  byId('resident-id-card').hidden = !resident;
  byId('resident-tools').hidden = !resident;
  profileForm.reset();
  byId('resident-extras').hidden = !resident;
  byId('resident-edit').hidden = !resident;
  profileForm.hidden = Boolean(resident);
  byId('resident-edit').textContent = 'Edit ID';
  byId('resident-edit').setAttribute('aria-expanded','false');
  if (!resident) return;
  for (const field of ['display_name','animal','birth_day','birth_month','birth_year','sex']) {
    profileForm.elements[field].value = resident[field] ?? '';
  }

  const serial = String(resident.resident_no);
  const barcode = '8' + serial.padStart(10, '0');
  displayText('resident-name', resident.display_name);
  displayText('resident-birthdate', [resident.birth_day, months[resident.birth_month - 1], resident.birth_year].filter(Boolean).join(' '));
  displayText('resident-species', resident.animal);
  displayText('resident-sex', resident.sex);
  displayText('resident-number', 'PCW-' + serial.padStart(8, '0'));
  displayText('resident-chip-code', 'Woodland chip · ' + serial.padStart(8, '0') + '-PCW');
  displayText('resident-signature', resident.display_name);
  displayText('resident-barcode-number', barcode);
  displayText('resident-phone-number', 'Your number · ' + (walletState?.unlimited ? '86142739' : resident.phone_number));
  const avatar = byId('resident-avatar');
  avatar.hidden = !resident.photo;
  if (resident.photo) avatar.src = resident.photo;
  else avatar.removeAttribute('src');
  drawBarcode(barcode);
}

async function loadResident(version) {
  const {data,error} = await client.from('fawn_residents').select('*').maybeSingle();
  if (version !== sessionVersion) return;
  if (error) {
    status.textContent = 'The Resident Registry is unavailable. Please try again later.';
    return;
  }
  resident = data;
  syncJournal();
  profileForm.hidden = false;
  status.textContent = '';
  renderResident();
  if (!byId('petal-parcels').hidden) void loadPrivateParcels();
  if (resident) {
    fetchWallet();
    loadCloset();
    await loadMessages();
  }
}

function openSpace() {
  if (location.hash !== '#my-space') location.hash = 'my-space';
}
async function syncSession(session) {
  const identity = session?.user ?? null;
  if (identity?.id === user?.id && user) return;
  user = identity;
  window.dispatchEvent(new CustomEvent('woodland-fitting-account',{detail:user?.id ?? null}));
  clearParcelViewer();
  const version = ++sessionVersion;
  resident = null;
  byId('market-receipt').hidden = true;
  syncJournal();
  void syncResidentMood();
  messages = [];
  clearWallet();
  conversationPicker.replaceChildren(new Option('New chat',''));
  profileForm.reset();
  profileForm.hidden = true;
  byId('resident-id-card').hidden = true;
  byId('resident-tools').hidden = true;
  byId('resident-avatar').removeAttribute('src');
  byId('resident-letter-list').replaceChildren();
  byId('resident-text-list').replaceChildren();
  byId('resident-letter').reset();
  phoneForm.reset();
  byId('space-private').hidden = !user;
  byId('space-nav').hidden = !user;
  byId('space-signin').hidden = Boolean(user);
  if (!user) {
    if (location.hash === '#my-space') location.hash = 'home';
    return;
  }
  if (authDialog.open) authDialog.close();
  if (returnedFromEmail) {
    let journalReturn=false, groceryReturn=false;
    try {
      journalReturn=sessionStorage.getItem('fawn-return-to-journal')==='true';
      sessionStorage.removeItem('fawn-return-to-journal');
      groceryReturn=sessionStorage.getItem('fawn-return-to-groceries')==='true';
      sessionStorage.removeItem('fawn-return-to-groceries');
    } catch {}
    if (journalReturn) location.hash='journal';
    else if (groceryReturn) location.hash='clover-corner';
    else if (shopItems.has(pendingProduct)) location.hash = shopItems.get(pendingProduct).kind === 'grocery' ? 'clover-corner' : 'thimble-and-bow';
    else openSpace();
  }
  status.textContent = 'Opening My Space…';
  await loadResident(version);
}
client.auth.onAuthStateChange((_, session) => setTimeout(() => syncSession(session), 0));

byId('space-signin').addEventListener('click', () => {
  authNotice('');
  authDialog.showModal();
});
authForm.addEventListener('submit', async event => {
  event.preventDefault();
  const control = authForm.querySelector('button');
  control.disabled = true;
  authNotice('Sending your link…');
  try {
    const {error} = await client.auth.signInWithOtp({
      email:authForm.elements.email.value.trim(), options:{emailRedirectTo:siteHome()}
    });
    authNotice(error ? 'The sign-in email couldn’t be sent. Try again in a moment.' :
      'Check your inbox and open the link in the same browser.');
  } catch { authNotice('Couldn’t connect. Please try again.'); }
  finally { control.disabled = false; }
});
byId('space-signout').addEventListener('click', async () => {
  const {error} = await client.auth.signOut({scope:'local'});
  if (error) status.textContent = 'Couldn’t sign out. Please try again.';
});
byId('resident-flip').addEventListener('click', () => {
  const front = byId('resident-id-front');
  front.hidden = !front.hidden;
  byId('resident-id-back').hidden = !front.hidden;
  byId('resident-flip').textContent = front.hidden ? 'Show front' : 'Flip ID card';
});
byId('resident-chip').addEventListener('click', event => {
  const chip = byId('resident-chip-code');
  chip.hidden = !chip.hidden;
  event.currentTarget.setAttribute('aria-expanded', String(!chip.hidden));
});

async function preparePhoto(file) {
  if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) {
    throw new Error('Choose a PNG, JPEG, or WebP animal picture under 8 MB.');
  }
  const image = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 320 / Math.max(image.width,image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    const photo = canvas.toDataURL('image/webp', .78);
    if (!photo.startsWith('data:image/webp;') || photo.length > 350000) throw new Error('Try a smaller animal picture.');
    return photo;
  } finally { image.close(); }
}
profileForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (!user) return;
  const version = sessionVersion;
  const control = profileForm.querySelector('button');
  control.disabled = true;
  const fields = profileForm.elements;
  try {
    const row = {display_name:fields.display_name.value.trim(), animal:fields.animal.value.trim(),
      birth_day:Number(fields.birth_day.value) || null, birth_month:Number(fields.birth_month.value) || null, birth_year:Number(fields.birth_year.value),
      sex:fields.sex.value};
    if (fields.photo.files.length) row.photo = await preparePhoto(fields.photo.files[0]);
    if (version !== sessionVersion) return;
    const table = client.from('fawn_residents');
    const transaction = resident ? table.update(row).eq('user_id', user.id) : table.insert(row);
    const {data,error} = await transaction.select('*').single();
    if (version !== sessionVersion) return;
    if (error) {
      status.textContent = error.code === '23505' ? 'That woodland number is taken, or your ID already exists. Try another number or reload.' : error.code === 'P0001' ? error.message : 'Couldn’t save your ID. Check the fields and try again.';
      return;
    }
    resident = data;
  syncJournal();
    renderResident();
    status.textContent = 'Your Resident ID is saved.';
    fetchWallet();
    loadCloset();
    await loadMessages();
  } catch (error) {
    if (version === sessionVersion) status.textContent = error.message || 'Couldn’t save your ID.';
  } finally { control.disabled = false; }
});

function renderMessage(message) {
  const sent = message.sender === user.id;
  const row = document.createElement('article');
  row.className = 'resident-message';
  row.toggleAttribute('data-sent', sent);
  const title = document.createElement('strong');
  title.textContent = sent ? 'To ' + message.recipient_address : message.sender_name + ' · ' + message.sender_address;
  const body = document.createElement('p');
  body.textContent = message.body;
  if (message.kind === 'letter') {
    row.classList.add('petal-letter');
    const envelope = document.createElement('details');
    const cover = document.createElement('summary');
    const stamp = document.createElement('img');
    stamp.className = 'petal-letter-stamp';
    stamp.src = 'decor/woodland-deer-stamp.webp';
    stamp.alt = '';
    const heading = document.createElement('strong');
    heading.textContent = message.subject || 'Untitled letter';
    const line = document.createElement('small');
    line.textContent = sent ? 'Sent to ' + message.recipient_address : 'From ' + message.sender_name;
    cover.append(stamp,heading,line);
    const paper = document.createElement('div');
    paper.className = 'petal-letter-paper';
    const date = document.createElement('time');
    date.dateTime = message.sent_at || '';
    const posted = new Date(message.sent_at);
    date.textContent = message.sent_at && Number.isFinite(posted.getTime())
      ? new Intl.DateTimeFormat('en-BB',{dateStyle:'long',timeStyle:'short',timeZone:'America/Barbados'}).format(posted) : '';
    const route = document.createElement('p');
    route.textContent = 'From ' + message.sender_name + ' (' + message.sender_address + ') · To ' + message.recipient_address;
    paper.append(date,route,body);
    envelope.append(cover,paper);
    row.append(envelope);
  } else {
    if (message.subject) body.textContent = message.subject + '\n' + message.body;
    row.append(title,body);
  }
  if (!sent && message.kind === 'letter') {
    const reply = document.createElement('button');
    reply.type = 'button';
    reply.textContent = 'Reply';
    reply.addEventListener('click', () => {
      const fields = byId('resident-letter').elements;
      fields.address.value = message.sender_address;
      fields.subject.value = ('Re: ' + message.subject).slice(0,100);
      fields.body.focus();
    });
    row.querySelector('.petal-letter-paper').append(reply);
  }
  return row;
}
function contactOf(message) {
  return message.sender === user.id ? message.recipient_address : message.sender_address;
}
function renderMessages() {
  if (!user || !resident) return;
  const letters = messages.filter(message => message.kind === 'letter');
  const texts = messages.filter(message => message.kind === 'text');
  const contacts = new Set(texts.map(contactOf));
  const selected = conversationPicker.value;
  conversationPicker.replaceChildren(new Option('New chat',''));
  for (const contact of contacts) conversationPicker.add(new Option(contact, contact));
  conversationPicker.value = contacts.has(selected) ? selected : '';
  byId('resident-letter-list').replaceChildren(...letters.map(renderMessage));
  if (!letters.length) displayText('resident-letter-list','No letters yet.');
  renderTexts();
}
function renderTexts() {
  const contact = conversationPicker.value;
  const rows = messages.filter(message => message.kind === 'text' && contact && contactOf(message) === contact);
  byId('resident-text-list').replaceChildren(...rows.reverse().map(renderMessage));
}
conversationPicker.addEventListener('change', () => {
  phoneForm.elements.address.value = conversationPicker.value;
  renderTexts();
});
async function loadMessages(preferredContact) {
  if (!user || !resident || (loadingMail && !preferredContact)) return;
  const version = sessionVersion;
  loadingMail = true;
  try {
    const {data,error} = await client.from('fawn_messages').select('*').order('sent_at',{ascending:false}).limit(150);
    if (error || version !== sessionVersion) return;
    messages = data;
    renderMessages();
    if (preferredContact) {
      conversationPicker.value = preferredContact;
      renderTexts();
    }
  } finally { loadingMail = false; }
}
for (const [id, kind] of [['resident-letter','letter'],['resident-text','text']]) {
  const form = byId(id);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!resident || !user) return;
    const version = sessionVersion;
    const control = form.querySelector('button');
    const address = form.elements.address.value.trim().toUpperCase();
    control.disabled = true;
    try {
      const {error} = await client.rpc('fawn_send', {p_kind:kind, p_address:address,
        p_subject:form.elements.subject?.value.trim() || '', p_body:form.elements.body.value.trim()});
      if (version !== sessionVersion) return;
      if (error) {
        status.textContent = error.code === 'P0001' ? error.message : 'The message couldn’t be sent. Try again.';
        return;
      }
      form.elements.body.value = '';
      status.textContent = kind === 'letter' ? 'Letter sent.' : 'Text sent.';
      await loadMessages(kind === 'text' ? address : undefined);
    } catch { if (version === sessionVersion) status.textContent = 'Couldn’t connect. Try again.'; }
    finally { control.disabled = false; }
  });
}
function refreshPrivateMail() {
  if (location.hash === '#my-space' && !document.hidden) loadMessages();
}
window.addEventListener('hashchange', refreshPrivateMail);
setInterval(refreshPrivateMail, 12000);

const walletApp = byId('resident-wallet-app');
const walletPanel = byId('resident-wallet');
const transfer = byId('resident-transfer');
const deposit = byId('resident-deposit');
const walletStatus = byId('resident-wallet-status');
const money = new Intl.NumberFormat('en', {style:'currency', currency:'USD'});
let walletState;
let walletBusy = false;
let pendingProduct = '';
try { pendingProduct = sessionStorage.getItem('fawn-pending-shop-item') || ''; } catch {}

function clearWallet() {
  walletState = undefined;
  displayText('clover-card-tail','VIRTUAL CARD');
  byId('resident-credit-card').hidden = true;
  displayText('resident-card-number', '');
  displayText('resident-balance', '');
  byId('resident-wallet-history').replaceChildren();
  byId('resident-extras').hidden = true;
  byId('resident-edit').hidden = true;
  byId('resident-messages').hidden = true;
  byId('resident-messages-app').setAttribute('aria-expanded','false');
  byId('resident-card-pin').hidden = true;
  displayText('resident-card-pin','');
  displayText('resident-cash','');
  byId('resident-closet').replaceChildren();
  atm.reset();
  byId('clover-cashier-form').reset();
  byId('tailor-till').reset();
  walletPanel.hidden = true;
  walletApp.setAttribute('aria-expanded','false');
}
function showWallet() {
  walletPanel.hidden = false;
  walletApp.setAttribute('aria-expanded','true');
  byId('resident-messages').hidden = true;
  byId('resident-messages-app').setAttribute('aria-expanded','false');
  fetchWallet();
}
function updateWallet(data) {
  walletState = data;
  byId('resident-credit-card').hidden = false;
  const [label, digits] = data.card.split('-');
  displayText('clover-card-tail',digits?.length >= 4 ? '•••• ' + digits.slice(-4) : 'VIRTUAL CARD');
  displayText('resident-card-number', label + ' ' + digits.match(/.{1,3}/g).join(' '));
  displayText('resident-balance', data.unlimited ? 'Balance · Unlimited' : 'Balance · ' + money.format(data.balance / 100));
  if (data.unlimited) {
    displayText('resident-phone-number','Your number · 86142739');
    const avatar = byId('resident-avatar');
    if (!resident.photo) {
      avatar.src = 'decor/fawn-portrait.webp';
      avatar.hidden = false;
    }
  }
  const items = data.activity.map(entry => {
    const item = document.createElement('li');
    item.textContent = entry.label + ' · ' + money.format(entry.cents / 100);
    return item;
  });
  byId('resident-wallet-history').replaceChildren(...items);
}
async function fetchWallet(action = 'read', reference = '', cents = 0) {
  if (!resident || !user || walletBusy) return;
  const version = sessionVersion;
  walletBusy = true;
  const controls = [deposit, transfer.querySelector('button')];
  for (const control of controls) control.disabled = true;
  walletStatus.textContent = 'Checking your wallet…';
  try {
    const {data,error} = await client.rpc('woodland_wallet',{p_action:action,p_reference:reference,p_cents:cents});
    if (version !== sessionVersion) return;
    if (error) {
      walletStatus.textContent = error.code === 'P0001' ? error.message : 'The Woodland Wallet is unavailable right now.';
      return;
    }
    updateWallet(data);
    const extra = await counter('read');
    if (version !== sessionVersion) return;
    if (!extra.error) {
      displayText('resident-card-pin','PIN · ' + extra.data.pin);
      showCash(extra.data.cash);
    }
    walletStatus.textContent = {read:'',deposit:'Daily deposit collected.',transfer:'Transfer sent.',buy:'Paid. Clover has packed your order.'}[action];
    if (action === 'transfer') transfer.reset();
  } catch {
    if (version === sessionVersion) walletStatus.textContent = 'Couldn’t reach the wallet. Please try again.';
  } finally {
    walletBusy = false;
    if (version === sessionVersion && walletState) {
      for (const control of controls) control.disabled = false;
      deposit.disabled = walletState.unlimited;
    } else if (version !== sessionVersion && resident) {
      fetchWallet();
    }
  }
}
walletApp.addEventListener('click', () => {
  if (walletPanel.hidden) showWallet();
  else {
    walletPanel.hidden = true;
    walletApp.setAttribute('aria-expanded','false');
  }
});
deposit.addEventListener('click', () => fetchWallet('deposit'));
transfer.addEventListener('submit', event => {
  event.preventDefault();
  const cents = Math.round(Number(transfer.elements.amount.value) * 100);
  fetchWallet('transfer',transfer.elements.address.value.trim().toUpperCase(),cents);
});
const atm = byId('clover-atm-form');
const atmStatus = byId('clover-atm-status');
let bankAction = 'atm_balance';
const shopItems = new Map(window.woodlandCatalog.map(product => [product.id,product]));
function moneyCents(value) { return Math.round(Number(value) * 100); }
function showCash(amount) { displayText('resident-cash', money.format(amount/100) + ' in cash'); }
function chooseBankAction(action) {
  bankAction = action;
  atm.elements.amount.required = action !== 'atm_balance';
  byId('clover-atm-confirm').textContent = {atm_balance:'Check balance',withdraw:'Withdraw cash',deposit:'Deposit cash'}[action];
  atmStatus.textContent = byId('clover-atm-confirm').textContent + ' · enter your Woodland card and PIN.';
  atm.elements.card.focus();
}

for (const key of ['1','2','3','4','5','6','7','8','9','Clear','0','Enter']) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = key;
  button.addEventListener('click', () => {
    if (key === 'Enter') atm.requestSubmit();
    else if (key === 'Clear') atm.elements.pin.value = '';
    else if (atm.elements.pin.value.length < 4) atm.elements.pin.value += key;
  });
  byId('clover-atm-pad').append(button);
}
for (const button of atm.querySelectorAll('[data-bank-action]')) {
  button.addEventListener('click', () => chooseBankAction(button.dataset.bankAction));
}
byId('clover-teller').addEventListener('click', () => {
  displayText('clover-atm-title','Hazel’s teller window');
  atmStatus.textContent = 'Hello, dear. Choose balance, withdraw, or deposit and I’ll help you with your Woodland card.';
  atm.querySelector('[data-bank-action]').focus();
});
atm.addEventListener('reset', () => {
  bankAction = 'atm_balance';
  atm.elements.amount.required = false;
  displayText('clover-atm-title','Pink Clover ATM');
  displayText('clover-atm-status','Choose a service.');
  displayText('clover-atm-confirm','Check balance');
});
function needResident(message) {
  if (!user) {
    authNotice(message);
    authDialog.showModal();
    return true;
  }
  if (!resident) {
    openSpace();
    status.textContent = 'Save a Resident ID first to get your Woodland card.';
    return true;
  }
  return false;
}
async function counter(action,item='',amount=0,card='',pin='') {
  return client.rpc('woodland_counter',{p_action:action,p_item:item,p_amount:amount,p_card:card,p_pin:pin});
}
atm.addEventListener('submit', async event => {
  event.preventDefault();
  if (needResident('Sign in to use your Woodland card at the bank.')) return;
  const version = sessionVersion;
  const action = bankAction;
  const confirm = byId('clover-atm-confirm');
  confirm.disabled = true;
  try {
    const {data,error} = await counter(action,'',moneyCents(atm.elements.amount.value),atm.elements.card.value,atm.elements.pin.value);
    if (version !== sessionVersion) return;
    if (error) {
      atmStatus.textContent = error.code === 'P0001' ? error.message : 'The bank is unavailable right now.';
      return;
    }
    atm.elements.pin.value = '';
    showCash(data.cash);
    const balance = data.unlimited ? 'Unlimited' : money.format(data.balance/100);
    atmStatus.textContent = action === 'atm_balance' ? 'Bank balance · ' + balance
      : (action === 'withdraw' ? 'Cash withdrawn.' : 'Cash deposited.') + ' Wallet · ' + money.format(data.cash/100);
    fetchWallet();
  } catch { if (version === sessionVersion) atmStatus.textContent = 'Couldn’t reach the bank.'; }
  finally { confirm.disabled = false; }
});

const groceryTill = byId('clover-cashier-form');
const fashionTill = byId('tailor-till');
const tillFor = product => product.kind === 'grocery' ? groceryTill : fashionTill;
function displaySelectedProduct(focus = false) {
  const product = shopItems.get(pendingProduct);
  if (!product || product.kind === 'grocery') return;
  const till = tillFor(product);
  const grocery = till === groceryTill;
  if (!grocery && location.hash === '#thimble-and-bow' && byId('tailor-shop').hidden) {
    document.querySelector('[data-tailor-room="shop"]').click();
  }
  till.hidden = false;
  displayText(grocery ? 'clover-cashier-item' : 'tailor-till-item', product.name + ' · ' + money.format(product.cents/100));
  displayText(grocery ? 'clover-cashier-status' : 'tailor-till-status', '');
  if (focus) {
    till.scrollIntoView({block:'nearest'});
    till.elements.payment.focus({preventScroll:true});
  }
}
function showResumedCheckout() {
  const product = shopItems.get(pendingProduct);
  if (product && location.hash === (product.kind === 'grocery' ? '#clover-corner' : '#thimble-and-bow')) {
    displaySelectedProduct();
  }
}
document.addEventListener('click', event => {
  const button = event.target.closest('[data-shop-product]');
  if (!button) return;
  const product = shopItems.get(button.dataset.shopProduct);
  if (!product) return;
  if (product.kind === 'grocery') {
    addGrocery(product.id);
    return;
  }
  fashionTill.hidden = true;
  pendingProduct = product.id;
  try { sessionStorage.setItem('fawn-pending-shop-item',pendingProduct); } catch {}
  displaySelectedProduct(true);
});
for (const [till, tenderId, cancelId, statusId] of [
  [fashionTill,'tailor-cash-tender','tailor-till-cancel','tailor-till-status']
]) {
  till.elements.payment.addEventListener('change', () => {
    const cash = till.elements.payment.value === 'buy_cash';
    byId(tenderId).hidden = !cash;
    till.elements.cash.required = cash;
  });
  byId(cancelId).addEventListener('click', () => {
    till.hidden = true;
    pendingProduct = '';
    try { sessionStorage.removeItem('fawn-pending-shop-item'); } catch {}
  });
  till.addEventListener('submit', async event => {
    event.preventDefault();
    const product = shopItems.get(pendingProduct);
    if (!product || tillFor(product) !== till || needResident('Sign in to pay with your Woodland card or cash.')) return;
    const version = sessionVersion;
    const control = till.querySelector('button[type="submit"]');
    const payment = till.elements.payment.value;
    control.disabled = true;
    try {
      const {data,error} = await counter(payment,product.id,moneyCents(till.elements.cash.value));
      if (version !== sessionVersion) return;
      if (error) {
        displayText(statusId,error.code === 'P0001' ? error.message : 'Checkout is unavailable right now.');
        return;
      }
      showCash(data.cash);
      const finish = product.kind === 'fashion' ? 'The piece is in your My Space wardrobe.' : 'Clover has packed your order.';
      const change = payment === 'buy_cash' ? ' ' + money.format(data.change/100) + ' in change went to your cash wallet.' : '';
      displayText(statusId, 'Paid. ' + finish + change);
      if (pendingProduct === product.id) {
        pendingProduct = '';
        try { sessionStorage.removeItem('fawn-pending-shop-item'); } catch {}
      }
      fetchWallet();
      if (product.kind === 'fashion') loadCloset();
    } catch {
      if (version === sessionVersion) displayText(statusId,'Couldn’t reach the till. Check your activity before trying again.');
    } finally { control.disabled = false; }
  });
}
window.addEventListener('hashchange',showResumedCheckout);
showResumedCheckout();

const messenger = byId('resident-messages');
const messagesApp = byId('resident-messages-app');
messagesApp.addEventListener('click', () => {
  messenger.hidden = !messenger.hidden;
  messagesApp.setAttribute('aria-expanded',String(!messenger.hidden));
  if (!messenger.hidden) {
    walletPanel.hidden = true;
    walletApp.setAttribute('aria-expanded','false');
    loadMessages();
  }
});
const editId = byId('resident-edit');
editId.addEventListener('click', () => {
  profileForm.hidden = !profileForm.hidden;
  editId.setAttribute('aria-expanded',String(!profileForm.hidden));
  editId.textContent = profileForm.hidden ? 'Edit ID' : 'Close editor';
  if (!profileForm.hidden) profileForm.elements.display_name.focus();
});
byId('resident-show-pin').addEventListener('click', event => {
  const pin = byId('resident-card-pin');
  pin.hidden = !pin.hidden;
  event.currentTarget.textContent = pin.hidden ? 'Show PIN' : 'Hide PIN';
});
async function loadCloset() {
  const version = sessionVersion;
  const {data,error} = await client.from('woodland_owned_clothes').select('name,image_path,product_code').order('id');
  if (error || version !== sessionVersion) return;
  const garments = data.map(garment => {
    const item = document.createElement('li');
    item.textContent = garment.name;
    const product = shopItems.get(garment.product_code);
    if (product) {
      const image = document.createElement('div');
      image.className = 'shop-photo';
      image.setAttribute('aria-hidden','true');
      window.setWoodlandProductPhoto(image,product);
      item.prepend(image);
    } else if (/^decor\/[a-zA-Z0-9_-]+\.(webp|png|jpe?g)$/i.test(garment.image_path || '')) {
      const image = document.createElement('img');
      image.src = garment.image_path;
      image.alt = '';
      image.width = 64;
      item.prepend(image);
    }
    return item;
  });
  byId('resident-closet-empty').hidden = Boolean(garments.length);
  byId('resident-closet').replaceChildren(...garments);
}


const journalCover = byId('journal-open');
const journalPages = byId('journal-pages');
const journalGate = byId('journal-gate');
const journalForm = byId('private-journal-form');
const journalDate = journalForm.elements.entry_date;
const journalBody = journalForm.elements.body;
const journalSave = byId('journal-save');
const journalStatus = byId('private-journal-status');
let journalRequest = 0;
let journalSaving = false;
let journalLoadedDate = "";
let journalSavedBody = "";
const journalToday = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Barbados',year:'numeric',month:'2-digit',day:'2-digit'}).format();

function syncJournal() {
  if (document.documentElement.hasAttribute('data-town-only')) return;
  journalRequest++;
  journalBody.value = '';
  journalLoadedDate = '';
  journalSavedBody = '';
  journalStatus.textContent = '';
  journalCover.hidden = false;
  journalPages.hidden = true;
  journalGate.hidden = Boolean(resident);
  byId('journal-signin').hidden = Boolean(user);
  byId('journal-id-link').hidden = !user || Boolean(resident);
  journalCover.setAttribute('aria-expanded','false');
}
function toggleJournal(open) {
  if (document.documentElement.hasAttribute('data-town-only')) return;
  journalCover.hidden = open;
  journalPages.hidden = !open;
  journalCover.setAttribute('aria-expanded',String(open));
  (open ? journalDate : journalCover).focus();
}
async function loadJournal() {
  if (document.documentElement.hasAttribute('data-town-only')) return;
  const nonce = ++journalRequest;
  const version = sessionVersion;
  if (!resident || !user || !journalDate.value) return;
  journalBody.disabled = true;
  journalSave.disabled = true;
  journalBody.value = '';
  journalStatus.textContent = 'Opening this page…';
  try {
    const {data,error} = await client.from('fawn_private_journal').select('body').eq('entry_date',journalDate.value).maybeSingle();
    if (version !== sessionVersion || nonce !== journalRequest) return;
    if (error) { journalStatus.textContent = 'Your journal couldn’t be opened. Please try again.'; return; }
    journalBody.value = data?.body || '';
    journalSavedBody = journalBody.value;
    journalLoadedDate = journalDate.value;
    journalBody.disabled = false;
    journalSave.disabled = false;
    journalStatus.textContent = '';
  } catch {
    if (version === sessionVersion && nonce === journalRequest) journalStatus.textContent = 'Couldn’t reach your journal.';
  }
}
function signInForJournal() {
  if (document.documentElement.hasAttribute('data-town-only')) return;
  try { sessionStorage.setItem('fawn-return-to-journal','true'); } catch {}
  authNotice('Sign in to open your private journal.');
  authDialog.showModal();
}
journalCover.addEventListener('click',() => {
  if (!user) { signInForJournal(); return; }
  if (!resident) { openSpace(); return; }
  journalDate.value ||= journalToday();
  toggleJournal(true);
  loadJournal();
});
byId('journal-signin').addEventListener('click',signInForJournal);
function confirmJournalPage() {
  return journalBody.value === journalSavedBody || window.confirm('Leave this page without saving your changes?');
}
byId('journal-close').addEventListener('click',() => {
  if (!journalSaving && confirmJournalPage()) {
    journalBody.value = journalSavedBody;
    toggleJournal(false);
  }
});
journalDate.addEventListener('change',() => {
  if (confirmJournalPage()) loadJournal();
  else journalDate.value=journalLoadedDate;
});
journalForm.addEventListener('submit',async event=>{
  if (document.documentElement.hasAttribute('data-town-only')) { event.preventDefault(); return; }
  event.preventDefault();
  if (!user || !resident || journalSaving || journalBody.disabled) return;
  const version=sessionVersion;
  const nonce=journalRequest;
  const body=journalBody.value;
  journalSaving=true;
  journalSave.disabled=true;
  journalDate.disabled=true;
  journalStatus.textContent='Saving…';
  try {
    const {error}=await client.from('fawn_private_journal').upsert({
      user_id:user.id,entry_date:journalDate.value,body
    },{onConflict:'user_id,entry_date'});
    if (version===sessionVersion && nonce===journalRequest) {
      if (!error) journalSavedBody=body;
      journalStatus.textContent=error?'Couldn’t save this page.':'Page saved.';
    }
  } catch {
    if (version===sessionVersion && nonce===journalRequest) journalStatus.textContent='Couldn’t save this page.';
  } finally {
    journalSaving=false;
    journalDate.disabled=false;
    if (version===sessionVersion && nonce===journalRequest) journalSave.disabled=false;
  }
});
syncJournal();

const moodForm = byId('resident-mood-form');
const moodFields = byId('resident-mood-fields');
const moodDate = byId('resident-mood-date');
const moodSelect = byId('resident-mood-choice');
const moodNote = byId('resident-mood-note');
const moodStatus = byId('resident-mood-status');
const moodDisclosure = byId('resident-mood-disclosure');
let moodRequest = 0;
let moodSaving = false;
let moodModeReady = false;

function showPublicMoods(data) {
  const items = (data || []).map(({entry_date, mood, note}) => ({id:entry_date,date:entry_date,title:mood,note}));
  window.dispatchEvent(new CustomEvent('fawn-public-moods',{detail:items}));
}
async function refreshPublicMoods() {
  if (document.documentElement.hasAttribute('data-town-only')) return;
  const {data,error} = await client.rpc('fawn_public_moods');
  if (!error) showPublicMoods(data);
}
async function loadResidentMood() {
  if (document.documentElement.hasAttribute('data-town-only')) return;
  const ticket = ++moodRequest;
  moodSelect.value = '';
  moodNote.value = '';
  moodFields.disabled = true;
  if (!user || !moodModeReady || !moodDate.validity.valid || !moodDate.value) return;
  moodStatus.textContent = 'Opening this day…';
  const {data,error} = await client.from('fawn_resident_moods').select('mood,note')
    .eq('user_id',user.id).eq('entry_date',moodDate.value).maybeSingle();
  if (ticket !== moodRequest) return;
  if (error) {
    moodStatus.textContent = 'Couldn’t open this entry. Try choosing the date again.';
    return;
  }
  moodSelect.value = data?.mood || '';
  moodNote.value = data?.note || '';
  moodStatus.textContent = '';
  moodFields.disabled = false;
}
async function syncResidentMood() {
  if (document.documentElement.hasAttribute('data-town-only')) return;
  const version = sessionVersion;
  ++moodRequest;
  moodModeReady = false;
  moodFields.disabled = true;
  moodForm.reset();
  moodDisclosure.textContent = '';
  moodStatus.textContent = '';
  if (!user) return;
  const {data,error} = await client.rpc('fawn_moods_are_public');
  if (version !== sessionVersion) return;
  if (error) {
    moodStatus.textContent = 'The mood tracker is awaiting database setup.';
    return;
  }
  moodModeReady = true;
  moodDisclosure.textContent = data
    ? 'Your saved moods and notes appear on Fawn’s public homepage and mood tracker.'
    : 'Only your signed-in account can see these moods and notes.';
  moodDate.value = journalToday();
  await loadResidentMood();
}
moodDate.addEventListener('change',loadResidentMood);
moodForm.addEventListener('submit',async event => {
  if (document.documentElement.hasAttribute('data-town-only')) { event.preventDefault(); return; }
  event.preventDefault();
  if (!user || !moodModeReady || moodFields.disabled || moodSaving) return;
  const version = sessionVersion;
  const ticket = moodRequest;
  moodSaving = true;
  moodFields.disabled = true;
  moodDate.disabled = true;
  moodStatus.textContent = 'Saving…';
  try {
    const {error} = await client.from('fawn_resident_moods').upsert({
      user_id:user.id,entry_date:moodDate.value,mood:moodSelect.value,note:moodNote.value.trim()
    },{onConflict:'user_id,entry_date'});
    if (version !== sessionVersion || ticket !== moodRequest) return;
    moodStatus.textContent = error ? 'Couldn’t save this entry. Try again.' : 'Mood and note saved.';
    if (!error) void refreshPublicMoods();
  } finally {
    moodSaving = false;
    moodDate.disabled = false;
    if (version === sessionVersion && ticket === moodRequest) moodFields.disabled = false;
  }
});
void refreshPublicMoods();

const cartItems = byId('market-cart-items');
const cartTotal = byId('market-cart-total');
const cartStatus = byId('market-cart-status');
const scanControl = byId('market-cart-scan');
const payable = byId('clover-pay-cash');
const terminal = byId('clover-card-terminal');
const cardControl = byId('clover-slide-card');
let drag, suppressClickUntil = 0;
cardControl.addEventListener('pointerdown', event => {
  if (cardControl.disabled || !event.isPrimary || event.button !== 0) return;
  drag = {id:event.pointerId,start:event.clientX};
  cardControl.setPointerCapture(event.pointerId);
});
cardControl.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  const distance = Math.min(140,Math.max(0,event.clientX-drag.start));
  cardControl.style.setProperty('--clover-slide',distance+'px');
});
function endCardGesture(event) {
  if (drag?.id !== event.pointerId) return;
  const distance = event.clientX-drag.start;
  drag = null;
  cardControl.style.removeProperty('--clover-slide');
  if (event.type === 'pointercancel') return;
  if (Math.abs(distance) > 9) suppressClickUntil = performance.now()+600;
  if (distance >= 48 && !cardControl.disabled) groceryTill.requestSubmit();
}
cardControl.addEventListener('pointerup',endCardGesture);
cardControl.addEventListener('pointercancel',endCardGesture);
cardControl.addEventListener('lostpointercapture',endCardGesture);
cardControl.addEventListener('click', event => {
  if (event.detail && performance.now() < suppressClickUntil) return;
  if (!cardControl.disabled) groceryTill.requestSubmit();
});
const paymentStatus = byId('clover-cashier-status');
const cartStore = 'fawn-grocery-cart-v1';
const attemptStore = 'fawn-grocery-attempt-v1';
let cart = [];
let checkoutAttempt = null;
let scanId = 0;
let scanned = false;
let orderConfirmed = false;
let paying = false;
function storeCart() {
  try {
    sessionStorage.setItem(cartStore,JSON.stringify(cart));
    if (checkoutAttempt) sessionStorage.setItem(attemptStore,JSON.stringify(checkoutAttempt));
    else sessionStorage.removeItem(attemptStore);
  } catch {}
}
try {
  const stored = JSON.parse(sessionStorage.getItem(cartStore));
  if (Array.isArray(stored)) cart = stored.filter(id => shopItems.get(id)?.kind === 'grocery').slice(0,40);
  const attempt = JSON.parse(sessionStorage.getItem(attemptStore));
  if (attempt?.id && attempt.account && cart.length) checkoutAttempt = attempt;
} catch {}
function cartInCents() { return cart.reduce((total,id) => total + shopItems.get(id).cents,0); }
function cartMoney(cents) { return money.format(cents/100); }
function setGroceryPayment() {
  const cash = groceryTill.elements.payment.value === 'buy_cash';
  terminal.hidden = cash;
  payable.hidden = !cash;
  byId('clover-cash-tender').hidden = !cash;
  groceryTill.elements.cash.required = cash;
}
function renderCart() {
  const quantities = new Map();
  for (const id of cart) quantities.set(id,(quantities.get(id)||0)+1);
  cartItems.replaceChildren(...Array.from(quantities,([id,count]) => {
    const product = shopItems.get(id), line = document.createElement('li');
    const text = document.createElement('span');
    text.textContent = count + ' × ' + product.name + ' · ' + cartMoney(count*product.cents);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = '−';
    remove.setAttribute('aria-label','Remove one ' + product.name);
    remove.disabled = Boolean(checkoutAttempt) || paying;
    remove.addEventListener('click', () => {
      cart.splice(cart.indexOf(id),1);
      invalidateScan();
      storeCart();
      renderCart();
    });
    line.append(text,remove);
    return line;
  }));
  cartTotal.textContent = cart.length ? cart.length + ' item' + (cart.length === 1 ? '' : 's') + ' · ' + cartMoney(cartInCents()) : 'Your cart is empty.';
  scanControl.disabled = !cart.length || paying;
  cardControl.disabled = !scanned || paying;
  payable.disabled = !scanned || paying;
  const locked = Boolean(checkoutAttempt) || paying || orderConfirmed;
  groceryTill.elements.payment.disabled = locked;
  groceryTill.elements.cash.disabled = locked;
  byId('clover-cashier-cancel').disabled = locked;
}
function invalidateScan() {
  scanId++;
  scanned = false;
  orderConfirmed = false;
  scanControl.textContent = 'Bring cart to Clover';
  groceryTill.hidden = true;
  cartStatus.textContent = '';
}
function addGrocery(id) {
  if (checkoutAttempt || paying) {
    cartStatus.textContent = 'Finish checking the open payment before editing your cart.';
    return;
  }
  if (cart.length >= 40) { cartStatus.textContent = 'This cart holds up to 40 items.'; return; }
  cart.push(id);
  invalidateScan();
  storeCart();
  renderCart();
  cartStatus.textContent = shopItems.get(id).name + ' added.';
}
function scanTone() {
  if (!scanAudio || scanAudio.state !== 'running') return;
  const level = window.woodlandVolume?.master() ?? 1;
  if (!level) return;
  const now = scanAudio.currentTime, wave = scanAudio.createOscillator(), gain = scanAudio.createGain();
  wave.frequency.value = 1120;
  gain.gain.setValueAtTime(.12 * level,now);
  gain.gain.exponentialRampToValueAtTime(.0001,now+.08);
  wave.connect(gain).connect(scanAudio.destination);
  wave.start(now); wave.stop(now+.09);
  wave.onended = () => { wave.disconnect(); gain.disconnect(); };
}
let scanAudio;
scanControl.addEventListener('click',async () => {
  if (!cart.length || paying) return;
  const serial = ++scanId;
  const Audio = window.AudioContext || window.webkitAudioContext;
  try {
    if (Audio) { scanAudio ||= new Audio(); void scanAudio.resume().catch(() => {}); }
  } catch {}
  scanControl.disabled = true;
  groceryTill.hidden = true;
  byId('market-receipt').hidden = true;
  const codes = cart.slice();
  let running = 0;
  for (const [index,id] of codes.entries()) {
    const product = shopItems.get(id);
    running += product.cents;
    cartStatus.textContent = 'Scanning ' + (index+1) + ' of ' + codes.length + ' · ' + product.name + ' · ' + cartMoney(running);
    scanTone();
    await new Promise(resolve => setTimeout(resolve,codes.length > 16 ? 145 : 300));
    if (serial !== scanId) return;
  }
  if (checkoutAttempt) {
    groceryTill.elements.payment.value = checkoutAttempt.payment;
    groceryTill.elements.cash.value = checkoutAttempt.tender/100;
  }
  setGroceryPayment();
  scanned = true;
  orderConfirmed = false;
  displayText('clover-reader-total',cartMoney(running));
  displayText('clover-reader-status',checkoutAttempt ? 'Check payment' : 'Tap or slide your card');
  groceryTill.hidden = false;
  cartStatus.textContent = 'Clover scanned all ' + codes.length + ' · ' + cartMoney(running);
  displayText('clover-cashier-item','Cart total · ' + cartMoney(running));
  paymentStatus.textContent = checkoutAttempt ? 'A payment may be pending. Use the same payment control to check it safely.' : '';
  renderCart();
  (payable.hidden ? cardControl : payable).focus({preventScroll:true});
});
groceryTill.elements.payment.addEventListener('change',setGroceryPayment);
byId('clover-cashier-cancel').addEventListener('click',() => { invalidateScan(); renderCart(); scanControl.focus(); });
function paintReceipt(receipt) {
  const lines = receipt.items.map(item => {
    const li = document.createElement('li');
    li.textContent = item.quantity + ' × ' + item.name + ' · ' + cartMoney(item.quantity*item.cents);
    return li;
  });
  byId('market-receipt-lines').replaceChildren(...lines);
  const date = new Intl.DateTimeFormat('en-BB',{dateStyle:'medium',timeZone:'America/Barbados'}).format(new Date(receipt.created));
  displayText('market-receipt-number',date + ' · ' + receipt.id.slice(0,8).toUpperCase());
  displayText('market-receipt-total','Total ' + cartMoney(receipt.total) + (receipt.payment === 'buy_cash' ? ' · Cash · Change ' + cartMoney(receipt.change) : ' · Woodland card'));
  byId('market-receipt').hidden = false;
}
groceryTill.addEventListener('submit',async event => {
  event.preventDefault();
  if (!scanned || paying || !cart.length) return;
  if (!user) {
    try { sessionStorage.setItem('fawn-return-to-groceries','true'); } catch {}
  }
  if (needResident('Sign in to pay for your cart with your Woodland card or cash.')) return;
  if (checkoutAttempt && checkoutAttempt.account !== user.id) {
    paymentStatus.textContent = 'This payment belongs to another account. Sign in with that account to check it.';
    return;
  }
  checkoutAttempt ||= {
    id:crypto.randomUUID(),account:user.id,
    payment:groceryTill.elements.payment.value,tender:moneyCents(groceryTill.elements.cash.value)
  };
  storeCart();
  paying = true;
  payable.disabled = true;
  cardControl.disabled = true;
  renderCart();
  const version = sessionVersion;
  const attempt = checkoutAttempt;
  paymentStatus.textContent = 'Clover is ringing up your cart…';
  displayText('clover-reader-status','Processing…');
  try {
    const args = {p_request:attempt.id,p_codes:cart.slice(),p_payment:attempt.payment,p_tender:attempt.tender};
    let response = await client.rpc('woodland_grocery_checkout',args);
    if (version !== sessionVersion) return;
    if (response.status === 401 || ['PGRST301','PGRST303','42501'].includes(response.error?.code)) {
      const {data:refreshed} = await client.auth.refreshSession();
      if (version !== sessionVersion) return;
      if (refreshed.session?.user.id === attempt.account) {
        response = await client.rpc('woodland_grocery_checkout',args);
      }
    }
    if (version !== sessionVersion) return;
    const {data,error} = response;
    if (error) {
      displayText('clover-reader-status','Check payment');
      const code = error.code || '';
      const rejected = code === 'P0001';
      const setup = code === 'PGRST202';
      const denied = response.status === 401 || response.status === 403 || ['PGRST301','PGRST303','42501'].includes(code);
      if (setup || rejected) { checkoutAttempt = null; storeCart(); }
      paymentStatus.textContent = setup ? 'The supermarket payment function isn’t available yet.' :
        rejected ? error.message :
        code === '42P01' ? 'The till is missing a database table. The checkout repair must be run before retrying this cart. Reference 42P01.' :
        denied ? 'The till couldn’t verify your sign-in. Sign out and sign back in, then resume the same cart.' :
        'The till couldn’t confirm this payment. Use the same payment control to check it again. Reference ' +
          (code || (response.status ? 'HTTP ' + response.status : 'CONNECTION')) + '.';
      return;
    }
    if (!data || !Array.isArray(data.items) || typeof data.id !== 'string' || !Number.isFinite(data.total)) {
      displayText('clover-reader-status','Check receipt');
      paymentStatus.textContent = 'The till returned an incomplete receipt. Try the same payment control again. Reference RECEIPT.';
      return;
    }
    cart = [];
    checkoutAttempt = null;
    storeCart();
    invalidateScan();
    orderConfirmed = true;
    groceryTill.hidden = false;
    displayText('clover-reader-status','Approved');
    paymentStatus.textContent = 'Paid. Your receipt is above the reader.';
    showCash(data.cash);
    paintReceipt(data);
    fetchWallet();
  } catch {
    if (version === sessionVersion) {
      const message = checkoutAttempt
        ? 'The till lost its connection. Use the same payment control to check again. Reference CONNECTION.'
        : 'Payment was confirmed, but the receipt couldn’t be shown. Check your Woodland wallet activity.';
      if (checkoutAttempt) displayText('clover-reader-status','Check payment');
      (checkoutAttempt ? paymentStatus : cartStatus).textContent = message;
    }
  } finally {
    paying = false;
    payable.disabled = false;
    cardControl.disabled = false;
    renderCart();
  }
});
displayText('clover-card-tail','VIRTUAL CARD');
renderCart();

function clearParcelViewer() {
  byId('petal-parcels-list').replaceChildren();
  byId('petal-parcels-signin').hidden = Boolean(user);
  byId('petal-parcels-status').textContent = user ? 'Open My parcels to check for deliveries.' : 'Sign in to see parcels addressed to you.';
}
async function loadPrivateParcels(revealCode) {
  if (typeof revealCode !== 'string') revealCode = null;
  clearParcelViewer();
  if (!user) return;
  const version = sessionVersion;
  const state = byId('petal-parcels-status');
  state.textContent = 'Quill is checking for your parcels…';
  try {
    const {data,error} = await client.from('petal_resident_parcels')
      .select('tracking_code,title,stages,current_stage').order('created_at',{ascending:false});
    if (version !== sessionVersion) return;
    if (error) {
      state.textContent = error.code === 'PGRST205' || error.code === '42P01'
        ? 'Private parcel tracking is awaiting its database setup.'
        : 'Quill couldn’t check your parcels right now. Open My parcels again to retry.';
      return;
    }
    state.textContent = data.length ? 'Parcels addressed to you' : 'Quill has no parcels for you right now.';
    const list = byId('petal-parcels-list');
    list.replaceChildren(...data.map(parcel => {
      const card = document.createElement('details');
      card.className = 'petal-personal-parcel';
      const heading = document.createElement('summary');
      heading.textContent = parcel.title + ' · ' + parcel.tracking_code;
      const route = document.createElement('ol');
      route.className = 'petal-timeline';
      for (const [index,step] of parcel.stages.entries()) {
        const row = document.createElement('li');
        row.textContent = (index < parcel.current_stage ? '✓ ' : index === parcel.current_stage ? '● ' : '○ ') + step;
        if (index === parcel.current_stage) row.setAttribute('aria-current','step');
        route.append(row);
      }
      card.append(heading,route);
      if (parcel.tracking_code === revealCode) card.open = true;
      const current = parcel.stages[parcel.current_stage];
      if (parcel.current_stage === parcel.stages.length - 1 && /^Waiting for .+ at Petal Post$/.test(current)) {
        const collect = document.createElement('button');
        collect.type = 'button';
        collect.textContent = 'Collect parcel';
        collect.addEventListener('click',async () => {
          if (collect.disabled || version !== sessionVersion) return;
          collect.disabled = true;
          state.textContent = 'Quill is fetching your parcel…';
          try {
            const {error} = await client.rpc('petal_collect_parcel',{p_tracking_code:parcel.tracking_code});
            if (version !== sessionVersion) return;
            if (error) {
              state.textContent = ['PGRST202','42883'].includes(error.code)
                ? 'The collection counter is awaiting its database update.'
                : error.code === 'P0001' ? error.message : 'Quill couldn’t confirm collection. Try again.';
              return;
            }
            await loadPrivateParcels(parcel.tracking_code);
            if (version === sessionVersion) state.textContent = 'Quill handed you the parcel. It’s marked as collected.';
          } catch {
            if (version === sessionVersion) state.textContent = 'Quill couldn’t confirm collection. Try again.';
          } finally {
            collect.disabled = false;
          }
        });
        card.append(collect);
      }
      return card;
    }));
  } catch {
    if (version === sessionVersion) state.textContent = 'Quill couldn’t reach the parcel desk.';
  }
}
window.addEventListener('petal-request-parcels',loadPrivateParcels);
byId('petal-open-mail').addEventListener('click', () => {
  if (needResident('Sign in to send and read your Petal Post letters.')) return;
  window.addEventListener('hashchange', () => byId('resident-letter').elements.address.focus(),{once:true});
  openSpace();
});
