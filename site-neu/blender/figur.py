"""Turnfigur als weiche Freiform (Distanzfeld). Aufruf: python3.13 blender/figur.py ziel.glb
Achsen wie im Browser: X nach vorne, Y nach oben, Z zur Seite. Hüfte im Ursprung, Arme 45 Grad abgespreizt."""
import numpy as np, sys, bpy, math
from skimage.measure import marching_cubes
S=math.sqrt(.5)
def gitter(lo,hi,h): return [np.arange(a,b,h,dtype=np.float32) for a,b in zip(lo,hi)]
def ell(p,c,r):
    q=[(p[i]-c[i])/r[i] for i in range(3)]; k0=np.sqrt(sum(a*a for a in q)); k1=np.sqrt(sum((a/r[i])**2 for i,a in enumerate(q)))+1e-6; return k0*(k0-1)/k1
def kegel(p,a,b,r1,r2):
    a,b=np.array(a,float),np.array(b,float); d=b-a; q=[p[i]-a[i] for i in range(3)]; t=np.clip(sum(q[i]*d[i] for i in range(3))/(d@d),0,1)
    return np.sqrt(sum((q[i]-d[i]*t)**2 for i in range(3)))-(r1+(r2-r1)*t)
def sm(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def koerper(p):
    x,y,z=p; az=np.abs(z); q=(x,y,az)
    d=ell(p,(-.004,.285,0),(.094,.15,.132)); d=sm(d,ell(p,(.018,.33,0),(.082,.085,.118)),.04)
    d=sm(d,kegel(p,(-.002,.2,0),(-.004,.04,0),.088,.09),.05); d=sm(d,ell(p,(-.012,-.01,0),(.1,.092,.122)),.05)
    d=sm(d,ell(q,(-.05,-.045,.055),(.062,.07,.062)),.03)
    d=sm(d,kegel(q,(-.008,.425,.03),(-.004,.41,.15),.05,.054),.045)
    # Arme
    sh=(0,.41,.165); el=(0,.41-.27*S,.165+.27*S); wr=(.004,el[1]-.225*S,el[2]+.225*S); ha=(.012,wr[1]-.05*S,wr[2]+.05*S)
    arm=kegel(q,sh,el,.051,.036); arm=sm(arm,ell(q,(.012,.41-.13*S,.165+.13*S),(.041,.05,.05)),.03); arm=sm(arm,kegel(q,el,wr,.039,.0245),.02)
    l=(az-ha[2])*S-(y-ha[1])*S; n=(az-ha[2])*S+(y-ha[1])*S   # entlang und quer zum Arm
    hand=ell((x,l,n),(ha[0],0,0),(.036,.052,.019)); hand=sm(hand,ell((x,l,n),(ha[0]-.002,.048,-.004),(.03,.036,.014)),.012); hand=sm(hand,kegel((x,l,n),(.036,-.02,0),(.056,.026,-.006),.0125,.0095),.012)
    arm=sm(arm,hand,.018); d=sm(d,arm,.03)
    # Beine, leicht geöffnet
    a=.1; hp=(0,-.03,.078); kn=(.004,-.03-.4*math.cos(a),.078+.4*math.sin(a)); an=(-.008,-.03-.79*math.cos(a),.078+.79*math.sin(a)); so=an[1]-.028
    bein=kegel(q,hp,kn,.083,.05); bein=sm(bein,ell(q,(.022,-.19,.1),(.062,.14,.062)),.03); bein=sm(bein,ell(q,kn,(.052,.055,.049)),.02)
    bein=sm(bein,kegel(q,kn,an,.046,.029),.02); bein=sm(bein,ell(q,(-.02,-.545,.129),(.047,.105,.046)),.025)
    fu=kegel(q,(-.03,so+.004,an[2]),(.105,so-.004,an[2]+.012),.031,.021); fu=sm(fu,ell(q,(.07,so+.004,an[2]+.006),(.075,.024,.036)),.02); bein=sm(bein,fu,.028)
    d=sm(d,bein,.028)
    # Hals und Kopf
    d=sm(d,kegel(p,(-.012,.43,0),(.0,.56,0),.05,.042),.035)
    k=ell(p,(.0,.655,0),(.1,.108,.086)); k=sm(k,ell(p,(.028,.595,0),(.068,.062,.058)),.045); k=sm(k,ell(p,(.1,.622,0),(.016,.014,.0115)),.016); k=sm(k,ell(q,(-.008,.632,.088),(.018,.028,.009)),.008)
    return sm(d,k,.022)
def haar(p,art):
    x,y,z=p; d=ell(p,(-.006,.672,0),(.112,.112,.098))
    # Haaransatz: vorne hoch an der Stirn, nach hinten bis in den Nacken
    linie=.705-np.clip((.07-x)/.15,0,1)**.8*(.12 if art!='kurz' else .09)
    d=sm(d,linie-y,-.018) if art=='kurz' else np.maximum(d,linie-y)
    if art=='dutt': d=sm(d,ell(p,(-.1,.76,0),(.046,.046,.048)),.016)
    if art=='zopf': d=sm(d,ell(p,(-.112,.7,0),(.026,.026,.026)),.012)
    if art=='kurz': d=sm(d,ell(p,(.05,.758,.015),(.055,.028,.062)),.025)
    return d
def zopf(p): return sm(kegel(p,(0,0,0),(-.045,-.06,0),.02,.032),kegel(p,(-.045,-.06,0),(-.06,-.2,0),.032,.006),.02)
def netz(name,f,lo,hi,h):
    g=gitter(lo,hi,h); p=np.meshgrid(*g,indexing='ij'); d=f(p); v,t,_,_=marching_cubes(d,0,spacing=(h,)*3); v=v+np.array([a[0] for a in g])
    e=.004; n=np.stack([f([v[:,j]+(e if j==i else 0) for j in range(3)])-f([v[:,j]-(e if j==i else 0) for j in range(3)]) for i in range(3)],1); n/=np.linalg.norm(n,axis=1)[:,None]+1e-9
    for _ in range(2): v-=n*f([v[:,j] for j in range(3)])[:,None]*.8
    # Browser-Achsen nach Blender: (x,y,z) -> (x,-z,y)
    B=lambda a: np.stack([a[:,0],-a[:,2],a[:,1]],1)
    a=v[t]; fn=np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]); fl=(fn*n[t[:,0]]).sum(1)<0; t[fl]=t[fl][:,::-1]
    me=bpy.data.meshes.new(name); me.from_pydata(B(v).tolist(),[],t.tolist()); me.polygons.foreach_set('use_smooth',[True]*len(t)); me.normals_split_custom_set_from_vertices(B(n).tolist()); ob=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(ob); print(name,len(v),len(t))
bpy.ops.wm.read_factory_settings(use_empty=True)
netz('Koerper',koerper,(-.17,-.9,-.62),(.17,.8,.62),.0165)
for a in('kurz','dutt','zopf'): netz('Haar_'+a,lambda p,a=a:haar(p,a),(-.17,.54,-.13),(.14,.83,.13),.0125)
netz('Zopf',zopf,(-.12,-.23,-.06),(.05,.05,.06),.011)
bpy.ops.export_scene.gltf(filepath=sys.argv[-1],export_format='GLB',export_yup=True,export_texcoords=False,export_materials='NONE')
