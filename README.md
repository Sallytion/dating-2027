# Dating 2027

A one-time matchmaking site. People answer a few questions that branch from each answer (Avengers leads to a superhero follow-up, cooking leads to "what do you cook?"), the server infers a rich interest profile, and on match day everyone gets one match.

Status: being built. The frontend deploys to GitHub Pages from `frontend/`; the matching backend in `server/` is meant for an Ubuntu Oracle Cloud server.

## Age rules
- Minimum age 16, no maximum. Each person sets the age gap they are fine with.
- Under-18s and adults are two separate pools. An under-18 is only ever matched with, or shown, other under-18s, and the reverse. This is enforced on the server.

- Location: people give a city or area only (never an address or GPS), and choose Nearby (about 60 km), A few hours away (about 400 km) or Long distance. Nobody's city is ever shown. Adults see a rounded distance such as "Same city"; under-18s see no location or distance at all.
- Under-18 profiles never store contact details, have no photos, and can't swap contacts. Everyone can block and report.
- The rules live in `shared/engine.js` (`canMatch`, `runMatching`) and are checked again whenever a match is shown. `npm test` covers them, including a fuzz test over thousands of random people.

## Before opening the under-18 pool
The server keeps under-18 sign-ups switched off (`UNDER18_POOL` unset) until these are decided:
- **Parental consent:** India's DPDP Act 2023 requires verifiable consent from a parent or guardian before processing data of anyone under 18.
- **Age verification:** a typed date of birth is easy to fake, and an adult who lies their way into the under-18 pool is the main risk. Plan a real check before launch.
- Legal advice on running a matchmaking service that includes minors.

## Layout
- `shared/graph.js`: the interest graph (questions, options, tags, follow-ups)
- `shared/engine.js`: question flow, interest inference, compatibility and one-time matching
- `server/`: the API (`docs/server.md` explains running it on Ubuntu)
- `frontend/`: the static site for GitHub Pages
- `frontend/designs/`: the three design directions

## How the questions branch
Each option carries weighted tags and can unlock follow-up questions. Picking "Movies" asks which films; picking Avengers asks "Superman, The Dark Knight or Spider-Verse?". Picking "Food" asks where you are on a Friday night, and "cooking" then asks what you cook to impress. Tags flow up a hierarchy (Superman lifts superheroes, which lifts action and comics), so ten answers produce a profile of about 15 to 35 weighted interests. Everyone answers exactly ten: the follow-ups their answers unlock, then shared questions (first date, a perfect Sunday, what makes you laugh, pets, travel style, parties, a free month) to make up the count, then a last rhythm question.

## How matching works
Match day pairs everyone once. Inside each pool, every allowed pair is scored (cosine similarity of the interest profiles, plus a bonus for the exact same picks), then the best pairs are taken greedily so each person gets at most one match, with the shared interests shown as the reason.

The public Pages site only ever shows sample data.
