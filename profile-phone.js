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
