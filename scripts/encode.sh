#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
frames=${FRAMES:-/workspace/scratch/film7}
mkdir -p reports/phase-7
ffmpeg -hide_banner -loglevel error -y -framerate 24 -i "$frames/%04d.jpg" \
  -f f32le -ar 48000 -ac 2 -i "$frames/sound.f32" \
  -vf 'scale=in_range=full:out_range=tv,format=yuv420p,fade=in:d=0.32,fade=out:st=23.56:d=0.44' \
  -af 'volume=10dB,afade=in:d=0.3,afade=out:st=23.5:d=0.5' \
  -c:v libx264 -threads 3 -crf 16 -preset medium -c:a aac -b:a 192k -movflags +faststart \
  reports/phase-7/morning-walk.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration,channels \
  reports/phase-7/morning-walk.mp4
