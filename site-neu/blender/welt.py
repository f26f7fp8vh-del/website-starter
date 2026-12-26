"""Baut die Welt des Rundgangs. Aufruf: python3.13 blender/welt.py dist/roh.glb
Koordinaten: X rechts, Y nach hinten (Berg), Z oben, 1 Einheit = 1 Meter."""
import bpy, bmesh, sys, math, random
from mathutils import Vector, Matrix, noise
from mathutils.bvhtree import BVHTree
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
C=lambda h:tuple((lambda c:c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in(0,2,4))
HOLZ,HELL,TIEF,BLAU,KREIDE,ROT=C('E3B679'),C('F0D3A6'),C('0B2140'),C('1450C8'),C('F1F4F7'),C('FF4A1C')
STAHL,LEDER,WAND,GRAS,ERDE,DACH,DUNKELHOLZ,GLAS=C('8E9BAA'),C('8A4B2A'),C('EDF1F5'),C('7FA65A'),C('8C6D50'),C('6E3B2A'),C('9A6235'),C('BFDDF5')
objs={}
def B(name):
    if name not in objs: objs[name]=(bmesh.new(),[]); objs[name][0].loops.layers.float_color.new('Col')
    return objs[name][0]
def paint(bm,faces,col,jit=0):
    l=bm.loops.layers.float_color['Col']; j=1+random.uniform(-jit,jit)
    for f in faces:
        for lo in f.loops: lo[l]=(*[min(1,c*j) for c in col],1)
def merge(name,tmp,col,jit=0,M=None):
    if M: tmp.transform(M)
    me=bpy.data.meshes.new('t'); tmp.to_mesh(me); tmp.free()
    bm=B(name); n=len(bm.faces); bm.from_mesh(me); bm.faces.ensure_lookup_table(); paint(bm,bm.faces[n:],col,jit); bpy.data.meshes.remove(me)
def box(name,c,s,col,bev=.015,rot=0,jit=0,cuts=0,taper=0,rx=0,ry=0):
    t=bmesh.new(); bmesh.ops.create_cube(t,size=1)
    for v in t.verts:
        if taper and v.co.z>0: v.co.x*=1-taper; v.co.y*=1-taper*.6
        v.co=Vector((v.co.x*s[0],v.co.y*s[1],v.co.z*s[2]))
    if bev: bmesh.ops.bevel(t,geom=t.edges[:],offset=min(bev,min(s)*.45),segments=3 if bev>.025 and min(s)>.1 else 1 if min(s)<.09 else 2,affect='EDGES',profile=.5)
    if cuts: bmesh.ops.subdivide_edges(t,edges=[e for e in t.edges if e.calc_length()>.5],cuts=cuts,use_grid_fill=True)
    merge(name,t,col,jit,Matrix.Translation(c)@Matrix.Rotation(rot,4,'Z')@Matrix.Rotation(ry,4,'Y')@Matrix.Rotation(rx,4,'X'))
def cyl(name,a,b,r,col,seg=16,r2=None,jit=0):
    a,b=Vector(a),Vector(b); d=b-a; t=bmesh.new()
    bmesh.ops.create_cone(t,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=d.length)
    merge(name,t,col,jit,Matrix.Translation((a+b)/2)@d.to_track_quat('Z','Y').to_matrix().to_4x4())
def torus(name,c,R,r,col,axis='Y',a=40,b=14):
    t=bmesh.new(); vs=[]
    for i in range(a):
        for j in range(b):
            u,w=2*math.pi*i/a,2*math.pi*j/b; x=(R+r*math.cos(w)); vs.append(t.verts.new((x*math.cos(u),r*math.sin(w),x*math.sin(u))))
    for i in range(a):
        for j in range(b): t.faces.new([vs[i*b+j],vs[i*b+(j+1)%b],vs[(i+1)%a*b+(j+1)%b],vs[(i+1)%a*b+j]])
    bmesh.ops.recalc_face_normals(t,faces=t.faces)
    merge(name,t,col,0,Matrix.Translation(c))
def ball(name,c,r,col,s=(1,1,1),sub=3):
    t=bmesh.new(); bmesh.ops.create_icosphere(t,subdivisions=sub,radius=r); merge(name,t,col,0,Matrix.Translation(c)@Matrix.Diagonal((*s,1)))

# ---------- Gelaende: Halle steht unten, das Turnerheim oben am Waldrand
def hoehe(x,y):
    if y<6.2: return -.12
    t=min(1,(y-6.2)/15); h=8.6*(t*t*(3-2*t))
    # Verebnung fuer das Turnerheim
    d=max(0,1-math.hypot((x+2.5)/9.0,(y-19.6)/5.2)); f=min(1,d*2.4)
    h+=noise.noise(Vector((x*.18,y*.18,3)))*1.1*min(1,t*3)*(1-f)
    return h*(1-f)+8.0*f-.12
t=bmesh.new(); X0,X1,Y0,Y1=-13,13,-8.5,26; nx,ny=66,88; g=[]
def rand(x,y):  # weich gerundeter Umriss
    cx,cy=(X0+X1)/2,(Y0+Y1)/2; u,v=(x-cx)/(X1-cx),(y-cy)/(Y1-cy); return (cx+(X1-cx)*u*math.sqrt(1-v*v*.10),cy+(Y1-cy)*v*math.sqrt(1-u*u*.06))
for j in range(ny+1):
    r=[]
    for i in range(nx+1):
        x,y=rand(X0+(X1-X0)*i/nx,Y0+(Y1-Y0)*j/ny); r.append(t.verts.new((x,y,hoehe(x,y))))
    g.append(r)
for j in range(ny):
    for i in range(nx): t.faces.new([g[j][i],g[j][i+1],g[j+1][i+1],g[j+1][i]])
rim=g[0]+[r[-1] for r in g[1:]]+g[-1][-2::-1]+[r[0] for r in g[-2:0:-1]]
# Sockel in drei ruhigen Schichten
lagen=[rim]
for tief,ein in((.16,.996),(.17,.99),(.62,.985),(.63,.978),(1,.97)):
    lagen.append([t.verts.new((v.co.x*ein,v.co.y*ein,v.co.z+(-1.7-v.co.z)*tief)) for v in rim])
wall=[]; schicht=[]
for a,(o,u) in enumerate(zip(lagen,lagen[1:])):
    for k in range(len(rim)): wall.append(t.faces.new([o[k],u[k],u[(k+1)%len(rim)],o[(k+1)%len(rim)]])); schicht.append(a)
bmesh.ops.recalc_face_normals(t,faces=t.faces); nw=len(wall)
me=bpy.data.meshes.new('t'); t.to_mesh(me); t.free(); bm=B('Gelaende'); bm.from_mesh(me); bm.faces.ensure_lookup_table()
L=bm.loops.layers.float_color['Col']; HOF=C('D3DBE4'); wieviel=nx*ny; LAGE=[C('5F8A48'),C('5F8A48'),C('B08A64'),C('B08A64'),C('8C6D50')]
for nr,f in enumerate(bm.faces):
    side=nr>=wieviel
    for lo in f.loops:
        p=lo.vert.co; n=noise.noise(p*.55)*.5+.5
        if side: c=HOF if p.y<6.4 and schicht[nr-wieviel]<2 else LAGE[schicht[nr-wieviel]]
        elif p.y<6.4: c=HOF
        else: c=[a*(.82+.3*n) for a in GRAS]
        lo[L]=(*[min(1,q) for q in c],1)

def matte(x,y,z,l,b,h,name='Matten',farbe=BLAU):
    box(name,(x,y,z+h/2),(l,b,h),farbe,.055,cuts=5)
    for s in(-1,1):
        box(name,(x,y+s*(b/2+.001),z+h*.5),(l-.16,.008,.014),KREIDE,0,cuts=3); box(name,(x+s*(l/2+.001),y,z+h*.5),(.008,b-.16,.014),KREIDE,0,cuts=2)
        for q in(-.3,.3): box(name,(x+l*q,y+s*(b/2+.012),z+h*.5),(.2,.02,.035),TIEF,.006)
# ---------- Halle
W,D,H=9,5.5,4.3
box('Halle',(0,0,-.2),(2*W+.5,2*D+.5,.22),TIEF,.03,cuts=0)
box('Halle',(0,0,-.05),(2*W,2*D,.08),HOLZ,0)
y=-D; k=0
while y<D-.01:                       # Parkett: einzelne Dielen
    x=-W-random.uniform(0,1.6)
    while x<W:
        a,b=max(x,-W),min(x+1.8,W)
        if b-a>.05:
            t=bmesh.new(); n=max(1,round((b-a)/.45)); lo=[(t.verts.new((a+(b-a)*i/n,y,0)),t.verts.new((a+(b-a)*i/n,y+.25,0))) for i in range(n+1)]
            for i in range(n): t.faces.new([lo[i][0],lo[i+1][0],lo[i+1][1],lo[i][1]])
            merge('Boden',t,HOLZ,.085)
        x+=1.8
    y+=.25
# Rueckwand mit Fensterband und Tuer (Tuer bei x 5.0..6.6)
def wand_h(x0,x1,z0,z1,col=WAND): box('Waende',((x0+x1)/2,D+.12,(z0+z1)/2),(x1-x0,.24,z1-z0),col,.012,cuts=3)
wand_h(-W-.24,5.0,0,2.2); wand_h(6.6,W+.24,0,2.2); wand_h(-W-.24,W+.24,3.75,H)
wand_h(5.0,6.6,2.2,2.45)
for x in [-9.12,-6.3,-3.5,-.7,2.1,4.9,6.7,9.12]: box('Waende',(x,D+.12,3),(.24 if abs(x)>9 else .16,.24,1.6),WAND,.012,cuts=2)
box('Waende',(0,D+.12,2.24),(2*W+.48,.26,.09),TIEF,.01,cuts=3)
for a,b in zip([-9,-6.22,-3.42,-.62,2.18,4.98,6.78],[-6.38,-3.58,-.78,2.02,4.82,6.62,9]):
    box('Glas',((a+b)/2,D+.12,3.02),(b-a,.03,1.48),GLAS,0)
    cyl('Waende',((a+b)/2,D+.12,2.28),((a+b)/2,D+.12,3.76),.025,STAHL,8)
# Prallschutz: Mattenblau, wie in Schulturnhallen
box('Waende',(-2.12,D-.03,1.02),(13.9,.06,1.9),BLAU,.02,cuts=4); box('Waende',(7.9,D-.03,1.02),(2.2,.06,1.9),BLAU,.02,cuts=3)
for x in range(-9,5,2): box('Waende',(x+.0,D-.065,1.02),(.02,.02,1.88),TIEF,0)
# linke Wand
box('Waende',(-W-.12,0,H/2),(.24,2*D,H),WAND,.012,cuts=5)
box('Waende',(-W+.03,-3.2,1.02),(.06,4.4,1.9),BLAU,.02,cuts=4)
# rechte Wand nur als niedriger Schnitt
box('Waende',(W+.12,0,.22),(.24,2*D+.24,.44),TIEF,.02,cuts=4)
# Wanduhr, Heizkoerper unter den Fenstern, Bank und Ballkorb
cyl('Waende',(-W+.0,3.95,3.35),(-W+.06,3.95,3.35),.3,TIEF,40); cyl('Waende',(-W+.05,3.95,3.35),(-W+.075,3.95,3.35),.265,KREIDE,40)
box('Waende',(-W+.085,3.95,3.43),(.012,.022,.17),TIEF,.003); box('Waende',(-W+.09,4.03,3.35),(.012,.19,.016),ROT,.003); ball('Waende',(-W+.09,3.95,3.35),.022,TIEF,sub=2)
box('Geraete',(-2.4,D-.42,.42),(3.0,.28,.05),HOLZ,.014,cuts=2); box('Geraete',(-2.4,D-.42,.2),(2.7,.04,.07),HOLZ,.006)
for s in(-1.15,0,1.15): box('Geraete',(-2.4+s,D-.42,.2),(.05,.26,.4),DUNKELHOLZ,.01)
for s in(-1,1):
    for q in(-1,1): cyl('Geraete',(3.55+s*.42,4.5+q*.28,.06),(3.55+s*.42,4.5+q*.28,.86),.014,STAHL,8); ball('Geraete',(3.55+s*.42,4.5+q*.28,.045),.045,TIEF,sub=2)
for z in(.14,.5,.84):
    for q in(-1,1): cyl('Geraete',(3.13,4.5+q*.28,z),(3.97,4.5+q*.28,z),.011,STAHL,8)
    for s in(-1,1): cyl('Geraete',(3.55+s*.42,4.22,z),(3.55+s*.42,4.78,z),.011,STAHL,8)
for bx,by,bz,br,bc in((3.32,4.4,.32,.16,ROT),(3.66,4.42,.31,.15,KREIDE),(3.5,4.63,.4,.15,BLAU),(3.82,4.6,.34,.13,C('F6B73C')),(3.3,4.42,.63,.14,C('F6B73C')),(3.62,4.46,.62,.16,BLAU),(3.44,4.62,.72,.13,LEDER),(3.8,4.56,.68,.14,ROT)): ball('Geraete',(bx,by,bz),br,bc)
# Tuerfluegel, offen nach draussen
box('Tuer_L',(5.0,D+.68,1.1),(.06,.8,2.16),ROT,.012); box('Tuer_R',(6.6,D+.68,1.1),(.06,.8,2.16),ROT,.012)
# Ringegeruest
for sx in(-1,1):
    x=1.0+sx*1.55
    cyl('Geraete',(x,2.0,0),(x,2.0,5.9),.065,STAHL); cyl('Geraete',(x,2.0,4.2),(x+sx*.9,.7,.03),.028,STAHL,10); cyl('Geraete',(x,2.0,4.2),(x+sx*.9,3.3,.03),.028,STAHL,10)
    box('Geraete',(x,2.0,.03),(.42,.42,.05),TIEF)
    for yy in(.7,3.3): box('Geraete',(x+sx*.9,yy,.02),(.18,.18,.04),TIEF)
cyl('Geraete',(-.55,2,5.9),(2.55,2,5.9),.075,STAHL)
# Ringe: eigene Objekte, Drehpunkt am Querbalken (wird im Browser gesetzt)
for n,sx in(('Ring_L',-.25),('Ring_R',.25)):
    x=1.0+sx; ball(n,(x,2,3.77),.03,STAHL,sub=2); box(n,(x,2,3.09),(.05,.03,.04),LEDER,.008); cyl(n,(x,2,5.85),(x,2,3.75),.009,STAHL,8); box(n,(x,2,3.42),(.035,.012,.72),HELL,.004); torus(n,(x,2,2.99),.104,.0155,HOLZ,a=48,b=16)
matte(1.0,2.0,0,3.9,2.2,.18)
for i in(-1.25,1.25): matte(-5+i,-2.9,0,2.49,1.9,.10,farbe=BLAU if i<0 else C('2563EB'))
box('Matten',(-8.0,-1.2,.3),(1.0,1.0,.6),ROT,.06,rot=.2,cuts=2); cyl('Matten',(-8.1,-2.75,.33),(-7.9,-2.05,.33),.33,HELL,32)
t=bmesh.new(); vs=[t.verts.new(p) for p in[(-.7,-.5,0),(.7,-.5,0),(.7,-.5,.62),(-.7,.5,0),(.7,.5,0),(.7,.5,.62)]]
for f in[(0,1,2),(3,5,4),(0,3,4,1),(1,4,5,2),(0,2,5,3)]: t.faces.new([vs[i] for i in f])
bmesh.ops.recalc_face_normals(t,faces=t.faces); bmesh.ops.bevel(t,geom=t.edges[:],offset=.04,segments=2,affect='EDGES'); merge('Matten',t,C('F6B73C'),0,Matrix.Translation((-7.7,-4.6,0))@Matrix.Rotation(-.15,4,'Z'))
# Kasten (5-teilig) und Matte
z=.0
for s in(-1,1): box('Kasten',(3.4,-3.1+s*.66,.03),(.74,.07,.06),TIEF,.012)
z=.05
for i in range(4):
    w=1.5-i*.055; d=.8-i*.08; h=.2
    box('Kasten',(3.4,-3.1,z+h/2),(d,w,h-.012),HOLZ if i%2 else HELL,.022,cuts=1)
    for s in(-1,1):                 # Griffmulden und Beschlaege
        box('Kasten',(3.4,-3.1+s*(w/2+.001),z+h*.52),(.2,.014,.062),TIEF,.006); box('Kasten',(3.4,-3.1+s*(w/2+.004),z+h*.52+.036),(.24,.016,.012),STAHL,.004)
        for q in(-1,1): box('Kasten',(3.4+q*(d/2+.001),-3.1+s*(w/2-.09),z+h/2),(.012,.05,h-.05),STAHL,.004)
    z+=h+.004
box('Kasten',(3.4,-3.1,z+.03),(.56,1.32,.06),HOLZ,.015,cuts=1)
box('Kasten',(3.4,-3.1,z+.135),(.55,1.36,.17),LEDER,.08,cuts=2)
for s in(-1,1): box('Kasten',(3.4,-3.1+s*.45,z+.139),(.556,.018,.172),C('6F3A20'),.078)
matte(5.9,-3.1,0,3.2,2.0,.24)
# Sprungbrett
t=bmesh.new(); prof=[(i/10,.05+.17*(i/10)**1.6) for i in range(11)]; vv=[[t.verts.new(((p[0]-.5)*1.2,s*.3,p[1]+q)) for p in prof] for s in(-1,1) for q in(0,.03)]
def q(a,b):
    for i in range(10): t.faces.new([a[i],a[i+1],b[i+1],b[i]])
q(vv[0],vv[2]);q(vv[1],vv[3]);q(vv[0],vv[1]);q(vv[2],vv[3])
for e in(0,10): t.faces.new([vv[0][e],vv[1][e],vv[3][e],vv[2][e]])
bmesh.ops.recalc_face_normals(t,faces=t.faces); merge('Sprungbrett',t,HELL,0,Matrix.Translation((2.1,-3.1,0)))
box('Sprungbrett',(2.1,-3.1,.02),(1.2,.6,.035),DUNKELHOLZ); box('Sprungbrett',(2.32,-3.1,.187),(.5,.5,.012),BLAU,.004,ry=-.26)
for s in(-1,1): cyl('Sprungbrett',(2.52,-3.1+s*.2,.03),(2.52,-3.1+s*.2,.17),.035,STAHL,12)
# Zirkel: Reck und Langbank
for s in(-1,1):
    cyl('Geraete',(6.6,2.2+s*.95,0),(6.6,2.2+s*.95,2.35),.045,STAHL); box('Geraete',(6.6,2.2+s*.95,.025),(1.1,.12,.05),TIEF)
cyl('Geraete',(6.6,1.2,2.32),(6.6,3.2,2.32),.018,KREIDE)
matte(6.6,2.2,0,1.9,1.5,.08)
box('Geraete',(6.9,.35,.31),(2.9,.26,.045),HOLZ,.012,cuts=2)
for s in(-1,1): box('Geraete',(6.9+s*1.1,.35,.145),(.06,.3,.29),DUNKELHOLZ)
box('Geraete',(6.9,.35,.16),(2.2,.04,.08),HOLZ)
cyl('Rolle',(8.0,-1.5,.09),(8.0,-1.1,.09),.085,ROT,28)
box('Brett',(8.0,-1.3,.19),(1.15,.3,.028),HELL,.012,cuts=1); box('Brett',(8.0,-1.3,.207),(.9,.24,.006),BLAU,.002)
for s in(-1,1): cyl('Brett',(8.0+s*.575,-1.45,.19),(8.0+s*.575,-1.15,.19),.014,TIEF,10)
# Sprossenwand: eine Sprosse je Jahrzehnt
for y in(.6,1.95,3.3): box('Geraete',(-W+.14,y,1.95),(.14,.05,3.9),HOLZ,.01,cuts=4)
for i in range(12): cyl('Sprosse_%02d'%(i+1),(-W+.2,.63,.45+i*.285),(-W+.2,3.27,.45+i*.285),.0235,HELL,18)
# ---------- Turnerheim (vereinfacht)
hx,hy,hz=-2.5,20.4,7.9; GRUEN,ROSA,LADEN=C('3F7D57'),C('F0524A'),C('2F6B52'); STEIN=C('B9B2A6')
box('Haus',(hx,hy,hz+.1),(5.2,3.6,1.3),STEIN,.03,cuts=2)
for i in range(46):                     # Bruchsteine im Sockel
    a=random.random(); x=hx-2.5+5.0*((i*.618)%1); z=hz+.12+.52*random.random(); box('Haus',(x,hy-1.805,z),(random.uniform(.24,.46),.05,random.uniform(.13,.2)),STEIN,.012,jit=.16)
box('Haus',(hx,hy,hz+1.75),(5.0,3.4,2.0),WAND,.02,cuts=3)
for i in range(26): box('Haus',(hx-2.45+i*.196,hy,hz+3.18),(.186,3.46,.86),DUNKELHOLZ,.012,jit=.14)   # Holzschirm aus stehenden Brettern
t=bmesh.new(); vs=[t.verts.new(p) for p in[(-2.5,-1.72,0),(-2.5,1.72,0),(-2.5,0,1.25),(2.5,-1.72,0),(2.5,1.72,0),(2.5,0,1.25)]]
for f in[(0,1,2),(3,5,4),(0,2,5,3),(1,4,5,2)]: t.faces.new([vs[i] for i in f])
bmesh.ops.recalc_face_normals(t,faces=t.faces); merge('Haus',t,DUNKELHOLZ,0,Matrix.Translation((hx,hy,hz+3.55)))
a=math.atan2(1.25,1.72)
for s in(-1,1):
    box('Haus',(hx,hy+s*1.12,hz+4.05),(6.0,2.95,.1),DUNKELHOLZ,.02,rx=-s*a,cuts=3)
    for r_ in range(8):                 # Schindelreihen
        u=-1.4+r_*.38; cy=hy+s*1.12+s*u*math.cos(a); cz=hz+4.05-u*math.sin(a)
        for k in range(10): box('Haus',(hx-2.72+k*.604,cy,cz+.085),(.594,.41,.045),DACH,0,rx=-s*(a-.07),jit=.13)
cyl('Haus',(hx-3.02,hy,hz+5.02),(hx+3.02,hy,hz+5.02),.075,C('5A2F22'),14)
for i in range(4):
    x=hx-1.8+i*1.2
    for z in(1.75,3.2):
        if i==2 and z<2: continue
        box('Haus',(x,hy-1.74,hz+z),(.62,.09,.8),HELL,.012); box('Fenster',(x,hy-1.795,hz+z),(.5,.02,.68),GLAS,0)
        box('Haus',(x,hy-1.81,hz+z),(.03,.02,.68),HELL,.004); box('Haus',(x,hy-1.81,hz+z+.1),(.5,.02,.03),HELL,.004)
        for s in(-1,1):
            box('Haus',(x+s*.45,hy-1.76,hz+z),(.25,.05,.8),LADEN,.01)
            for q in range(5): box('Haus',(x+s*.45,hy-1.79,hz+z-.28+q*.14),(.19,.02,.05),C('3B8466'),0)
        box('Haus',(x,hy-1.86,hz+z-.49),(.72,.17,.13),DUNKELHOLZ,.014)   # Blumenkiste
        for q in range(6): ball('Haus',(x-.29+q*.115,hy-1.88+random.uniform(-.04,.04),hz+z-.4+random.uniform(0,.06)),random.uniform(.045,.066),ROSA if q%3 else KREIDE,sub=1)
        for q in range(3): ball('Haus',(x-.22+q*.22,hy-1.9,hz+z-.43),.055,GRUEN,sub=1)
box('Haus',(hx+.6,hy-1.74,hz+1.47),(.9,.1,1.56),HELL,.012); box('Haus',(hx+.6,hy-1.79,hz+1.45),(.76,.06,1.46),ROT,.012)
for q in(-.19,.19): box('Haus',(hx+.6+q,hy-1.825,hz+1.75),(.24,.014,.56),C('D93C14'),.01); box('Haus',(hx+.6+q,hy-1.825,hz+1.1),(.24,.014,.5),C('D93C14'),.01)
ball('Haus',(hx+.9,hy-1.85,hz+1.42),.03,C('F6B73C'),sub=2)
for i in range(6): box('Haus',(hx,hy-1.86-.2*i,hz+.74),(5.2,.185,.07),HOLZ,.008,jit=.08,cuts=2)      # Terrasse
for x in(-2.4,-.8,.8,2.4): box('Haus',(hx+x,hy-2.8,hz+.36),(.12,.12,.72),DUNKELHOLZ,.01)
for i in range(3): box('Haus',(hx+.62,hy-3.0-i*.26,hz+.58-i*.2),(1.0,.28,.07),HOLZ,.01)
for i in range(18):
    x=hx-2.5+i*.294
    if abs(x-hx-.62)>.5: box('Haus',(x,hy-2.88,hz+1.13),(.035,.035,.72),HOLZ,.008)
box('Haus',(hx-1.2,hy-2.88,hz+1.51),(2.62,.08,.05),HOLZ,.01); box('Haus',(hx+1.82,hy-2.88,hz+1.51),(1.4,.08,.05),HOLZ,.01)
box('Haus',(hx+1.6,hy+.5,hz+4.9),(.42,.42,1.1),WAND,.02); box('Haus',(hx+1.6,hy+.5,hz+5.47),(.52,.52,.08),STEIN,.015)
# Tisch, Baenke und Lichterkette neben dem Haus
tx,ty,tz=2.5,19.35,hoehe(2.5,19.35)
for i in(-1,0,1): box('Tisch',(tx,ty+i*.235,tz+.74),(1.9,.22,.05),HOLZ,.012,jit=.07,cuts=1)
for s in(-1,1):
    box('Tisch',(tx+s*.7,ty,tz+.36),(.07,.56,.72),DUNKELHOLZ,.01); box('Tisch',(tx,ty+s*.74,tz+.43),(1.8,.26,.05),HOLZ,.012,cuts=1)
    for q in(-1,1): box('Tisch',(tx+q*.7,ty+s*.74,tz+.2),(.06,.22,.42),DUNKELHOLZ,.01)
for q,c in((-.5,BLAU),(.1,ROT),(.55,KREIDE)): cyl('Tisch',(tx+q,ty+(-.16 if c==ROT else .14),tz+.765),(tx+q,ty+(-.16 if c==ROT else .14),tz+.875),.042,c,16,.046)
cyl('Tisch',(tx-.15,ty+.05,tz+.765),(tx-.15,ty+.05,tz+.8),.16,C('F1E3CC'),28); ball('Tisch',(tx-.17,ty+.05,tz+.84),.1,C('C98A4B'),(1.25,.8,.62))
P1,P2,P3=Vector((hx+2.55,hy-1.72,hz+3.5)),Vector((4.55,18.6,hoehe(4.55,18.6)+2.9)),Vector((4.3,21.0,hoehe(4.3,21.0)+2.9))
for p in(P2,P3): cyl('Tisch',(p.x,p.y,p.z-3.1),(p.x,p.y,p.z+.05),.045,DUNKELHOLZ,12)
for A,Z,n in((P1,P2,11),(P2,P3,6),(P3,Vector((hx+2.55,hy+1.2,hz+3.5)),11)):
    vor=None
    for i in range(n*2+1):
        u=i/(n*2); p=A.lerp(Z,u); p.z-=.55*4*u*(1-u)*min(1,(Z-A).length/4)
        if vor is not None: cyl('Tisch',vor,p,.009,TIEF,6)
        if i%2 and i: ball('Lichter',(p.x,p.y,p.z-.06),.055,C('FFE3A6'),sub=1)
        vor=p
# Fichte, Laubbaum und Stein zum Vervielfaeltigen
cyl('Baum',(0,0,-.3),(0,0,.7),.085,DUNKELHOLZ,10)
for i,(z,r,h) in enumerate([(.32,.74,.95),(.72,.63,.9),(1.12,.51,.85),(1.5,.39,.8),(1.88,.27,.85)]):
    t=bmesh.new(); n=22; ri=[]
    for rr,zz,wl in((1,0,.11),(.97,.05,.1),(.62,h*.34,.05),(.27,h*.72,.0)): ri.append([t.verts.new((r*rr*(1+wl*math.cos(7*2*math.pi*j/n+i))*math.cos(2*math.pi*j/n),r*rr*(1+wl*math.cos(7*2*math.pi*j/n+i))*math.sin(2*math.pi*j/n),z+zz-(.07*r*math.cos(7*2*math.pi*j/n+i) if rr>.9 else 0))) for j in range(n)])
    top=t.verts.new((0,0,z+h)); mid=t.verts.new((0,0,z+.18))
    for A,Z in zip(ri,ri[1:]):
        for j in range(n): t.faces.new([A[j],A[(j+1)%n],Z[(j+1)%n],Z[j]])
    for j in range(n): t.faces.new([ri[-1][j],ri[-1][(j+1)%n],top]); t.faces.new([ri[0][(j+1)%n],ri[0][j],mid])
    bmesh.ops.recalc_face_normals(t,faces=t.faces); merge('Baum',t,[c*(.7+.13*i) for c in C('4E8C63')],0)
cyl('Laub',(0,0,-.3),(0,0,1.0),.09,C('7A5236'),10,.06)
for x,y,z,r in((0,0,1.35,.52),(.34,.1,1.12,.36),(-.32,-.12,1.16,.38),(.05,-.33,1.2,.34),(-.05,.32,1.08,.33),(.1,.05,1.72,.33)):
    t=bmesh.new(); bmesh.ops.create_icosphere(t,subdivisions=3,radius=r)
    for v in t.verts: v.co*=1+.09*noise.noise(v.co*5+Vector((x*9,y*9,z)))
    merge('Laub',t,[min(1,c*(.72+.28*(z-1)/.7+.12)) for c in C('86B25A')],0,Matrix.Translation((x,y,z)))
t=bmesh.new(); bmesh.ops.create_icosphere(t,subdivisions=2,radius=.3)
for v in t.verts: v.co=Vector((v.co.x*1.2,v.co.y,v.co.z*.72))*(1+.25*noise.noise(v.co*4))
merge('Stein',t,C('AEB4B8'),0)

# ---------- Umgebungsschatten in Eckpunktfarben
out=[]; allv,allf=[],[]
for n,(bm,_) in objs.items():
    bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4]); bm.normal_update()
    if n in('Glas','Baum','Laub','Stein','Lichter','Sprungbrett','Brett','Rolle') : continue
    o=len(allv); bm.verts.index_update(); allv+=[v.co[:] for v in bm.verts]; allf+=[[v.index+o for v in f.verts] for f in bm.faces]
