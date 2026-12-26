// fa funzionare il gioco senza internet. VERSIONE cambia a ogni aggiornamento: i file di una versione si scaricano tutti insieme, così non se ne mescolano mai due
const VERSIONE='345b20b522',CASSA='fattoria-'+VERSIONE,PAGINA='./';
const FILE=[PAGINA,'stile.css','caratteri.css','lingua.js','gioco.js','gioco.en.js','gioco.es.js','gioco.fr.js','gioco.de.js','gioco.pt.js','manifest.webmanifest','icona-192.png','icona-512.png','jersey10.woff2','nunito.woff2'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CASSA);
 await Promise.all(FILE.map(async f=>{const r=await fetch(f+'?v='+VERSIONE,{cache:'reload'});if(!r.ok)throw Error(f+' '+r.status);await c.put(f,r)}));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('fattoria-')&&k!=CASSA)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;
 const qui=new URL(PAGINA,self.registration.scope).pathname,chi=e.request.mode=='navigate'&&(u.pathname==qui||u.pathname==qui+'index.html')?PAGINA:FILE.find(f=>f!=PAGINA&&u.pathname==qui+f);
 if(chi)e.respondWith(caches.open(CASSA).then(c=>c.match(chi)).then(r=>r||fetch(e.request)))});
