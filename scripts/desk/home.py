# The opening desk: a bound book of documents with gilt edges whose leaves can be thumbed for ever.
# The leaves themselves are drawn in the browser (src/signature/leaves.ts), as sharp as the screen allows.
# Here the light that falls on them is measured, for every place a leaf can stand in, on both of its sides.
#   DESK=/tmp/desk python scripts/desk/home.py /tmp/desk plate   the desk and the boards, under the shadow of leaves not shown
#   DESK=/tmp/desk python scripts/desk/home.py /tmp/desk light   the light on the leaves and on their gilt edges
#   DESK=/tmp/desk python scripts/desk/home.py /tmp/desk look    how light becomes colour, and the camera
from scenes import *
import scenes
KINDS,N=6,38                  # documents, leaves in the air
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
ROWS=14; Z0=.0052; FIRST,LAST=-4,N+3
def leaf_mesh(q):
    # The leaf in place q, as rows of points from the gutter outwards. leaves.ts repeats this line for line.
    s=q/N; c=max(0,min(1,s)); lie=min(0,s)*N*.00035-max(0,s-1)*N*.00035; V=[]
    for b in range(ROWS+1):
        v=b/ROWS; bow=math.sin(math.pi*c); a=a_of(s)-9*bow*(v-.35)+bow*(1.1*math.sin(v*4.3+s*7)+.5*math.sin(v*9.1-s*11))
        for x,z in leaf_line(max(-90,min(90,a))): V.append((x,(v-.5)*H,Z0+z+lie+.0004*(1-abs(2*c-1))))
    return V
def around(V,m=45):
    return [V[i] for i in range(m)]+[V[b*m+m-1] for b in range(1,ROWS+1)]+[V[ROWS*m+i] for i in range(m-2,-1,-1)]
def tube(points,m,r=.00042,sides=6):
    # Gold on the cut edge of one leaf, unrolled so that its light can be measured.
    V=[];U=[];F=[];n=len(points)
    for i,p in enumerate(points):
        d=(Vector(points[min(n-1,i+1)])-Vector(points[max(0,i-1)])).normalized(); x=d.orthogonal().normalized(); x=(Vector((0,0,1))-d*d.z); x=(x if x.length>.05 else Vector((1,0,0))-d*d.x).normalized(); y=d.cross(x)
        for k in range(sides+1): a=2*math.pi*k/sides; V.append(tuple(Vector(p)+(x*math.cos(a)+y*math.sin(a))*r)); U.append(((i+.5)/n,k/sides))
    F=[(i*(sides+1)+k,(i+1)*(sides+1)+k,(i+1)*(sides+1)+k+1,i*(sides+1)+k+1) for i in range(n-1) for k in range(sides)]
    return obj('rim',V,F,m,U)
def book_of_documents(t):
    blank=paper(None,(.87,.84,.77)); G=gilt(); E_=gilt_edge(); L=leather(); parts=[]; leaves=[]; z0=Z0
    for j in range(FIRST,LAST+1):
        q=j+t; V=leaf_mesh(q); m=45; F=[(b*m+i,b*m+i+1,(b+1)*m+i+1,(b+1)*m+i) for b in range(ROWS) for i in range(m-1)]
        o=obj('leaf',V,F,blank,[(i/(m-1),b/ROWS) for b in range(ROWS+1) for i in range(m)]); r=tube(around(V),G); parts+=[o,r]; leaves.append((q,o,r))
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
    camera((q[0]+d*math.sin(a),q[1]-d*math.cos(a),h+cz),q,lens,9,(0,-.05,.05)); return leaves
def prints():
    # The faces of textures.mjs in darker ink, and the receipt glued to a sheet of its own.
    from PIL import Image,ImageFilter
    for k in range(KINDS):
        im=Image.open(T+f'face{k}.png').convert('RGB'); w,h=im.size
        if k==0:
            r=im.resize((int(w*.86),int(h*.86)),3); m=Image.new('L',r.size,255).rotate(1.6,expand=True); r=r.rotate(1.6,3,expand=True,fillcolor='white'); x,y=(w-r.width)//2,(h-r.height)//2
            q=Image.new('L',(w,h),0); q.paste(m,(x+int(w*.006),y+int(w*.008))); q=q.filter(ImageFilter.GaussianBlur(w*.008)).point(lambda v:int(v*.4)); im=Image.new('RGB',(w,h),'white'); im.paste((90,80,70),(0,0),q); im.paste(r,(x,y),m)
        im.point([int(255*(v/255)**2.3) for v in range(256)]*3).save(T+f'ink{k}.png')
# Places in which the light is measured: close together where a leaf falls, far apart where it hardly moves.
def places():
    for q in range(FIRST,LAST):
        n=12 if q==GAP else 6 if abs(q-GAP)<3 else 3
        for i in range(n): yield q+i/n
    yield LAST
