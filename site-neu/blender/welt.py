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
    if bev: bmesh.ops.bevel(t,geom=t.edges[:],offset=min(bev,min(s)*.45),segments=2,affect='EDGES',profile=.5)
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
t=bmesh.new(); X0,X1,Y0,Y1=-13,13,-8.5,26; nx,ny=78,104; g=[]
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
low=[t.verts.new((v.co.x*.985,v.co.y*.985,-1.5)) for v in rim]
wall=[t.faces.new([rim[k],low[k],low[(k+1)%len(rim)],rim[(k+1)%len(rim)]]) for k in range(len(rim))]
bmesh.ops.recalc_face_normals(t,faces=t.faces); nw=len(wall)
me=bpy.data.meshes.new('t'); t.to_mesh(me); t.free(); bm=B('Gelaende'); bm.from_mesh(me); bm.faces.ensure_lookup_table()
L=bm.loops.layers.float_color['Col']; HOF=C('C9D2DB')
for f in bm.faces:
    side=f.normal.z<.25 and min(v.co.z for v in f.verts)<-1.4
    for lo in f.loops:
        p=lo.vert.co; n=noise.noise(p*.55)*.5+.5
        if side: c=ERDE
        elif p.y<6.4: c=HOF
        else: c=[a*(.82+.3*n) for a in GRAS]
        lo[L]=(*[min(1,q) for q in c],1)

# ---------- Halle
W,D,H=9,5.5,4.3
box('Halle',(0,0,-.2),(2*W+.5,2*D+.5,.22),TIEF,.03,cuts=0)
box('Halle',(0,0,-.05),(2*W,2*D,.08),DUNKELHOLZ,0)
y=-D; k=0
while y<D-.01:                       # Parkett: einzelne Dielen
    x=-W-random.uniform(0,1.6)
    while x<W:
        a,b=max(x,-W),min(x+1.8,W)
        if b-a>.05:
            t=bmesh.new(); n=max(1,round((b-a)/.45)); lo=[(t.verts.new((a+(b-a)*i/n,y+.002,0)),t.verts.new((a+(b-a)*i/n,y+.248,0))) for i in range(n+1)]
            for i in range(n): t.faces.new([lo[i][0],lo[i+1][0],lo[i+1][1],lo[i][1]])
            merge('Boden',t,HOLZ,.075)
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
# Tuerfluegel, offen nach draussen
box('Tuer_L',(5.0,D+.68,1.1),(.06,.8,2.16),ROT,.012); box('Tuer_R',(6.6,D+.68,1.1),(.06,.8,2.16),ROT,.012)
# Ringegeruest
for sx in(-1,1):
    x=1.0+sx*1.55
    cyl('Geraete',(x,2.0,0),(x,2.0,5.9),.065,STAHL); cyl('Geraete',(x,2.0,4.2),(x+sx*.9,.7,.03),.028,STAHL,10); cyl('Geraete',(x,2.0,4.2),(x+sx*.9,3.3,.03),.028,STAHL,10)
    box('Geraete',(x,2.0,.03),(.42,.42,.05),TIEF)
    for yy in(.7,3.3): box('Geraete',(x+sx*.9,yy,.02),(.18,.18,.04),TIEF)
cyl('Geraete',(-.55,2,5.9),(2.55,2,5.9),.075,STAHL)
box('Matten',(1.0,2.0,.09),(3.9,2.2,.18),BLAU,.05,cuts=5)
box('Matten',(1.0,2.0,.095),(3.92,.05,.181),KREIDE,.0)
# Ringe: eigene Objekte, Drehpunkt am Querbalken (wird im Browser gesetzt)
for n,sx in(('Ring_L',-.25),('Ring_R',.25)):
    x=1.0+sx; cyl(n,(x,2,5.85),(x,2,3.75),.009,STAHL,8); box(n,(x,2,3.42),(.035,.012,.72),HELL,.004); torus(n,(x,2,2.99),.104,.0145,HOLZ)
