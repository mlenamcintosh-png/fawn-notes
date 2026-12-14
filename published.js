// Edit this file through GitHub to choose which entries appear on the public site.
const publishedFawn = {
  notes: [],
  recipes: moonbeamRecipes,
  moods: Object.entries(fawnMoodLog).map(([date, {mood, note}]) => ({
    id: date, date, title: mood, note
  })),
  study: [],
  bookshelf: [],
  garments: []
};

// Local editing is available while previewing a checkout on this computer.
const ownerPreview = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);

