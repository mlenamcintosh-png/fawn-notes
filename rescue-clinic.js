(() => {
  const clinic = document.getElementById('animal-rescue');
  const storageKey = 'fawn-rescue-patients-v1';
  const patients = {
    duck: {
      name: 'Pip', species: 'Duckling',
      reason: 'Pip waddled into a flowerpot and stayed there until Juniper heard him peeping. He’s already been checked over and could use a quiet place to rest.',
      steps: [
        ['Set up a soft towel', 'Pip settles down and tucks one foot under his feathers.'],
        ['Open the door to his pond pen', 'Pip waddles straight to his family. He gives one little peep on his way out.']
      ]
    },
    hedgehog: {
      name: 'Bramble', species: 'Hedgehog',
      reason: 'Bramble rolled under a crate during the market and got a fright. Juniper has moved her to a quiet cubby to settle.',
      steps: [
        ['Dim the cubby light', 'Bramble uncurls just enough to peek at you.'],
        ['Set out her leaf hideaway', 'Bramble shuffles into the leaves and falls asleep. Juniper marks her ready to go home after her nap.']
      ]
    },
    rabbit: {
      name: 'Posy', species: 'Rabbit',
      reason: 'Posy hid behind the bakery after a loud thunderclap. Juniper found her there and called her family to come pick her up.',
      steps: [
        ['Set her blanket in the carrier', 'Posy sniffs the blanket and hops inside.'],
        ['Let her family know she’s ready', 'Posy’s family comes to collect her. Someone has brought you a thank-you note with a carrot drawn on it.']
      ]
    }
  };
  let progress = {};
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && typeof saved === 'object') {
      for (const [id, patient] of Object.entries(patients)) {
        const step = saved[id];
        if (Number.isInteger(step) && step >= 0 && step <= patient.steps.length) progress[id] = step;
      }
    }
  } catch {
    // Guests can still play when browser storage is unavailable.
  }

  const cards = [...clinic.querySelectorAll('[data-patient]')];
  const chart = clinic.querySelector('#rescue-chart');
  const name = clinic.querySelector('#rescue-patient-name');
  const reason = clinic.querySelector('#rescue-patient-reason');
  const result = clinic.querySelector('#rescue-result');
  const action = clinic.querySelector('#rescue-action');
  const count = clinic.querySelector('#rescue-count');
  let selected;

  function renderClinic() {
    let ready = 0;
    for (const card of cards) {
      const id = card.dataset.patient;
      const step = progress[id] || 0;
      const complete = step === patients[id].steps.length;
      ready += Number(complete);
      card.setAttribute('aria-pressed', String(id === selected));
      card.querySelector('small').textContent = complete ? 'Ready to go home' : step ? 'In your care' : 'Waiting for care';
    }
    count.textContent = ready === 3 ? 'All three patients are ready to go home!' : ready + ' of 3 patients ready to go home';
    if (!selected) return;
    const patient = patients[selected];
    const step = progress[selected] || 0;
    chart.hidden = false;
    name.textContent = patient.name + ' · ' + patient.species;
    reason.textContent = patient.reason;
    result.textContent = step ? patient.steps[step - 1][1] : '';
    action.hidden = step === patient.steps.length;
    action.textContent = patient.steps[step]?.[0] || '';
  }

  for (const card of cards) {
    card.addEventListener('click', () => {
      selected = card.dataset.patient;
      renderClinic();
      name.focus();
    });
  }
  action.addEventListener('click', () => {
    const current = progress[selected] || 0;
    if (!selected || current >= patients[selected].steps.length) return;
    progress[selected] = current + 1;
    renderClinic();
    if (action.hidden) result.focus();
    try { localStorage.setItem(storageKey, JSON.stringify(progress)); } catch {}
  });
  renderClinic();
})();
