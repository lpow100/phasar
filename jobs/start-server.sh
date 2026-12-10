#!/bin/bash

cd /home/logan/phasar
git pull origin main
cloudflared tunnel --config ~/.cloudflared/config.yml run & npm run host & echo "Starting server!"