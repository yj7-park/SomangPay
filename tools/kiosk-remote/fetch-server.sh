#!/usr/bin/env bash
# scrcpy-server v3.3.4를 받아 SHA-256을 확인한다(relay.py의 SERVER_VERSION과 맞출 것).
set -euo pipefail
mkdir -p ~/kiosk-remote
cd ~/kiosk-remote
curl -fsSL -o scrcpy-server-v3.3.4 https://github.com/Genymobile/scrcpy/releases/download/v3.3.4/scrcpy-server-v3.3.4
echo "8588238c9a5a00aa542906b6ec7e6d5541d9ffb9b5d0f6e1bc0e365e2303079e  scrcpy-server-v3.3.4" | sha256sum -c -
[ -x venv/bin/python ] || { python3 -m venv venv && venv/bin/pip install -q websockets; }
