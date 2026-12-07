# The meme set: from a scrape of Know Your Meme to the studio's Data network

The tools in this folder make the meme set (step 17): the network of Know Your Meme's entries, their hubs and their pictures,
from the owner's scrape (the scraper's list `nodesALL.json`, its raw pages and its pictures, as ZIPs from the owner's
Drive). What each tool does, byte by byte, and the numbers of the full run: `tools/nets/SPEC.md`, "The meme set".

**No data in the repository.** Not the list, a page, a picture, a fingerprint, a layout nor a table made from them; every
tool refuses an output folder inside the repository. Keep everything below in one folder outside it (`<work>` here).

## Setup (once)

1. Node 22 (no packages) and, for the conversion, Playwright with Chromium (as `tools/nets/convert.mjs` needs).

2. For the picture fingerprints and the maps in 3D: Python 3.10 or newer with PyTorch for the CPU, transformers (CLIP),
   umap-learn and Pillow, in a virtual environment outside the repository (about 1.4 GB):

   ```sh
   python3 -m venv ~/memes/venv
   ~/memes/venv/bin/pip install torch --index-url https://download.pytorch.org/whl/cpu
   ~/memes/venv/bin/pip install transformers pillow numpy umap-learn safetensors
   ```

   PyTorch's own CPU index gives the 200 MB CPU build; the default one from PyPI brings several GB of CUDA libraries a
   machine without a graphics card never uses. Tried with torch 2.15.0+cpu, transformers 5.26.0, umap-learn 0.6.0,
   Pillow 13.0.0, numpy 2.5.5 on Python 3.13 (7 December 2026).

3. The model, CLIP ViT-B/32 (`openai/clip-vit-base-patch32`, open weights, about 600 MB), comes from Hugging Face by
   itself at the first `embed` into `~/memes/hf` (the variable `HF_HOME` names another folder).

Run the Python script with `-I -B` (isolated: nothing is imported from the folder of the untrusted pictures; no
`__pycache__` written).

## The whole run

With the ZIPs in `<zips>` (`rawHtml.zip`, `images.zip`, `imagesSmall.zip`), the list as `<dl>/nodesALL.json`, and pages
fetched later (today's pages of a few entries, `<id>.html`, with their pictures in `images/`) in `<later>`. Times on this
machine (4 cloud cores shared with other work, at most 2 kept busy):

```sh
# 1. the picture fingerprints: CLIP's 512 numbers a picture, the small picture of every entry (about 21 minutes for
#    29,612; resumable: run it again until it says all are done)
~/memes/venv/bin/python -I -B tools/nets/memes/embed.py embed --images <zips>/imagesSmall.zip --out <work>/fp/clip --seconds 540

# 2. the tables, with the looks links from the fingerprints and every picture copied (about 4.5 minutes; the small
#    picture where the large one is cut short or over 50 megapixels, which the report names)
node tools/nets/memes/build.mjs --list <dl>/nodesALL.json --pages <zips>/rawHtml.zip --later <later> \
  --images <later>/images --images <zips>/images.zip --images <zips>/imagesSmall.zip \
  --looks <work>/fp/clip.f32 --drop-tags lonely --copy-images --out <work>/tables

# 3. the five layouts and the set's folder (about 1.5 minutes; resumable, --redo <step> makes one again)
node tools/nets/memes/layouts.mjs --tables <work>/tables --fp <work>/fp/clip.f32 --work <work>/work --out <work>/set

# 4. the pack, its picture pages and bundles (about 6 minutes; resumable with --cache: run it again until it says made)
node tools/nets/convert.mjs <work>/set --out <work>/pack --workers 2 --cache <work>/conv-cache --seconds 540

# 5. a look: serve the repository's folder with the pack reachable, then open tools/nets/view.html?set=<pack's address>/
#    (keys 1 to 5 the layouts)
```

Which picture the fingerprints read: the small one (200 x 200) of every entry. It exists for all 29,612 pictures (the
full one for only 15,578 entries), so the main set and the extra set are measured alike, and it is KYM's square crop of the
picture's middle, which is what CLIP looks at anyway (its input is the middle square at 224 px). The pack's thumbnails and
512-pixel pictures come from the full picture where there is one, else the small one.

## To the relay

The set goes into a scene on the relay as the studio's Upload pane would put it (`docs/agents/studio.md`, "Data
network"): `data/memes/` (`net.bin`, `pages/page-NN.bin`, `big/big-NN.bin`) and its tables under
`originals/data/memes/` (`nodes.tsv`, `edges.tsv`, `config.json`, `data_description.txt`: the relay takes `.tsv`, `.json`
and `.txt` only there). Each bundle is under 256 MB, below the relay's `--max-upload` (512 MB unless set lower). Two ways:

- **From a laptop**, the studio's Upload pane: drop `<work>/set` (the tables with the layouts and `img/`) and *Convert and
  upload*; it converts again in the page (the same conversion, about the same time) and places the network.
- **A scene folder sent as it is**, `node tools/studio/push.mjs <scene folder> <relay> --as <scene>`: the folder holds the
  pack made here in that shape (`<scene>/data/memes/...` and `<scene>/originals/data/memes/...`; hard links will do), then
  *Place it* in the studio (Add list, *Data networks*, `data/memes`). The relay's password is typed at push.mjs's hidden
  prompt (or taken from `COLLAB_TOKEN`); it goes only into the Authorization header, never into a file, a log line, an
  address or this folder's notes. From a cloud session, the one way without the password in sight: the relay's password
  saved as the session's network secret for the relay's host (the session's credential form; its proxy adds the
  Authorization header to every request to that host, so the relay never answers 401 and push.mjs never asks), and
  push.mjs run with `NODE_USE_ENV_PROXY=1` (Node's own fetch reads the proxy only so). The owner's call, never a password
  on a command line.

## The tools

- `page.mjs` - one page read (the scrape's markup and today's).
- `build.mjs` - the tables (`nodes.tsv`, `edges.tsv`), the report, the pictures copied.
- `tags.mjs` - the tag links and the rules against tags that are usernames.
- `looks.mjs` - the fingerprints read and each picture's 5 nearest (two worker threads).
- `embed.py` - the fingerprints (`embed`), UMAP in 3D (`umap`), the nearest of another set (`near`).
- `layouts.mjs` - the five layouts and the set's folder for the converter.
- `test.mjs <sample folder> [<today's pages>]` - the tests (no data in them: the sample is named on the command line).
