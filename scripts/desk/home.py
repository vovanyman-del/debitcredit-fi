# The opening desk: a bound book of documents with gilt edges whose leaves can be thumbed for ever.
#   DESK=/tmp/desk python scripts/desk/home.py /tmp/desk rest      every document lying open
#   DESK=/tmp/desk python scripts/desk/home.py /tmp/desk between   the leaves that fall from one to the next
from scenes import *
import scenes
KINDS,STEPS,N=6,10,38          # documents, frames for one turned leaf, leaves in the air
W,H=.21,.297
GAP=24                        # the leaf that falls: between places GAP and GAP + 1
STAND,FALL=8,-66
def a_of(s):
    # Leaning of a leaf, from 90 degrees (lying on the right) to -90 (lying on the left).
    # The leaves part in the middle: one lets go of the fan and falls over, and its document lies open.
    q=max(0,min(1,s))*N; ease=lambda x:x*x*(3-2*x)
    if q<=GAP: x=q/GAP; return 90-(90-STAND)*(.42*x+.58*x*x*(1.9-.9*x))
    if q<=GAP+1: return STAND+(FALL-STAND)*ease(q-GAP)
    x=(q-GAP-1)/(N-GAP-1); return FALL-(90+FALL)*(1-(1-x)**2)
def leaf_line(a,n=44):
    # The leaf stands up out of the gutter, leans over and droops under its own weight.
    ar=math.radians(a); x=z=0; P=[(0,0)]; dl=W/n
    for i in range(n):
        l=(i+.5)/n; g=1-.86*math.exp(-l/.13); q=ar*g+.30*math.sin(2*ar)*l*l*.8; q=max(-math.pi/2,min(math.pi/2,q)); x+=math.sin(q)*dl; z+=math.cos(q)*dl; P.append((x,z))
    return P
def gilt(): return simple((.88,.60,.24),.30,1,('n',900,.18,.0003))
def gilt_edge():
    m,n,l,p=mat('gilt'); co=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(5,5,2400); l.new(co.outputs['Object'],mp.inputs[0])
    t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=1; l.new(mp.outputs[0],t.inputs['Vector']); r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.34; r.color_ramp.elements[0].color=(.30,.17,.055,1); r.color_ramp.elements[1].position=.60; r.color_ramp.elements[1].color=(.90,.62,.26,1)
    l.new(t.outputs[0],r.inputs[0]); l.new(r.outputs[0],p.inputs['Base Color']); p.inputs['Metallic'].default_value=.9; p.inputs['Roughness'].default_value=.36
    b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.5; b.inputs['Distance'].default_value=.0002; l.new(t.outputs[0],b.inputs['Height']); l.new(b.outputs[0],p.inputs['Normal']); return m
