const form = document.getElementById('woodland-avatar-form');
const preview = document.getElementById('woodland-avatar-preview');
const status = document.getElementById('woodland-avatar-status');
const backup = {animal:'rabbit',fur:'honey',clothes:'coat',shoes:'boots',accessory:'scarf'};
const palettes = {
  honey:['#dfa773','#b77a52','#f5dbc0'],cream:['#e9d3af','#b89b7b','#fff1dd'],
  cocoa:['#aa765c','#795140','#d9aa87'],ash:['#c2b3ad','#8f7c76','#e8ded5']
};
const animals = {
  rabbit:{
    label:'Rabbit', shoulder:1, height:1, feet:19, paw:1.02, head:'M68 101Q66 69 100 68Q134 70 132 102Q133 124 100 127Q67 124 68 101Z',
    ears:'<path d="M76 83Q56 50 65 18Q76 7 89 34L94 75M106 75Q113 22 133 13Q143 25 131 56L122 84" fill="url(#av-fur)"/><path d="M76 67Q65 42 69 26Q77 32 85 67M114 67Q123 33 132 25Q136 36 122 68" fill="#d99a9c" stroke="none"/>',
    tail:'<circle cx="61" cy="200" r="17" fill="var(--av-cream)"/>'
  },
  deer:{
    label:'Deer', shoulder:.87, height:1.06, feet:15, paw:.76,
    head:'M68 97Q71 67 100 66Q128 67 132 97Q130 117 111 127Q100 134 89 127Q70 117 68 97Z',
    ears:'<path d="M77 88Q47 84 44 62Q63 54 84 75M123 88Q153 84 156 62Q137 54 116 75" fill="url(#av-fur)"/><path d="M72 77Q54 73 52 64Q64 63 78 76M128 77Q146 73 148 64Q136 63 122 76" fill="#d99a9c" stroke="none"/>',
    tail:'<path d="M77 193Q55 182 55 172Q76 165 86 185Z" fill="var(--av-cream)"/>',
    marks:'<path d="M87 82h2m10-5h2m10 5h2" stroke="var(--av-cream)" stroke-width="3.8"/>'
  },
  fox:{
    label:'Fox', shoulder:.92, height:.99, feet:17, paw:.94,
    head:'M65 96Q77 66 100 70Q123 66 135 96L145 108L119 119Q100 140 81 119L55 108Z',
    ears:'<path d="M69 94L57 47Q76 45 92 77M131 94L143 47Q124 45 108 77" fill="url(#av-fur)"/><path d="M68 65L77 85L85 77M132 65L123 85L115 77" fill="#61463d" stroke="none"/>',
    tail:'<path d="M83 209Q47 219 26 191Q13 173 24 151Q52 182 74 176Q94 177 83 209Z" fill="url(#av-fur)"/><path d="M28 193Q13 177 24 151Q30 162 42 172L37 177L39 185Z" fill="var(--av-cream)" stroke="none"/>'
  },
  bear:{
    label:'Bear', shoulder:1.17, height:.91, feet:24, paw:1.15,
    head:'M60 98Q60 65 100 67Q140 65 140 98Q142 127 100 132Q58 127 60 98Z',
    ears:'<circle cx="70" cy="71" r="15" fill="url(#av-fur)"/><circle cx="130" cy="71" r="15" fill="url(#av-fur)"/><path d="M61 73Q62 61 73 65M139 73Q138 61 127 65" stroke="#d99a9c" stroke-width="4" fill="none"/>',
    tail:'<circle cx="60" cy="191" r="11" fill="url(#av-fur)"/>'
  }
};
let account, draft, saved, residentAnimal;
function read() {
  if (!account) return null;
  try {
    const item = JSON.parse(localStorage.getItem('fawn-dressing-v1:' + account));
    return item && Object.fromEntries(Object.entries(backup).map(([key,value]) => {
      const choices = [...form.elements[key].options].map(option => option.value);
      return [key,choices.includes(item[key]) ? item[key] : value];
    }));
  } catch { return null; }
}
function base() { return {...backup,animal:residentAnimal || backup.animal}; }
function load() {
  saved = read();
  draft = {...(saved || base())};
  for (const [key,value] of Object.entries(draft)) form.elements[key].value = value;
  status.textContent = 'Outfits are saved for your account in this browser.';
  draw();
}
function draw() {
  const animal = animals[draft.animal];
  const [light,dark,cream] = palettes[draft.fur];
  const bodyScale = 'translate(100 144) scale('+animal.shoulder+' '+animal.height+') translate(-100 -144)';
  const clothes = {
    coat:'<path d="M78 137Q71 140 66 153L61 180L76 185L74 207Q101 220 127 207L124 185L139 179L134 151Q128 140 122 137Z" fill="url(#av-coat)"/><path d="M78 138L92 152L100 143L109 152L122 138M100 145V212M77 184l13 3m20 0 13-3" fill="none"/><path d="M103 163h1m-1 13h1m-1 13h1" stroke="#e7cd91" stroke-width="4"/>',
    knit:'<path d="M78 137Q71 140 66 154L61 180L76 186L75 200Q100 211 125 200L124 186L139 180L134 152Q127 140 122 137Z" fill="url(#av-knit)"/><path d="M77 141Q100 157 123 141M80 195Q101 204 120 195M87 158q13 8 0 15t0 15m13-30q13 8 0 15t0 15m13-30q13 8 0 15t0 15" stroke="#927958" fill="none"/>',
    dress:'<path d="M81 143L89 139L94 157H106L111 139L119 143L121 175L136 208Q100 225 65 208L79 175Z" fill="url(#av-rose)"/><path d="M80 176Q100 180 120 176M91 188L87 207M100 189V211M109 188L113 207" stroke="#8f4d56" fill="none"/><path d="M92 161h2m12 0h2" stroke="#f3ccaa" stroke-width="4"/>',
    none:''
  };
  const shoe = {
    boots:'<path d="M-11-10H9L9 1Q14 1 15 7Q6 12-14 8L-12 2Z" fill="url(#av-leather)"/><path d="M-11-6H8M-11-3H8M-13 7Q0 10 13 7" stroke="#d39b72" fill="none"/>',
    mary:'<path d="M-12 1Q-6-2 4 1L9 3Q16 5 14 9Q1 13-14 9Z" fill="url(#av-rose)"/><path d="M-11 1L7 4L8 0L-10-3Z" fill="#765354"/><path d="M3 2h2" stroke="#f1ca94"/>',
    none:''
  };
  const accessories = {
    scarf:'<path d="M71 126Q76 119 86 126Q103 132 127 122Q136 128 128 140Q107 150 76 140Q67 137 71 126Z" fill="url(#av-coat)"/><path d="M107 141Q113 159 111 179L122 176Q129 156 124 138Z" fill="url(#av-coat)"/><path d="M111 175v4m4-4v4m4-5v4M76 129Q100 144 128 128" fill="none" stroke="#42705a"/>',
    bag:'<path d="M77 139Q96 162 127 184" fill="none" stroke="#634236" stroke-width="5"/><path d="M110 179Q120 174 135 181L135 201Q123 209 107 201Z" fill="url(#av-leather)"/><path d="M108 185Q122 199 136 185" fill="none"/><path d="M121 193h2" stroke="#efd09a" stroke-width="4"/>',
    bow:'<path d="M96 138L79 131L77 145L96 142M104 138L121 131L123 145L104 142" fill="url(#av-rose)"/><rect x="94" y="135" width="12" height="10" rx="4" fill="#ad5f6f"/>',
    none:''
  };
  const feet = [-1,1].map(side => {
    const x = 100+side*animal.feet*animal.shoulder;
    return '<g transform="translate('+x+' 220) scale('+animal.paw+' 1)"><path d="M-9-27H8L7 1Q14 2 14 7Q4 12-13 8L-11 1Z" fill="url(#av-fur)"/>'+shoe[draft.shoes]+'</g>';
  }).join('');
  preview.setAttribute('aria-label',[animal.label,form.elements.fur.selectedOptions[0].textContent,form.elements.clothes.selectedOptions[0].textContent,form.elements.shoes.selectedOptions[0].textContent,form.elements.accessory.selectedOptions[0].textContent].join(', '));
  // All SVG content and colors come from fixed choices above.
  preview.innerHTML = '<svg viewBox="0 0 200 247" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="--av-cream:'+cream+'"><defs>'+
    '<linearGradient id="av-fur" x2="1" y2="1"><stop stop-color="'+light+'"/><stop offset="1" stop-color="'+dark+'"/></linearGradient>'+
    '<linearGradient id="av-coat" x2=".8" y2="1"><stop stop-color="#aeb180"/><stop offset="1" stop-color="#65734c"/></linearGradient>'+
    '<linearGradient id="av-knit" x2=".8" y2="1"><stop stop-color="#f1dfb6"/><stop offset="1" stop-color="#bb9d70"/></linearGradient>'+
    '<linearGradient id="av-rose" x2="1" y2="1"><stop stop-color="#d38c99"/><stop offset="1" stop-color="#925064"/></linearGradient>'+
    '<linearGradient id="av-leather" x2="1" y2="1"><stop stop-color="#ad7658"/><stop offset="1" stop-color="#6d493b"/></linearGradient>'+
    '<pattern id="av-grain" width="7" height="9" patternUnits="userSpaceOnUse"><path d="M1 2h1m2 5h1M6 1h1" stroke="#532b1f" stroke-width=".6" opacity=".26"/></pattern></defs>'+
    '<ellipse cx="100" cy="230" rx="53" ry="11" fill="#362419" opacity=".22"/>'+
    '<g stroke="#503427" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round">'+animal.tail+feet+
    '<g transform="'+bodyScale+'"><path d="M78 136Q59 152 61 180Q66 191 78 185L74 200Q100 220 126 200L122 185Q134 192 139 180Q141 152 122 136Z" fill="url(#av-fur)"/><ellipse cx="100" cy="178" rx="19" ry="20" fill="'+cream+'" stroke="none"/>'+clothes[draft.clothes]+
    (draft.clothes === 'none' ? '' : '<path d="M78 145Q67 160 78 190Q100 210 124 198Q133 156 122 144Z" fill="url(#av-grain)" stroke="none"/>')+'</g>'+
    animal.ears+'<path d="'+animal.head+'" fill="url(#av-fur)"/><path d="'+animal.head+'" fill="url(#av-grain)" stroke="none"/>'+
    '<path d="M80 113Q83 102 100 106Q118 102 121 113Q114 128 100 128Q86 128 80 113Z" fill="'+cream+'" stroke="none"/>'+
    '<ellipse cx="83" cy="99" rx="3.2" ry="4.4" fill="#382b23" stroke="none"/><ellipse cx="117" cy="99" rx="3.2" ry="4.4" fill="#382b23" stroke="none"/><path d="M82 97h1m33 0h1" stroke="#fff3d9" stroke-width="1.2"/>'+
    '<path d="M96 109Q100 106 104 109Q103 114 100 114Q97 114 96 109Z" fill="#66413a"/><path d="M100 114v3q-3 3-6 1m6-1q3 3 6 1" fill="none"/>'+
    (animal.marks || '')+accessories[draft.accessory]+'</g></svg>';
}
form.addEventListener('change', () => {
  if (!account) return;
  draft = Object.fromEntries(new FormData(form));
  draw();
  status.textContent = 'Previewing changes. Save outfit to keep them.';
});
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!account) return;
  try {
    localStorage.setItem('fawn-dressing-v1:' + account,JSON.stringify(draft));
    saved = {...draft};
    status.textContent = 'Outfit saved.';
  } catch { status.textContent = 'This browser couldn’t save your outfit.'; }
});
document.getElementById('woodland-avatar-reset').addEventListener('click', () => { if (account) load(); });
window.addEventListener('woodland-avatar-account', event => {
  account = event.detail;
  residentAnimal = null;
  load();
});
window.addEventListener('woodland-avatar-resident', event => {
  const match = String(event.detail).toLowerCase().match(/\b(rabbit|bunny|hare|deer|fawn|fox|bear)\b/);
  if (!match) return;
  residentAnimal = ['bunny','hare'].includes(match[1]) ? 'rabbit' : match[1] === 'fawn' ? 'deer' : match[1];
  if (!saved && Object.entries(draft).every(([key,value]) => backup[key] === value)) load();
});
load();
