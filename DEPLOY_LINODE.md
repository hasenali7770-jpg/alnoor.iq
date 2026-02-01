# Deploy on Linode (Ubuntu) + Subdomains

## 1) DNS
Create A records:
- `esraa-alnoor.com` -> your server IP
- `www.esraa-alnoor.com` -> your server IP
- `dashboard.esraa-alnoor.com` -> your server IP

## 2) Server setup
```bash
apt update && apt upgrade -y
apt install -y git nginx docker.io docker-compose-plugin certbot python3-certbot-nginx
systemctl enable --now docker nginx
```

## 3) Clone repo
```bash
cd /var/www
git clone YOUR_REPO_URL esraa-alnoor
cd esraa-alnoor
cp apps/api/.env.example apps/api/.env
cp apps/site/.env.example apps/site/.env
cp apps/admin/.env.example apps/admin/.env
```

Edit env files (JWT secret, DB URL, Bunny keys, etc).

## 4) Run
```bash
docker compose up -d --build
docker compose logs -f api
```

## 5) Nginx reverse proxy
Create:
- `/etc/nginx/sites-available/esraa-alnoor`
Use template from `ops/nginx/esraa-alnoor.conf`

Enable:
```bash
ln -s /etc/nginx/sites-available/esraa-alnoor /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
```

## 6) HTTPS
```bash
certbot --nginx -d esraa-alnoor.com -d www.esraa-alnoor.com -d dashboard.esraa-alnoor.com
```

## 7) Updates
```bash
cd /var/www/esraa-alnoor
git pull
docker compose up -d --build
```
