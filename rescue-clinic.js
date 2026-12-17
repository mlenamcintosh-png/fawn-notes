(() => {
  const get = id => document.getElementById('rescue-' + id);
  const cases = [
    { id:'pigeon', name:'Pip', species:'Rock pigeon', age:'1 year', height:'29 cm', sex:'Male', weight:'315 g',
      reason:'A window strike left Pip unable to lift his right wing.',
      exams:{'Breathing and circulation':'Breathing is quiet and regular at rest.', 'Wing and feather exam':'The right wing droops with focal swelling.', 'Neurologic and eye exam':'Alert, with symmetric responses and no visible eye injury.'},
      tests:{'Blood work':'No anemia is reported.', 'Wing X-rays':'A displaced fracture crosses the right humerus.'},
      specialist:['Avian orthopedic surgeon', 'The displaced humeral fracture is unstable. Return to Juniper’s team for preoperative assessment.'],
      diagnoses:['Displaced wing fracture','Feather damage','Superficial wing bruise'], disposition:2 },
    { id:'hen', name:'Clover', species:'Domestic hen', age:'18 months', height:'37 cm', sex:'Female', weight:'1.9 kg',
      reason:'Clover is limping after a day in the orchard. Her chick came along with her.',
      exams:{'Breathing and circulation':'Alert with quiet breathing.', 'Gait and foot exam':'A shallow scrape is visible on the left foot pad, with little swelling.', 'Joint mobility exam':'No joint swelling or reduced range of motion is recorded.'},
      tests:{'Blood work':'No inflammatory changes are reported.', 'Foot X-rays':'No fracture or underlying bone change is visible.'},
      diagnoses:['Superficial foot-pad abrasion','Foot fracture','Joint infection'], disposition:0 },
    { id:'raccoon', name:'Button', species:'Raccoon', age:'2 years', height:'24 cm at shoulder', sex:'Male', weight:'5.8 kg',
      reason:'Rescue staff brought Button in after a fall. He is breathing with visible effort.',
      stabilization:['Call the team for oxygen support','Proceed straight to X-rays','Continue routine intake'],
      exams:{'Respiratory exam':'Breathing effort improved with support. Lung sounds are uneven.', 'Circulation and perfusion':'Pulses are present and responsive on reassessment.', 'Trauma survey':'Bruising is visible across the chest.'},
      tests:{'Blood work':'The initial panel shows no anemia.', 'Chest X-rays':'The radiologist reports patchy lung opacities after blunt trauma and no visible pleural air.'},
      diagnoses:['Pulmonary contusions','Isolated paw sprain','Pneumothorax'], disposition:1 },
    { id:'otter', name:'Pebble', species:'River otter', age:'3 years', height:'28 cm at shoulder', sex:'Female', weight:'6.2 kg',
      reason:'Pebble has stopped eating and keeps rubbing her face.',
      exams:{'Breathing and circulation':'Regular breathing and good perfusion are recorded.', 'Head and jaw exam':'There is localized swelling beneath the left eye.', 'Oral exam':'A damaged upper tooth is visible on the same side.'},
      tests:{'Blood work':'The lab notes mild inflammatory changes.', 'Dental X-rays':'There is bone loss around the root of the damaged tooth.'},
      specialist:['Veterinary dental specialist', 'Imaging and the oral exam support a tooth-root abscess. Return for preoperative assessment and dental treatment planning.'],
      diagnoses:['Tooth-root abscess','Ear irritation','Jaw fracture'], disposition:2 },
    { id:'puppy', name:'Biscuit', species:'Domestic dog', age:'5 months', height:'22 cm at shoulder', sex:'Male', weight:'3.4 kg',
      reason:'Biscuit has been vomiting repeatedly and is getting weak. A piece of his toy is missing.',
      stabilization:['Call the team for IV fluid support','Offer a full meal','Wait for routine discharge'],
      exams:{'Perfusion and hydration':'Tacky gums and weak pulses were noted before support, with improved pulses on reassessment.', 'Abdominal palpation':'The abdomen is tense and painful.', 'Oral exam':'No visible foreign material in the mouth.'},
      tests:{'Blood work':'The lab reports electrolyte changes after repeated vomiting.', 'Abdominal X-rays':'Dilated small-bowel loops suggest a mechanical obstruction.'},
      specialist:['Soft-tissue surgeon', 'The history and imaging support an obstructing foreign body. Biscuit returns for preoperative assessment.'],
      diagnoses:['Intestinal foreign-body obstruction','Mild dietary upset','Isolated dental pain'], disposition:2 },
    { id:'kitten', name:'Clementine', species:'Domestic cat', age:'4 months', height:'18 cm at shoulder', sex:'Female', weight:'1.7 kg',
      reason:'Clementine has been squinting in one eye since climbing through a rose hedge.',
      exams:{'General physical exam':'She is alert and breathing comfortably.', 'Eye exam':'Tearing and squinting are limited to the right eye.', 'Fluorescein stain':'Stain highlights a small, superficial defect on the cornea.'},
      tests:{'Blood work':'No notable changes are reported.', 'Orbital X-rays':'No bony injury is reported.'},
      diagnoses:['Superficial corneal ulcer','Eyelid bruise alone','Orbital fracture'], disposition:0 }
  ];
  const tabs = ['Chart','Stabilize','Exam','Investigations','Specialist','Diagnosis','Disposition'];
  const dispositions = ['Discharge','Admit','Prep for operation'];
  const dateFormat = new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Barbados',year:'numeric',month:'2-digit',day:'2-digit'});
  const shiftFormat = new Intl.DateTimeFormat('en-BB',{dateStyle:'full',timeZone:'UTC'});
  const storageKey = 'fawn-juniper-clinic-v2';
  const desk = get('workstations');
  const actions = get('actions');
  const result = get('result');
  const timer = get('timer');
  let day, patients, records, selected, tab;

  function node(tag, label) {
    const item = document.createElement(tag);
    item.textContent = label;
    return item;
  }
  function button(label, action) {
    const item = node('button', label);
    item.type = 'button';
    item.addEventListener('click', action);
    return item;
  }
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify({day, records})); } catch {}
  }
  function update(entry, changes, event, destination = tab) {
    Object.assign(entry, changes);
    entry.events.push(event);
    tab = destination;
    save();
    renderRoster();
    renderCase();
    result.focus();
  }
  const roomButtons = [...document.querySelectorAll('[data-clinic-room-link]')];
  let room = 'exam';
  function showRoom(next) {
    room = next;
    get('on-call-room').hidden = room !== 'on-call';
    const line = get('vet-line');
    window.woodlandDialogue?.stop(line);
    line.hidden = room !== 'on-call';
    if (room === 'on-call') {
      const text = selected && records[selected.id]?.passed
        ? 'I’ll take it from here. '+selected.name+' is with me now.'
        : 'I’m the on-call vet. Bring me any patient you need to hand over.';
      if (window.woodlandDialogue) window.woodlandDialogue.speak(line,text,{pitch:205});
      else line.textContent = text;
    }
    for (const button of roomButtons) button.setAttribute('aria-pressed', String(button.dataset.clinicRoomLink === room));
    get('on-call-room').hidden = room !== 'on-call';
    get('recovery-room').hidden = room !== 'recovery';
    paintRoomPatients();
    renderCase();
  }
  for (const button of roomButtons) button.addEventListener('click', () => showRoom(button.dataset.clinicRoomLink));

  function paintRoomPatients() {
    for (const [name, occupants, empty] of [
      ['on-call', patients.filter(patient => records[patient.id]?.passed), 'The on-call vet is ready for a handoff.'],
      ['recovery', patients.filter(patient => records[patient.id]?.finished === 'Admit' || records[patient.id]?.recovering), 'The recovery beds are empty.']
    ]) {
      const patient = occupants.includes(selected) ? selected : occupants.at(-1);
      const picture = get(name + '-patient');
      picture.hidden = !patient;
      if (patient) {
        picture.src = 'clinic-assets/' + patient.id + '.webp';
        picture.alt = patient.name;
      }
      get(name + '-list').textContent = occupants.length
        ? new Intl.ListFormat('en').format(occupants.map(item => item.name)) + (name === 'on-call' ? ' with the on-call vet.' : ' in recovery.')
        : empty;
    }
  }

  function renderRoster() {
    paintRoomPatients();
    const complete = patients.filter(patient => records[patient.id]?.finished).length;
    const transferred = patients.filter(patient => records[patient.id]?.passed).length;
    get('count').textContent = complete + ' closed · ' + transferred + ' transferred · ' + patients.length + ' on today’s roster';
    get('roster').replaceChildren(...patients.map(patient => {
      const entry = records[patient.id];
      const status = entry?.finished || (entry?.passed ? 'Transferred' : entry?.stable ? 'Stabilized' : patient.stabilization ? 'Emergency' : 'Scheduled');
      const control = button('', () => {
        selected = patient;
        tab = 'Chart';
        if (!records[patient.id]) {
          records[patient.id] = {exams:[], tests:[], events:[], expires:patient.stabilization ? Date.now() + 45000 : 0};
          save();
        }
        showRoom(records[patient.id].passed ? 'on-call' : 'exam');
        if (room === 'exam') get('patient-name').focus();
        else get('on-call-list').setAttribute('tabindex','-1');
        if (room === 'on-call') get('on-call-list').focus();
      });
      const thumb = node('img','');
      thumb.src = 'clinic-assets/' + patient.id + '.webp';
      thumb.alt = '';
      const portrait = node('span','');
      portrait.className = 'juniper-portrait';
      portrait.append(thumb);
      if (status === 'Emergency') {
        const badge = node('span','✚');
        badge.className = 'juniper-emergency';
        badge.setAttribute('aria-hidden','true');
        portrait.append(badge);
      }
      const card = node('div','');
      card.className = 'juniper-roster-card';
      control.append(portrait,node('small',patient.species + ' · ' + status));
      control.setAttribute('aria-label',patient.name + ' · ' + patient.species + ' · ' + status);
      card.append(control,node('strong',patient.name));
      return card;
    }));
  }
  function renderTimer() {
    const entry = selected && records[selected.id];
    if (!entry?.expires || entry.accepted || entry.passed) {
      timer.hidden = true;
      return;
    }
    timer.hidden = false;
    const seconds = Math.max(0, Math.ceil((entry.expires - Date.now()) / 1000));
    timer.textContent = 'Emergency intake · 0:' + String(seconds).padStart(2,'0');
  }
  function pass(entry, expired) {
    update(entry,{passed:true},expired ? 'The intake timer expired. The on-call veterinarian took the case.' : 'You transferred the case to the on-call veterinarian.');
    showRoom('on-call');
    roomButtons.find(button => button.dataset.clinicRoomLink === 'on-call').focus();
  }
  function renderCase() {
    get('chart').hidden = !selected || room !== 'exam';
    if (get('chart').hidden) return;
    const patient = selected;
    const entry = records[patient.id];
    get('patient-name').textContent = patient.name + ' · ' + patient.species;
    get('patient-reason').textContent = patient.reason;
    const image = get('ward');
    image.src = 'clinic-assets/' + patient.id + '.webp';
    image.alt = patient.name + ' sitting on the exam-room stool';
    image.hidden = entry.passed || entry.specialist === 'referred' || Boolean(entry.finished);
    get('bed-label').textContent = entry.finished || (entry.passed ? 'Transferred to on-call vet' : 'Exam room');
    get('chart-summary').replaceChildren(...Object.entries({
      Name:patient.name, Species:patient.species, Age:patient.age, Height:patient.height, Sex:patient.sex, Weight:patient.weight,
      Status:entry.finished || (entry.passed ? 'Transferred' : entry.stable ? 'Stabilized' : entry.accepted ? 'Under review' : 'Awaiting intake')
    }).flatMap(([label,value]) => [node('dt',label),node('dd',value)]));
    get('case-log').replaceChildren(...(entry.events.length ? entry.events : ['No activity recorded.']).map(event => node('li',event)));
    desk.replaceChildren(...tabs.filter(label => label !== 'Stabilize' || patient.stabilization).filter(label => label !== 'Specialist' || patient.specialist).map(label => {
      const control = button(label, () => { tab = label; renderCase(); result.focus(); });
      control.setAttribute('aria-pressed', String(tab === label));
      return control;
    }));
    get('tab-title').textContent = tab;
    result.textContent = '';
    actions.replaceChildren();
    renderTimer();
    const add = (label, callback) => actions.append(button(label, callback));
    const feedback = message => { result.textContent = message; result.focus(); };
    if (entry.passed) {
      result.textContent = entry.events.at(-1);
      return;
    }
    if (tab === 'Chart') {
      if (entry.finished) result.textContent = entry.events.at(-1);
      else if (entry.accepted) result.textContent = 'Intake recorded. Your findings and decisions are in the case activity.';
      else {
        result.textContent = patient.stabilization ? 'Accept this emergency or transfer it to the on-call veterinarian before the timer ends.' : 'Review the intake history and check in the patient.';
        add(patient.stabilization ? 'Accept emergency' : 'Check in patient', () => {
          if (entry.expires && Date.now() >= entry.expires) return pass(entry,true);
          update(entry,{accepted:true},'Patient checked in.',patient.stabilization ? 'Stabilize' : 'Exam');
        });
        if (patient.stabilization) add('Pass to on-call veterinarian', () => pass(entry,false));
      }
      return;
    }
    if (!entry.accepted) { result.textContent = 'Start with the Chart to check in this patient.'; return; }
    if (tab === 'Stabilize') {
      result.textContent = entry.stable ? 'The team reports improved status. Continue with the exam.' : 'Choose the immediate support to request from the clinical team.';
      if (!entry.stable) patient.stabilization.forEach((choice,index) => add(choice, () => index
        ? feedback('Juniper flags the immediate concern. Review the intake symptoms before continuing.')
        : update(entry,{stable:true},'Stabilization: ' + choice + '. The team reports improvement.','Exam')));
      return;
    }
    if (patient.stabilization && !entry.stable) { result.textContent = 'Stabilize the patient before continuing the workup.'; return; }
    if (tab === 'Exam' || tab === 'Investigations') {
      const isExam = tab === 'Exam';
      if (!isExam && !entry.exams.length) { result.textContent = 'Record a physical exam finding before ordering tests.'; return; }
      const findings = isExam ? patient.exams : patient.tests;
      const recorded = isExam ? entry.exams : entry.tests;
      result.textContent = isExam ? 'Choose an exam to record its findings.' : 'Order a test to add its report to the chart.';
      for (const [label,finding] of Object.entries(findings)) {
        if (recorded.includes(label)) {
          const report = node('p','');
          report.append(node('strong',label + ' · '),document.createTextNode(finding));
          actions.append(report);
        } else if (!entry.finished) {
          add(label, () => {
            recorded.push(label);
            update(entry,{},label + ': ' + finding);
          });
        }
      }
      return;
    }
    if (tab === 'Specialist') {
      const [service, notes] = patient.specialist;
      if (entry.specialist === 'returned') result.textContent = notes;
      else if (entry.specialist === 'referred') {
        result.textContent = patient.name + ' is with the ' + service.toLowerCase() + '.';
        add('Bring patient back with report', () => update(entry,{specialist:'returned'},service + ': ' + notes));
      } else {
        result.textContent = 'Complete the exam and have imaging on file before referring this case.';
        if (entry.exams.length === Object.keys(patient.exams).length && entry.tests.some(test => test.endsWith('X-rays'))) {
          add('Refer to ' + service, () => update(entry,{specialist:'referred'},'Referred to ' + service + '.'));
        }
      }
      return;
    }
    if (tab === 'Diagnosis') {
      const keyTest = patient.id === 'kitten' ? entry.exams.includes('Fluorescein stain') : entry.tests.some(test => test.endsWith('X-rays'));
      if (entry.diagnosis) result.textContent = 'Recorded diagnosis: ' + entry.diagnosis + '.';
      else if (entry.exams.length !== Object.keys(patient.exams).length || !keyTest) result.textContent = 'Complete the physical exam and review the case’s key test before recording a diagnosis.';
      else if (patient.specialist && entry.specialist !== 'returned') result.textContent = 'Refer the case and review the specialist’s report before recording the diagnosis.';
      else {
        result.textContent = 'Choose the diagnosis that best fits the findings.';
        const offset = cases.indexOf(patient) % patient.diagnoses.length;
        const choices = [...patient.diagnoses.slice(offset), ...patient.diagnoses.slice(0,offset)];
        choices.forEach(choice => add(choice, () => choice !== patient.diagnoses[0]
          ? feedback('That diagnosis does not explain all the findings. Review the exam and reports.')
          : update(entry,{diagnosis:choice},'Diagnosis: ' + choice + '.','Disposition')));
      }
      return;
    }
    if (entry.finished) {
      result.textContent = entry.events.at(-1);
      if (entry.finished === 'Prep for operation' && !entry.recovering) {
        add('Receive patient from surgery', () => {
          update(entry,{recovering:true},'The surgical team has returned the patient for recovery.');
          showRoom('recovery');
          roomButtons.find(button => button.dataset.clinicRoomLink === 'recovery').focus();
        });
      }
    } else if (!entry.diagnosis) result.textContent = 'Record a working diagnosis before choosing the next step.';
    else {
      result.textContent = 'Where should ' + patient.name + ' go next?';
      const outcomes = ['Discharge arranged with the caregiver and follow-up recorded.','Admitted to the ward for ongoing monitoring.','Transferred to the surgical team for preoperative assessment.'];
      dispositions.forEach((choice,index) => add(choice, () => index !== patient.disposition
        ? feedback('Juniper asks you to reconsider using the diagnosis and case findings.')
        : finishCase(choice,outcomes[index])));
      function finishCase(choice, outcome) {
        update(entry,{finished:choice},outcome);
        if (choice === 'Admit') {
          showRoom('recovery');
          roomButtons.find(button => button.dataset.clinicRoomLink === 'recovery').focus();
        }
      }
    }
  }

  function refreshShift() {
    const next = dateFormat.format();
    if (next === day) return;
    day = next;
    const date = new Date(day + 'T12:00:00Z');
    const dayNumber = Math.floor(date.getTime() / 86400000);
    const emergencies = cases.filter(patient => patient.stabilization);
    const routine = cases.filter(patient => !patient.stabilization);
    const offset = dayNumber % routine.length;
    patients = [emergencies[dayNumber % emergencies.length], routine[offset], routine[(offset+1)%routine.length]];
    selected = null;
    records = {};
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved?.day === day && saved.records) records = saved.records;
    } catch {}
    get('shift').textContent = 'Daily rounds · ' + shiftFormat.format(date) + ' · Barbados time';
    const tip = document.getElementById('dispatch-clinic-tip');
    if (tip) tip.textContent = 'On today’s roster: ' + new Intl.ListFormat('en').format(patients.map(patient => patient.name)) + '.';
    renderRoster();
    renderCase();
  }

  refreshShift();
  window.addEventListener('hashchange', refreshShift);
  setInterval(() => {
    refreshShift();
    for (const patient of patients) {
      const entry = records[patient.id];
      if (!entry?.expires || entry.accepted || entry.passed || Date.now() < entry.expires) continue;
      entry.passed = true;
      entry.events.push('The intake timer expired. The on-call veterinarian took the case.');
      save();
      renderRoster();
      if (patient === selected) showRoom('on-call');
    }
    renderTimer();
  }, 1000);
})();
