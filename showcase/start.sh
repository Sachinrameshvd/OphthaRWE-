#!/usr/bin/env bash
set -e

cd "$(dirname "$0")"

echo "=========================================================="
echo "👁️  OphthaPRO (IRIS-RWE) - Interactive 3D Showcase"
echo "=========================================================="
echo "Port: 5176"
echo "Target URL: http://localhost:5176"
echo "=========================================================="

npx vite --port 5176

