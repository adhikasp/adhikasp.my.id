# /// script
# requires-python = ">=3.11"
# dependencies = ["matplotlib", "pandas", "pyarrow"]
# ///
"""Charts for the HN search-provider post. Usage: uv run kagi-charts.py <ann_all.parquet> <outdir>
5.2 in wide so text stays readable on a 390 px phone. Title + labels + big direct numbers only,
no explanatory sentences in the image (Adhika, 2026-11-18)."""
import sys, logging
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
logging.getLogger("matplotlib.font_manager").setLevel(logging.ERROR)

SRC, OUT = sys.argv[1], sys.argv[2]
SURF = "#fcfcfb"; INK = "#1f2328"; INK2 = "#4b5260"; MUTED = "#6b7280"; GRID = "#ebebe6"
BLUE = "#2a78d6"; ORANGE = "#eb6834"; AQUA = "#1baf7a"; MAGENTA = "#e87ba4"; GREY = "#b9bec7"
plt.rcParams.update({
    "svg.fonttype": "none", "font.family": ["Inter", "Helvetica Neue", "Arial", "sans-serif"],
    "font.size": 10.5, "axes.edgecolor": GRID, "axes.labelcolor": INK2, "xtick.color": INK2,
    "ytick.color": INK2, "axes.facecolor": SURF, "figure.facecolor": SURF, "text.color": INK,
    "xtick.major.size": 0, "ytick.major.size": 0, "xtick.major.pad": 6,
})
W = 5.2
d = pd.read_parquet(SRC)
r = d[d.relevant >= 0.7].copy()
op = r[r.stance.isin(["for", "against", "mixed"])].copy()
op["yr"] = pd.to_datetime(op.ts, unit="s").dt.year


def net(g):
    return (g.stance == "for").sum() - (g.stance == "against").sum()


def finish(fig, ax, title, name):
    fig.text(0.055, 1 - 0.16 / fig.get_figheight(), title, fontsize=13.5, fontweight="bold",
             color=INK, ha="left", va="top")
    for s in ("top", "right", "left"):
        ax.spines[s].set_visible(False)
    fig.savefig(f"{OUT}/{name}", format="svg", metadata={"Date": None})
    plt.close(fig)


# 1) net sentiment bars ------------------------------------------------------
rows = [("Marginalia", "marginalia"), ("SearXNG", "searx"), ("Kagi", "kagi"), ("Brave", "brave"),
        ("Perplexity", "perplexity"), ("DuckDuckGo", "duckduckgo"), ("Bing", "bing"), ("Google", "google")]
vals = []
for label, b in rows:
    g = op[op.brand == b]
    vals.append((label, net(g) / len(g), len(g)))
vals.sort(key=lambda x: x[1])
fig, ax = plt.subplots(figsize=(W, 3.4))
fig.subplots_adjust(left=0.30, right=0.97, top=0.84, bottom=0.14)
for i, (label, v, n) in enumerate(vals):
    colour = ORANGE if label == "Kagi" else (BLUE if v >= 0 else GREY)
    ax.barh(i, v, height=0.55, color=colour, zorder=3)
    tx = v + (0.015 if v >= 0 else -0.03)
    ax.text(tx, i, f"{v:+.2f}".replace("-", "\u2212"), va="center",
            ha="left" if v >= 0 else "right", fontsize=11.5, fontweight="bold", color=INK)
ax.set_yticks(range(len(vals)))
ax.set_yticklabels([v[0] for v in vals], fontsize=10.5)
ax.axvline(0, color=GRID, lw=1.2, zorder=1)
ax.set_xlim(-0.52, 0.88)
ax.set_xticks([-0.4, -0.2, 0, 0.2, 0.4, 0.6])
ax.set_xticklabels(["\u22120.4", "\u22120.2", "0", "+0.2", "+0.4", "+0.6"])
ax.set_ylim(-0.6, len(vals) - 0.4)
finish(fig, ax, "Net sentiment on Hacker News, 2015\u20132026", "hn-search-net.svg")

# 2) Kagi vs Google over time ------------------------------------------------
fig, ax = plt.subplots(figsize=(W, 3.2))
fig.subplots_adjust(left=0.13, right=0.97, top=0.84, bottom=0.14)
series = [("Kagi", "kagi", ORANGE), ("Google", "google", BLUE)]
years = list(range(2022, 2027))
for label, b, colour in series:
    g = op[(op.brand == b) & op.yr.isin(years)]
    xs, ys = [], []
    for y in years:
        gy = g[g.yr == y]
        if len(gy) >= 40:
            xs.append(y); ys.append(net(gy) / len(gy))
    ax.plot(xs, ys, color=colour, lw=2.4, zorder=3, marker="o", markersize=4.5)
    ax.text(xs[-1] + 0.08, ys[-1], label, color=colour, fontsize=11, fontweight="bold", va="center")
