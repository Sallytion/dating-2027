// Tiny JSON-file store. Fine for one match day with thousands of people.
// Writes go to a temp file first, then replace the old one, so a crash
// never leaves half a file.
import { readFileSync, writeFileSync, renameSync, mkdirSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';

export class Store {
  constructor(file) {
    this.file = file;
    this.db = { people: [], reports: [], matchRun: null };
    if (file && existsSync(file)) this.db = JSON.parse(readFileSync(file, 'utf8'));
  }
  save() {
    if (!this.file) return;
    mkdirSync(dirname(this.file), { recursive: true });
    const tmp = this.file + '.tmp';
    writeFileSync(tmp, JSON.stringify(this.db), { mode: 0o600 });
    renameSync(tmp, this.file);
  }
  people() { return this.db.people; }
  person(id) { return this.db.people.find((p) => p.id === id) || null; }
  byTokenHash(h) { return this.db.people.find((p) => p.tokenHash === h) || null; }
  addPerson(p) { this.db.people.push(p); this.save(); }
  update(id, patch) { const p = this.person(id); if (p) { Object.assign(p, patch); this.save(); } }
  addReport(r) { this.db.reports.push(r); this.save(); }
  reports() { return this.db.reports; }
  matchRun() { return this.db.matchRun; }
  saveMatchRun(run) { this.db.matchRun = run; this.save(); }
  pairFor(id) { return this.db.matchRun?.pairs.find((p) => p.a === id || p.b === id) || null; }
}
