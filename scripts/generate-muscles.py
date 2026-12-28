"""Original, schematic muscle region maps; deterministic generation with Pillow.
Not medical anatomy. Deep hip flexors are marked approximately; all highlights are
conceptual surface locations (not boundaries/activation measurements).
Usage: export the exerciseGuides data with Node and pass its JSON file here.
"""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
ROOT=Path(__file__).resolve().parents[1]
S=3; W=420; H=344
BG='#f8f7fb'; BODY='#e8e5ed'; BASE='#d5d0de'; EDGE='#b3adbf'; PRIMARY='#7045c0'; SECONDARY='#c6b5ed'
# Coordinates centred at 90, front and rear views; the maps deliberately use
# broad training regions, not the outlines of dissected individual muscles.
# Each is a pair of symmetrical patches except midline core/low back.
front={
'frontdelts':[(63,75),(44,80),(40,99),(54,105),(65,91)],
'sidedelts':[(43,80),(35,91),(36,111),(46,112),(50,103)],
'chest':[(66,77),(87,81),(88,107),(68,112),(56,101)],
'biceps':[(36,110),(48,111),(55,134),(46,151),(35,148),(31,133)],
'forearms':[(33,153),(44,155),(39,177),(32,190),(24,186),(27,169)],
'core':[(75,113),(88,112),(88,158),(76,158),(69,138)],
'obliques':[(63,112),(71,117),(68,138),(75,158),(63,163),(59,142)],
'hipflexors':[(64,166),(75,160),(86,167),(77,188),(65,183)],
'quads':[(58,184),(71,187),(82,194),(80,219),(74,245),(62,251),(53,223)],
'adductors':[(82,188),(88,190),(86,226),(78,247),(76,228)],
'abductors':[(53,162),(64,159),(66,181),(57,196),(51,186)],
'shins':[(61,260),(70,258),(71,280),(68,309),(61,313),(59,286)],
'calves':[(52,261),(59,260),(59,289),(56,302),(51,283)],
}
back={
'reardelts':[(63,75),(44,80),(40,99),(54,105),(65,91)],
'sidedelts':[(43,80),(35,91),(36,111),(46,112),(50,103)],
'traps':[(88,64),(66,75),(60,86),(72,104),(88,113)],
'upperback':[(61,88),(71,106),(88,115),(87,126),(70,130),(60,112)],
'lats':[(60,114),(72,132),(85,128),(87,147),(70,162),(60,148)],
'lowerback':[(77,141),(88,139),(88,165),(78,174),(69,164)],
'forearms':[(33,153),(44,155),(39,177),(32,190),(24,186),(27,169)],
'triceps':[(36,110),(48,111),(55,134),(46,151),(35,148),(31,133)],
'abductors':[(53,162),(65,158),(69,177),(58,196),(51,186)],
'glutes':[(67,164),(87,167),(88,189),(72,201),(57,192),(56,180)],
'hamstrings':[(58,201),(72,204),(84,200),(84,220),(77,245),(63,250),(53,222)],
'calves':[(60,259),(72,260),(77,280),(70,305),(61,311),(53,284)],
}
# Body construction produces a consistent original outline in the two views.
outline=[(90,61),(66,66),(51,74),(40,80),(31,97),(29,129),(32,151),(24,175),(21,191),(24,204),(30,206),(35,195),(42,177),(49,153),(54,129),(60,116),(59,145),(51,164),(48,185),(52,213),(56,246),(51,271),(55,298),(57,316),(50,324),(51,329),(70,329),(75,321),(74,312),(78,282),(80,262),(84,237),(88,199),(90,194)]

def mirrored(points): return [(180-x,y) for x,y in points]
def col(region,first,second): return PRIMARY if region in first else (SECONDARY if region in second else BASE)
def draw_person(draw,center,regions,primary,secondary):
    def xy(p): return (int((p[0]+center-90)*S),int(p[1]*S))
    def polygon(points,fill,outline=None): draw.polygon([xy(p) for p in points],fill=fill,outline=outline,width=S if outline else 1)
    def ellipse(box,fill,stroke=None):
        a=xy((box[0],box[1]));b=xy((box[2],box[3]));draw.ellipse((*a,*b),fill=fill,outline=stroke,width=S)
    polygon(outline+mirrored(outline)[::-1],BODY,EDGE)
    ellipse((74,24,106,66),BODY,EDGE)
    for k,ps in regions.items():
        color=col(k,primary,secondary)
        polygon(ps,color,'#f8f7fb');polygon(mirrored(ps),color,'#f8f7fb')
    # neutral neck, knees and hands, plus restrained contour lines for orientation
    for ps in [[(60,251),(71,250),(73,257),(59,258)],[(84,64),(96,64),(97,74),(83,74)]]:
        polygon(ps,BODY)
        if ps[0][0]<80:polygon(mirrored(ps),BODY)

def make(g):
    im=Image.new('RGB',(W*S,H*S),BG);d=ImageDraw.Draw(im)
    draw_person(d,112,front,g['primaryRegions'],g['secondaryRegions']);draw_person(d,308,back,g['primaryRegions'],g['secondaryRegions'])
    # Labels are also provided live in HTML for accessibility.
    font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',11*S)
    for x,txt in [(112,'FRONT'),(308,'BACK')]:d.text((x*S,6*S),txt,fill='#82778f',font=font,anchor='mt')
    im=im.resize((W,H),Image.Resampling.LANCZOS)
    path=ROOT/g['image'];path.parent.mkdir(parents=True,exist_ok=True);im.save(path,'WEBP',quality=83,method=6)
if __name__=='__main__':
    guides=json.loads(Path(sys.argv[1]).read_text())
    for guide in guides:make(guide)
    print(f'Generated {len(guides)} original region-map illustrations')
