(() => {
  const id = name => document.getElementById(name);
  const form = id('bramble-flash-form');
  const flash = id('bramble-flash-card');
  const controls = id('bramble-flash-controls');
  const key = 'fawn-bramble-flashcards';
  let cards = [];
  let index = 0;
  let flipped = false;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) cards = saved.filter(card => typeof card?.front === 'string' && typeof card.back === 'string');
  } catch {}
  function paint(saved = true) {
    flash.hidden = controls.hidden = !cards.length;
    const count = cards.length ? (index + 1) + ' of ' + cards.length : 'No flashcards yet.';
    id('bramble-flash-count').textContent = count + (saved ? '' : ' Changes could not be saved in this browser.');
    id('bramble-flash-prev').disabled = id('bramble-flash-next').disabled = cards.length < 2;
    flash.textContent = flipped ? cards[index]?.back ?? '' : cards[index]?.front ?? '';
    flash.setAttribute('aria-label', (flipped ? 'Answer. ' : 'Question. ') + flash.textContent + ' Activate to flip.');
  }
  function save() {
    try { localStorage.setItem(key,JSON.stringify(cards)); paint(); }
    catch { paint(false); }
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    const front = form.elements.front.value.trim();
    const back = form.elements.back.value.trim();
    if (!front || !back) return;
    cards.push({front,back});
    index = cards.length - 1;
    flipped = false;
    form.reset();
    save();
    flash.focus();
  });
  flash.addEventListener('click', () => { flipped = !flipped; paint(); });
  for (const [direction, step] of [['prev',-1],['next',1]]) {
    id('bramble-flash-' + direction).addEventListener('click', () => {
      index = (index + step + cards.length) % cards.length;
      flipped = false;
      paint();
    });
  }
  id('bramble-flash-delete').addEventListener('click', () => {
    cards.splice(index,1);
    index = Math.max(0,Math.min(index,cards.length-1));
    flipped = false;
    save();
    (cards.length ? flash : form.elements.front).focus();
  });
  paint();

  const select = id('fawn-language');
  const texts = [
    ['.masthead nav a[href="#home"]','Home','Inicio','Accueil'],
    ['.masthead nav a[href="#recipes"]','Recipe book','Recetario','Livre de recettes'],
    ['.masthead nav a[href="#profile"]','Profile','Perfil','Profil'],
    ['.masthead nav a[href="#moods"], #mood-title, #home-fawn-mood a','Mood tracker','Registro de ánimo','Suivi de l’humeur'],
    ['#settings-button, #settings-title','Settings','Ajustes','Paramètres'],
    ['#space-nav, #my-space-title','My Space','Mi espacio','Mon espace'],
    ['.masthead nav a[href="#woodland-directory"]','Directory','Directorio','Annuaire'],
    ['#fawn-language-label','Language','Idioma','Langue'],
    ['#fawn-language-hint','Changes navigation and selected interface labels.','Cambia la navegación y algunas etiquetas de la interfaz.','Modifie la navigation et certains libellés de l’interface.'],
    ['#fawn-appearance-label','Appearance','Apariencia','Apparence'],
    ['#fawn-appearance option[value="light"]','Light','Claro','Clair'],
    ['#fawn-appearance option[value="dark"]','Dark','Oscuro','Sombre'],
    ['#settings-dialog .primary','Done','Listo','Terminé'],
    ['#space-signout','Sign out','Cerrar sesión','Se déconnecter'],
    ['#bramble-library-title','Study dashboard','Panel de estudio','Tableau d’étude'],
    ['[data-bramble-panel="tasks"]','Tasks','Tareas','Tâches'],
    ['[data-bramble-panel="notes"]','Notes','Notas','Notes'],
    ['[data-bramble-panel="study"]','Study','Estudiar','Étudier'],
    ['[data-bramble-panel="courses"]','Courses','Cursos','Cours'],
    ['[data-bramble-panel="calendar"]','Calendar','Calendario','Calendrier'],
    ['[data-bramble-panel="flashcards"]','Flashcards','Tarjetas de estudio','Fiches de révision'],
    ['[data-bramble-panel="help"]','Help','Ayuda','Aide'],
    ['.bramble-sidebar a[href="#bookshelf"]','Bookshelf','Estantería','Bibliothèque'],
    ['#books-title','The Reading Hour','La hora de lectura','L’heure de lecture'],
    ['#bramble-gpa-title','GPA Overview','Promedio académico','Moyenne scolaire'],
    ['#bramble-timer-title','Study timer','Temporizador de estudio','Minuteur d’étude'],
    ['#bramble-ambient-title','Ambient sound','Sonido ambiente','Ambiance sonore'],
    ['#bramble-todo-title','Assignments','Tareas','Devoirs'],
    ['.resident-mood-panel > summary','My mood tracker','Mi registro de ánimo','Mon suivi de l’humeur']
  ];
  const languages = ['en','es','fr'];
  function applyLanguage(language) {
    const position = Math.max(0,languages.indexOf(language));
    document.documentElement.lang = languages[position];
    select.value = languages[position];
    for (const [selector,...words] of texts) {
      for (const node of document.querySelectorAll(selector)) node.textContent = words[position];
    }
  }
  try { applyLanguage(localStorage.getItem('fawn-language')); }
  catch { applyLanguage('en'); }
  select.addEventListener('change', () => {
    applyLanguage(select.value);
    try { localStorage.setItem('fawn-language',select.value); } catch {}
  });
})();
