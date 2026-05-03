#!/bin/bash

# NetSupport School Service Installation Script for Linux/macOS
# This script installs the server as a system service for auto-start

echo "===================================="
echo "NetSupport School Service Installer"
echo "===================================="
echo ""

# Check if running as root (for Linux) or has sudo access
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    if [[ $EUID -ne 0 ]]; then
        echo "[ERROR] This script must be run as root on Linux"
        echo "Please run: sudo ./install-service.sh"
        exit 1
    fi
elif [[ "$OSTYPE" == "darwin"* ]]; then
    if [ "$EUID" -ne 0 ]; then
        echo "[ERROR] This script must be run with sudo on macOS"
        echo "Please run: sudo ./install-service.sh"
        exit 1
    fi
fi

# Detect OS
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    OS="linux"
    SERVICE_FILE="/etc/systemd/system/netsupport-school.service"
elif [[ "$OSTYPE" == "darwin"* ]]; then
    OS="macos"
    SERVICE_FILE="$HOME/Library/LaunchAgents/com.netsupport.school.plist"
fi

echo "[INFO] Installing NetSupport School as system service..."
echo "[OS] Detected: $OS"

# Get the directory where the script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
NODE_PATH=$(which node)

if [ -z "$NODE_PATH" ]; then
    echo "[ERROR] Node.js not found in PATH"
    exit 1
fi

echo "[INFO] Using Node.js: $NODE_PATH"
echo "[INFO] Server directory: $SCRIPT_DIR"

# Linux systemd service
if [ "$OS" == "linux" ]; then
    echo "[INFO] Creating systemd service file..."
    
    cat > $SERVICE_FILE <<EOF
[Unit]
Description=NetSupport School Management System
After=network.target

[Service]
Type=simple
User=$SUDO_USER
WorkingDirectory=$SCRIPT_DIR
ExecStart=$NODE_PATH $SCRIPT_DIR/index.js
Restart=always
RestartSec=10
StandardOutput=append:$SCRIPT_DIR/logs/service.log
StandardError=append:$SCRIPT_DIR/logs/service-error.log

[Install]
WantedBy=multi-user.target
EOF

    mkdir -p "$SCRIPT_DIR/logs"
    chown $SUDO_USER "$SCRIPT_DIR/logs"
    
    systemctl daemon-reload
    systemctl enable netsupport-school
    
    echo "[SUCCESS] Service installed successfully!"
    echo ""
    echo "To start the service:"
    echo "  sudo systemctl start netsupport-school"
    echo ""
    echo "To stop the service:"
    echo "  sudo systemctl stop netsupport-school"
    echo ""
    echo "To check service status:"
    echo "  sudo systemctl status netsupport-school"
    echo ""
    echo "To view logs:"
    echo "  tail -f $SCRIPT_DIR/logs/service.log"
    echo ""

# macOS launchd service
elif [ "$OS" == "macos" ]; then
    echo "[INFO] Creating launchd service file..."
    
    cat > $SERVICE_FILE <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>com.netsupport.school</string>
    <key>ProgramArguments</key>
    <array>
        <string>$NODE_PATH</string>
        <string>$SCRIPT_DIR/index.js</string>
    </array>
    <key>WorkingDirectory</key>
    <string>$SCRIPT_DIR</string>
    <key>RunAtLoad</key>
    <true/>
    <key>StandardOutPath</key>
    <string>$SCRIPT_DIR/logs/service.log</string>
    <key>StandardErrorPath</key>
    <string>$SCRIPT_DIR/logs/service-error.log</string>
    <key>Restart</key>
    <true/>
</dict>
</plist>
EOF

    mkdir -p "$SCRIPT_DIR/logs"
    chmod 644 $SERVICE_FILE
    
    launchctl load $SERVICE_FILE
    
    echo "[SUCCESS] Service installed successfully!"
    echo ""
    echo "To start the service:"
    echo "  launchctl load $SERVICE_FILE"
    echo ""
    echo "To stop the service:"
    echo "  launchctl unload $SERVICE_FILE"
    echo ""
    echo "To check service status:"
    echo "  launchctl list | grep netsupport"
    echo ""
    echo "To view logs:"
    echo "  tail -f $SCRIPT_DIR/logs/service.log"
    echo ""
fi

echo "Done!"
