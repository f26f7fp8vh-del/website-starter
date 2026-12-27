#!/bin/sh
# Blender-Modelle bauen und verkleinern (braucht: pip install bpy scikit-image, Python 3.13). Aufruf: sh scripts/modell.sh [welt|figur]
set -e; cd "$(dirname "$0")/.."; T=$(mktemp -d)
for M in ${1:-welt figur}; do
  python3.13 blender/$M.py $T/a.glb > $T/log 2>&1 || { tail -5 $T/log; exit 1; }
  npx gltf-transform weld $T/a.glb $T/b.glb >/dev/null; npx gltf-transform reorder $T/b.glb $T/c.glb >/dev/null
  npx gltf-transform quantize $T/c.glb dist/$M.glb --quantize-color 8 --quantize-normal 8 >/dev/null; ls -l dist/$M.glb
done
