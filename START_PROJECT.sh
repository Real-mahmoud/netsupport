#!/bin/bash

# NetSupport School - Complete Startup Script for macOS/Linux

echo ""
echo "========================================"
echo "  NetSupport School Management System"
echo "========================================"
echo ""

# Check if node is installed
if ! command -v node &> /dev/null; then
    echo "[ERROR] Node.js is not installed!"
    echo "Please install Node.js from https://nodejs.org"
    exit 1
fi

echo "[INFO] Starting Backend Server..."
cd server && npm start &
SERVER_PID=$!

sleep 3

echo "[INFO] Starting Student App..."
cd ../student && npm run dev &
STUDENT_PID=$!

sleep 2

echo "[INFO] Starting Tutor App..."
cd ../tutor && npm run dev &
TUTOR_PID=$!

sleep 2

echo "[INFO] Starting Designer App..."
cd ../designer && npm run dev &
DESIGNER_PID=$!

echo ""
echo "========================================"
echo "All services are starting!"
echo "========================================"
echo ""
echo "🚀 Server:   http://localhost:5000"
echo "👨‍🎓 Student:  http://localhost:5173"
echo "👨‍🏫 Tutor:    http://localhost:5174"
echo "📝 Designer: http://localhost:5175"
echo ""
echo "✓ Open these URLs in your browser"
echo "✓ Press Ctrl+C to stop all services"
echo ""

# Wait for all processes
wait $SERVER_PID $STUDENT_PID $TUTOR_PID $DESIGNER_PID