bvh=BVHTree.FromPolygons(allv,allf)
R=[]; N=36
for i in range(N):
    z=math.sqrt((i+.5)/N); r=math.sqrt(1-z*z); p=i*2.399963; R.append(Vector((r*math.cos(p),r*math.sin(p),z)))
for n,(bm,_) in objs.items():
    L=bm.loops.layers.float_color['Col']; cache={}
    if n not in('Glas','Lichter'):
        for f in bm.faces:
            no=f.normal.copy(); q=no.to_track_quat('Z','Y')
            for lo in f.loops:
                key=(lo.vert.index,round(no.x,1),round(no.y,1),round(no.z,1)); a=cache.get(key)
                if a is None:
                    p=lo.vert.co.lerp(f.calc_center_median(),.06)+no*.012; hit=0
                    if n in('Baum','Laub','Stein'): a=.66+.34*min(1,max(0,math.hypot(p.x,p.y)/.6+(p.z*.12)))
                    else:
                        for d in R:
                            h=bvh.ray_cast(p,q@d,2.6)
                            if h[0] is not None: hit+=1-(h[3]/2.6)**.7
                        a=1-.78*hit/N
                    cache[key]=a
                c=lo[L]; lo[L]=(c[0]*a,c[1]*a,c[2]*a,1)
    me=bpy.data.meshes.new(n); bm.to_mesh(me); ob=bpy.data.objects.new(n,me); bpy.context.collection.objects.link(ob)
    for p in me.polygons: p.use_smooth=True
    me.set_sharp_from_angle(angle=math.radians(38)); me.color_attributes.active_color_index=0; me.color_attributes.render_color_index=0
    m=bpy.data.materials.new(n); m.use_nodes=True; vc=m.node_tree.nodes.new('ShaderNodeVertexColor'); vc.layer_name='Col'
    m.node_tree.links.new(vc.outputs[0],m.node_tree.nodes['Principled BSDF'].inputs['Base Color']); me.materials.append(m)
    print(n,len(me.polygons))
bpy.ops.export_scene.gltf(filepath=sys.argv[-1],export_format='GLB',export_yup=True,export_apply=True,export_texcoords=False)
