#!/bin/bash

# Configuration
BACKUP_DIR="/var/backups/lumina-hotel"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
FILENAME="lumina-hotel-db-$TIMESTAMP.sql"
RETENTION_DAYS=30

# Load environment variables
if [ -f "../.env" ]; then
  export $(grep -v '^#' ../.env | xargs)
fi

# Required environment variables
: ${DB_HOST:?DB_HOST is not set}
: ${DB_PORT:=5432}
: ${DB_USER:?DB_USER is not set}
: ${DB_NAME:?DB_NAME is not set}
: ${DB_PASSWORD:?DB_PASSWORD is not set}

# Create backup directory if it doesn't exist
mkdir -p "$BACKUP_DIR"

# Log function
log() {
  echo "[$(date +'%Y-%m-%d %H:%M:%S')] $1"
}

# Dump the database
log "Starting database backup..."
PGPASSWORD="$DB_PASSWORD" pg_dump -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" > "$BACKUP_DIR/$FILENAME"

# Check if dump was successful
if [ $? -ne 0 ]; then
  log "Error: Database backup failed"
  exit 1
fi

# Compress the backup
log "Compressing backup..."
gzip "$BACKUP_DIR/$FILENAME"

# Remove old backups
log "Cleaning up old backups (older than $RETENTION_DAYS days)..."
find "$BACKUP_DIR" -name "lumina-hotel-db-*.sql.gz" -type f -mtime +$RETENTION_DAYS -delete

# Sync to remote storage (example with AWS S3, uncomment and configure if needed)
# if command -v aws &> /dev/null; then
#   log "Syncing to S3..."
#   aws s3 sync "$BACKUP_DIR" "s3://your-bucket-name/lumina-hotel/backups/$(date +%Y/%m)" --delete
# fi

log "Backup completed successfully: $BACKUP_DIR/$FILENAME.gz"

# Optional: Send notification (uncomment and configure if needed)
# curl -X POST -H 'Content-type: application/json' --data "{"text":"✅ Database backup completed: $(hostname):$BACKUP_DIR/$FILENAME.gz"}" YOUR_SLACK_WEBHOOK_URL

exit 0
