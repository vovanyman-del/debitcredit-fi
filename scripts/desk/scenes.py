# The desks behind the page titles, path traced in Blender (pip install bpy pillow).
#   DESK=/tmp/desk node scripts/desk/textures.mjs            (needs npm run preview)
#   DESK=/tmp/desk python scripts/desk/scenes.py binder,tax /tmp/desk 2016 840 32 0   stills and sheet corners
#   DESK=/tmp/desk python scripts/desk/scenes.py binder,tax /tmp/desk 2016 840 26 6   the sheet being lifted
#   python scripts/desk/pack.py /tmp/desk                    web images and deskScenes.ts
import os, sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
P=lambda k:paper(T+f'face{k}.png')
A=lambda n,tint=(.86,.84,.79):paper(T+n+'.png',tint)
SPOTS=[]
def spot(o,kind,hero=False): SPOTS.append((o,kind,hero)); return o
def main(k,corner,base,x,y,z,rz,tint=(.86,.84,.79),**o): return spot(place(sheet(paper(T+f'face{k}.png',tint),f=bend(base,.21,.297,corner,**o),nx=60,ny=80),x,y,z,rz),k,True)
def signing():
    place(stack(70,paper(),turn=.25),.02,0,0,-9); main(4,(-1,-1),lift((1,0),.004,.42,seed=2),.02,0,.0086,-9.4)
    spot(place(sheet(P(3),f=lift((0,0),.006,.3,seed=5)),-.12,.06,.0004,17),3)
    lay_pen(.105,-.06,.0092,68); place(clip(),-.03,.133,.0095,170)
def receipt(x,y,z,rz,**k): return spot(place(sheet(paper(T+'face0.png',(.88,.87,.84)),.092,.13,f=k.pop('f',None) or curled(.092,.13,k.pop('flat',.7),k.pop('radius',.024),**k),nx=20,ny=70),x,y,z,rz),0)
def calculator(x,y,z,rz):
    body=simple((.030,.034,.031),.42,0,('n',1400,.10,.0002)); key=simple((.74,.71,.64),.5); dark=simple((.055,.075,.066),.5); warm=simple((.62,.25,.09),.48); ink=simple((.02,.02,.02),.6); pale=simple((.86,.84,.78),.6)
    g=[rounded(.104,.158,.013,.010,body,.0025)]
    lcd=sheet(screen(T+'lcd.png',.0),.080,.0205,nx=1,ny=1); m=paper(T+'lcd.png',(.80,.86,.74)); lcd.data.materials[0]=m
    b=rounded(.088,.028,.0012,.003,simple((.01,.012,.011),.15),.0004); g+=[place(b,0,.052,.0126),place(lcd,0,.052,.01395)]
    rows=[['C','%','/','x'],['7','8','9','-'],['4','5','6','+'],['1','2','3','='],['0','00',',','M']]
    for r,row in enumerate(rows):
        for c,s in enumerate(row):
            kx,ky=-.0345+c*.023,.022-r*.0215; op=c==3 or r==0; o=rounded(.0185,.0165,.0052,.0032,warm if s=='=' else dark if op else key,.0013); g.append(place(o,kx,ky,.0125)); g.append(text(s,.0085,pale if op else ink,kx,ky,.01782))
    return group(g,x,y,z,rz)
def pricing():
    main(1,(1,-1),lift((0,1),.006,.4,seed=3),-.045,.015,.0006,9)
    receipt(-.185,-.05,.0022,-14,seed=1); receipt(-.175,.07,.0030,21,seed=4,flat=.6)
    calculator(.135,.045,.0002,-13); lay_pen(.03,-.175,.0002,-80)
def phone(x,y,z,rz):
    rim=simple((.55,.36,.20),.22,1); glass=simple((.004,.004,.004),.05)
    g=[rounded(.0745,.1545,.0080,.0118,rim,.0022),place(rounded(.0722,.1522,.0004,.0107,glass,.0003),0,0,.0079)]
    s=rounded(.0690,.1490,.0002,.0092,screen(T+'phone.png',.9),.00005); me=s.data; u=me.uv_layers.new()
    for l in me.loops: v=me.vertices[l.vertex_index].co; u.data[l.index].uv=(v.x/.069+.5,v.y/.149+.5)
    g.append(place(s,0,0,.0083)); return group(g,x,y,z,rz)
