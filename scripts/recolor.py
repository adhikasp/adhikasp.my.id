# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "pillow>=11.3"]
# ///
"""Give the inks of a drawing another colour, so the post can have another paper.

  uv run scripts/recolor.py in.webp                                  list the inks (hue, share)
  uv run scripts/recolor.py in.webp out.webp blue=300 orange=350     move blue to violet and orange to pink
  uv run scripts/recolor.py in.webp out.webp orange=88+.10           gold needs a lighter ink: +.10 lightness
  uv run scripts/recolor.py in.webp out.webp blue=155 --keep-pale    leave pale orange alone (skin, wood)

Hues are OKLCH degrees: red 28, orange 47, amber 68, gold 88, olive 122, green 155, teal 195, blue 255, violet 300,
pink 355. Black lines, greys, shading and the pale paper stay as they are. For drawings only, never photos."""
import re, sys
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
from plates import M1, M2, hue, inks, oklab

GROUPS = {"orange": (47, 10, 78), "green": (140, 100, 163), "teal": (190, 168, 215), "blue": (255, 222, 285), "pink": (350, 325, 368)}  # centre, from, to


def linear(lab):
    return (lab @ np.linalg.inv(M2).T) ** 3 @ np.linalg.inv(M1).T


def fit(L, C, h):
    """sRGB bytes; a colour the screen can't show loses chroma until it can."""
    a = np.radians(h)
    lab = lambda c: np.stack([L, c * np.cos(a), c * np.sin(a)], -1)
    lo, hi = np.zeros_like(C), np.ones_like(C)
    ok = lambda c: ((r := linear(lab(c))) >= -.0005).all(-1) & (r <= 1.0005).all(-1)
    whole = ok(C)
    for _ in range(9):
        mid = (lo + hi) / 2
        good = ok(C * mid)
        lo, hi = np.where(good, mid, lo), np.where(good, hi, mid)
    rgb = linear(lab(C * np.where(whole, 1, lo))).clip(0, 1)
    return (np.where(rgb <= .0031308, rgb * 12.92, 1.055 * rgb ** (1 / 2.4) - .055) * 255).round().astype("uint8")


def recolor(img, moves, keep_pale=False):
    rgb = np.asarray(img.convert("RGB"))
    lab = oklab(rgb.reshape(-1, 3))
    C, h = np.hypot(lab[:, 1], lab[:, 2]), hue(lab)
    dh, dl, touched = np.zeros_like(C), np.zeros_like(C), np.zeros_like(C)
    for name, (target, light) in moves.items():
        mid, lo, hi = GROUPS[name]
        rel = (h - mid + 180) % 360 - 180
        w = np.clip(np.minimum(rel - (lo - mid), (hi - mid) - rel) / 8 + 1, 0, 1)      # 8° soft edge
        w = w * (np.clip((C - .09) / .04, 0, 1) if keep_pale and name == "orange" else np.clip((C - .02) / .02, 0, 1))
        strong = (w > .9) & (C > .08)
        if not strong.any():
            sys.exit(f"no {name} ink here")
        peak = mid + np.average(rel[strong], weights=C[strong])
        dh += w * ((target - peak + 180) % 360 - 180)
        dl += w * light * np.clip(C / .15, 0, 1)
        touched = np.maximum(touched, w)
    out, m = rgb.reshape(-1, 3).copy(), touched > 0
    out[m] = fit((lab[m, 0] + dl[m]).clip(0, 1), C[m], h[m] + dh[m])
    return Image.fromarray(out.reshape(rgb.shape))


def main():
    files = [a for a in sys.argv[1:] if "=" not in a and not a.startswith("--")]
    moves = {m[1]: (float(m[2]), float(m[3] or 0)) for a in sys.argv[1:] if (m := re.fullmatch(r"(\w+)=(\d+)([+-][\d.]+)?", a))}
    if len(files) == 2 and moves:
        recolor(Image.open(files[0]), moves, "--keep-pale" in sys.argv).save(files[1], **({"quality": 65} if files[1].endswith(".avif") else {"quality": 84, "method": 6}))
    print(files[-1], " ".join(f"{h}°:{s:.0%}" for h, s in inks(files[-1])))


if __name__ == "__main__":
    main()
