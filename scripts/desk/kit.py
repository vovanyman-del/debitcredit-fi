# Paper, leather, brass and the light of one window. Used by scenes.py.
import bpy, math, os, random, sys
from mathutils import Vector, Matrix, noise
T=os.path.join(os.path.abspath(os.environ.get('DESK','desk-render')),'tex','')
random.seed(4)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'
    s.cycles.use_denoising=True; s.cycles.denoiser='OPENIMAGEDENOISE'
    s.cycles.max_bounces=6;  s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.035
    s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'
    s.view_settings.exposure=.15; w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True
    w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.62,.70,1); w.node_tree.nodes['Background'].inputs[1].default_value=.12
    return s
def mat(name): 
    m=bpy.data.materials.new(name); m.use_nodes=True; return m,m.node_tree.nodes,m.node_tree.links,m.node_tree.nodes['Principled BSDF']
_img={}
def image(path):
    if path not in _img: _img[path]=bpy.data.images.load(path)
    return _img[path]
def paper(tex=None,tint=(.86,.84,.79),crop=None):
    m,n,l,p=mat('paper'); p.inputs['Roughness'].default_value=.82; p.inputs['Specular IOR Level'].default_value=.25
    co=n.new('ShaderNodeTexCoord')
    ns=n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value=900; ns.inputs['Detail'].default_value=3
    ns2=n.new('ShaderNodeTexNoise'); ns2.inputs['Scale'].default_value=16
    l.new(co.outputs['Object'],ns.inputs['Vector']); l.new(co.outputs['Object'],ns2.inputs['Vector'])
    add=n.new('ShaderNodeMath'); add.operation='MULTIPLY_ADD'; add.inputs[1].default_value=6; l.new(ns2.outputs[0],add.inputs[0]); l.new(ns.outputs[0],add.inputs[2])
    b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.12; b.inputs['Distance'].default_value=.0002; l.new(add.outputs[0],b.inputs['Height']); l.new(b.outputs[0],p.inputs['Normal'])
    base=n.new('ShaderNodeRGB'); base.outputs[0].default_value=(*tint,1); col=base.outputs[0]
    if tex:
        t=n.new('ShaderNodeTexImage'); t.image=image(tex); t.interpolation='Cubic'; t.extension='EXTEND'
        mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1
        l.new(base.outputs[0],mx.inputs[6]); l.new(t.outputs[0],mx.inputs[7])
        g=n.new('ShaderNodeNewGeometry'); sw=n.new('ShaderNodeMix'); sw.data_type='RGBA'
        l.new(g.outputs['Backfacing'],sw.inputs[0]); l.new(mx.outputs[2],sw.inputs[6]); l.new(base.outputs[0],sw.inputs[7]); col=sw.outputs[2]
    l.new(col,p.inputs['Base Color'])
    tr=n.new('ShaderNodeBsdfTranslucent'); l.new(col,tr.inputs[0]); ms=n.new('ShaderNodeMixShader'); ms.inputs[0].default_value=.10
    l.new(p.outputs[0],ms.inputs[1]); l.new(tr.outputs[0],ms.inputs[2]); l.new(ms.outputs[0],n['Material Output'].inputs[0])
    return m
