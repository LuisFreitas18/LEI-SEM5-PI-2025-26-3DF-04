#!/bin/bash

# Load environment variables (Ensure the .env has 'export')
source /etc/mongo_backup.env

DATE=$(date +%Y%m%d_%H%M)
FILENAME="${MONGO_DB}_${DATE}.gz"

TMP_DIR="/tmp/mongo_backup"
LOG_FILE="/var/log/mongo_backup.log"
BUCKET="s3://amzn-s3-portmanagementsystem/mongodb"

log() {
  echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" | tee -a "$LOG_FILE"
}

# Create directory and log file if they do not exist
mkdir -p "$TMP_DIR"
touch "$LOG_FILE"

log "Starting MongoDB backup for database: $MONGO_DB"

# 1. Try the dump and capture errors
# The --archive streams the output and gzip compresses it. 
# We use PIPESTATUS[0] to know if mongodump failed.
mongodump \
  --host "$MONGO_HOST" \
  --port "$MONGO_PORT" \
  --username "$MONGO_USER" \
  --password "$MONGO_PASS" \
  --authenticationDatabase "$MONGO_DB" \
  --db "$MONGO_DB" \
  --archive | gzip > "$TMP_DIR/$FILENAME"

DUMP_STATUS=${PIPESTATUS[0]}

if [ $DUMP_STATUS -ne 0 ]; then
  log "ERROR: mongodump failed with exit code $DUMP_STATUS. Aborting upload."
  rm -f "$TMP_DIR/$FILENAME"
  exit 1
fi

# 2. Verify if the backup file has content (greater than 0 bytes)
if [ ! -s "$TMP_DIR/$FILENAME" ]; then
  log "ERROR: Backup file is empty (0 bytes). Aborting upload."
  rm -f "$TMP_DIR/$FILENAME"
  exit 1
fi

log "Backup file created successfully: $FILENAME"

# 3. Upload to AWS S3 with error redirection to log+screen
if /usr/bin/aws s3 cp "$TMP_DIR/$FILENAME" "$BUCKET/$FILENAME" 2>&1 | tee -a "$LOG_FILE"; then
  log "Backup uploaded successfully to AWS S3"
  rm -f "$TMP_DIR/$FILENAME"
  log "MongoDB backup completed successfully"
else
  log "ERROR: AWS Cloud upload failed. Check output above."
  exit 1
fi