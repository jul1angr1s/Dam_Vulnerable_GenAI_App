#!/bin/bash
echo "Starting Vulnerable Web Application..."
echo "WARNING: This application contains intentional security vulnerabilities!"
echo "Only use for educational purposes in a safe environment."
echo ""
echo "Access at: http://localhost:5000"
echo "Opening browser automatically..."
echo "Press Ctrl+C to stop"
echo ""

# Function to open browser after server starts
open_browser() {
    sleep 3  # Wait for server to start
    if command -v open >/dev/null 2>&1; then
        # macOS
        open http://localhost:5000
    elif command -v xdg-open >/dev/null 2>&1; then
        # Linux
        xdg-open http://localhost:5000
    elif command -v start >/dev/null 2>&1; then
        # Windows
        start http://localhost:5000
    else
        echo "Could not detect how to open browser. Please manually visit http://localhost:5000"
    fi
}

# Start browser opener in background
open_browser &

cd vulnerable-app
source ../venv/bin/activate
python3 app.py
