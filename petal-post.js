(() => {
  const get = id => document.getElementById('petal-' + id);
  const tabs = [...document.querySelectorAll('[data-petal-open]')];
  for (const tab of tabs) tab.addEventListener('click', () => {
    for (const other of tabs) {
      const active = tab === other;
      other.setAttribute('aria-pressed',String(active));
      get(other.dataset.petalOpen).hidden = !active;
    }
  });

  const destinations = ['Bramble Library','Moonbeam Bakery','Juniper’s Clinic','Thimble & Bow'];
  const letters = [
    [0,'Book return','For Mr. Alder · Bramble Library','✿'],
    [1,'Recipe envelope','For the baker · Moonbeam Bakery','★'],
    [2,'Thank-you note','For the on-call vet · Juniper’s Clinic','♡'],
    [3,'Ribbon sample','For the fitting room · Thimble & Bow','✦'],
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
    get('stamp').textContent = item[3];
  }
  async function sort(destination) {
    if (!sortable || !order[index]) return;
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
    order = order.map((letter,i) => [letter,Math.random(),i]).sort((a,b) => a[1]-b[1] || a[2]-b[2]).map(([letter]) => letter);
    index = 0;
    status.textContent = '';
    paint();
    trays.firstElementChild.focus();
  });
  paint();

  const parcels = new Map([
    ['PETAL-311',['Fawn’s chirping parcel',2,['Accepted at the woodland counter','Sorted into the Clover Lane bag','Waiting for Fawn at Petal Post']]],
    ['PETAL-126',['Bramble’s book delivery',1,['Accepted at Petal Post','On the library route','Delivered to Mr. Alder']]],
    ['PETAL-418',['Moonbeam’s ribbon order',0,['Accepted at the parcel counter','Departed for Moonbeam Bakery','Delivered to the pastry counter']]]
  ]);
  const form = get('tracking-form');
  function track(code) {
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