ax.set_xticks(years); ax.set_xlim(2021.78, 2026.95)
ax.set_yticks([-0.4, -0.2, 0, 0.2, 0.4, 0.6])
ax.set_yticklabels(["\u22120.4", "\u22120.2", "0", "+0.2", "+0.4", "+0.6"])
ax.axhline(0, color=GRID, lw=1.2, zorder=1)
ax.grid(axis="y", color=GRID, lw=0.8, zorder=0)
ax.set_axisbelow(True)
finish(fig, ax, "The gap never closes", "hn-search-time.svg")

# 3) Google: verb vs product -------------------------------------------------
verb = int((d.brand == "google").sum())
prod = int(((d.brand == "google") & (d.relevant >= 0.7)).sum())
kverb = int((d.brand == "kagi").sum())
kprod = int(((d.brand == "kagi") & (d.relevant >= 0.7)).sum())
fig, ax = plt.subplots(figsize=(W, 2.5))
fig.subplots_adjust(left=0.03, right=0.97, top=0.78, bottom=0.12)
labels = ["Google", "Kagi"]
allc = [verb, kverb]; relc = [prod, kprod]
x = [0, 1]; bw = 0.32
ax.bar([i - bw / 2 for i in x], allc, width=bw, color=GREY, zorder=3)
ax.bar([i + bw / 2 for i in x], relc, width=bw, color=BLUE, zorder=3)
for i in x:
    ax.text(i - bw / 2, allc[i] + 1200, f"{allc[i]:,}", ha="center", fontsize=11.5,
            fontweight="bold", color=INK)
    ax.text(i + bw / 2, relc[i] + 1200, f"{relc[i]:,}", ha="center", fontsize=11.5,
            fontweight="bold", color=INK)
ax.set_xticks(x); ax.set_xticklabels(labels, fontsize=11)
ax.set_xlim(-0.6, 1.6); ax.set_ylim(0, allc[0] * 1.30)
ax.get_yaxis().set_visible(False)
ax.text(-0.17, allc[0] * 1.16, "the word", ha="center", color=MUTED, fontsize=9.5)
ax.text(0.17, allc[0] * 1.16, "the engine", ha="center", color=BLUE, fontsize=9.5, fontweight="bold")
finish(fig, ax, "Same name, different word", "hn-search-verb.svg")

# 4) what Kagi's comments are about ------------------------------------------
aspects = [("price", "price"), ("results", "results"), ("speed_ux", "UX"),
           ("ai", "AI"), ("ads_privacy", "privacy"), ("index", "the index"),
           ("company", "company")]
k = op[op.brand == "kagi"]
g = op[op.brand == "google"]
vals = []
for key, label in aspects:
    vals.append((label, 100 * (k.aspect == key).mean(), 100 * (g.aspect == key).mean()))
vals.sort(key=lambda v: v[1])
fig, ax = plt.subplots(figsize=(W, 3.1))
fig.subplots_adjust(left=0.28, right=0.97, top=0.86, bottom=0.13)
for i, (label, kv, gv) in enumerate(vals):
    ax.barh(i + 0.19, kv, height=0.34, color=ORANGE, zorder=3)
    ax.text(kv + 0.6, i + 0.19, f"{kv:.0f}%", va="center", fontsize=10, fontweight="bold", color=ORANGE)
    ax.barh(i - 0.19, gv, height=0.34, color=BLUE, zorder=3)
    ax.text(gv + 0.6, i - 0.19, f"{gv:.0f}%", va="center", fontsize=10, fontweight="bold", color=BLUE)
ax.set_yticks(range(len(vals)))
ax.set_yticklabels([v[0] for v in vals], fontsize=10.5)
ax.set_xlim(0, 70); ax.set_xticks([0, 20, 40, 60])
ax.set_xticklabels(["0", "20%", "40%", "60%"])
ax.set_ylim(-0.7, len(vals) - 0.3)
ax.text(0.99, 1.02, "Kagi", transform=ax.transAxes, ha="right", color=ORANGE, fontsize=11, fontweight="bold")
ax.text(0.86, 1.02, "Google", transform=ax.transAxes, ha="right", color=BLUE, fontsize=11, fontweight="bold")
finish(fig, ax, "What they talk about", "hn-search-aspects.svg")
print("ok")
