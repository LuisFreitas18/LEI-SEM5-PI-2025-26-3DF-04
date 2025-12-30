#!/bin/bash

# Check for backup alerts and display them on login
# This script should be placed in /etc/profile.d/ to run on every login

MONGO_ALERT="/var/log/mongo_backup.alert"
POSTGRES_ALERT="/var/log/postgres_backup.alert"

# ANSI color codes for alert display
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

display_alert=false

if [ -f "$MONGO_ALERT" ]; then
  echo -e "${RED}╔═══════════════════════════════════════════════════════════════╗${NC}"
  echo -e "${RED}║                   ⚠  BACKUP ALERT  ⚠                         ║${NC}"
  echo -e "${RED}╠═══════════════════════════════════════════════════════════════╣${NC}"
  echo -e "${RED}║ MongoDB Backup Failure Detected:                             ║${NC}"
  echo -e "${RED}╠═══════════════════════════════════════════════════════════════╣${NC}"
  echo -e "${YELLOW}$(head -n 1 "$MONGO_ALERT")${NC}"
  echo -e "${RED}╠═══════════════════════════════════════════════════════════════╣${NC}"
  echo -e "${RED}║ Please investigate immediately:                              ║${NC}"
  echo -e "${RED}║   • Check logs: journalctl -u mongo-backup.service -n 50    ║${NC}"
  echo -e "${RED}║   • Or: cat /var/log/mongo_backup.log                        ║${NC}"
  echo -e "${RED}╚═══════════════════════════════════════════════════════════════╝${NC}"
  echo ""
  display_alert=true
fi

if [ -f "$POSTGRES_ALERT" ]; then
  echo -e "${RED}╔═══════════════════════════════════════════════════════════════╗${NC}"
  echo -e "${RED}║                   ⚠  BACKUP ALERT  ⚠                         ║${NC}"
  echo -e "${RED}╠═══════════════════════════════════════════════════════════════╣${NC}"
  echo -e "${RED}║ PostgreSQL Backup Failure Detected:                          ║${NC}"
  echo -e "${RED}╠═══════════════════════════════════════════════════════════════╣${NC}"
  echo -e "${YELLOW}$(head -n 1 "$POSTGRES_ALERT")${NC}"
  echo -e "${RED}╠═══════════════════════════════════════════════════════════════╣${NC}"
  echo -e "${RED}║ Please investigate immediately:                              ║${NC}"
  echo -e "${RED}║   • Check logs: journalctl -u postgres-backup.service -n 50 ║${NC}"
  echo -e "${RED}║   • Or: cat /var/log/postgres_backup.log                     ║${NC}"
  echo -e "${RED}╚═══════════════════════════════════════════════════════════════╝${NC}"
  echo ""
  display_alert=true
fi

if [ "$display_alert" = true ]; then
  echo -e "${YELLOW}Note: These alerts will automatically clear after the next successful backup.${NC}"
  echo ""
fi
