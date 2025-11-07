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

# Install required packages
log "Updating package lists..."
apt-get update

log "Installing required packages..."
apt-get install -y apt-transport-https software-properties-common wget

# Add Grafana repository
log "Adding Grafana repository..."
wget -q -O - https://packages.grafana.com/gpg.key | apt-key add -
echo "deb https://packages.grafana.com/oss/deb stable main" | tee -a /etc/apt/sources.list.d/grafana.list

# Add Prometheus repository
log "Adding Prometheus repository..."
echo "deb https://packages.grafana.com/oss/deb stable main" | tee /etc/apt/sources.list.d/grafana.list

# Install Prometheus, Node Exporter, and Grafana
log "Installing monitoring tools..."
apt-get update
apt-get install -y prometheus prometheus-node-exporter grafana

# Configure Prometheus
log "Configuring Prometheus..."
cat > /etc/prometheus/prometheus.yml << 'EOL'
global:
  scrape_interval: 15s
  evaluation_interval: 15s

scrape_configs:
  - job_name: 'prometheus'
    static_configs:
      - targets: ['localhost:9090']

  - job_name: 'node_exporter'
    static_configs:
      - targets: ['localhost:9100']

  - job_name: 'lumina-hotel'
    metrics_path: '/metrics'
    static_configs:
      - targets: ['localhost:4000']
    relabel_configs:
      - source_labels: [__address__]
        target_label: __scheme__
        regex: (.*)
        replacement: http
EOL

# Create systemd service for Node.js metrics
cat > /etc/systemd/system/lumina-metrics.service << 'EOL'
[Unit]
Description=Lumina Hotel Metrics
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/var/www/lumina-hotel/backend
ExecStart=/usr/bin/node /var/www/lumina-hotel/backend/dist/src/monitoring.js
Restart=always
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
EOL

# Enable and start services
log "Enabling and starting services..."
systemctl daemon-reload
systemctl enable prometheus prometheus-node-exporter grafana-server lumina-metrics
systemctl start prometheus prometheus-node-exporter grafana-server lumina-metrics

# Configure Grafana
log "Configuring Grafana..."
systemctl start grafana-server
systemctl enable grafana-server

# Wait for Grafana to start
sleep 10

# Add Prometheus data source to Grafana
log "Adding Prometheus data source to Grafana..."
curl -X POST 'http://localhost:3000/api/datasources' \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -u admin:admin \
  -d '{
    "name":"Prometheus",
    "type":"prometheus",
    "url":"http://localhost:9090",
    "access":"proxy",
    "isDefault":true
  }'

# Import Node.js dashboard
log "Importing Node.js dashboard..."
DASHBOARD_ID=1860
wget https://raw.githubusercontent.com/grafana/grafana/master/public/dashboards/1860_node_exporter_full.json -O /tmp/node-exporter-full.json
curl -X POST 'http://localhost:3000/api/dashboards/import' \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -u admin:admin \
  -d @/tmp/node-exporter-full.json

# Change default Grafana admin password
log "Please change the default Grafana admin password (current: admin/admin)"
log "Access Grafana at: http://your-server-ip:3000"
log "Default credentials: admin/admin"

log "Monitoring setup completed successfully!"
log "- Prometheus: http://localhost:9090"
log "- Grafana: http://localhost:3000"
log "- Node Exporter: http://localhost:9100"

# Configure Nginx to proxy Grafana
log "Configuring Nginx to proxy Grafana..."
cat > /etc/nginx/sites-available/grafana << 'EOL'
server {
    listen 80;
    server_name grafana.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
EOL

ln -sf /etc/nginx/sites-available/grafana /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx

log "Grafana is now available at: http://grafana.yourdomain.com"

# Set up log rotation for application logs
log "Setting up log rotation..."
cat > /etc/logrotate.d/lumina-hotel << 'EOL'
/var/www/lumina-hotel/logs/*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 www-data www-data
    sharedscripts
    postrotate
        pm2 reloadLogs
    endscript
}
EOL

log "Monitoring setup completed successfully!"
log "Please secure your monitoring setup by:"
log "1. Setting up authentication for Grafana and Prometheus"
log "2. Configuring SSL/TLS for all monitoring endpoints"
log "3. Setting up alerts in Grafana"

exit 0