def portal():
    spot(place(sheet(P(2),f=lift((0,1),.010,.35,seed=6)),-.06,.03,.0005,15),2)
    spot(place(sheet(paper(T+'face0.png',(.88,.87,.84)),.092,.13,f=bend(curled(.092,.13,.72,.03,seed=2),.092,.13,(-1,-1),.085,1.0),nx=40,ny=70),-.055,-.06,.0024,-15),0,True); phone(.10,.0,.0004,-11)
def envelope(x,y,z,rz,m,lining):
    w,h=.229,.162; g=[sheet(m,w,h,f=lambda u,v:.0016*math.sin(math.pi*u)*math.sin(math.pi*v)+.0009)]
    def tri(a,b,c,zz,mm,bow=.0008,n=24):
        V=[];F=[]
        for i in range(n+1):
            for j in range(i+1):
                t=i/n; k=j/i if i else 0; p=[c[q]+(a[q]-c[q])*t*(1-k)+(b[q]-c[q])*t*k for q in (0,1)]; V.append((p[0],p[1],zz+bow*math.sin(math.pi*t*.9)+.0016*math.sin(math.pi*(p[0]/w+.5))*math.sin(math.pi*max(0,min(1,p[1]/h+.5)))))
        for i in range(n):
            for j in range(i+1):
                a0=i*(i+1)//2+j; b0=(i+1)*(i+2)//2+j; F.append((a0,b0,b0+1)); 
                if j<i: F.append((a0,b0+1,a0+1))
        return obj('tri',V,F,mm)
    g+=[tri((-w/2,-h/2),(-w/2,h/2),(.006,-.008),.0013,m),tri((w/2,h/2),(w/2,-h/2),(-.006,-.008),.0015,m),tri((-w/2,-h/2),(w/2,-h/2),(0,.012),.0019,m)]
    flap=tri((-w/2,0),(w/2,0),(0,.088),0,lining,.004); g.append(place(flap,0,h/2,.0022,0,24))
    return group(g,x,y,z,rz)
def card(x,y,z,rz,tilt=0): 
    g=[place(stack(1,paper(None,(.88,.62,.30)),.085,.055,0,0,.0005),0,0,0),place(sheet(A('card',(.88,.86,.81)),.085,.055,nx=2,ny=2),0,0,.00055)]
    return group(g,x,y,z,rz,tilt)
def contact():
    cream=paper(None,(.80,.72,.58)); envelope(-.045,.03,.0004,11,cream,paper(None,(.03,.10,.075)))
    spot(place(sheet(P(1),.205,.105,f=bend(lift((1,1),.004,.4,seed=8),.205,.105,(1,-1),.09,1.0),uv=(0,.64,1,1)),.145,.075,.0036,-9),1,True)
    card(.105,-.055,.0010,-12); lay_pen(-.06,-.115,.0002,-84)
def folder(x,y,z,rz,pages=40,show=None):
    L=leather(); W,H=.232,.318; g=[rounded(W,H,.0028,.006,L,.0011)]
    st=stack(pages,paper(),.21,.297,.0010,.25,.00012); g.append(place(st,.004,0,.0029)); top=.0029+pages*.00012+.0006
    cover=[rounded(W,H,.0028,.006,L,.0011)]; em=sheet(foil(T+'mask.png',None,1,1),W*.97,H*.94,nx=1,ny=1); cover.append(place(em,0,.03,.00286))
    t=simple((.42,.33,.17),.7); n=70
    for i in range(n): 
        for sx in (-1,1): cover.append(place(box(.0026,.0005,.0004,t,.00015,2),sx*(W/2-.006),-H/2+.008+i*(H-.016)/(n-1),.0027,90))
    if show is not None: spot(place(sheet(P(show),f=lift((1,0),.0004,.3)),.004,0,top-.0005),show,True)
    c=group([group(cover,W/2,0,0)],-W/2,0,top,0,0,-K[0]*17); g+=[c,box_spine(L,H,top)]
    if show is not None: g.append(SPOTS[-1][0])
    return group(g,x,y,z,rz),top+.0028+z
