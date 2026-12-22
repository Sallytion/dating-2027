// Start the Dating 2027 API.
//   PORT=8787 ADMIN_TOKEN=... ALLOWED_ORIGINS=https://sallytion.github.io node server/index.js
import { createApp } from './app.js';

const cfg = {
  dataFile: process.env.DATA_FILE || new URL('../data/db.json', import.meta.url).pathname,
  adminToken: process.env.ADMIN_TOKEN || '',
  allowedOrigins: (process.env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean),
  // Off until age checks and parental consent are in place (see README).
  under18Enabled: process.env.UNDER18_POOL === 'on',
};
if (!cfg.adminToken || cfg.adminToken.length < 24) {
  console.error('Set ADMIN_TOKEN to a long random value (24+ characters) before starting.');
  process.exit(1);
}
const port = +process.env.PORT || 8787;
createApp(cfg).server().listen(port, '127.0.0.1', () => {
  console.log(`Dating 2027 API on 127.0.0.1:${port} (under-18 pool ${cfg.under18Enabled ? 'on' : 'off'})`);
});
