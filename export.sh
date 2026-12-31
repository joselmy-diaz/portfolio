#!/bin/sh
# Deja en site/ la web lista para subir a cualquier servidor de archivos.
set -e
cd "$(dirname "$0")"
kintsugictl web main.pz --export site --with assets

# La barra de arriba también se esconde al bajar con el dedo (scroll.js).
cp scroll.js site/scroll.js
sed -i 's|</style>|&<script type="module" src="scroll.js"></script>|' site/index.html
grep -q 'src="scroll.js"' site/index.html || { echo "❌ export.sh: no se pudo poner scroll.js en site/index.html" >&2; exit 1; }

# Las direcciones de las dos webs anteriores (joselmy y portfolio) llevan a su página de ahora.
move() {
    mkdir -p "site/$1"
    up=$(echo "$1" | sed 's|[^/][^/]*|..|g')
    echo "<!doctype html><meta charset=\"utf-8\"><meta http-equiv=\"refresh\" content=\"0;url=$up/#/$2\"><a href=\"$up/#/$2\">$2</a>" > "site/$1/index.html"
}
for page in en es en/electrician es/electrician; do move "$page" "$page"; done
for page in projects contact blog; do move "$page" "es/$page"; done
for page in blog/rio_cola_de_pato blog/ejemplo-mdx; do move "$page" es/blog; done   # artículos retirados
