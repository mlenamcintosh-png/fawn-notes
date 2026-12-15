function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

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