def printed(front,back):
    m=paper(T+f'ink{front}.png',(.87,.84,.77)); n,l=m.node_tree.nodes,m.node_tree.links
    t=n.new('ShaderNodeTexImage'); t.image=image(T+f'ink{back}.png'); t.interpolation='Cubic'; t.extension='EXTEND'
    uv=n.new('ShaderNodeUVMap'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(-1,1,1); mp.inputs['Location'].default_value=(1,0,0); l.new(uv.outputs[0],mp.inputs[0]); l.new(mp.outputs[0],t.inputs[0])
    sw=next(x for x in n if x.type=='MIX' and x.blend_type=='MIX'); mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; mx.inputs[6].default_value=(.87,.84,.77,1); l.new(t.outputs[0],mx.inputs[7]); l.new(mx.outputs[2],sw.inputs[7]); return m
def rim(points,m,r=.00042):
    # Gold on the cut edge of one leaf.
    c=bpy.data.curves.new('rim','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=1; q=c.splines.new('POLY'); q.points.add(len(points)-1)
    for p,v in zip(q.points,points): p.co=(*v,1)
    o=bpy.data.objects.new('rim',c); bpy.context.collection.objects.link(o); c.materials.append(m); return o
def book_of_documents(t):
    mats=[printed(k,k) for k in range(KINDS)]; G=gilt(); E_=gilt_edge(); L=leather(); parts=[]; leaves=[]
    ny=14; z0=.0052
    for j in range(-6,N+4):
        s=(j+t)/N
        if s<-.12 or s>1.08: continue
        lie=min(0,s)*N*.00035 if s<0 else -max(0,s-1)*N*.00035
        V=[];F=[];U=[]; rows=[]
        for b in range(ny+1):
            v=b/ny; tw=9*math.sin(math.pi*max(0,min(1,s)))*(v-.35); w=2.2*math.sin(math.pi*max(0,min(1,s)))*noise.noise(Vector((v*2.1,s*3,.4))); rows.append(leaf_line(max(-90,min(90,a_of(s)-tw+w))))
        m=len(rows[0])
        for b,row in enumerate(rows):
            for i,(x,z) in enumerate(row): V.append((x,(b/ny-.5)*H,z0+z+lie+.0004*(1-abs(2*max(0,min(1,s))-1)))); U.append((i/(m-1),b/ny))
        F=[(b*m+i,b*m+i+1,(b+1)*m+i+1,(b+1)*m+i) for b in range(ny) for i in range(m-1)]
        o=obj('leaf',V,F,mats[(GAP+1-j)%KINDS],U); parts+=[o,rim([V[i] for i in range(m)]+[V[b*m+m-1] for b in range(1,ny+1)]+[V[ny*m+i] for i in range(m-2,-1,-1)],G)]
        leaves.append((j,s,o))
    base=leaf_line(90); m=len(base)
    for side in (-1,1):
        V=[];F=[]
        for y in (-1,1):
            for x,z in base: V+=[(side*x,y*H/2,z0+z-.0016),(side*x,y*H/2,.0034)]
        k=2*m
        for i in range(m-1): F+=[(2*i,2*i+1,2*i+3,2*i+2),(k+2*i,k+2*i+2,k+2*i+3,k+2*i+1),(2*i,2*i+2,k+2*i+2,k+2*i)]
        F.append((k-2,k-1,2*k-1,2*k-2)); parts.append(obj('block',V,F,E_,smooth=False))
        parts.append(place(rounded(W+.012,H+.014,.0032,.005,L,.0012),side*((W+.012)/2+.004),0,0))
    parts.append(place(box(.014,H+.014,.0028,L,.001),0,0,0))
    for y in (-.126,.126):
        for side in (-1,1): parts.append(place(rounded(.030,.030,.0040,.004,brass(),.0010),side*(W+.0010),(H/2-.0085)*(1 if y>0 else -1),-.0003))
    return parts,leaves
def scene(t,az=8,rz=-20,d=.84,h=.66,dx=-.035,x=.0,y=.0,lens=50,cy=.022,cz=.06):
    reset(); __import__('kit')._img.clear(); random.seed(4); desk(); parts,leaves=book_of_documents(t); group(parts,x,y,.0002,rz); lay_pen(-.30,-.06,.0002,-28)
    receipt(.30,-.10,.0022,-22,seed=2); SPOTS.clear()
    room(sun=8.0); light('AREA',(.25,-1.3,.42),(.05,-.15,.01),7,.7,.25,(1,.74,.45))  # a lamp behind the reader, for the gilt
    a=math.radians(az); D_=math.hypot(d,h); X=-.44*D_*18/lens+dx; q=(X*math.cos(a)-cy*math.sin(a),X*math.sin(a)+cy*math.cos(a),cz)
    camera((q[0]+d*math.sin(a),q[1]-d*math.cos(a),h+cz),q,lens,7.1,(0,-.05,.05)); return leaves
X0=19/48                      # nothing moves to the left of this
def prints():
    # The faces of textures.mjs in darker ink, and the receipt glued to a sheet of its own.
    from PIL import Image,ImageFilter
    for k in range(KINDS):
        im=Image.open(T+f'face{k}.png').convert('RGB'); w,h=im.size
        if k==0:
            r=im.resize((int(w*.86),int(h*.86)),3); m=Image.new('L',r.size,255).rotate(1.6,expand=True); r=r.rotate(1.6,3,expand=True,fillcolor='white'); x,y=(w-r.width)//2,(h-r.height)//2
            q=Image.new('L',(w,h),0); q.paste(m,(x+int(w*.006),y+int(w*.008))); q=q.filter(ImageFilter.GaussianBlur(w*.008)).point(lambda v:int(v*.4)); im=Image.new('RGB',(w,h),'white'); im.paste((90,80,70),(0,0),q); im.paste(r,(x,y),m)
        im.point([int(255*(v/255)**2.3) for v in range(256)]*3).save(T+f'ink{k}.png')
if __name__=='__main__':
    import json
    if not os.path.exists(T+'ink0.png'): prints()
    out,what=sys.argv[-2:]; kw=json.loads(os.environ.get('CAM','{}'))
    if what=='test': scene(0,**kw); render(f'{out}/test.png',1000,625,12); sys.exit()
    rest=[f for f in range(KINDS*STEPS) if f%STEPS==0]; between=[f for f in range(KINDS*STEPS) if f%STEPS]
    for f in {'rest':rest,'between':between}[what]:
        scene(f/STEPS,**kw); still=f%STEPS==0
        r=bpy.context.scene.render; r.use_border=r.use_crop_to_border=f>0; r.border_min_x,r.border_min_y,r.border_max_x,r.border_max_y=X0,0,1,1
        w=2016 if still else 1200; render(f'{out}/home-{f}.png',w,w*5//8,30 if still else 16)
