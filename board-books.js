(() => {
  const goodreads = 'https://www.goodreads.com/book/show/';
  const titles = [
    ['the-lamb','The Lamb','Lucy Rose',3.72,'216867498-the-lamb',
      'A winter-dark folk horror with the intimacy of a mother-daughter story. Its fairy-tale voice makes the domestic scenes feel tender and deeply wrong at the same time. Best for readers who like lyrical prose and can stomach body horror.'],
    ['the-only-good-indians','The Only Good Indians','Stephen Graham Jones',3.68,'46403990-the-only-good-indians',
      'Everyday friendships carry as much weight as the supernatural dread. The shifting perspectives and conversational prose reward patient reading, and the bursts of violence hit hard after the slower buildup.'],
    ['the-reddening','The Reddening','Adam L. G. Nevill',3.53,'45718831-the-reddening',
      'The coastline and caves give this folk horror a thick sense of place. The early investigation is deliberately paced, so this is a good pick when you want ancient, unsettling atmosphere and a gradual rise into brutality.'],
    ['the-boatmans-daughter','The Boatman’s Daughter','Andy Davidson',3.47,'45892207.The_Boatman_s_Daughter',
      'A Southern Gothic story in which the bayou feels as alive as the people passing through it. The prose is lush and the pace takes its time. Pick it for river folklore, family loyalties, and an oppressive setting.'],
    ['what-moves-the-dead','What Moves the Dead','T. Kingfisher',3.82,'58975864-what-moves-the-dead',
      'A short, eerie return to the House of Usher with an observant narrator and wonderfully unpleasant fungal imagery. The dry humor gives you a breath between unnerving scenes without breaking the Gothic mood.'],
    ['dirty-heads','Dirty Heads','Aaron Dries',3.55,'59482636-dirty-heads',
      'Mixtapes and video-store nostalgia make this queer coming-of-age horror feel lived in. The novella is compact, disorienting, and more interested in fear and identity than in explaining every corner of its cosmic nightmare.'],
    ['alice-in-deadland','Alice in Deadland Trilogy','Mainak Dhar',3.74,'17870589',
      'This omnibus turns familiar Wonderland imagery into a fast-moving undead adventure. The appeal is the inventive setup and survival action. Expect a pulpier, more direct read than the slow-burn horror elsewhere on the shelf.'],
    ['penpal','Penpal','Dathan Auerbach',3.85,'17369352-penpal',
      'A grim childhood mystery told in fragments. The unease comes from recognizing how an innocent memory can look different in hindsight. It still has the episodic rhythm of its online origins, which suits reading a chapter at a time.'],
    ['sour-candy','Sour Candy','Kealan Patrick Burke',3.58,'27841051-sour-candy',
      'A tight little nightmare that makes an ordinary family routine feel claustrophobic. It gets to the unease quickly and keeps its focus on the helplessness of the situation. A strong one-sitting pick for readers who like weird domestic horror.'],
    ['the-cabin-is-always-hungry','The Cabin Is Always Hungry','HoppyCobalt',4.73,'https://ficgems.com/works/the-cabin-is-always-hungry-a-dungeon-core-horror-slasher-68959/',
      'A gleefully grisly web serial that gives the haunted cabin the reins. It plays with slasher conventions and spends time on game-like progression, so it will suit horror fans who enjoy a detailed power system and a long episodic read.']
  ];
  for (const [id,title,author,rating,source,summary] of titles) {
    if (publishedFawn.bookshelf.some(item => item.id === id)) continue;
    const royalRoad = source.startsWith('https:');
    publishedFawn.bookshelf.push({
      id,title,author,rating,summary,cover:'study-decor/book-covers/'+id+'.webp',
      ratingSource:royalRoad ? source : goodreads+source,
      ratingLabel:royalRoad ? 'Royal Road reader rating, via FicGems' : 'Goodreads community rating'
    });
  }
})();
