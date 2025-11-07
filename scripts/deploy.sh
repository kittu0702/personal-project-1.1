#!/bin/bash

# Exit on error
set -e

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Log function
log() {
  echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

error() {
  echo -e "${RED}[$(date +'%Y-%m-%d %H:%M:%S')] ERROR: $1${NC}" >&2
  exit 1
}

# Check if running as root
if [ "$(id -u)" -eq 0 ]; then
  error "This script should not be run as root. Run as a non-root user with sudo access."
fi

# Load environment variables
ENV_FILE=".env.production"
if [ -f "$ENV_FILE" ]; then
  log "Loading environment variables from $ENV_FILE..."
  export $(grep -v '^#' $ENV_FILE | xargs)
else
  error "$ENV_FILE not found. Please create it from .env.example"
fi

# Required environment variables
: ${NODE_ENV:?NODE_ENV is not set}
: ${PORT:?PORT is not set}
: ${DATABASE_URL:?DATABASE_URL is not set}

# Check for required commands
for cmd in node npm npx pm2; do
  if ! command -v $cmd &> /dev/null; then
    error "$cmd is required but not installed"
  fi
done

# Start deployment
log "Starting deployment of Lumina Hotel..."

# Install dependencies
log "Installing dependencies..."
npm ci --production

# Run database migrations
log "Running database migrations..."
npx prisma migrate deploy

# Build the application
log "Building the application..."
npm run build

# Restart the application with PM2
log "Restarting the application with PM2..."
if pm2 show lumina-hotel-backend &> /dev/null; then
  pm2 reload ecosystem.config.js --env production --update-env
else
  pm2 start ecosystem.config.js --env production
  pm2 save
  pm2 startup 2>&1 | grep -v "sudo" | bash
  pm2 save
fi

# Save PM2 process list
pm2 save

# Set up log rotation if not already configured
if ! pm2 list | grep -q "pm2-logrotate"; then
  log "Setting up log rotation..."
  pm2 install pm2-logrotate
  pm2 set pm2-logrotate:max_size 10M
  pm2 set pm2-logrotate:retain 30
  pm2 set pm2-logrotate:compress true
  pm2 set pm2-logrotate:dateFormat YYYY-MM-DD_HH-mm-ss
fi

# Set up auto-start on system boot
log "Setting up auto-start on boot..."
pm2 startup

# Display deployment status
log "Deployment completed successfully!"
log "Application status:"
pm2 list

# Display logs path
log "\nLogs directory: ~/.pm2/logs"
log "To view logs: pm2 logs lumina-hotel-backend"
log "To monitor:   pm2 monit"

exit 0
