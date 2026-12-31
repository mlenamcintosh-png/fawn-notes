// My New Leaf · private resident planner, browser-local data with portable backup.
const section=document.getElementById('new-leaf');
const extras=document.getElementById('resident-extras');
const privateSpace=document.getElementById('space-private');
const residentCard=document.getElementById('resident-id-card');
const residentNumber=document.getElementById('resident-number');
if(section&&extras&&privateSpace&&residentCard&&residentNumber){
section.innerHTML="\n<header class=\"leaf-cover\"><div class=\"leaf-cover-copy\"><span class=\"leaf-kicker\">FAWN NOTES · THE 2027 EDITION</span><h2 id=\"new-leaf-title\" tabindex=\"-1\">My New Leaf<span>.</span></h2><p>A little book for the life I'm growing into.</p></div><div class=\"leaf-cover-seal\" aria-hidden=\"true\">❦<small>2027</small></div></header>\n<div class=\"leaf-gate\"><h3>Your story is yours.</h3><p>Sign in and set up your Resident ID to open your personal planner.</p><a class=\"leaf-primary\" href=\"#my-space\">Go to My Space</a></div>\n<div class=\"leaf-dashboard\" hidden>\n  <div class=\"leaf-spread\">\n    <aside class=\"leaf-side\"><div class=\"leaf-resident\"><span class=\"leaf-kicker\">THIS PLANNER BELONGS TO</span><strong id=\"leaf-owner\"></strong><span id=\"leaf-side-date\"></span></div><nav class=\"leaf-tabs\" aria-label=\"Planner pages\"><details open><summary>My headquarters</summary><div class=\"leaf-subnav\"><button type=\"button\" data-view=\"leaf-home\">Home</button><button type=\"button\" data-view=\"daily\">Today</button><button type=\"button\" data-view=\"weekly\">Weekly planner</button><button type=\"button\" data-view=\"monthly\">Monthly calendar</button><button type=\"button\" data-view=\"year\">Year overview</button><button type=\"button\" data-view=\"tasks\">Tasks</button><button type=\"button\" data-view=\"focus\">Focus timer</button></div></details><details><summary>Goals and growth</summary><div class=\"leaf-subnav\"><button type=\"button\" data-view=\"goals\">Goals</button><button type=\"button\" data-view=\"vision\">Vision board</button><button type=\"button\" data-view=\"manifest\">Manifestations</button></div></details><button type=\"button\" data-view=\"studies\">My studies</button><details><summary>My finances</summary><div class=\"leaf-subnav\"><button type=\"button\" data-view=\"money\">Money overview</button><button type=\"button\" data-view=\"income\">Income and payments</button><button type=\"button\" data-view=\"budget\">Budget</button><button type=\"button\" data-view=\"transactions\">Transactions</button><button type=\"button\" data-view=\"savings\">Savings</button><button type=\"button\" data-view=\"debt\">Debt</button><button type=\"button\" data-view=\"bills\">Bills and subscriptions</button></div></details><details><summary>Career and business</summary><div class=\"leaf-subnav\"><button type=\"button\" data-view=\"career\">Career notes</button><button type=\"button\" data-view=\"goals\">Career goals</button></div></details><details><summary>Wellness</summary><div class=\"leaf-subnav\"><button type=\"button\" data-view=\"wellness\">Wellness notes</button><button type=\"button\" data-view=\"habits\">Habits</button><button type=\"button\" data-view=\"leaf-home\">Water log</button></div></details><details><summary>My life</summary><div class=\"leaf-subnav\"><button type=\"button\" data-view=\"folders\">Life folders</button><button type=\"button\" data-view=\"journal\">Journal</button></div></details><details><summary>Lifestyle</summary><div class=\"leaf-subnav\"><button type=\"button\" data-view=\"lifestyle\">Lifestyle notes</button><button type=\"button\" data-view=\"vision\">Vision board</button></div></details><div class=\"leaf-utilities\"><button type=\"button\" data-view=\"search\">Search</button><button type=\"button\" data-view=\"settings\">Settings</button></div></nav></aside>\n    <main class=\"leaf-main\">\n      <div class=\"leaf-paper-top\"><span class=\"leaf-kicker\">A PERSONAL KEEPSAKE</span><span class=\"leaf-page-number\">VOL. 01 · 2027</span></div>\n      <section class=\"leaf-view\" data-panel=\"daily\"><div class=\"leaf-titleline\"><div><span class=\"leaf-kicker\">TURN THE PAGE</span><h3>Make today count.</h3></div><button type=\"button\" class=\"leaf-light\" data-action=\"today\">Today</button></div>\n       <div class=\"leaf-datebar\"><button type=\"button\" class=\"leaf-icon\" data-action=\"prev-day\" aria-label=\"Previous day\">‹</button><label class=\"leaf-date-label\">Day <input id=\"leaf-date\" type=\"date\"></label><button type=\"button\" class=\"leaf-icon\" data-action=\"next-day\" aria-label=\"Next day\">›</button></div>\n       <div class=\"leaf-daily-grid\"><div class=\"leaf-card leaf-calendar\"><div class=\"leaf-titleline\"><button type=\"button\" class=\"leaf-icon\" data-action=\"prev-month\" aria-label=\"Previous month\">‹</button><h4 id=\"leaf-calendar-title\"></h4><button type=\"button\" class=\"leaf-icon\" data-action=\"next-month\" aria-label=\"Next month\">›</button></div><div class=\"leaf-calendar-days\" aria-label=\"Calendar\"></div><div class=\"leaf-mini\" id=\"leaf-day-progress\"></div></div><div class=\"leaf-card\"><h4>Three little priorities</h4><div class=\"leaf-priorities\"><label>01 <input maxlength=\"180\" data-priority=\"0\" placeholder=\"Most important thing\"></label><label>02 <input maxlength=\"180\" data-priority=\"1\" placeholder=\"A step forward\"></label><label>03 <input maxlength=\"180\" data-priority=\"2\" placeholder=\"Something for yourself\"></label></div></div></div>\n       <div class=\"leaf-card leaf-checklist\"><h4>Today's checklist & schedule</h4><ul id=\"leaf-task-list\" class=\"leaf-list\"></ul><form id=\"leaf-task-form\" class=\"leaf-inline\"><label class=\"leaf-grow\">New task <input name=\"task\" maxlength=\"160\" required placeholder=\"Add something to do…\"></label><label>Time (optional) <input name=\"time\" type=\"time\"></label><button type=\"submit\">Add</button></form></div>\n       <div class=\"leaf-card\"><h4>A few thoughts for this day</h4><label class=\"leaf-sr\" for=\"leaf-daily-notes\">Daily notes</label><textarea id=\"leaf-daily-notes\" rows=\"5\" maxlength=\"12000\" placeholder=\"Plans, ideas, little reminders…\"></textarea></div>\n      </section>\n      <section class=\"leaf-view\" data-panel=\"goals\" hidden><span class=\"leaf-kicker\">BECOMING HER</span><h3>Goals & gentle milestones.</h3><p class=\"leaf-muted\">Big dreams deserve small, steady steps.</p><form id=\"leaf-goal-form\" class=\"leaf-card leaf-form-grid\"><label class=\"leaf-grow\">Goal <input name=\"title\" required maxlength=\"160\" placeholder=\"Something I want to achieve\"></label><label>Area <input name=\"area\" maxlength=\"50\" placeholder=\"Life, school, career…\"></label><label>Target date <input name=\"due\" type=\"date\"></label><button type=\"submit\">Plant a goal</button></form><div class=\"leaf-inline\"><button type=\"button\" data-view=\"vision\">Vision board</button><button type=\"button\" data-view=\"manifest\">Manifestations</button></div><div id=\"leaf-goal-list\" class=\"leaf-cardgrid\"></div></section>\n      <section class=\"leaf-view\" data-panel=\"habits\" hidden><span class=\"leaf-kicker\">SMALL RITUALS</span><h3>Habits that feel like me.</h3><p class=\"leaf-muted\">Mark each day you show up. Every small dot counts.</p><div class=\"leaf-datebar\"><button type=\"button\" class=\"leaf-icon\" data-action=\"prev-week\" aria-label=\"Previous week\">‹</button><strong id=\"leaf-week-label\"></strong><button type=\"button\" class=\"leaf-icon\" data-action=\"next-week\" aria-label=\"Next week\">›</button><button type=\"button\" class=\"leaf-light\" data-action=\"this-week\">This week</button></div><form id=\"leaf-habit-form\" class=\"leaf-card leaf-inline\"><label class=\"leaf-grow\">New habit <input name=\"name\" maxlength=\"100\" required placeholder=\"Read a little, move, pray…\"></label><label>Days per week <input name=\"target\" type=\"number\" min=\"1\" max=\"7\" value=\"7\" required></label><button type=\"submit\">Add habit</button></form><div id=\"leaf-habit-list\"></div></section>\n      <section class=\"leaf-view\" data-panel=\"vision\" hidden><span class=\"leaf-kicker\">PICTURE THE POSSIBILITY</span><h3>My vision board.</h3><p class=\"leaf-muted\">A collage of the things you want to make room for in 2027.</p><form id=\"leaf-vision-form\" class=\"leaf-card leaf-form-grid\"><label>Photo (optional) <input name=\"image\" type=\"file\" accept=\"image/jpeg,image/png,image/webp\"></label><label class=\"leaf-grow\">Caption or vision <input name=\"caption\" maxlength=\"220\" placeholder=\"A beautiful reminder\"></label><button type=\"submit\">Pin to board</button></form><div id=\"leaf-vision-list\" class=\"leaf-vision-grid\"></div></section>\n      <section class=\"leaf-view\" data-panel=\"manifest\" hidden><span class=\"leaf-kicker\">WRITE IT WITH INTENTION</span><h3>Manifestations.</h3><p class=\"leaf-muted\">Write what you're hoping for, how you'll grow towards it, and what you're grateful for.</p><form id=\"leaf-manifest-form\" class=\"leaf-card leaf-stack\"><label>My intention <input name=\"title\" required maxlength=\"160\" placeholder=\"I am becoming…\"></label><label>One action I can take <textarea name=\"action\" maxlength=\"800\" rows=\"3\" placeholder=\"A real step I can take\"></textarea></label><label>Gratitude <textarea name=\"gratitude\" maxlength=\"800\" rows=\"3\" placeholder=\"What is already good in my life?\"></textarea></label><button type=\"submit\">Keep this intention</button></form><div id=\"leaf-manifest-list\" class=\"leaf-cardgrid\"></div></section>\n      <section class=\"leaf-view\" data-panel=\"journal\" hidden><span class=\"leaf-kicker\">A QUIET SPACE</span><h3>Dear diary.</h3><div class=\"leaf-datebar\"><button type=\"button\" data-action=\"journal-prev\" class=\"leaf-icon\" aria-label=\"Previous journal date\">‹</button><label>Entry date <input type=\"date\" id=\"leaf-journal-date\"></label><button type=\"button\" data-action=\"journal-next\" class=\"leaf-icon\" aria-label=\"Next journal date\">›</button><button type=\"button\" data-action=\"journal-today\" class=\"leaf-light\">Today</button></div><div class=\"leaf-card leaf-journal-paper\"><label>Title <input id=\"leaf-journal-title\" maxlength=\"140\" placeholder=\"A page in my story…\"></label><label>How I feel <select id=\"leaf-journal-mood\"><option value=\"\">Choose a mood</option><option>Peaceful</option><option>Hopeful</option><option>Happy</option><option>Grateful</option><option>Tired</option><option>Uncertain</option><option>Overwhelmed</option><option>Reflective</option></select></label><label>My thoughts <textarea id=\"leaf-journal-body\" rows=\"15\" maxlength=\"18000\" placeholder=\"This page is just for me.\"></textarea></label><p class=\"leaf-mini\" id=\"leaf-journal-preview\"></p></div></section>\n      <section class=\"leaf-view\" data-panel=\"folders\" hidden><span class=\"leaf-kicker\">LITTLE COLLECTIONS OF LIFE</span><h3>My life folders.</h3><p class=\"leaf-muted\">Give every part of your life its own space. Choose a print, a name, and keep your notes inside.</p><form id=\"leaf-folder-form\" class=\"leaf-card leaf-inline\"><label class=\"leaf-grow\">Folder name <input name=\"name\" required maxlength=\"50\" placeholder=\"Faith, friendships, money…\"></label><label>Print <select name=\"pattern\" class=\"leaf-pattern-options\"></select></label><button type=\"submit\">Create folder</button></form><button type=\"button\" data-view=\"journal\">Journal</button><div id=\"leaf-folder-shelf\" class=\"leaf-shelf\"></div><section id=\"leaf-folder-page\" class=\"leaf-card\" hidden><div class=\"leaf-titleline\"><button type=\"button\" class=\"leaf-light\" data-action=\"close-folder\">‹ All folders</button><button type=\"button\" data-action=\"remove-folder\" class=\"leaf-danger\">Delete folder</button></div><div class=\"leaf-inline\"><label class=\"leaf-grow\">Name <input id=\"leaf-folder-name\" maxlength=\"50\" required></label><label>Print <select id=\"leaf-folder-pattern\" class=\"leaf-pattern-options\"></select></label></div><label>Notes <textarea id=\"leaf-folder-notes\" rows=\"13\" maxlength=\"20000\" placeholder=\"Make this space yours…\"></textarea></label></section></section>\n      <section class=\"leaf-view\" data-panel=\"weekly\" hidden><h3>Weekly planner</h3><label>Reference date <input type=\"date\" data-period-date></label><div class=\"leaf-card\" data-period-results></div></section><section class=\"leaf-view\" data-panel=\"monthly\" hidden><h3>Monthly calendar</h3><label>Reference date <input type=\"date\" data-period-date></label><div class=\"leaf-card\" data-period-results></div></section><section class=\"leaf-view\" data-panel=\"year\" hidden><h3>Year overview</h3><label>Reference date <input type=\"date\" data-period-date></label><div class=\"leaf-card\" data-period-results></div></section><section class=\"leaf-view\" data-panel=\"tasks\" hidden><h3>Tasks</h3><label>Reference date <input type=\"date\" data-period-date></label><div class=\"leaf-card\" data-period-results></div></section><section class=\"leaf-view\" data-panel=\"focus\" hidden><h3>Focus timer</h3><div class=\"leaf-card\"><label>Minutes <input id=\"leaf-focus-minutes\" type=\"number\" min=\"1\" max=\"180\" value=\"25\"></label><p><output id=\"leaf-focus-display\" role=\"timer\">25:00</output></p><button type=\"button\" id=\"leaf-focus-start\">Start</button> <button type=\"button\" id=\"leaf-focus-reset\">Reset</button><p id=\"leaf-focus-status\" role=\"status\"></p></div></section><section class=\"leaf-view\" data-panel=\"studies\" hidden><h3>My studies</h3><div id=\"leaf-study-desk\"></div></section><section class=\"leaf-view\" data-panel=\"finances\" hidden><h3>My finances</h3><div class=\"leaf-card\"> <button type=\"button\" data-topic=\"finances\">Open notes folder</button></div></section><section class=\"leaf-view\" data-panel=\"career\" hidden><h3>Career and business</h3><div class=\"leaf-card\"> <button type=\"button\" data-topic=\"career\">Open notes folder</button></div></section><section class=\"leaf-view\" data-panel=\"wellness\" hidden><h3>Wellness</h3><div class=\"leaf-card\"><button type=\"button\" data-view=\"habits\">Habits</button> <button type=\"button\" data-topic=\"wellness\">Open notes folder</button></div></section><section class=\"leaf-view\" data-panel=\"lifestyle\" hidden><h3>Lifestyle</h3><div class=\"leaf-card\"><button type=\"button\" data-view=\"journal\">Journal</button> <button type=\"button\" data-topic=\"lifestyle\">Open notes folder</button></div></section><section class=\"leaf-view\" data-panel=\"search\" hidden><h3>Search</h3><label>Find a planner page or folder <input id=\"leaf-search\" type=\"search\"></label><div id=\"leaf-search-results\" class=\"leaf-card\"></div></section><section class=\"leaf-view\" data-panel=\"settings\" hidden><h3>Settings</h3><div class=\"leaf-card\"><div id=\"leaf-backup-controls\"><button type=\"button\" class=\"leaf-light\" data-action=\"backup\">Download my backup</button><label class=\"leaf-light leaf-import\">Restore backup<input type=\"file\" accept=\"application/json,.json\" id=\"leaf-import\"></label></div><p>Your planner saves in this browser for your Resident ID. Download a backup to keep a copy.</p></div></section><section class=\"leaf-view\" data-panel=\"leaf-home\" hidden><header class=\"leaf-welcome\">\n  <div class=\"leaf-welcome-letter\"><p id=\"leaf-greeting\"></p><h3 id=\"leaf-greeting-name\"></h3><p id=\"leaf-clock\"></p></div>\n  <div class=\"leaf-home-ribbon\" aria-hidden=\"true\"><span>୨୧</span></div>\n</header>\n<div class=\"leaf-quick\" role=\"group\" aria-label=\"Quick actions\"><button type=\"button\" data-quick=\"0\">Plan today</button><button type=\"button\" data-quick=\"1\">Task</button><button type=\"button\" data-quick=\"2\">Event</button><button type=\"button\" data-quick=\"3\">Thought</button><button type=\"button\" data-quick=\"4\">Expense</button><button type=\"button\" data-quick=\"5\">Assignment</button><button type=\"button\" data-quick=\"6\">Goal</button><button type=\"button\" data-quick=\"7\">Entry</button></div>\n<div class=\"leaf-home-grid\"><article class=\"leaf-card leaf-home-schedule\"><div class=\"leaf-titleline\"><h4>Today’s schedule</h4><span aria-hidden=\"true\">♡</span></div><div id=\"leaf-agenda\"></div></article><div id=\"leaf-home-checklist\"></div></div>\n<div class=\"leaf-titleline leaf-home-workspace-title\"><h4>My workspaces</h4><button type=\"button\" data-view=\"folders\">Arrange and customize</button></div><div id=\"leaf-home-folders\" class=\"leaf-shelf\"></div>\n<article class=\"leaf-card leaf-water\"><div class=\"leaf-titleline\"><h4>Water</h4><button type=\"button\" id=\"leaf-water-open\" aria-expanded=\"false\">Open</button></div><div class=\"leaf-water-body\"><div class=\"leaf-glass\" aria-hidden=\"true\"><span></span></div><p id=\"leaf-water-count\"></p></div>\n<div class=\"leaf-water-actions\"><button type=\"button\" data-water=\"1\">+ Glass</button> <button type=\"button\" data-water=\"-1\" aria-label=\"Remove one glass\">−</button></div>\n<form id=\"leaf-water-form\"><label>Daily goal <input name=\"goal\" type=\"number\" min=\"1\" max=\"40\" required></label><button>Change goal</button></form><div id=\"leaf-water-history\" hidden></div></article></section><section class=\"leaf-view\" data-panel=\"money\" hidden><h3>Money overview</h3><button type=\"button\" data-finance-entry=\"transactions\">Add expense</button><div data-finance-results class=\"leaf-cardgrid\"></div></section><section class=\"leaf-view\" data-panel=\"income\" hidden><h3>Income and payments</h3><button type=\"button\" data-finance-entry=\"income\">Add entry</button><div data-finance-results class=\"leaf-cardgrid\"></div></section><section class=\"leaf-view\" data-panel=\"budget\" hidden><h3>Budget</h3><button type=\"button\" data-finance-entry=\"budget\">Add entry</button><div data-finance-results class=\"leaf-cardgrid\"></div></section><section class=\"leaf-view\" data-panel=\"transactions\" hidden><h3>Transactions</h3><button type=\"button\" data-finance-entry=\"transactions\">Add expense</button><div data-finance-results class=\"leaf-cardgrid\"></div></section><section class=\"leaf-view\" data-panel=\"savings\" hidden><h3>Savings</h3><button type=\"button\" data-finance-entry=\"savings\">Add entry</button><div data-finance-results class=\"leaf-cardgrid\"></div></section><section class=\"leaf-view\" data-panel=\"debt\" hidden><h3>Debt</h3><button type=\"button\" data-finance-entry=\"debt\">Add entry</button><div data-finance-results class=\"leaf-cardgrid\"></div></section><section class=\"leaf-view\" data-panel=\"bills\" hidden><h3>Bills and subscriptions</h3><button type=\"button\" data-finance-entry=\"bills\">Add entry</button><div data-finance-results class=\"leaf-cardgrid\"></div></section><dialog id=\"leaf-finance-dialog\"><form id=\"leaf-finance-form\"><h3 id=\"leaf-finance-title\"></h3><label id=\"leaf-receipt-label\">Scan receipt <input type=\"file\" accept=\"image/*\" id=\"leaf-receipt\"></label><p id=\"leaf-receipt-status\" role=\"status\"></p><label id=\"leaf-amount-label\">Total paid (BBD) <input name=\"amount\" type=\"number\" min=\"0.01\" max=\"99999999\" step=\"0.01\" required></label><label id=\"leaf-place-label\">Where you spent money <input name=\"place\" maxlength=\"100\" required></label><label>Date <input name=\"date\" type=\"date\" required></label><label>Counts towards <input name=\"towards\" maxlength=\"80\" placeholder=\"e.g. Monthly groceries\"></label><label>Category <input name=\"category\" maxlength=\"60\" required></label><button type=\"submit\">Save entry</button> <button type=\"button\" id=\"leaf-finance-close\">Cancel</button></form></dialog><footer class=\"leaf-footer\"><span id=\"leaf-save-status\" role=\"status\" aria-live=\"polite\">Ready.</span></footer>\n    </main>\n  </div>\n</div>";
const style=document.createElement('style');style.textContent="\n#new-leaf{--wine:#652e40;--deep:#462130;--ink:#452f35;--muted:#785b60;--paper:#fffaf0;--cream:#f4e8d9;--border:#e2cdbc;max-width:76rem;margin:1.2rem auto;padding:clamp(.8rem,3vw,2.25rem);color:var(--ink);background:linear-gradient(135deg,#f1e3d6,#fdf5e8 65%,#ecdbc9);border:1px solid var(--border);border-radius:1.1rem;font-family:Georgia,'Times New Roman',serif;box-sizing:border-box}\n#new-leaf *,#new-leaf *::before,#new-leaf *::after{box-sizing:border-box}\n#new-leaf [hidden]{display:none!important}\n#new-leaf h2,#new-leaf h3,#new-leaf h4,#new-leaf p{margin-top:0}\n#new-leaf h3{font:clamp(1.8rem,4.4vw,3rem)/1.12 Georgia,serif;color:var(--wine);margin:.3rem 0 .7rem;letter-spacing:-.04em}\n#new-leaf h4{font:600 1.16rem/1.25 Georgia,serif;margin:0 0 .75rem;color:var(--wine)}\n#new-leaf .leaf-cover{display:flex;align-items:center;justify-content:space-between;gap:1rem;min-height:12rem;padding:clamp(1.3rem,4vw,3rem);border-radius:.85rem .85rem .18rem .18rem;background:radial-gradient(ellipse at top right,#ad6b79 0,transparent 45%),repeating-linear-gradient(90deg,#fff1 0 1px,transparent 1px 6px),linear-gradient(110deg,#552737,#71394b 70%,#512534);border:1px solid #4d2635;box-shadow:0 .35rem .65rem #67373d25;color:#fff4df;position:relative;overflow:hidden}\n#new-leaf .leaf-cover:after{content:\"\";position:absolute;inset:.55rem;pointer-events:none;border:1px solid #e8b7a582;border-radius:.55rem}\n#new-leaf .leaf-cover h2{font:italic clamp(2.7rem,7vw,5.7rem)/.96 Georgia,serif;letter-spacing:-.065em;color:#fff6e4;margin:.65rem 0 .9rem;text-shadow:0 2px 1px #37142270}\n#new-leaf .leaf-cover h2 span{color:#ecb8ab}\n#new-leaf .leaf-cover p{font-size:clamp(.9rem,2.1vw,1.2rem);margin:0;letter-spacing:.015em;color:#f9decd}\n#new-leaf .leaf-kicker,#new-leaf .leaf-page-number{font:600 .69rem/1.4 system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase}\n#new-leaf .leaf-cover-seal{width:clamp(4.8rem,10vw,7.6rem);aspect-ratio:1;border:1px solid #e6c6a7;border-radius:50%;display:grid;align-content:center;text-align:center;font-size:2.6rem;flex:none;line-height:1;color:#f2ccb4;box-shadow:inset 0 0 0 .3rem #fff2}\n#new-leaf .leaf-cover-seal small{font:700 .65rem/1.5 system-ui,sans-serif;letter-spacing:.2em}\n#new-leaf .leaf-gate{margin-top:1rem;padding:1.6rem;border-radius:.7rem;background:var(--paper);border:1px solid var(--border);text-align:center}\n#new-leaf .leaf-gate h3{font-size:1.8rem}\n#new-leaf .leaf-spread{display:grid;grid-template-columns:minmax(10rem,15rem) minmax(0,1fr);gap:1.1rem;margin-top:1.15rem;align-items:stretch}\n#new-leaf .leaf-side{background:#e9d5c5;border:1px solid #d7bfb0;border-radius:.35rem 1rem 1rem .35rem;padding:.9rem;box-shadow:3px 4px 0 #dcc5b5;min-width:0}\n#new-leaf .leaf-resident{background:#fff3e4;border:1px solid #d1b29e;border-radius:.3rem;margin-bottom:1rem;padding:1rem .65rem;text-align:center;overflow-wrap:anywhere}\n#new-leaf .leaf-resident strong{display:block;font:italic 1.3rem Georgia,serif;color:var(--wine);margin:.65rem 0}\n#new-leaf #leaf-side-date{display:block;font:600 .76rem system-ui,sans-serif;color:#6a4f53}\n#new-leaf .leaf-tabs{display:flex;flex-direction:column;gap:.38rem;margin:0}\n#new-leaf .leaf-tabs button{text-align:left;background:#f7eadb;color:var(--wine);border:1px solid #d7b7a8;font:600 .88rem system-ui,sans-serif;box-shadow:0 2px 0 #d5bbad;border-radius:.25rem .65rem .65rem .25rem;padding:.7rem .6rem;white-space:nowrap}\n#new-leaf .leaf-tabs button.active{background:var(--wine);color:#fff7e7;border-color:var(--wine);box-shadow:0 2px 0 #422433}\n#new-leaf .leaf-side-note{margin:2rem 0 .8rem;text-align:center;color:#78414d;font:1.05rem/1.5 Georgia,serif;border-top:1px solid #c6a697;padding-top:1rem}\n#new-leaf .leaf-main{min-width:0;background:var(--paper);border:1px solid #e4cebb;padding:clamp(.85rem,3vw,2rem);border-radius:.25rem .75rem .75rem .25rem;box-shadow:4px 5px 0 #e4d1ba,7px 8px 0 #ddc6ae}\n#new-leaf .leaf-paper-top{display:flex;align-items:center;justify-content:space-between;gap:.6rem;color:#97616b;padding-bottom:.75rem;border-bottom:1px solid #d9bcb0;margin-bottom:1.25rem}\n#new-leaf .leaf-muted,#new-leaf .leaf-mini{color:var(--muted);font:400 .85rem/1.5 system-ui,sans-serif;margin-bottom:.75rem}\n#new-leaf .leaf-view{min-width:0}\n#new-leaf .leaf-titleline{display:flex;align-items:center;justify-content:space-between;gap:.5rem}\n#new-leaf .leaf-titleline>*{margin:0}\n#new-leaf .leaf-datebar{display:flex;align-items:center;gap:.55rem;flex-wrap:wrap;margin:.9rem 0 1.1rem}\n#new-leaf .leaf-daily-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:.85rem}\n#new-leaf .leaf-card,#new-leaf .leaf-vision-card{background:#fffdf5;border:1px solid #dcc4b6;border-radius:.55rem;padding:1rem;box-shadow:0 3px 0 #f0ddcb;margin:.75rem 0;min-width:0;overflow-wrap:anywhere}\n#new-leaf .leaf-daily-grid .leaf-card{margin:0;min-width:0}\n#new-leaf .leaf-calendar{background:#faf0e2}\n#new-leaf .leaf-calendar-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:.23rem;text-align:center;margin-top:.7rem}\n#new-leaf .leaf-calendar-days span{font:600 .65rem system-ui,sans-serif;color:#88616a;padding:.3rem 0}\n#new-leaf .leaf-calendar-days button{background:transparent;color:var(--wine);border:1px solid transparent;box-shadow:none;min-height:2rem;font:600 .8rem system-ui,sans-serif;border-radius:50%;padding:.15rem;position:relative}\n#new-leaf .leaf-calendar-days button.has-plan:after{content:\"\";width:4px;height:4px;background:#bc7a83;position:absolute;bottom:1px;left:50%;border-radius:50%}\n#new-leaf .leaf-calendar-days button.selected{background:var(--wine);color:#fff6ea;border-color:var(--wine)}\n#new-leaf .leaf-calendar-days button[aria-current=date]{box-shadow:inset 0 0 0 1px #b78087}\n#new-leaf .leaf-priorities label{display:flex;align-items:center;gap:.65rem;margin:.5rem 0;color:#8e5867;font:700 .9rem Georgia,serif}\n#new-leaf .leaf-priorities input{flex:1;min-width:0}\n#new-leaf .leaf-list{list-style:none;padding:0;margin:0 0 1rem}\n#new-leaf .leaf-list li{display:flex;justify-content:space-between;align-items:center;gap:.6rem;padding:.55rem 0;border-bottom:1px solid #eadacc}\n#new-leaf .leaf-list label{display:flex;align-items:center;gap:.6rem;min-width:0;margin:0;flex:1;overflow-wrap:anywhere}\n#new-leaf .leaf-list input:checked+span{text-decoration:line-through;color:#947d7b}\n#new-leaf .leaf-list .leaf-time{font:600 .7rem system-ui,sans-serif;color:#8b5864}\n#new-leaf button,#new-leaf .leaf-primary,#new-leaf .leaf-light{margin:0;border:1px solid var(--wine);border-radius:.28rem;background:var(--wine);color:#fff7e8;box-shadow:0 2px 0 #54273942;font:600 .83rem/1.2 system-ui,sans-serif;padding:.63rem .82rem;cursor:pointer;max-width:100%}\n#new-leaf .leaf-primary{display:inline-block;text-decoration:none}\n#new-leaf .leaf-light,#new-leaf .leaf-icon{background:var(--cream);color:var(--wine);border-color:#cfac9e;box-shadow:none}\n#new-leaf .leaf-icon{padding:.38rem .7rem;font:700 1.15rem Georgia,serif}\n#new-leaf .leaf-danger{background:transparent;border-color:#d5b3b1;color:#7d3944;box-shadow:none;font-size:.73rem;padding:.35rem .5rem}\n#new-leaf button:focus-visible,#new-leaf a:focus-visible,#new-leaf input:focus-visible,#new-leaf textarea:focus-visible,#new-leaf select:focus-visible{outline:2px solid #9f5368;outline-offset:2px}\n#new-leaf :is(input,textarea,select){border:1px solid #d9bbae;border-radius:.28rem;background:#fffdfa;color:var(--ink);padding:.68rem .55rem;font:400 .88rem/1.35 system-ui,sans-serif;min-width:0;max-width:100%;margin:0}\n#new-leaf :is(input[type=text],input:not([type]),textarea,select){width:100%}\n#new-leaf input[type=checkbox]{appearance:auto;accent-color:var(--wine);width:1.08rem;height:1.08rem;flex:none;padding:0;border:0}\n#new-leaf input[type=range]{accent-color:var(--wine);width:100%;padding:0;background:transparent;border:0}\n#new-leaf textarea{resize:vertical;min-height:4rem;line-height:1.7}\n#new-leaf label{display:grid;gap:.28rem;font:600 .76rem/1.3 system-ui,sans-serif;color:var(--wine);margin:0}\n#new-leaf .leaf-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}\n#new-leaf .leaf-inline,#new-leaf .leaf-form-grid{display:flex;align-items:end;flex-wrap:wrap;gap:.6rem}\n#new-leaf .leaf-inline label,#new-leaf .leaf-form-grid label{flex:0 1 10rem;min-width:0}\n#new-leaf .leaf-inline .leaf-grow,#new-leaf .leaf-form-grid .leaf-grow{flex:1 1 12rem}\n#new-leaf .leaf-stack{display:grid;gap:.7rem}\n#new-leaf .leaf-stack button{justify-self:start}\n#new-leaf .leaf-cardgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.65rem}\n#new-leaf .leaf-cardgrid .leaf-card{margin:0;display:grid;gap:.7rem;align-content:start}\n#new-leaf .leaf-vision-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(10rem,1fr));gap:1rem;align-items:start}\n#new-leaf .leaf-vision-card{margin:0;padding:.65rem;position:relative;transform:rotate(-.7deg);background:#fffdf5}\n#new-leaf .leaf-vision-card:nth-child(even){transform:rotate(.8deg)}\n#new-leaf .leaf-vision-card:before{content:\"\";position:absolute;left:35%;top:-.45rem;width:30%;height:.9rem;background:#e0b8af99;transform:rotate(-4deg);pointer-events:none}\n#new-leaf .leaf-vision-card img{display:block;width:100%;height:10rem;object-fit:cover;border-radius:.25rem}\n#new-leaf .leaf-vision-card label{margin:.5rem 0}\n#new-leaf .leaf-journal-paper{background:repeating-linear-gradient(to bottom,#fffdf5 0 1.9rem,#e8d5c6 1.92rem 1.96rem);display:grid;gap:.9rem}\n#new-leaf .leaf-journal-paper textarea{font:1rem/1.9rem Georgia,serif;min-height:18rem;background:#fffdfaee}\n#new-leaf .leaf-habit-card{display:grid;gap:.5rem}\n#new-leaf .leaf-habit-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:.25rem;text-align:center}\n#new-leaf .leaf-habit-grid button{padding:.35rem .1rem;background:#f5e7dc;color:var(--wine);border-color:#d5b5a8;box-shadow:none;font-size:.72rem;min-width:0;min-height:2.25rem}\n#new-leaf .leaf-habit-grid button.done{background:var(--wine);color:#fff7e8}\n#new-leaf .leaf-habit-grid small{display:block;font:400 .62rem system-ui,sans-serif;margin-top:.15rem}\n#new-leaf .leaf-shelf{display:grid;grid-template-columns:repeat(auto-fill,minmax(8.5rem,1fr));gap:1.2rem .8rem;margin:1.25rem 0}\n#new-leaf .leaf-folder{background:transparent!important;color:var(--wine)!important;border:0!important;box-shadow:none!important;display:grid;justify-items:center;gap:.5rem;padding:.4rem 0;min-width:0;overflow-wrap:anywhere;text-align:center}\n#new-leaf .leaf-folder-art{--edge:#a67866;--print:linear-gradient(120deg,#e2b9a2,#e9d4bb);position:relative;isolation:isolate;width:100%;max-width:10.5rem;aspect-ratio:1.54;margin-top:.7rem;display:block;filter:drop-shadow(0 .3rem .28rem #6b3f3830);transition:transform .18s ease}\n#new-leaf .leaf-folder-art:before{content:\"\";position:absolute;top:-.6rem;left:0;width:44%;height:.9rem;border-radius:.35rem .7rem 0 0;background:var(--edge);z-index:-1}\n#new-leaf .leaf-folder-art:after{content:\"\";position:absolute;inset:0;border-radius:.3rem .55rem .48rem .48rem;background:var(--print);border:1px solid var(--edge);box-shadow:inset 0 .17rem .25rem #fff7,inset 0 -.2rem .2rem #57362725}\n#new-leaf .leaf-folder:hover .leaf-folder-art{transform:translateY(-3px) rotate(-1.5deg)}\n#new-leaf [data-pattern=fawn]{--edge:#b37c50;--print:radial-gradient(ellipse at center,#fff2d2 0 23%,transparent 29%) 0 0/22px 17px,radial-gradient(ellipse at center,#fff2d2 0 19%,transparent 24%) 10px 8px/24px 20px,linear-gradient(130deg,#d19866,#b97746)}\n#new-leaf [data-pattern=leopard]{--edge:#794b38;--print:radial-gradient(ellipse at 50% 50%,#be8658 0 13%,#654036 17% 29%,transparent 32%) 0 0/23px 19px,radial-gradient(ellipse at 50% 50%,#c88b55 0 10%,#67443a 15% 26%,transparent 30%) 11px 9px/23px 19px,#d9aa79}\n#new-leaf [data-pattern=zebra]{--edge:#574142;--print:repeating-linear-gradient(116deg,#463035 0 4px,#fff2df 4px 12px,#463035 12px 14px,#fff2df 14px 23px)}\n#new-leaf [data-pattern=cow]{--edge:#654738;--print:radial-gradient(ellipse at 40% 55%,#62483d 0 28%,transparent 31%) 0 0/33px 28px,radial-gradient(ellipse at 40% 55%,#4b3631 0 22%,transparent 25%) 16px 15px/33px 28px,#f9eada}\n#new-leaf [data-pattern=tiger]{--edge:#875333;--print:repeating-linear-gradient(65deg,#58362e 0 4px,#bf8758 4px 13px,#d9a66c 13px 21px,#58362e 22px 26px,#d3a276 26px 35px)}\n#new-leaf [data-pattern=dalmatian]{--edge:#72555c;--print:radial-gradient(ellipse,#453036 0 19%,transparent 24%) 0 0/18px 21px,radial-gradient(ellipse,#684a50 0 14%,transparent 18%) 8px 11px/19px 23px,#f7dfd4}\n#new-leaf [data-pattern=burgundy]{--edge:#673344;--print:repeating-linear-gradient(90deg,#fff2 0 2px,transparent 2px 7px),linear-gradient(125deg,#7d4654,#a85f72)}\n#new-leaf [data-pattern=plaid]{--edge:#a47c75;--print:repeating-linear-gradient(90deg,#7e47572d 0 8px,transparent 8px 20px),repeating-linear-gradient(0deg,#a963703c 0 8px,transparent 8px 20px),#ecd1c2}\n#new-leaf .leaf-footer{border-top:1px solid #d9bcb0;padding-top:1rem;margin-top:1.65rem;display:flex;gap:.55rem;align-items:center;flex-wrap:wrap}\n#new-leaf .leaf-footer #leaf-save-status{font:600 .77rem system-ui,sans-serif;color:#78515d;margin-right:auto}\n#new-leaf .leaf-footer p{font:.72rem/1.5 system-ui,sans-serif;color:#806368;width:100%;margin:.25rem 0 0}\n#new-leaf .leaf-import{display:inline-flex;position:relative;cursor:pointer;overflow:hidden}\n#new-leaf .leaf-import input{position:absolute;inset:0;opacity:0;width:100%;cursor:pointer}\n#new-leaf .leaf-empty{padding:1rem;color:var(--muted);font:italic .95rem Georgia,serif}\n@media(max-width:850px){#new-leaf .leaf-spread{grid-template-columns:1fr}#new-leaf .leaf-side{padding:.7rem}#new-leaf .leaf-side-note{display:none}#new-leaf .leaf-tabs{display:flex;flex-direction:row;flex-wrap:wrap}#new-leaf .leaf-tabs button{font-size:.8rem;flex:1 1 auto}#new-leaf .leaf-resident{margin-bottom:.65rem;padding:.6rem}#new-leaf .leaf-resident strong{display:inline-block;margin:0 .35rem}}\n@media(max-width:520px){#new-leaf .leaf-cover{min-height:0}#new-leaf .leaf-cover-seal{width:3.5rem;font-size:1.6rem}#new-leaf .leaf-cover h2{font-size:2.7rem}#new-leaf .leaf-daily-grid,#new-leaf .leaf-cardgrid{grid-template-columns:1fr}#new-leaf .leaf-form-grid label,#new-leaf .leaf-inline label{flex:1 1 8rem}#new-leaf .leaf-calendar-days{gap:.06rem}#new-leaf .leaf-shelf{grid-template-columns:repeat(2,minmax(0,1fr))}#new-leaf .leaf-paper-top{font-size:.6rem}#new-leaf .leaf-footer{align-items:flex-start}}\n@media(prefers-reduced-motion:reduce){#new-leaf .leaf-folder-art{transition:none}}\n";style.textContent += "\n#new-leaf{--wine:#a13e67;--deep:#74304f;--ink:#482a37;--muted:#70465a;--paper:#fff;--cream:#fff0f6;--border:#efcadb;background:radial-gradient(circle,#e4abc455 1.4px,transparent 1.7px) 0 0/15px 15px,#fff5fa;font-family:inherit}\n#new-leaf .leaf-cover,#new-leaf .leaf-side{background:#fbe2ee;color:var(--ink);border-color:#ebbbd1}\n#new-leaf .leaf-cover{border-bottom:12px solid transparent;background:radial-gradient(circle at 9px 100%,white 7px,transparent 7.5px) 0 100%/18px 15px repeat-x,#fbe2ee}\n#new-leaf .leaf-side{display:flex;flex-direction:column;padding:1rem}\n#new-leaf .leaf-tabs{display:flex;flex-direction:column;align-items:stretch;flex:1;gap:.25rem}\n#new-leaf .leaf-tabs button,#new-leaf .leaf-tabs summary{text-align:left;width:100%;justify-content:flex-start;color:var(--ink);font-family:inherit}\n#new-leaf .leaf-tabs button.active,#new-leaf .leaf-tabs button:hover{background:#fff;color:var(--deep)}\n#new-leaf .leaf-tabs summary{padding:.55rem;cursor:pointer;font-weight:700}\n#new-leaf .leaf-subnav{display:grid;margin-left:.55rem;padding-left:.4rem;border-left:1px solid #d393b2}\n#new-leaf .leaf-utilities{margin-top:auto;padding-top:.65rem;border-top:1px dashed #d393b2}\n#new-leaf h2,#new-leaf h3,#new-leaf h4{font-family:Fraunces,Georgia,serif}\n#leaf-search-results button,[data-period-results] button{display:block;margin:.35rem 0;text-align:left}\n#leaf-focus-display{font-size:clamp(2rem,8vw,4rem);font-variant-numeric:tabular-nums}\n";
style.textContent += "\n#new-leaf{--cream:#fff4fa;--paper:#fff;--border:#f0cddd;background:#fff8fc}\n#new-leaf .leaf-main,#new-leaf .leaf-card,#new-leaf .leaf-gate{background:#fff}\n#new-leaf .leaf-resident,#new-leaf .leaf-datebar,#new-leaf .leaf-paper-top,#new-leaf .leaf-cover-seal,#new-leaf .leaf-light{background:#fff0f7}\n#new-leaf .leaf-welcome>p{margin:.25rem 0;color:#774961}\n#new-leaf .leaf-welcome h3{font-size:clamp(2rem,6vw,3.5rem);margin:.2rem 0}\n#new-leaf .leaf-quick{display:flex;gap:.45rem;flex-wrap:wrap;margin:1rem 0}\n#new-leaf .leaf-quick button{border-radius:999px;background:#ffe7f3;color:#6e284b;border:1px solid #edbfd5}\n#new-leaf .leaf-home-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.8rem}\n#new-leaf .leaf-agenda-item{padding:.45rem;border-bottom:1px dashed #e9b8ce}\n#new-leaf .leaf-water{max-width:25rem;margin-top:1.3rem;border-radius:1.1rem}\n#new-leaf .leaf-water-body{display:flex;gap:1rem;align-items:center;padding:.6rem 0}\n#new-leaf .leaf-glass{position:relative;overflow:hidden;width:3.3rem;height:4rem;border:2px solid #b97098;border-radius:.3rem .3rem .8rem .8rem;background:#fff4fa}\n#new-leaf .leaf-glass span{position:absolute;inset:auto 0 0;background:#e494bc;transition:height .25s}\n#new-leaf .leaf-planner-grid{display:grid;grid-template-columns:repeat(7,minmax(4rem,1fr));overflow:auto;background:#fff;border:1px solid #f2cddd}\n#new-leaf .leaf-planner-day{min-width:0;min-height:6rem;border:1px solid #f6deeb;padding:.25rem;overflow-wrap:anywhere}\n#new-leaf .leaf-planner-day button,#new-leaf .leaf-planner-day p,#new-leaf .leaf-planner-day select{font-size:.75rem;width:100%;margin:.2rem 0}\n#new-leaf .leaf-planner-day img{width:2rem;height:2rem;object-fit:contain}\n#new-leaf dialog{max-width:min(30rem,94vw);width:100%;border:1px solid #e7abcd;border-radius:1rem;background:white;color:#482a37;padding:1rem}\n#new-leaf dialog label{display:block;margin:.35rem 0}\n#new-leaf dialog::backdrop{background:#482a3766}\n#new-leaf .leaf-folder-tile{text-align:center}\n#new-leaf .leaf-folder-art[data-pattern=plaid]{background:repeating-linear-gradient(90deg,#b860942e 0 6px,transparent 6px 15px),repeating-linear-gradient(0deg,#a05f8d35 0 6px,transparent 6px 15px),#ffe9f3}\n#new-leaf .leaf-folder-art[data-pattern=fawn]{background:radial-gradient(ellipse,#fff 17%,transparent 21%) 0 0/13px 10px,#d390ae}\n#new-leaf .leaf-folder-art[data-pattern=burgundy]{background:radial-gradient(circle,#984f73 1px,transparent 1.5px) 0 0/8px 8px,repeating-linear-gradient(0deg,#f6bad8 0 12px,#dc8bb7 12px 16px)}\n@media(max-width:650px){#new-leaf .leaf-home-grid{grid-template-columns:1fr}}\n@media(prefers-reduced-motion:reduce){#new-leaf .leaf-glass span{transition:none}}\n";
style.textContent += "\n#new-leaf [data-panel=\"leaf-home\"]{--home-rose:#8f365e;--home-border:#efd7e4;--home-tint:#fff4fa;color:#4d2c40}\n#new-leaf [data-panel=\"leaf-home\"] .leaf-welcome{position:relative;isolation:isolate;min-height:11rem;display:flex;align-items:center;justify-content:space-between;gap:.75rem;padding:clamp(1.1rem,4vw,2.2rem);border:1px solid #edcddd;border-radius:1.15rem;background:radial-gradient(circle,#da9aba59 1px,transparent 1.7px) 0 0/15px 15px,linear-gradient(125deg,#fff8fc,#f9dcea);overflow:hidden}\n#new-leaf .leaf-welcome-letter{background:#fffafd;padding:.8rem clamp(.8rem,3vw,1.4rem);border:1px solid #f1dce8;border-radius:.45rem 1.15rem 1.15rem .45rem;box-shadow:0 5px 20px #92385c12;min-width:0}\n#new-leaf [data-panel=\"leaf-home\"] #leaf-greeting{color:#8a3f66;font:italic clamp(1.1rem,2.3vw,1.55rem)/1.15 Fraunces,Georgia,serif}\n#new-leaf [data-panel=\"leaf-home\"] #leaf-greeting-name{color:#632548;font-size:clamp(1.9rem,5vw,3.5rem);line-height:1.06;overflow-wrap:anywhere}\n#new-leaf [data-panel=\"leaf-home\"] #leaf-clock{font-size:.82rem;color:#73455d}\n#new-leaf .leaf-home-ribbon{flex:0 0 auto;display:grid;place-items:center;width:clamp(3rem,11vw,7rem);aspect-ratio:1;border-radius:50%;background:#fff4fa;border:1px solid #eab5d1;outline:3px dotted #d894b9;outline-offset:4px;color:#a34776;box-shadow:0 7px 18px #8b3a5d24;transform:rotate(12deg);font:clamp(1.35rem,5vw,3.7rem)/1 Georgia,serif}\n#new-leaf [data-panel=\"leaf-home\"] .leaf-quick{gap:.45rem;margin:1rem 0 1.35rem}\n#new-leaf [data-panel=\"leaf-home\"] .leaf-quick button{padding:.42rem .8rem;background:#fff;color:#763052;border-color:var(--home-border);box-shadow:0 2px 4px #a1517710}\n#new-leaf [data-panel=\"leaf-home\"] .leaf-quick button:first-child{background:#993b68;color:white;border-color:#993b68}\n#new-leaf [data-panel=\"leaf-home\"] .leaf-home-grid{gap:.9rem;align-items:stretch}\n#new-leaf [data-panel=\"leaf-home\"] .leaf-home-grid .leaf-card{height:100%;margin:0;border:1px solid var(--home-border);border-radius:1rem;background:#fff;box-shadow:0 4px 12px #7c36500c}\n#new-leaf [data-panel=\"leaf-home\"] .leaf-home-schedule{background:linear-gradient(#fff4fa 0 3.1rem,#fff 3.1rem)}\n#new-leaf [data-panel=\"leaf-home\"] .leaf-home-schedule .leaf-titleline{min-height:2.2rem;color:#823658}\n#new-leaf [data-panel=\"leaf-home\"] .leaf-checklist h4{color:#823658}\n#new-leaf [data-panel=\"leaf-home\"] .leaf-card h4{font-size:1.15rem}\n#new-leaf [data-panel=\"leaf-home\"] .leaf-home-workspace-title{margin-top:1.6rem;border-bottom:1px dashed #dfaec9;padding-bottom:.55rem}\n#new-leaf [data-panel=\"leaf-home\"] .leaf-home-workspace-title button,#new-leaf [data-panel=\"leaf-home\"] .leaf-water button:not([data-water=\"1\"]){background:#fff0f8;color:#773050;border:1px solid var(--home-border)}\n#new-leaf #leaf-home-folders{padding:.65rem .15rem 1rem;gap:.65rem}\n#new-leaf #leaf-home-folders .leaf-folder{background:#fff8fc;color:#592d46;border:1px solid #f2dde9;border-radius:.85rem;padding:.65rem .5rem;min-width:0;overflow-wrap:anywhere}\n#new-leaf #leaf-home-folders .leaf-folder-art{width:100%;max-width:8rem;filter:drop-shadow(0 3px 3px #753c5820)}\n#new-leaf [data-panel=\"leaf-home\"] .leaf-water{background:linear-gradient(145deg,#fff,#fff1f9);border:1px solid var(--home-border);border-radius:1.1rem}\n#new-leaf [data-panel=\"leaf-home\"] .leaf-water-body{align-items:center;gap:1.2rem}\n#new-leaf [data-panel=\"leaf-home\"] .leaf-water-actions{display:flex;gap:.4rem}\n#new-leaf [data-panel=\"leaf-home\"] #leaf-water-form{margin-top:.65rem;display:flex;gap:.4rem;align-items:end;flex-wrap:wrap}\n#new-leaf [data-panel=\"leaf-home\"] #leaf-water-form input{max-width:4.5rem}\n@media(max-width:420px){#new-leaf [data-panel=\"leaf-home\"] .leaf-welcome{gap:.6rem;padding:.8rem;min-height:9rem}#new-leaf .leaf-home-ribbon{outline-offset:2px}}\n";
document.head.append(style);

const $=selector=>section.querySelector(selector);
const $$=selector=>[...section.querySelectorAll(selector)];
const el=(tag,className,text)=>{const n=document.createElement(tag);if(className)n.className=className;if(text!==undefined)n.textContent=text;return n};
const pastYear='fawn-new-leaf-2027:';
const keyFor=id=>pastYear+id+':life-v2';
const legacyKey=(id,k)=>pastYear+id+':'+k;
const patterns=[['fawn','Fawn spots'],['leopard','Leopard'],['zebra','Zebra'],['cow','Cow print'],['tiger','Tiger stripes'],['dalmatian','Dalmatian'],['burgundy','Burgundy linen'],['plaid','Rose plaid']];
const defaultFolders=[['today','Today','fawn'],['money','Money','leopard'],['career','Career','burgundy'],['home','Home & Chores','cow'],['study','Studies','zebra'],['goals','Goals','tiger'],['wellness','Wellness','dalmatian'],['travel','Travel','plaid']];
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const dateToday=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Barbados',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const makeDate=s=>new Date(s+'T12:00:00Z');
const iso=d=>d.toISOString().slice(0,10);
const offset=(s,n)=>{const d=makeDate(s);d.setUTCDate(d.getUTCDate()+n);return iso(d)};
const fmt=(s,opts)=>new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',...opts}).format(makeDate(s));
const dayKey=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')&&Number.isFinite(makeDate(s).getTime());
const beginning=s=>offset(s,-((makeDate(s).getUTCDay()+6)%7));
const fresh=()=>({version:2,water:{goal:8,days:{}},finance:[],stickers:{},days:{},goals:[],habits:[],vision:[],manifest:[],journal:{},folders:defaultFolders.map(([id,name,pattern])=>({id,name,pattern,notes:''}))});
const stateArrays=['goals','habits','vision','manifest','folders'];
let data=null,activeResident='',dailyDate=dateToday(),journalDate=dailyDate,weekStart=beginning(dailyDate),calendarMonth=dailyDate.slice(0,7),activeFolder='',currentView='daily';
let loadFailed=false;
function residentId(){
  const id=residentNumber.textContent.trim();
  return !extras.hidden&&!privateSpace.hidden&&!residentCard.hidden&&/^PCW-[0-9]+$/.test(id)?id:'';
}
function active(){return !!data&&!!activeResident&&residentId()===activeResident;}
function status(message){$('#leaf-save-status').textContent=message;}
function safeRead(key){return localStorage.getItem(key);}
function isObject(x){return x&&typeof x==='object'&&!Array.isArray(x);}
function textStr(x,n=20000){return typeof x==='string'?x.slice(0,n):'';}
function validMedia(x){return typeof x==='string'&&/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(x)&&x.length<400000;}
function sanitize(raw){
  if(!isObject(raw)||raw.version!==2)throw new Error('This is not a valid New Leaf backup.');
  function items(k,limit,clean){if(!Array.isArray(raw[k]))throw new Error('Missing '+k);return raw[k].slice(0,limit).filter(isObject).map(clean);}
  const d=fresh();
  if(!isObject(raw.days)||!isObject(raw.journal))throw new Error('Missing planner pages.');
  for(const [date,v] of Object.entries(raw.days).slice(0,5000)){
    if(!dayKey(date)||!isObject(v))continue;
    d.days[date]={priorities:Array.from({length:3},(_,i)=>textStr(v.priorities?.[i],180)),notes:textStr(v.notes,12000),tasks:Array.isArray(v.tasks)?v.tasks.filter(isObject).slice(0,500).map(t=>({id:textStr(t.id,100)||uid(),text:textStr(t.text,160),time:/^\d{2}:\d{2}$/.test(t.time)?t.time:'',done:!!t.done})):[]};
  }
  for(const [date,v] of Object.entries(raw.journal).slice(0,5000))if(dayKey(date)&&isObject(v))d.journal[date]={title:textStr(v.title,140),mood:textStr(v.mood,40),body:textStr(v.body,18000)};
  d.goals=items('goals',250,v=>({id:textStr(v.id,100)||uid(),title:textStr(v.title,160),area:textStr(v.area,50),due:dayKey(v.due)?v.due:'',progress:Math.min(100,Math.max(0,Number(v.progress)||0)),step:textStr(v.step,1200)}));
  d.habits=items('habits',100,v=>({id:textStr(v.id,100)||uid(),name:textStr(v.name,100),target:Math.max(1,Math.min(7,Number(v.target)||7)),days:Object.fromEntries(Object.entries(isObject(v.days)?v.days:{}).filter(([k,val])=>dayKey(k)&&val===true).slice(0,5000))}));
  d.vision=items('vision',20,v=>({id:textStr(v.id,100)||uid(),caption:textStr(v.caption,220),image:validMedia(v.image)?v.image:''})).filter(v=>v.caption||v.image);
  d.manifest=items('manifest',300,v=>({id:textStr(v.id,100)||uid(),title:textStr(v.title,160),action:textStr(v.action,800),gratitude:textStr(v.gratitude,800),date:dayKey(v.date)?v.date:dateToday()}));
  d.folders=items('folders',100,v=>({id:textStr(v.id,100)||uid(),name:textStr(v.name,50)||'Untitled folder',pattern:patterns.some(p=>p[0]===v.pattern)?v.pattern:'fawn',notes:textStr(v.notes,20000)}));
  if(isObject(raw.water)){
    d.water.goal=Math.min(40,Math.max(1,Math.floor(Number(raw.water.goal))||8));
    if(isObject(raw.water.days)) d.water.days=Object.fromEntries(Object.entries(raw.water.days).filter(([key,value])=>dayKey(key)&&Number.isInteger(value)&&value>=0&&value<=100));
  }
  if(Array.isArray(raw.finance))d.finance=raw.finance.filter(isObject).slice(0,3000).filter(v=>Object.hasOwn(financeNames,v.type)&&v.type!=='money'&&dayKey(v.date)&&Number.isSafeInteger(v.cents)&&v.cents>0&&v.cents<=9999999900).map(v=>({id:textStr(v.id,100)||uid(),type:v.type,cents:v.cents,date:v.date,place:textStr(v.place,100),towards:textStr(v.towards,80),category:textStr(v.category,60)}));
  if(isObject(raw.stickers))d.stickers=Object.fromEntries(Object.entries(raw.stickers).filter(([key,value])=>dayKey(key)&&Object.hasOwn(stickerImages,value)));
  return d;
}
function save(){
  if(!active())return false;
  if(loadFailed){status('Storage could not be read. Download a backup before changing saved data.');return false;}
  try{localStorage.setItem(keyFor(activeResident),JSON.stringify(data));status('Saved to this browser ✓');return true}
  catch{status('Not saved: browser storage is unavailable or full. Download a backup.');return false}
}
function load(id){
  loadFailed=false;let out=fresh();
  try{
    const raw=safeRead(keyFor(id));
    if(raw!==null){out=sanitize(JSON.parse(raw));}
    else{
      // Preserve the existing planner’s notes and each date’s original checklist.
      for(const f of out.folders)f.notes=safeRead(legacyKey(id,f.id))||'';
      const prefix=legacyKey(id,'checklist-');
      for(let i=0;i<localStorage.length;i++){
        const k=localStorage.key(i);if(!k?.startsWith(prefix))continue;
        const date=k.slice(prefix.length);if(!dayKey(date))continue;
        let old;try{old=JSON.parse(safeRead(k)||'[]')}catch{continue}
        if(Array.isArray(old))out.days[date]={priorities:['','',''],notes:'',tasks:old.filter(isObject).map(t=>({id:uid(),text:textStr(t.text,160),time:'',done:!!t.done}))};
      }
    }
  }catch{loadFailed=true;status('Could not open saved data in this browser. Nothing has been overwritten.');}
  return out;
}
function day(date=dailyDate){return data.days[date]||(data.days[date]={priorities:['','',''],notes:'',tasks:[]});}
function journal(date=journalDate){return data.journal[date]||(data.journal[date]={title:'',mood:'',body:''});}
function button(text,cls,cb,title){const b=el('button',cls,text);b.type='button';if(title)b.setAttribute('aria-label',title);b.addEventListener('click',()=>{if(active())cb()});return b;}
function field(label,value,change,options={}){
  const l=el('label','',label);const control=el(options.rows?'textarea':'input');
  if(options.rows)control.rows=options.rows;else control.type=options.type||'text';
  if(options.max)control.maxLength=options.max;if(options.min!==undefined)control.min=options.min;if(options.high!==undefined)control.max=options.high;
  control.value=value??'';if(options.placeholder)control.placeholder=options.placeholder;
  control.addEventListener('input',()=>{if(active()){change(control.value,control);save()}});
  l.append(control);return l;
}
function removeItem(arr,id,render,label){
  if(!active())return;
  if(!window.confirm('Remove '+label+' from your planner?'))return;
  data[arr]=data[arr].filter(v=>v.id!==id);save();render();
}
function empty(node,message){node.replaceChildren();node.append(el('p','leaf-empty',message));}
function renderDaily(){
  if(!active())return;
  const d=day();
  $('#leaf-date').value=dailyDate;$$('[data-priority]').forEach((x,i)=>x.value=d.priorities[i]||'');
  $('#leaf-daily-notes').value=d.notes;
  const list=$('#leaf-task-list');list.replaceChildren();
  if(!d.tasks.length)list.append(el('li','leaf-muted','A fresh page. Add your first task.'));
  for(const t of [...d.tasks].sort((a,b)=>(a.time||'99:99').localeCompare(b.time||'99:99'))){
    const li=el('li');const l=el('label');const check=el('input');check.type='checkbox';check.checked=t.done;
    const span=el('span','',t.text);check.addEventListener('change',()=>{if(active()){t.done=check.checked;save();renderCalendar()}});
    l.append(check,span);li.append(l);if(t.time)li.append(el('span','leaf-time',t.time));
    li.append(button('×','leaf-danger',()=>{d.tasks=d.tasks.filter(x=>x.id!==t.id);save();renderDaily()},'Remove '+t.text));list.append(li);
  }
  renderCalendar();
  if(currentView==='leaf-home')renderAgenda();
}
function renderCalendar(){
  const list=$('.leaf-calendar-days');list.replaceChildren();
  const first=calendarMonth+'-01',monthDate=makeDate(first);
  $('#leaf-calendar-title').textContent=fmt(first,{month:'long',year:'numeric'});
  for(const name of ['M','T','W','T','F','S','S'])list.append(el('span','',name));
  const padding=(monthDate.getUTCDay()+6)%7;
  for(let i=0;i<padding;i++)list.append(el('span'));
  const last=new Date(Date.UTC(monthDate.getUTCFullYear(),monthDate.getUTCMonth()+1,0)).getUTCDate();
  for(let i=1;i<=last;i++){
    const date=calendarMonth+'-'+String(i).padStart(2,'0'),p=data.days[date];
    const b=button(String(i),'',()=>setDay(date),fmt(date,{dateStyle:'long'}));if(date===dailyDate)b.classList.add('selected');b.setAttribute('aria-pressed',String(date===dailyDate));
    if(date===dateToday())b.setAttribute('aria-current','date');
    if(p&&(p.tasks.length||p.priorities.some(Boolean)||p.notes))b.classList.add('has-plan');list.append(b);
  }
  const t=day().tasks,done=t.filter(x=>x.done).length;
  $('#leaf-day-progress').textContent=fmt(dailyDate,{weekday:'long',day:'numeric',month:'short'})+' · '+done+' of '+t.length+' tasks completed';
}
function setDay(s){if(!active()||!dayKey(s))return;dailyDate=s;calendarMonth=s.slice(0,7);renderDaily()}
function monthStep(n){const d=makeDate(calendarMonth+'-01');d.setUTCMonth(d.getUTCMonth()+n);calendarMonth=iso(d).slice(0,7);renderCalendar()}
function renderGoals(){
 const node=$('#leaf-goal-list');node.replaceChildren();
 if(!data.goals.length){empty(node,'Make room for the first of your dreams.');return;}
 for(const g of data.goals){
   const card=el('article','leaf-card');card.append(field('My goal',g.title,v=>g.title=v,{max:160}),field('Life area',g.area,v=>g.area=v,{max:50}),field('Target date',g.due,v=>g.due=v,{type:'date'}),field('Next step / milestones',g.step,v=>g.step=v,{rows:3,max:1200}));
   const p=el('span','leaf-mini',g.progress+'% complete');const range=field('Progress',g.progress,v=>{g.progress=Number(v);p.textContent=g.progress+'% complete'},{type:'range',min:0,high:100});
   card.append(range,p,button(g.progress===100?'Reset progress':'Mark complete','leaf-light',()=>{g.progress=g.progress===100?0:100;save();renderGoals()}),button('Remove goal','leaf-danger',()=>removeItem('goals',g.id,renderGoals,'this goal')));
   node.append(card);
 }
}
function renderHabits(){
 const node=$('#leaf-habit-list');node.replaceChildren();$('#leaf-week-label').textContent=fmt(weekStart,{day:'numeric',month:'short'})+' – '+fmt(offset(weekStart,6),{day:'numeric',month:'short',year:'numeric'});
 if(!data.habits.length){empty(node,'One tiny daily ritual is enough to begin.');return;}
 for(const h of data.habits){
   const card=el('article','leaf-card leaf-habit-card');const top=el('div','leaf-inline');
   top.append(field('Habit name',h.name,v=>h.name=v,{max:100}),field('Days per week',h.target,v=>{h.target=Math.max(1,Math.min(7,Number(v)||1));},{type:'number',min:1,high:7}));card.append(top);
   const grid=el('div','leaf-habit-grid');let done=0;const prog=el('p','leaf-mini');
   for(let i=0;i<7;i++){
     const date=offset(weekStart,i);if(h.days[date])done++;
     const b=button(fmt(date,{weekday:'short'}),'',()=>{if(h.days[date])delete h.days[date];else h.days[date]=true;save();renderHabits()},h.name+' on '+date);const num=el('small','',fmt(date,{day:'numeric'}));b.append(num);if(h.days[date])b.classList.add('done');b.setAttribute('aria-pressed',String(!!h.days[date]));grid.append(b);
   }
   prog.textContent=done+' days this week · goal '+h.target;card.append(grid,prog,button('Remove habit','leaf-danger',()=>removeItem('habits',h.id,renderHabits,'this habit')));node.append(card);
 }
}
async function shrinkImage(file){
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12*1024*1024)throw new Error('Choose a JPEG, PNG or WebP image under 12 MB.');
  const img=await createImageBitmap(file);
  try {const ratio=Math.min(1,600/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*ratio));c.height=Math.max(1,Math.round(img.height*ratio));const ctx=c.getContext('2d');ctx.drawImage(img,0,0,c.width,c.height);let image=c.toDataURL('image/webp',.78);
    if(!validMedia(image))image=c.toDataURL('image/jpeg',.55);if(!validMedia(image))throw new Error('That photo is too large. Try a smaller image.');return image;
  }finally{img.close();}
}
function renderVision(){
 const node=$('#leaf-vision-list');node.replaceChildren();
 if(!data.vision.length){empty(node,'Your board is waiting for its first little inspiration.');return;}
 for(const v of data.vision){
   const card=el('article','leaf-vision-card');if(validMedia(v.image)){const img=el('img');img.src=v.image;img.alt=v.caption||'Vision board photograph';img.loading='lazy';card.append(img)}
   card.append(field('Caption',v.caption,(x)=>{v.caption=x;const img=card.querySelector('img');if(img)img.alt=x||'Vision board photograph'},{max:220}),button('Unpin','leaf-danger',()=>removeItem('vision',v.id,renderVision,'this vision card')));node.append(card);
 }
}
function renderManifest(){
 const node=$('#leaf-manifest-list');node.replaceChildren();
 if(!data.manifest.length){empty(node,'Put your first intention into words.');return;}
 for(const m of data.manifest){const card=el('article','leaf-card');card.append(el('p','leaf-mini',fmt(m.date,{day:'numeric',month:'long',year:'numeric'})),field('Intention',m.title,v=>m.title=v,{max:160}),field('My next action',m.action,v=>m.action=v,{rows:3,max:800}),field('Gratitude',m.gratitude,v=>m.gratitude=v,{rows:3,max:800}),button('Remove intention','leaf-danger',()=>removeItem('manifest',m.id,renderManifest,'this intention')));node.append(card);}
}
function renderJournal(){
 if(!active())return;const j=journal();$('#leaf-journal-date').value=journalDate;$('#leaf-journal-title').value=j.title;$('#leaf-journal-mood').value=j.mood;$('#leaf-journal-body').value=j.body;renderJournalSummary();
}
function renderJournalSummary(){const count=Object.values(data.journal).filter(v=>v.title||v.body||v.mood).length;$('#leaf-journal-preview').textContent=count+' journal '+(count===1?'page':'pages')+' kept in this little book.';}
function setJournal(s){if(!active()||!dayKey(s))return;journalDate=s;renderJournal()}
function renderFolders(){
 const shelf=$('#leaf-folder-shelf');shelf.replaceChildren();const form=$('#leaf-folder-form');const page=$('#leaf-folder-page');
 const f=data.folders.find(x=>x.id===activeFolder);
 if(f){shelf.hidden=true;form.hidden=true;page.hidden=false;$('#leaf-folder-name').value=f.name;$('#leaf-folder-pattern').value=f.pattern;$('#leaf-folder-notes').value=f.notes;return;}
 activeFolder='';shelf.hidden=false;form.hidden=false;page.hidden=true;
 if(!data.folders.length){empty(shelf,'Start with a fresh folder.');return;}
 for(const folder of data.folders){const b=button('','leaf-folder',()=>{activeFolder=folder.id;renderFolders()});const print=el('span','leaf-folder-art');print.dataset.pattern=folder.pattern;print.setAttribute('aria-hidden','true');b.append(print,el('span','',folder.name));const tile=el('div','leaf-folder-tile');tile.append(b);for(const step of [-1,1]){const move=button(step<0?'←':'→','leaf-light',()=>{const index=data.folders.indexOf(folder),next=index+step;if(next<0||next>=data.folders.length)return;[data.folders[index],data.folders[next]]=[data.folders[next],data.folders[index]];save();renderFolders();},(step<0?'Move earlier: ':'Move later: ')+folder.name);tile.append(move);}shelf.append(tile);}
}
function showView(view){
 if(!active())return;
 currentView=view;
 $$('[data-view]').forEach(x=>{const yes=x.dataset.view===view;x.classList.toggle('active',yes);x.setAttribute('aria-pressed',String(yes))});
 $$('[data-panel]').forEach(x=>x.hidden=x.dataset.panel!==view);
 const renderers={daily:renderDaily,goals:renderGoals,habits:renderHabits,vision:renderVision,manifest:renderManifest,journal:renderJournal,folders:renderFolders};
 renderers[view]?.();
 if(view==='leaf-home')renderHome();
 if(Object.hasOwn(financeNames,view))renderFinance(view);
 placeChecklist(view);
 if(periodViews.has(view))renderPeriod(view);
 if(view==='search')renderSearch();
}
function clearPrivate(){
 clearHome();
 resetFocus();
 $('#leaf-search-results').replaceChildren();
 $$('[data-period-results]').forEach(node=>node.replaceChildren());
 data=null;activeResident='';activeFolder='';loadFailed=false;
 $('.leaf-dashboard').hidden=true;$('.leaf-gate').hidden=false;$('#leaf-owner').textContent='';status('Ready.');
 // Remove every previous resident's dynamic notes and image URLs from the document on sign-out or account switch.
 for(const id of ['leaf-goal-list','leaf-habit-list','leaf-vision-list','leaf-manifest-list','leaf-folder-shelf','leaf-task-list'])$('#'+id).replaceChildren();
 for(const n of $$('.leaf-dashboard input,.leaf-dashboard textarea'))if(n.type!=='checkbox')n.value='';
 $$('.leaf-dashboard form').forEach(x=>x.reset());
 $('#leaf-journal-mood').value='';$('#leaf-journal-preview').textContent='';$('#leaf-day-progress').textContent='';
}
function syncResident(){
 const id=residentId();
 if(!id){if(activeResident||data)clearPrivate();return;}
 if(id!==activeResident||!data){
   clearPrivate();activeResident=id;data=load(id);dailyDate=dateToday();journalDate=dailyDate;weekStart=beginning(dailyDate);calendarMonth=dailyDate.slice(0,7);activeFolder='';
   $('#leaf-owner').textContent=document.getElementById('resident-name').textContent.trim()||'A woodland resident';
   $('#leaf-side-date').textContent=fmt(dailyDate,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
   $('.leaf-gate').hidden=true;$('.leaf-dashboard').hidden=false;if(!loadFailed)status('Your personal planner is ready.');showView('leaf-home');
 }else $('#leaf-owner').textContent=document.getElementById('resident-name').textContent.trim()||'A woodland resident';
}
function bind(selector,event,fn){$(selector).addEventListener(event,e=>{if(active())fn(e)})}
function form(selector,fn){$(selector).addEventListener('submit',async e=>{e.preventDefault();if(!active())return;const target=e.currentTarget;const ok=await fn(new FormData(target),target);if(ok!==false&&active())target.reset()})}
$$('[data-view]').forEach(x=>x.addEventListener('click',()=>showView(x.dataset.view)));
for(const select of $$('.leaf-pattern-options'))for(const [value,label] of patterns){const o=el('option','',label);o.value=value;select.append(o)}
const handlers={
 'today':()=>setDay(dateToday()),'prev-day':()=>setDay(offset(dailyDate,-1)),'next-day':()=>setDay(offset(dailyDate,1)),'prev-month':()=>monthStep(-1),'next-month':()=>monthStep(1),
 'prev-week':()=>{weekStart=offset(weekStart,-7);renderHabits()},'next-week':()=>{weekStart=offset(weekStart,7);renderHabits()},'this-week':()=>{weekStart=beginning(dateToday());renderHabits()},
 'journal-prev':()=>setJournal(offset(journalDate,-1)),'journal-next':()=>setJournal(offset(journalDate,1)),'journal-today':()=>setJournal(dateToday()),
 'close-folder':()=>{activeFolder='';renderFolders()},
 'remove-folder':()=>{const f=data.folders.find(x=>x.id===activeFolder);if(f&&window.confirm('Delete "'+f.name+'" and its notes from this planner?')){data.folders=data.folders.filter(x=>x!==f);activeFolder='';save();renderFolders();}},
 'backup':()=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=el('a');a.download='my-new-leaf-2027-'+dateToday()+'.json';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status('Backup downloaded. Store it privately.')}
};
$$('[data-action]').forEach(x=>x.addEventListener('click',()=>{if(active())handlers[x.dataset.action]?.()}));
bind('#leaf-date','change',e=>setDay(e.target.value));
$$('[data-priority]').forEach(x=>x.addEventListener('input',()=>{if(active()){day().priorities[Number(x.dataset.priority)]=x.value;save();renderCalendar()}}));
bind('#leaf-daily-notes','input',e=>{day().notes=e.target.value;save();renderCalendar()});
form('#leaf-task-form',f=>{const text=String(f.get('task')).trim();if(!text)return false;day().tasks.push({id:uid(),text,time:String(f.get('time')||''),done:false});save();renderDaily()});
form('#leaf-goal-form',f=>{if(data.goals.length>=250){status('Goal limit reached.');return false}const title=String(f.get('title')).trim();if(!title)return false;data.goals.push({id:uid(),title,area:String(f.get('area')).trim(),due:String(f.get('due')||''),progress:0,step:''});save();renderGoals()});
form('#leaf-habit-form',f=>{if(data.habits.length>=100){status('Habit limit reached.');return false}const name=String(f.get('name')).trim();if(!name)return false;data.habits.push({id:uid(),name,target:Math.max(1,Math.min(7,Number(f.get('target'))||7)),days:{}});save();renderHabits()});
form('#leaf-vision-form',async(f,target)=>{
 const id=activeResident,caption=String(f.get('caption')||'').trim(),file=f.get('image');
 if(data.vision.length>=20){status('Your board holds up to 20 cards. Unpin one to make space.');return false}
 if(!caption&&!file?.size){status('Add a photo or a caption first.');return false}
 const submit=target.querySelector('button[type=submit]');submit.disabled=true;
 try{const image=file?.size?await shrinkImage(file):'';if(!active()||id!==activeResident)return false;data.vision.push({id:uid(),caption,image});save();renderVision();}
 catch(e){if(active()&&id===activeResident)status(e.message||'Could not add the photo.');return false}
 finally{submit.disabled=false}
});
form('#leaf-manifest-form',f=>{if(data.manifest.length>=300){status('Intention limit reached.');return false}const title=String(f.get('title')).trim();if(!title)return false;data.manifest.unshift({id:uid(),title,action:String(f.get('action')).trim(),gratitude:String(f.get('gratitude')).trim(),date:dateToday()});save();renderManifest()});
bind('#leaf-journal-date','change',e=>setJournal(e.target.value));
for(const [selector,k] of [['#leaf-journal-title','title'],['#leaf-journal-mood','mood'],['#leaf-journal-body','body']])bind(selector,selector.endsWith('mood')?'change':'input',e=>{journal()[k]=e.target.value;save();renderJournalSummary()});
form('#leaf-folder-form',f=>{if(data.folders.length>=100){status('Folder limit reached.');return false}const name=String(f.get('name')).trim();if(!name)return false;data.folders.push({id:uid(),name,pattern:String(f.get('pattern')),notes:''});save();renderFolders()});
for(const [selector,k] of [['#leaf-folder-name','name'],['#leaf-folder-pattern','pattern'],['#leaf-folder-notes','notes']])bind(selector,k==='pattern'?'change':'input',e=>{const f=data.folders.find(x=>x.id===activeFolder);if(f){f[k]=k==='name'?e.target.value||'Untitled folder':e.target.value;save()}});
bind('#leaf-import','change',async e=>{
 const file=e.target.files?.[0],id=activeResident;e.target.value='';if(!file)return;
 try{if(file.size>7*1024*1024)throw new Error('Backup is too large.');const next=sanitize(JSON.parse(await file.text()));if(!active()||activeResident!==id)return;if(!window.confirm('Replace the current planner with this backup? Download your current backup first if you want to keep it.'))return;
   const previous=data,wasFailed=loadFailed;data=next;loadFailed=false;if(!save()){data=previous;loadFailed=wasFailed;return}activeFolder='';showView(currentView);status('Backup restored ✓');
 }catch(error){if(active()&&activeResident===id)status(error.message||'This backup could not be restored.')}
});
// The auth module resets the resident card during each session change. Observe both
// session and card gates so a previously signed-in resident's data never remains displayed.
window.addEventListener('woodland-fitting-account',clearPrivate);
for(const node of [extras,privateSpace,residentCard])new MutationObserver(syncResident).observe(node,{attributes:true,attributeFilter:['hidden']});
for(const node of [residentNumber,document.getElementById('resident-name')])new MutationObserver(syncResident).observe(node,{childList:true,characterData:true,subtree:true});

