"""Build an offline copy of the demo for presenting without internet.

Run from this folder:  python3 build_offline.py
Output: offline/index.html plus offline/music/. Copy the whole offline folder to the
demo laptop and open index.html in Chrome or Edge.
"""
import base64, pathlib, re, shutil

USED_GLB = {"memo", "bank", "chair", "reception", "meeting"}  # Artlist models the game loads

here = pathlib.Path(__file__).parent
src = (here / "demo.html").read_text(encoding="utf-8")
three = (here / "vendor" / "three-r128.min.js").read_text(encoding="utf-8")

def font(file, family, weight):
    data = base64.b64encode((here / "vendor" / file).read_bytes()).decode()
    return (f"@font-face{{font-family:'{family}';font-style:normal;font-weight:{weight};"
            f"font-display:swap;src:url(data:font/woff2;base64,{data}) format('woff2')}}")

fonts = "\n".join([
    font("lilita-one-latin-400-normal.woff2", "Lilita One", 400),
    font("nunito-latin-700-normal.woff2", "Nunito", 700),
    font("nunito-latin-800-normal.woff2", "Nunito", 800),
    font("nunito-latin-900-normal.woff2", "Nunito", 900),
])

out = src.replace('<meta charset="utf-8">\n', "", 1)
out = re.sub(r'<link rel="preconnect"[^>]*>\n?', "", out)
out = re.sub(r'<link href="https://fonts.googleapis.com[^>]*>', "<style>\n" + fonts + "\n</style>", out)
cdn = '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>'
assert cdn in out, "three.js script tag not found"
out = out.replace(cdn, "<script>\n" + three + "\n</script>")

# felt puppets: inline the builder, the cast and the fibre textures (file:// pages can't load textures from disk)
felt = here / "assets" / "felt"
tex = {f.name: "data:image/jpeg;base64," + base64.b64encode(f.read_bytes()).decode() for f in sorted(felt.glob("*.jpg"))}
import json
for js in ["puppet.js", "cast.js"]:
    tag = f'<script src="js/{js}"></script>'
    assert tag in out, tag + " not found"
    code = (here / "js" / js).read_text(encoding="utf-8")
    pre = "window.PUPPET_TEX=" + json.dumps(tex) + ";\n" if js == "puppet.js" else ""
    out = out.replace(tag, "<script>\n" + pre + code + "\n</script>")

# Artlist models as a script of data URIs (artifact hosting won't serve .glb, and file:// pages can't fetch them)
glbs = {f.stem: "data:model/gltf-binary;base64," + base64.b64encode(f.read_bytes()).decode()
        for f in sorted((here / "assets" / "artlist").glob("*.glb")) if f.stem in USED_GLB}
models_js = "window.GLB_DATA=" + json.dumps(glbs) + ";\n"
brick = here / "assets" / "brick"
models_js += "window.TEX_DATA=" + json.dumps({f"assets/brick/{f.name}": "data:image/jpeg;base64," + base64.b64encode(f.read_bytes()).decode() for f in sorted(brick.glob("*.jpg"))}) + ";\n"
(here / "assets" / "artlist" / "models.js").write_text(models_js, encoding="utf-8")
for tag, code in [('<script src="vendor/GLTFLoader-r128.js"></script>', (here / "vendor" / "GLTFLoader-r128.js").read_text(encoding="utf-8")),
                  ('<script src="assets/artlist/models.js"></script>', models_js)]:
    assert tag in out, tag + " not found"
    out = out.replace(tag, "<script>\n" + code + "\n</script>")

page = ('<!doctype html>\n<html lang="en-GB">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
        '</head>\n<body style="margin:0">\n' + out + '\n</body>\n</html>\n')

dest = here / "offline"
dest.mkdir(exist_ok=True)
(dest / "index.html").write_text(page, encoding="utf-8")
shutil.copytree(here / "music", dest / "music", dirs_exist_ok=True)
print(f"Wrote {dest / 'index.html'} ({len(page) // 1024} KB) and copied music/")
