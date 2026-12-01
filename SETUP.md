### CampusRoom - Setup Guide ###

# Running with your local without Docker #
First, install Node.js:

# Download and install nvm:

curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.41.0/install.sh | bash

# in lieu of restarting the shell

\. "$HOME/.nvm/nvm.sh"

# Download and install Node.js:

nvm install 26

# Verify the Node.js version:

node -v # Should print "v26.13.1".

# Verify npm version:

npm -v # Should print "11.20.0".

# Run with docker

This project runs entirely in **Docker**. You do **not** need Node.js, npm, or nvm installed on your machine.
---
## Prerequisites
Install Docker and Docker Compose on your system.

**Ubuntu / Debian:**
```bash
sudo apt update
sudo apt install -y docker.io docker-compose
sudo systemctl enable --now docker
```
Fedora:
```bash
sudo dnf install -y docker docker-compose
sudo systemctl enable --now docker
```
macOS / Windows:
Install Docker Desktop and make sure it is running.

Verify the installation:
```bash
docker --version
docker-compose --version
```

## Running the Project

From the root of the project (CampusRoom/CampusRoomVite/, where docker-compose.yml lives):

```bash
docker-compose up --build -d
```

This will:
    Build the backend image (Node + Express + SQLite)
    Build the frontend image (Vite → static files served by Nginx)
    Start both containers
    Serve the app at http://localhost:8080

The first build takes 1-3 minutes depending on your connection (it downloads base images and npm packages). Subsequent builds are much faster.

## Verify It's Running
``` bash
docker-compose ps
```

You should see:
campusroom-backend    ...   Up      3000/tcp
campusroom-frontend   ...   Up      0.0.0.0:8080->80/tcp

# Check backend logs:
```bash
docker-compose logs backend
```

# Expected output:
Connected to SQLite database.
Backend server running on port 3000

# Test the API:
```bash
curl http://localhost:8080/api/rooms
```

Open http://localhost:8080 in a browser. You should see the CampusRoom front page.

## Stopping the Project
```bash
docker-compose down
```

This stops and removes the containers. Your database file in ./database/room_booking.db is preserved on your host machine.

To also remove the built images (so the next up rebuilds from scratch):
```bash
docker-compose down --rmi all
```

## 📁 Project Structure

CampusRoomVite/
1.backend/          # Node.js + Express + SQLite API

2.database/         # SQLite DB + schema files (bind-mounted)

3.frontend/         # React + Vite → built → served by Nginx

docker-compose.yml