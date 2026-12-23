# Oyun simgelerini çizer: python araclar/simge.py  ->  ../simgeler/*.ico
import os, math
from PIL import Image, ImageDraw, ImageFilter
B = 512; out = os.path.join(os.path.dirname(__file__), '..', '..', 'simgeler'); os.makedirs(out, exist_ok=True)
def zemin(ust, alt):
    im = Image.new('RGBA', (B, B)); d = ImageDraw.Draw(im)
    for y in range(B):
        t = y / B; d.line([(0, y), (B, y)], fill=tuple(int(a + (b - a) * t) for a, b in zip(ust, alt)) + (255,))
    return im
def isilti(im, x, y, r, renk, g=1.0):
    k = Image.new('RGBA', (B, B), (0, 0, 0, 0)); ImageDraw.Draw(k).ellipse([x - r, y - r, x + r, y + r], fill=renk + (int(200 * g),))
    im.alpha_composite(k.filter(ImageFilter.GaussianBlur(r * .45)))
def bitir(im, ad):
    m = Image.new('L', (B, B), 0); ImageDraw.Draw(m).rounded_rectangle([12, 12, B - 12, B - 12], 104, fill=255); s = Image.new('RGBA', (B, B), (0, 0, 0, 0)); s.paste(im, (0, 0), m)
    ImageDraw.Draw(s).rounded_rectangle([16, 16, B - 16, B - 16], 100, outline=(214, 170, 96, 255), width=11)
    s.save(os.path.join(out, ad + '.ico'), sizes=[(256, 256), (128, 128), (64, 64), (48, 48), (32, 32), (16, 16)]); s.resize((256, 256)).save(os.path.join(out, ad + '.png'))
def fener():
    im = zemin((9, 20, 44), (22, 58, 84)); k = Image.new('RGBA', (B, B), (0, 0, 0, 0)); d = ImageDraw.Draw(k)
    d.polygon([(256, 150), (520, 50), (520, 235)], fill=(255, 222, 140, 150)); d.polygon([(256, 150), (-8, 90), (-8, 215)], fill=(255, 222, 140, 90)); im.alpha_composite(k.filter(ImageFilter.GaussianBlur(7))); isilti(im, 256, 150, 70, (255, 220, 130)); d = ImageDraw.Draw(im)
    d.polygon([(214, 190), (298, 190), (330, 420), (182, 420)], fill=(238, 228, 206))
    for a in (0, 1): y0 = 245 + a * 88; w = lambda y: 42 + (y - 190) * 32 / 230; d.polygon([(256 - w(y0), y0), (256 + w(y0), y0), (256 + w(y0 + 44), y0 + 44), (256 - w(y0 + 44), y0 + 44)], fill=(186, 52, 44))
    d.rectangle([204, 178, 308, 194], fill=(60, 44, 34)); d.rectangle([224, 124, 288, 178], fill=(255, 238, 170)); d.polygon([(208, 126), (304, 126), (256, 78)], fill=(60, 44, 34))
    for i in range(3): d.line([(x, 432 + i * 24 + 9 * math.sin(x / 26 + i * 1.7)) for x in range(-10, 530, 8)], fill=(120, 190, 205), width=10)
    return im
def miras():
    im = zemin((236, 150, 74), (112, 52, 40)); isilti(im, 370, 150, 80, (255, 226, 150)); d = ImageDraw.Draw(im)
    d.polygon([(0, 430), (90, 330), (180, 370), (290, 270), (400, 350), (512, 300), (512, 512), (0, 512)], fill=(66, 44, 42)); d.rounded_rectangle([140, 200, 372, 420], 24, fill=(74, 98, 108), outline=(28, 34, 40), width=12); d.rounded_rectangle([170, 230, 342, 390], 14, outline=(150, 176, 180), width=7)
    d.ellipse([206, 260, 306, 360], fill=(214, 170, 96), outline=(28, 34, 40), width=10)
    for a in range(4): t = a * math.pi / 4; d.line([(256 - 40 * math.cos(t), 310 - 40 * math.sin(t)), (256 + 40 * math.cos(t), 310 + 40 * math.sin(t))], fill=(70, 46, 30), width=9)
    return im
