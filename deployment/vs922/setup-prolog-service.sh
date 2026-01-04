#!/bin/bash
# ============================================================================
# Setup Prolog Server Service on VM vs922
# ============================================================================

set -e

echo "============================================"
echo "Setting up Prolog Server Service"
echo "============================================"
echo ""

# Check if files exist
if [ ! -f "/opt/prolog-server/http_server.pl" ]; then
    echo "ERROR: Prolog files not found in /opt/prolog-server/"
    echo "Please transfer files first using:"
    echo "  scp -r PlanningScheduling/prolog/* root@vs922.dei.isep.ipp.pt:/opt/prolog-server/"
    exit 1
fi

# Create systemd service
echo "Creating systemd service..."
sudo tee /etc/systemd/system/prolog-server.service > /dev/null <<EOF
[Unit]
Description=Prolog Scheduling Server
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/opt/prolog-server
ExecStart=/usr/bin/swipl -g "start_server(8080)" -t halt /opt/prolog-server/http_server.pl
Restart=always
RestartSec=10
StandardOutput=journal
StandardError=journal
Environment="PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"

[Install]
WantedBy=multi-user.target
EOF

# Reload systemd
echo "Reloading systemd daemon..."
sudo systemctl daemon-reload

# Enable service
echo "Enabling prolog-server service..."
sudo systemctl enable prolog-server

# Start service
echo "Starting prolog-server service..."
sudo systemctl start prolog-server

# Wait a moment
sleep 2

# Check status
echo ""
echo "Service status:"
sudo systemctl status prolog-server --no-pager

echo ""
echo "============================================"
echo "Prolog Server Setup Complete!"
echo "============================================"
echo ""
echo "Useful commands:"
echo "  sudo systemctl status prolog-server"
echo "  sudo systemctl restart prolog-server"
echo "  sudo systemctl stop prolog-server"
echo "  sudo journalctl -u prolog-server -f"
echo ""
echo "Test the server:"
echo "  curl http://localhost:8080/health"
echo ""
