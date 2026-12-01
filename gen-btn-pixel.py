"""Generates assets/btn-pixel.png: a sprite of FRAMES dissolve masks for the pixel-wipe button (alpha = lit pixel).
Each frame is COLS x ROWS cells of CELL px. A cell's threshold is mostly its column (so pixels light up left -> right) plus random jitter
(so the first pixels are scattered near the left rather than a clean edge). Frame k lights every cell whose threshold <= k/(FRAMES-1).
Re-run to change the pattern:  python3 gen-btn-pixel.py [seed]"""
import random, struct, sys, zlib
COLS, ROWS, CELL, FRAMES = 40, 8, 8, 12
random.seed(int(sys.argv[1]) if len(sys.argv) > 1 else 7)
thr = [[min(1.0, 0.62 * (c / (COLS - 1)) + 0.38 * random.random()) for c in range(COLS)] for r in range(ROWS)]
W, H = COLS * CELL, ROWS * CELL * FRAMES
rows = []
for f in range(FRAMES):
    lim = f / (FRAMES - 1)
    for r in range(ROWS):
        line = bytearray()
        for c in range(COLS):
            on = thr[r][c] <= lim + 1e-9
            line += (b"\x00\x00\x00\xff" if on else b"\x00\x00\x00\x00") * CELL
        for _ in range(CELL): rows.append(b"\x00" + bytes(line))
raw = b"".join(rows)
def chunk(t, d): return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", W, H, 8, 6, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")
open("assets/btn-pixel.png", "wb").write(png)
print(f"assets/btn-pixel.png {W}x{H} ({len(png)} bytes)")
