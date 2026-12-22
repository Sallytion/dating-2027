// Interest knowledge graph for Dating 2027.
// Every answer a person gives maps to a few weighted tags. Tags have parents,
// so liking "Superman" also says something about "superheroes", "action" and
// "comics". The more specific the answer, the more the graph can infer.

export const TAGS = {
  // ---- screen ----
  screen: { label: 'Movies & shows', parents: [] },
  superheroes: { label: 'Superheroes', parents: ['action', 'comics'] },
  action: { label: 'Action', parents: ['screen'] },
  comics: { label: 'Comics & graphic novels', parents: ['books'] },
  scifi: { label: 'Sci-fi', parents: ['screen', 'curiosity'] },
  space: { label: 'Space', parents: ['scifi', 'curiosity'] },
  fantasy: { label: 'Fantasy worlds', parents: ['screen', 'books'] },
  romcom: { label: 'Rom-coms', parents: ['romance', 'comedy'] },
  romance: { label: 'Romance', parents: ['screen'] },
  comedy: { label: 'Comedy', parents: ['screen', 'humour'] },
  thriller: { label: 'Thrillers & mystery', parents: ['screen', 'puzzles'] },
  horror: { label: 'Horror', parents: ['screen', 'thrill_seeker'] },
  anime: { label: 'Anime', parents: ['screen', 'japan', 'fantasy'] },
  bollywood: { label: 'Bollywood', parents: ['screen', 'music_filmi'] },
  drama: { label: 'Drama', parents: ['screen', 'deep_talks'] },
  documentary: { label: 'Documentaries', parents: ['screen', 'curiosity'] },
  animation: { label: 'Animation', parents: ['screen', 'wholesome'] },
  crime: { label: 'Crime stories', parents: ['thriller'] },
  heist: { label: 'Heists', parents: ['crime', 'action'] },

  // ---- food ----
  food: { label: 'Food', parents: [] },
  cooking: { label: 'Cooking at home', parents: ['food', 'homebody'] },
  baking: { label: 'Baking', parents: ['cooking', 'sweet_tooth'] },
  sweet_tooth: { label: 'Sweet tooth', parents: ['food'] },
  spicy: { label: 'Spicy food', parents: ['food', 'thrill_seeker'] },
  north_indian: { label: 'North Indian food', parents: ['indian_food'] },
  south_indian: { label: 'South Indian food', parents: ['indian_food'] },
  indian_food: { label: 'Indian food', parents: ['food'] },
  street_food: { label: 'Street food', parents: ['food', 'explorer'] },
  italian: { label: 'Italian food', parents: ['food'] },
  east_asian_food: { label: 'East Asian food', parents: ['food', 'japan'] },
  healthy_food: { label: 'Healthy eating', parents: ['food', 'fitness'] },
  cafe: { label: 'Cafés & coffee', parents: ['food', 'slow_days'] },

  // ---- music ----
  music: { label: 'Music', parents: [] },
  music_filmi: { label: 'Filmi & Bollywood music', parents: ['music'] },
  indie: { label: 'Indie', parents: ['music', 'artsy'] },
  hiphop: { label: 'Hip-hop & rap', parents: ['music'] },
  pop: { label: 'Pop', parents: ['music'] },
  rock: { label: 'Rock & metal', parents: ['music', 'thrill_seeker'] },
  classical: { label: 'Classical', parents: ['music', 'slow_days'] },
  edm: { label: 'EDM & festivals', parents: ['music', 'party'] },
  kpop: { label: 'K-pop', parents: ['pop', 'fandom'] },
  live_music: { label: 'Live gigs', parents: ['music', 'party'] },

  // ---- sport & outdoors ----
  sports: { label: 'Sports', parents: [] },
  cricket: { label: 'Cricket', parents: ['sports', 'fandom'] },
  football: { label: 'Football', parents: ['sports', 'fandom'] },
  fitness: { label: 'Fitness', parents: ['sports'] },
  outdoors: { label: 'Outdoors', parents: ['explorer'] },
  hiking: { label: 'Hiking & treks', parents: ['outdoors', 'fitness'] },
  beach: { label: 'Beaches', parents: ['outdoors', 'slow_days'] },
  mountains: { label: 'Mountains', parents: ['outdoors'] },
  roadtrips: { label: 'Road trips', parents: ['explorer'] },

  // ---- play & make ----
  gaming: { label: 'Gaming', parents: [] },
  competitive_gaming: { label: 'Competitive games', parents: ['gaming', 'competitive'] },
  story_games: { label: 'Story games', parents: ['gaming', 'fantasy'] },
  cozy_games: { label: 'Cozy games', parents: ['gaming', 'wholesome', 'homebody'] },
  board_games: { label: 'Board games', parents: ['gaming', 'puzzles'] },
  books: { label: 'Books', parents: ['curiosity'] },
  artsy: { label: 'Art & making things', parents: [] },
  photography: { label: 'Photography', parents: ['artsy', 'explorer'] },
  tech: { label: 'Tech & building things', parents: ['curiosity'] },

  // ---- personality-ish (only from what they choose) ----
  curiosity: { label: 'Curious mind', parents: [] },
  explorer: { label: 'Explorer', parents: [] },
  homebody: { label: 'Cosy homebody', parents: [] },
  party: { label: 'Party energy', parents: [] },
  slow_days: { label: 'Slow, easy days', parents: [] },
  thrill_seeker: { label: 'Thrill seeker', parents: [] },
  humour: { label: 'Big on humour', parents: [] },
  deep_talks: { label: 'Deep talks', parents: [] },
  wholesome: { label: 'Wholesome', parents: [] },
  puzzles: { label: 'Puzzles & mysteries', parents: ['curiosity'] },
  competitive: { label: 'Competitive streak', parents: [] },
  fandom: { label: 'Fan energy', parents: [] },
  japan: { label: 'Japanese culture', parents: [] },
  night_owl: { label: 'Night owl', parents: [] },
  early_bird: { label: 'Early bird', parents: [] },
};

