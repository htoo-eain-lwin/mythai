# /// script
# dependencies = ["fonttools", "pillow", "numpy", "scikit-image", "scipy"]
# ///
"""Makes src/data/strokes.json: how each consonant is written. Run `uv run scripts/build-strokes.py` after `npm install`.

Each letter of the looped font is thinned to its centre line, which gives numbered pieces between the points where lines meet.
ORDER then says how a pen goes over them. `uv run scripts/build-strokes.py sheet.png` also draws every letter with arrows, to check by eye."""
import itertools, json, sys, tempfile
from pathlib import Path
import numpy as np
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
from scipy.interpolate import splev, splprep
from scipy.ndimage import gaussian_filter1d
from skimage.morphology import skeletonize

ROOT = Path(__file__).parent.parent
FONT = ROOT / "node_modules/@fontsource/noto-sans-thai-looped/files/noto-sans-thai-looped-thai-100-normal.woff"
SIZE, BOX, FIT = 600, 1000, 720

# The letter, the point to start from, then the pieces in writing order. A piece written twice is gone over again,
# as in the first leg of ค. "|" lifts the pen, "r" turns a loop the other way round, and "s"
# goes a short way along a piece and back.
ORDER = """\
ก 1 0 2
ข 0 0 1 2
ฃ 1 4r 3 2 0
ค 1 3 2 0 0 1
ฅ 1 3 2 0 0 1
ฆ 1 3r 1 0 7 6 7 9 8
ง 0 0 1
จ 0 0 1
ฉ 2 5 6 2 3 0 3 4
ช 0 0 1 2 4
ซ 1 4r 3 2 0 7
ฌ 2 6 4 3 2 1 2 0
ญ 2 6 5 2 3 | 0 0 1
ฎ 2 6 7 4 5 0 2 0 1
ฏ 3 6 4 2 0 1 0 5
ฐ 0 0 1 | 1 2 3 5 6 5 4
ฑ 2 5r 3 0 1 1 2
ฒ 2 4 1 0 2 0 3 6
ณ 4 8 0 2 5 3 4 3 7
ด 0 0 1
ต 0 0 1
ถ 0 2 0 4
ท 1 3 0 1 1 2
ธ 1 0 1
น 0 0 1 2 4 3 4 6
บ 1 3 0 2
ป 1 3 0 2
ผ 0 0 1
ฝ 0 0 1
พ 1 3 0 2
ฟ 1 3 0 2
ภ 0 0 1 2
ม 1 3 0 1 2 1 4
ย 1 3 2 1s 0
ร 1 0 2 4
ล 0 0 1 2 2 3
ว 0 0 1
ศ 1 3 2 0 0 1 4 | 2 5
ษ 1 4 3 0 1 5 | 3 7 2 1 6
ส 1 3 4 5 5 0 2 | 0 1
ห 0 0 1 2 2 3 4 5 4 6
ฬ 2 4 3 0 1 0 2
อ 0 1 0
ฮ 0 0 1 3 2 3 4
"""

with tempfile.NamedTemporaryFile(suffix=".ttf") as file:
    ttf = TTFont(FONT)
    ttf.flavor = None
    ttf.save(file.name)
    font = ImageFont.truetype(file.name, SIZE)


