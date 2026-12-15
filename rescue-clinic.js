(() => {
  const byId = id => document.getElementById(id);
  const roster = byId('rescue-roster');
  const chart = byId('rescue-chart');
  const actions = byId('rescue-actions');
  const result = byId('rescue-result');
  const cases = [
    ['Pip','Duckling','🐥','Pip got tangled in a flowerpot. Juniper already checked him and left a note about a quiet place to settle.','The chart calls for a quiet pen before rejoining his family.','Set a towel in the quiet pen','Take him to the busy front desk','Pip settles on the towel before the pond keeper arrives.'],
    ['Bramble','Hedgehog','🦔','Bramble was startled by a market crate. Juniper moved her away from the noise.','Her chart says she relaxes when she can hide somewhere dim.','Set out her leaf hideaway','Turn on the bright lamp','Bramble uncurls just enough to peek out from beneath the leaves.'],
    ['Posy','Rabbit','🐇','Posy hid by the bakery after a thunderclap. Her family is on the way.','The carrier is ready. Her familiar blanket is folded next to it.','Put her blanket in the carrier','Leave her blanket in the waiting room','Posy sniffs her blanket and hops into the carrier.'],
    ['Sorrel','Squirrel','🐿️','Sorrel stopped by after losing the way back from the market.','A family member left a note at reception with the route home.','Bring up the family’s note','File the note away unread','Sorrel recognizes the route and waits with Juniper for pickup.'],
    ['Hazelnut','Field mouse','🐭','Hazelnut has come for a follow-up and brought the wrong chart envelope.','The right envelope has a hazelnut stamp on it.','Match the hazelnut-stamped envelope','Open the unnamed envelope','Juniper checks the correct chart with Hazelnut.'],
    ['Fern','Fawn','🦌','Fern is resting after the morning check-in and keeps looking for her guardian.','The guardian is signed in and waiting just outside.','Invite the guardian into the room','Close the waiting-room door','Fern perks up when her guardian steps in.'],
    ['Dot','Chick','🐤','Dot arrived with the group from the orchard and lost her name tag.','The orchard keeper’s list matches Dot to the yellow group.','Give Dot the yellow group tag','Put Dot with the unlisted group','Dot peeps in recognition when her group comes to collect her.'],
    ['Junebug','Tortoise','🐢','Junebug stopped halfway down the corridor because it was crowded.','The side passage is quiet and leads to the same room.','Clear a quiet path to the room','Send everyone down the main corridor','Junebug takes the quiet route at his own pace.'],
    ['Wren','Songbird','🐦','Wren’s basket label came loose on the way to the clinic.','The chart lists the basket with the blue ribbon.','Match the blue-ribbon basket','Pick the first basket you see','Wren hops back into the right basket before pickup.'],
    ['Marigold','Kitten','🐈','Marigold is waiting after her checkup and keeps watching the doorway.','The chart says her foster family is checking in at reception.','Let reception know she’s ready','Close out without telling reception','Marigold’s foster family arrives with her favorite blanket.'],
    ['Pebble','Duckling','🦆','Pebble is waiting for the pond keeper after a quick visit.','The keeper left a note to meet at the side gate.','Send a message to the side gate','Wait at the wrong entrance','The pond keeper waves from the side gate.'],
    ['Mallow','Lamb','🐑','Mallow was separated from her group on the walk back from the meadow.','Juniper has two check-in lists. Mallow is listed under Meadow Lane.','Call the Meadow Lane group','Call the Orchard group','Mallow hears a familiar bleat from the waiting room.']
  ];
  const dateFormat = new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Barbados',year:'numeric',month:'2-digit',day:'2-digit'});
  const shiftFormat = new Intl.DateTimeFormat('en-BB',{dateStyle:'full',timeZone:'UTC'});
  const storageKey = 'fawn-clinic-daily-v1';
  let day = '', patients = [], progress = {}, selected = null;
  function button(text, action) {
    const item = document.createElement('button');
    item.type = 'button';
    item.textContent = text;
    item.addEventListener('click',action);
    return item;
  }
  function save() {
    try { localStorage.setItem(storageKey,JSON.stringify({day,progress})); } catch {}
  }
  function advance(stage) {
    progress[selected] = stage;
    save();
    render();
    const next = actions.querySelector('button');
    (next || result).focus();
  }
  function render() {
    const ready = patients.filter(index => progress[index] === 4).length;
    byId('rescue-count').textContent = ready + ' of ' + patients.length + ' patients discharged today';
    roster.replaceChildren(...patients.map(index => {
      const [name,species,icon] = cases[index];
      const card = button('',() => {
        selected = index;
        render();
        byId('rescue-patient-name').focus();
      });
      card.className = 'rescue-patient';
      card.setAttribute('aria-pressed',String(index === selected));
      card.setAttribute('aria-controls','rescue-chart');
      const art = document.createElement('span');
      art.className = 'rescue-bunk';
      art.setAttribute('aria-hidden','true');
      art.textContent = icon;
      const title = document.createElement('strong');
      title.textContent = name;
      const status = document.createElement('small');
      status.textContent = species + ' · ' + (progress[index] === 4 ? 'Discharged' : progress[index] ? 'In care' : 'Waiting');
      card.append(art,title,status);
      return card;
    }));
    chart.hidden = selected === null;
    if (selected === null) return;
    const [name,species,,reason,clue,correct,alternate,feedback] = cases[selected];
    const step = progress[selected] || 0;
    byId('rescue-patient-name').textContent = name + ' · ' + species;
    byId('rescue-patient-reason').textContent = reason;
    result.textContent = ['', 'Checked in. Review Juniper’s note before choosing what to do.', clue, feedback, feedback + ' Discharged.'][step];
    actions.replaceChildren();
    if (step === 0) actions.append(button('Check in patient',() => advance(1)));
    if (step === 1) actions.append(button('Review chart',() => advance(2)));
    if (step === 2) {
      const wrong = () => { result.textContent = 'Try again. ' + clue; };
      const choices = [button(correct,() => advance(3)),button(alternate,wrong)];
      actions.append(...(selected % 2 ? choices.reverse() : choices));
    }
    if (step === 3) actions.append(button('Discharge patient',() => advance(4)));
  }
  function refreshShift() {
    const next = dateFormat.format();
    if (day === next) return;
    day = next;
    const date = new Date(day + 'T12:00:00Z');
    const offset = Math.floor(date.getTime()/86400000)*5 % cases.length;
    patients = [0,1,2].map(i => (offset+i)%cases.length);
    progress = {};
    selected = null;
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved?.day === day) {
        for (const index of patients) {
          const stage = saved.progress?.[index];
          if (Number.isInteger(stage) && stage >= 1 && stage <= 4) progress[index] = stage;
        }
      }
    } catch {}
    byId('rescue-shift').textContent = 'Daily rounds · ' + shiftFormat.format(date) + ' · Barbados time';
    byId('dispatch-clinic-tip').textContent = 'On today’s roster: ' + new Intl.ListFormat('en').format(patients.map(index => cases[index][0])) + '. Check in at the clinic to see their cases.';
    render();
  }
  refreshShift();
  window.addEventListener('hashchange',refreshShift);
  setInterval(refreshShift,60000);
})();