def box_spine(L,H,top):
    pts=[(-.114-.004*math.sin(math.pi*i/10),.0014+(top)*i/10) for i in range(11)]
    return obj('spine',[(x,yy*(H/2-.003),z) for x,z in pts for yy in (-1,1)],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(10)],L)
def about():
    folder(-.015,.02,.0002,12,46,4); card(.165,-.07,.0004,-16); card(.150,-.035,.0002,8); lay_pen(.165,.09,.0002,-20)
def file():
    folder(.03,.01,.0002,-10,60,3); key(-.135,-.085,.0002,35); lay_pen(-.135,.055,.0002,-12)
def block(tex,side,hmax=.017,W=.148,H=.212):
    # One half of an open book: the leaf rolls out of the gutter and falls to the fore edge.
    def z(t): return hmax*(1-math.exp(-t*9))*(1-.42*t*t)+.0012
    def f(u,v): t=u if side>0 else 1-u; return (side*(t*W*(.985+.015*t)),(v-.5)*H,z(t)+.0004*noise.noise(Vector((u*3,v*3,side))))
    g=[sheet(A(tex,(.85,.81,.72)),W,H,f=f,nx=60,ny=20)]
    n=40; V=[];F=[]
    for yy in (-1,1):
        for i in range(n+1): t=i/n; V+=[(side*t*W*(.985+.015*t),yy*H/2,z(t)-.0002),(side*t*W*(.985+.015*t),yy*H/2,.0012)]
    m=2*(n+1)
    for i in range(n): F+=[(2*i,2*i+1,2*i+3,2*i+2),(m+2*i,m+2*i+2,m+2*i+3,m+2*i+1)]
    F.append((2*n,2*n+1,m+2*n+1,m+2*n)); g.append(obj('block',V,F,edge(),smooth=False)); return g
def book():
    L=leather((.020,.060,.046)); g=block('page1',-1)+block('page2',1)+[rounded(.312,.226,.0016,.004,L,.0006)]
    # A lifted leaf on the right.
    W,H=.146,.212
    def leaf(u,v):
        x,z=W*(u-.10*u*u),.0165*(1-math.exp(-u*9))+.016*u**1.7+.004*u*u*v+.0006; a=K[0]*.75*(1-math.exp(-u*3)); return (x*math.cos(a)-z*math.sin(a),(v-.5)*H,z*math.cos(a)+x*math.sin(a))
    g.append(spot(sheet(A('page2',(.85,.81,.72)),W,H,f=leaf,nx=50,ny=20),-1,True))
    rib=simple((.33,.045,.025),.55); pts=[(-.0,.11,.004),(-.006,.03,.0195),(-.012,-.05,.0190),(-.02,-.108,.0170),(-.027,-.135,.0014),(-.035,-.165,.0008)]
    V=[];F=[]
    for i in range(61):
        t=i/60*(len(pts)-1); k=min(int(t),len(pts)-2); q=t-k; q=q*q*(3-2*q); p=[pts[k][j]*(1-q)+pts[k+1][j]*q for j in range(3)]; V+=[(p[0]-.0028,p[1],p[2]+.0010),(p[0]+.0028,p[1],p[2]+.0010)]
        if i<60: F.append((2*i,2*i+1,2*i+3,2*i+2))
    g.append(obj('ribbon',V,F,rib)); group(g,.0,.0,.0002,-7)
