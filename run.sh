#!/usr/bin/env bash
set -e

# Project root directory
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Function to clean up background processes on exit
cleanup() {
    echo ""
    echo "Stopping Lumina AI servers..."
    if [ -n "$BACKEND_PID" ]; then
        kill "$BACKEND_PID" 2>/dev/null || true
    fi
    if [ -n "$FRONTEND_PID" ]; then
        kill "$FRONTEND_PID" 2>/dev/null || true
    fi
    pkill -P $$ 2>/dev/null || true
    echo "Lumina AI shutdown complete."
    exit 0
}

trap cleanup EXIT SIGINT SIGTERM

echo "=========================================="
echo "         Starting Lumina AI Stack         "
echo "=========================================="

# Automatically free ports 8005 and 5173 if previously occupied
fuser -k 8005/tcp 2>/dev/null || true
fuser -k 5173/tcp 2>/dev/null || true
sleep 1

export VITE_API_URL="http://127.0.0.1:8005"

# Start Backend Server
echo "[1/2] Starting FastAPI Backend on http://127.0.0.1:8005 ..."
cd "$ROOT_DIR/backend"
if [ -f "$ROOT_DIR/backend/venv/bin/uvicorn" ]; then
    "$ROOT_DIR/backend/venv/bin/uvicorn" app.main:app --reload --host 0.0.0.0 --port 8005 &
elif [ -f "$HOME/.local/bin/uvicorn" ]; then
    "$HOME/.local/bin/uvicorn" app.main:app --reload --host 0.0.0.0 --port 8005 &
else
    python3 -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8005 &
fi
BACKEND_PID=$!

# Start Frontend Server
echo "[2/2] Starting Vite Frontend on http://localhost:5173 ..."
cd "$ROOT_DIR/frontend"
VITE_API_URL="http://127.0.0.1:8005" npm run dev &
FRONTEND_PID=$!

echo ""
echo "=========================================="
echo " Lumina AI is running!"
echo " - Frontend:     http://localhost:5173"
echo " - Backend API:  http://127.0.0.1:8005"
echo " - Swagger Docs: http://127.0.0.1:8005/docs"
echo " Press Ctrl+C to stop both servers."
echo "=========================================="

# Wait for background processes
wait $BACKEND_PID $FRONTEND_PID
