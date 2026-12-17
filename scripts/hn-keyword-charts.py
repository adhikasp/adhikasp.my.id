# /// script
# requires-python = ">=3.11"
# dependencies = ["matplotlib", "pandas", "pyarrow"]
# ///
"""Charts for the HN keyword trends post.

Usage: uv run scripts/hn-keyword-charts.py <keywords-data-dir> <outdir>
Inputs: kw_monthly.parquet, kw_yearly.csv from ~/Workspace/hn-analysis/keywords.
5.2 in wide so text stays readable on a 390 px phone; title + short labels + big direct
numbers only, no explanatory sentences in the image (Adhika, 2026-11-18).
"""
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
m = pd.read_parquet(f"{SRC}/kw_monthly.parquet")
m["year"] = m["year"].astype(int); m["month"] = m["month"].astype(int)
m["dt"] = m["year"] + (m["month"] - 0.5) / 12
km = m.pivot(index="dt", columns="keyword", values="share").sort_index() * 100
km_s = km.rolling(3, center=True, min_periods=1).mean()
y = pd.read_csv(f"{SRC}/kw_yearly.csv").pivot(index="keyword", columns="year", values="share") * 100

# 1) AI & agents over time ------------------------------------------------
fig, ax = plt.subplots(figsize=(W, 3.25))
fig.subplots_adjust(left=0.09, right=0.82, top=0.80, bottom=0.15)
for k, col, lw in [("AI", ORANGE, 2.5), ("agent/agentic", BLUE, 2.2)]:
    ax.plot(km_s.index, km_s[k], color=col, lw=lw, zorder=3)
    ax.text(2027.02, km_s[k].iloc[-1], f"{km_s[k].iloc[-1]:.1f}%\n{k.replace('agent/agentic', 'agents')}",
            color=col, fontsize=11.5, fontweight="bold", va="center", ha="left", linespacing=1.05)
for x, lab in [(2022.88, "ChatGPT"), (2025.04, "DeepSeek")]:
    ax.axvline(x, color="#d7d7d0", lw=1.0, zorder=1)
    ax.text(x - 0.06, 15.5, lab, ha="right", va="top", fontsize=10, color=MUTED)
ax.set_xlim(2021, 2027.35); ax.set_ylim(0, 16)
ax.set_xticks(range(2021, 2027)); ax.set_xticklabels(range(2021, 2027))
ax.set_yticks([0, 5, 10, 15]); ax.set_yticklabels(["0%", "5%", "10%", "15%"])
ax.set_ylabel("share of HN story titles", fontsize=10, color=INK2, labelpad=8)
ax.yaxis.grid(True, color=GRID, lw=0.8)
for s in ("top", "right", "left"): ax.spines[s].set_visible(False)
ax.spines["bottom"].set_color(GRID)
fig.text(0.035, 0.975, "AI took over HN story titles", fontsize=13.5, fontweight="bold", ha="left", va="top")
fig.text(0.035, 0.928, "share of story titles, 3-month average", fontsize=10, color=MUTED, ha="left", va="top")
fig.savefig(f"{OUT}/hn-keyword-ai.svg", format="svg", metadata={"Date": None})
plt.close(fig)

# 2) five-year movers -----------------------------------------------------
base = y[[2021, 2022]].mean(axis=1); delta = y[2026] - base
risers = [("AI", delta["AI"]), ("agent/agentic", delta["agent/agentic"]), ("Claude", delta["Claude"]),
          ("LLM", delta["LLM"]), ("MCP", delta["MCP"])]
faders = [("COVID", delta["COVID"]), ("Twitter/X", delta["Twitter/X"]), ("crypto", delta["crypto"]),
          ("Bitcoin", delta["Bitcoin"]), ("NFT", delta["NFT"])]

def mover_panel(ax, rows, color, xlim, xticks, xticklabels):
    labels = [r[0] for r in rows][::-1]
    vals = [r[1] for r in rows][::-1]
    ys = list(range(len(vals)))
    ax.barh(ys, vals, height=0.46, color=color, zorder=3)
    for yy, v in zip(ys, vals):
        if v >= 0:
            ax.text(v + 0.25, yy, f"+{v:.1f}", ha="left", va="center", fontsize=11.5, fontweight="bold")
        else:
            ax.text(v - 0.07, yy, f"{v:.1f}".replace("-", "\u2212"), ha="right", va="center", fontsize=11.5, fontweight="bold")
    ax.set_yticks(ys); ax.set_yticklabels(labels, fontsize=10.5)
    ax.set_xlim(*xlim); ax.set_xticks(xticks); ax.set_xticklabels(xticklabels)
    ax.axvline(0, color=GRID, lw=1.1, zorder=1)
    ax.xaxis.grid(True, color=GRID, lw=0.8)
    for s in ("top", "right", "left"): ax.spines[s].set_visible(False)
    ax.spines["bottom"].set_color(GRID)

fig = plt.figure(figsize=(W, 4.55))
ax1 = fig.add_axes([0.275, 0.575, 0.69, 0.255])
ax2 = fig.add_axes([0.275, 0.145, 0.69, 0.255])
mover_panel(ax1, risers, ORANGE, (0, 15.3), [0, 5, 10], ["0", "+5", "+10"])
mover_panel(ax2, faders, BLUE, (-2.05, 0.08), [-1.5, -1.0, -0.5, 0], ["\u22121.5", "\u22121.0", "\u22120.5", "0"])
ax1.set_title("Risers", loc="left", fontsize=11, fontweight="bold", color=ORANGE, pad=8)
ax2.set_title("Faded", loc="left", fontsize=11, fontweight="bold", color=BLUE, pad=8)
ax2.set_xlabel("change in share of titles, percentage points", fontsize=10, color=INK2, labelpad=8)
fig.text(0.035, 0.975, "Five-year keyword moves in HN titles", fontsize=13.5, fontweight="bold", ha="left", va="top")
fig.text(0.035, 0.928, "2026 vs 2021\u201322 average", fontsize=10, color=MUTED, ha="left", va="top")
fig.savefig(f"{OUT}/hn-keyword-movers.svg", format="svg", metadata={"Date": None})
plt.close(fig)