def binder():
    L=leather(); G=brass(); W,H=.255,.318
    g=[place(rounded(W,H,.003,.006,L,.0012),W/2+.026,0,0),place(rounded(W,H,.003,.006,L,.0012),-W/2-.026,0,0),place(box(.05,H,.0026,L,.0008),0,0,0),place(rounded(.030,.27,.0016,.004,G,.0005),0,0,.0027)]
    g+=[place(stack(70,paper(),.21,.297,.0009,.18),.139,0,.0032),place(stack(26,paper(),.21,.297,.0009,.18),-.139,0,.0032)]
    r=main(2,(1,-1),lift((1,0),.004,.45,seed=2),.139,0,.0118,.2); l=place(sheet(P(5),f=lift((0,0),.006,.3,seed=7)),-.139,0,.0066,-.3); g+=[r,l]; spot(l,5)
    hole=simple((.01,.01,.01),.9)
    for y in (-.12,-.04,.04,.12):
        g.append(wire([(-.041,y,.0055),(-.036,y,.016),(-.018,y,.0255),(0,y,.028),(.018,y,.0275),(.036,y,.0215),(.042,y,.0110)],.0016,G))
        for x,z in ((.042,.0127),(-.041,.0074)): g.append(place(lathe([(0,0),(.0030,0)],hole,24),x,y,z))
    for i,c in enumerate(((.70,.44,.20),(.03,.14,.10),(.62,.20,.08),(.76,.68,.52))): g.append(place(rounded(.022,.046,.0006,.004,paper(None,c),.0002),.249,.105-i*.056,.0040+.0018*(3-i)))
    group(g,.03,.01,.0002,-10)
def bulldog(x,y,z,rz,gap):
    G=brass(); w=.034; prof=[(-.013,gap/2+.0002),(0,gap/2+.0075),(0,-gap/2-.0075),(-.013,-gap/2-.0002)]
    V=[(a,yy*w/2,b) for yy in (-1,1) for a,b in prof]; o=obj('clamp',V,[(0,1,5,4),(1,2,6,5),(2,3,7,6)],G,smooth=False); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.0006; b=o.modifiers.new('b','BEVEL'); b.width=.0012; b.segments=4
    h=wire([(-.012,-.006,gap/2+.0010),(-.022,-.0085,gap/2+.0014),(-.034,-.006,gap/2+.0018),(-.037,0,gap/2+.0020),(-.034,.006,gap/2+.0018),(-.022,.0085,gap/2+.0014),(-.012,.006,gap/2+.0010)],.0008,G)
    return group([o,h],x,y,z,rz)
def handover():
    st=group([stack(120,paper(),.21,.297,.0016,.35),main(2,(1,-1),lift((1,0),.004,.35,seed=9),0,0,.0148,.4)],.055,.01,.0002,-11)
    a=math.radians(-11+90); bulldog(.055-math.sin(math.radians(-11))*.1495,.01+math.cos(math.radians(-11))*.1495,.0077,79,.0152)
    k=paper(None,(.56,.40,.23)); g=[rounded(.226,.312,.0007,.004,k,.0002),place(stack(46,paper(),.21,.297,.0012,.3),0,-.002,.0008),place(sheet(k,.226,.306,f=lambda u,v:.0035*(1-u)+.0003),0,.003,.0066)]
    group(g,-.16,.045,.0002,16)
def process():
    receipt(-.20,-.075,.0022,-19,seed=1); receipt(-.175,.02,.0052,9,seed=3,flat=.62); receipt(-.225,.045,.0006,26,seed=5)
    place(stack(16,paper(),turn=.5),-.055,.03,0,6); spot(place(sheet(P(1),f=lift((1,0),.004,.35,seed=3)),-.055,.03,.0021,6),1)
    place(stack(48,paper(),turn=.25),.10,.0,.0024,-9); main(5,(-1,-1),lift((1,0),.004,.4,seed=4),.10,.0,.0084,-9); lay_pen(.165,-.075,.0090,62)