const pageNames={...{"daily":"Today","weekly":"Weekly planner","monthly":"Monthly calendar","year":"Year overview","tasks":"Tasks","focus":"Focus timer","goals":"Goals and growth","studies":"My studies","finances":"My finances","career":"Career and business","wellness":"Wellness","folders":"My life","lifestyle":"Lifestyle","search":"Search","settings":"Settings","habits":"Habits","vision":"Vision board","manifest":"Manifestations","journal":"Journal"},'leaf-home':'Home',money:"Money overview",income:"Income and payments",budget:"Budget",transactions:"Transactions",savings:"Savings",debt:"Debt",bills:"Bills and subscriptions"};
const periodViews=new Set(['weekly','monthly','year','tasks']);
function renderPeriod(view){
 const panel=$('[data-panel="'+view+'"]');
 panel.querySelector('input').value=dailyDate;
 const from=beginning(dailyDate);
 const to=offset(from,6);
 const matches=date=>view==='tasks'||(view==='weekly'&&date>=from&&date<=to)||(view==='monthly'&&date.slice(0,7)===dailyDate.slice(0,7))||(view==='year'&&date.slice(0,4)===dailyDate.slice(0,4));
 const results=panel.querySelector('[data-period-results]');
 results.replaceChildren();
 if(view==='weekly'||view==='monthly'){
   const grid=el('div','leaf-planner-grid');
   const first=dailyDate.slice(0,7)+'-01';
   const start=view==='weekly'?from:beginning(first);
   const cells=view==='weekly'?7:42;
   for(let i=0;i<cells;i++){
     const date=offset(start,i);
     const tile=el('div','leaf-planner-day');
     tile.append(button(new Intl.DateTimeFormat('en',{weekday:'short',day:'numeric',timeZone:'UTC'}).format(makeDate(date)),'leaf-light',()=>{setDay(date);showView('daily')}));
     const select=el('select');
     select.setAttribute('aria-label','Sticker for '+date);
     for(const [key,label] of [['','No sticker'],['cupcake','Cupcake'],['pudding','Pudding']]){
       const option=el('option','',label);option.value=key;select.append(option);
     }
     select.value=data.stickers[date]||'';
     const sticker=data.stickers[date];
     if(sticker){
       const image=el('img');image.src=stickerImages[sticker];image.alt=sticker;tile.append(image);
     }
     select.addEventListener('change',()=>{
       if(!active())return;
       if(select.value)data.stickers[date]=select.value;
       else delete data.stickers[date];
       save();renderPeriod(view);
     });
     tile.append(select);
     for(const task of (data.days[date]?.tasks||[]))tile.append(el('p','',(task.time?task.time+' ':'')+task.text));
     grid.append(tile);
   }
   results.append(grid);
   return;
 }
 const dates=Object.keys(data.days).filter(date=>matches(date)&&data.days[date].tasks.length).sort();
 for(const date of dates){
   results.append(button(date,'leaf-light',()=>{setDay(date);showView('daily')}));
   for(const task of data.days[date].tasks) results.append(el('p','', (task.done?'✓ ':'○ ')+task.text));
 }
 if(!dates.length) empty(results,'No tasks planned for this period.');
}
function renderSearch(){
 const query=$('#leaf-search').value.trim().toLowerCase();
 const results=$('#leaf-search-results');
 results.replaceChildren();
 if(!query){empty(results,'Type a page or folder name.');return;}
 for(const [key,label] of Object.entries(pageNames)){
   if(label.toLowerCase().includes(query)) results.append(button(label,'leaf-light',()=>showView(key)));
 }
 for(const folder of data.folders){
   if(folder.name.toLowerCase().includes(query)) results.append(button(folder.name,'leaf-light',()=>{activeFolder=folder.id;showView('folders')}));
 }
 if(!results.children.length)empty(results,'No matching pages or folders.');
}

