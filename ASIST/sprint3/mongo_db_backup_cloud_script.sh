#!/bin/bash

# Load secure environment variables
source /etc/mongo_backup.env

DATE=$(date +%Y%m%d)
FILENAME="${MONGO_DB}_${DATE}.gz"

TMP_DIR="/tmp/mongo_backup"
LOG_FILE="/var/log/mongo_backup.log"

BUCKET="s3://amzn-s3-portmanagementsystem/mongodb"

log() {
  echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" >> "$LOG_FILE"
}

# Grant temporary directory and log file if they don't exist
mkdir -p "$TMP_DIR"
touch "$LOG_FILE"

log "Starting MongoDB backup for database: $MONGO_DB"

if mongodump \
  --host "$MONGO_HOST" \
  --port "$MONGO_PORT" \
  --username "$MONGO_USER" \
  --password "$MONGO_PASS" \
  --authenticationDatabase "$MONGO_DB" \
  --db "$MONGO_DB" \
  --archive | gzip > "$TMP_DIR/$FILENAME"; then
  log "Backup file created: $FILENAME"
else
  log "ERROR: mongodump failed"
  exit 1
fi

if /usr/bin/aws s3 cp "$TMP_DIR/$FILENAME" "$BUCKET/$FILENAME"; then
  log "Backup uploaded successfully to AWS S3"
else
  log "ERROR: AWS Cloud upload failed"
  exit 1
fi

rm -f "$TMP_DIR/$FILENAME"
log "Temporary backup file removed"
log "MongoDB backup completed successfully"