def pile():
    random.seed(7)
    for i in range(11):
        x,y=random.gauss(.0,.075),random.gauss(.0,.040); c=curled(.092,.13,random.uniform(.45,.75),random.uniform(.03,.07),seed=i,both=i%3==0); w=crumple(.0035,i*1.7)
        g=(lambda c,w:lambda u,v:(lambda q:(q[0],q[1],q[2]+w(u,v)))(c(u,v)))(c,w); hero=i==10
        if hero: x,y=.02,-.045; g=bend(g,.092,.13,(1,-1),.085,1.0)
        spot(place(sheet(paper(T+'face0.png',(.88,.87-.03*random.random(),.82-.08*random.random())),.092,.13,f=g,nx=60,ny=80),x,y,.0006+i*.0026,(-14 if hero else random.uniform(-80,80)),random.uniform(-2,2),random.uniform(-2,2)),0,hero)
def start():
    m=paper(None,(.84,.81,.73)); L=leather((.10,.035,.016)); W,H=.13,.19
    def page(side): return lambda u,v:(lambda t:(side*t*W,(v-.5)*H,.008*(1-math.exp(-t*9))*(1-.35*t*t)+.0022))(u if side>0 else 1-u)
    g=[rounded(W*2+.008,H+.008,.0015,.004,L,.0006)]+[sheet(m,W,H,f=page(q),nx=50,ny=8) for q in (-1,1)]
    ink=simple((.45,.42,.36),.8)
    for q in (-1,1):
        for i in range(17): g.append(wire([(q*(.014+t*.104),.076-i*.0093,.0025+.008*(1-math.exp(-(.014+t*.104)/W*9))*(1-.35*((.014+t*.104)/W)**2)) for t in (0,.06,.14,.25,.4,.6,.8,1)],.00010,ink,res=4))
    group(g,.055,.045,.0002,-10); main(1,(-1,-1),lift((0,1),.006,.4,seed=3),-.075,-.0,.0004,13); cup(.165,-.085,.0002,-35); lay_pen(.06,.04,.0092,64)
def tax():
    place(stack(34,paper(),turn=.3),-.04,.01,0,8); main(5,(-1,-1),lift((1,0),.004,.4,seed=4),-.04,.01,.0043,8); calculator(.125,.0,.0002,-9); receipt(-.155,.075,.0060,24,seed=4,flat=.6); lay_pen(.05,-.165,.0002,-78)
# The spines are the one thing on the desks that speaks the language of the page: accounting, taxes, company law.
SPINES={'fi':('KIRJANPITO','VEROTUS','YHTIÖOIKEUS'),'ru':('БУХГАЛТЕРИЯ','НАЛОГИ','АКЦИОНЕРНОЕ ПРАВО'),'en':('ACCOUNTING','TAXATION','COMPANY LAW'),
 'et':('RAAMATUPIDAMINE','MAKSUD','ÜHINGUÕIGUS'),'uk':('БУХГАЛТЕРІЯ','ПОДАТКИ','КОРПОРАТИВНЕ ПРАВО')}
def books(locale):
    accounting,tax,law=SPINES[locale]
    closed(.0,.02,.0002,-5,(.018,.062,.047),law,T0=.034); closed(.006,.022,.0344,-1,(.12,.032,.018),tax,.226,.158,.027); closed(-.004,.024,.0616,-9,(.60,.44,.24),accounting,.212,.148,.024,4)
    lay_pen(.05,-.125,.0002,-76); receipt(.165,-.01,.0006,-24,seed=2)
D=dict
S={'signing':(signing,D(dx=.02)),'pricing':(pricing,D(az=4,dx=.03,d=.92)),'portal':(portal,D(d=.76,h=.66,az=-6)),'contact':(contact,D(d=.86,h=.62,dx=.055)),'about':(about,D(az=5,dx=.035)),
 'file':(file,D(d=.80,h=.60,az=-5)),'book':(book,D(d=.80,h=.54,dx=.02)),'binder':(binder,D(d=1.22,h=.86,dx=.05)),'handover':(handover,D(d=.94,h=.60,az=6)),'process':(process,D(d=1.0,h=.72,dx=.05)),
 'pile':(pile,D(d=.62,h=.44)),'start':(start,D(d=.98,h=.68,az=-4,dx=.055)),'tax':(tax,D(d=.86,h=.70,az=-7,dx=.025))}
