#!/bin/bash

source /etc/postgres_backup.env

DATE=$(date +%Y%m%d_%H%M)
FILENAME="${PGDATABASE}_${DATE}.sql.gz"
TMP_DIR="/tmp/postgres_backup"
LOG_FILE="/var/log/postgres_backup.log"
BUCKET="s3://amzn-s3-portmanagementsystem/postgresql"

log() {
  echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" | tee -a "$LOG_FILE"
}

mkdir -p "$TMP_DIR"
touch "$LOG_FILE"

log "Starting PostgreSQL backup for database: $PGDATABASE"

# 1. Try the dump forcing network (-h) and capture errors to the log
# Use the PIPESTATUS to know if pg_dump failed, even with gzip ahead
pg_dump -h "$PGHOST" -U "$PGUSER" "$PGDATABASE" 2>> "$LOG_FILE" | gzip > "$TMP_DIR/$FILENAME"
DUMP_STATUS=${PIPESTATUS[0]}

if [ $DUMP_STATUS -ne 0 ]; then
  log "ERROR: pg_dump failed with exit code $DUMP_STATUS. Aborting upload."
  rm -f "$TMP_DIR/$FILENAME"
  exit 1
fi

# 2. Verify if the backup file is not empty (this can happen if the dump fails but still creates the .gz)
if [ ! -s "$TMP_DIR/$FILENAME" ]; then
  log "ERROR: Backup file is empty. Aborting upload."
  rm -f "$TMP_DIR/$FILENAME"
  exit 1
fi

log "Backup file created successfully: $FILENAME"

# 3. Upload to AWS S3
if /usr/bin/aws s3 cp "$TMP_DIR/$FILENAME" "$BUCKET/$FILENAME" >> "$LOG_FILE" 2>&1; then
  log "Backup uploaded successfully to AWS S3"
  rm -f "$TMP_DIR/$FILENAME"
  log "PostgreSQL backup completed successfully"
else
  log "ERROR: AWS Cloud upload failed. Check log above."
  exit 1
fi