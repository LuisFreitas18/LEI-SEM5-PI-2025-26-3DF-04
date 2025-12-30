#!/bin/bash

source /etc/postgres_backup.env

DATE=$(date +%Y%m%d_%H%M)
FILENAME="${PGDATABASE}_${DATE}.sql.gz"
TMP_DIR="/tmp/postgres_backup"
LOG_FILE="/var/log/postgres_backup.log"
BUCKET="s3://amzn-s3-portmanagementsystem/postgresql"
ALERT_FILE="/var/log/postgres_backup.alert"

log() {
  local severity="$1"
  local message="$2"
  echo "$(date '+%Y-%m-%d %H:%M:%S') - $message" | tee -a "$LOG_FILE"
  logger -t postgres_backup -p "daemon.$severity" "$message"
}

mkdir -p "$TMP_DIR"
touch "$LOG_FILE"

log "info" "Starting PostgreSQL backup for database: $PGDATABASE"

# 1. Try the dump forcing network (-h) and capture errors to the log
# Use the PIPESTATUS to know if pg_dump failed, even with gzip ahead
pg_dump -h "$PGHOST" -U "$PGUSER" "$PGDATABASE" 2>> "$LOG_FILE" | gzip > "$TMP_DIR/$FILENAME"
DUMP_STATUS=${PIPESTATUS[0]}

if [ $DUMP_STATUS -ne 0 ]; then
  log "err" "pg_dump failed with exit code $DUMP_STATUS. Aborting upload."
  echo "CRITICAL: PostgreSQL backup failed on $(date '+%Y-%m-%d %H:%M:%S')" > "$ALERT_FILE"
  rm -f "$TMP_DIR/$FILENAME"
  exit 1
fi

# 2. Verify if the backup file is not empty (this can happen if the dump fails but still creates the .gz)
if [ ! -s "$TMP_DIR/$FILENAME" ]; then
  log "err" "Backup file is empty. Aborting upload."
  echo "CRITICAL: PostgreSQL backup file is empty on $(date '+%Y-%m-%d %H:%M:%S')" > "$ALERT_FILE"
  rm -f "$TMP_DIR/$FILENAME"
  exit 1
fi

log "info" "Backup file created successfully: $FILENAME"

# 3. Upload to AWS S3
if /usr/bin/aws s3 cp "$TMP_DIR/$FILENAME" "$BUCKET/$FILENAME" >> "$LOG_FILE" 2>&1; then
  log "info" "Backup uploaded successfully to AWS S3"
  rm -f "$TMP_DIR/$FILENAME"

  # Clear alert file on successful backup
  if [ -f "$ALERT_FILE" ]; then
    rm -f "$ALERT_FILE"
    log "info" "Previous alert cleared after successful backup"
  fi

  log "info" "PostgreSQL backup completed successfully"
else
  log "err" "AWS Cloud upload failed. Check log above."
  echo "CRITICAL: PostgreSQL backup upload to AWS S3 failed on $(date '+%Y-%m-%d %H:%M:%S')" > "$ALERT_FILE"
  exit 1
fi