def simple(color,rough=.5,metal=0,bump=None,coat=0,spec=.5):
    m,n,l,p=mat('s'); p.inputs['Base Color'].default_value=(*color,1); p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal
    p.inputs['Coat Weight'].default_value=coat; p.inputs['Specular IOR Level'].default_value=spec
    if bump:
        kind,scale,strength,dist=bump; co=n.new('ShaderNodeTexCoord')
        t=n.new('ShaderNodeTexVoronoi' if kind=='leather' else 'ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; l.new(co.outputs['Object'],t.inputs['Vector'])
        b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=strength; b.inputs['Distance'].default_value=dist; l.new(t.outputs[0],b.inputs['Height']); l.new(b.outputs[0],p.inputs['Normal'])
    return m
brass=lambda:simple((.86,.60,.26),.24,1,('n',300,.05,.0003))
leather=lambda c=(.018,.062,.047):simple(c,.46,0,('leather',900,.35,.0004))
def wood():
    m,n,l,p=mat('wood'); co=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.1,14,1); mp.inputs['Rotation'].default_value=(0,0,.05)
    l.new(co.outputs['Object'],mp.inputs[0])
    a=n.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value=2.2; a.inputs['Detail'].default_value=9; a.inputs['Roughness'].default_value=.62; a.inputs['Distortion'].default_value=.6
    l.new(mp.outputs[0],a.inputs['Vector'])
    f=n.new('ShaderNodeTexNoise'); f.inputs['Scale'].default_value=45; f.inputs['Detail'].default_value=8; f.inputs['Roughness'].default_value=.7; l.new(mp.outputs[0],f.inputs['Vector'])
    mm=n.new('ShaderNodeMath'); mm.operation='MULTIPLY_ADD'; mm.inputs[1].default_value=.42; l.new(f.outputs[0],mm.inputs[0]); l.new(a.outputs[0],mm.inputs[2])
    r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.50; r.color_ramp.elements[0].color=(.016,.009,.0055,1); r.color_ramp.elements[1].position=.93; r.color_ramp.elements[1].color=(.115,.062,.032,1)
    l.new(mm.outputs[0],r.inputs[0]); l.new(r.outputs[0],p.inputs['Base Color'])
    p.inputs['Roughness'].default_value=.42; p.inputs['Specular IOR Level'].default_value=.4
    b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.18; b.inputs['Distance'].default_value=.0006; l.new(mm.outputs[0],b.inputs['Height']); l.new(b.outputs[0],p.inputs['Normal'])
    return m
def obj(name,verts,faces,m,uvs=None,smooth=True):
    me=bpy.data.meshes.new(name); me.from_pydata(verts,[],faces); 
    if uvs:
        u=me.uv_layers.new()
        for loop in me.loops: u.data[loop.index].uv=uvs[loop.vertex_index]
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
def desk(): return obj('desk',[(-3,-3,0),(3,-3,0),(3,3,0),(-3,3,0)],[(0,1,2,3)],wood(),smooth=False)
def place(o,x=0,y=0,z=0,rz=0,rx=0,ry=0): o.location=(x,y,z); o.rotation_euler=(math.radians(rx),math.radians(ry),math.radians(rz)); return o
def flat(u,v): return 0
def lift(corner=(1,0),amount=.02,reach=.5,wave=.0006,seed=0):
    # A corner or an edge that has been thumbed: a smooth bend, no stretching to speak of.
    def f(u,v):
        d=(u if corner[0] else 1-u)*.55+(v if corner[1] else 1-v)*.45 if corner[0] is not None and corner[1] is not None else (v if corner[1] else 1-v) if corner[0] is None else (u if corner[0] else 1-u)
        k=max(0,(d-(1-reach))/reach)
        return amount*k*k*(3-k)/2+wave*(1+noise.noise(Vector((u*2.3+seed,v*2.7,seed*1.7))))
    return f
def sheet(m,w=.21,h=.297,f=flat,nx=36,ny=48,uv=(0,0,1,1)):
    V=[];U=[];F=[]
    for j in range(ny+1):
        for i in range(nx+1):
            a,b=i/nx,j/ny; q=f(a,b); V.append(((a-.5)*w,(b-.5)*h,q) if not isinstance(q,tuple) else q); U.append((uv[0]+a*(uv[2]-uv[0]),uv[1]+b*(uv[3]-uv[1])))
            if i<nx and j<ny: k=j*(nx+1)+i; F.append((k,k+1,k+nx+2,k+nx+1))
    return obj('sheet',V,F,m,U)
def stack(n,m,w=.21,h=.297,jitter=.0012,turn=.35,step=.00012,z=0,swell=.0):
    # Merge the sheets of a pile into one mesh. Only their edges are seen.
    V=[];F=[]
    for i in range(n):
        dx,dy,a=random.gauss(0,jitter),random.gauss(0,jitter),math.radians(random.gauss(0,turn))
        if random.random()<.06: dx*=3.5; a*=3
        c,s=math.cos(a),math.sin(a); z0=z+i*step*(1+swell); k=len(V); q=step*.78
        for zz in (z0,z0+q):
            for x,y in ((-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)): V.append((x*c-y*s+dx,x*s+y*c+dy,zz))
        F+=[(k+4,k+5,k+6,k+7),(k,k+3,k+2,k+1)]+[(k+j,k+(j+1)%4,k+4+(j+1)%4,k+4+j) for j in range(4)]
    return obj('stack',V,F,m,smooth=False)
