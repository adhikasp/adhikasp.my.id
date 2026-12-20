# /// script
# requires-python = ">=3.11"
# dependencies = ["matplotlib"]
# ///
"""Charts for the Rattle vs Rust post. Usage: uv run rattle-charts.py <outdir>
Medians in ms, one pinned core, 20 measured runs (numbers from the post's tables).
5.2 in wide so text stays readable on a 390 px phone. Title + labels + big direct numbers only."""
import sys, logging
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
logging.getLogger("matplotlib.font_manager").setLevel(logging.ERROR)

OUT = sys.argv[1]
SURF = "#fcfcfb"; INK = "#1f2328"; INK2 = "#4b5260"; MUTED = "#6b7280"; GRID = "#ebebe6"
BLUE = "#2a78d6"; ORANGE = "#eb6834"; GREY = "#b9bec7"
plt.rcParams.update({
    "svg.fonttype": "none", "font.family": ["Inter", "Helvetica Neue", "Arial", "sans-serif"],
    "font.size": 10.5, "axes.edgecolor": GRID, "axes.labelcolor": INK2, "xtick.color": INK2,
    "ytick.color": INK2, "axes.facecolor": SURF, "figure.facecolor": SURF, "text.color": INK,
    "xtick.major.size": 0, "ytick.major.size": 0, "xtick.major.pad": 6,
})
W = 5.2


def finish(fig, ax, title, name):
    fig.text(0.055, 1 - 0.16 / fig.get_figheight(), title, fontsize=13.5, fontweight="bold",
             color=INK, ha="left", va="top")
    for s in ("top", "right", "left"):
        ax.spines[s].set_visible(False)
    fig.savefig(f"{OUT}/{name}", format="svg", metadata={"Date": None})
    plt.close(fig)


# 1) the tweet's benchmark: BFS on a maze --------------------------------------
rows = [("Rust, musl", 262, GREY), ("Rust, glibc", 161, BLUE), ("Rattle", 142, ORANGE)]
fig, ax = plt.subplots(figsize=(W, 2.1))
fig.subplots_adjust(left=0.27, right=0.97, top=0.76, bottom=0.08)
for i, (label, v, colour) in enumerate(rows[::-1]):
    ax.barh(i, v, height=0.58, color=colour, zorder=3)
    ax.text(v + 6, i, f"{v} ms", va="center", fontsize=11.5, fontweight="bold", color=INK)
ax.set_yticks(range(len(rows)))
ax.set_yticklabels([r[0] for r in rows[::-1]], fontsize=11)
ax.set_xlim(0, 330)
ax.get_xaxis().set_visible(False)
ax.set_ylim(-0.55, len(rows) - 0.45)
finish(fig, ax, "Maze BFS, 250,000 solves", "rattle-bfs.svg")


def grouped(title, name, cats, rust, rattle, rust_label, rattle_label, ymax):
    fig, ax = plt.subplots(figsize=(W, 2.9))
    fig.subplots_adjust(left=0.03, right=0.97, top=0.80, bottom=0.12)
    bw = 0.34
    for i in range(len(cats)):
        ax.bar(i - bw / 2, rust[i], width=bw, color=BLUE, zorder=3)
        ax.bar(i + bw / 2, rattle[i], width=bw, color=ORANGE, zorder=3)
        ax.text(i - bw / 2, rust[i] + ymax * 0.02, f"{rust[i]}", ha="center", fontsize=11,
                fontweight="bold", color=INK)
        ax.text(i + bw / 2, rattle[i] + ymax * 0.02, f"{rattle[i]}", ha="center", fontsize=11,
                fontweight="bold", color=INK)
    ax.set_xticks(range(len(cats)))
    ax.set_xticklabels(cats, fontsize=11)
    ax.set_xlim(-0.6, len(cats) - 0.4)
    ax.set_ylim(0, ymax)
    ax.get_yaxis().set_visible(False)
    ax.text(0.99, 1.03, rattle_label, transform=ax.transAxes, ha="right", color=ORANGE,
            fontsize=11, fontweight="bold")
    ax.text(0.99 - 0.095 - 0.012 * len(rattle_label), 1.03, rust_label, transform=ax.transAxes,
            ha="right", color=BLUE, fontsize=11, fontweight="bold")
    finish(fig, ax, title, name)


cats = ["wordfreq", "logstats", "csvagg"]
# 2) naive first versions (Rust with std's default hasher) ---------------------------
grouped("First versions, ms", "rattle-naive.svg", cats, [348, 523, 362], [252, 384, 292],
        "Rust", "Rattle", 600)
# 3) after hand tuning ---------------------------------------------------------------
grouped("Hand-tuned, ms", "rattle-tuned.svg", cats, [151, 154, 102], [134, 131, 95],
        "Rust", "Rattle", 185)
print("ok")
