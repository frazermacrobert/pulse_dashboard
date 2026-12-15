"""Shrink an Artlist (Tripo) GLB for the browser.

Usage: python3 tools/compact_glb.py in.glb out.glb [colour_px] [normal_px]

Keeps the mesh as is, re-encodes the base colour as JPEG at colour_px,
the normal map as JPEG at normal_px, and drops the metal/roughness map
(felt and wood are matte, so the game sets roughness itself).
"""
import io, json, struct, sys
from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
CPX = int(sys.argv[3]) if len(sys.argv) > 3 else 1024
NPX = int(sys.argv[4]) if len(sys.argv) > 4 else 512

d = open(src, 'rb').read()
jl = struct.unpack('<I', d[12:16])[0]
j = json.loads(d[20:20 + jl])
b0 = 20 + jl + 8
bin_ = d[b0:b0 + struct.unpack('<I', d[20 + jl:24 + jl])[0]]

def view(i):
    v = j['bufferViews'][i]
    o = v.get('byteOffset', 0)
    return bin_[o:o + v['byteLength']]

mat = j['materials'][0]
pbr = mat['pbrMetallicRoughness']
tex_img = lambda t: j['textures'][t]['source']
col_i = tex_img(pbr['baseColorTexture']['index'])
nrm_i = tex_img(mat['normalTexture']['index']) if 'normalTexture' in mat else None

def jpg(img_i, px, q):
    im = Image.open(io.BytesIO(view(j['images'][img_i]['bufferView']))).convert('RGB')
    im = im.resize((px, px), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=q, optimize=True); return b.getvalue()

out_bin = bytearray(); views = []
def push(data):
    while len(out_bin) % 4: out_bin.append(0)
    views.append({'buffer': 0, 'byteOffset': len(out_bin), 'byteLength': len(data)})
    out_bin.extend(data); return len(views) - 1

# geometry views, accessors keep their order
remap = {}
for a in j['accessors']:
    bv = a['bufferView']
    if bv not in remap:
        remap[bv] = push(view(bv))
        tgt = j['bufferViews'][bv].get('target')
        if tgt: views[-1]['target'] = tgt
    a['bufferView'] = remap[bv]

images = [{'mimeType': 'image/jpeg', 'bufferView': push(jpg(col_i, CPX, 84))}]
textures = [{'source': 0, 'sampler': 0}]
mat2 = {'name': mat.get('name', 'm'), 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0.0, 'roughnessFactor': 0.92}}
if nrm_i is not None:
    images.append({'mimeType': 'image/jpeg', 'bufferView': push(jpg(nrm_i, NPX, 88))})
    textures.append({'source': 1, 'sampler': 0})
    mat2['normalTexture'] = {'index': 1, 'scale': 1.0}

j.update(bufferViews=views, images=images, textures=textures, materials=[mat2],
         samplers=[{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071}])
j['buffers'] = [{'byteLength': len(out_bin)}]
while len(out_bin) % 4: out_bin.append(0)
js = json.dumps(j, separators=(',', ':')).encode()
js += b' ' * (-len(js) % 4)
total = 12 + 8 + len(js) + 8 + len(out_bin)
with open(dst, 'wb') as f:
    f.write(struct.pack('<III', 0x46546C67, 2, total))
    f.write(struct.pack('<II', len(js), 0x4E4F534A)); f.write(js)
    f.write(struct.pack('<II', len(out_bin), 0x004E4942)); f.write(out_bin)
print(dst, total)
