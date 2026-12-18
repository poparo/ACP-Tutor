# render SVG files to PNG with LibreOffice, then make contact sheets (2 x 2) for checking
import sys, os, glob, subprocess
from PIL import Image, ImageDraw
src = sys.argv[1]; pat = sys.argv[2] if len(sys.argv) > 2 else '*'
files = sorted(glob.glob(os.path.join(src, pat + '.svg')))
subprocess.run(['soffice', '--headless', '--convert-to', 'png', '--outdir', src] + files, capture_output=True, timeout=600)
pngs = [f[:-4] + '.png' for f in files]
for i in range(0, len(pngs), 4):
    sheet = Image.new('RGB', (1290, 870), 'white'); d = ImageDraw.Draw(sheet)
    for j, p in enumerate(pngs[i:i + 4]):
        im = Image.open(p).convert('RGB').resize((640, 400))
        x, y = (j % 2) * 650, (j // 2) * 430
        sheet.paste(im, (x, y + 20)); d.text((x + 4, y + 4), os.path.basename(p), fill='black')
    sheet.save(os.path.join(src, f'sheet_{pat.replace("*","")}_{i // 4:02d}.png'))
print(len(pngs))
