#!/bin/bash

# Load secure environment variables
source /etc/postgres_backup.env

DATE=$(date +%Y%m%d)
FILENAME="${PGDATABASE}_${DATE}.sql.gz"

TMP_DIR="/tmp/postgres_backup"
LOG_FILE="/var/log/postgres_backup.log"

BUCKET="s3://amzn-s3-portmanagementsystem/postgresql"

log() {
  echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" >> "$LOG_FILE"
}

# Grant temporary directory and log file if they don't exist
mkdir -p "$TMP_DIR"
touch "$LOG_FILE"

log "Starting PostgreSQL backup for database: $PGDATABASE"

if pg_dump | gzip > "$TMP_DIR/$FILENAME"; then
  log "Backup file created: $FILENAME"
else
  log "ERROR: pg_dump failed"
  exit 1
fi

if /usr/bin/aws s3 cp "$TMP_DIR/$FILENAME" "$BUCKET_PATH/$FILENAME"; then
  log "Backup uploaded successfully to AWS S3"
else
  log "ERROR: AWS Cloud upload failed"
  exit 1
fi

rm -f "$TMP_DIR/$FILENAME"
log "Temporary backup file removed"
log "PostgreSQL backup completed successfully"
