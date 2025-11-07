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
if [ "$(id -u)" -ne 0 ]; then
  error "This script must be run as root"
fi

# Check for required commands
for cmd in nginx certbot; do
  if ! command -v $cmd &> /dev/null; then
    error "$cmd is required but not installed"
  fi
done

# Get domain names
DOMAINS=()
while [[ $# -gt 0 ]]; do
  case $1 in
    -d|--domain)
      DOMAINS+=("$2")
      shift 2
      ;;
    *)
      error "Unknown parameter: $1"
      ;;
  esac
done

if [ ${#DOMAINS[@]} -eq 0 ]; then
  error "No domains specified. Usage: $0 -d example.com -d www.example.com"
fi

# Create domain string for certbot
DOMAIN_STR=$(printf " -d %s" "${DOMAINS[@]}")
PRIMARY_DOMAIN=${DOMAINS[0]}

log "Setting up SSL certificates for: ${DOMAINS[*]}"

# Create webroot directory for ACME challenges
WEBROOT="/var/www/certbot"
mkdir -p $WEBROOT
chown -R www-data:www-data $WEBROOT
chmod -R 755 $WEBROOT

# Install certificates with certbot
log "Requesting SSL certificates from Let's Encrypt..."
certbot certonly --webroot \
  -w $WEBROOT \
  --register-unsafely-without-email \
  --agree-tos \
  --no-eff-email \
  --staging \
  $DOMAIN_STR

# If staging was successful, get real certificates
if [ $? -eq 0 ]; then
  log "Successfully obtained staging certificates. Requesting production certificates..."
  certbot certonly --webroot \
    -w $WEBROOT \
    --register-unsafely-without-email \
    --agree-tos \
    --no-eff-email \
    --force-renewal \
    $DOMAIN_STR
else
  error "Failed to obtain staging certificates. Please check your DNS and try again."
fi

# Set up automatic renewal
log "Setting up automatic certificate renewal..."
(crontab -l 2>/dev/null; echo "0 0,12 * * * root certbot renew --quiet --deploy-hook 'systemctl reload nginx'") | crontab -

# Set proper permissions
log "Setting certificate permissions..."
chmod -R 755 /etc/letsencrypt/live/
chmod -R 755 /etc/letsencrypt/archive/

log "SSL setup completed successfully!"
log "Certificates are located at: /etc/letsencrypt/live/$PRIMARY_DOMAIN/"
log "To test the renewal process, run: certbot renew --dry-run"

exit 0
