// Cities and their approximate centres, rounded to about 10 km.
// Used only to tell how far apart two people are, never to show where anyone is.
export const PLACES = {
  'Agra': [27.2, 78.0], 'Ahmedabad': [23.0, 72.6], 'Ajmer': [26.4, 74.6], 'Aligarh': [27.9, 78.1],
  'Amritsar': [31.6, 74.9], 'Aurangabad': [19.9, 75.3], 'Bengaluru': [13.0, 77.6], 'Bhilwara': [25.3, 74.6],
  'Bhopal': [23.3, 77.4], 'Bhubaneswar': [20.3, 85.8], 'Bikaner': [28.0, 73.3], 'Bundi': [25.4, 75.6],
  'Chandigarh': [30.7, 76.8], 'Chennai': [13.1, 80.3], 'Coimbatore': [11.0, 77.0], 'Dehradun': [30.3, 78.0],
  'Delhi': [28.6, 77.2], 'Dhanbad': [23.8, 86.4], 'Faridabad': [28.4, 77.3], 'Ghaziabad': [28.7, 77.4],
  'Goa': [15.5, 73.8], 'Gurugram': [28.5, 77.0], 'Guwahati': [26.1, 91.7], 'Gwalior': [26.2, 78.2],
  'Hubballi': [15.4, 75.1], 'Hyderabad': [17.4, 78.5], 'Indore': [22.7, 75.9], 'Jabalpur': [23.2, 79.9],
  'Jaipur': [26.9, 75.8], 'Jalandhar': [31.3, 75.6], 'Jammu': [32.7, 74.9], 'Jodhpur': [26.3, 73.0],
  'Kanpur': [26.4, 80.3], 'Kochi': [10.0, 76.3], 'Kolkata': [22.6, 88.4], 'Kota': [25.2, 75.8],
  'Kozhikode': [11.3, 75.8], 'Lucknow': [26.8, 80.9], 'Ludhiana': [30.9, 75.9], 'Madurai': [9.9, 78.1],
  'Mangaluru': [12.9, 74.9], 'Meerut': [29.0, 77.7], 'Mumbai': [19.1, 72.9], 'Mysuru': [12.3, 76.6],
  'Nagpur': [21.1, 79.1], 'Nashik': [20.0, 73.8], 'Navi Mumbai': [19.0, 73.0], 'Noida': [28.5, 77.4],
  'Patna': [25.6, 85.1], 'Prayagraj': [25.4, 81.8], 'Pune': [18.5, 73.9], 'Raipur': [21.3, 81.6],
  'Rajkot': [22.3, 70.8], 'Ranchi': [23.3, 85.3], 'Shillong': [25.6, 91.9], 'Shimla': [31.1, 77.2],
  'Siliguri': [26.7, 88.4], 'Srinagar': [34.1, 74.8], 'Surat': [21.2, 72.8], 'Thane': [19.2, 73.0],
  'Thiruvananthapuram': [8.5, 76.9], 'Tiruchirappalli': [10.8, 78.7], 'Udaipur': [24.6, 73.7], 'Vadodara': [22.3, 73.2],
  'Varanasi': [25.3, 83.0], 'Vellore': [12.9, 79.1], 'Vijayawada': [16.5, 80.6], 'Visakhapatnam': [17.7, 83.2],
};

export const DISTANCE_PREFS = {
  nearby: { label: 'Nearby', km: 60, note: 'Same city or close by' },
  region: { label: 'A few hours away is fine', km: 400, note: 'Up to about 400 km' },
  anywhere: { label: 'Long distance is fine', km: Infinity, note: 'Anywhere' },
};

const norm = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
const INDEX = Object.fromEntries(Object.keys(PLACES).map((k) => [norm(k), k]));
const ALIASES = { 'bangalore': 'Bengaluru', 'bombay': 'Mumbai', 'calcutta': 'Kolkata', 'madras': 'Chennai', 'gurgaon': 'Gurugram', 'new delhi': 'Delhi', 'mysore': 'Mysuru', 'trivandrum': 'Thiruvananthapuram', 'vizag': 'Visakhapatnam', 'allahabad': 'Prayagraj', 'cochin': 'Kochi', 'calicut': 'Kozhikode', 'mangalore': 'Mangaluru', 'hubli': 'Hubballi', 'trichy': 'Tiruchirappalli', 'baroda': 'Vadodara', 'benares': 'Varanasi' };

/** The known city a typed name stands for, or null. */
export function knownPlace(name) {
  const n = norm(name);
  return INDEX[n] || ALIASES[n] || null;
}

/** Rough km between two typed city names; null when either is unknown. */
export function kmBetween(a, b) {
  const pa = knownPlace(a), pb = knownPlace(b);
  if (!pa || !pb) return norm(a) && norm(a) === norm(b) ? 0 : null;
  if (pa === pb) return 0;
  const [la1, lo1] = PLACES[pa], [la2, lo2] = PLACES[pb];
  const r = Math.PI / 180;
  const h = Math.sin((la2 - la1) * r / 2) ** 2 + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin((lo2 - lo1) * r / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/** What an adult's match may see: a rounded distance, never a place. */
export function roughDistance(km) {
  if (km === null || km === undefined) return null;
  if (km < 30) return 'Same city';
  if (km < 100) return 'Under 100 km away';
  if (km < 1000) return `About ${Math.round(km / 100) * 100} km away`;
  return 'Long distance';
}

/** Does this distance suit someone's preference? */
export function distanceOk(pref, km) {
  const p = DISTANCE_PREFS[pref] || DISTANCE_PREFS.anywhere;
  if (p.km === Infinity) return true;
  if (km === null) return false; // unknown place: only "anywhere" can match
  return km <= p.km;
}
