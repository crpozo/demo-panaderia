import base64,glob,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
css=open(R+'src/site.css').read()+open(R+'src/site2.css').read()+open(R+'src/plat.css').read()+open(R+'src/v4.css').read()+open(R+'src/arenas.css').read();body=open(R+'src/site.body.html').read()
a=body.index('<!-- ================= SITIO');b2=body.index('<!-- ================= PANEL');body=body[:a]+open(R+'src/sitio2.html').read()+body[b2:];js=open(R+'src/site.js').read()+open(R+'src/plat.js').read()+open(R+'src/big.js').read()+open(R+'src/crm.js').read()+open(R+'src/tab.js').read()+open(R+'src/auto.js').read()+open(R+'src/auto2.js').read()
head='''<title>Panadería Arenas</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700&family=Fraunces:opsz,wght@9..144,900&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap">
<style>'''+css+'</style>\n'
core=head+body+'\n<script>\n'+js+'\n</script>\n'
full='<!doctype html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'+head+'</head>\n<body>\n'+body+'\n<script>\n'+js+'\n</script>\n</body>\n</html>\n'
open(R+'index.html','w').write(full)
def inl(s):
    for p in sorted(glob.glob(R+'img/*.jpg')+glob.glob(R+'img/*.png'),key=lambda x:-len(x)):
        mt='image/png' if p.endswith('.png') else 'image/jpeg'
        s=s.replace("'img/"+os.path.basename(p)+"'","'data:"+mt+";base64,"+base64.b64encode(open(p,'rb').read()).decode()+"'").replace('"img/'+os.path.basename(p)+'"','"data:'+mt+';base64,'+base64.b64encode(open(p,'rb').read()).decode()+'"')
    return s
os.makedirs(R+'dist',exist_ok=True)
open(R+'dist/panaderia-arenas-demo.html','w').write(inl(full))
print(len(full))