let focusEnd=0;
let focusTick=0;
function focusSeconds(seconds){
 $('#leaf-focus-display').textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
}
function resetFocus(){
 clearInterval(focusTick);
 focusEnd=0;
 focusSeconds(60*(Number($('#leaf-focus-minutes').value)||25));
 $('#leaf-focus-status').textContent='';
}
$('#leaf-focus-reset').addEventListener('click',resetFocus);
$('#leaf-focus-start').addEventListener('click',()=>{
 const input=$('#leaf-focus-minutes');
 if(!active()||!input.reportValidity()||!input.value)return;
 resetFocus();
 focusEnd=Date.now()+Number(input.value)*60000;
 focusTick=setInterval(()=>{
   const remaining=Math.max(0,Math.ceil((focusEnd-Date.now())/1000));
   focusSeconds(remaining);
   if(!remaining){clearInterval(focusTick);$('#leaf-focus-status').textContent='Focus session complete.';}
 },250);
});
$('#leaf-search').addEventListener('input',()=>{if(active())renderSearch()});
$$('[data-period-date]').forEach(input=>input.addEventListener('change',()=>{
 if(active()&&dayKey(input.value)){setDay(input.value);renderPeriod(currentView);}
}));
$$('[data-topic]').forEach(control=>control.addEventListener('click',()=>{
 if(!active())return;
 const key=control.dataset.topic;
 const aliases={finances:['money','finances'],career:['career'],studies:['study','studies'],wellness:['wellness'],lifestyle:['lifestyle','travel']};
 let folder=data.folders.find(item=>item.id==='topic-'+key||aliases[key].includes(item.id));
 if(!folder){
   if(data.folders.length>=100){status('Folder limit reached.');return;}
   folder={id:'topic-'+key,name:pageNames[key],pattern:'fawn',notes:''};
   data.folders.push(folder);
   save();
 }
 activeFolder=folder.id;
 showView('folders');
}));


