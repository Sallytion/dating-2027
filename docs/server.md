# Running the Dating 2027 API on an Ubuntu (Oracle Cloud) server

The API is plain Node 22 with no packages to install. It listens on 127.0.0.1 only; put Nginx (or a Cloudflare Tunnel) in front for HTTPS.

## 1. Install Node 22 and get the code
```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs
sudo useradd --system --create-home --home-dir /opt/dating-2027 dating
sudo -u dating git clone https://github.com/Sallytion/dating-2027 /opt/dating-2027/app
cd /opt/dating-2027/app && sudo -u dating npm test
```

## 2. Settings (systemd)
Create `/etc/systemd/system/dating-2027.service`:
```ini
[Unit]
Description=Dating 2027 API
After=network.target

[Service]
User=dating
WorkingDirectory=/opt/dating-2027/app
Environment=PORT=8787
Environment=DATA_FILE=/opt/dating-2027/data/db.json
Environment=ALLOWED_ORIGINS=https://sallytion.github.io
EnvironmentFile=/opt/dating-2027/secrets.env
ExecStart=/usr/bin/node server/index.js
Restart=on-failure
NoNewPrivileges=true
ProtectSystem=strict
ReadWritePaths=/opt/dating-2027/data

[Install]
WantedBy=multi-user.target
```
Put the admin token in `/opt/dating-2027/secrets.env` (mode 600), e.g. `ADMIN_TOKEN=<long random value>`. Generate one with `openssl rand -base64 36`.

`UNDER18_POOL=on` opens sign-ups for 16 and 17 year olds. Leave it off until the age checks and parental consent below are in place.

```bash
sudo systemctl daemon-reload && sudo systemctl enable --now dating-2027
curl -s http://127.0.0.1:8787/api/health
```

## 3. HTTPS
Nginx site (`/etc/nginx/sites-available/dating-2027`), then Certbot:
```nginx
server {
  server_name api.example.com;
  location /api/ { proxy_pass http://127.0.0.1:8787; proxy_set_header Host $host; client_max_body_size 64k; }
}
```
On Oracle Cloud, also open port 443 in the instance's security list and in `iptables`.

## 4. Match day
```bash
curl -X POST -H "Authorization: Bearer $ADMIN_TOKEN" https://api.example.com/api/admin/run-match
```
It runs once. Send `{"force":true}` to run it again.

## API
| Method | Path | What it does |
| --- | --- | --- |
| POST | /api/flow | Next question for the answers so far, or the finished profile |
| POST | /api/join | Sign up (name, dob, gender, lookingFor, gap, city, distance: nearby, region or anywhere, answers; adults may add a contact) |
| GET | /api/me | Your profile and, after match day, your match |
| POST | /api/hello | Adults only: agree to swap contact details with your match |
| POST | /api/block, /api/report | Block or report someone (report also blocks) |
| POST | /api/admin/run-match | Run match day (admin token) |
| GET | /api/admin/reports | Read reports (admin token) |
