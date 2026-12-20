#!/bin/bash
# Runs the HillTOP platform privately on this Mac at http://localhost:8080
cd "$(dirname "$0")"
echo "HillTOP is running at http://localhost:8080  (keep this window open; close it to stop)"
(sleep 1; open "http://localhost:8080") &
python3 -m http.server 8080 --bind 127.0.0.1
