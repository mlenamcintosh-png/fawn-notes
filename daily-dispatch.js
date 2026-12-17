(() => {
  const get = name => document.getElementById('dispatch-' + name);
  const dateKey = new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Barbados',year:'numeric',month:'2-digit',day:'2-digit'});
  const dateLabel = new Intl.DateTimeFormat('en-BB',{dateStyle:'full',timeZone:'UTC'});
  const images = [
    ['Fawn’s “one biscuit” rule under review','Fawn told Moonbeam Bakery she only wanted one biscuit. The Fairy Photo Desk spotted her taking the scenic route home with a second paper bag. Fawn says it was for a friend. No friend has come forward.'],
    ['The picnic’s fastest guest','Fawn said she was “just popping by” the picnic. A fairy snapped this at the exact moment she heard someone announce second helpings. Witnesses say she made it back before the cake knife hit the plate.'],
    ['Fawn’s secret reading nook exposed','Fawn told Mr. Alder she’d find somewhere quiet to read. Our photographer spotted her in the hedge, where the real attraction appears to be an excellent view of the bakery’s back door.'],
    ['A creekside alibi','Fawn said she went down to the creek to clear her head. A fairy counted three trips past the stepping stone and one very suspicious scent of cinnamon. The bakery declined to comment on its missing corner bun.']
  ];
  const jobs = [
    ['Tray assistant','Moonbeam Bakery','Help sort the morning bakes.','recipes'],
    ['Shelf helper','Bramble Library','Help Mr. Alder sort books for the reading nook.','bramble-library'],
    ['Ward assistant','Juniper’s Clinic','Get the recovery room ready for the next patient.','animal-rescue'],
    ['Letter sorter','Petal Post','Sort woodland letters by destination.','petal-post'],
    ['Window dresser','Thimble & Bow','Help choose colours for the next window display.','thimble-and-bow'],
    ['Produce helper','Clover Corner','Restock the little fruit and vegetable baskets.','clover-corner']
  ];
  const plans = [
    'The town desk is sketching out a seed exchange beside the library. The idea is to bring one envelope of seeds and leave with something different to grow.',
    'The Woods is considering a lantern trail between Petal Post and the reading room. The proposed route would loop past the benches so walkers have somewhere to stop.',
    'Moonbeam and Bramble are discussing a recipe swap. Readers could bring a handwritten recipe with a note about who taught them to make it.',
    'Juniper’s team is planning a quieter waiting area. The proposed corner would have a low bench and a screen between it and the main clinic door.'
  ];
  const nature = [
    {title:'Sweet violet', scientific:'Viola odorata', image:'decor/dispatch-violet.webp', alt:'Purple sweet violet flowers',
      detail:'Look under the purple flowers for a rosette of heart-shaped leaves. A rosette is a cluster of leaves radiating from a short central stem. Sweet violet also sends out long horizontal stems called stolons. A new plant can take root along a runner, which is how a small patch can spread across the ground. Its fragrant flowers were once sold in little bunches called nosegays.',
      source:'https://plants.ces.ncsu.edu/plants/viola-odorata/', photo:'https://www.rpseeds.co.uk/cdn/shop/products/viola_odoratabigger.jpg?v=1667066515'},
    {title:'Rosy maple moth', scientific:'Dryocampa rubicunda', image:'decor/dispatch-moth.webp', alt:'Pink and yellow rosy maple moth',
      detail:'The pink-and-yellow adult does not eat. Feeding happens earlier, when the caterpillars chew maple or oak leaves. Young caterpillars often feed together on a leaf, then become more solitary as they grow. The green caterpillar can blend with foliage, whereas the adult is conspicuously pink and yellow. Adults use their antennae to detect airborne chemical signals when looking for a mate.',
      source:'https://biokids.umich.edu/critters/Dryocampa_rubicunda/', photo:'https://www.anna-reikher.com/cdn/shop/files/real-rosy-maple-moth-reference.jpg?v=1759331336'}
  ];
  const sudokuClues = '530070000600195000098000060800060003400803001700020006060000280000419005000080079';
  const sudokuSolution = '534678912672195348198342567859761423426853791713924856961537284287419635345286179';
  let edition = '';
  function node(tag,text) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    return el;
  }
  function link(label, href) {
    const el = node('a',label);
    el.href = href;
    return el;
  }
  function picture(container, src, alt, caption, copy) {
    const fig = node('figure'), img = node('img');
    img.src = src;
    img.alt = alt;
    img.loading = 'lazy';
    fig.append(img,node('figcaption',caption));
    container.replaceChildren(fig,node('p',copy));
  }
  function grid(name, rows, fixed, isAnswer = false, starts = new Map()) {
    const sudoku = name === 'sudoku';
    const container = get(name + (isAnswer ? '-answer' : ''));
    const table = node('div');
    table.className = 'dispatch-grid ' + (sudoku ? 'dispatch-nine' : 'dispatch-cross');
    table.style.setProperty('--tiles',rows[0].length);
    const inputs = [];
    rows.forEach((row,y) => [...row].forEach((letter,x) => {
      const cell = node('div');
      cell.className = 'dispatch-cell';
      if (letter === '.') {
        cell.classList.add('blank');
        cell.setAttribute('aria-hidden','true');
      } else {
        if (starts.has(y + ':' + x)) cell.append(node('small',starts.get(y + ':' + x)));
        if (isAnswer || fixed?.[y][x] === '1') cell.append(node('span',letter));
        else {
          const input = node('input');
          input.maxLength = 1;
          input.autocomplete = 'off';
          input.inputMode = sudoku ? 'numeric' : 'text';
          input.setAttribute('aria-label','Row ' + (y+1) + ', column ' + (x+1));
          const key = 'dewdrop-' + edition + '-' + name + '-' + y + '-' + x;
          try { input.value = localStorage.getItem(key) || ''; } catch {}
          input.addEventListener('input', () => {
            input.value = input.value.toUpperCase().replace(sudoku ? /[^1-9]/g : /[^A-Z]/g,'');
            try { localStorage.setItem(key,input.value); } catch {}
          });
          inputs.push({input,letter});
          cell.append(input);
        }
      }
      table.append(cell);
    }));
    container.replaceChildren(table);
    if (!isAnswer) {
      get(name+'-status').textContent = '';
      document.querySelector('[data-check-puzzle="'+name+'"]').onclick = () => {
        const incomplete = inputs.some(({input}) => !input.value);
        const correct = inputs.every(({input,letter}) => input.value === letter);
        get(name+'-status').textContent = incomplete ? 'Fill every open square first.'
          : correct ? 'Correct! The Fairy Desk stamps your puzzle complete.' : 'A few squares need another look.';
      };
    }
  }
  function paint() {
    const next = dateKey.format();
    if (next === edition) return;
    edition = next;
    const date = new Date(edition+'T12:00:00Z'), day = Math.floor(date.getTime()/86400000);
    const stamp = get('date'); stamp.dateTime = edition; stamp.textContent = dateLabel.format(date);
    const featured = [jobs[day % jobs.length],jobs[(day+2)%jobs.length],jobs[(day+4)%jobs.length]];
    get('jobs').replaceChildren(...featured.map(([role, place, brief, href]) => {
      const line = node('li');
      line.append(link(role+' · '+place,'#'+href),document.createTextNode(' — '+brief));
      return line;
    }));
    get('plans').textContent = plans[day%plans.length];
    const photoIndex = day%images.length, [caption,story] = images[photoIndex];
    picture(get('fawn-photo'),'news-assets/fawn-'+(photoIndex+1)+'.webp',caption,caption+' · Fairy Photo Desk',story);
    const fact = nature[day%nature.length], factBox = get('nature');
    picture(factBox,fact.image,fact.alt,fact.title+' · '+fact.scientific,fact.detail);
    factBox.append(link('Read about '+fact.title,fact.source),document.createTextNode(' · '),link('Image credit',fact.photo));
    const today = date.getUTCMonth()*100 + date.getUTCDate();
    const events = Object.entries(holidays).flatMap(([m, entries]) => entries.map(([d,name]) => ({m:Number(m),d,name})));
    const event = events.find(({m,d}) => m*100+d >= today) || events[0];
    const year = date.getUTCFullYear() + Number(event.m*100+event.d<today);
    const eventDate = new Date(Date.UTC(year,event.m,event.d,12));
    const offers = ['a cocoa topping at Moonbeam Bakery','a ribbon bookmark at Bramble Library','a decorative stamp at Petal Post','a gift ribbon at Thimble & Bow'];
    get('coupon').textContent = event.name + ' · ' + dateLabel.format(eventDate) + '. This issue’s coupon is for ' + offers[(event.m+event.d)%offers.length] + ' on the festival day.';
    window.dewdropHeadline = 'Today’s job board includes '+featured[0][0].toLowerCase()+' at '+featured[0][1]+'. '+plans[day%plans.length];

    const solved = [], givens = [];
    const digits = [1,2,3,4,5,6,7,8,9];
    let seed = day;
    for (let i = digits.length-1; i > 0; i--) {
      seed = (Math.imul(1664525,seed)+1013904223) >>> 0;
      const j = seed%(i+1);
      [digits[i],digits[j]] = [digits[j],digits[i]];
    }
    for (let y = 0; y < 9; y++) {
      let solution = '', mask = '';
      for (let x = 0; x < 9; x++) {
        const index = day%2 ? x*9+y : y*9+x;
        solution += digits[Number(sudokuSolution[index])-1];
        mask += sudokuClues[index] === '0' ? '0' : '1';
      }
      solved.push(solution); givens.push(mask);
    }
    grid('sudoku',solved,givens);
    grid('sudoku',solved,null,true);

    const crossword = window.woodlandCrosswords[day%window.woodlandCrosswords.length];
    const starts = new Map(), clues = node('div');
    for (const [direction,title] of [['A','Across'],['D','Down']]) {
      const list = node('ol');
      for (const [number,d,y,x,clue] of crossword.clues) {
        starts.set(y+':'+x,String(number));
        if (direction !== d) continue;
        const row = node('li',clue);
        row.value = number;
        list.append(row);
      }
      clues.append(node('h4',title),list);
    }
    get('crossword-clues').replaceChildren(clues);
    grid('crossword',crossword.rows,null,false,starts);
    grid('crossword',crossword.rows,null,true,starts);
  }
  document.addEventListener('DOMContentLoaded', () => { paint(); setInterval(paint,60000); });
})();