def box(w,d,h,m,bevel=.002,seg=4):
    o=obj('box',[(x*w/2,y*d/2,z*h) for z in (0,1) for y in (-1,1) for x in (-1,1)],[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)],m)
    if bevel: b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=seg; b.harden_normals=False
    o.data.polygons.foreach_set('use_smooth',[True]*6); return o
def rounded(w,d,h,r,m,bevel=.0015):
    pts=[]
    for cx,cy,a0 in ((w/2-r,d/2-r,0),(-w/2+r,d/2-r,90),(-w/2+r,-d/2+r,180),(w/2-r,-d/2+r,270)):
        for i in range(13): a=math.radians(a0+i*7.5); pts.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    k=len(pts); o=obj('slab',[(x,y,0) for x,y in pts]+[(x,y,h) for x,y in pts],[tuple(reversed(range(k))),tuple(range(k,2*k))]+[(i,(i+1)%k,k+(i+1)%k,k+i) for i in range(k)],m)
    b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=4; b.limit_method='ANGLE'; b.angle_limit=.6; return o
def lathe(profile,m,seg=48):
    V=[(r*math.cos(a),r*math.sin(a),z) for r,z in profile for a in [2*math.pi*i/seg for i in range(seg)]]
    F=[(j*seg+i,j*seg+(i+1)%seg,(j+1)*seg+(i+1)%seg,(j+1)*seg+i) for j in range(len(profile)-1) for i in range(seg)]
    return obj('lathe',V,F,m)
def wire(points,radius,m,cyclic=False,res=16):
    c=bpy.data.curves.new('w','CURVE'); c.dimensions='3D'; c.bevel_depth=radius; c.bevel_resolution=6; c.resolution_u=res
    s=c.splines.new('BEZIER'); s.bezier_points.add(len(points)-1); s.use_cyclic_u=cyclic
    for b,p in zip(s.bezier_points,points): b.co=p; b.handle_left_type=b.handle_right_type='AUTO'
    o=bpy.data.objects.new('wire',c); bpy.context.collection.objects.link(o); c.materials.append(m); return o
def group(objs,x=0,y=0,z=0,rz=0,rx=0,ry=0):
    e=bpy.data.objects.new('g',None); bpy.context.collection.objects.link(e)
    for o in objs: o.parent=e
    return place(e,x,y,z,rz,rx,ry)
def pen(body=(.008,.03,.024)):
    B=simple(body,.16,0,None,1); G=brass()
    parts=[lathe([(0,0),(.0004,.0002),(.0011,.006),(.0016,.010)],G),lathe([(.0016,.010),(.0034,.016),(.0044,.030),(.0050,.052)],B),lathe([(.0052,.052),(.0054,.0525),(.0054,.0555),(.0052,.056)],G),
      lathe([(.0051,.056),(.0056,.075),(.0056,.105),(.0050,.128)],B),lathe([(.0050,.128),(.0051,.1285),(.0049,.133),(.0030,.1365),(0,.137)],G)]
    clip=box(.0022,.0012,.038,G,.0005); place(clip,0,.0066,.090); parts.append(clip)
    ball=lathe([(0,-.0013),(.0009,-.0009),(.0013,0),(.0009,.0009),(0,.0013)],G,24); place(ball,0,.0066,.091); parts.append(ball)
    return group(parts)
def lay_pen(x,y,z,rz,**k): return place(pen(**k),x,y,z+.0056,rz,90,0)
def clip(m=None):
    m=m or brass(); return wire([(0,0,0),(0,.022,0),(.0035,.0262,0),(.007,.022,0),(.007,-.002,.0004),(.0042,-.0052,.0006),(.0014,-.002,.0006),(.0014,.0175,.0004),(.0035,.0198,.0002),(.0054,.0175,0),(.0054,.004,0)],.00045,m)