# 3) languages: 2021 vs 2026 dumbbell ------------------------------------
langs = [("Ruby", y.loc["Ruby", 2021], y.loc["Ruby", 2026]),
         ("Zig", y.loc["Zig", 2021], y.loc["Zig", 2026]),
         ("Go", y.loc["Go", 2021], y.loc["Go", 2026]),
         ("TypeScript", y.loc["TypeScript", 2021], y.loc["TypeScript", 2026]),
         ("C++", y.loc["C++", 2021], y.loc["C++", 2026]),
         ("JavaScript", y.loc["JavaScript", 2021], y.loc["JavaScript", 2026]),
         ("Python", y.loc["Python", 2021], y.loc["Python", 2026]),
         ("Rust", y.loc["Rust", 2021], y.loc["Rust", 2026])]
fig, ax = plt.subplots(figsize=(W, 3.85))
fig.subplots_adjust(left=0.24, right=0.97, top=0.80, bottom=0.15)
for i, (name, v21, v26) in enumerate(langs):
    ax.plot([v21, v26], [i, i], color="#cfd3d8", lw=1.9, zorder=2)
    ax.scatter([v21], [i], s=42, color="#b9bec7", zorder=4, linewidth=0)
    ax.scatter([v26], [i], s=66, color=ORANGE, zorder=5, linewidth=0)
    if v26 >= v21:
        ax.text(v26 + 0.03, i, f"{v26:.2f}%", ha="left", va="center", fontsize=10.5, fontweight="bold", color=ORANGE)
    else:
        ax.text(v26 - 0.03, i, f"{v26:.2f}%", ha="right", va="center", fontsize=10.5, fontweight="bold", color=BLUE)
ax.set_yticks(range(len(langs))); ax.set_yticklabels([x[0] for x in langs], fontsize=10.5)
ax.set_xlim(-0.30, 1.37); ax.set_ylim(-0.55, len(langs) - 0.45)
ax.set_xticks([0, 0.5, 1.0]); ax.set_xticklabels(["0%", "0.5%", "1.0%"])
ax.xaxis.grid(True, color=GRID, lw=0.8)
for s in ("top", "right", "left"): ax.spines[s].set_visible(False)
ax.spines["bottom"].set_color(GRID)
fig.text(0.035, 0.975, "Languages in HN story titles", fontsize=13.5, fontweight="bold", ha="left", va="top")
fig.text(0.035, 0.928, "share of titles: grey 2021, orange up, blue down", fontsize=10, color=MUTED, ha="left", va="top")
fig.savefig(f"{OUT}/hn-keyword-languages.svg", format="svg", metadata={"Date": None})
plt.close(fig)

# 4) stacks small multiples ------------------------------------------------
panels = [("React", BLUE), ("Kubernetes", BLUE), ("Docker", BLUE), ("Next.js", BLUE),
          ("Postgres", ORANGE), ("SQLite", ORANGE), ("DuckDB", ORANGE), ("WebAssembly", ORANGE)]
fig, axes = plt.subplots(4, 2, figsize=(W, 5.35))
fig.subplots_adjust(left=0.075, right=0.975, top=0.835, bottom=0.065, hspace=0.72, wspace=0.30)
for ax, (name, col) in zip(axes.flat, panels):
    vals = y.loc[name, [2021, 2022, 2023, 2024, 2025, 2026]].values
    ax.plot(range(2021, 2027), vals, color=col, lw=2.0, zorder=3)
    ax.scatter([2026], [vals[-1]], s=26, color=col, zorder=4, linewidth=0)
    ax.set_title(name, loc="left", fontsize=10.5, fontweight="bold", pad=3, color=INK)
    pct = (vals[-1] - vals[0]) / vals[0] * 100 if vals[0] > 0 else float("nan")
    if name == "DuckDB":
        mult = vals[-1] / vals[0]
        right = f"{vals[-1]:.3f}%  \u00d7{mult:.0f}"
    else:
        sign = "+" if pct >= 0 else "\u2212"
        right = f"{vals[-1]:.2f}%  ({sign}{abs(pct):.0f}%)"
    ax.text(1.0, 1.10, right, transform=ax.transAxes, ha="right", va="bottom",
            fontsize=10, fontweight="bold", color=col)
    ax.set_xlim(2020.85, 2026.25)
    lo = min(vals); hi = max(vals)
    pad = (hi - lo) * 0.25 if hi > lo else max(hi * 0.3, 0.01)
    ax.set_ylim(max(0, lo - pad), hi + pad)
    ax.set_xticks([2021, 2026]); ax.set_xticklabels(["\u201921", "\u201926"], fontsize=10)
    ax.set_yticks([])
    ax.yaxis.grid(False); ax.xaxis.grid(False)
    for s in ("top", "right", "left"): ax.spines[s].set_visible(False)
    ax.spines["bottom"].set_color(GRID)
fig.text(0.035, 0.975, "Stacks in HN story titles, 2021\u20132026", fontsize=13.5, fontweight="bold", ha="left", va="top")
fig.text(0.035, 0.928, "yearly share of story titles, each panel its own scale", fontsize=10, color=MUTED, ha="left", va="top")
fig.savefig(f"{OUT}/hn-keyword-stacks.svg", format="svg", metadata={"Date": None})
plt.close(fig)
print("wrote 4 charts to", OUT)
