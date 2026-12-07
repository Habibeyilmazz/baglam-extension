"""Dependency-free PNG icons for the extension's native book mark."""
import struct
import zlib
from pathlib import Path

def png(size):
    scale = 4
    n = size * scale
    pixels = []
    for y in range(n):
        row = []
        for x in range(n):
            u, v = x / n, y / n
            color = (16, 31, 43, 255)
            # Two facing pages and their central gutter.
            if .20 < u < .46 and .23 < v < .74 + (.08 * (u - .2) / .26):
                color = (125, 198, 230, 255)
            if .54 < u < .80 and .23 < v < .82 - (.08 * (u - .54) / .26):
                color = (237, 243, 247, 255)
            if .27 < u < .40 and (.35 < v < .38 or .46 < v < .49 or .57 < v < .60):
                color = (16, 31, 43, 255)
            row.append(color)
        pixels.append(row)
    raw = bytearray()
    for y in range(size):
        raw.append(0)
        for x in range(size):
            for c in range(4):
                raw.append(round(sum(pixels[y*scale+dy][x*scale+dx][c] for dy in range(scale) for dx in range(scale)) / scale**2))
    def chunk(kind, data):
        return struct.pack('!I', len(data)) + kind + data + struct.pack('!I', zlib.crc32(kind + data) & 0xffffffff)
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('!IIBBBBB', size, size, 8, 6, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw)) + chunk(b'IEND', b'')

target = Path(__file__).resolve().parent.parent / 'extension' / 'icons'
target.mkdir(exist_ok=True)
for size in (16, 32, 48, 128):
    (target / f'{size}.png').write_bytes(png(size))
print('4 PNG ikon üretildi.')