for q in SPINES: S['books-'+q]=(lambda q=q:books(q),D(d=.84,h=.40,z=.03,dx=.03,sun=(-.80,-.42,.80)))
def cam(d=.88,h=.64,az=0,z=.0,lens=58,f=6.3,dx=0,sun=None):
    # The page title stands on the left, so the desk is composed around 73 % of the width.
    a=math.radians(az); d*=1.12; h*=1.12; D_=math.hypot(d,h); x=-.50*D_*18/lens+dx; y=.022; t=(x*math.cos(a)-y*math.sin(a),x*math.sin(a)+y*math.cos(a),z)
    return camera((t[0]+d*math.sin(a),t[1]-d*math.cos(a),h+z),t,lens,f,(0,-.03,.01+z))
def corners(o,c):
    from bpy_extras.object_utils import world_to_camera_view as W
    v=o.data.vertices; n=len(v); nx=next(i for i in range(1,n) if abs(o.data.uv_layers[0].data[0].uv.y-0)>=0 and v[i].co.y-v[0].co.y>1e-9 and abs(v[i].co.x-v[0].co.x)<.02 and i>5)
    return [[round(q.x*100,2),round((1-q.y)*100,2)] for q in (W(bpy.context.scene,c,o.matrix_world@v[i].co) for i in (0,nx-1,n-1,n-nx))]
def bounds(objs,c):
    from bpy_extras.object_utils import world_to_camera_view as W
    p=[W(bpy.context.scene,c,o.matrix_world@v.co) for o in objs for v in o.data.vertices]; return min(q.x for q in p),min(q.y for q in p),max(q.x for q in p),max(q.y for q in p)
def build(name,k):
    reset(); SPOTS.clear(); __import__('kit')._img.clear(); K[0]=k; random.seed(4); desk(); f,o=S[name]; f(); room(d=o.get('sun')); c=cam(**o)
    s=bpy.context.scene; s.render.resolution_x=2016; s.render.resolution_y=840; bpy.context.view_layer.update(); return c
if __name__=='__main__':
    import json
    names,out,w,h,n,frames=sys.argv[-6:]; w,h,n=int(w),int(h),int(n)
    for name in names.split(','):
        try:
            c=build(name,0); s=bpy.context.scene; info={'spots':[{'kind':k,'hero':hero,'at':corners(o,c)} for o,k,hero in SPOTS]}
            if frames=='0': json.dump(info,open(f'{out}/{name}.json','w')); render(f'{out}/{name}.png',w,h,n); continue
            if name.startswith('books'): continue
            b=[bounds([o for o,_,hero in SPOTS if hero],c)]; build(name,1); c=bpy.context.scene.camera; b.append(bounds([o for o,_,hero in SPOTS if hero],c))
            # Room for the shadow, and a rim that is feathered into the still.
            x0,y0,x1,y1=min(q[0] for q in b)-.03,min(q[1] for q in b)-.06,max(q[2] for q in b)+.07,max(q[3] for q in b)+.06
            if name in('about','file'): x0-=.02; x1+=.05; y1+=.10
            y0=0  # shadows fall towards the reader, right down to the edge of the picture
            if name=='pricing': x1+=.10
            # Whole pixels at both render sizes, so the lifted sheet sits exactly on the still.
            x0,y0,x1,y1=[max(0,min(1,q)) for q in (math.floor(x0*48)/48,math.floor(y0*20)/20,math.ceil(x1*48)/48,math.ceil(y1*20)/20)]; info=json.load(open(f'{out}/{name}.json')); info['region']=[x0,1-y1,x1,1-y0]; json.dump(info,open(f'{out}/{name}.json','w'))
            for i in range(1,int(frames)+1):
                t=i/int(frames); build(name,t); r=bpy.context.scene.render; r.use_border=r.use_crop_to_border=True; r.border_min_x,r.border_min_y,r.border_max_x,r.border_max_y=x0,y0,x1,y1; render(f'{out}/{name}-{i}.png',w if i==int(frames) else 1200,h if i==int(frames) else 500,n if i==int(frames) else max(8,n//2))
        except Exception: import traceback; traceback.print_exc()