def light(kind,loc,target,energy,size=1,size_y=None,color=(1,1,1),angle=None):
    d=bpy.data.lights.new('l',kind); d.energy=energy; d.color=color
    if kind=='AREA': d.shape='RECTANGLE'; d.size=size; d.size_y=size_y or size
    if angle: d.angle=angle
    o=bpy.data.objects.new('l',d); bpy.context.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def room(sun=8.0,at=(0,0,0),d=None):
    # Low afternoon sun through a window with glazing bars, and the sky in the same window.
    d=Vector(d or (-.86,.62,.72)).normalized(); light('SUN',Vector(at)+d*3,at,sun,color=(1,.86,.68),angle=.03)
    k=simple((0,0,0),1); up=d.to_track_quat('Z','Y').to_matrix().to_4x4()
    for x,y,w,h in ((-1.02,0,1.5,3),(1.02,0,1.5,3),(0,.92,3,1.3),(0,-.86,3,1.2),(0,0,.028,3),(0,.06,3,.028)):
        o=obj('bar',[(-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)],[(0,1,2,3)],k); o.matrix_world=Matrix.Translation(Vector(at)+d*1.5)@up@Matrix.Translation((x,y,0)); o.visible_camera=o.visible_glossy=o.visible_diffuse=False
    light('AREA',(-1.5,1.1,1.25),at,26,1.3,1.0,(.80,.89,1)); light('AREA',(1.4,-.3,1.3),at,6,1.6,1.2,(1,.82,.62))
def camera(loc,target,lens=62,fstop=5.6,focus=None,shift=(0,0)):
    c=bpy.data.cameras.new('c'); c.lens=lens; c.shift_x,c.shift_y=shift; c.dof.use_dof=True; c.dof.aperture_fstop=fstop; c.dof.focus_distance=(Vector(focus or target)-Vector(loc)).length
    o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.camera=o; return o
def render(path,w,h,samples):
    s=bpy.context.scene; s.render.resolution_x=w; s.render.resolution_y=h; s.cycles.samples=samples; s.render.filepath=path; s.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True)

def curled(w=.076,h=.21,flat_part=.62,radius=.022,wave=.0007,seed=0,both=False):
    # A till receipt keeps the memory of its roll.
    def f(u,v):
        s=v*h; s0=flat_part*h; x=(u-.5)*w; n=wave*(1+noise.noise(Vector((u*2+seed,v*4,seed))))
        r=(1-u*.10)*radius
        if s<=s0:
            low=.10*h
            if both and s<low: t=(low-s)/(radius*1.8); return (x,-h/2+low-radius*1.8*math.sin(t),radius*1.8*(1-math.cos(t))+n)
            return (x,s-h/2,n)
        t=(s-s0)/r; return (x,s0-h/2+r*math.sin(t),r*(1-math.cos(t))+n)
    return f
def crumple(amp=.004,seed=0):
    def f(u,v):
        z=0
        for k,a in ((2.2,1),(4.7,.45),(9.5,.18)): z+=a*abs(noise.noise(Vector((u*k+seed,v*k*2.2,seed*3.1))))
        return amp*z
    return f
def foil(tex,back,w,h):
    # Gold blocking pressed into leather, through a mask.
    m,n,l,p=mat('foil'); p.inputs['Metallic'].default_value=.55; p.inputs['Base Color'].default_value=(.90,.62,.26,1); p.inputs['Roughness'].default_value=.33
    t=n.new('ShaderNodeTexImage'); t.image=image(tex); t.image.colorspace_settings.name='Non-Color'
    tr=n.new('ShaderNodeBsdfTransparent'); ms=n.new('ShaderNodeMixShader'); l.new(t.outputs[0],ms.inputs[0]); l.new(tr.outputs[0],ms.inputs[1]); l.new(p.outputs[0],ms.inputs[2]); l.new(ms.outputs[0],n['Material Output'].inputs[0])
    return m
