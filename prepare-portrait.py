from PIL import Image, ImageDraw, ImageFilter, ImageOps, ImageChops
import base64
from pathlib import Path
# The 2021 Lisi Mezistrano Wolf portrait is licensed CC BY-SA 4.0.
# Hand-traced crop in normalized image coordinates, not a generated likeness.
src=Image.open('screenshots/jassy-source.jpg').convert('RGB').resize((1000,1000),Image.Resampling.LANCZOS)
mask=Image.new('L',src.size,0)
outline=[(334,325),(329,266),(337,223),(352,177),(369,135),(394,110),(426,91),(464,79),(493,75),(520,79),(548,93),(575,106),(599,126),(620,151),(641,189),(653,231),(665,284),(665,319),(677,307),(685,316),(684,357),(674,398),(661,433),(643,442),(632,483),(617,519),(605,550),(612,580),(631,614),(662,643),(698,675),(717,716),(282,716),(308,671),(348,633),(376,596),(391,550),(379,516),(366,477),(354,439),(339,434),(323,408),(315,373),(313,342),(318,324)]
ImageDraw.Draw(mask).polygon(outline,fill=255)
mask=mask.filter(ImageFilter.GaussianBlur(3))
box=(280,65,720,720)
im=ImageOps.grayscale(src.crop(box)).filter(ImageFilter.UnsharpMask(radius=3,percent=155,threshold=2))
im=ImageOps.autocontrast(im,cutoff=1)
mask=mask.crop(box)
W,H=220,328
im=im.resize((W,H),Image.Resampling.LANCZOS)
mask=mask.resize((W,H),Image.Resampling.LANCZOS)
out=bytearray()
for y in range(H):
 for x in range(W):
  m=mask.getpixel((x,y))/255
  # Fade the bust below the chin for a sculptural, floating silhouette.
  fade=max(0,min(1,(H-y)/48))
  v=im.getpixel((x,y))/255
  out.append(round(255*m*fade*max(0,min(1,(v-.11)/.85))**1.15))
preview=Image.frombytes('L',(W,H),bytes(out))
preview.save('public/jassy-particle-mask.png')
Path('src/rd/portrait-data.js').write_text('/* Adapted from Andy Jassy.jpg, Lisi Mezistrano Wolf, CC BY-SA 4.0. See /notices/andy-jassy.txt. */\nexport const portraitWidth='+str(W)+'; export const portraitHeight='+str(H)+';\nexport const portraitBase64="'+base64.b64encode(out).decode()+'";\n',encoding='utf-8')