def zindan():
    im = zemin((38, 26, 48), (14, 10, 20)); isilti(im, 256, 250, 150, (240, 120, 40), .7); d = ImageDraw.Draw(im)
    d.pieslice([116, 90, 396, 370], 180, 360, fill=(92, 82, 100)); d.rectangle([116, 230, 396, 440], fill=(92, 82, 100)); d.pieslice([152, 126, 360, 334], 180, 360, fill=(20, 12, 20)); d.rectangle([152, 230, 360, 440], fill=(20, 12, 20))
    d.polygon([(256, 150), (278, 186), (270, 350), (242, 350), (234, 186)], fill=(222, 230, 238)); d.line([(256, 165), (256, 345)], fill=(150, 164, 180), width=5); d.rounded_rectangle([196, 346, 316, 368], 9, fill=(214, 170, 96)); d.rectangle([245, 366, 267, 424], fill=(112, 60, 38)); d.ellipse([240, 414, 272, 446], fill=(214, 170, 96))
    return im
def istasyon():
    im = zemin((58, 22, 34), (206, 92, 52)); d = ImageDraw.Draw(im); d.ellipse([330, 70, 420, 160], fill=(244, 214, 180)); d.polygon([(0, 400), (140, 340), (300, 390), (512, 330), (512, 512), (0, 512)], fill=(120, 44, 34))
    d.pieslice([90, 210, 422, 542], 180, 360, fill=(226, 230, 232)); d.rectangle([90, 374, 422, 408], fill=(120, 132, 142)); d.rounded_rectangle([212, 268, 300, 376], 40, fill=(26, 40, 56)); isilti(im, 256, 318, 32, (90, 225, 255)); d = ImageDraw.Draw(im); d.line([(256, 212), (256, 110)], fill=(226, 230, 232), width=10); d.ellipse([240, 88, 272, 120], fill=(255, 84, 60))
    return im
def bogaz():
    im = zemin((26, 14, 58), (182, 52, 116)); isilti(im, 256, 250, 110, (255, 150, 100), .8); d = ImageDraw.Draw(im)
    for x in (120, 392): d.rectangle([x - 12, 110, x + 12, 330], fill=(24, 18, 44))
    d.line([(x, 118 + 150 * (1 - ((x - 256) / 136) ** 2)) for x in range(120, 393, 6)], fill=(24, 18, 44), width=8); d.line([(0, 250), (120, 116)], fill=(24, 18, 44), width=8); d.line([(392, 116), (512, 250)], fill=(24, 18, 44), width=8); d.rectangle([0, 300, 512, 324], fill=(24, 18, 44))
    d.polygon([(200, 324), (312, 324), (512, 512), (0, 512)], fill=(30, 26, 48)); d.rounded_rectangle([150, 372, 362, 456], 26, fill=(28, 206, 208)); d.polygon([(186, 376), (212, 326), (300, 326), (326, 376)], fill=(16, 30, 50)); d.rounded_rectangle([160, 398, 206, 420], 8, fill=(255, 60, 70)); d.rounded_rectangle([306, 398, 352, 420], 8, fill=(255, 60, 70)); d.rectangle([164, 448, 200, 476], fill=(12, 12, 18)); d.rectangle([312, 448, 348, 476], fill=(12, 12, 18))
    return im
for f in (fener, miras, zindan, istasyon, bogaz): bitir(f(), f.__name__)
W = Image.new('RGB', (1280, 256), (90, 110, 120))
for i, a in enumerate(('fener', 'miras', 'zindan', 'istasyon', 'bogaz')): p = Image.open(os.path.join(out, a + '.png')); W.paste(p, (i * 256, 0), p); os.remove(os.path.join(out, a + '.png'))
W.save(os.path.join(os.environ['TEMP'], 'simge.png'))
