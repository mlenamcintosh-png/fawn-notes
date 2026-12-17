(() => {
  const titles = [
    ['the-lamb','The Lamb','Lucy Rose'],
    ['the-only-good-indians','The Only Good Indians','Stephen Graham Jones'],
    ['the-reddening','The Reddening','Adam L. G. Nevill'],
    ['the-boatmans-daughter','The Boatman’s Daughter','Andy Davidson'],
    ['what-moves-the-dead','What Moves the Dead','T. Kingfisher'],
    ['dirty-heads','Dirty Heads','Aaron Dries'],
    ['alice-in-deadland','Alice in Deadland Trilogy','Mainak Dhar'],
    ['penpal','Penpal','Dathan Auerbach'],
    ['sour-candy','Sour Candy','Kealan Patrick Burke'],
    ['the-cabin-is-always-hungry','The Cabin Is Always Hungry','Hoppy Cobalt']
  ];
  for (const [id,title,author] of titles) {
    if (publishedFawn.bookshelf.some(item => item.id === id)) continue;
    publishedFawn.bookshelf.push({id,title,author,cover:'study-decor/book-covers/'+id+'.webp'});
  }
})();