# Matte und Bausteine fuer Kinder
box('Matten',(-5.0,-2.9,.05),(5.0,1.9,.10),BLAU,.04,cuts=6)
for i in(-1.25,0,1.25): box('Matten',(-5+i,-2.9,.052),(.03,1.86,.1),TIEF,0)
box('Matten',(-8.0,-1.2,.3),(1.0,1.0,.6),ROT,.06,rot=.2,cuts=2); cyl('Matten',(-8.1,-2.75,.33),(-7.9,-2.05,.33),.33,HELL,32)
t=bmesh.new(); vs=[t.verts.new(p) for p in[(-.7,-.5,0),(.7,-.5,0),(.7,-.5,.62),(-.7,.5,0),(.7,.5,0),(.7,.5,.62)]]
for f in[(0,1,2),(3,5,4),(0,3,4,1),(1,4,5,2),(0,2,5,3)]: t.faces.new([vs[i] for i in f])
bmesh.ops.recalc_face_normals(t,faces=t.faces); bmesh.ops.bevel(t,geom=t.edges[:],offset=.04,segments=2,affect='EDGES'); merge('Matten',t,C('F6B73C'),0,Matrix.Translation((-7.7,-4.6,0))@Matrix.Rotation(-.15,4,'Z'))
# Kasten (5-teilig) und Matte
z=0
for i in range(4):
    w=1.5-i*.05; d=.78-i*.075; box('Kasten',(3.4,-3.1,z+.105),(d,w,.2),HOLZ if i%2 else HELL,.012,cuts=1)
    for s in(-1,1): box('Kasten',(3.4,-3.1+s*(w/2),z+.12),(.2,.012,.05),TIEF,.005)
    z+=.21
box('Kasten',(3.4,-3.1,z+.12),(.5,1.34,.24),LEDER,.09,cuts=2)
box('Matten',(5.9,-3.1,.12),(3.2,2.0,.24),BLAU,.06,cuts=5); box('Matten',(5.9,-3.1,.125),(3.22,.05,.241),KREIDE,0)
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
box('Matten',(6.6,2.2,.04),(1.9,1.5,.08),BLAU,.03,cuts=3)
box('Geraete',(6.9,-.55,.31),(2.9,.26,.045),HOLZ,.012,cuts=2)
for s in(-1,1): box('Geraete',(6.9+s*1.1,-.55,.145),(.06,.3,.29),DUNKELHOLZ)
box('Geraete',(6.9,-.55,.16),(2.2,.04,.08),HOLZ)
ball('Geraete',(4.6,3.9,.17),.17,LEDER); ball('Geraete',(5.0,4.2,.13),.13,BLAU)
# Sprossenwand: eine Sprosse je Jahrzehnt
for y in(.6,1.95,3.3): box('Geraete',(-W+.14,y,1.95),(.14,.05,3.9),HOLZ,.01,cuts=4)
for i in range(12): cyl('Sprosse_%02d'%(i+1),(-W+.2,.6,.45+i*.285),(-W+.2,3.3,.45+i*.285),.022,HELL,12)
# ---------- Turnerheim (vereinfacht)
hx,hy,hz=-2.5,20.4,7.9
box('Haus',(hx,hy,hz+.1),(5.2,3.6,1.3),C('B9B2A6'),.03,cuts=2)
box('Haus',(hx,hy,hz+1.75),(5.0,3.4,2.0),WAND,.02,cuts=3)
for i in range(7): box('Haus',(hx,hy,hz+2.87+i*.2),(5.0,3.44-i*.0,.19),DUNKELHOLZ,.012,jit=.12) if i<4 else None
t=bmesh.new(); vs=[t.verts.new(p) for p in[(-2.5,-1.72,0),(-2.5,1.72,0),(-2.5,0,1.25),(2.5,-1.72,0),(2.5,1.72,0),(2.5,0,1.25)]]
for f in[(0,1,2),(3,5,4),(0,2,5,3),(1,4,5,2)]: t.faces.new([vs[i] for i in f])
bmesh.ops.recalc_face_normals(t,faces=t.faces); merge('Haus',t,DUNKELHOLZ,0,Matrix.Translation((hx,hy,hz+3.55)))
a=math.atan2(1.25,1.72)
for s in(-1,1): box('Haus',(hx,hy+s*1.12,hz+4.05),(6.0,2.95,.13),DACH,.02,rx=-s*a,cuts=3)
for i in range(4):
    x=hx-1.8+i*1.2
    for z in(1.75,3.2):
        if i==2 and z<2: continue
        box('Haus',(x,hy-1.74,hz+z),(.66,.07,.8),HELL,.01); box('Fenster',(x,hy-1.785,hz+z),(.54,.02,.68),GLAS,0)
