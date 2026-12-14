const moonbeamRecipes = [
  {
    id: 'chocolate-chip-cookies', title: 'Moonbeam Chocolate Chip Cookies',
    photo: 'chocolate-chip-cookies.webp', photoCredit: 'https://houseandhome.com/gallery/house-homes-favorite-bakers-share-their-festive-cookie-recipes/',
    category: 'Cookies', prep: '15 min', cook: '10–12 min', difficulty: 2, yield: '18 cookies',
    ingredients: '115 g unsalted butter, softened\n100 g light brown sugar\n50 g granulated sugar\n1 large egg\n1 tsp vanilla extract\n180 g all-purpose flour\n½ tsp baking soda\n½ tsp fine salt\n130 g semisweet chocolate chips',
    directions: 'Heat the oven to 175°C (350°F). Line two baking trays with parchment.\nBeat the butter and sugars until fluffy. Beat in the egg and vanilla.\nWhisk the flour, baking soda and salt separately, then stir into the butter mixture just until combined. Fold in the chips.\nScoop 18 balls onto the trays, leaving about 5 cm between them. Bake for 10–12 minutes, until the edges are golden and the centers are still soft.\nCool on the tray for 5 minutes before moving to a rack.',
    note: 'Press a few extra chocolate chips into the warm tops for bakery-window cookies.'
  },
  {
    id: 'vanilla-cake', title: 'Vanilla Cloud Cake',
    photo: 'vanilla-cake.webp', photoCredit: 'https://delivery.publix.com/store/publix/recipes/319724-classic-vanilla-cake',
    category: 'Cakes', prep: '20 min', cook: '30–35 min', difficulty: 3, yield: '8 slices',
    ingredients: '170 g all-purpose flour\n1½ tsp baking powder\n¼ tsp fine salt\n115 g unsalted butter, softened\n150 g granulated sugar\n2 large eggs\n2 tsp vanilla extract\n120 ml whole milk\n150 ml cold whipping cream\n1 tbsp powdered sugar',
    directions: 'Heat the oven to 175°C (350°F). Grease and line a 20 cm round pan.\nWhisk flour, baking powder and salt. Beat the butter and granulated sugar until pale. Beat in the eggs one at a time, then add vanilla.\nMix in the flour in three additions, alternating with the milk. Spread the batter in the pan.\nBake 30–35 minutes, until a toothpick comes out clean. Cool completely.\nWhip the cold cream and powdered sugar to soft peaks, then spread over the cake just before serving.',
    note: 'Add sliced strawberries on top. Refrigerate any frosted leftovers.'
  },
  {
    id: 'cupcakes', title: 'Strawberry Ribbon Cupcakes',
    photo: 'cupcakes.webp', photoCredit: 'https://cupofyum.com/recipes/strawberry-cupcakes-with-cake-mix',
    category: 'Cupcakes', prep: '25 min', cook: '17–20 min', difficulty: 3, yield: '12 cupcakes',
    ingredients: '160 g all-purpose flour\n1½ tsp baking powder\n¼ tsp fine salt\n115 g unsalted butter, softened\n140 g granulated sugar\n2 large eggs\n1 tsp vanilla extract\n100 ml whole milk\n100 g softened unsalted butter for frosting\n200 g powdered sugar\n15 g freeze-dried strawberries, crushed\n1–2 tbsp milk for frosting',
    directions: 'Heat the oven to 175°C (350°F) and line a 12-cup muffin tin.\nWhisk flour, baking powder and salt. Beat 115 g butter with the granulated sugar until fluffy. Beat in eggs and vanilla.\nAlternate adding the flour mixture and 100 ml milk. Divide the batter among the liners. Bake 17–20 minutes, until the tops spring back. Cool completely.\nBeat the remaining butter with powdered sugar and strawberry powder. Add milk a little at a time until pipeable. Swirl onto the cupcakes.',
    note: 'Crush the freeze-dried berries finely for naturally pink frosting.'
  },
  {
    id: 'brownies', title: 'Midnight Fudge Brownies',
    photo: 'brownies.webp', photoCredit: 'https://www.thesweetspotbykam.com/',
    category: 'Brownies', prep: '15 min', cook: '24–29 min', difficulty: 2, yield: '16 squares',
    ingredients: '115 g unsalted butter\n100 g dark chocolate, chopped\n180 g granulated sugar\n2 large eggs\n1 tsp vanilla extract\n65 g all-purpose flour\n20 g unsweetened cocoa powder\n¼ tsp fine salt',
    directions: 'Heat the oven to 175°C (350°F). Line a 20 cm square pan with parchment.\nGently melt the butter and chocolate together. Cool slightly. Whisk in sugar, then eggs and vanilla.\nFold in the flour, cocoa and salt just until no dry streaks remain. Spread in the pan.\nBake 24–29 minutes, until the edges are set and a toothpick comes out with moist crumbs. Cool completely before slicing.',
    note: 'Chill briefly before slicing for neat little squares.'
  },
  {
    id: 'fruit-bowl', title: 'Fairy Orchard Fruit Bowl',
    photo: 'fruit-bowl.webp', photoCredit: 'https://www.prevention.com/weight-loss/a45883242/best-fruits-for-weight-loss/',
    category: 'No-bake treats', prep: '15 min', cook: 'None', difficulty: 1, yield: '4 bowls',
    ingredients: '1 cup strawberries, quartered\n1 cup pineapple chunks\n1 cup mango cubes\n½ cup blueberries\n1 kiwi, sliced\n1 tbsp lime juice\n1 tbsp orange juice\nA few mint leaves',
    directions: 'Rinse the berries and mint. Cut the fruit into bite-sized pieces.\nToss the fruit very gently with the lime and orange juices.\nDivide into bowls and finish with torn mint.',
    note: 'Use a small star cutter on the pineapple if you want a little moonlit orchard.'
  },
  {
    id: 'lemonade', title: 'Pink Moon Strawberry Lemonade',
    photo: 'lemonade.webp', photoCredit: 'https://www.crazyvegankitchen.com/pink-lemonade/',
    category: 'Drinks', prep: '15 min', cook: 'None', difficulty: 1, yield: '4 glasses',
    ingredients: '150 g strawberries, hulled\n120 ml fresh lemon juice\n50 g superfine sugar, plus more to taste\n750 ml cold water\nIce and lemon slices',
    directions: 'Mash the strawberries with the sugar and let stand for 5 minutes.\nStir in the lemon juice and strain into a pitcher if you prefer a smooth lemonade.\nAdd the cold water and taste. Serve over ice with lemon slices.',
    note: 'Frozen strawberry halves make pretty ice cubes.'
  },
  {
    id: 'jam-thumbprints', title: 'Little Lantern Jam Cookies',
    photo: 'jam-thumbprints.webp', photoCredit: 'https://www.lesrecettesdecaty.com/fr/recettes/desserts/biscuits-a-la-confiture-de-framboises/',
    category: 'Cookies', prep: '20 min + 20 min chill', cook: '13–16 min', difficulty: 2, yield: '16 cookies',
    ingredients: '115 g unsalted butter, softened\n55 g powdered sugar\n1 tsp vanilla extract\n145 g all-purpose flour\n¼ tsp fine salt\n60 g raspberry jam',
    directions: 'Beat the butter, powdered sugar and vanilla until smooth. Mix in the flour and salt to form a soft dough.\nRoll into 16 balls and place on a parchment-lined tray. Press a shallow well into each and chill for 20 minutes. Heat the oven to 175°C (350°F).\nAdd a small dab of jam to each well. Bake 13–16 minutes, until lightly golden at the base. Let cool before eating.',
    note: 'Apricot jam makes a golden version for the same cookie tin.'
  },
  {
    id: 'lemon-shortbread', title: 'Lemon Moon Shortbread',
    photo: 'lemon-shortbread.webp', photoCredit: 'https://www.piesandtacos.com/lemon-shortbread-cookies/',
    category: 'Cookies', prep: '15 min + 20 min chill', cook: '14–18 min', difficulty: 2, yield: '18 cookies',
    ingredients: '115 g unsalted butter, softened\n55 g powdered sugar\nZest of 1 lemon\n150 g all-purpose flour\n¼ tsp fine salt',
    directions: 'Beat the butter, sugar and lemon zest until creamy. Mix in the flour and salt.\nRoll the dough between parchment sheets to about 6 mm thick. Chill for 20 minutes. Heat the oven to 165°C (325°F).\nCut out crescents and bake on a parchment-lined tray for 14–18 minutes, until the edges are just golden. Cool on the tray.',
    note: 'Dust with powdered sugar after cooling for a little moon dust.'
  }
];