TILE=(56,72)
def bake(o,size,samples):
    # `o` holds many leaves, each with a tile of its own in the row of the picture.
    import numpy as np
    s=bpy.context.scene; s.cycles.samples=samples; s.cycles.use_denoising=False; s.cycles.use_adaptive_sampling=False; bpy.ops.object.select_all(action='DESELECT')
    im=bpy.data.images.new('b',*size,alpha=False,float_buffer=True); im.colorspace_settings.name='Non-Color'
    for m in o.data.materials: n=m.node_tree.nodes.new('ShaderNodeTexImage'); n.image=im; m.node_tree.nodes.active=n
    o.select_set(True); bpy.context.view_layer.objects.active=o; s.render.bake.view_from='ACTIVE_CAMERA'; s.render.bake.margin=0; s.render.bake.use_clear=True
    bpy.ops.object.bake(type='COMBINED',save_mode='INTERNAL')
    return np.array(im.pixels[:],dtype=np.float32).reshape(size[1],size[0],4)[:,:,:3]
def joined(objects):
    for i,o in enumerate(objects):
        for d in o.data.uv_layers[0].data: d.uv=((d.uv[0]+i)/len(objects),d.uv[1])
    with bpy.context.temp_override(active_object=objects[0],object=objects[0],selected_objects=objects,selected_editable_objects=objects): bpy.ops.object.join()
    return objects[0]
if __name__=='__main__':
    import json, numpy as np
    out,what=sys.argv[-2:]; kw=json.loads(os.environ.get('CAM','{}'))
    if not os.path.exists(T+'ink0.png'): prints()
    if what=='plate':
        w,n=int(os.environ.get('W','3840')),int(os.environ.get('SAMPLES','40'))
        for _,o,r in scene(0,**kw): o.visible_camera=r.visible_camera=False
        render(f'{out}/plate.png',w,w*5//8,n)
    if what=='light':
        P=sorted(places()); at={}; n=int(os.environ.get('SAMPLES','200'))
        for t in sorted({round(q%1,6) for q in P}):
            pick=[(q,o,r) for q,o,r in scene(t,**kw) if any(abs(q-p)<1e-4 for p in P)]; bpy.context.view_layer.update(); eye=bpy.context.scene.camera.matrix_world.translation.copy(); k=len(pick)
            facing=[]
            for *_,r in pick:
                # Of the round edge only the part that faces the reader counts.
                M=r.matrix_world; see=np.zeros((6,103,1),np.float32)
                for f in r.data.polygons: see[f.index%6,min(102,f.index//6)]=max(0,(M.to_3x3()@f.normal).normalized().dot((eye-M@f.center).normalized()))
                see[:,102]=see[:,101]; facing.append(see)
            sheets=joined([o for _,o,_ in pick]); w,h=TILE; front=bake(sheets,(w*k,h),n); sheets.data.flip_normals(); back=bake(sheets,(w*k,h),n); gold=bake(joined([r for *_,r in pick]),(103*k,6),n)
            for i,(q,*_) in enumerate(pick):
                see=facing[i]; at[round(q,6)]=(front[:,i*w:(i+1)*w],back[:,i*w:(i+1)*w],(gold[:,i*103:(i+1)*103]*see).sum(0)/np.maximum(1e-4,see.sum(0)))
            print('light',t,len(pick),flush=True)
        K=[round(q,6) for q in P]; np.savez(f'{out}/light.npz',places=np.array(K),front=np.stack([at[q][0] for q in K]),back=np.stack([at[q][1] for q in K]),gold=np.stack([at[q][2] for q in K]))
    if what=='look':
        scene(0,**kw); s=bpy.context.scene; s.render.resolution_x,s.render.resolution_y=1600,1000; bpy.context.view_layer.update(); c=s.camera
        book=next(o for o in bpy.data.objects if o.name.startswith('leaf')).matrix_world; P=c.calc_matrix_camera(bpy.context.evaluated_depsgraph_get(),x=1600,y=1000)@c.matrix_world.inverted()@book
        eye=book.inverted()@c.location; json.dump({'matrix':[P[r][k] for k in range(4) for r in range(4)],'eye':list(eye)},open(f'{out}/camera.json','w'))
        n=32; im=bpy.data.images.new('lut',n*n,n,alpha=False,float_buffer=True); q=np.ones((n,n*n,4),np.float32); v=2.0**(np.arange(n)/(n-1)*13-9); v[0]=0
        for b in range(n): q[:,b*n:(b+1)*n,0]=v[None,:]; q[:,b*n:(b+1)*n,1]=v[:,None]; q[:,b*n:(b+1)*n,2]=v[b]
        im.pixels[:]=q.ravel(); s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGB'; im.save_render(f'{out}/lut.png',scene=s)
