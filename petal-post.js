(() => {
  const get = id => document.getElementById('petal-' + id);
  const tabs = [...document.querySelectorAll('[data-petal-open]')];
  const job = document.getElementById('woodland-job');
  const privateSpace = document.getElementById('space-private');
  let activeCounter = 'letters';
  const employee = () => !privateSpace.hidden && job.value === 'courier';
  function speak(text) {
    const speech = get('quill-line');
    if (window.woodlandDialogue) window.woodlandDialogue.speak(speech,text,{pitch:290});
    else speech.textContent = text;
  }
  const greetings = {
    letters:'“Have a letter to send? Write the recipient’s Resident ID on the envelope and I’ll do the rest.”',
    parcels:'“I’ll check the parcels addressed to you. If one is on the way, you can follow it from here.”',
    sort:'“Glad you’re on the shift. Check each address, then send it to the right tray.”',
    track:'“Here’s the staff route ledger. Which delivery are we looking up?”'
  };
  function openCounter(name,talk = false) {
    const tab = tabs.find(item => item.dataset.petalOpen === name);
    if (!tab || (tab.hasAttribute('data-petal-employee') && !employee())) return;
    activeCounter = name;
    for (const other of tabs) {
      const current = tab === other;
      other.setAttribute('aria-pressed',String(current));
      get(other.dataset.petalOpen).hidden = !current;
    }
    if (talk) speak(greetings[name]);
    if (name === 'parcels') window.dispatchEvent(new Event('petal-request-parcels'));
  }
  for (const tab of tabs) tab.addEventListener('click', () => openCounter(tab.dataset.petalOpen,true));
  function syncAccess() {
    for (const tab of tabs.filter(item => item.hasAttribute('data-petal-employee'))) tab.hidden = !employee();
    if (!employee() && ['sort','track'].includes(activeCounter)) openCounter('letters');
  }
  job.addEventListener('change',syncAccess);
  new MutationObserver(syncAccess).observe(privateSpace,{attributes:true,attributeFilter:['hidden']});
  window.addEventListener('hashchange',syncAccess);
  window.addEventListener('DOMContentLoaded',syncAccess);
  syncAccess();
  let chatIndex = 0;
  const chats = [
    '“I’m Quill. The postal hat makes me look taller, which matters when your counter has a chair behind it.”',
    '“Fawn’s parcel chirped three times before lunch. I gave it a label that says please keep upright.”',
    '“I keep the deer stamp right beside the ledger. Same seal as the Resident IDs. Watch the ink when you pick up a letter!”'
  ];
  get('chat').addEventListener('click', () => speak(chats[chatIndex++ % chats.length]));

  const destinations = ['Bramble Library','Moonbeam Bakery','Juniper’s Clinic','Clover Corner Market'];
  const letters = [
    [0,'Book return','For Mr. Alder · Bramble Library','✿'],
    [1,'Recipe envelope','For the baker · Moonbeam Bakery','★'],
    [2,'Thank-you note','For the on-call vet · Juniper’s Clinic','♡'],
    [3,'Produce delivery slip','For the produce counter · Clover Corner Market','✦'],
    [0,'Reading circle invitation','For the Reading Hour · Bramble Library','☾'],
    [2,'Supply order','For the recovery room · Juniper’s Clinic','❋']
  ];
  const trays = get('trays');
  const status = get('sort-status');
  const replay = get('replay');
  let order = letters.slice(), index = 0, sortable = true;
  function paint() {
    const item = order[index];
    get('progress').textContent = index + ' / ' + order.length + ' sorted';
    get('envelope').hidden = !item;
    get('instruction').hidden = !item;
    trays.hidden = !item;
    replay.hidden = Boolean(item);
    if (!item) {
      status.textContent = 'Shift complete. Every letter is in the right tray!';
      replay.focus();
      return;
    }
    get('item-kind').textContent = item[1];
    get('item-address').textContent = item[2];
  }
  async function sort(destination) {
    if (!employee() || !sortable || !order[index]) return;
    if (destination !== order[index][0]) {
      status.textContent = 'Try again. The last line of the address names the delivery tray.';
      return;
    }
    sortable = false;
    status.textContent = 'Delivered to the ' + destinations[destination] + ' tray.';
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && get('envelope').animate) {
      const animation = get('envelope').animate([
        {transform:'translateY(0)',opacity:1},
        {transform:'translateY(.7rem) scale(.91)',opacity:.2}
      ],{duration:230,easing:'ease-in'});
      await animation.finished.catch(() => {});
    }
    index++;
    paint();
    sortable = true;
  }
  destinations.forEach((destination,i) => {
    const tray = document.createElement('button');
    tray.type = 'button';
    tray.textContent = destination;
    tray.addEventListener('click', () => { void sort(i); });
    trays.append(tray);
  });
  replay.addEventListener('click', () => {
    if (!employee()) return;
    order = order.map((letter,i) => [letter,Math.random(),i]).sort((a,b) => a[1]-b[1] || a[2]-b[2]).map(([letter]) => letter);
    index = 0;
    status.textContent = '';
    paint();
    trays.firstElementChild.focus();
  });
  paint();

  const parcels = new Map([
    ['PETAL-126',['Bramble’s book delivery',1,['Accepted at Petal Post','On the library route','Delivered to Mr. Alder']]],
    ['PETAL-418',['Moonbeam’s ribbon order',0,['Accepted at the parcel counter','Departed for Moonbeam Bakery','Delivered to the pastry counter']]]
  ]);
  const form = get('tracking-form');
  function track(code) {
    if (!employee()) return;
    const parcel = parcels.get(code.trim().toUpperCase());
    const timeline = get('timeline');
    timeline.replaceChildren();
    if (!parcel) {
      get('tracking-status').textContent = 'Parcel not found. Try one of the story parcels above.';
      return;
    }
    const [title,current,stops] = parcel;
    get('tracking-status').textContent = title + ' · ' + stops[current];
    for (const [index,step] of stops.entries()) {
      const li = document.createElement('li');
      if (index === current) li.setAttribute('aria-current','step');
      li.textContent = (index < current ? '✓ ' : index === current ? '● ' : '○ ') + step;
      timeline.append(li);
    }
  }
  form.addEventListener('submit',event => {
    event.preventDefault();
    track(form.elements.code.value);
  });
  for (const button of document.querySelectorAll('[data-petal-code]')) button.addEventListener('click', () => {
    form.elements.code.value = button.dataset.petalCode;
    track(button.dataset.petalCode);
  });

  get('parcels-signin').addEventListener('click', () => document.getElementById('space-signin').click());
  get('open-mail').addEventListener('click', () => {
    const nav = document.getElementById('space-nav');
    if (!nav.hidden) {
      window.addEventListener('hashchange', () => {
        const mail = document.querySelector('#resident-letter input[name="address"]');
        if (mail.getClientRects().length) mail.focus();
      },{once:true});
      location.hash = '#my-space';
      return;
    }
    const signIn = document.getElementById('space-signin');
    if (!signIn.hidden) signIn.click();
    else get('mail-status').textContent = 'Sign-in is loading. Try again in a moment.';
  });
})();
