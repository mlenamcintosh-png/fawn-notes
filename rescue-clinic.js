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
  const storageKey = 'fawn-clinic-workstations-v1';
  const ages = ['3 weeks','2 years','11 months','1 year','4 months','6 months','2 weeks','8 years','1 year','5 months','4 weeks','7 months'];
  const tabs = ['Chart','Exam','Investigations','Care plan','Handoff'];
  const summary = byId('rescue-chart-summary');
  const tabBar = byId('rescue-workstations');
  const scene = byId('rescue-ward');
  const log = byId('rescue-case-log');
  let day = '', patients = [], progress = {}, selected = null, tab = 0;
  function button(text, action, disabled = false) {
    const item = document.createElement('button');
    item.type = 'button';
    item.textContent = text;
    item.disabled = disabled;
    item.addEventListener('click',action);
    return item;
  }
  function save() {
    try { localStorage.setItem(storageKey,JSON.stringify({day,progress})); } catch {}
  }
  function current() { return progress[selected] || (progress[selected]={stage:0,events:[]}); }
  function note(detail) {
    current().events.push(detail);
    save();
    renderCase();
  }
  function advance(stage, detail) {
    current().stage=stage;
    note(detail);
    renderRoster();
    result.focus();
  }
  function renderRoster() {
    const done = patients.filter(index => progress[index]?.stage === 5).length;
    byId('rescue-count').textContent = done + ' of ' + patients.length + ' patients discharged today';
    roster.replaceChildren(...patients.map(index => {
      const [name,species,icon] = cases[index];
      const card = button('',() => {
        selected=index;
        tab=0;
        renderRoster();
        renderCase();
        byId('rescue-patient-name').focus();
      });
      card.className = 'rescue-patient';
      card.setAttribute('aria-pressed',String(index===selected));
      card.setAttribute('aria-controls','rescue-chart');
      const art=document.createElement('span');art.className='rescue-bunk';art.textContent=icon;art.setAttribute('aria-hidden','true');
      const title=document.createElement('strong');title.textContent=name;
      const small=document.createElement('small');small.textContent=species+' · '+(progress[index]?.stage===5?'Discharged':progress[index]?.stage?'In care':'Waiting');
      card.append(art,title,small);
      return card;
    }));
  }
  function selectTab(index, focus = false) {
    tab=index;
    renderCase();
    if (focus) tabBar.children[index]?.focus();
  }
  function line(tag,text) {
    const el=document.createElement(tag);
    el.textContent=text;
    return el;
  }
  function renderCase() {
    chart.hidden=selected===null;
    if(selected===null) return;
    const [name,species,icon,reason,clue,correct,alternate,feedback]=cases[selected];
    const data=current();
    byId('rescue-patient-name').textContent=name+' · '+species;
    byId('rescue-patient-reason').textContent=reason;
    scene.textContent=icon;
    byId('rescue-bed-label').textContent='Exam room '+(patients.indexOf(selected)+1);
    tabBar.replaceChildren(...tabs.map((label,index)=>{
      const control=button(label,()=>selectTab(index,true));
      control.setAttribute('aria-pressed',String(index===tab));
      return control;
    }));
    const stageName=['Waiting','Checked in','Exam recorded','Investigation recorded','Ready for handoff','Discharged'][data.stage];
    summary.replaceChildren(...[['Name',name],['Species',species],['Age',ages[selected]],['Status',stageName]].flatMap(([title,value])=>[line('dt',title),line('dd',value)]));
    log.replaceChildren(...(data.events.length ? data.events : ['No activity recorded.']).map(event=>line('li',event)));
    actions.replaceChildren();
    result.textContent='';
    byId('rescue-tab-title').textContent=tabs[tab];
    if(tab===0) {
      result.textContent=data.stage?'Juniper has checked in the patient.':'Review the intake note, then check the patient in.';
      if(!data.stage) actions.append(button('Check in patient',()=>{selectTab(1);advance(1,'Patient checked in.');tabBar.children[1]?.focus();}));
    } else if(tab===1) {
      result.textContent=!data.stage?'Check in the patient from the chart first.': data.stage>1
        ? name+' is alert and responsive in this simulation. Juniper recorded the observation.'
        :'Observe how the patient is responding in the exam room.';
      if(data.stage===1) actions.append(button('Record observation',()=>advance(2,'Exam recorded: alert and responsive.')));
    } else if(tab===2) {
      result.textContent=data.stage<2?'Record an exam first.':data.stage>=3?clue:'Review the intake notes and case materials for the key clue.';
      if(data.stage===2) actions.append(button('Review case evidence',()=>advance(3,'Evidence: '+clue)));
    } else if(tab===3) {
      result.textContent=data.stage<3?'Review the case evidence before choosing a plan.':data.stage>=4?feedback:clue;
      if(data.stage===3) {
        const choices=[button(correct,()=>advance(4,'Care chosen: '+correct+'.')),button(alternate,()=>{ result.textContent='Juniper suggests reviewing the evidence: '+clue; })];
        actions.append(...(selected%2 ? choices.reverse() : choices));
      }
    } else {
      result.textContent=data.stage<4?'Finish the care plan before handing the case back to Juniper.':data.stage===4?feedback+' Give Juniper your handoff to finish the case.':name+' has been discharged. The case is complete.';
      if(data.stage===4) actions.append(button('Hand off and discharge',()=>advance(5,'Handoff completed. Patient discharged.')));
    }
  }
  function refreshShift() {
    const next=dateFormat.format();
    if(day===next) return;
    day=next;
    const date=new Date(day+'T12:00:00Z');
    const offset=Math.floor(date.getTime()/86400000)*5 % cases.length;
    patients=[0,1,2].map(i=>(offset+i)%cases.length);
    progress={}; selected=null;tab=0;
    try {
      const saved=JSON.parse(localStorage.getItem(storageKey));
      if(saved?.day===day) for(const index of patients) {
        const entry=saved.progress?.[index];
        if(Number.isInteger(entry?.stage)&&entry.stage>=0&&entry.stage<=5&&Array.isArray(entry.events)) {
          progress[index]={stage:entry.stage,events:entry.events.filter(event=>typeof event==='string').slice(0,5)};
        }
      }
    } catch {}
    byId('rescue-shift').textContent='Daily rounds · '+shiftFormat.format(date)+' · Barbados time';
    byId('dispatch-clinic-tip').textContent='On today’s roster: '+new Intl.ListFormat('en').format(patients.map(index=>cases[index][0]))+'.';
    renderRoster();renderCase();
  }
  refreshShift();
  window.addEventListener('hashchange',refreshShift);
  setInterval(refreshShift,60000);
})();
