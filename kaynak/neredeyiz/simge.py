# python neredeyiz/simge.py -> ../../simgeler/neredeyiz.ico
import os, math
from PIL import Image, ImageDraw, ImageFilter
B = 1024; im = Image.new('RGBA', (B, B)); d = ImageDraw.Draw(im)
for y in range(B): t = y / B; d.line([(0, y), (B, y)], fill=tuple(int(a + (b - a) * t) for a, b in zip((122, 76, 240), (42, 33, 99))) + (255,))
d.ellipse([-120, 620, 1144, 1884], fill=(47, 143, 196)); d.ellipse([90, 700, 430, 860], fill=(123, 209, 54)); d.ellipse([610, 760, 1010, 960], fill=(123, 209, 54)); d.ellipse([330, 880, 640, 1000], fill=(76, 154, 26))
g = Image.new('RGBA', (B, B), (0, 0, 0, 0)); ImageDraw.Draw(g).ellipse([360, 800, 664, 880], fill=(10, 5, 40, 170)); im.alpha_composite(g.filter(ImageFilter.GaussianBlur(18))); d = ImageDraw.Draw(im)
def pim(s, renk):
    r = 250 + s; c = (512, 370); a = math.radians(32); p = [(512, 850 + s * 1.5)]; p += [(c[0] + r * math.cos(q), c[1] + r * math.sin(q)) for q in [math.pi - a + (math.pi + 2 * a) * i / 60 for i in range(61)]]; d.polygon(p, fill=renk)
pim(34, (255, 255, 255)); pim(0, (255, 106, 61)); d.ellipse([402, 260, 622, 480], fill=(255, 255, 255)); d.ellipse([462, 320, 562, 420], fill=(42, 33, 99))
m = Image.new('L', (B, B), 0); ImageDraw.Draw(m).rounded_rectangle([24, 24, B - 24, B - 24], 210, fill=255); s = Image.new('RGBA', (B, B), (0, 0, 0, 0)); s.paste(im, (0, 0), m)
k = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'simgeler'); s.resize((512, 512), Image.LANCZOS).save(os.path.join(k, 'neredeyiz.ico'), sizes=[(256, 256), (128, 128), (64, 64), (48, 48), (32, 32), (16, 16)]); s.resize((256, 256), Image.LANCZOS).save(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cikti', 'simge.png'))
