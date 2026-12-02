"""Build an offline copy of the demo for presenting without internet.

Run from this folder:  python3 build_offline.py
Output: offline/index.html plus offline/music/. Copy the whole offline folder to the
demo laptop and open index.html in Chrome or Edge.
"""
import base64, pathlib, re, shutil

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

page = ('<!doctype html>\n<html lang="en-GB">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
        '</head>\n<body style="margin:0">\n' + out + '\n</body>\n</html>\n')

dest = here / "offline"
dest.mkdir(exist_ok=True)
(dest / "index.html").write_text(page, encoding="utf-8")
shutil.copytree(here / "music", dest / "music", dirs_exist_ok=True)
print(f"Wrote {dest / 'index.html'} ({len(page) // 1024} KB) and copied music/")
