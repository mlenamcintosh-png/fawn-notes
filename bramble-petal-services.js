const shelf = document.getElementById('bookshelf-list');
const residentNumber = document.getElementById('resident-number');
const extras = document.getElementById('resident-extras');
const loans = document.createElement('section');
loans.className = 'woodland-service bramble-loans';
loans.innerHTML = `
  <h3>Bramble lending desk</h3>
  <label>Book <select data-book></select></label>
  <button type="button" data-borrow>Check out · 14 days</button>
  <div data-loans></div><p data-note role="status"></p>`;
shelf.closest('.bramble-shelf-scene').after(loans);
const bookSelect = loans.querySelector('[data-book]');
const loanList = loans.querySelector('[data-loans]');
const loanNote = loans.querySelector('[data-note]');
const borrowedLimit = 4;
const format = new Intl.DateTimeFormat('en-BB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
function loanKey(){
  const resident = !extras.hidden && residentNumber.textContent.trim();
  return 'bramble-loans-v1:'+(resident || 'guest');
}
function readLoans() {
  try {const items=JSON.parse(localStorage.getItem(loanKey()));return Array.isArray(items)?items:[];}
  catch {return [];}
}
function writeLoans(items) {
  try {localStorage.setItem(loanKey(),JSON.stringify(items));return true;}
  catch {loanNote.textContent='This browser couldn’t save your library card.';return false;}
}
function paintLoans() {
  const items = readLoans();
  loanList.replaceChildren();
  for (const loan of items) {
    const ticket = document.createElement('article');
    ticket.className = 'bramble-loan-ticket';
    const title = document.createElement('strong');
    title.textContent = loan.title;
    const stamp = document.createElement('span');
    stamp.textContent = 'BRAMBLE LIBRARY · CHECKED OUT';
    const date = document.createElement('span');
    date.textContent = 'Return by '+format.format(new Date(loan.due));
    const returnBook = document.createElement('button');
    returnBook.type='button';
    returnBook.textContent='Return book';
    returnBook.addEventListener('click',()=>{
      if(writeLoans(readLoans().filter(item=>item.title!==loan.title))){
        paintLoans();
        loanNote.textContent=loan.title+' returned.';
      }
    });
    ticket.append(stamp,title,date,returnBook);
    loanList.append(ticket);
  }
}
function refreshBooks(){
  const previous=bookSelect.value;
  const titles=[...new Set([...shelf.querySelectorAll('.bramble-book-title')].map(item=>item.textContent.trim()))];
  bookSelect.replaceChildren(...titles.map(title=>new Option(title,title)));
  if(titles.includes(previous))bookSelect.value=previous;
  loans.querySelector('[data-borrow]').disabled=!titles.length;
}
loans.querySelector('[data-borrow]').addEventListener('click',()=>{
  const title=bookSelect.value;
  if(!title)return;
  const items=readLoans();
  if(items.some(item=>item.title===title)){loanNote.textContent='That book is already on your library card.';return;}
  if(items.length>=borrowedLimit){loanNote.textContent='Return a book before checking out another.';return;}
  const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Barbados',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts();
  const parts=Object.fromEntries(today.map(part=>[part.type,part.value]));
  const due=Date.UTC(Number(parts.year),Number(parts.month)-1,Number(parts.day)+14);
  if(writeLoans([...items,{title,due}])){paintLoans();loanNote.textContent='Your library card has been stamped.';}
});
new MutationObserver(refreshBooks).observe(shelf,{childList:true,subtree:true});
new MutationObserver(()=>{loanNote.textContent='';paintLoans();}).observe(extras,{attributes:true,attributeFilter:['hidden']});
new MutationObserver(paintLoans).observe(residentNumber,{childList:true});
refreshBooks();
paintLoans();

const post = document.getElementById('petal-letters');
const letter = document.getElementById('resident-letter');
const send = letter.querySelector('button[type=submit]');
const originalSpot = document.createComment('Resident letter composer');
letter.before(originalSpot);
const mailbox = document.createElement('details');
mailbox.className='woodland-service petal-mailbox';
mailbox.innerHTML='<summary>Write and post a letter</summary><p data-post-signin>Sign in with a Resident ID to post a letter.</p>';
post.append(mailbox);
const signInNote=mailbox.querySelector('[data-post-signin]');
function placeLetter(){
  const atPost=location.hash==='#petal-post';
  signInNote.hidden=atPost&&!extras.hidden;
  if(atPost&&!extras.hidden){if(letter.parentElement!==mailbox)mailbox.append(letter);}
  else if(letter.previousSibling!==originalSpot)originalSpot.after(letter);
  if (letter.nextElementSibling !== result) letter.after(result);
}
const stationery = document.createElement('div');
stationery.className='petal-stationery';
stationery.innerHTML=`
  <label>Stationery <select name="stationery"><option value="rose">Rose linen</option><option value="fern">Fern paper</option><option value="cream">Cream airmail</option></select></label>
  <label>Stamp <select name="stamp"><option value="🌸">🌸 Wild rose</option><option value="🍃">🍃 Fern leaf</option><option value="🌙">🌙 Moonbeam</option></select></label>
  <span class="petal-stamp" aria-hidden="true">🌸</span>`;
letter.prepend(stationery);
send.textContent='Drop letter in mailbox';
const result=document.createElement('p');
result.setAttribute('role','status');
letter.after(result);
const subject=letter.elements.subject;
letter.addEventListener('submit',()=>{
  const prior=subject.value;
  subject.value=(letter.elements.stamp.value+' '+prior).slice(0,100);
  queueMicrotask(()=>{subject.value=prior;});
},true);
stationery.addEventListener('change',()=>{
  letter.dataset.paper=letter.elements.stationery.value;
  stationery.querySelector('.petal-stamp').textContent=letter.elements.stamp.value;
});
const accountStatus=document.getElementById('space-status');
new MutationObserver(()=>{
  if(document.activeElement===send || mailbox.contains(letter)) {
    const text=accountStatus.textContent;
    result.textContent=text;
    if(text==='Letter sent.'&&letter.animate)letter.animate([
      {transform:'translateY(0)'},{transform:'translateY(.45rem)',opacity:.7},{transform:'translateY(0)',opacity:1}
    ],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?1:320});
  }
}).observe(accountStatus,{childList:true});
new MutationObserver(placeLetter).observe(extras,{attributes:true,attributeFilter:['hidden']});
window.addEventListener('hashchange',placeLetter);
placeLetter();
const css=document.createElement('style');
css.textContent=`
.woodland-service{margin:.8rem 0;padding:.8rem;border:1px solid #c8a599;border-radius:.65rem;background:#fff7eb;color:#563d36}
.woodland-service h3{margin:.2rem 0 .55rem}.woodland-service select{max-width:100%}
.bramble-loan-ticket{display:grid;gap:.22rem;background:#f5ebd4;border:1px dashed #b59b87;border-radius:.35rem;margin:.5rem 0;padding:.5rem}
.bramble-loan-ticket>span:first-child{color:#8c445b;font-size:.68rem;letter-spacing:.05em;font-weight:700}
.bramble-loan-ticket button{justify-self:start}
.petal-mailbox summary{cursor:pointer;font-weight:700}
#resident-letter{position:relative;border:1px solid #cc9fa8;border-radius:.5rem;padding:.7rem;background:#fff1f2;color:#593d47}
#resident-letter[data-paper=fern]{background:#edf4e8}
#resident-letter[data-paper=cream]{background:#fff6dc}
#resident-letter .petal-stationery{display:flex;align-items:center;flex-wrap:wrap;gap:.5rem;padding-bottom:.4rem}
.petal-stamp{border:3px dotted #9f7673;padding:.35rem;background:#fffaf0;border-radius:.2rem}
`;
document.head.append(css);