def nb(p,s): return [(p[0]+a,p[1]+b) for a in(-1,0,1) for b in(-1,0,1) if (a or b) and (p[0]+a,p[1]+b) in s]
def graph(ch):
    im=Image.new('L',(900,1100),0); ImageDraw.Draw(im).text((100,150),ch,font=font,fill=255)
    sk=skeletonize(np.array(im)>127); px={(int(x),int(y)) for y,x in zip(*np.where(sk))}
    # drop corner pixels so that chains are thin
    for p in sorted(px):
        n=nb(p,px)
        if len(n)==2 and max(abs(n[0][0]-n[1][0]),abs(n[0][1]-n[1][1]))==1: px.discard(p)
    deg={p:len(nb(p,px)) for p in px}; J={p for p in px if deg[p]>=3}
    # cluster junctions
    cl={}; groups=[]
    for p in J:
        if p in cl: continue
        st=[p]; g=[]; cl[p]=len(groups)
        while st:
            q=st.pop(); g.append(q)
            for r in J:
                if r not in cl and abs(r[0]-q[0])<=2 and abs(r[1]-q[1])<=2: cl[r]=len(groups); st.append(r)
        groups.append(g)
    nodes={i:(sum(a for a,_ in g)/len(g),sum(b for _,b in g)/len(g)) for i,g in enumerate(groups)}
    for p in px:
        if deg[p]==1: cl[p]=len(nodes); nodes[len(nodes)]=p
    seen=set(); edges=[]
    for p,k in list(cl.items()):
        for q in nb(p,px):
            if q in cl:
                if cl[q]!=k and (q,p) not in seen: seen.add((p,q)); edges.append((k,cl[q],[nodes[k],nodes[cl[q]]]))
                continue
            if (p,q) in seen: continue
            path=[p,q]; prev=p; cur=q; seen.add((p,q))
            while cur not in cl:
                n=[r for r in nb(cur,px) if r!=prev and r not in path[-3:]]
                m=[r for r in n if r in cl] or n
                if not m: break
                prev,cur=cur,m[0]; path.append(cur)
            if cur in cl:
                seen.add((cur,path[-2]))
                edges.append((k,cl[cur],[nodes[k]]+path[1:-1]+[nodes[cl[cur]]]))
    return nodes,edges


def heading(p, at_end, k=14):
    p = np.array(p, float)
    v = p[-1] - p[-min(k, len(p))] if at_end else p[min(k, len(p) - 1)] - p[0]
    return v / (np.linalg.norm(v) + 1e-9)


