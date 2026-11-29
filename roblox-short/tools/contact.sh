set -e
F=$(node tools/shots.mjs $1 2>/dev/null); D=frames_contact_$1; rm -rf $D
node render.js --story $1 --gpu --frames $F --out $D 2>&1 | grep -v "^\s*[0-9]*/" | grep -v "^$" | tail -8
cd $D; i=0; for f in frame_*.png; do mv "$f" "c_$(printf %03d $i).png"; i=$((i+1)); done
ffmpeg -y -hide_banner -loglevel error -i "c_%03d.png" -vf "scale=270:480,tile=11x6" -frames:v 1 ../contact_$1.png && echo ok
