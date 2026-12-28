"""Original technical motion schematics for three pilot machine movements.
Joint dots, pad locations, and motion directions are simplified for readability."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
ROOT=Path(__file__).resolve().parents[1]
S=3; W=640; H=310
BG='#f8f7fb'; INK='#4c4260'; BODY='#b9abc9'; P='#7045c0'; PAD='#645779'; FRAME='#bcb6c8'; WHITE='#ffffff'; GRAY='#776d82'
font_path='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def make_canvas():
 im=Image.new('RGB',(W*S,H*S),BG);d=ImageDraw.Draw(im);return im,d
def line(d,points,fill=INK,w=5): d.line([(int(x*S),int(y*S)) for x,y in points],fill=fill,width=w*S,joint='curve')
def ell(d,box,fill,outline=None,w=1): d.ellipse(tuple(int(x*S) for x in box),fill=fill,outline=outline,width=w*S)
def rect(d,box,fill,r=5):d.rounded_rectangle(tuple(int(x*S) for x in box),radius=r*S,fill=fill)
def label(d,x,y,txt,size=13,color=INK):d.text((x*S,y*S),txt,font=ImageFont.truetype(font_path,size*S),fill=color,anchor='mm')
def limb(d,a,b,color=BODY,w=17):line(d,[a,b],color,w);ell(d,(a[0]-w/2,a[1]-w/2,a[0]+w/2,a[1]+w/2),color);ell(d,(b[0]-w/2,b[1]-w/2,b[0]+w/2,b[1]+w/2),color)
def arrow(d,a,b): 
 import math
 line(d,[a,b],P,4);ang=math.atan2(b[1]-a[1],b[0]-a[0])
 for off in (-.55,.55):line(d,[b,(b[0]-11*math.cos(ang+off),b[1]-11*math.sin(ang+off))],P,4)
def hip(d,c,wide,outward):
 # front view; the hip pivots on the seat while knee pads move with the thighs
 rect(d,(c-49,65,c+49,174),FRAME);rect(d,(c-66,167,c+66,184),PAD)
 line(d,[(c-32,183),(c-32,267),(c+32,267),(c+32,183)],FRAME,8)
 ell(d,(c-20,39,c+20,79),BODY);rect(d,(c-31,81,c+31,159),BODY,14)
 limb(d,(c-26,94),(c-47,141),BODY,13);limb(d,(c-47,141),(c-48,169),BODY,12)
 limb(d,(c+26,94),(c+47,141),BODY,13);limb(d,(c+47,141),(c+48,169),BODY,12)
 for side in [-1,1]:
  hip=(c+side*19,156);knee=(c+side*(77 if wide else 27),207);ankle=(knee[0],250)
  limb(d,hip,knee,BODY,22);limb(d,knee,ankle,BODY,16)
  rect(d,(ankle[0]-12,243,ankle[0]+12,259),INK,5)
  # Use opposite pad sides for abduction/adduction.
  offset=side*(19 if outward else -19)
  x=knee[0]+offset
  line(d,[(c+side*43,185),(x,190),(x,216)],FRAME,6);rect(d,(x-9,185,x+9,220),PAD)
  ell(d,(knee[0]-4,203,knee[0]+4,211),P)
def press(d,c,extended):
 # simplified side view of inclined sled. Back and pelvis remain supported.
 line(d,[(c-117,264),(c+125,264),(c+131,44)],FRAME,7)
 line(d,[(c-85,234),(c+127,67)],FRAME,8)
 line(d,[(c-92,139),(c-39,225),(c+18,225)],PAD,14)
 head=(c-84,123); shoulder=(c-65,151); hip=(c-18,217)
 ell(d,(head[0]-19,head[1]-19,head[0]+19,head[1]+19),BODY)
 limb(d,shoulder,hip,BODY,29)
 knee=(c+34,156) if extended else (c-3,146)
 ankle=(c+97,113) if extended else (c+51,149)
 limb(d,hip,knee,BODY,25);limb(d,knee,ankle,BODY,20)
 # platform perpendicular to rail, heel and toe both against foot surface
 line(d,[(ankle[0]-2,ankle[1]-13),(ankle[0]+15,ankle[1]+12)],INK,15)
 line(d,[(ankle[0]-21,ankle[1]-49),(ankle[0]+42,ankle[1]+47)],PAD,9)
 limb(d,(c-53,161),(c-22,186),BODY,12);limb(d,(c-22,186),(c+0,205),BODY,11)
 ell(d,(knee[0]-4,knee[1]-4,knee[0]+4,knee[1]+4),P)
def produce(name,kind):
 im,d=make_canvas();line(d,[(320,30),(320,278)],'#e4dfea',2)
 if kind=='press':
  label(d,160,19,'START · BEND');label(d,480,19,'FINISH · PRESS')
  press(d,160,False);press(d,480,True);arrow(d,(258,115),(289,91))
  label(d,320,290,'Keep hips and back supported; do not snap knees straight.',12,GRAY)
 else:
  out=kind=='out'
  label(d,160,19,'START · '+('IN' if out else 'OUT'));label(d,480,19,'FINISH · '+('OUT' if out else 'IN'))
  hip(d,160,not out,out);hip(d,480,out,out)
  for side in [-1,1]:
   arrow(d,(160+side*(38 if out else 91),239),(160+side*(90 if out else 46),239))
  label(d,320,290,'Move at the hips. Keep torso steady and return slowly.',12,GRAY)
 im=im.resize((W,H),Image.Resampling.LANCZOS);path=ROOT/'assets'/'motions'/f'{name}.webp';path.parent.mkdir(parents=True,exist_ok=True);im.save(path,'WEBP',quality=87,method=6)
for name,kind in [('hip-abduction-machine','out'),('hip-adduction-machine','in'),('leg-press','press')]:produce(name,kind)
