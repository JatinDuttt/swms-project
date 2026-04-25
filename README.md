# SWMS Project Deployment

This project is set up for two EC2 instances:

- Backend EC2: runs the Express API with PM2.
- Frontend EC2: serves the React static build with Nginx.

## Backend EC2

Create `backend/.env` from `backend/.env.example`:

```env
PORT=5000
HOST=0.0.0.0
FRONTEND_URL=http://YOUR_FRONTEND_EC2_PUBLIC_IP

DB_HOST=YOUR_DATABASE_HOST
DB_USER=YOUR_DATABASE_USER
DB_PASS=YOUR_DATABASE_PASSWORD
DB_NAME=YOUR_DATABASE_NAME
```

Install runtime tools once:

```bash
sudo apt update
sudo apt install -y curl rsync
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

Security group:

- Allow inbound TCP `5000` from the frontend EC2 public IP, or from the internet while testing.
- Allow inbound TCP `22` from your IP for SSH.

## Frontend EC2

The React app must be built with the backend API URL:

```env
REACT_APP_API_BASE_URL=http://YOUR_BACKEND_EC2_PUBLIC_IP:5000
```

Install frontend server tools once:

```bash
sudo apt update
sudo apt install -y curl nginx rsync
```

Recommended Nginx site:

```nginx
server {
    listen 80;
    server_name _;
    root /var/www/swms;
    index index.html;

    location / {
        try_files $uri /index.html;
    }
}
```

Security group:

- Allow inbound TCP `80` from the internet.
- Allow inbound TCP `22` from your IP for SSH.

## CI/CD With GitHub Actions

The repo includes `.github/workflows/deploy.yml`. Every push to `main` will automatically build both apps, copy the deploy files to the two EC2 instances, restart the backend, and publish the frontend build.

Add these GitHub repository secrets in `Settings > Secrets and variables > Actions`:

```text
BACKEND_EC2_HOST=YOUR_BACKEND_EC2_PUBLIC_IP
BACKEND_EC2_USER=ubuntu
BACKEND_EC2_SSH_KEY=YOUR_BACKEND_PRIVATE_SSH_KEY
BACKEND_EC2_PORT=22
BACKEND_EC2_APP_DIR=/home/ubuntu/swms-backend

FRONTEND_EC2_HOST=YOUR_FRONTEND_EC2_PUBLIC_IP
FRONTEND_EC2_USER=ubuntu
FRONTEND_EC2_SSH_KEY=YOUR_FRONTEND_PRIVATE_SSH_KEY
FRONTEND_EC2_PORT=22
FRONTEND_EC2_APP_DIR=/home/ubuntu/swms-frontend
FRONTEND_WEB_DIR=/var/www/swms

REACT_APP_API_BASE_URL=http://YOUR_BACKEND_EC2_PUBLIC_IP:5000
```

`BACKEND_EC2_PORT`, `FRONTEND_EC2_PORT`, `BACKEND_EC2_APP_DIR`, `FRONTEND_EC2_APP_DIR`, and `FRONTEND_WEB_DIR` are optional if you use the defaults from the workflow.

Keep the real database settings in `backend/.env` on the backend EC2. The pipeline excludes that file and does not overwrite it.

Because GitHub Actions copies build artifacts over SSH, the EC2 instances do not need access to your GitHub repository.

After the first successful backend deployment, run this once on the backend EC2 so PM2 restarts after reboot:

```bash
cd /home/ubuntu/swms-backend
npx pm2 startup
npx pm2 save
```

## Local Development

If you run React locally with `npm start`, create `frontend/.env` with:

```env
REACT_APP_API_BASE_URL=http://localhost:5000
```

Then run the backend separately:

```bash
cd backend
npm install
npm run dev
```

## Important

Do not push real `.env` files or `node_modules` to GitHub. The example env files are safe to push.
