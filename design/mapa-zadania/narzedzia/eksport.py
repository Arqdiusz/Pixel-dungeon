import functools, http.server, socketserver, threading, base64, json
from playwright.sync_api import sync_playwright
import os; ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../..'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
h=socketserver.TCPServer(("127.0.0.1",0),functools.partial(Q,directory=ROOT)); port=h.server_address[1]
threading.Thread(target=h.serve_forever,daemon=True).start()
JS = r"""
() => {
 const out = {};
 const KRx = KR;
 for (const id of ['road1','road3','forest','tower','mill','meadow']) {
   const M = KR.kraina(id); const img = M.bake();
   const z = []; for (let y=0;y<M.MH;y++){ let r=''; for (let x=0;x<M.MW;x++){ const v=(M.zone[y]&&M.zone[y][x])??'void'; r += (v==='void'?' ':v[0]); } z.push(r) }
   out[id] = { w:M.MW, h:M.MH, png: img.toDataURL('image/png'), zone:z, kamien:M.kamien||null, kopiec:M.kopiec||null };
 }
 const V = V41, c = document.createElement('canvas'); c.width=V.MW*32; c.height=V.MH*32; const g=c.getContext('2d'); g.imageSmoothingEnabled=false;
 V.ground(g,0,0,V.MW-1,V.MH-1); V.okno=null;
 const t=document.createElement('canvas').getContext('2d'); V.ambient(t); V.flush(g, 9999);
 out.village = { w:V.MW, h:V.MH, png:c.toDataURL('image/png') };
 return out;
}
"""
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium'); p=b.new_page(viewport={'width':420,'height':840})
    p.goto(f"http://127.0.0.1:{port}/index.html",wait_until="networkidle"); p.wait_for_timeout(800)
    f=next(x for x in p.frames if 'game.html' in x.url)
    f.evaluate("start(true)"); p.wait_for_timeout(500)
    out=f.evaluate(JS)
    meta={}
    for k,v in out.items():
        open(f'/tmp/mapa/{k}.png','wb').write(base64.b64decode(v['png'].split(',')[1]))
        v.pop('png'); meta[k]=v
    # NPC / obiekty
    info=f.evaluate("""()=>{const r={};for(const [id,m] of Object.entries(S.maps)){r[id]={w:m.w,h:m.h,npcs:(m.npcs||[]).map(n=>({id:n.id,name:n.name,x:n.x,y:n.y})),exits:(m.exits||[]).map(e=>({x:e.x,y:e.y,w:e.w,h:e.h,to:e.to,label:e.label}))}};return r}""")
    json.dump({'meta':meta,'info':info},open('/tmp/mapa/meta.json','w'),ensure_ascii=False,indent=0)
    b.close()