const financeNames={"money":"Money overview","income":"Income and payments","budget":"Budget","transactions":"Transactions","savings":"Savings","debt":"Debt","bills":"Bills and subscriptions"};
const stickerImages={cupcake:'study-decor/cupcake.png',pudding:'study-decor/pudding.png'};
const checklist=$('.leaf-checklist');
const checklistSpot=document.createComment('Daily checklist');
checklist.before(checklistSpot);
const desk=document.getElementById('bramble-library');
if(desk){
 $('#leaf-study-desk').append(desk);
 desk.hidden=false;
}
function placeChecklist(view){
 if(view==='leaf-home')$('#leaf-home-checklist').append(checklist);
 else checklistSpot.after(checklist);
}
function renderClock(){
 const now=new Date();
 const timeZone='America/Barbados';
 const hour=Number(new Intl.DateTimeFormat('en-GB',{hour:'numeric',hourCycle:'h23',timeZone}).format(now));
 $('#leaf-greeting').textContent=hour<5||hour>=21?'Good night':hour<12?'Good morning':hour<17?'Good afternoon':'Good evening';
 $('#leaf-clock').textContent=new Intl.DateTimeFormat('en-BB',{dateStyle:'full',timeStyle:'short',timeZone}).format(now);
}
function renderAgenda(){
 const agenda=$('#leaf-agenda');
 agenda.replaceChildren();
 const tasks=[...day(dateToday()).tasks].filter(task=>task.time).sort((a,b)=>a.time.localeCompare(b.time));
 for(const task of tasks)agenda.append(el('p','leaf-agenda-item',task.time+' · '+task.text));
 if(!tasks.length)empty(agenda,'No timed plans for today.');
}
function renderWater(){
 const today=dateToday();
 const count=data.water.days[today]||0;
 $('#leaf-water-count').textContent=count+' of '+data.water.goal+' glasses today';
 $('.leaf-glass span').style.height=Math.min(100,count/data.water.goal*100)+'%';
 $('#leaf-water-form input').value=data.water.goal;
 const history=$('#leaf-water-history');
 history.replaceChildren(el('h5','','Last seven days'));
 for(let i=0;i<7;i++){
  const date=offset(today,-i);
  history.append(el('p','',date+' · '+(data.water.days[date]||0)+' glasses'));
 }
}
function renderHome(){
 $('#leaf-greeting-name').textContent=$('#leaf-owner').textContent;
 renderClock();
 setDay(dateToday());
 const shelf=$('#leaf-home-folders');
 shelf.replaceChildren();
 for(const folder of data.folders){
  const tile=button('','leaf-folder',()=>{activeFolder=folder.id;showView('folders')});
  const art=el('span','leaf-folder-art');
  art.dataset.pattern=folder.pattern;
  art.setAttribute('aria-hidden','true');
  tile.append(art,el('span','',folder.name));
  shelf.append(tile);
 }
 renderWater();
}
const financeDialog=$('#leaf-finance-dialog');
const financeForm=$('#leaf-finance-form');
let financeType='transactions';
let scanVersion=0;
function clearHome(){
 scanVersion++;
 if(financeDialog.open)financeDialog.close();
 financeForm.reset();
 $('#leaf-receipt-status').textContent='';
 for(const selector of ['#leaf-greeting-name','#leaf-agenda','#leaf-home-folders','#leaf-water-count','#leaf-water-history'])$(selector).replaceChildren();
 $$('[data-finance-results]').forEach(node=>node.replaceChildren());
}
const money=cents=>new Intl.NumberFormat('en-BB',{style:'currency',currency:'BBD',currencyDisplay:'code'}).format(cents/100);
function renderFinance(view){
 const output=$('[data-panel="'+view+'"] [data-finance-results]');
 output.replaceChildren();
 if(view==='money'){
  const month=dateToday().slice(0,7);
  const monthly=data.finance.filter(item=>item.date.startsWith(month));
  const total=type=>monthly.filter(item=>item.type===type).reduce((sum,item)=>sum+item.cents,0);
  const summary=el('article','leaf-card');
  summary.append(el('h4','','This month'),el('p','','Income less expenses · '+money(total('income')-total('transactions'))));
  const spending=new Map();
  for(const entry of monthly.filter(item=>item.type==='transactions'))spending.set(entry.category,(spending.get(entry.category)||0)+entry.cents);
  for(const [label,cents] of [...spending].sort((a,b)=>b[1]-a[1])){
   const line=el('p','',label+' · '+money(cents)+' ');
   const bar=el('progress');bar.max=total('transactions');bar.value=cents;bar.setAttribute('aria-label',label+' share of monthly expenses');
   line.append(bar);summary.append(line);
  }
  output.append(summary);
  for(const [key,label] of Object.entries(financeNames)){
   if(key==='money')continue;
   const card=el('article','leaf-card');
   const head=el('div','leaf-titleline');
   head.append(el('h4','',label),button('See all','leaf-light',()=>showView(key),'See all '+label));
   card.append(head,el('p','',money(total(key))+' this month'));
   for(const entry of monthly.filter(item=>item.type===key).slice(-3).reverse()) card.append(el('p','',entry.place+' · '+money(entry.cents)));
   output.append(card);
  }
  return;
 }
 const records=data.finance.filter(item=>item.type===view).sort((a,b)=>b.date.localeCompare(a.date));
 if(!records.length)empty(output,'No entries yet.');
 for(const entry of records){
  const card=el('article','leaf-card');
  card.append(el('h4','',entry.place),el('p','',money(entry.cents)+' · '+entry.date),el('p','',entry.category+(entry.towards?' · '+entry.towards:'')),button('Delete entry','leaf-danger',()=>{
   if(!active()||!confirm('Delete this finance entry?'))return;
   data.finance=data.finance.filter(item=>item.id!==entry.id);save();renderFinance(view);
  }));
  output.append(card);
 }
}
function openFinance(type){
 scanVersion++;
 financeType=type;
 financeForm.reset();
 financeForm.elements.date.value=dateToday();
 $('#leaf-finance-title').textContent=type==='transactions'?'Add expense':financeNames[type];
 $('#leaf-receipt-label').hidden=type!=='transactions';
 $('#leaf-amount-label').firstChild.textContent=type==='transactions'?'Total paid (BBD) ':'Amount (BBD) ';
 $('#leaf-place-label').firstChild.textContent=type==='transactions'?'Where you spent money ':'Name or description ';
 $('#leaf-receipt-status').textContent='';
 financeDialog.showModal();
}
$$('[data-finance-entry]').forEach(control=>control.addEventListener('click',()=>{if(active())openFinance(control.dataset.financeEntry)}));
$('#leaf-finance-close').addEventListener('click',()=>financeDialog.close());
financeDialog.addEventListener('close',()=>{scanVersion++;financeForm.reset();});
financeForm.addEventListener('submit',event=>{
 event.preventDefault();
 if(!active()||data.finance.length>=3000)return;
 const fields=financeForm.elements;
 const place=fields.place.value.trim(),category=fields.category.value.trim();
 if(!place||!category||!dayKey(fields.date.value))return;
 data.finance.push({id:uid(),type:financeType,cents:Math.round(Number(fields.amount.value)*100),place,date:fields.date.value,towards:fields.towards.value.trim(),category});
 save();financeDialog.close();showView(financeType);
});
$('#leaf-receipt').addEventListener('change',async event=>{
 const file=event.target.files?.[0];
 const version=++scanVersion;
 const message=$('#leaf-receipt-status');
 if(!file||!active())return;
 if(!window.TextDetector){message.textContent='Receipt scanning is unavailable in this browser. You can enter the details below.';return;}
 if(file.size>15000000){message.textContent='Choose a receipt image smaller than 15 MB.';return;}
 let bitmap;
 try{
  message.textContent='Reading receipt…';
  bitmap=await createImageBitmap(file);
  const blocks=await new window.TextDetector().detect(bitmap);
  if(version!==scanVersion||!active()||!financeDialog.open)return;
  const lines=blocks.map(block=>block.rawValue).join('\n');
  const total=lines.match(/^\s*(?:grand\s+total|total\s+paid|total)\s*[:$ ]*([\d,]+\.\d{2})/im)?.[1];
  const date=lines.match(/\b\d{4}-\d{2}-\d{2}\b/)?.[0];
  if(total)financeForm.elements.amount.value=total.replaceAll(',','');
  if(date&&dayKey(date))financeForm.elements.date.value=date;
  const store=lines.split('\n').find(line=>/[a-z]{3}/i.test(line));
  if(store)financeForm.elements.place.value=store.slice(0,100);
  message.textContent='Review the suggested details and fill in the category before saving.';
 }catch{if(version===scanVersion)message.textContent='Could not read this receipt. You can enter the details below.';}
 finally{bitmap?.close();}
});
$$('[data-quick]').forEach(control=>control.addEventListener('click',()=>{
 if(!active())return;
 const action=Number(control.dataset.quick);
 if(action===4){openFinance('transactions');return;}
 const view=['daily','daily','daily','daily','transactions','studies','goals','journal'][action];
 if(view==='daily')setDay(dateToday());
 showView(view);
 const target=['#leaf-date','#leaf-task-form input[name=task]','#leaf-task-form input[name=time]','#leaf-daily-notes',null,'[data-bramble-panel=tasks]','#leaf-goal-form input','#leaf-journal-title'][action];
 if(target){const node=$(target);if(action===5)node?.click();node?.focus();}
}));
$$('[data-water]').forEach(control=>control.addEventListener('click',()=>{
 if(!active())return;
 const date=dateToday();
 data.water.days[date]=Math.max(0,Math.min(100,(data.water.days[date]||0)+Number(control.dataset.water)));
 save();renderWater();
}));
$('#leaf-water-form').addEventListener('submit',event=>{
 event.preventDefault();
 if(!active())return;
 data.water.goal=Number(event.currentTarget.elements.goal.value);
 save();renderWater();
});
$('#leaf-water-open').addEventListener('click',event=>{
 const history=$('#leaf-water-history');
 history.hidden=!history.hidden;
 event.currentTarget.textContent=history.hidden?'Open':'Close';
 event.currentTarget.setAttribute('aria-expanded',String(!history.hidden));
});
setInterval(()=>{if(location.hash==='#new-leaf'&&active()&&currentView==='leaf-home')renderClock();},10000);

syncResident();

}