box('Haus',(hx+.6,hy-1.74,hz+1.5),(.8,.08,1.45),ROT,.01)
box('Haus',(hx,hy-2.3,hz+.74),(5.2,1.2,.1),HOLZ,.01,cuts=2)
for i in range(9): box('Haus',(hx-2.5+i*.625,hy-2.86,hz+1.15),(.05,.05,.8),HOLZ,.008) if i!=5 else None
box('Haus',(hx-.95,hy-2.86,hz+1.55),(3.2,.07,.06),HOLZ,.008); box('Haus',(hx+2.05,hy-2.86,hz+1.55),(1.0,.07,.06),HOLZ,.008)
box('Haus',(hx+1.6,hy+.5,hz+4.9),(.45,.45,1.2),WAND,.02)
# Baum zum Vervielfaeltigen
cyl('Baum',(0,0,-.3),(0,0,.7),.09,DUNKELHOLZ,8)
for i,(z,r,h) in enumerate([(.35,.72,1.0),(.8,.6,.95),(1.25,.47,.9),(1.7,.34,.8),(2.1,.2,.7)]):
    t=bmesh.new(); n=12; top=t.verts.new((0,0,z+h)); mid=t.verts.new((0,0,z+.22))
    ring=[t.verts.new((r*k*math.cos(a),r*k*math.sin(a),z+(0 if j%2 else .1))) for j in range(n) for a in [2*math.pi*j/n+i*.4] for k in [1.06 if j%2 else .84]]
    for j in range(n): t.faces.new([ring[j],ring[(j+1)%n],top]); t.faces.new([ring[(j+1)%n],ring[j],mid])
    bmesh.ops.recalc_face_normals(t,faces=t.faces); merge('Baum',t,[c*(.72+.12*i) for c in C('4E8C63')],0)

# ---------- Umgebungsschatten in Eckpunktfarben
out=[]; allv,allf=[],[]
for n,(bm,_) in objs.items():
    bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4]); bm.normal_update()
    if n in('Glas','Baum') : continue
    o=len(allv); bm.verts.index_update(); allv+=[v.co[:] for v in bm.verts]; allf+=[[v.index+o for v in f.verts] for f in bm.faces]
bvh=BVHTree.FromPolygons(allv,allf)
R=[]; N=36
for i in range(N):
    z=math.sqrt((i+.5)/N); r=math.sqrt(1-z*z); p=i*2.399963; R.append(Vector((r*math.cos(p),r*math.sin(p),z)))
for n,(bm,_) in objs.items():
    L=bm.loops.layers.float_color['Col']; cache={}
    if n!='Glas':
        for f in bm.faces:
            no=f.normal.copy(); q=no.to_track_quat('Z','Y')
            for lo in f.loops:
                key=(lo.vert.index,round(no.x,1),round(no.y,1),round(no.z,1)); a=cache.get(key)
                if a is None:
                    p=lo.vert.co.lerp(f.calc_center_median(),.06)+no*.012; hit=0
                    if n=='Baum': a=.7+.3*min(1,max(0,math.hypot(p.x,p.y)/.6))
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
