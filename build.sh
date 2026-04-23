#!/usr/bin/env bash
# build.sh — runs during Render's build phase
# Installs Node dependencies AND the yt-dlp binary

set -e  # exit on any error

echo "📦 Installing Node dependencies..."
npm install

echo "🔽 Installing yt-dlp..."
pip install -U yt-dlp

echo "✅ Build complete. yt-dlp version: $(yt-dlp --version)"
