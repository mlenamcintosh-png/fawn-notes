# Updating Fawn Notes

The GitHub Pages site is read-only. GitHub repository write access controls what can be published. To publish an entry, edit `published.js` on GitHub and commit to `main`. Everything in that file is public.

Example entries for the corresponding arrays:

```js
notes: [{id:'first-note', category:'Everyday', title:'A little note', body:'Write here.'}],
recipes: [{id:'first-recipe', title:'Strawberry toast', ingredients:'Toast and strawberries', directions:'Top the toast with strawberries.'}],
moods: [{id:'first-mood', title:'Calm', date:'2026-12-01', note:'A quiet morning.'}],
study: [{id:'first-task', title:'Review cells', subject:'Biology', note:'Revise organelles.', finished:false}],
bookshelf: [{id:'first-book', title:'Book title', author:'Author', rating:5, summary:'Write your summary here.'}],
garments: [{id:'first-outfit', name:'Pink dress', src:'images/pink-dress.png', x:50, y:39, size:48, angle:0}]
```

Give every new entry a unique ID. For a clothing photo, first add the file to the repo and use its relative path as the source. Position and size values are percentages of the mannequin stage. Angles are in degrees.

To try the editing controls locally, download and extract the repository, then run `python -m http.server 8000 --bind 127.0.0.1` from that folder and open `http://127.0.0.1:8000/`. Local changes stay in that browser and can be copied into `published.js` when ready. Entries saved in older versions stay in their original browser storage and are never imported into the public content automatically.
