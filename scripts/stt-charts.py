# /// script
# requires-python = ">=3.11"
# dependencies = ["matplotlib"]
# ///
"""Charts for the voice-note fine-tuning post. Numbers: 100 held-back notes and 40 public clips."""
import matplotlib
matplotlib.use("svg")
import matplotlib.pyplot as plt
from pathlib import Path

plt.rcParams.update({"svg.fonttype": "none", "font.family": ["Inter", "sans-serif"], "font.size": 11})
OUT = Path(__file__).resolve().parent.parent / "static/images"
BG, INK, MUTE, GREY, LIGHT, BLUE = "#fcfcfb", "#1f2430", "#5b6170", "#c3c7d0", "#8fbbee", "#2a78d6"


def grouped(name, title, series, rows, xmax, fmt):
    """series: [(label, colour)]; rows: [(label, [value per series])]."""
    n, bar = len(series), 0.28
    step = n * bar + 0.44
    span = step * len(rows)
    h = 0.72 + 0.92 * span
    fig, ax = plt.subplots(figsize=(5.2, h), facecolor=BG)
    ax.set_facecolor(BG)
    for i, (label, values) in enumerate(rows):
        top = -i * step
        ax.text(0, top - 0.06, label, color=INK, weight="medium", va="top")
        for k, (v, (_, c)) in enumerate(zip(values, series)):
            y = top - 0.44 - k * bar
            ax.barh(y, max(v, xmax * 0.004), height=bar - 0.04, color=c)
            ax.text(v + xmax * 0.015, y, fmt(v, label), color=INK, va="center", weight="bold")
    ax.set_xlim(0, xmax * 1.12)
    ax.set_ylim(-span, 0)
    ax.axis("off")
    fig.subplots_adjust(left=0.03, right=0.98, top=1 - 0.62 / h, bottom=0.04 / h)
    fig.text(0.03, 1 - 0.10 / h, title, color=INK, fontsize=13, weight="bold", va="top")
    x = 0.03
    for t, c in series:
        fig.patches.append(plt.Rectangle((x, 1 - 0.53 / h), 0.022, 0.11 / h, color=c, transform=fig.transFigure))
        fig.text(x + 0.032, 1 - 0.475 / h, t, color=MUTE, va="center")
        x += 0.075 + 0.0175 * len(t)
    fig.savefig(OUT / f"{name}.svg", facecolor=BG)


grouped("stt-finetune-errors", "Words wrong, out of 100",
        [("Original", GREY), ("First round", LIGHT), ("Second round", BLUE)],
        [("My voice notes", [9.9, 6.0, 4.4]), ("Strangers reading sentences", [3.9, 4.5, 4.2])],
        9.9, lambda v, _: f"{v:.1f}")
names = {"kelir": 11, "bagong": 4, "semar": 4, "Claude Code": 4}
grouped("stt-finetune-names", "Times it got the name right",
        [("Original", GREY), ("Fine-tuned", BLUE)],
        [("kelir", [0, 11]), ("bagong", [0, 4]), ("semar", [1, 4]), ("Claude Code", [0, 4])],
        11, lambda v, l: f"{v} of {names[l]}")
