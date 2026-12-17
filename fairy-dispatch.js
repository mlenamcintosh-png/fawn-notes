(() => {
  const mystery = document.getElementById('dispatch-mystery');
  const result = document.getElementById('dispatch-mystery-result');
  mystery.addEventListener('submit', event => {
    event.preventDefault();
    result.textContent = mystery.elements.location.value === 'bakery'
      ? 'You found it! The baker’s mouse had mistaken the stamp for a sugared violet.'
      : 'Look again at what was left on the envelope and where it never went.';
  });
  mystery.addEventListener('change', () => { result.textContent = ''; });
})();
