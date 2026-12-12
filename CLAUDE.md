# CLAUDE.md

## Assets from Poly Haven

When I ask for a texture, a lighting map (HDRI) or a 3D model:

1. Search the Poly Haven API at `https://api.polyhaven.com` (for example `/assets?type=textures`, `/assets?type=hdris` or `/assets?type=models`, then `/info/<id>` and `/files/<id>` for details).
2. Show me the two or three best matches, with their names and preview links, and wait for me to pick one. Don't download anything until I've chosen.
3. Download my pick into the game's assets folder, `lock-your-screen/assets/`, at a sensible size for the browser:
   - textures: 1k or 2k
   - HDRIs: 1k or 2k
   - models: GLB format
4. Wire it into the game (`lock-your-screen/demo.html`), and rebuild the offline copy with `python3 build_offline.py` from `lock-your-screen/`.

Always send the User-Agent header `LockYourScreen-dev` on every request to Poly Haven.

Keep a list of every asset used in `lock-your-screen/assets/CREDITS.md`, with its name, Poly Haven link, author(s), licence (CC0) and where it's used in the game.
