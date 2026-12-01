#!/usr/bin/env bash
# Frames → finished trailers. Run from the repo root after the Blender render:
#   bash video/winter-trailer/assemble.sh
# out/BrainrotCrash-V2-winter-1080p.mp4  — 1920×1080, 30 fps (rendered at 1280×720, Lanczos upscale), score + bloom + grade
# out/BrainrotCrash-V2-winter-vertical.mp4 — 1080×1920 for TikTok / Telegram: the film full-width in the middle over a
#                                             blurred, darkened copy of itself.
set -euo pipefail
D="$(cd "$(dirname "$0")" && pwd)"
F="$D/out/frames/f_%04d.png"
A="$D/out/score.wav"
[ -f "$A" ] || python3 "$D/music.py"
GRADE="format=gbrp,split[a][b];[b]curves=all='0/0 0.55/0.15 1/1',gblur=sigma=14[g];[a][g]blend=all_mode=screen:all_opacity=0.55,\
eq=contrast=1.06:saturation=1.12:gamma=0.98,vignette=angle=PI/5,unsharp=5:5:0.4"
ffmpeg -y -v error -stats -framerate 30 -i "$F" -i "$A" \
  -filter_complex "[0:v]${GRADE},scale=1920:1080:flags=lanczos,format=yuv420p[v]" -map "[v]" -map 1:a \
  -c:v libx264 -preset slow -crf 17 -profile:v high -c:a aac -b:a 256k -shortest -movflags +faststart \
  "$D/out/BrainrotCrash-V2-winter-1080p.mp4"
ffmpeg -y -v error -stats -i "$D/out/BrainrotCrash-V2-winter-1080p.mp4" \
  -filter_complex "[0:v]split[m][b];[b]scale=-2:1920,crop=1080:1920,gblur=sigma=40,eq=brightness=-0.12[bg];\
[m]scale=1080:-2[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,format=yuv420p[v]" -map "[v]" -map 0:a \
  -c:v libx264 -preset slow -crf 18 -c:a copy -movflags +faststart "$D/out/BrainrotCrash-V2-winter-vertical.mp4"
ls -la "$D/out/"*.mp4
