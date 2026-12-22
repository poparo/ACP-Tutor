from PIL import Image, ImageDraw
import os
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','logo','')
sq=Image.open(D+'ACP-Tutor.jpg').convert('RGB'); bn=Image.open(D+'ACP-Tutor_Banner.jpg').convert('RGB')
def crop(c,cx,cy): return sq.crop((cx-c//2,cy-c//2,cx+c//2,cy+c//2))
def rounded(im,size,r):
    im=im.resize((size,size),Image.LANCZOS); k=8
    m=Image.new('L',(size*k,size*k),0); ImageDraw.Draw(m).rounded_rectangle((0,0,size*k-1,size*k-1),int(size*k*r),fill=255)
    im.putalpha(m.resize((size,size),Image.LANCZOS)); return im
tight=crop(800,510,590); mid=crop(864,510,588)
rounded(tight,32,.2).save(D+'favicon-32.png',optimize=True)
rounded(tight,96,.2).save(D+'logo-96.png',optimize=True)
for s in (192,512): rounded(mid,s,.2).save(D+f'icon-{s}.png',optimize=True)
def q(im,p): im.quantize(128,dither=0).save(D+p,optimize=True)
q(mid.resize((180,180),Image.LANCZOS),'apple-touch-icon.png')
for s in (192,512): q(sq.resize((s,s),Image.LANCZOS),f'maskable-{s}.png')
bn.crop((151,255,1191,511)).save(D+'banner-login.jpg',quality=84,optimize=True,progressive=True)
# safe area check: content = not red, farthest from centre / width
import math
px=sq.load(); far=0
for y in range(0,1024,2):
    for x in range(0,1024,2):
        r,g,b=px[x,y]
        if g>90 or b>110: far=max(far,math.hypot(x-512,y-512))
print('content radius ratio',far/1024,'(limit .40)')
