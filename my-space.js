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
  if (!resident) return;
  for (const field of ['display_name','animal','birth_day','birth_month','birth_year','sex']) {
    profileForm.elements[field].value = resident[field] ?? '';
  }
  profileForm.elements.phone_number.value = /^7[1-8]/.test(resident.custom_phone ?? '') ? resident.custom_phone : '';
  profileForm.elements.phone_number.disabled = Boolean(walletState?.unlimited);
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
  profileForm.hidden = false;
  status.textContent = '';
  renderResident();
  if (resident) {
    if (pendingProduct) showWallet();
    else fetchWallet();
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
  const version = ++sessionVersion;
  resident = null;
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
  if (returnedFromEmail) openSpace();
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
    if (!walletState?.unlimited) row.custom_phone = fields.phone_number.value.trim() || null;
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
    renderResident();
    status.textContent = 'Your Resident ID is saved.';
    if (pendingProduct) showWallet();
    else fetchWallet();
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
  body.textContent = message.subject ? message.subject + '\n' + message.body : message.body;
  row.append(title, body);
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
    row.append(reply);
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
const checkout = byId('resident-checkout');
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
  byId('resident-credit-card').hidden = true;
  displayText('resident-card-number', '');
  displayText('resident-balance', '');
  byId('resident-wallet-history').replaceChildren();
  walletPanel.hidden = true;
  walletApp.setAttribute('aria-expanded','false');
}
function showWallet() {
  walletPanel.hidden = false;
  walletApp.setAttribute('aria-expanded','true');
  if (pendingProduct && [...checkout.elements.product.options].some(option => option.value === pendingProduct)) {
    checkout.elements.product.value = pendingProduct;
    pendingProduct = '';
    try { sessionStorage.removeItem('fawn-pending-shop-item'); } catch {}
  }
  fetchWallet();
}
function updateWallet(data) {
  walletState = data;
  byId('resident-credit-card').hidden = false;
  const [label, digits] = data.card.split('-');
  displayText('resident-card-number', label + ' ' + digits.match(/.{1,3}/g).join(' '));
  displayText('resident-balance', data.unlimited ? 'Balance · Unlimited' : 'Balance · ' + money.format(data.balance / 100));
  if (data.unlimited) {
    displayText('resident-phone-number','Your number · 86142739');
    const avatar = byId('resident-avatar');
    if (!resident.photo) {
      avatar.src = 'decor/fawn-portrait.webp';
      avatar.hidden = false;
    }
    profileForm.elements.phone_number.disabled = true;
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
  const controls = [deposit, transfer.querySelector('button'), checkout.querySelector('button')];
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
checkout.addEventListener('submit', event => {
  event.preventDefault();
  fetchWallet('buy',checkout.elements.product.value);
});
for (const button of document.querySelectorAll('[data-clover-product]')) {
  button.addEventListener('click', () => {
    pendingProduct = button.dataset.cloverProduct;
    try { sessionStorage.setItem('fawn-pending-shop-item',pendingProduct); } catch {}
    if (!user) {
      authNotice('Sign in to pay with your private Woodland card.');
      authDialog.showModal();
      return;
    }
    openSpace();
    if (resident) showWallet();
    else status.textContent = 'Save a Resident ID to get your Woodland card and check out.';
  });
}