def screen(tex,strength=1.0):
    m,n,l,p=mat('screen'); t=n.new('ShaderNodeTexImage'); t.image=image(tex); p.inputs['Base Color'].default_value=(.004,.004,.004,1); p.inputs['Roughness'].default_value=.06
    l.new(t.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=strength; return m
def text(s,size,m,x,y,z):
    c=bpy.data.curves.new('t','FONT'); c.body=s; c.size=size; c.align_x='CENTER'; c.align_y='CENTER'; o=bpy.data.objects.new('t',c); bpy.context.collection.objects.link(o); c.materials.append(m); return place(o,x,y,z)
def edge(dark=.5):
    # The cut side of a block of pages.
    m,n,l,p=mat('edge'); co=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(3,3,2600); l.new(co.outputs['Object'],mp.inputs[0])
    t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=1; l.new(mp.outputs[0],t.inputs['Vector']); r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.36; r.color_ramp.elements[0].color=(.40,.35,.28,1); r.color_ramp.elements[1].position=.60; r.color_ramp.elements[1].color=(.86,.81,.71,1)
    l.new(t.outputs[0],r.inputs[0]); l.new(r.outputs[0],p.inputs['Base Color']); p.inputs['Roughness'].default_value=.85; return m

K=[0.0]
def bend(base,w,h,corner,reach=.17,angle=1.0):
    # Lift one corner without stretching the paper: past the fold line it rolls on a cylinder.
    nx,ny=corner[0]*.62,corner[1]*.785; cx,cy=corner[0]*w/2,corner[1]*h/2; th=max(1e-4,angle*K[0]); R=reach/th
    def f(u,v):
        q=base(u,v)
        if not isinstance(q,tuple): q=((u-.5)*w,(v-.5)*h,q)
        s=(q[0]-cx)*nx+(q[1]-cy)*ny+reach
        if s<=0: return q
        d=R*math.sin(s/R)-s; return (q[0]+nx*d,q[1]+ny*d,q[2]+R*(1-math.cos(s/R)))
    return f
def cup(x,y,z,rz):
    c=simple((.80,.77,.70),.18,0,None,.6); g=[lathe([(0,.004),(.022,.004),(.0235,.0),(.0255,.0005),(.026,.004),(.034,.016),(.0395,.034),(.0415,.054),(.0424,.0605),(.0418,.0615),(.0408,.0605),(.0398,.054),(.0378,.034),(.032,.017),(.022,.0075),(0,.0068)],c,72)]
    g.append(place(wire([(.0395,0,.048),(.053,0,.051),(.062,0,.040),(.056,0,.026),(.0375,0,.0205)],.0033,c),0,0,0))
    g.append(lathe([(0,.0485),(.034,.0485),(.0385,.0486),(.0393,.0493)],simple((.030,.012,.005),.10),72))
    sa=lathe([(0,.003),(.030,.003),(.034,.0),(.040,.0004),(.060,.0075),(.0725,.0125),(.0735,.0136),(.0725,.0142),(.058,.0098),(.040,.0044),(.029,.0040),(0,.0040)],c,72)
    return group([sa]+[place(o,0,0,.0040) for o in g],x,y,z,rz)
def key(x,y,z,rz):
    G=brass(); g=[wire([(.0105*math.cos(a),.0105*math.sin(a),0) for a in [i*math.pi/4 for i in range(8)]],.0019,G,True),wire([(-.0105,0,0),(-.030,0,0),(-.052,0,0)],.0019,G)]
    for a,l in ((-.046,.009),(-.0405,.0065),(-.0365,.0085)): g.append(place(box(.0032,l,.0022,G,.0004),a,-l/2,-.0011))
    g+=[place(box(.0022,.0062,.0062,G,.0009),-.0145,0,-.0031),wire([(.022+.0135*math.cos(a),.0135*math.sin(a),.0014*math.sin(a)) for a in [i*math.pi/4 for i in range(8)]],.0007,G,True)]
    return group(g,x,y,z+.0021,rz)
def lettering(title,L,arc,cap=.0078,limit=.146):
    # The title as a mask for the whole spine, in the serif of the site. Every language has its own script.
    from fontTools.ttLib import TTFont
    from fontTools.varLib.instancer import instantiateVariableFont
    from PIL import Image,ImageDraw,ImageFont,ImageFilter
    path=os.path.join(T,'spine-'+'-'.join(f'{ord(q):x}' for q in title)+f'-{L}.png'); script='cyrillic' if any('\u0400'<=q<='\u04ff' for q in title) else 'latin'
    ttf=os.path.join(T,f'spine-{script}.ttf'); family=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/typography',f'source-serif-4-{script}-display-normal.woff2')
    f=TTFont(family); f.flavor=None; instantiateVariableFont(f,{'wght':600},inplace=True); f.save(ttf)
    W=4096; k=W/L; H=round(arc*k); font=ImageFont.truetype(ttf,1000); q=font.getbbox('H',anchor='ls'); size=cap*k*1000/(q[3]-q[1])
    def measure(size): font=ImageFont.truetype(ttf,round(size)); gap=size*.11; return font,gap,sum(font.getlength(q)+(gap if q!=' ' else gap*2) for q in title)-gap
    font,gap,wide=measure(size)
    if wide>limit*k: size*=limit*k/wide; font,gap,wide=measure(size)
    im=Image.new('L',(W,H),0); d=ImageDraw.Draw(im); q=font.getbbox('H',anchor='ls'); x=(W-wide)/2; y=H/2+(q[3]-q[1])/2
    for c in title: d.text((x,y),c,255,font,anchor='ls'); x+=font.getlength(c)+(gap if c!=' ' else gap*2)
    im.filter(ImageFilter.GaussianBlur(2)).save(path); return path
def blocked(color,mask,ink):
    # Letters blocked into the leather itself: they follow the curve of the spine and lie a hair below its surface.
    m=leather(color); n,l=m.node_tree.nodes,m.node_tree.links; p=n['Principled BSDF']; metal,tone,rough=ink
    t=n.new('ShaderNodeTexImage'); t.image=image(mask); t.image.colorspace_settings.name='Non-Color'; t.interpolation='Cubic'
    c=n.new('ShaderNodeMix'); c.data_type='RGBA'; l.new(t.outputs[0],c.inputs[0]); c.inputs[6].default_value=(*color,1); c.inputs[7].default_value=(*tone,1); l.new(c.outputs[2],p.inputs['Base Color'])
    for name,a,b in (('Metallic',0,metal),('Roughness',.46,rough)):
        r=n.new('ShaderNodeMapRange'); l.new(t.outputs[0],r.inputs['Value']); r.inputs['To Min'].default_value=a; r.inputs['To Max'].default_value=b; l.new(r.outputs[0],p.inputs[name])
    grain=next(q for q in n if q.type=='BUMP'); press=n.new('ShaderNodeBump'); press.invert=True; press.inputs['Strength'].default_value=.6; press.inputs['Distance'].default_value=.00022
    l.new(t.outputs[0],press.inputs['Height']); l.new(grain.outputs[0],press.inputs['Normal']); l.new(press.outputs[0],p.inputs['Normal']); return m
def closed(x,y,z,rz,color,title,L=.236,D=.165,T0=.030,bands=2):
    m=leather(color); G=brass(); c=.0026
    g=[place(rounded(L,D,c,.003,m,.0009),0,0,0),place(rounded(L,D,c,.003,m,.0009),0,0,T0-c),place(box(L-.008,D-.008,T0-2*c,edge(),0),0,.001,c)]
    arch=[(-D/2+.002-.0075*math.sin(math.pi*i/32),T0*i/32) for i in range(33)]; run=[0]
    for p,q in zip(arch,arch[1:]): run.append(run[-1]+math.dist(p,q))
    cover=blocked(color,lettering(title,L,run[-1]),(0,(.13,.040,.016),.55) if color[0]>.4 else (.75,(.88,.61,.25),.34))
    g.append(obj('spine',[(xx*L/2,*p) for p in arch for xx in (-1,1)],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(32)],cover,[(u,r/run[-1]) for r in run for u in (0,1)]))
    for xx in ([-.088,.088] if bands==2 else [-.095,-.088,.088,.095]):
        V=[(xx+q*.0010,-D/2+.0016-.0075*math.sin(math.pi*i/16),T0*i/16) for i in range(1,16) for q in (-1,1)]; g.append(obj('band',V,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(14)],G))
    return group(g,x,y,z,rz)
