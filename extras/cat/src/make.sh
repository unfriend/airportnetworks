#!/bin/bash
# the whole cat again from its sculpture: make.sh <work folder> [triangles] [pixels] (PY: a Python with numpy, numba, scipy,
# scikit-image, fast-simplification, xatlas, Pillow; BPY: one with Blender's bpy)
set -e; d="$(cd "$(dirname "$0")" && pwd)"; P="${PY:-python3}"
"$P" "$d/model.py" "$1" "${2:-6400}"; "$P" "$d/coat.py" "$1" "$(( ${3:-1024} * 2 ))"; "$P" "$d/pack.py" "$1" "${3:-1024}"
