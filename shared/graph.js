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
  kdrama: { label: 'K-dramas', parents: ['screen', 'romance'] },
  sitcoms: { label: 'Sitcoms', parents: ['comedy'] },
  south_cinema: { label: 'South Indian cinema', parents: ['screen', 'action'] },
  epic: { label: 'Big epic stories', parents: ['screen'] },
  feelgood: { label: 'Feel-good stories', parents: ['wholesome'] },
  friendship: { label: 'Friendship stories', parents: ['wholesome', 'roadtrips'] },
  history: { label: 'History', parents: ['curiosity'] },
  dogs: { label: 'Dog person', parents: ['pets'] },
  cats: { label: 'Cat person', parents: ['pets'] },
  pets: { label: 'Pets', parents: ['wholesome'] },
  planner: { label: 'Planner', parents: [] },
  spontaneous: { label: 'Spontaneous', parents: ['explorer'] },
  dancing: { label: 'Dancing', parents: ['party'] },
  family: { label: 'Family time', parents: ['homebody'] },
  memes: { label: 'Memes', parents: ['humour'] },
  standup: { label: 'Stand-up comedy', parents: ['humour', 'comedy'] },
  sarcasm: { label: 'Dry sarcasm', parents: ['humour'] },
  volunteering: { label: 'Giving back', parents: ['wholesome'] },
  learning: { label: 'Always learning', parents: ['curiosity'] },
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
      { id: 'movies', label: 'Movies & shows', tags: { screen: 1 }, follow: ['movies', 'shows'] },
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
      { id: 'inception', label: 'Inception', tags: { scifi: 0.8, puzzles: 0.7 }, follow: ['scifi_followup'] },
      { id: 'ddlj', label: 'Dilwale Dulhania Le Jayenge', tags: { bollywood: 1, romance: 0.8 }, follow: ['romance_followup'] },
      { id: 'yjhd', label: 'Yeh Jawaani Hai Deewani', tags: { bollywood: 0.8, romcom: 0.7, roadtrips: 0.5 }, follow: ['romance_followup'] },
      { id: 'znmd', label: 'Zindagi Na Milegi Dobara', tags: { friendship: 1, roadtrips: 0.6, bollywood: 0.5 } },
      { id: 'three_idiots', label: '3 Idiots', tags: { bollywood: 0.7, comedy: 0.8, wholesome: 0.5 } },
      { id: 'rrr', label: 'RRR', tags: { south_cinema: 1, epic: 0.8 } },
      { id: 'baahubali', label: 'Baahubali', tags: { south_cinema: 0.9, epic: 1, fantasy: 0.4 } },
      { id: 'spirited', label: 'Spirited Away', tags: { anime: 1, animation: 0.6 }, follow: ['anime_followup'] },
      { id: 'your_name', label: 'Your Name', tags: { anime: 0.9, romance: 0.6 }, follow: ['anime_followup'] },
      { id: 'knives', label: 'Knives Out', tags: { thriller: 1, comedy: 0.4 } },
      { id: 'conjuring', label: 'The Conjuring', tags: { horror: 1 } },
      { id: 'lotr', label: 'The Lord of the Rings', tags: { fantasy: 1, epic: 0.6, books: 0.4 } },
      { id: 'harry_potter', label: 'Harry Potter', tags: { fantasy: 0.9, wholesome: 0.4, books: 0.4 } },
      { id: 'oppenheimer', label: 'Oppenheimer', tags: { history: 1, drama: 0.7 } },
      { id: 'barbie', label: 'Barbie', tags: { comedy: 0.7, artsy: 0.4 } },
      { id: 'titanic', label: 'Titanic', tags: { romance: 1, epic: 0.5 }, follow: ['romance_followup'] },
    ],
  },
  shows: {
    kind: 'multi', min: 1, max: 2,
    prompt: 'And for a show night, which one?',
    hint: 'One or two.',
    options: [
      { id: 'friends', label: 'Friends', tags: { sitcoms: 1, friendship: 0.5 } },
      { id: 'office', label: 'The Office', tags: { sitcoms: 1, sarcasm: 0.6 } },
      { id: 'breaking_bad', label: 'Breaking Bad', tags: { crime: 1, drama: 0.6 } },
      { id: 'money_heist', label: 'Money Heist', tags: { heist: 1 } },
      { id: 'panchayat', label: 'Panchayat', tags: { comedy: 0.7, wholesome: 0.8 } },
      { id: 'kota_factory', label: 'Kota Factory', tags: { drama: 0.6, learning: 0.6 } },
      { id: 'squid_game', label: 'Squid Game', tags: { thriller: 0.9, competitive: 0.4 } },
      { id: 'cloy', label: 'Crash Landing on You', tags: { kdrama: 1 } },
      { id: 'stranger_things', label: 'Stranger Things', tags: { scifi: 0.6, horror: 0.4, friendship: 0.5 } },
      { id: 'got', label: 'Game of Thrones', tags: { fantasy: 0.9, epic: 0.8 } },
    ],
  },
  romance_followup: {
    kind: 'single', style: 'versus',
    prompt: 'A love story, then. Which kind gets you?',
    options: [
      { id: 'slow_burn', label: 'Slow burn, years in the making', tags: { romance: 0.6, deep_talks: 0.6 } },
      { id: 'funny', label: 'Funny and chaotic', tags: { romcom: 0.9, humour: 0.4 } },
      { id: 'grand', label: 'Grand gestures in the rain', tags: { romance: 0.8, bollywood: 0.4 } },
    ],
  },
  anime_followup: {
    kind: 'single', style: 'versus',
    prompt: 'Anime fan. Pick your next watch.',
    options: [
      { id: 'one_piece', label: 'One Piece', tags: { anime: 0.6, friendship: 0.6, explorer: 0.3 } },
      { id: 'death_note', label: 'Death Note', tags: { anime: 0.6, thriller: 0.7 } },
      { id: 'ghibli', label: 'Anything Ghibli', tags: { anime: 0.6, wholesome: 0.7, artsy: 0.4 } },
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
      { id: 'dune', label: 'Dune', tags: { scifi: 0.8, fantasy: 0.4, epic: 0.5 } },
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
      { id: 'ap_dhillon', label: 'AP Dhillon', tags: { pop: 0.6, hiphop: 0.5, party: 0.3 } },
      { id: 'anuv', label: 'Anuv Jain', tags: { indie: 0.9, romance: 0.4 } },
      { id: 'rahman', label: 'A. R. Rahman', tags: { music_filmi: 0.8, classical: 0.5 } },
      { id: 'diljit', label: 'Diljit Dosanjh', tags: { pop: 0.5, live_music: 0.6, party: 0.4 } },
      { id: 'billie', label: 'Billie Eilish', tags: { pop: 0.8, night_owl: 0.3 } },
      { id: 'weeknd', label: 'The Weeknd', tags: { pop: 0.7, night_owl: 0.4 } },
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

  // Questions anyone may get, used to bring everyone to the same total.
  sunday: {
    kind: 'single',
    prompt: 'A perfect Sunday looks like…',
    options: [
      { id: 'brunch', label: 'Brunch with friends', tags: { cafe: 0.6, party: 0.3, friendship: 0.4 } },
      { id: 'walk', label: 'A long walk somewhere green', tags: { outdoors: 0.8, slow_days: 0.5 } },
      { id: 'family', label: 'Lunch with family', tags: { family: 1 } },
      { id: 'project', label: 'Working on a side project', tags: { tech: 0.4, artsy: 0.4, learning: 0.6 } },
      { id: 'explore', label: 'Exploring a new part of town', tags: { explorer: 0.8, street_food: 0.3 } },
      { id: 'sleep', label: 'Sleeping in, no plans', tags: { homebody: 0.8, slow_days: 0.6 } },
    ],
  },
  first_date: {
    kind: 'single', style: 'versus',
    prompt: 'Pick a first date.',
    options: [
      { id: 'coffee', label: 'Coffee and a long talk', tags: { cafe: 0.6, deep_talks: 0.7 } },
      { id: 'street', label: 'A street food walk', tags: { street_food: 0.9, explorer: 0.3 } },
      { id: 'boardcafe', label: 'A board game café', tags: { board_games: 0.9, competitive: 0.3 } },
      { id: 'gig', label: 'A live gig', tags: { live_music: 1 } },
      { id: 'drive', label: 'A sunset drive', tags: { roadtrips: 0.8, romance: 0.3 } },
      { id: 'cook', label: 'Cooking together', tags: { cooking: 0.8, homebody: 0.3 } },
    ],
  },
  laugh: {
    kind: 'single',
    prompt: 'What makes you laugh the hardest?',
    options: [
      { id: 'memes', label: 'Memes at 1 AM', tags: { memes: 1, night_owl: 0.3 } },
      { id: 'standup', label: 'Stand-up specials', tags: { standup: 1 } },
      { id: 'sarcasm', label: 'Dry sarcasm', tags: { sarcasm: 1 } },
      { id: 'puns', label: 'Terrible puns', tags: { humour: 0.8, wholesome: 0.3 } },
      { id: 'friends', label: 'My friends being idiots', tags: { friendship: 0.8, humour: 0.4 } },
    ],
  },
  pets: {
    kind: 'single', style: 'versus',
    prompt: 'Dogs, cats or neither?',
    options: [
      { id: 'dogs', label: 'Dogs, obviously', tags: { dogs: 1 } },
      { id: 'cats', label: 'Cats, obviously', tags: { cats: 1 } },
      { id: 'both', label: 'Both, all of them', tags: { pets: 1 } },
      { id: 'neither', label: 'Neither, thanks', tags: {} },
    ],
  },
  trip_style: {
    kind: 'single', style: 'versus',
    prompt: 'On a trip, you are the one who…',
    options: [
      { id: 'plans', label: 'Has a spreadsheet', tags: { planner: 1 } },
      { id: 'wings', label: 'Wings it', tags: { spontaneous: 1 } },
      { id: 'food', label: 'Finds the best food', tags: { street_food: 0.6, food: 0.5 } },
      { id: 'photos', label: 'Takes all the photos', tags: { photography: 0.9 } },
    ],
  },
  party_role: {
    kind: 'single', style: 'versus',
    prompt: 'At a party, where are you?',
    options: [
      { id: 'dance', label: 'On the dance floor', tags: { dancing: 1 } },
      { id: 'corner', label: 'Deep talk in a corner', tags: { deep_talks: 1 } },
      { id: 'kitchen', label: 'In the kitchen, near the snacks', tags: { food: 0.6, humour: 0.3 } },
      { id: 'dog', label: 'With the host\'s dog', tags: { dogs: 0.6, homebody: 0.4 } },
    ],
  },
  give_time: {
    kind: 'single',
    prompt: 'If you had a free month, you would…',
    options: [
      { id: 'travel', label: 'Travel somewhere far', tags: { explorer: 1 } },
      { id: 'learn', label: 'Learn something new', tags: { learning: 1 } },
      { id: 'volunteer', label: 'Volunteer somewhere', tags: { volunteering: 1 } },
      { id: 'build', label: 'Build or make something', tags: { artsy: 0.6, tech: 0.6 } },
      { id: 'rest', label: 'Rest, properly', tags: { slow_days: 1 } },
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
export const CORE_QUESTIONS = ['first_date', 'sunday', 'laugh', 'pets', 'trip_style', 'party_role', 'give_time'];
export const TOTAL_QUESTIONS = 10;
export const LAST_QUESTION = 'rhythm';