// Options carry the tags they imply. Weight 1 = strong signal.
// `follow` names questions this answer unlocks, so the flow branches.
export const QUESTIONS = {
  worlds: {
    kind: 'multi', min: 2, max: 3,
    prompt: 'Pick the worlds you get lost in.',
    hint: 'Choose two or three. We dig into each one.',
    options: [
      { id: 'movies', label: 'Movies & shows', tags: { screen: 1 }, follow: ['movies'] },
      { id: 'food', label: 'Food & cooking', tags: { food: 1 }, follow: ['food_mode'] },
      { id: 'music', label: 'Music', tags: { music: 1 }, follow: ['music'] },
      { id: 'sport', label: 'Sport & fitness', tags: { sports: 1 }, follow: ['sport'] },
      { id: 'outdoors', label: 'Outdoors & travel', tags: { explorer: 1 }, follow: ['escape'] },
      { id: 'games', label: 'Games', tags: { gaming: 1 }, follow: ['games'] },
      { id: 'books', label: 'Books & ideas', tags: { books: 1, curiosity: 0.6 }, follow: ['books'] },
      { id: 'making', label: 'Making things', tags: { artsy: 1 }, follow: ['making'] },
    ],
  },

  movies: {
    kind: 'multi', min: 1, max: 3, style: 'poster',
    prompt: 'Which of these would you rewatch tonight?',
    hint: 'Up to three.',
    options: [
      { id: 'avengers', label: 'Avengers: Endgame', tags: { superheroes: 1, action: 0.5 }, follow: ['superhero_followup'] },
      { id: 'interstellar', label: 'Interstellar', tags: { space: 1, drama: 0.4 }, follow: ['scifi_followup'] },
      { id: 'ddlj', label: 'Dilwale Dulhania Le Jayenge', tags: { bollywood: 1, romance: 0.8 } },
      { id: 'yjhd', label: 'Yeh Jawaani Hai Deewani', tags: { bollywood: 0.8, romcom: 0.7, roadtrips: 0.5 } },
      { id: 'spirited', label: 'Spirited Away', tags: { anime: 1, animation: 0.6 } },
      { id: 'knives', label: 'Knives Out', tags: { thriller: 1, comedy: 0.4 } },
      { id: 'conjuring', label: 'The Conjuring', tags: { horror: 1 } },
      { id: 'lotr', label: 'The Lord of the Rings', tags: { fantasy: 1, books: 0.4 } },
      { id: 'money_heist', label: 'Money Heist', tags: { heist: 1 } },
      { id: 'three_idiots', label: '3 Idiots', tags: { bollywood: 0.7, comedy: 0.8, wholesome: 0.5 } },
    ],
  },
  superhero_followup: {
    kind: 'single', style: 'versus',
    prompt: 'Superheroes it is. Which one are you watching next?',
    options: [
      { id: 'superman', label: 'Superman', tags: { superheroes: 0.8, wholesome: 0.5 } },
      { id: 'dark_knight', label: 'The Dark Knight', tags: { superheroes: 0.6, crime: 0.7, deep_talks: 0.3 } },
      { id: 'spiderverse', label: 'Spider-Verse', tags: { superheroes: 0.6, animation: 0.8, artsy: 0.3 } },
    ],
  },
  scifi_followup: {
    kind: 'single', style: 'versus',
    prompt: 'Space stories, then. Pick your next one.',
    options: [
      { id: 'dune', label: 'Dune', tags: { scifi: 0.8, fantasy: 0.4 } },
      { id: 'martian', label: 'The Martian', tags: { space: 0.7, humour: 0.5, tech: 0.4 } },
      { id: 'cosmos', label: 'A space documentary', tags: { documentary: 1, space: 0.6 } },
    ],
  },

  food_mode: {
    kind: 'single', style: 'versus',
    prompt: 'Friday night food. Where are you?',
    options: [
      { id: 'cook', label: 'In my kitchen, cooking', tags: { cooking: 1 }, follow: ['signature_dish'] },
      { id: 'out', label: 'Out, trying a new place', tags: { street_food: 0.6, explorer: 0.5 }, follow: ['dish_out'] },
      { id: 'order', label: 'Couch, ordering in', tags: { homebody: 0.8, food: 0.4 }, follow: ['dish_out'] },
    ],
  },
  signature_dish: {
    kind: 'single',
    prompt: 'What do you cook when you want to impress someone?',
    options: [
      { id: 'biryani', label: 'Biryani', tags: { north_indian: 0.9, spicy: 0.4 } },
      { id: 'dosa', label: 'Dosa & chutney', tags: { south_indian: 1 } },
      { id: 'pasta', label: 'Fresh pasta', tags: { italian: 1 } },
      { id: 'ramen', label: 'Ramen', tags: { east_asian_food: 1 } },
      { id: 'cake', label: 'A cake from scratch', tags: { baking: 1 } },
      { id: 'bowl', label: 'A healthy bowl', tags: { healthy_food: 1 } },
    ],
  },
  dish_out: {
    kind: 'single',
    prompt: 'Pick the one thing you could eat every week.',
    options: [
      { id: 'chaat', label: 'Chaat', tags: { street_food: 1, spicy: 0.4 } },
      { id: 'butter_chicken', label: 'Butter chicken', tags: { north_indian: 1 } },
      { id: 'pizza', label: 'Wood-fired pizza', tags: { italian: 1 } },
      { id: 'sushi', label: 'Sushi', tags: { east_asian_food: 1 } },
      { id: 'dessert', label: 'Dessert first, always', tags: { sweet_tooth: 1 } },
      { id: 'coffee', label: 'Coffee and a croissant', tags: { cafe: 1 } },
    ],
  },

  music: {
    kind: 'multi', min: 1, max: 2,
    prompt: 'What is on repeat right now?',
    hint: 'One or two.',
    options: [
      { id: 'arijit', label: 'Arijit Singh', tags: { music_filmi: 1, romance: 0.3 } },
      { id: 'prateek', label: 'Prateek Kuhad', tags: { indie: 1, deep_talks: 0.3 } },
      { id: 'divine', label: 'DIVINE', tags: { hiphop: 1 } },
      { id: 'taylor', label: 'Taylor Swift', tags: { pop: 1, fandom: 0.4 } },
      { id: 'bts', label: 'BTS', tags: { kpop: 1 } },
      { id: 'coldplay', label: 'Coldplay', tags: { pop: 0.6, live_music: 0.6 } },
      { id: 'metallica', label: 'Metallica', tags: { rock: 1 } },
      { id: 'zakir', label: 'Zakir Hussain', tags: { classical: 1 } },
      { id: 'martin', label: 'Martin Garrix', tags: { edm: 1 } },
    ],
  },

  sport: {
    kind: 'single', style: 'versus',
    prompt: 'Your sport, honestly?',
    options: [
      { id: 'cricket', label: 'Cricket, all day', tags: { cricket: 1 } },
      { id: 'football', label: 'Football', tags: { football: 1 } },
      { id: 'gym', label: 'Gym & running', tags: { fitness: 1, early_bird: 0.4 } },
      { id: 'watch', label: 'I watch more than I play', tags: { fandom: 0.8, sports: 0.4 } },
    ],
  },
  escape: {
    kind: 'single', style: 'versus',
    prompt: 'Three free days. Where do you go?',
    options: [
      { id: 'mountains', label: 'Mountains', tags: { mountains: 1, hiking: 0.6 } },
      { id: 'beach', label: 'A quiet beach', tags: { beach: 1 } },
      { id: 'city', label: 'A new city', tags: { street_food: 0.4, photography: 0.4, explorer: 0.6 } },
      { id: 'road', label: 'Wherever the road goes', tags: { roadtrips: 1 } },
    ],
  },
  games: {
    kind: 'single', style: 'versus',
    prompt: 'Which game night sounds like you?',
    options: [
      { id: 'ranked', label: 'Ranked matches with friends', tags: { competitive_gaming: 1 } },
      { id: 'story', label: 'A long story game', tags: { story_games: 1 } },
      { id: 'cozy', label: 'Something cosy', tags: { cozy_games: 1 } },
      { id: 'board', label: 'Board games at a table', tags: { board_games: 1 } },
    ],
  },
  books: {
    kind: 'single',
    prompt: 'The last book that stuck with you was…',
    options: [
      { id: 'harry', label: 'A fantasy series', tags: { fantasy: 1 } },
      { id: 'sapiens', label: 'Big-idea non-fiction', tags: { curiosity: 1, documentary: 0.4 } },
      { id: 'mystery', label: 'A mystery I could not put down', tags: { puzzles: 1, thriller: 0.5 } },
      { id: 'manga', label: 'Manga or comics', tags: { comics: 1, anime: 0.5 } },
      { id: 'poetry', label: 'Poetry', tags: { deep_talks: 0.8, artsy: 0.5 } },
    ],
  },
  making: {
    kind: 'single',
    prompt: 'What do your hands end up making?',
    options: [
      { id: 'photos', label: 'Photos', tags: { photography: 1 } },
      { id: 'art', label: 'Drawings & paintings', tags: { artsy: 1 } },
      { id: 'code', label: 'Apps & gadgets', tags: { tech: 1 } },
      { id: 'music_make', label: 'Music', tags: { music: 0.7, artsy: 0.6 } },
    ],
  },

  // A rhythm question everyone sees last.
  rhythm: {
    kind: 'single', style: 'versus',
    prompt: 'Last one. When are you most yourself?',
    options: [
      { id: 'night', label: '2 AM, wide awake', tags: { night_owl: 1 } },
      { id: 'morning', label: '7 AM, coffee in hand', tags: { early_bird: 1 } },
      { id: 'weekend', label: 'Lazy Sunday afternoon', tags: { slow_days: 1 } },
      { id: 'party', label: 'Saturday night out', tags: { party: 1 } },
    ],
  },
};

export const FIRST_QUESTION = 'worlds';
export const LAST_QUESTION = 'rhythm';