def stroke(edges, start, ids):
    """Joins the pieces. A loop is turned the way that flows best into its neighbours."""
    at, choices = start, []
    for i in ids:
        a, b, p = edges[int(i.rstrip("rs"))]
        if i.endswith("s"):
            assert at in (a, b), f"piece {i} does not start at point {at}"
            out = (p if a == at else p[::-1])[: len(p) // 3]
            choices.append([out + out[::-1]])
        elif a == b:
            choices.append([p, p[::-1]])
        elif a == at:
            choices.append([p])
            at = b
        else:
            assert b == at, f"piece {i} does not start at point {at}"
            choices.append([p[::-1]])
            at = a
    best = list(max(itertools.product(*choices), key=lambda c: sum(float(heading(x, True) @ heading(y, False)) for x, y in zip(c, c[1:]))))
    best = [p[::-1] if i.endswith("r") else p for i, p in zip(ids, best)]
    p = np.array([q for n, part in enumerate(best) for q in (part if n == 0 else part[1:])], float)
    return p


def smooth(p):
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    d, first = np.unique(d, return_index=True)
    p = p[first]
    t = np.arange(0, d[-1], 2.0)
    return np.stack([gaussian_filter1d(np.interp(t, d, p[:, k]), 2.6, mode="nearest") for k in (0, 1)], axis=1)


# The font draws the heads of these letters as a loop with a spike. By hand the line curls out of the loop and over it, like a
# question mark. The points go from the start of the loop to the top of the stem, measured from the stem and the top line.
CURL = [(-8, 69), (-23, 64), (-30, 50), (-25, 36), (-11, 30), (3, 36), (8, 50), (2, 63), (-14, 71), (-38, 70), (-55, 55), (-60, 36), (-52, 16), (-34, 4), (-10, 0), (14, 5), (31, 20), (37, 42), (31, 63), (17, 82), (5, 100), (0, 122)]
NOTCHED = [(-9, 78), (-22, 73), (-28, 60), (-23, 48), (-11, 43), (1, 48), (6, 60), (1, 72), (-14, 80), (-38, 77), (-56, 60), (-60, 38), (-54, 16), (-40, 2), (-27, 2), (-16, 12), (-9, 21), (-1, 12), (10, 2), (24, 6), (34, 22), (37, 42), (31, 64), (17, 84), (5, 102), (0, 124)]
HEADS = {"ข": CURL, "ช": CURL, "ฃ": NOTCHED, "ซ": NOTCHED, "ฆ": NOTCHED, "ฑ": NOTCHED}


def with_head(letter, p):
    high, low = p[:, 1].min(), p[:, 1].max()
    middle = int(np.argmax(p[:, 1] > high + (low - high) * 0.6))
    stem = p[middle, 0]
    # A little larger than in print, to leave room for a finger.
    head = np.array(HEADS[letter], float) * 1.22 + (stem, high)
    curve = np.stack(splev(np.linspace(0, 1, 400), splprep(head.T, s=0)[0]), axis=1)
    rest = p[middle:]
    if letter == "ฑ":
        # The curl leaves no room to go back up the stem, so the line goes from its foot straight to the arch.
        foot = int(np.argmax(rest[:, 1]))
        arch = foot + int(np.argmax(rest[foot:, 0] > stem + 105))
        rest = np.vstack([rest[: foot + 1], rest[arch:]])
    return np.vstack([curve, rest])


def thin_out(p, slack):
    """Drops the points that a straight line passes close enough to anyway."""
    if len(p) < 3:
        return p
    v, q = p[-1] - p[0], p - p[0]
    length = np.linalg.norm(v)
    off = np.abs(v[0] * q[:, 1] - v[1] * q[:, 0]) / length if length > 1e-6 else np.hypot(*q.T)
    i = int(off.argmax())
    return p[[0, -1]] if off[i] < slack else np.vstack([thin_out(p[: i + 1], slack)[:-1], thin_out(p[i:], slack)])


letters = {}
for line in ORDER.split("\n"):
    if line:
        letter, edges = line[0], graph(line[0])[1]
        strokes = [stroke(edges, int(s.split()[0]), s.split()[1:]) for s in line[1:].split("|")]
        if letter in HEADS:
            strokes[0] = with_head(letter, strokes[0])
        letters[letter] = [smooth(s) for s in strokes]

# The two lines that a letter without a tail fills, as บ does.
top, base = (f(letters["บ"][0][:, 1]) for f in (np.min, np.max))
result = {}
for letter, strokes in letters.items():
    points = np.vstack(strokes)
    low, high = points.min(axis=0), points.max(axis=0)
    zoom = FIT / max(high - low)
    move = BOX / 2 - (low + high) / 2 * zoom
    result[letter] = {
        "lines": [round(float(y * zoom + move[1])) for y in (top, base)],
        "strokes": [[int(n) for n in np.rint(thin_out(s * zoom + move, 1.2)).ravel()] for s in strokes],
    }
rows = ",\n".join(f"  {json.dumps(k, ensure_ascii=False)}: {json.dumps(v, separators=(',', ':'))}" for k, v in result.items())
(ROOT / "src/data/strokes.json").write_text(f"{{\n{rows}\n}}\n")
print(len(result), "letters")

if len(sys.argv) > 1:
    cell, columns = 300, 8
    sheet = Image.new("RGB", (cell * columns, cell * 6), "white")
    draw = ImageDraw.Draw(sheet)
    for n, letter in enumerate(result):
        x, y = n % columns * cell, n // columns * cell
        draw.rectangle([x, y, x + cell, y + cell], outline="#ddd")
        for s, flat in enumerate(result[letter]["strokes"]):
            p = np.array(flat, float).reshape(-1, 2) * cell / BOX + (x, y)
            d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
            t = np.arange(0, d[-1], 1.0)
            q = np.stack([np.interp(t, d, p[:, k]) for k in (0, 1)], axis=1)
            for i in range(len(q) - 1):
                f = i / len(q)
                draw.line([*q[i], *q[i + 1]], width=4, fill=(int(30 + 200 * f), 60, int(220 - 190 * f)) if s == 0 else (240, int(150 - 100 * f), 0))
            for i in range(12, len(q) - 5, 38):
                u = q[i + 5] - q[i]
                u /= np.linalg.norm(u) + 1e-9
                w = np.array([-u[1], u[0]])
                draw.polygon([tuple(q[i] + u * 8), tuple(q[i] - u * 3 + w * 5), tuple(q[i] - u * 3 - w * 5)], fill="black")
            draw.ellipse([*(q[0] - 7), *(q[0] + 7)], outline="#0a0", width=3)
    sheet.save(sys.argv[1])
