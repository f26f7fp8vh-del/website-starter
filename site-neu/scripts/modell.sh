#!/bin/sh
# Blender-Welt bauen und verkleinern (braucht: pip install bpy, Python 3.13)
set -e; cd "$(dirname "$0")/.."; T=$(mktemp -d)
python3.13 blender/welt.py $T/a.glb 2>&1 | grep -E "Error|Traceback" && exit 1
npx gltf-transform weld $T/a.glb $T/b.glb >/dev/null; npx gltf-transform reorder $T/b.glb $T/c.glb >/dev/null
npx gltf-transform quantize $T/c.glb dist/welt.glb --quantize-color 8 --quantize-normal 8 >/dev/null; ls -l dist/welt.glb
