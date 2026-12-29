# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "pillow>=11.3"]
# ///
"""Choose a paper for every post from the colours in its picture, into data/plates.toml.

  uv run scripts/plates.py           add the posts that have no paper yet; the rest keep theirs
  uv run scripts/plates.py --all     choose again for every post
  uv run scripts/plates.py --check   change nothing; exit 1 if a post has no paper
  uv run scripts/plates.py --next    before drawing a new picture: the papers used least, with the ink to ask for

The papers are the --paper-* colours in assets/css/look.css. A picture fits a paper that has the hue of one of its
main inks. Posts next to each other never get papers that look alike.
A picture listed under [ground] in data/heroes.toml brings its own colour and gets no entry here."""
import html, re, subprocess, sys, tempfile, tomllib
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data/plates.toml"
MAIN_INK = .25   # share of the coloured ink a hue needs before the paper may follow it
ALIKE = .045     # OKLab distance under which two papers read as the same one
INK = {"sky": "#008fd2", "cornflower": "#2a78d6", "mist": "#6c78e9", "aqua": "#00999b", "mint": "#00a063", "sage": "#789300", "butter": "#e2b916",
       "sand": "#f6ae21", "apricot": "#e48e17", "peach": "#d36000", "coral": "#e24a40", "pink": "#d54995", "lilac": "#9d62e3"}   # main ink for a picture on that paper
M1 = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]])
M2 = np.array([[.2104542553, .793617785, -.0040720468], [1.9779984951, -2.428592205, .4505937099], [.0259040371, .7827717662, -.808675766]])


def oklab(rgb):
    c = np.asarray(rgb, float) / 255
    return np.cbrt(np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4) @ M1.T) @ M2.T


def of_hex(h):
    return oklab([int(h[i:i + 2], 16) for i in (1, 3, 5)])


def hue(lab):
    return np.degrees(np.arctan2(lab[..., 2], lab[..., 1])) % 360


def apart(a, b):
    return abs((a - b + 180) % 360 - 180)


def inks(file):
    """[(hue, share)] of the picture's coloured inks, biggest first; [] for a grey picture."""
    im = Image.open(file).convert("RGBA")   # a sticker is transparent around the drawing
    lab = oklab(np.asarray(Image.alpha_composite(Image.new("RGBA", im.size, "white"), im).convert("RGB")).reshape(-1, 3))
    chroma = np.hypot(lab[:, 1], lab[:, 2])
    m = chroma > .06
    if m.mean() < .002:
        return []
    left = np.bincount(hue(lab[m]).astype(int) % 360, weights=chroma[m], minlength=360)
    total, found = left.sum(), []
    bell = np.exp(-.5 * (np.arange(-30, 31) / 8) ** 2)
    while len(found) < 4:
        top = int(np.convolve(np.r_[left[-30:], left, left[:30]], bell, "valid").argmax())
        near = (top + np.arange(-20, 21)) % 360
        share = left[near].sum() / total
        if share < .12:
            break
        found.append((top, float(share)))
        left[near] = 0
    return found


def posts():
    """[(path, picture file or None, own ground or None)] in home page order, read from a build with drafts."""
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(["mise", "x", "hugo@0.172.3", "--", "hugo", "-D", "-F", "--quiet", "-d", tmp], cwd=ROOT, check=True)
        pages = [Path(tmp, "index.html"), *sorted(Path(tmp, "page").glob("*/index.html"), key=lambda p: int(p.parent.name) if p.parent.name.isdigit() else 0)]
        rows, seen = [], set()
        for page in pages:
            for li in re.findall(r'<li[^>]*class="?plate.*?</li>', page.read_text(), re.S):
                path = re.sub(r"https?://[^/]+", "", html.unescape(re.search(r'<h2.*?href="?([^" >]+)', li, re.S)[1]))
                if path in seen:
                    continue
                seen.add(path)
                img = re.search(r'<img[^>]*?\ssrc="?([^" >?]+)', li)
                own = re.search(r"--plate:light-dark\((#\w{6})", li)
                rows.append((path, inks(Path(tmp, re.sub(r"https?://[^/]+/|^/", "", img[1]))) if img else None, own and own[1]))
        return rows


def mismatch(ink, paper):
    """Degrees between the paper and the nearest main ink, plus a little for following a smaller one."""
    if not ink:
        return 0
    return min(apart(h, hue(paper)) + 12 * (ink[0][1] - s) for i, (h, s) in enumerate(ink) if i == 0 or s >= MAIN_INK)


def choose(rows, papers, keep):
    """{path: paper name}. Oldest first, so a new post never changes an old one."""
    rows = rows[::-1]
    got = {p: keep[p] for p, _, own in rows if not own and keep.get(p) in papers}
    colour = lambda i: None if not 0 <= i < len(rows) else of_hex(rows[i][2]) if rows[i][2] else papers.get(got.get(rows[i][0]))
    for i, (path, ink, own) in enumerate(rows):
        if own or path in got:
            continue
        uses = list(got.values())
        def cost(name):
            c = mismatch(ink, papers[name]) + .8 * uses.count(name)
            for step, price in ((1, 100), (2, 25), (3, 8)):
                for j in (i - step, i + step):
                    if colour(j) is not None and np.linalg.norm(colour(j) - papers[name]) < ALIKE:
                        c += price
            return c
        got[path] = min(papers, key=cost)
    return got


def main():
    papers = {n: of_hex(h) for n, h in re.findall(r"--paper-(\w+): light-dark\((#\w{6})", (ROOT / "assets/css/look.css").read_text())}
    keep = {} if "--all" in sys.argv or not OUT.exists() else tomllib.loads(OUT.read_text())
    rows = posts()
    if "--check" in sys.argv:
        missing = [p for p, _, own in rows if not own and keep.get(p) not in papers]
        print("\n".join(missing) or "every post has a paper")
        sys.exit(bool(missing))
    if "--next" in sys.argv:
        newest = [of_hex(own) if own else papers[keep[p]] for p, _, own in rows[:3] if own or keep.get(p) in papers]
        uses = list(keep.values())
        for n in sorted(papers, key=uses.count):
            if all(np.linalg.norm(papers[n] - c) >= ALIKE for c in newest):
                print(f"{n:11} used {uses.count(n)}x   main ink {INK[n]}")
        return
    got = choose(rows, papers, keep)
    lines = ["# The paper of each post, chosen from its picture by scripts/plates.py. Edit a line to overrule it."]
    here = {path for path, _, _ in rows}
    lines += [f'"{path}" = "{name}"' for path, name in keep.items() if path not in here]  # a draft in another checkout
    for path, ink, own in rows:
        if not own:
            lines.append(f'"{path}" = "{got[path]}"')
            if path not in keep:
                print(f"{got[path]:9} {mismatch(ink, papers[got[path]]):5.0f}°  {path}")
    OUT.write_text("\n".join(lines) + "\n")


if __name__ == "__main__":
    main()
