set -e
BASE=${BASE:-https://raw.githubusercontent.com/richardtharakan/Kerasree/4cd6ad3116b78042925b5c0bc2b3d1cac91b6a99}
for f in kerasree-demo.zip farm.html fx.js; do curl -fsSL "$BASE/$f" -o "$f"; done
unzip -oq kerasree-demo.zip 'public/*'
cp farm.html fx.js public/
node patch.cjs
