// Edit this file through GitHub to choose which entries appear on the public site.
const publishedFawn = {
  notes: [],
  recipes: moonbeamRecipes,
  moods: Object.entries(fawnMoodLog).map(([date, {mood, note}]) => ({
    id: date, date, title: mood, note
  })),
  study: [],
  bookshelf: [{
    id: 'the-day-of-the-door',
    title: 'The Day of the Door',
    author: 'Laurel Hightower',
    rating: 3.76,
    summary: 'A slow-burn haunted-house story in which the surviving Lasco siblings return to confront what happened to their brother. The family’s conflicting memories and old guilt give the haunting its weight. A good pick if you like paranormal horror that spends as much time on grief and family secrets as on scares.',
    ratingSource: 'https://www.goodreads.com/book/show/194028842.The_Day_of_the_Door'
  }],
  garments: []
};

// Local editing is available while previewing a checkout on this computer.
const ownerPreview = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);


