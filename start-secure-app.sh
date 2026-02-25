#!/bin/bash
echo "Starting Secure Web Application..."
echo "This application demonstrates proper security implementations."
echo ""
echo "Access at: http://localhost:5001"
echo "Press Ctrl+C to stop"
echo ""

cd secure-app
source ../venv/bin/activate
python3 app.py
