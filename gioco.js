{
const $=i=>document.getElementById(i),KEY='fattoria-v1',calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
let S=nuovo(),pronto=false;

// ---------- numeri e tempi
const SUF=['','K','M','B','T','aa','ab','ac'];
const num=n=>{if(n<1e3&&Math.abs(n*2-Math.round(n*2))>1e-6)return (Math.floor(n*100+1e-6)/100+'').replace('.',',');if(n<1e4)return (''+Math.floor(n*2+1e-6)/2).replace('.',',');n=Math.floor(n+1e-6);let i=0;if(n>=1e4)while(n>=1000&&i<SUF.length-1){n/=1000;i++}return i?(n>=100?Math.floor(n):Math.floor(n*10)/10).toString().replace('.',',')+SUF[i]:''+n};
const soldi=n=>n<100?(Math.round(n*100)/100+'').replace('.',','):num(n);
const dur=s=>s<10?s.toFixed(0)+'s':s<60?Math.ceil(s)+'s':s<3600?Math.floor(s/60)+'m'+(s%60>=1?' '+Math.floor(s%60)+'s':''):Math.floor(s/3600)+'h '+Math.floor(s%3600/60)+'m';
// quanto ci mette ogni prodotto, scritto sempre allo stesso modo: 3,8s, 30s, 1m 30s, 4m
const quantoT=(t,fine)=>{if(t<(fine?59.95:9.95)){const q=Math.round(t*10)/10;return(''+q).replace('.',',')+'s'}const n=Math.round(t),m=n/60|0;return n<60?n+'s':m+'m'+(n%60?' '+n%60+'s':'')};
const tempoO=c=>durata(S,c)/(1+effetto(S,'cresce')),tempoP=c=>durataP(S,c)/(1+effetto(S,'abbocca')),tempoU=c=>durataU(S,c)/(1+effetto(S,'cova')),tempoFr=c=>durataFr(S,c)/(1+effetto(S,'cresce')),tempoI=k=>durataI(S,k)/(1+effetto(S,'cresce'));
const fascia=c=>quantoT(tempoO(c)),fasciaP=c=>quantoT(tempoP(c)),fasciaU=c=>quantoT(tempoU(c)),fasciaFr=c=>quantoT(tempoFr(c)),fasciaI=k=>quantoT(tempoI(k));
// nei miglioramenti che accorciano i tempi si legge l'effetto sul prodotto in uso
const IN_USO={o:()=>{const c=semeO();return c>5?[INCROCI[c-6].n,tempoI(c-6)]:[COLTURE[c].n,tempoO(c)]},s:()=>[prodM('s',S.st.sel).n,tempoP(S.st.sel)],p:()=>[prodM('p',S.po.sel).n,tempoU(S.po.sel)],f:()=>[prodM('f',S.fr.sel).n,tempoFr(S.fr.sel)]};
const daA=(z,q)=>{const [n,t]=IN_USO[z]();return q==1?`${n}: ${quantoT(t)}`:`${n}: da ${quantoT(t,1)} a ${quantoT(t*q,1)}`},piuV=(z,p,max)=>l=>daA(z,l<max?(1+p*l)/(1+p*(l+1)):1);
MIGLIORIE.conc.d=piuV('o',.06,MIGLIORIE.conc.max);MIGLIORIE_ST.esca.d=piuV('s',.06,MIGLIORIE_ST.esca.max);MIGLIORIE_PO.grano.d=piuV('p',.06,MIGLIORIE_PO.grano.max);MIGLIORIE_FR.pota.d=piuV('f',.06,MIGLIORIE_FR.pota.max);
const fase=()=>S.house<4?0:S.house<9?1:2;
const quanti=()=>S.bag.reduce((a,b)=>a+b,0)+(S.st.cesto>0)+(S.po.cesto>0)+(S.fr.cesto>0),valore=()=>(S.bag.reduce((a,n,c)=>a+n*prezzo(S,c)*moltV('o',c),0)+S.st.cesto+S.po.cesto+S.fr.cesto)*(S.doppio>0?2:1);
const moltV=(z,c)=>moltM(S,z,c)*valeP(S,z,c); // prodotto del momento, tempo e stagione
let zona='orto'; // oppure 'stagno', 'pollaio', 'frutteto' o 'osservatorio'
let prova=null; // partita vera messa da parte mentre si prova il pollaio

// ---------- suoni
const VOLUME=.35; // volume generale di tutti i suoni, versi compresi
let ac,suonato=0,piano=1;const suono=(...f)=>{suonato=performance.now();if(S.mute)return;try{ac??=new(window.AudioContext||webkitAudioContext)();if(ac.state=='suspended')ac.resume();f.forEach((h,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.07;o.type='square';o.frequency.value=h;g.gain.setValueAtTime(.035*VOLUME*piano,t);g.gain.exponentialRampToValueAtTime(.0001,t+.1);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.11)})}catch{}};

// ---------- salvataggio: sul telefono e, se disponibile, nello spazio privato dell'account
let doc=null,ultimoCloud=0,inCorso=false;
let ospite=false; // vero quando il gioco è aperto da un link senza account: lì il browser non conserva la partita, serve il codice
const valido=d=>d&&d.v==1&&Array.isArray(d.plots)&&d.name;
// la cucina non c'è più: via novità e premi delle voci tolte. Se i prezzi nuovi della casa sono più bassi, valgono anche per il podere in corso
const pulisci=()=>{const a=S.alb,E=nuovo().eco;a.nu=a.nu.filter(k=>CHIAVI_P.includes(k));a.pre=Object.fromEntries(Object.entries(a.pre).filter(([k])=>CHIAVI_P.includes(k)));if(S.eco!=E&&S.house<12&&costoCasa({...S,eco:E})<costoCasa(S))S.eco=E};
const carica=d=>{const n=nuovo();S={...n,...d,eco:d.eco||0,eq:d.eq||0,up:{...n.up,...d.up},st:{...n.st,...d.st,up:{...n.st.up,...d.st?.up}},po:{...n.po,...d.po,up:{...n.po.up,...d.po?.up}},fr:{...n.fr,...d.fr,up:{...n.fr.up,...d.fr?.up}}};S.perm={...n.perm,...d.perm};S.spi={...n.spi,...d.spi};S.inc={...n.inc,...d.inc};S.via={...n.via,...d.via};S.oss={...n.oss,...d.oss};S.vis={...n.vis,...d.vis};{const M=d.mut||{};S.mut={...n.mut,...M,pr:{...n.mut.pr,...M.pr}};for(const z of ['s','p','f']){S.mut[z]={...n.mut[z],...M[z]};const P=S[PARTE_M[z]];P.cnt=n.st.cnt.map((_,i)=>P.cnt[i]||0);if(P.sel>5&&!S.mut[z].ok[P.sel-6])P.sel=0}}S.pod={...n.pod,...d.pod};S.rec={...n.rec,...d.rec};if(S.sfi&&!SFIDE[S.sfi.k])S.sfi=null;if(!d.ini)S.ini={g:S.runs||S.house>11?null:0,c:0};if(!d.dia)S.dia=S.primo&&S.runs?[{r:0,k:null,c:0,t:S.primo*GIORNATA/(d.gg||480),l:0,s:0,f:0}]:[];if(!CARATTERI[S.pod.k])S.pod.k=null;S.mest={...n.mest,...d.mest,g:{...n.mest.g,...d.mest?.g}};if(!d.mest&&CARATTERI[S.pod.k]?.z){const z=CARATTERI[S.pod.k].z;S.mest.g[z]=S.pod.v;S.mest.nu=+(z=='o')}S.pod.n=d.pod?.n?Object.fromEntries(Object.entries(d.pod.n).filter(([k])=>CARATTERI[k])):contaP(S);delete S.pod.v;S.pod.p=S.pod.p.filter(k=>CARATTERI[k]);if(S.pod.p.length<3)S.pod.p=[];if(d.inc&&!d.inc.cnt)S.inc.cnt=[...S.inc.n];S.ram={...n.ram,...d.ram};if(d.ram&&(d.ram.l==null||d.ram.f==null))S.ram.v=null;if(d.ram&&d.ram.f==null)dote(S);S.fie={...n.fie,...d.fie};S.fes={...n.fes,...d.fes};S.col={...n.col,...d.col};S.car={...n.car,...d.car};delete S.cuc;S.met={...n.met,...d.met};S.dec={...n.dec,...d.dec};S.alb=d.alb?{...n.alb,...d.alb}:{...n.alb,o:[...S.cnt],s:S.st.cnt.slice(0,6),p:S.po.cnt.slice(0,6)};S.alb.r={...n.alb.r,...S.alb.r};
 // le zone si scoprono una volta sola: chi ci ha già giocato in un altro podere non rivede la presentazione
 for(const [z,l,q] of [['st','s',0],['po','p',PODERI_POLLAIO],['fr','f',PODERI_FRUTTETO]])if(S.runs>q||S.runs&&S.alb[l].some(v=>v))S[z].visto=true;
 S.arr={...n.arr,...d.arr};if(!d.arr)for(const [z,u] of [['o',S],['s',S.st],['p',S.po],['f',S.fr]])S.arr[z]=S.alb[z].reduce((m,v,i)=>v?Math.max(m,i+1):m,u.unl);
 pulisci();S.stelle=haAlbum(S)?totO(S)+totA(S):0;S.coins=Math.floor(S.coins*100+1e-6)/100;
 // se cambia la durata del giorno, chi sta già giocando ritrova lo stesso giorno e la stessa ora
 S.gioco=Math.max(0,S.gioco)*GIORNATA/(d.gg||480);S.gg=GIORNATA;if(S.up.carro&&!haCarretto(S))S.coins+=COSTO_VECCHIO_CARRETTO;delete S.up.carro;S.up.tempo=Math.min(S.up.tempo,MIGLIORIE.tempo.max)};
// sul sito il gioco può essere aperto due volte, dall'icona e nel browser, con la stessa partita: salva solo l'ultimo aperto, l'altro si ricarica quando ci si torna
const SITO=!!document.querySelector('link[rel=manifest]'),IO=Math.random()+'',CHI=KEY+'-chi';let ricarico=false,nuovaV=false;
const mia=()=>{if(!SITO)return true;try{const c=localStorage.getItem(CHI);return!c||c==IO}catch{return true}};
const ricarica=()=>{ricarico=true;location.reload()};
function salva(cloud){if(!S.name||prova||ricarico||!mia())return;S.t=document.hidden?ultimo:Date.now(); // da nascosto il gioco è fermo: conta da quando è stato chiuso
 const j=JSON.stringify(S);try{localStorage.setItem(KEY,j)}catch{}
 if(doc&&!inCorso&&(cloud||Date.now()-ultimoCloud>30e3)){ultimoCloud=Date.now();inCorso=true;doc.set({j}).catch(()=>{}).finally(()=>inCorso=false)}}
async function cloud(t0){try{const db=await claude.use('db'),u=await claude.use('user');const id=db&&u&&await u.id();if(!id){ospite=true;return}const d=db.doc(`data/users/${id}/save`),s=await d.get();
 if(s.exists){const r=JSON.parse(s.data().j);if(valido(r)&&r.t>t0+2000){prova=null;carica(r);riprendi()}}else if(s.metadata?.fromCache)return;
 doc=d}catch{}}

// ---------- prodotti rari: si decide alla semina, così la pianta (o l'ombra del pesce) si riconosce già prima di raccogliere
const sorteR=c=>S.guida?0:S.car.sf>0&&S.car.sf--?Math.max(1,sorte1(c)):sorte1(c),sorte1=c=>rarita(c,Math.random(),((1+PERM.fortuna.passo*(S.perm.fortuna||0))*(1+effetto(S,'rari'))*pd(S,'rari')-1)/PERM.fortuna.passo),figR=(z,c,r=0)=>ZONA_M[z]?figR(ZONA_M[z],6+c,r):img((z=='o'?`c${c}2`:z=='s'?'pe'+c:z=='f'?'fu'+c:'uo'+c)+(r?'r'+r:''),()=>figuraP(z,c,r));
const etichettaR=(r,x5)=>`${RARI[r].n} x${RARI[r].m}${x5?' · x5!':''}`;
function scintille(x,y,r,n=6+r*4){for(let j=0;j<n;j++){const a=j/n*2*Math.PI;lancia1({x,y,vx:Math.cos(a)*(26+r*8),vy:Math.sin(a)*(22+r*6)-10,g:24,d:.7+r*.12,c:r==4?arcobaleno(j/n,.6):ALONI[r],s:j%2?2:1})}}
let codaR=[],mostraT=0;
function trovaR(z,c,r,v,mano){if(c>5){z=LETTERA_M[z];c-=6}if(!S.spR)raraPresa={z,c,r};const T=S.alb.r[z][c],nuovo=!T[r-1]++;let b=0;if(nuovo){b=Math.max(10,Math.round(resaR(S)*60*RARI[r].min));S.coins+=b;S.life+=b}
 if(mano||r>2||nuovo)suono(...[[784,1047],[659,880,1175],[659,880,1175,1568],[784,988,1319,1568,2093]][r-1]);
 if(nuovo||r>2){codaR.push({z,c,r,v,b,nuovo});if(codaR.length>3)codaR.splice(0,codaR.length-3);cartello()}if(nuovo){const k='r'+z+c+r;segnala(k);if(haAlbum(S)&&S.alb.visto)avvisoR(z,c,r);salva(true)}}
// la prima volta che nasce qualcosa di raro si spiega cos'è, una volta sola. Aspetta che il dito sia fermo; se nel frattempo è stato raccolto, si spiega lo stesso
const avvisoR=(z,c,r)=>messaggio(`Nuova rarità: ${nomeP(z,c)}. Tocca qui: c'è un diamante!`,'r'+z+c+r); // coperto dalla finestra, si ripete alla chiusura
// nel primo podere le novità arrivano una alla volta e come avvisi da toccare: la finestra si vede solo se si vuole. pausa: da quando può arrivare la prossima
let pausaN=0;const calmaN=()=>prova||S.runs>0||Date.now()>=Math.max(pausaN,msgT),respiro=s=>{pausaN=Math.max(pausaN,Date.now()+s*1e3)},svela=(t,o)=>{respiro(60);if(S.runs)return novita(o);messaggio(t,()=>novita(o));msgT=Date.now()+12e3};
let raraPresa=null;const NATO={o:['Pianta rara!','È nata una pianta speciale!','una pianta nasce','Vai a raccoglierla!'],s:['Pesce raro!','Ha abboccato un pesce speciale!','un pesce nasce','Vai a pescarlo!'],p:['Uovo raro!','C\'è un uovo speciale!','un uovo nasce','Vai a raccoglierlo!'],f:['Frutto raro!','È nato un frutto speciale!','un frutto nasce','Vai a raccoglierlo!']};for(const z in LETTERA_M)NATO[LETTERA_M[z]]=NATO[z];
function passoRari(){const n=Date.now();if(S.spR||!calmaN()||S.guida||prova||!libero()||ev||lot||strisce.size||n-dito.t<700)return;
 const [L,z]={orto:[S.plots,'o'],stagno:[S.st.canne,'s'],pollaio:[S.po.nidi,'p'],frutteto:[S.fr.alberi,'f'],osservatorio:[[],'o']}[zona],p=L.find(q=>q&&q.r&&n>=q.e),q=p?p.c>5?{z:LETTERA_M[z],c:p.c-6,r:p.r}:{z,c:p.c,r:p.r}:raraPresa;if(!q)return;
 S.spR=1;raraPresa=null;salva(true);suono(523,659,784,1047);const [titolo,cosa,uno,vai]=NATO[q.z],g=el('div','rarita4');
 RARI.forEach((k,i)=>{if(!i)return;const e=el('div','r'+i+(i==q.r?' lei':''));e.append(icona(figuraP(q.z,q.c,i)),el('b','',k.n),el('span','','vale x'+k.m));g.append(e)});
 svela(`${cosa} Tocca qui.`,{titolo,acqua:'st'.includes(q.z),foto:[[figuraP(q.z,q.c,0),3],[figuraP(q.z,q.c,q.r),5]],cosa,info:`Ogni tanto, per caso, ${uno} di un colore diverso. Si ${'st'.includes(q.z)?'pesca':'raccoglie'} come ${'oi'.includes(q.z)?'le altre, ma quando la':'gli altri, ma quando lo'} vendi vale molto di più:`,
  extra:[g,el('p','',`La prima di ogni tipo ti regala monete${haAlbum(S)?' e un diamante: la trovi nella Bacheca, alla voce Rarità.':' ed entra nella tua collezione.'}`)],poi:!p&&haAlbum(S)&&S.alb.visto?()=>avvisoR(q.z,q.c,q.r):null})}
// cartello che scende dall'alto: non si tocca e non ferma il gioco
function cartello(){if(mostraT||!codaR.length)return;const q=codaR.shift(),e=$('trovato'),t=el('div'),a=el('b','',RARI[q.r].n+'!'),d=q.nuovo?`Nuovo nella collezione: +${num(q.b)} monete`:`Vale x${RARI[q.r].m}: +${num(q.v)} monete`;a.append(' ',el('span','',nomeP(q.z,q.c)));t.append(a,el('small','',d));
 e.replaceChildren(icona(figuraP(q.z,q.c,q.r)),t);e.className='r'+q.r;e.hidden=false;mostraT=setTimeout(()=>{e.hidden=true;mostraT=0;cartello()},q.r>2?3600:2800)}

// ---------- azioni
const semina=i=>{if(S.plots[i])return;const n=Date.now(),c=semeO();S.plots[i]={c,s:n,e:n+(c>5?durataI(S,c-6):durata(S,c))*(S.guida?.5:1)*1000/(1+effetto(S,'cresce')),r:sorteR(c%6)};if(zona=='orto'&&pronto){const [x,y]=centro(i);schizzo(x-7,y,['#8a5630','#ffe08a'],4,.5);schizzo(x+7,y,['#5d3418','#ffe08a'],4,.5)}};
const centro=i=>[21+i%4*34,Y0+(i/4|0)*23+13];
function suR(i,n,r,vr,x5){const e=su(i,r?'+'+num(vr):'+'+n,r?'cinque r'+r:x5?'cinque':'');if(e&&r){e.style.left=Math.max(r>2?24:15,Math.min(r>2?76:85,parseFloat(e.style.left)))+'%';e.dataset.t=etichettaR(r,x5);if(e.textContent.length>4)e.classList.add('lungo')}}
// miglioramenti nuovi dell'orto: u quanto vale un pezzo, q quanti ne sono usciti
let manoN=0,manoT=0;
function extraO(i,u,q,mano){const n=Date.now();let v=0;
 if(mano&&S.up.mano){const prima=manoN;manoN=n-manoT>PAUSA_MANO*1000?1:Math.min(SERIE_M,manoN+1);const piena=manoN==SERIE_M&&prima<manoN;manoT=n;v+=u*q*piuMano(S)*manoN/SERIE_M;if(zona=='orto'){const [x,y]=centro(i);if(piena)potere('mano','orto',x,y+9,32,20,`+${Math.round(100*piuMano(S))}%`,1)}}
 if(S.up.cas&&++S.cassa>=CASSA_N){S.cassa=0;const w=u*(multCas(S)-1);v+=w;if(zona=='orto'){const [x,y]=centro(i);potere('cas','orto',x,y+9,32,20,'+'+num(w),mano)}}
 S.st.cesto+=Math.round(v)}
// radici forti: la pianta rinasce già matura, ma solo se è la stessa che si sta coltivando
function ricresce(i,c,mano){if(!S.up.rad||c!=semeO()||S.plots[i]||Math.random()>=pRad(S))return;semina(i);const p=S.plots[i],m=p.e-Date.now();p.s-=m;p.e-=m;if(zona=='orto'){const [x,y]=centro(i);for(const q of [-6,0,6])lancia1({x:x+q,y,vx:q*2,vy:-34,g:40,d:.9,o:segno('foglia')});potere('rad','orto',x,y+9,32,20,'',mano)}}
function raccogli(i,mano){const p=S.plots[i];if(!p||p.g||Date.now()<p.e)return 0;if(p.c>5)return raccogliI(i,mano);const x5=Math.random()<PERM.cinque.passo*(S.perm.cinque||0),n=(Math.random()<doppioO(S)?2:1)*(x5?5:1),m=maestria(S,p.c),r=p.r||0,vr=r?Math.round(prezzo(S,p.c)*moltV('o',p.c)*n*RARI[r].m):0;if(r){S.st.cesto+=Math.max(0,Math.round(vr-prezzo(S,p.c)*moltV('o',p.c)*n));trovaR('o',p.c,r,vr,mano)}S.bag[p.c]+=n;S.cnt[p.c]+=n;segnaR('o',p.c,n);puntiF('o',p.c,n,mano);S.plots[i]=null;extraO(i,prezzo(S,p.c)*moltV('o',p.c),n,mano);ricresce(i,p.c,mano);suR(i,n,r,vr,x5);if(zona=='orto'){const [x,y]=centro(i),o=figR('o',p.c,r);if(r)scintille(x,y-4,r);schizzo(x,y,['#74c04a','#3f8f3a','#8a5630'],9);for(const v of x5?[-16,-8,0,8,16]:[-7,7])lancia1({x:x+v*(x5?.5:1),y:y-5,vx:v*(x5?2.2:1.5),vy:x5?-92+Math.abs(v):-66,g:120,d:x5?1.1:.75,o,giro:v>0?4:-4});
  if(x5)for(let j=0;j<10;j++){const a=j/5*Math.PI;lancia1({x,y:y-8,vx:Math.cos(a)*46,vy:Math.sin(a)*34-12,g:30,d:1,o:segno('stella')})}}if(maestria(S,p.c)>m){suono(523,659,784,1047);messaggio(`${COLTURE[p.c].n}: traguardo raggiunto, ora vale di più!`)}return n}
function vendi(auto){const v=valore();if(!quanti())return;if(S.guida&&!S.life){S.coins+=MANCIA;fluttua(50,centro(0)[1]*scala()-46,`Mancia: +${MANCIA} monete!`,'oro')}S.coins=Math.round((S.coins+v)*100)/100;S.life+=v;S.bag.fill(0);S.st.cesto=0;S.po.cesto=0;S.fr.cesto=0;if(!auto){monete();suono(880,1175);fluttua(50,$('campo').scrollTop+$('campo').clientHeight-60,'+'+num(v)+' monete','oro')}}
function paga(c){if(S.coins<c)return false;S.coins-=c;return true}
function tocca(i){const p=S.plots[i];scossaZ[i]=Date.now();
 if(i>=S.plots.length){const c=costoZolla(S.plots.length);if(paga(c)){S.plots.push(null);manda(i,'z');{const [x,y]=centro(i);schizzo(x,y,['#8a5630','#b98248','#86bd48'],22,1.5)}suono(392,523,659);zolle();aggiorna();salva()}else{suono(160);messaggio(`Per la nuova zolla servono ancora ${num(Math.ceil(c-S.coins))} monete.`)}return}
 if(p?.g){tiraG(i);return}
 if(!p){semina(i);manda(i,'z');suono(330);segnaDita(i,'s')}else if(Date.now()>=p.e){manda(i,'r',[p.c,p.r]);raccogli(i,true)>4?suono(587,784,988,1175,1568):suono(587,784);segnaDita(i,'r')}
 else if(!S.guida)messaggio(`${nomeO(p.c)}: si raccoglie tra ${dur((p.e-Date.now())/1000)}.`);
 aggiorna()}

// ---------- mestiere dell'ortolano: ogni tanto quattro zolle vicine si uniscono in un ortaggio gigante, da tirare fuori a più tocchi
let colpoG=0;
const quattro=i=>[i,i+1,i+4,i+5],centroG=i=>{const [x,y]=centro(i);return[x+17,y+12]};
// dove può nascere: quattro zolle comprate, senza prodotti rari in crescita
const postiG=()=>S.plots.map((_,i)=>i).filter(i=>i%4<3&&i+5<S.plots.length&&quattro(i).every(j=>!S.plots[j]?.r));
// vicino a dove si sta toccando, così lo si vede subito
function nasceG(){const l=postiG(),lontano=i=>{const [x,y]=centroG(i);return Math.hypot(x-dito.x,y-dito.y)};if(!l.length)return false;if(dito.z=='orto')l.sort((a,b)=>lontano(a)-lontano(b)).splice(3);const i=l[Math.random()*l.length|0],c=semeO(),n=Date.now(),q=quattro(i);
 for(const j of q)if(S.plots[j]&&(S.plots[j].c!=c||n>=S.plots[j].e)){S.plots[j].e=0;raccogli(j)} // quello che c'era non va perso
 S.mest.gi={i,c,s:n,e:n+CRESCE_G*1e3,q:0};S.mest.t=0;for(const j of q)S.plots[j]={c,s:n,e:n+CRESCE_G*1e3,r:0,g:1};
 const [x,y]=centroG(i);if(zona=='orto'){schizzo(x-14,y,['#8a5630','#b98248','#86bd48'],14,1.2);schizzo(x+14,y,['#8a5630','#b98248','#86bd48'],14,1.2)}suono(262,330,392,523);salva();return true}
function tiraG(){const G=S.mest.gi;if(!G||Date.now()<G.e)return;G.q++;colpoG=Date.now();const [x,y]=centroG(G.i);dito={x,y,t:colpoG,z:zona};
 schizzo(x+caso(-16,16),y+18,['#8a5630','#5d3418','#b98248'],6,.9);vibra(12);if(G.q>=COLPI_G)apreG(true);else suono(260+G.q*45);aggiorna()}
function apreG(mano){const G=S.mest.gi,k=G.c-6,n=pezziG(S,G.c),v=k<0?prezzo(S,G.c)*moltV('o',G.c)*n:Math.round(valoreI(S,k)*bonusM('o',G.c,1))*n,m=k<0?maestria(S,G.c):maestriaI(S,k),[x,y]=centroG(G.i);S.mest.gi=null;for(const j of quattro(G.i))if(S.plots[j]?.g)S.plots[j]=null;
 if(k<0){S.bag[G.c]+=n;S.cnt[G.c]+=n;segnaR('o',G.c,n);puntiF('o',G.c,4,mano);S.mest.n[G.c]++}else{S.st.cesto+=v;S.inc.n[k]+=n;S.inc.cnt[k]+=n;puntiF('o',G.c,4,mano)}
 const dia=mano&&grado(S)>4&&Math.random()<DIA_G;if(dia)guadagnaGemme(1);else suono(392,523,659,784,1047);if(mano)vibra([20,40,30]);
 if(zona=='orto'){const o=figR('o',G.c,0);schizzo(x,y,['#74c04a','#3f8f3a','#8a5630','#ffd23f'],26,1.7);for(let j=0;j<12;j++)lancia1({x:x+caso(-14,14),y:y-6,vx:caso(-46,46),vy:caso(-105,-60),g:130,d:1.2,o,giro:caso(-6,6)});
  if(dia)lancia1({x,y:y-12,vy:-46,g:40,d:1.6,o:GEMMA.img()});const e=fluttua(x/1.44,(y-20)*scala(),'+'+num(n),'cinque');if(e)e.dataset.t='Gigante!'}
 messaggio(`${nomeO(G.c)} gigante: ${num(n)} in un colpo, valgono ${num(v)} monete`+(dia?', e dentro c\'era un diamante!':'!'));if((k<0?maestria(S,G.c):maestriaI(S,k))>m)suono(523,659,784,1047);salva(true);aggiorna()}
function passoMest(d){passoB(d);passoCov(d);passoCar(d);const M=S.mest,G=M.gi,n=Date.now();if(!grado(S)||S.guida)return;
 if(G){if(n>G.e+ASPETTA_G*1e3)apreG(false);return}
 if(zona!='orto'||!libero()||lot||col)return;
 if(M.nu){if(ev||nuK||colT||diaT||via_)return;M.nu=0;salva(true);suono(523,659,784,1047);novita(raccontaM());return}
 if(n-dito.t<45e3&&postiG().length)M.t+=Math.min(d,1);if(M.t>=ogniG(S)&&!strisce.size&&n-dito.t>500)nasceG()}
const MESTIERI={o:{n:'Ortolano',g:ORTOLANO,pod:'campi',dei:'dei campi',px:()=>crop(0,2)},s:{n:'Pescatore',g:PESCATORE,pod:'fiume',dei:'sul fiume',px:()=>pesce(1)},p:{n:'Allevatore',g:ALLEVATORE,pod:'aia',dei:"dell'aia",px:()=>pulcino()},f:{n:'Frutticoltore',g:FRUTTICOLTORE,pod:'fiore',dei:'in fiore',px:()=>frutta(4)}};
// colori e disegno grande di ogni mestiere
const CLM={o:'',s:' acq',p:' aia',f:' fio'},figM=(z,g)=>z=='o'?gigante(0,2):z=='s'?bancoP(g>2):z=='p'?pulcini3(g>2):alberoCarico(4);
const RACCONTI={p:{foto:g=>[[pulcino(0),5],[pulcino(g>2),6],[pulcino(0,1),5]],info:"Ogni tanto una gallina cova: toccala e nascono i pulcini! Corrono da un nido all'altro e lasciano uova: tocca i nidi per prenderle. A ogni podere dell'aia sali di grado, per sempre."},f:{foto:()=>[[alberoCarico(4),2.6]],info:'Ogni tanto un albero si carica di frutta: scuotilo! Toccalo tante volte, o striscia il dito avanti e indietro: più vai in fretta, più ne cade. A ogni podere in fiore sali di grado, per sempre.'}};
const raccontaZ=(z,prima)=>{const g=grado(S,z),K=MESTIERI[z],C=RACCONTI[z];return prima?{titolo:'Un mestiere nuovo!',foto:C.foto(g),cosa:K.n,info:C.info+(g>1?` Sei già al grado ${g}!`:'')}:{titolo:`${K.n}: grado ${g}!`,foto:C.foto(g),cosa:K.g[g-1],info:'Il grado resta tuo per sempre, anche negli altri poderi.'}};
const raccontaP=()=>{const g=grado(S,'s');return{titolo:g>1?`Pescatore: grado ${g}!`:'Un mestiere nuovo!',acqua:true,foto:g>2?[[pesciolino(0),4],[pesciolino(1),6],[pesciolino(0),4]]:[[pesciolino(0),4],[pesciolino(0),6],[pesciolino(0),4]],cosa:g>1?PESCATORE[g-1]:'Pescatore',info:g>1?'Il grado resta tuo per sempre, anche negli altri poderi.':'Ogni tanto nello stagno passa un banco di pesci e abboccano tutte le canne insieme: tocca più in fretta che puoi! A ogni podere sul fiume sali di grado, per sempre.'}};
const raccontaM=()=>{const g=grado(S),px=gigante(g-1,2);return{titolo:g>1?`Ortolano: grado ${g}!`:'Un mestiere nuovo!',foto:[[px,1.8]],cosa:g>1?ORTOLANO[g-1]:'Ortolano',info:g>1?'Il grado resta tuo per sempre, anche negli altri poderi.':'Ogni tanto quattro zolle si uniscono in un ortaggio gigante: toccalo più volte per tirarlo fuori. A ogni podere dei campi sali di grado, per sempre.'}};
// il gigante in scena: riempie tutte e quattro le zolle, che diventano un'aiuola sola. Non sale oltre, così la fila sopra resta visibile
function figuraG(g,T){const G=S.mest.gi;if(!G)return;const [x,y]=centroG(G.i),q=Math.max(0,Math.min(1,(T-G.s)/(G.e-G.s))),s=q>=1?2:q>.7?3:q>.35?1:0,c=img(`gg${G.c}-${s}`,()=>gigante(G.c,s)),t=(T-colpoG)/260,B=y+15,su=calmo?0:G.q/COLPI_G*3,nata=(T-(G.s+(G.e-G.s)*[0,.35,1,.7][s]))/300,a=!calmo&&nata<1&&nata>=0?.7+.3*nata+Math.sin(nata*Math.PI)*.12:1;
 g.save();g.translate(x,B-su);if(!calmo)g.transform(1,0,t<1?Math.sin(t*14)*.22*(1-t):Math.sin(T/700)*.035,1,0,0);g.scale(a,a);g.drawImage(c,-(c.width>>1),-c.height);g.restore()}
function disegnaG(g,T){const G=S.mest.gi;if(!G)return;const [x,y]=centroG(G.i),q=(T-G.s)/(G.e-G.s);const secca=fase()==0;g.drawImage(img('aiuola'+secca,()=>aiuola(secca)),x-33,y-25);
 figuraG(g,T);if(q<1)barraTempo(g,x-31,y+13,62,q);else{barraTempo(g,x-31,y+13,62,G.q/COLPI_G,'pronto');if(!calmo)for(let j=0;j<5;j++){const l=(T/1000+j/5)%1,k=Math.floor(T/1000+j/5),X=Math.round(x-29+rnd(k,j+7)*58),Y=Math.round(y+10-l*33);g.globalAlpha=1-l;g.fillStyle='#fff3b8';g.fillRect(X-1,Y,3,1);g.fillRect(X,Y-1,1,3);g.globalAlpha=1}}}
// i mestieri si vedono tutti nella scheda in Prestigio; Casa e Stagno portano lì
const vaiMestieri=()=>{scelta.prest=1;prestigio()};
function vaiMest(x,z='o'){const g=grado(S,z),K=MESTIERI[z];if(!g)return;const b=el('button','vaidec vaimest'+CLM[z]),t=el('span');t.append(el('b','',K.n),el('small','',g<GRADI_MAX?`Mestiere, grado ${g} di ${GRADI_MAX}`:'Mestiere, grado massimo'));b.append(icona(K.px()),t,el('i','','Apri'));b.onclick=()=>{suono(440,554);vaiMestieri()};x.append(b)}
const tacche=(g,nuova)=>{const b=el('div','mbarra');for(let i=0;i<GRADI_MAX;i++)b.append(el('i',i<g?i==g-1&&nuova?'si accesa':'si':''));return b};
// la scheda: i bonus presi con i poderi, tutti insieme, poi una carta per mestiere
const presiP=()=>Object.keys(CARATTERI).filter(k=>voltaP(S,k)),volteP=n=>n==1?'1 volta':n+' volte';
function schedaMest(x){x.append(pagina2('I bonus dei poderi','per sempre'));const L=presiP();
 if(!L.length)x.append(el('p','mvuoto','Dal secondo prestigio ogni nuovo podere ti dà un bonus a scelta: resta per sempre e si somma a quelli presi prima.'));
 else{const c=el('div','mbon');for(const k of L){const e=el('div',k==S.pod.k?'qui':''),t=el('span');t.append(el('b','',suP(k,voltaP(S,k))),el('small','',k==S.pod.k?'Sei qui, preso '+volteP(voltaP(S,k)):'Preso '+volteP(voltaP(S,k))));e.append(icona(paesaggio(k)),t);c.append(e)}x.append(c,el('p','mspiega','Al prossimo prestigio ne aggiungi un altro, o fai crescere uno di questi.'))}
 x.append(pagina2('I tuoi mestieri','per sempre'));
 for(const z in MESTIERI){const K=MESTIERI[z],g=grado(S,z);if(!g&&!cePod(S,K.pod))continue;const b=el('button','mcarta'+CLM[z]),h=el('div','mtesta'),d=el('div');d.append(el('b','',K.n),tacche(g));h.append(icona(g?figM(z,g):sagoma(figM(z,0),'#8f94bd')),d,el('span','mgrado',g?g<GRADI_MAX?`Grado ${g} di ${GRADI_MAX}`:'Grado massimo':'Da iniziare'));b.append(h);
  const dl=el('div','mrighe');if(g)dl.append(el('small','','Ora'),el('span','',K.g[g-1]));if(g<GRADI_MAX)dl.append(el('small','poi','Poi'),el('span','',K.g[g]));b.append(dl);
  if(g<GRADI_MAX)b.append(el('p','',`Sali di grado scegliendo un podere ${K.dei}.`));b.append(el('i','mvai','Vedi il sentiero'));b.dataset.z=z;b.onclick=()=>{suono(440,554);mestiere(z)};x.append(b)}}
// il sentiero del mestiere: cinque tappe disegnate, il pezzo già fatto è di terra battuta (o di sassi, nello stagno)
const TAPPE_M={o:c=>[[gigante(c,2)],[crop(c,2),'+50%'],[iconaPot('tempo')],[gigante(c,2),'x2'],[GEMMA]],s:()=>[[bancoP(false)],[pesciolino(0),'30'],[pesciolino(true),'x5'],[iconaPot('tempo')],[GEMMA]],p:()=>[[pulcino()],[UOVO(0),'30'],[pulcino(1),'x5'],[iconaPot('tempo')],[GEMMA]],f:()=>[[alberoCarico(4)],[frutta(4),'45'],[ape(1)],[iconaPot('tempo')],[GEMMA]]};
const TAPPA_X=i=>i%2?47:27,TAPPA_H=36;
function disegnaSentiero(z,g){const W=160,H=TAPPA_H*GRADI_MAX,c=el('canvas'),G=c.getContext('2d'),R=(x,y,w,h,q)=>{G.fillStyle=q;G.fillRect(Math.round(x),Math.round(y),w,h)},a=z=='s';c.width=W;c.height=H;
 R(0,0,W,H,a?'#4a9fd0':'#8cc653');for(let i=0;i<70;i++){const x=rnd(i,41)*W,y=rnd(i,42)*H;if(a)R(x,y,3+rnd(i,43)*5,1,i%3?'#63b3df':'#8accea');else{R(x,y,1,2,'#6fab3f');R(x+2,y+1,1,1,'#6fab3f');if(i%9==0)R(x+4,y,2,2,i%2?'#fff':'#f4a6c4')}}
 const X=y=>{const t=y/TAPPA_H-.5,i=Math.max(0,Math.min(GRADI_MAX-2,Math.floor(t))),q=Math.max(0,Math.min(1,t-i));return TAPPA_X(i)+(TAPPA_X(i+1)-TAPPA_X(i))*(1-Math.cos(q*Math.PI))/2},da=TAPPA_H/2,al=H-TAPPA_H/2,fatto=y=>g>0&&y<=TAPPA_H*(g-.5);
 if(a){for(let y=da;y<=al;y+=6){const f=fatto(y),x=X(y)+(rnd(y,3)-.5)*3;R(x-5,y-1,10,4,'#2f7fae');R(x-5,y-2,10,4,f?'#d9d2bf':'#7f9fb0');R(x-4,y-2,8,1,f?'#fffdf3':'#a5bfcc')}}
 else for(let y=da;y<=al;y++){const f=fatto(y),x=X(y);R(x-6,y,12,1,f?'#b98a4c':'#7aa94c');R(x-5,y,10,1,f?'#e8c98c':'#a9ce7c');if(rnd(y,5)<.3)R(x-4+rnd(y,6)*7,y,2,1,f?'#cfa867':'#95bd68')}
 return c}
function mestiere(z='o'){const K=MESTIERI[z];apri(K.n,x=>{$('foglio').className='mestiere'+CLM[z];const g=grado(S,z);
 const h=el('div','mhero'),d=el('div');d.append(el('b','',g?`Grado ${g}`:'Da iniziare'),el('small','',g<GRADI_MAX?`Sali di uno a ogni podere ${K.dei}`:'Hai imparato tutto!'),tacche(g));h.append(icona(z=='o'?gigante(S.unl-1,2):figM(z,g)),d);x.append(h);
 const p=el('p','mprox');x.append(p);if(g)righeF.push(()=>testo(p,z=='p'?haPollaio(S)?`Una covata ogni ${ogniM(S,z)/60} minuti circa, mentre sei nel pollaio.`:'Le covate arriveranno quando avrai il pollaio.':z=='f'?haFrutteto(S)?`Un albero carico ogni ${ogniM(S,z)/60} minuti circa, mentre sei nel frutteto.`:'Gli alberi si caricheranno quando avrai il frutteto.':z=='s'?haStagno(S)?`Un banco ogni ${ogniB(S)/60} minuti circa, mentre peschi.`:'I banchi passeranno quando avrai lo stagno.':postiG().length||S.mest.gi?`Un gigante ogni ${ogniG(S)/60} minuti circa, mentre lavori nell'orto.`:S.plots.length<6?'Servono almeno 6 zolle per il primo gigante.':'Il prossimo gigante aspetta quattro zolle libere.'));else p.textContent=`Al prestigio scegli un podere ${K.dei} per il primo grado.`;
 x.append(pagina2('Il sentiero','per sempre'));const l=el('ol','sentiero');l.append(disegnaSentiero(z,g));const T=TAPPE_M[z](S.unl-1);K.g.forEach((t,i)=>{const e=el('li',i<g?'si':i==g?'poi':''),n=el('div','tappa'),q=el('div','tcosa'),[px,et]=T[i];n.append(icona(px));if(et)n.append(el('i','',et));n.style.left=TAPPA_X(i)/1.6+'%';q.append(el('small','',i<g?`Grado ${i+1}, tuo`:i==g?`Grado ${i+1}, il prossimo`:`Grado ${i+1}`),el('span','',t));e.append(n,q);l.append(e)});x.append(l);
 if(z!='o'){const B=S.mest[{s:'b',p:'bp',f:'bf'}[z]],[T,...N]={s:['I tuoi banchi','Passati','Pesci presi','Presi tutti'],p:['Le tue covate','Nate','Uova prese','Prese tutte'],f:['I tuoi alberi carichi','Scossi','Frutti caduti','Svuotati']}[z];x.append(pagina2(T,'in tutto'));const L=el('div','mban');for(const [t,n] of [[N[0],B.n],[N[1],B.p],[N[2],B.t]]){const e=el('div');e.append(el('b','',num(n)),el('small','',t));L.append(e)}x.append(L)}
 else{x.append(pagina2('Giganti raccolti',num(S.mest.n.reduce((a,b)=>a+b,0))));const L=el('div','mgig');x.append(L);COLTURE.forEach((C,c)=>{const n=S.mest.n[c],e=el('div',n?'si':''),o=crop(c,2);e.append(icona(n?o:sagoma(o,'#b9a27c')),el('b','',n?num(n):'?'));e.setAttribute('aria-label',n?`${C.n}: ${n}`:'Da raccogliere');L.append(e)})}
 bot(x,'Tutti i mestieri',vaiMestieri,'neutro largo mtutti')})}
// tre pesciolini in fila, per la pagina del mestiere
const pulcini3=oro=>{const o=new Px(30,24);o.put(pulcino(),1,1);o.put(pulcino(oro,1),16,5);o.put(pulcino(0,1),5,13);return o};
const bancoP=oro=>{const o=new Px(30,26);o.put(pesciolino(0),1,1);o.put(pesciolino(oro),14,9);o.put(pesciolino(0),3,17);return o};
// ---------- mestiere del pescatore: passa un banco e per qualche secondo ogni canna abbocca di continuo. Le lenze già in acqua restano dove sono
// ban: N pesci, presi, v: monete fatte, val: quanto vale uno, oro: quali sono d'oro, b: quando abbocca ogni canna
let ban=null;
function nasceB(){if(ban||zona!='stagno')return false;const n=Date.now(),N=quantiB(S),oro=new Set();if(grado(S,'s')>2)while(oro.size<Math.min(ORO_B,N/4))oro.add(2+Math.random()*N*.6|0);
 ban={N,presi:0,v:0,val:valoreB(S,S.st.sel)*moltV('s',S.st.sel),oro,nato:n,eta:0,b:S.st.canne.map((_,i)=>n+900+i*130)};msgT=0;suono(392,494,587,784);vibra(20);aggiorna();return true}
function prendiB(i){const n=Date.now(),B=ban;if(n<B.b[i])return;const oro=B.oro.has(B.presi),v=Math.round(B.val*(oro?5:1)),[x,y]=POSTI[i];B.presi++;B.v+=v;B.b[i]=n+RIABBOCCA*1e3;S.st.cesto+=v;dito={x,y,t:n,z:zona};
 schizzo(x,y,oro?['#ffe27a','#ffc93a','#ffffff']:['#e6f7ff','#a9dcf2','#7cc6e6'],oro?18:8,1);lancia1({x,y,t:n,d:.7,anello:12,c:'#d9f3fd'});salti.push({o:img('pb'+(oro?1:2),()=>pesciolino(oro)),t:n,x,y,tg:1,mano:true});if(salti.length>8)salti.shift();
 fluttua(x/1.44,(y-14)*scala(),(oro?"D'oro! ":'')+'+'+num(v),oro?'oro':'');if(oro)suono(784,988,1319);else suono(420+B.presi*16);vibra(8);if(B.presi>=B.N)fineB();else aggiorna()}
function fineB(){const B=ban,M=S.mest,tutto=B.presi>=B.N;ban=null;M.ts=0;const n=Date.now();S.st.canne.forEach(p=>{if(p&&p.e<n&&p.e>B.nato)p.e=n}); // chi ha abboccato intanto si può ancora prendere al volo
 M.b.n++;M.b.p+=B.presi;if(tutto)M.b.t++;const dia=tutto&&grado(S,'s')>4&&Math.random()<DIA_G;if(dia)guadagnaGemme(1);else if(tutto)suono(523,659,784,1047,1319);
 if(tutto&&zona=='stagno')for(let j=0;j<14;j++)lancia1({x:72+caso(-40,40),y:135,vx:caso(-20,20),vy:caso(-70,-35),g:70,d:1.2,o:segno('stella')});
 if(B.presi)messaggio(`${tutto?'Preso tutto il banco':'Il banco è andato via'}: ${B.presi} ${B.presi==1?'pesce':'pesci'}, ${num(B.v)} monete${dia?' e un diamante':''}!`);else if(zona=='stagno')messaggio('Il banco è andato via. Ripasserà!');salva(true);aggiorna()}
function passoB(d){const M=S.mest,g=grado(S,'s');if(ban){if(zona!='stagno'){fineB();return}if(!libero())return;ban.eta+=Math.min(d,1);if(ban.eta>DURA_B)fineB();return}
 if(!g||S.guida||!haStagno(S)||!libero()||lot||col||ev)return;
 if(M.rs<g){if(nuK||colT||diaT||via_||M.nu)return;M.rs=g;salva(true);suono(523,659,784,1047);novita(raccontaP());return}
 if(zona=='stagno'&&Date.now()-dito.t<45e3)M.ts+=Math.min(d,1);if(M.ts>=ogniB(S)&&zona=='stagno'&&!strisce.size&&Date.now()-dito.t>500)nasceB()}
// il banco che nuota: tante ombre quanti sono i pesci rimasti
function nuotaB(g,T){if(!ban)return;const n=S.st.canne.length,P=specchio(n),A=nuotaB[n]??=new Set(P.map(([x,y])=>y*144+x)),q=Math.min(1,(T-ban.nato)/800),t=calmo?2:(T-ban.nato)/1000;
 for(let i=ban.presi;i<ban.N;i++){const f=t*.75+(i%10)*.16,a=(i*2.4),R=5+(i*7)%12,x=Math.round((n>2?72:66)+Math.sin(f)*(n>2?48:20)+Math.cos(a)*R),y=Math.round((n>3?128:n>1?142:148)+Math.sin(f*2)*(n>3?16:5)+Math.sin(a)*R*.5+(calmo?0:Math.sin(t*5+i)));if(P.length&&!(A.has(y*144+x)&&A.has(y*144+x+6)&&A.has(y*144+x-6)))continue;
  const oro=ban.oro.has(i),lampo=!calmo&&(T/90+i*13|0)%23==0,o=img('pb'+(oro?1:lampo?2:0),()=>oro?pesciolino(1):pesciolino(0,!lampo));g.globalAlpha=(oro?.95:.85)*q;g.save();g.translate(x,y);if(Math.cos(f)>0)g.scale(-1,1);g.drawImage(o,-6,-4);g.restore()}g.globalAlpha=1}

// ---------- mestiere dell'allevatore e del frutticoltore. Il tempo corre solo giocando in quella zona; se si cambia zona prima di cominciare, si ritrova tutto al ritorno
function attesaM(z,d,nasce){const M=S.mest,g=grado(S,z),R='r'+z,Z='t'+z;if(!g||S.guida||!libero()||lot||col||ev)return;
 if(M[R]<g){if(nuK||colT||diaT||via_||M.nu)return;const prima=!M[R];M[R]=g;salva(true);suono(523,659,784,1047);novita(raccontaZ(z,prima));return}
 if(zona!={p:'pollaio',f:'frutteto'}[z])return;if(Date.now()-dito.t<45e3)M[Z]+=Math.min(d,1);if(M[Z]>=ogniM(S,z)&&!strisce.size&&Date.now()-dito.t>500)nasce()}
// covata. f: 'uova' finché non si tocca, poi 'corsa'; i: nido della chioccia; N uova, fatte, presi; ov: uova per nido (true se d'oro); P: i pulcini, da un punto a un altro
// mai il posto in alto a sinistra: sugli schermi piccoli sta sotto la bacheca
const postoM=n=>{const L=[...Array(n).keys()].filter(i=>i!=3);return L[Math.floor(Math.random()*L.length)]};
let covata=null;
function nasceCov(){if(covata||zona!='pollaio')return false;covata={f:'uova',i:postoM(S.po.nidi.length),N:quanteC(S),fatte:0,presi:0,v:0,val:valoreC(S,S.po.sel)*moltV('p',S.po.sel),c:S.po.sel,ov:[],P:[],oro:0,nato:Date.now(),eta:0};msgT=0;suono(392,494,587);vibra(20);aggiorna();return true}
function schiudi(){const C=covata,n=Date.now();if(!C||C.f!='uova')return;const [x,y]=NIDI[C.i],k=PULCINI+(grado(S,'p')>2);C.f='corsa';C.eta=0;S.mest.tp=0;for(let j=0;j<k;j++)C.P.push({oro:j==PULCINI,da:[x,y],a:[x+(j-(k-1)/2)*11,y+13],t0:n,t1:n+350+j*90,i:-1});
 schizzo(x,y,['#fff8e6','#f0dcb0','#ffffff'],16);suono(784,988,1175,1568);vibra(20);msgT=0;aggiorna()}
// arrivato al nido, il pulcino lascia un uovo e riparte per quello più vuoto. Con uno o due nidi fa prima un giretto
function giraP(p,n){const C=covata,N=S.po.nidi.length,va=(a,i)=>{p.da=p.a;p.a=a;p.i=i;p.t0=n+(i<0?0:120);p.t1=p.t0+Math.max(260,Math.hypot(a[0]-p.da[0],a[1]-p.da[1])*13)};
 if(p.i>=0){const o=C.ov[p.i]??=[];if(C.fatte<C.N&&o.length<PIENO_C){const oro=p.oro&&C.oro<3;if(oro)C.oro++;o.push(oro);C.fatte++;const [x,y]=NIDI[p.i];schizzo(x,y,['#f2cf5b','#fff0a8'],4,.7)}
  if(N<3){const [x,y]=NIDI[p.i];va([Math.max(8,Math.min(136,x+caso(-34,34))),y+caso(12,22)],-1);return}}
 if(C.fatte>=C.N){va([caso(10,134),NIDI[0][1]+caso(16,24)],-1);p.t1+=500;return}
 const L=[...Array(N).keys()].map(i=>[(C.ov[i]?.length||0)+C.P.filter(q=>q!=p&&q.i==i).length+(i==p.i?.5:0)+Math.random()*.4,i]).sort((a,b)=>a[0]-b[0]);if(L[0][0]>=PIENO_C+1){p.t1=n+300;p.t0=n;p.da=p.a;return}
 const i=L[0][1],[x,y]=NIDI[i];va([x+(Math.random()<.5?-13:13),y+9],i)}
function prendiCov(i){const C=covata,o=C.ov[i];if(!o?.length)return;const [x,y]=NIDI[i];let v=0;for(const oro of o)v+=Math.round(C.val*(oro?5:1));const d=o.some(q=>q);C.presi+=o.length;C.v+=v;S.po.cesto+=v;dito={x,y,t:Date.now(),z:zona};
 o.forEach((oro,j)=>lancia1({x:x+(j-(o.length-1)/2)*7,y:y-2,vx:(j-(o.length-1)/2)*16,vy:-62,g:120,d:.8,o:figR('p',oro?5:C.c),giro:j%2?3:-3}));schizzo(x,y,['#f2cf5b','#fff0a8','#d9ab3a'],6);if(d)for(let j=0;j<6;j++)lancia1({x,y:y-8,vx:caso(-40,40),vy:caso(-50,-15),g:60,d:.9,o:segno('stella')});
 fluttua(x/1.44,(y-18)*scala(),(d?"D'oro! ":'')+'+'+num(v),d?'oro':'');if(d)suono(784,988,1319);else suono(420+C.presi*14,520+C.presi*14);vibra(8);fattore.posa='r';fattore.fino=Date.now()+500;o.length=0;if(C.presi>=C.N)fineCov();else aggiorna()}
// fine comune ai due mestieri: conti, diamante del quinto grado, messaggio
function chiudiM(z,E,tutto,bene,male,pezzo){const B=S.mest['b'+z];B.n++;B.p+=E.presi;if(tutto)B.t++;const dia=tutto&&grado(S,z)>4&&Math.random()<DIA_G;if(dia)guadagnaGemme(1);else if(tutto)suono(523,659,784,1047,1319);
 if(tutto)for(let j=0;j<14;j++)lancia1({x:72+caso(-40,40),y:145,vx:caso(-20,20),vy:caso(-70,-35),g:70,d:1.2,o:segno('stella')});
 messaggio(E.presi?`${tutto?bene:male}: ${E.presi} ${pezzo[+(E.presi!=1)]}, ${num(E.v)} monete${dia?' e un diamante':''}!`:male+'. A presto!');salva(true);aggiorna()}
function fineCov(){const C=covata;covata=null;S.mest.tp=0;for(const p of C.P){const [x,y]=doveP(p,Date.now());schizzo(x,y,['#ffef8a','#fff6c2'],4,.7)}chiudiM('p',C,C.presi>=C.N,'Prese tutte le uova','I pulcini tornano dalla chioccia',['uovo','uova'])}
function passoCov(d){const C=covata,n=Date.now();if(!C){if(haPollaio(S))attesaM('p',d,nasceCov);return}
 if(zona!='pollaio'||!haPollaio(S)){if(C.f=='corsa'&&haPollaio(S))fineCov();else covata=null;return}if(!libero())return;C.eta+=Math.min(d,1);
 if(C.f=='uova'){if(C.eta>ATTESA_M)schiudi();return}for(const p of C.P)if(n>=p.t1)giraP(p,n);if(C.eta>DURA_C)fineCov()}
const doveP=(p,T)=>{const q=Math.max(0,Math.min(1,(T-p.t0)/(p.t1-p.t0)));return[p.da[0]+(p.a[0]-p.da[0])*q,p.da[1]+(p.a[1]-p.da[1])*q,q>0&&q<1]};
function disegnaPulcini(g,T){if(covata?.f!='corsa')return;for(const p of [...covata.P].sort((a,b)=>doveP(a,T)[1]-doveP(b,T)[1])){const [x,y,va]=doveP(p,T),k=va&&!calmo?Math.floor(T/90)%2:0,o=img(`pul${+p.oro}${k}`,()=>pulcino(p.oro,k)),X=Math.round(x),Y=Math.round(y)-(va&&!calmo?Math.round(Math.abs(Math.sin(T/80))*3):0);g.save();if(p.a[0]<p.da[0]){g.translate(X*2,0);g.scale(-1,1)}g.drawImage(o,X-6,Y-10);g.restore()}}
// albero carico. eta: secondi da quando si è cominciato (via) o da quando aspetta; en: slancio, da 0 a 2: più si va in fretta, più frutti cadono a ogni scossa
let carico=null;
function nasceCar(){if(carico||zona!='frutteto')return false;carico={i:postoM(S.fr.alberi.length),N:quantiF(S),presi:0,v:0,val:valoreF(S,S.fr.sel)*moltV('f',S.fr.sel),c:S.fr.sel,via:false,eta:0,en:0,colpo:0,nato:Date.now()};msgT=0;suono(392,494,587);vibra(20);aggiorna();return true}
function scuotiCar(){const C=carico,n=Date.now();if(!C)return;if(!C.via){C.via=true;C.eta=0;S.mest.tf=0;msgT=0}const k=Math.min(C.N-C.presi,1+Math.floor(C.en)),v=C.val*k,[x,y]=ALBERI[C.i];C.en=Math.min(2,C.en+.4);C.colpo=n;C.presi+=k;C.v+=v;S.fr.cesto+=v;dito={x,y,t:n,z:zona};
 scuotiF(C.i);for(let j=0;j<k;j++)lancia1({x:x+caso(-15,15),y:y-caso(18,34),vx:caso(-24,24),vy:-18,g:190,d:.75,o:figR('f',C.c),giro:j%2?4:-4});C.ac=(C.ac||0)+v;if(n-(C.su||0)>450){C.su=n;fluttua(x/1.44,(y-46)*scala(),'+'+num(C.ac),k>2?'oro':'');C.ac=0}suono(330+C.presi*9,415+C.presi*9);vibra(8);fruttaiolo.posa='r';fruttaiolo.fino=n+500;if(C.presi>=C.N)fineCar();else aggiorna()}
function fineCar(){const C=carico,tutto=C.presi>=C.N,api=tutto&&grado(S,'f')>2;carico=null;S.mest.tf=0;if(api)S.fr.volo=Math.max(S.fr.volo,voloApi(S));chiudiM('f',C,tutto,api?'Albero svuotato, e le api volano':'Albero svuotato',"L'albero si riposa",['frutto','frutti'])}
function passoCar(d){const C=carico;if(!C){if(haFrutteto(S))attesaM('f',d,nasceCar);return}
 if(zona!='frutteto'||!haFrutteto(S)){if(C.via&&haFrutteto(S))fineCar();else carico=null;return}if(!libero())return;C.eta+=Math.min(d,1);C.en=Math.max(0,C.en-.8*Math.min(d,1));
 if(!C.via){if(C.eta>ATTESA_M){const k=C.N-C.presi;C.presi=C.N;C.v+=C.val*k;S.fr.cesto+=C.val*k;scuotiF(C.i);fineCar()}}else if(C.eta>DURA_F)fineCar()}

// ---------- musica di sottofondo: suonata al momento, un flauto lento su accordi morbidi e qualche nota d'arpa.
// Per non stancare: quattro temi in ordine sempre diverso, tonalità che cambia e fra un tema e l'altro il flauto riposa. Di notte è più lenta e bassa
const LIVELLO_MUSICA=.019; // più bassa degli effetti
const ACCORDI={C:[48,55,60,64],a:[45,52,60,64],F:[41,53,57,60],G:[43,55,59,62],d:[50,57,60,65],e:[40,55,59,64]};
// ogni battuta ha 8 passi: accordo e note del flauto [nota, durata in passi]; 0 = respiro
const TEMI=[
 [['C',[76,4],[79,4]],['a',[81,6],[79,2]],['F',[76,3],[74,1],[72,4]],['G',[74,7],[0,1]],['C',[76,4],[72,4]],['e',[71,4],[67,4]],['F',[69,3],[72,1],[76,4]],['C',[72,7],[0,1]]],
 [['F',[81,4],[79,2],[77,2]],['G',[79,6],[74,2]],['e',[76,6],[74,2]],['a',[72,7],[0,1]],['d',[74,3],[77,1],[76,4]],['G',[74,4],[71,4]],['C',[72,8]],['C',[0,8]]],
 [['a',[69,4],[72,4]],['F',[77,6],[76,2]],['C',[76,4],[79,4]],['G',[74,7],[0,1]],['a',[72,4],[76,4]],['F',[81,5],[79,3]],['G',[74,4],[71,4]],['C',[72,7],[0,1]]],
 [['d',[77,6],[76,2]],['e',[74,3],[71,5]],['F',[72,4],[69,4]],['C',[67,7],[0,1]],['d',[69,4],[74,4]],['e',[76,7],[0,1]],['F',[77,4],[72,4]],['G',[74,8]]]];
const RIPOSI=[['C','F','a','G'],['C','a','F','C'],['F','C','d','G'],['C','e','F','C']];
const mus={uscita:null,coda:[],ultimo:-1,tono:0,quando:0,passo:0};
const hz=m=>440*2**((m-69)/12);
// prossima parte: un tema diverso dall'ultimo, poi quattro battute senza flauto e a volte un po' di silenzio
function nuovaParte(m,rnd=Math.random){let i;do i=Math.floor(rnd()*TEMI.length);while(i==m.ultimo);m.ultimo=i;m.coda.push(...TEMI[i].map(b=>({a:b[0],n:b.slice(1),t:m.tono})));
 m.coda.push(...RIPOSI[Math.floor(rnd()*RIPOSI.length)].map(a=>({a,n:[],t:m.tono})));if(rnd()<.5)m.coda.push({a:null,n:[],t:0},{a:null,n:[],t:0});m.tono=[-5,-3,-2,0].filter(x=>x!=m.tono)[Math.floor(rnd()*3)]}
function preparaMusica(c){const u=c.createGain(),f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=2600;u.gain.value=0;f.connect(u);u.connect(c.destination);
 for(const [s,q] of [[.29,.24],[.47,.3]]){const e=c.createDelay(1),r=c.createGain();e.delayTime.value=s;r.gain.value=q;f.connect(e);e.connect(r);r.connect(e);r.connect(u)} // un'eco leggera, come in una valle
 const b=c.createBuffer(1,c.sampleRate,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return{u,f,fiato:b}}
function nota(c,dove,m,t,vol,dura,attacco){const o=c.createOscillator(),v=c.createGain();o.frequency.value=hz(m);v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(vol,t+attacco);v.gain.exponentialRampToValueAtTime(.0001,t+dura);o.connect(v).connect(dove);o.start(t);o.stop(t+dura+.05)}
// flauto: suono quasi puro, un filo di fiato, attacco dolce e un vibrato che arriva solo sulle note lunghe
function flauto(c,x,m,t,vol,dura){const f=hz(m),v=c.createGain(),fine=t+dura+.3;v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(vol*.8,t+.14);v.gain.linearRampToValueAtTime(vol,t+Math.max(.2,dura*.45));v.gain.linearRampToValueAtTime(vol*.7,t+dura);v.gain.linearRampToValueAtTime(.0001,fine);v.connect(x.f);
 const l=c.createOscillator(),lg=c.createGain();l.frequency.value=4.6;lg.gain.setValueAtTime(0,t);lg.gain.setValueAtTime(0,t+Math.min(.6,dura));lg.gain.linearRampToValueAtTime(dura>1.2?9:0,t+Math.max(.7,dura));l.connect(lg);l.start(t);l.stop(fine);
 for(const [k,q] of [[1,1],[2,.13],[3,.045]]){const o=c.createOscillator(),g=c.createGain();o.frequency.value=f*k;lg.connect(o.detune);g.gain.value=q;o.connect(g).connect(v);o.start(t);o.stop(fine)}
 const n=c.createBufferSource(),b=c.createBiquadFilter(),ng=c.createGain();n.buffer=x.fiato;n.loop=true;b.type='bandpass';b.frequency.value=f*1.5;b.Q.value=1.2;ng.gain.value=.05;n.connect(b).connect(ng).connect(v);n.start(t);n.stop(fine)}
// una battuta: restituisce quanto dura
function suonaBattuta(c,x,b,t,notte,rnd=Math.random){const d=notte?.66:.54,k=b.t-(notte?4:0);if(!b.a)return d*8;const A=ACCORDI[b.a];
 for(const m of A)nota(c,x.f,m+k,t,m==A[0]?.2:.12,d*10,d*3);
 for(const [s,i] of b.n.length?[[2,2],[6,3]]:[[0,1],[2,2],[4,3],[6,2]])if(rnd()<.7)nota(c,x.f,A[i]+12+k,t+s*d+rnd()*.03,.055,2.4,.02);
 let s=0;for(const [m,l] of b.n){if(m)flauto(c,x,m+k,t+s*d+rnd()*.03,.3,l*d*.96);s+=l}return d*8}
function musica(){const vuole=S.musica&&S.name&&!document.hidden;
 if(!vuole){const x=mus.uscita;if(x){mus.uscita=null;x.u.gain.cancelScheduledValues(ac.currentTime);x.u.gain.setTargetAtTime(0,ac.currentTime,.25);setTimeout(()=>x.u.disconnect(),1800)}return}
 if(!ac||ac.state!='running')return; // il telefono lascia partire l'audio solo dopo un tocco
 try{const t=ac.currentTime;if(!mus.uscita){mus.uscita=preparaMusica(ac);mus.quando=t+.2;mus.uscita.u.gain.setTargetAtTime(LIVELLO_MUSICA,t,1.2)}
  if(mus.quando<t)mus.quando=t+.1;const notte=luce(fase()).notte>.5;while(mus.quando<t+1.5){if(!mus.coda.length)nuovaParte(mus);mus.quando+=suonaBattuta(ac,mus.uscita,mus.coda.shift(),mus.quando,notte);mus.passo++}}catch{}}
addEventListener('pointerdown',()=>{if(!S.musica||!S.name)return;try{ac??=new(window.AudioContext||webkitAudioContext)();if(ac.state!='running')ac.resume()}catch{}},true);
setInterval(musica,300);document.addEventListener('visibilitychange',musica);

// ---------- messaggi
let msg='',msgT=0,msgK=null;const messaggio=(t,k=null)=>{msg=t;msgK=k;msgT=Date.now()+(k?7000:3200);aiuto();const A=$('aiuto');if(!calmo&&!A.dataset.g){A.classList.remove('spunta');void A.offsetWidth;A.classList.add('spunta')}}; // k: la novità della bacheca di cui parla, si apre toccando il messaggio
$('aiuto').onclick=()=>{if(msgK&&Date.now()<msgT){msgT=0;suono(440,554);typeof msgK=='function'?msgK():richieste(msgK)}};
// quanto manca al prossimo acquisto: la scritta e la barra dietro
let metaQ=null;const suDi=c=>{metaQ=Math.max(0,Math.min(1,S.coins/c));return`${num(S.coins)} / ${num(c)}`};
function aiuto(){let t=msg;metaQ=null;if(Date.now()>msgT){if(S.guida)t=passoGuida().t;else if(ban)t=aiutoSt();else if(covata)t=aiutoPo();else if(carico)t=aiutoFr();else if(colT)t=colT;else if(nuT)t=nuT;else if(zona=='orto'&&S.mest.gi)t=Date.now()<S.mest.gi.e?`Sta nascendo: ${nomeO(S.mest.gi.c)} gigante!`:`${nomeO(S.mest.gi.c)} gigante! Tocca più volte per tirare.`;else if(diaT)t=diaT;else if(spinta)t=spinta.t;else if(zona=='stagno')t=aiutoSt();else if(zona=='pollaio')t=aiutoPo();else if(zona=='frutteto')t=aiutoFr();else if(zona=='osservatorio')t=aiutoOs();else{const p=S.plots,n=Date.now(),z=costoZolla(p.length);
 if(!S.life&&!quanti())t=p[0]?(n>=p[0].e?'È pronta! Tocca la zolla per raccogliere.':'La carota cresce: pochi secondi...'):'Tocca la zolla per seminare.';
 else if(!S.life)t='Ora vendi il raccolto, qui sotto.';
 else if(p.length<3)t=S.coins>=z?'Puoi comprare una zolla: tocca il cartello.':`Prossima zolla: ${suDi(z)} monete`;
 else if(S.unl<3){const c=COLTURE[S.unl];t=S.coins>=c.sblocco?`Puoi sbloccare: ${c.n}! Tocca la semente qui sotto.`:`Prossima semente, ${c.n}: ${suDi(c.sblocco)}`}
 else if(!S.runs&&S.house<7&&(!S.up.racc||!S.up.semi)){const [k,n]=S.up.racc?['semi','Coniglietto che semina da solo']:['racc','Marmotta che raccoglie da sola'],c=costoMig(S,k);t=S.coins>=c?'Puoi avere un aiutante: tocca Migliora!':`${n}: ${suDi(c)}`}
 else if(S.house<12){const c=RIPARAZIONI[S.house],k=costoCasa(S);t=S.coins>=k?`Puoi permetterti: ${c[0].toLowerCase()}!`:`${c[0]}: ${suDi(k)}`}
 else t='La casa è completa! Tocca Prestigio per ripartire più forte.'}}
 if($('aiuto').textContent!=t)$('aiuto').textContent=t;const A=$('aiuto'),vivo=Date.now()<msgT;A.classList.toggle('tocca',!!msgK&&vivo);A.classList.toggle('cartel',vivo);A.classList.toggle('meta',!vivo&&metaQ!=null);if(metaQ!=null)A.style.setProperty('--p',Math.floor(metaQ*100)+'%')}
function fluttua(x,y,t,c=''){const e=el('span','su '+c,t);const grande=c.startsWith('cinque');if(grande)e.dataset.t='x5!';e.style.left=x+'%';e.style.top=y+'px';$('scena').append(e);setTimeout(()=>e.remove(),c=='piccolo'?1400:grande?1600:900);return e}
// ---------- effetti speciali dei miglioramenti: il disegnino accanto alla solita scritta che sale, e quattro angolini sul punto giusto se lo fa chi gioca.
// k: miglioramento; z,x,y: dove (y: la base del punto); w,h: quanto è grande; t: quanto ha reso, anche vuoto; mano: niente angolini per gli aiutanti
const POTERI={rad:'Radici forti: la pianta è rinata già matura!',cas:'Cassetta scelta: questo raccolto vale molto di più!',mano:'Mano esperta: finché non ti fermi, tutto vale di più!',amo:'Doppio amo: due pesci insieme!',past:'Pastura: qui il pesce abbocca prima!',rich:'Richiamo del lago: un gigante che vale di più!',nidi:'Nidi morbidi: più uova nello stesso nido!',gem:'Uova gemelle: un uovo in più!',gallo:'Il gallo canta: un uovo da ogni gallina!',arnia:'Arnia grande: più miele e api in volo più a lungo!',rif:'Seconda fioritura: subito altra frutta!',fiore:'Albero in fiore: il prossimo raccolto vale x5!'};
function potere(k,z,x,y,w,h,t,mano){if(zona!=z||!pronto)return false;if(mano)lancia1({x,y,mir:[w,h],c:'#fff6da',d:.7});
 const e=el('span','su pot',t),W=$('scena').clientWidth;e.prepend(icona(iconaNu(k)));$('scena').append(e);const l=e.offsetWidth/2+3;e.style.left=Math.max(l,Math.min(W-l,x/144*W))+'px';e.style.top=Math.max($('campo').scrollTop+50,(y-h*.7)*scala())+'px';setTimeout(()=>e.remove(),1200);
 // cosa vuol dire quel disegnino si dice una volta sola, nella riga dei messaggi
 if(!S.spi['p'+k]&&Date.now()>msgT){S.spi['p'+k]=1;messaggio(POTERI[k])}return true}
const su=(i,t,c)=>zona=='orto'&&fluttua((5+i%4*34+16)/1.44,(Y0+(i/4|0)*23)*scala(),t,c);

// ---------- giorno e notte: conta solo il tempo passato a giocare
// momenti: [posizione 0-1 (0 = ore 6), colori del cielo, velo [r,g,b,forza], nuvole, quanto è notte]
const NOTTE=['#10163c','#1b2557','#2e3b78'],MOMENTI=[
 [0,['#d9869a','#f2ab92','#fbdcae'],[255,140,120,.17],['#ffe2d0','#eeb6a4'],.15],
 [.07,null,[255,220,160,0],null,0],[.48,null,[255,190,110,0],null,0],
 [.57,['#7d5596','#e8785c','#ffc06a'],[225,85,50,.25],['#ffc8a0','#d98a80'],.25],
 [.66,NOTTE,[14,20,78,.5],['#4c5a92','#36427a'],1],[.93,NOTTE,[14,20,78,.5],['#4c5a92','#36427a'],1],
 [1,['#d9869a','#f2ab92','#fbdcae'],[255,140,120,.17],['#ffe2d0','#eeb6a4'],.15]];
const orario=()=>S.gioco/GIORNATA+2/24,pos=()=>orario()%1; // si comincia alle 8 del mattino
function luce(f){const p=pos();let i=0;while(p>=MOMENTI[i+1][0])i++;const A=MOMENTI[i],B=MOMENTI[i+1],q=(p-A[0])/(B[0]-A[0]),z=Math.round(q*10)/10,
 ci=m=>m[1]||(CIELO_S[STG]?CIELO[f].map((c,j)=>mix(c,CIELO_S[STG][j],f?.8:.35)):CIELO[f]),nu=m=>m[3]||[['#d4d9d4','#b4bdba'],['#ffffff','#d5edf5'],['#ffffff','#cdeefa']][f];
 const notte=A[4]+(B[4]-A[4])*q,[me,mq]=meteoV(),cop=COPERTO[me],w=cop?Math.round(mq*6)/6*cop[0]:0,gr=(c,j,k)=>w?mix(c,mix(k?mix(cop[1][j+1],'#ffffff',me=='temporale'?0:.35):cop[1][j],'#141b3c',Math.round(notte*5)/5*.75),w):c;
 return{p,k:i+'_'+z+'_'+f+(w?me+w.toFixed(2)+Math.round(notte*5):''),cop:w,cielo:()=>ci(A).map((c,j)=>gr(mix(c,ci(B)[j],z),j)),nuvola:()=>nu(A).map((c,j)=>gr(mix(c,nu(B)[j],z),j,1)),velo:A[2].map((v,j)=>v+(B[2][j]-v)*q),notte}}
const STELLE=Array.from({length:46},(_,i)=>[rnd(i,1)*144|0,rnd(i,2)*56|0,rnd(i,3)]);
// tutto ciò che sta dietro viene aggiunto dopo, sotto ai disegni già fatti: così il velo della notte non tocca il cielo
function dietro(g,T,L,f){di=L.notte>.9?1:0;if(pioggia){const n=nubi[pioggia.i];if(T-pioggia.t>2200)pioggia=null;else if(n&&Math.random()<.6)STG=='inverno'?Math.random()<.4&&nevica(n[1]+3,n[2]+12,22,2,1):lancia1({x:n[1]+caso(3,25),y:n[2]+13,vy:70,d:.9,c:'#8fcdea',s:1});}g.globalCompositeOperation='destination-over';
 const n=img('nu'+L.k,()=>nuvola(...L.nuvola())),m=calmo?0:T/1500;nubi=[[0,Math.floor((14+m)%172)-28,8],[1,Math.floor((98+m*.6)%172)-28,0]];if(L.cop>.3)for(const [x,y] of [[60,3],[30,14],[126,11]])nubi.push([nubi.length,Math.floor((x+m*.8)%172)-28,y]);astro=null;for(const [i,X,Y] of nubi){g.globalAlpha=i>1?Math.min(1,L.cop*1.3):1;g.drawImage(n,X+(pioggia?.i==i&&T-pioggia.t<500?Math.round(Math.sin(T/25)):0),Y)}g.globalAlpha=1;
 const arco=(u,o,luna)=>{const q={x:8+128*u,y:58-Math.sin(Math.PI*u)*46,luna};if(q.y<60)astro=q;g.drawImage(o,Math.round(8+128*u-o.width/2),Math.round(58-Math.sin(Math.PI*u)*46-o.height/2))};
 const us=(L.p>.95?L.p-1:L.p)/.6+.02,ul=(L.p-.6)/.37;
 if(L.cop<.5&&us>-.1&&us<1.05){const b=us<.12||us>.82;arco(us,b?img('sb',()=>sole('#ff9a4a','#ffd08a')):img('sa'+!f,()=>f?sole('#ffe27a','#fff3b8'):sole('#dcd9bd','#e8e6cf')))}
 if(L.cop<.5&&ul>0&&ul<1)arco(ul,img('luna',()=>LUNA),true);
 arcoB(g);if(L.notte>.4&&L.cop<.5){STELLE.forEach(([x,y,q])=>{const a=(L.notte-.4)/.6*(calmo?.8:.55+.45*Math.sin(T/700*(.6+q)+q*40));g.fillStyle=`rgba(255,250,225,${Math.max(0,a)})`;g.fillRect(x,y,1,1)})}
 if(zona!='osservatorio'&&S.oss.n&&L.notte>.5&&L.cop<.4){const k=Math.floor(orario()+.25)%S.oss.n;g.globalAlpha=Math.min(1,(L.notte-.5)*2)*(calmo?.9:.8+.2*Math.sin(T/900));g.drawImage(img('cz'+k,()=>miniC(k,1)),67,20);g.globalAlpha=1} // ogni notte serena una delle costellazioni accese
 g.drawImage(img('ci'+L.k,()=>cielo(L.cielo())),0,-TAGLIO);g.globalCompositeOperation='source-over'}
function luci(g,T,L){const a=Math.max(0,(L.notte-.3)/.7);if(!a)return; // finestre accese e lucciole
 const vx=(x,y,w,h)=>{g.fillStyle=`rgba(255,205,90,${.16*a})`;g.globalCompositeOperation='source-atop';g.fillRect(x-4,y-4,w+8,h+8);g.fillRect(x-2,y-2,w+4,h+4);g.globalCompositeOperation='source-over'};
 // le piante mature restano ben visibili al buio (non dove passa qualcuno, per non disegnarle sopra di lui)
 const chi=[[om.x+15,om.y+20],...Object.keys(bestie).filter(k=>S.up[k]).map(k=>[bestie[k].x,bestie[k].y-5]),...(S.perm.riccio&&bestieG.riccio?[[bestieG.riccio.x,bestieG.riccio.y-5]]:[])];
 g.globalAlpha=.7*a;S.plots.forEach((p,i)=>{if(!p||p.g||T<p.e)return;const x=5+i%4*34,y=Y0+(i/4|0)*23,c=figR('o',p.c,p.r),b=!calmo&&Math.floor(T/250+i)%3==0?1:0;
  for(const m of [8,24])if(!chi.some(q=>Math.abs(q[0]-x-m)<15&&Math.abs(q[1]-y-9)<20))g.drawImage(c,x+m-(c.width>>1),y+15-c.height-b)});if(S.mest.gi&&T>=S.mest.gi.e)figuraG(g,T);g.globalAlpha=1;
 if(S.house>2){const s=S.house>4?0:1;for(const x of [16,47]){const X=4+x+s,Y=40-TAGLIO+49;vx(X+1,Y+1,9,9);g.fillStyle=`rgba(255,217,102,${.92*a})`;for(const i of [1,6])for(const j of [1,6])g.fillRect(X+i,Y+j,4,j==1?4:4)}}
 if(S.house>11){vx(72,89,6,6);g.fillStyle=`rgba(255,217,102,${.92*a})`;g.fillRect(72,89,6,6)}
 lucciole(g,T,a,alt())}
function lucciole(g,T,a,H){if(!calmo)for(let i=0;i<9;i++){const v=Math.sin(T/900+i*2.1);if(v<0)continue;const x=(rnd(i,5)*144+Math.sin(T/2300+i)*14+144)%144,y=98+rnd(i,6)*(H-104)+Math.cos(T/1700+i*3)*6;g.fillStyle=`rgba(230,255,120,${.2*v*a})`;g.fillRect(Math.round(x)-1,Math.round(y)-1,3,3);g.fillStyle=`rgba(244,255,170,${v*a})`;g.fillRect(Math.round(x),Math.round(y),1,1)}}
let scrOra='';function orologio(){const h=orario()*24+6,gg=Math.floor(h/24)+1,m=Math.floor(h%1*6)*10,t=`Giorno ${gg}, ${String(Math.floor(h%24)).padStart(2,'0')}:${String(m).padStart(2,'0')}`;if(t!=scrOra)$('ora').textContent=scrOra=t}

// ---------- scena
const TAGLIO=6,Y0=122-TAGLIO,cv=$('cv');
const righe=()=>Math.min(6,Math.max(3,(S.plots.length/4|0)+2)),alt=()=>Y0+righe()*23+4,scala=()=>$('scena').clientWidth/144;
const cache={},img=(k,f)=>(cache[k]??=f().img());
// il contadino segue i tocchi: è solo scena, semina e raccolta restano immediate
const CASA={x:92,y:86-TAGLIO},om={...CASA,sin:false,coda:[],fa:null,da:0,ozio:0,ora:0};
// se accanto alla casa c'è una decorazione, si mette subito dopo
// dove aspetta chi coltiva: mai sopra a decorazioni, carro, visitatori o oggetti di stagione. Se accanto alla casa non c'è posto, sta sulla porta
const casaOm=()=>{const P=S.dec.posti,k=P['orto-casa'],a=P['orto-alberi'],L=S.house>11;if(S.car.resta>0)return k?26:72;if(k&&a&&(L||a=='fieno'||S.house<5))return 26;if(a=='fieno'&&!L)return 82;if(SGOMBRO.orto&&(FST>=0||STG=='inverno'||STG=='autunno'))return L?87:S.house<2?103:95;return k?Math.max(CASA.x,Math.min(110,postoD(S,'orto',k)[0]+img('de'+k+0,()=>figD(k,0)).width-2)):CASA.x};
function manda(i,tipo,c){if(calmo)return;om.coda.push({i,tipo,c});if(om.coda.length>4)om.coda.shift()}
function meta(i){const k=i%4,px=5+k*34,py=Y0+(i/4|0)*23,sin=k==0||(k<3&&om.x+15>px+16);return{x:px+(sin?29:3)-15,y:py-11,sin}}
function contadino(g,T,f,t){
 if(T-om.ora>1500&&!om.fa&&!om.coda.length&&!(S.car.resta>0)){om.x=casaOm();om.y=CASA.y}const dt=Math.min(.1,(T-om.ora)/1000);om.ora=T;let posa='',c=null;
 if(om.fa){const e=T-om.da,D=om.coda.length?260:620;if(e>D){om.fa=null;om.ozio=T}else if(om.fa.tipo=='r'){posa='r';c=om.fa.c}else posa=Math.floor(e/155)%2?'z2':'z1'}
 if(!om.fa){const q=om.coda[0],casa=!q&&T-om.ozio>2500,m=q?(q.m??=meta(q.i)):casa?{...CASA,x:casaOm(),sin:false}:om,dx=m.x-om.x,dy=m.y-om.y,l=Math.hypot(dx,dy),v=(q?100+60*om.coda.length:55)*dt;
  if(l>.01){if(l<=v){om.x=m.x;om.y=m.y}else{om.x+=dx/l*v;om.y+=dy/l*v}if(Math.abs(dx)>1)om.sin=dx<0;posa=Math.floor(T/110)%2?'p1':'p2'}
  else if(m!=om)om.sin=m.sin;
  if(q&&om.x==m.x&&om.y==m.y){om.sin=m.sin;om.fa=om.coda.shift();om.da=T}}
 const b=posa?0:t%2,sal=gioia({gioia:om.salto},T);if(sal&&!posa)posa='r';const m=img(`m${f}${b}${posa}`,()=>man(f,b,posa)),x=Math.round(om.x),y=Math.round(om.y)-sal;
 g.save();if(om.sin){g.translate(x*2+30,0);g.scale(-1,1)} // specchio attorno al centro del corpo
 g.drawImage(m,x,y);if(c!=null){const k=figR('o',...c);g.drawImage(k,x+8-(k.width>>1),y+4-k.height)}
 if(posa=='z2'){g.fillStyle='#4a2a12';const e=(T-om.da)%155/155*5|0;g.fillRect(x+28-e,y+26-e,1,1);g.fillRect(x+34+e,y+25-e,1,1);g.fillRect(x+32,y+23-e,1,1)}
 g.restore()}
// marmotta e coniglietto: x = centro, y = zampe
// restano sempre nell'orto: finito il lavoro si spostano sul bordo dell'ultima zolla, la marmotta a sinistra e il coniglio a destra
const bordo=(k,i)=>({x:k=='racc'?Math.max(7,3+i%4*34):Math.min(136,39+i%4*34),y:Y0+(i/4|0)*23+20}),bestie={racc:{r:0,...bordo('racc',0)},semi:{r:0,...bordo('semi',0)}};
// mentre si tocca l'orto, chi non ha da fare aspetta sotto l'ultima fila
const scansati=k=>{const N=S.plots.length;return{x:k=='racc'?(N%4?10:46):134,y:Math.min(alt()-3,Y0+Math.ceil(N/4)*23+19)}};
const pronta=(k,i,n)=>{const p=S.plots[i];return k=='racc'?!!p&&!p.g&&n>=p.e:!p};
function mira(k,i){const b=bestie[k];if(b.i!=null&&b.i!=i&&b.fatto)b.lav=0;b.i=b.r=i;b.fatto=false}
function compiuto(k,i,c){const b=bestie[k];mira(k,i);b.fatto=true;b.c=c}
// ordine degli aiutanti, in tutte le zone: sempre il posto più vicino a dove si trovano, lasciando libero quello vicino all'ultimo tocco di chi gioca
let dito={x:0,y:0,t:0,z:''};const LARGO=3000,SONNO=120e3; // millisecondi in cui stanno alla larga dal dito; fermi da quanto prima di appisolarsi
const attivo=()=>dito.z==zona&&Date.now()-dito.t<LARGO;
function piuVicino(b,quanti,ok,dove,z){let m=-1,k=1/0;const da=b.i!=null&&b.i<quanti?dove(b.i):[b.x,b.y],via=dito.z==z&&Date.now()-dito.t<LARGO;
 for(let i=0;i<quanti;i++){if(!ok(i))continue;const [x,y]=dove(i),d=Math.hypot(x-da[0],y-da[1])+(via?Math.max(0,75-Math.hypot(x-dito.x,y-dito.y))*4:0);if(d<k-.01){k=d;m=i}}return m}
// vicino al dito diventano quasi trasparenti, così si vede la zolla che c'è sotto
function velato(b,T){if(b.px!=b.x||b.py!=b.y){b.px=b.x;b.py=b.y;b.mosso=T}const v=attivo()&&T-(b.gioia||0)>1500&&Math.hypot(b.x-dito.x,b.y-7-dito.y)<45;b.velo=(b.velo??1)+((v?.4:1)-(b.velo??1))*.2;return b.velo>.98?1:b.velo}
// dorme solo di notte e solo se non fa niente da almeno due minuti
function dorme(b,T,occupato){if(b.pau&&!occupato){b.att=T;return true}if(occupato||b.att==null)b.att=T;return di==1&&T-b.att>=SONNO}
// un turno dell'aiutante: si avvia verso la zolla poco prima, poi lavora quando scatta il suo tempo
const conta={racc:0,semi:0},gesto=(b,m)=>Math.min(m,(b.o||9)*350),corsa=b=>Math.max(1,1.4/(b.o||9)); // durata del gesto e velocità, secondo il passo dell'aiutante
// aiutanti a riposo: li ferma e li richiama chi gioca, uno alla volta, in Migliora. A gioco chiuso lavorano comunque
const SQUADRE={orto:['racc','semi'],stagno:['lontra','rana'],pollaio:['cane','maiale'],frutteto:['scoia','orso'],osservatorio:[]};
const squadra=z=>{const u={orto:S.up,stagno:S.st.up,pollaio:S.po.up,frutteto:S.fr.up}[z];return SQUADRE[z].filter(k=>u[k])};
function riposa(k,b,C){if(!S.pau[k]){b.pau=false;return false}b.pau=true;b.i=null;b.fatto=false;b.lav=0;C[k]=0;return true}
function turno(k,n,d){if(!S.up[k]||riposa(k,bestie[k],conta))return;const o=passoAiuto(S,S.up[k])/(1+effetto(S,'aiuti')),b=bestie[k],N=S.plots.length;b.o=o;conta[k]+=d;
 const cerca=t=>piuVicino(b,N,i=>pronta(k,i,t),centro,'orto');
 if(conta[k]>=o){let q=Math.min(8,Math.floor(conta[k]/o));conta[k]=q>7?0:conta[k]%o;
  while(q--){const i=b.i!=null&&!b.fatto&&b.i<N&&pronta(k,b.i,n)?b.i:cerca(n);if(i<0){b.i=null;return}const c=S.plots[i]?.c;k=='racc'?raccogli(i):semina(i);compiuto(k,i,c);b.att=Date.now()}}
 else if(o-conta[k]<1.4&&!(b.fatto&&b.lav&&Date.now()<b.lav)){const t=n+(o-conta[k])*1000;if(b.i!=null&&!b.fatto&&b.i<N&&pronta(k,b.i,t))return;const i=cerca(t);if(i>=0)mira(k,i);else if(!b.fatto)b.i=null}}
let di=0; // 1 quando è notte fonda: chi riposa si appisola
function bestiola(k,g,T){if(!S.up[k])return;const b=bestie[k],dt=Math.min(.1,(T-(b.ora||T))/1000);b.ora=T;let posa='fermo',su=0;
 const riposo=b.i==null||b.fatto&&b.lav&&T>b.lav,m=riposo?attivo()||b.pau?scansati(k):bordo(k,b.r):{x:5+b.i%4*34+16,y:Y0+(b.i/4|0)*23+13};
 if(calmo){const c=bordo(k,0);b.x=c.x;b.y=c.y}
 else{const dx=m.x-b.x,dy=m.y-b.y,l=Math.hypot(dx,dy),v=(riposo?30:Math.max(75,l*2.5)*corsa(b))*dt;
  if(l>.01){if(l<=v){b.x=m.x;b.y=m.y}else{b.x+=dx/l*v;b.y+=dy/l*v}if(Math.abs(dx)>1)b.sin=dx<0;const q=T%320/320;posa=q<.5?'a':'b';if(k=='semi')su=Math.round(Math.sin(q*Math.PI)*4)}
  else if(b.fatto&&!riposo){if(!b.lav)b.lav=T+gesto(b,600);if(T<b.lav)posa='lavoro'}
   else if(k=='semi'&&T%2600<130)su=1}
 const allegro=gioia(b,T),zz=dorme(b,T,!riposo||posa!='fermo'||allegro);if(posa=='fermo'){if(allegro)posa=k=='racc'?'lavoro':'fermo';else if(T%3400<150||zz){posa='chiude'}}su+=allegro;
 if(posa=='chiude'&&zz&&!calmo&&T-(b.zeta||0)>1100){b.zeta=T;lancia1({x:b.x+6,y:b.y-14,vx:5,vy:-9,d:1.4,onda:1.5,o:segno('zeta')})}
 const o=img(k+posa,()=>animale(k,posa)),x=Math.round(b.x),y=Math.round(b.y)-su,w=o.width>>1;
 g.save();g.globalAlpha=velato(b,T);if(su){g.fillStyle='#0004';g.fillRect(x-4,y+su-1,8,1)}
 if(b.sin){g.translate(x*2,0);g.scale(-1,1)}g.drawImage(o,x-w,y-o.height);
 if(posa=='lavoro'){if(k=='racc'&&b.c!=null){const c=img(`c${b.c}2`,()=>crop(b.c,2));g.drawImage(c,x-(c.width>>1),y-o.height+3-c.height)}
  else if(k=='semi'){g.fillStyle='#ffe08a';const e=(b.lav-T)/600;for(let j=0;j<3;j++)g.fillRect(x+6+j*2,y-1-Math.round(Math.abs(Math.sin((e+j*.2)*5))*4),1,1)}}
 g.restore()}
// ---------- particelle: piccoli oggetti che volano, uguali in tutte e due le zone
const fx=[],SEGNI={punto:['w','w','w','.','w'],cuore:['.r.r.','rrrrr','rrrrr','.rrr.','..r..'],nota:['..yy.','..y.y','..y..','yyy..','yyy..'],zeta:['www','..w','.w.','www'],foglia:['.vV','vvV','Vv.'],mela:['.v.','rrr','rrr'],stella:['..y..','.yyy.','yywyy','.yyy.','..y..']};
const segno=n=>img('sg'+n,()=>{const r=SEGNI[n],o=new Px(r[0].length+2,r.length+2).map(r,PI,1,1);return n=='zeta'||n=='foglia'?o:o.outline()});
// x,y partenza; vx,vy velocità; g gravità; d durata in secondi; c colore oppure o disegno
const lancia1=p=>{if(calmo&&!p.sempre)return;if(fx.length>170)fx.shift();fx.push({vx:0,vy:0,g:0,d:.7,s:1,t:Date.now(),...p})};
const caso=(a,b)=>a+Math.random()*(b-a);
const schizzo=(x,y,col,n=8,f=1)=>{for(let i=0;i<n;i++)lancia1({x,y,vx:caso(-34,34)*f,vy:caso(-62,-22)*f,g:150,d:caso(.4,.75),c:col[i%col.length],s:i%3?1:2})};
function particelle(g,T){if(scatto>1)return;for(let j=fx.length-1;j>=0;j--){const p=fx[j],q=(T-p.t)/1000;if(q>p.d){fx.splice(j,1);continue}if(q<0)continue;
  if(p.mir){const [w,h]=p.mir,X=Math.round(p.x-w/2),Y=Math.round(p.y-h);g.globalAlpha=Math.min(.85,(p.d-q)*3);g.fillStyle=p.c;for(const [a,s] of [[X,1],[X+w,-1]])for(const [d,u] of [[Y,1],[Y+h,-1]]){g.fillRect(Math.min(a,a+s*4),Math.min(d,d+u),4,1);g.fillRect(Math.min(a,a+s),Math.min(d,d+u*4),1,4)}continue}
  const x=p.x+p.vx*q+(p.onda?Math.sin(q*6+p.t)*p.onda:0),y=p.y+p.vy*q+p.g*q*q/2;g.globalAlpha=Math.min(1,(p.d-q)/p.d*2.5);
  if(p.anello){const r=2+q/p.d*p.anello;g.fillStyle=p.c;for(let a=0;a<28;a++)g.fillRect(Math.round(x+Math.cos(a/14*Math.PI)*r),Math.round(y+Math.sin(a/14*Math.PI)*r*.45),1,1)}
  else if(p.o){g.save();g.translate(Math.round(x),Math.round(y));if(p.giro)g.rotate(q*p.giro);const z=p.z||1;g.drawImage(p.o,-p.o.width*z/2,-p.o.height*z/2,p.o.width*z,p.o.height*z);g.restore()}
  else{g.fillStyle=p.c;g.fillRect(Math.round(x),Math.round(y),p.s,p.s)}g.globalAlpha=1}}

// ---------- versi degli animali: ognuno ha il suo, con l'altezza che cambia un poco ogni volta
function fischio(da,a,quando,dura,tipo='sine',vol=.09){const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+quando;o.type=tipo;o.frequency.setValueAtTime(da,t);o.frequency.exponentialRampToValueAtTime(a,t+dura);v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(vol*VOLUME*.8,t+Math.min(.015,dura/3));v.gain.exponentialRampToValueAtTime(.0001,t+dura);o.connect(v).connect(ac.destination);o.start(t);o.stop(t+dura+.02)}
// un "cre": attacco secco, "r" che vibra e poi la "e" aperta (due filtri danno il timbro della vocale)
function cre(k,quando){const t=ac.currentTime+quando,o=ac.createOscillator(),v=ac.createGain(),D=.19;o.type='sawtooth';o.frequency.setValueAtTime(190*k,t);o.frequency.linearRampToValueAtTime(265*k,t+D);
 v.gain.setValueAtTime(.0001,t);for(let i=0;i<5;i++){const a=t+i*.021;v.gain.linearRampToValueAtTime(1,a+.005);v.gain.linearRampToValueAtTime(.12,a+.019)}v.gain.linearRampToValueAtTime(.95,t+.118);v.gain.exponentialRampToValueAtTime(.0001,t+D);
 for(const [f,q,p] of [[560,4,.5],[1950,5,1]]){const b=ac.createBiquadFilter(),m=ac.createGain();b.type='bandpass';b.frequency.value=f*k;b.Q.value=q;m.gain.value=p*LIVELLO_CRE*VOLUME;o.connect(b).connect(m).connect(v)}
 v.connect(ac.destination);o.start(t);o.stop(t+D+.02)}
const LIVELLO_CRE=.3;
// un "oink": suono nasale che vibra, con la voce che sale e poi scende in fretta
function grugno(k,quando){const t=ac.currentTime+quando,o=ac.createOscillator(),v=ac.createGain(),D=.18;o.type='sawtooth';o.frequency.setValueAtTime(125*k,t);o.frequency.linearRampToValueAtTime(235*k,t+.08);o.frequency.exponentialRampToValueAtTime(110*k,t+D);
 v.gain.setValueAtTime(.0001,t);for(let i=0;i<4;i++){const a=t+i*.03;v.gain.linearRampToValueAtTime(1,a+.012);v.gain.linearRampToValueAtTime(.45,a+.028)}v.gain.exponentialRampToValueAtTime(.0001,t+D);
 for(const [da,a,q,p] of [[430,900,3,1],[900,2000,5,.7]]){const b=ac.createBiquadFilter(),m=ac.createGain();b.type='bandpass';b.frequency.setValueAtTime(da*k,t);b.frequency.linearRampToValueAtTime(a*k,t+.12);b.Q.value=q;m.gain.value=p*LIVELLO_OINK*VOLUME;o.connect(b).connect(m).connect(v)}
 v.connect(ac.destination);o.start(t);o.stop(t+D+.02)}
const LIVELLO_OINK=.15;
const VERSI={
 riccio:k=>{for(let i=0;i<3;i++)fischio((620+i*60)*k,(860+i*60)*k,i*.1,.05,'triangle',.09)}, // annusa
 tarta:k=>{fischio(190*k,300*k,0,.1,'sine',.13);fischio(240*k,360*k,.16,.12,'sine',.11)}, // bolle
 gatto:k=>{fischio(520*k,900*k,0,.13,'triangle',.08);fischio(900*k,470*k,.12,.26,'triangle',.08)}, // miao
 cane:k=>{for(const s of [0,.24]){fischio(330*k,520*k,s,.05,'square',.05);fischio(520*k,210*k,s+.045,.12,'square',.06)}}, // bau bau
 maiale:k=>{grugno(k,0);grugno(k*1.06,.25)}, // oink oink
 racc:k=>{fischio(1900*k,2900*k,0,.11);fischio(2900*k,2150*k,.1,.17);fischio(1900*k,3000*k,.33,.1);fischio(3000*k,2100*k,.42,.2)}, // fischio della marmotta
 semi:k=>{fischio(780*k,1250*k,0,.07,'triangle',.13);fischio(900*k,1450*k,.11,.07,'triangle',.13);fischio(130,55,.26,.09,'sine',.14);fischio(130,55,.38,.09,'sine',.14)}, // squittio e due colpetti di zampa
 lontra:k=>{for(let i=0;i<5;i++)fischio((1150+i*110)*k,(1750+i*130)*k,i*.075,.06,'triangle',.11)}, // cinguettio che sale
 rana:k=>{for(const s of [0,.27])cre(k,s)}, // cre cre
 contadino:k=>{[262,330,392].forEach((f,i)=>fischio(f*k,f*1.02*k,i*.1,.13,'triangle',.12))}};
function verso(k){if(S.mute)return;try{ac??=new(window.AudioContext||webkitAudioContext)();if(ac.state=='suspended')ac.resume();VERSI[k](caso(.94,1.07))}catch{}}

// ---------- tocchi sulla scena: foglie, petali, erba e neve seguono la stagione
const fiocco=()=>img('fiocco',()=>{const o=new Px(3,3);o.a.fill('#a9cdec');return o.rect(1,0,1,3,'#ffffff').rect(0,1,3,1,'#ffffff')});
const segnoS=n=>img('ss'+n+STG,()=>{const r=SEGNI[n],C=CHIOMA[STG],o=new Px(r[0].length+2,r.length+2).map(r,{...PI,v:C['#5fb044']||PI.v,V:C['#3f8f3a']||PI.V,r:n=='mela'&&C['#e8392c']||PI.r},1,1);return n=='foglia'?o:o.outline()});
// neve che si stacca e scende piano da un riquadro
const nevica=(x,y,w,h,n)=>{for(let i=0;i<n;i++)lancia1({x:x+caso(0,w),y:y+caso(0,h),vx:caso(-4,4),vy:caso(12,22),d:caso(1.2,2),onda:3,...(i%3==2?{c:'#ffffff',s:1}:{o:fiocco()})})};
const petali=(x,y,w,h,n)=>{for(let i=0;i<n;i++)lancia1({x:x+caso(0,w),y:y+caso(0,h),vx:caso(-6,6),vy:caso(9,17),d:caso(1.3,2),onda:4,c:i%3?'#ff9fc4':'#ffe0ec',s:2})};
// il colore del terreno sotto il dito: sull'erba quella di stagione, su sentieri e cortile la loro polvere
function toccoTerra(x,y){const f=fase(),n=zona=='stagno'?S.st.canne.length:zona=='pollaio'?S.po.nidi.length:S.fr.alberi.length,c=zona=='orto'?img(`bg${f}`,()=>sfondo(f,122+6*23+4)):zona=='stagno'?img('bgst'+f+n,()=>sfondoStagno(f,n)):zona=='pollaio'?img('bgpo'+f+n,()=>sfondoPollaio(f,n)):zona=='osservatorio'?img('bgos'+f+S.oss.n,()=>sfondoO(f,S.oss.n)):img('bgfr'+f+n,()=>sfondoFrutteto(f,n));
 const p=c.getContext('2d').getImageData(Math.max(0,Math.min(c.width-1,x|0)),Math.max(0,Math.min(c.height-1,(zona=='orto'?y+TAGLIO:y)|0)),1,1).data,h='#'+[p[0],p[1],p[2]].map(v=>v.toString(16).padStart(2,'0')).join('');
 if(STG=='inverno'){for(let i=0;i<6;i++)lancia1({x:x+caso(-3,3),y,vx:caso(-16,16),vy:caso(-32,-16),g:62,d:caso(.7,1),...(i%2?{c:i%4==1?'#8fb8dc':'#ffffff',s:1}:{o:fiocco()})});return}
 const prato=PRATI[f].map(tinta),terra=!prato.includes(h)&&p[0]>p[2]+30&&p[0]>=p[1],verde=[...['#7f8a4c','#4fa03c','#3f9a34'].slice(f,f+1).map(k=>STG=='estate'?k:tinta(['#7f8a4c','#63a443','#4fa83c'][f])),prato[1]];
 const C=terra?[h,mix(h,'#5a341c',.35),mix(h,'#ffffff',.35)]:STG=='primavera'?[verde[0],'#ff9fc4',verde[1],'#ffffff',verde[0]]:STG=='autunno'?['#d8602a',verde[0],'#a8401c','#f0a030',verde[1]]:[verde[0]];
 for(let i=0;i<5;i++)lancia1({x,y,vx:caso(-18,18),vy:caso(-34,-14),g:90,d:.6,c:C[i%C.length],s:1})}
// pupazzo di neve d'inverno, zucche d'autunno
function toccaPosto(x,y){if(FST>=0){const p=pianoF();if(!p||zona=='osservatorio'||x<p[0]||x>p[0]+24||y<p[1]||y>p[1]+28)return false;suono(440,554);festa();return true}if(STG!='inverno'&&STG!='autunno')return false;const n=zona=='stagno'?S.st.canne.length:zona=='pollaio'?S.po.nidi.length:0,q=postoS(zona,n);if(!q)return false;const X=q[0],Y=86+q[1]-(zona=='orto'?TAGLIO:14);
 if(STG=='inverno'){if(x<X||x>X+20||y<Y||y>Y+27)return false;suono(880,1175);nevica(X+1,Y+1,18,12,9);return true}
 if(x<X+3||x>X+34||y<Y+12||y>Y+30)return false;suono(200,160);schizzo(x,y,['#ff9a3c','#d8602a','#6fae3a'],6,.6);return true}
const FRASI=['Buona giornata!','Che bella terra!','Un passo alla volta!','Si lavora!','Oggi si raccoglie!'],FRASI_ST=['Silenzio, abboccano!','Che pace!','Oggi si pesca!','Bella l\'acqua!'];
let albero=0,astro=null,nubi=[],ultimaFrase=-1,scossaZ={},pioggia=null;
const fumetto=(x,y,t)=>fluttua(Math.max(16,Math.min(84,x/1.44)),Math.max(20,y*scala()-22),t,'piccolo');
function coccola(k,b){const T=Date.now();if(T-(b.gioia||0)<250)return;b.gioia=T;verso(k);S.alb.cocc++;b.segno=!b.segno;lancia1({x:b.x,y:b.y-(k=='semi'?25:21),vy:-7,d:.9,sempre:true,o:segno(b.segno?'cuore':'punto')})}
// quanto salta un animale appena coccolato
const gioia=(b,T)=>{const q=(T-(b.gioia||0))/750;return q<1&&!calmo?Math.round(Math.abs(Math.sin(q*Math.PI*2.5))*8*(1-q)):0};
function toccaScena(x,y,ferma,su){if(zona=='osservatorio'){toccaOs(x,y);return}const T=Date.now(),st=zona!='orto',po=zona=='pollaio',fr=zona=='frutteto',tra=(X,Y,w,h)=>Math.abs(x-X)<=w&&Math.abs(y-Y)<=h;
 // in movimento gli animali non si possono toccare: il tocco va a quello che c'è sotto. Da fermi reagiscono,
 // ma se la zolla è da seminare o raccogliere (o la canna da usare) quella viene prima, e chi lavora in fretta non li disturba
 const m=su?(fr?bal:po?bn:st?bc:bz).findIndex(q=>q[0]==su):-1,posto=(fr?S.fr.alberi:po?S.po.nidi:st?S.st.canne:S.plots)[m],utile=!!su&&!(posto&&T<posto.e),lavora=dito.z==zona&&T-dito.t<1200;
 for(const k of fr?['orso','scoia','regina']:po?['maiale','cane','gatto']:st?['rana','lontra','tarta']:['semi','racc','riccio']){const sp=k in SPECIALI,b=(sp?bestieG:fr?bestieFr:po?bestiePo:st?bestieSt:bestie)[k];if((sp?S.perm:fr?S.fr.up:po?S.po.up:st?S.st.up:S.up)[k]&&b&&tra(b.x,b.y-7,su?10:13,su?12:14)){if(T-(b.mosso||0)<150||lavora)continue;if(su&&!utile)ferma();coccola(k,b);if(!su)return;break}}
 if(su){if(utile&&m>=0){const [X,Y]=fr?ALBERI[m]:po?NIDI[m]:st?POSTI[m]:centro(m);dito={x:X,y:Y,t:T,z:zona}}return}
 const o=fr?{x:fruttaiolo.x+11,y:175+PRATO}:po?{x:fattore.x+11,y:175+PRATO}:st?{x:pescatore.x+11,y:175+PRATO}:{x:om.x+15,y:om.y+15};
 if(tra(o.x,o.y,10,17)){(fr?fruttaiolo:po?fattore:st?pescatore:om).salto=T;verso('contadino');const F=st&&!po&&!fr?FRASI_ST:FRASI;ultimaFrase=(ultimaFrase+1+Math.floor(Math.random()*(F.length-1)))%F.length;fumetto(o.x,o.y-20,F[ultimaFrase]);return}
 const [ax,ay]=st?[41+51,46]:[92,49];
 if(tra(ax+30,ay+18,28,17)){albero=T;suono(200,160);const f=fase();if(STG=='inverno'){nevica(ax+(f?6:24),ay+6,f?44:20,20,14);return}for(let i=0;i<9;i++)lancia1({x:ax+caso(6,50),y:ay+caso(8,26),vx:caso(-5,5),vy:caso(10,20),d:caso(1.2,2),onda:4,...(f?{o:segnoS('foglia')}:{c:'#7d6350',s:2})});if(f==2&&STG=='primavera')petali(ax+6,ay+6,44,18,6);else if(f==2)for(let i=0;i<2;i++)lancia1({x:ax+caso(8,48),y:ay+20,g:130,d:.75,o:segnoS('mela')});return}
 if(toccaPosto(x,y))return;
 for(const [i,X,Y] of nubi)if(tra(X+14,Y+8,15,8)){pioggia={i,t:T};suono(500,420,360);return}
 if(astro&&tra(astro.x,astro.y,11,11)){if(astro.luna){suono(1047,1319,1568);for(let i=0;i<3;i++)lancia1({x:caso(20,120),y:caso(4,18),vx:-55,vy:26,d:.8,t:T+i*160,o:segno('stella')})}else{suono(523,784);for(let i=0;i<14;i++){const a=i/7*Math.PI;lancia1({x:astro.x+Math.cos(a)*10,y:astro.y+Math.sin(a)*10,vx:Math.cos(a)*32,vy:Math.sin(a)*32,d:.6,c:'#fff3b8',s:2})}}return}
 if(st&&!po&&!fr&&(acquaIn(x,y)||STG=='inverno'&&acquaIn(x+2,y+1)&&acquaIn(x-2,y+1))){suono(392,294);for(let i=0;i<3;i++)lancia1({x,y,t:T+i*130,d:.8,anello:11,c:'#d9f3fd'});schizzo(x,y,['#e6f7ff','#a9dcf2'],6,.7);return}
 if(st&&!po&&!fr&&fangoIn(x,y)){suono(330,247);for(let i=0;i<2;i++)lancia1({x,y,t:T+i*130,d:.8,anello:9,c:'#c3cf9a'});schizzo(x,y,['#93a26c','#b4c08c'],5,.6);return}
 if(y>90)toccoTerra(x,y)}
// la pozza di prima dei lavori: acqua fangosa
const fangoIn=(x,y)=>{if(S.st.canne.length>1||y<92)return false;const p=img('bgst'+fase()+1,()=>sfondoStagno(fase(),1)).getContext('2d').getImageData(Math.max(0,Math.min(143,x|0)),Math.min(ALTO_ST-1,y|0),1,1).data;return ['7f8f5c','72824f','93a26c','5d6b3f'].includes([p[0],p[1],p[2]].map(v=>v.toString(16).padStart(2,'0')).join(''))};
const acquaIn=(x,y)=>{const n=S.st.canne.length,c=img('bgst'+fase()+n,()=>sfondoStagno(fase(),n)),p=c.getContext('2d').getImageData(Math.max(0,Math.min(143,x|0)),Math.max(0,Math.min(ALTO_ST-1,y|0)),1,1).data;return y>92&&y<174&&p[2]>p[0]+40&&p[2]>=p[1]};
$('scena').addEventListener('click',e=>{if(!e.detail||e.target.closest('#vie,#evento,#bcolosso,#bmerc,#bvis,#besci,#menu,#bmet'))return;const r=cv.getBoundingClientRect(),su=e.target.closest('#zolle button,#canne button,#nidi button,#alberi button');if(e.target.id=='bcasa2')return;toccaScena((e.clientX-r.left)/r.width*144,(e.clientY-r.top)/r.width*144,()=>{e.stopPropagation();e.preventDefault()},su)},true);

// ---------- vita di sfondo: farfalle di giorno, libellula sullo stagno, pesci che guizzano, alberi scossi
const farfalle=[0,1,2].map(i=>({i,x:0,y:0,vista:false})),COLF=[['#ff9f40','#ffe0a0'],['#ffffff','#bfe0ff'],['#f07ab8','#ffd0e8']];
function sfarfalla(g,T,L){const st=zona=='stagno',H=zona!='orto'?ALTO_ST:alt(),f=fase();for(const b of farfalle){b.vista=!calmo&&f>0&&L.notte<.3&&L.cop<.3&&STG!='inverno'&&(st?b.i==1:zona=='pollaio'||zona=='frutteto'?false:b.i<2||f>1);if(!b.vista)continue;
  const s=T/1000+b.i*37;b.x=72+Math.sin(s*.31)*58+Math.sin(s*1.3)*7;b.y=H*.62+Math.sin(s*.43+1)*H*.2+Math.sin(s*2.1)*4;
  const x=Math.round(b.x),y=Math.round(b.y),ap=Math.floor(T/130+b.i)%2,[c1,c2]=COLF[b.i];
  if(st&&b.i==1){g.fillStyle='#2f9e8f';g.fillRect(x-4,y,8,1);g.fillStyle='#1d5f6a';g.fillRect(x+4,y-1,2,2);g.fillStyle='#e6f7ffcc';g.fillRect(x,y-(ap?3:1),2,ap?3:1);g.fillRect(x+2,y+(ap?1:0),2,ap?2:1);continue}
  g.fillStyle=INK;g.fillRect(x,y-1,1,4);g.fillStyle=c1;if(ap){g.fillRect(x-3,y-2,3,2);g.fillRect(x+1,y-2,3,2);g.fillStyle=c2;g.fillRect(x-2,y,2,2);g.fillRect(x+1,y,2,2)}else{g.fillRect(x-1,y-2,1,3);g.fillRect(x+1,y-2,1,3)}}}
function scuoti(g,T,f){const q=(T-albero)/450;if(q>1||calmo)return;const dx=Math.round(Math.sin(q*22)*2*(1-q)),y=zona!='orto'?-14:-TAGLIO;if(f){g.drawImage(img('al'+(f==2),()=>tree(f==2)),92+dx,55+y);g.drawImage(img('al'+(f==2),()=>tree(f==2)),118-dx,60+y)}else g.drawImage(img('alm',()=>dead()),114+dx,66+y)}
let guizzo=null,proxGuizzo=0;
function guizza(g,T){if(calmo||S.st.canne.length<2)return;if(!guizzo){if(T<proxGuizzo)return;for(let i=0;i<12&&!guizzo;i++){const x=caso(16,128),y=caso(100,164);if(acquaIn(x-9,y)&&acquaIn(x+9,y)&&!POSTI.some(([a,b],j)=>j<S.st.canne.length&&Math.abs(a-x)<21&&Math.abs(b-y)<15))guizzo={x,y,t:T,c:Math.random()*S.st.unl|0,v:Math.random()<.5?-1:1}}if(!guizzo){proxGuizzo=T+1500;return}lancia1({x:guizzo.x,y:guizzo.y,d:.7,anello:8,c:'#d9f3fd'})}
 const q=(T-guizzo.t)/700;if(q>1){lancia1({x:guizzo.x+guizzo.v*12,y:guizzo.y,d:.7,anello:9,c:'#d9f3fd'});schizzo(guizzo.x+guizzo.v*12,guizzo.y,['#e6f7ff'],4,.6);guizzo=null;proxGuizzo=T+caso(5e3,11e3);return}
 const o=img('pe'+guizzo.c,()=>pesce(guizzo.c));g.save();g.translate(Math.round(guizzo.x+guizzo.v*q*12),Math.round(guizzo.y-Math.sin(q*Math.PI)*15));g.scale(guizzo.v,1);g.rotate((q-.5)*1.8);g.drawImage(o,-(o.width>>1),-(o.height>>1));g.restore()}
// una pianta che ondeggia al vento, si piega se toccata e cresce con un piccolo scatto
function pianta(g,c,x,y,i,T,nata){if(calmo){g.drawImage(c,x-(c.width>>1),y-c.height);return}
 const tocco=(T-(scossaZ[i]||0))/500,sv=(T-nata)/260,s=sv>=0&&sv<1?.55+.45*(1+2.7*(sv-1)**3+1.7*(sv-1)**2):1,piega=Math.sin(T/(ventoso()?330:750)+x*.09)*(ventoso()?.13:.07)+(tocco<1?Math.sin(tocco*17)*.4*(1-tocco):0);
 g.save();g.translate(x,y);g.transform(1,0,-piega,1,0,0);g.scale(Math.max(.8,Math.min(1.25,2-s)),s);g.drawImage(c,-(c.width>>1),-c.height);g.restore()}
// monete che volano verso il borsellino quando vendi
function monete(){if(calmo)return;const a=$('bvendi').getBoundingClientRect(),b=$('soldi').getBoundingClientRect();for(let i=0;i<9;i++){const m=el('canvas','volante');m.width=m.height=9;m.getContext('2d').drawImage(COIN.img(),0,0);m.setAttribute('aria-hidden','true');document.body.append(m);const x=a.left+a.width*(.2+Math.random()*.6),y=a.top;
  m.animate([{transform:`translate(${x}px,${y}px) scale(.6)`,opacity:0},{transform:`translate(${x+caso(-40,40)}px,${y-caso(50,110)}px) scale(1.2)`,opacity:1,offset:.35},{transform:`translate(${b.left+8}px,${b.top+8}px) scale(.8)`,opacity:1}],{duration:560+i*35,easing:'ease-in-out'}).onfinish=()=>m.remove()}
 setTimeout(()=>{$('soldi').classList.remove('incassa');void $('soldi').offsetWidth;$('soldi').classList.add('incassa')},520)}

// ogni tanto passa uno stormo: mai due volte di fila la stessa specie, da destra o da sinistra
let volo=null,ultimaSpecie=-1,prossimo=Date.now()+4000;
const chiama=(T,i)=>{i??=ultimaSpecie<0?Math.random()*3|0:(ultimaSpecie+1+(Math.random()*2|0))%3;ultimaSpecie=i;const n=UCCELLI[i].gruppo;volo={i,t:T,sin:Math.random()<.5,y:i==2?11+Math.random()*4:3+Math.random()*14,n:1+(Math.random()*n.length|0)}};
// dal tramonto all'alba passano solo rondini piccole, in stormi da 3, 5 o 7
// ---------- decorazioni in scena
let decF='';
function decora(g,z,T,solo){const D=S.dec;for(const [p,,L] of POSTI_D[z]){const k=D.posti[z+'-'+p];if(!L[k]||(p=='collina')!=(solo=='collina')||p=='alberi'&&z=='orto'&&S.car.resta>0)continue;const n=GIRANO[k]||1,f=n<2||calmo?0:Math.floor(T/(k=='fontana'?260:ventoso()?70:170))%n,[x,y,s]=postoD(S,z,k),o=img('de'+(s||k)+f,()=>figD(s||k,f));g.drawImage(o,x,y-o.height)}}
function accese(g,L){festaL(g,Date.now(),L);if(zona=='stagno')lanternaV(g,Date.now(),L);const a=Math.max(0,(L.notte-.3)/.7);if(a)for(const [p,,D] of POSTI_D[zona]){const k=S.dec.posti[zona+'-'+p];if(k!='lampione'&&k!='faro'||!D[k])continue;const q=postoD(S,zona,k),X=q[0]+(k=='faro'?10:6),Y=q[1]-(k=='faro'?36:29);for(const [r,q] of [[14,.1],[9,.16],[5,.3]]){g.fillStyle=`rgba(255,215,110,${q*a})`;g.fillRect(X-r,Y-r,r*2+1,r*2+1)}}}
// ---------- meteo in scena: ogni cambio dura quattro secondi, prima se ne va il tempo vecchio e poi arriva il nuovo
const mv={m:'sole',p:'sole',t:-1e4};
const cambiaTempo=m=>{if(m==mv.m)return;mv.p=mv.m;mv.m=m;mv.t=Date.now()};
function meteoV(){const q=calmo?2:(Date.now()-mv.t)/2000;return q<1?[mv.p,1-Math.max(0,q)]:[mv.m,Math.min(1,q-1)]}
const ventoso=()=>mv.m=='vento'||mv.m=='temporale';
let foto=null;const dissolvi=()=>{if(calmo)return;const c=el('canvas');c.width=cv.width;c.height=cv.height;c.getContext('2d').drawImage(cv,0,0);foto={c,t:Date.now(),z:zona}}; // il cambio di stagione sfuma
function arcoB(g){const [m,v]=meteoV();if(m!='arcobaleno'||!v)return;g.globalAlpha=.75*v;g.drawImage(img('arcob',()=>{const o=new Px(144,80);['#f0504a','#ff9a3c','#ffe04a','#62c95a','#4a9cf0','#9a62e0'].forEach((c,i)=>{const r=70-i*3;for(let a=0;a<=400;a++){const t=Math.PI*a/400;o.rect(Math.round(71-Math.cos(t)*r),Math.round(76-Math.sin(t)*r),3,3,c)}});return o}),0,0);g.globalAlpha=1}
let tuonoK=0;
function meteoScena(g,T,L,H){const [m,v]=meteoV(),R=(i,j)=>rnd(i,j+7),t=calmo?4e5:T,giu=1-L.notte*.6;
 if(v>0&&m!='sole'){g.globalAlpha=v;
  if(m=='pioggia'||m=='temporale'){g.fillStyle=m=='pioggia'?`rgba(40,70,120,${.15*giu})`:`rgba(20,24,70,${.32*giu})`;g.fillRect(0,0,144,H);g.fillStyle='rgba(205,232,250,.7)';for(let i=0;i<70;i++){const q=(t/520+R(i,1))%1,y=Math.round(q*(H+20)-10),x=Math.round(R(i,2)*170-q*22);g.fillRect(x+1,y,1,3);g.fillRect(x,y+3,1,2)}
   for(let i=0;i<12;i++){const k=Math.floor(t/260+R(i,3)),x=R(i+k*13,5)*140|0,y=100+R(i+k*7,6)*(H-104)|0;g.fillRect(x-1,y,1,1);g.fillRect(x+2,y,1,1);g.fillRect(x,y+1,2,1)}}
  if(m=='temporale'&&!calmo&&v==1){const k=Math.floor(T/11e3),q=T%11e3;if(q<260){g.fillStyle='rgba(255,251,208,.1)';g.fillRect(0,0,144,H);g.fillStyle='#fffbd0';let x=30+R(k,8)*90,y=0;for(const [d,h] of [[-3,8],[4,3],[-5,9],[5,3],[-4,12]]){for(let j=0;j<h;j++)g.fillRect(Math.round(x+d*j/h),y+j,2,1);x+=d;y+=h}if(tuonoK!=k){tuonoK=k;tuono()}}}
  if(m=='neve'){g.fillStyle='#ffffff';for(let i=0;i<64;i++){const q=(t/7000+R(i,1))%1,d=i%5?1:2;g.fillRect(Math.round(R(i,2)*144+Math.sin(q*9+i)*3),Math.round(q*H),d,d)}}
  if(m=='nebbia'){g.fillStyle='rgba(236,242,244,.17)';for(let i=0;i<8;i++){const y=44+i*20+R(i,1)*8|0,z=Math.sin(t/5000+i)*12;for(let j=0;j<4;j++)g.fillRect(Math.round(R(j,i+3)*180-40+z),y+j*3,70+R(i,j)*60|0,8)}g.fillStyle='rgba(226,234,236,.2)';g.fillRect(0,0,144,H)}
  if(m=='vento'){for(let i=0;i<20;i++){const y=20+R(i,2)*(H-30)|0,x=Math.round((R(i,1)*190+t*(i<6?.09:.045))%190-25);if(i<6){g.fillStyle='rgba(255,255,255,.55)';g.fillRect(x,y,20+R(i,3)*16|0,1);g.fillRect(x+6,y-2,12,1)}else{const Y=y+Math.round(Math.sin(t/300+i)*3);g.fillStyle=(STG=='autunno'?['#e8702a','#c4401c','#ffc44a']:STG=='inverno'?['#ffffff','#e2edf7','#ffffff']:['#a4e574','#7cc653','#ffffff'])[i%3];g.fillRect(x,Y,3,1);g.fillRect(x+1,Y-1,2,1)}}}
  g.globalAlpha=1}
 if(foto){const q=(T-foto.t)/1600;if(q>=1||foto.z!=zona||foto.c.width!=cv.width||foto.c.height!=cv.height)foto=null;else{g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1-q;g.drawImage(foto.c,0,0);g.restore()}}
 fruscio(m,v)}
// suoni del tempo: un fruscio leggerissimo, sotto la musica, e un tuono lontano
const FRUSCIO={pioggia:[1500,.0075],temporale:[1100,.009],vento:[420,.008]};let fru=null;
const rumore=()=>{const b=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b};
function fruscio(m,v){const q=!S.mute&&FRUSCIO[m];if(!fru){if(!q||!ac||ac.state!='running')return;try{const s=ac.createBufferSource(),f=ac.createBiquadFilter(),u=ac.createGain();s.buffer=rumore();s.loop=true;f.type='lowpass';u.gain.value=0;s.connect(f).connect(u).connect(ac.destination);s.start();fru={f,u,b:s.buffer,l:-1}}catch{return}}
 const l=q?Math.round(q[1]*v*1e4)/1e4:0;if(l!=fru.l){fru.l=l;if(q)fru.f.frequency.value=q[0];fru.u.gain.setTargetAtTime(l,ac.currentTime,.5)}}
function tuono(){if(S.mute||!fru||ac.state!='running')return;try{const s=ac.createBufferSource(),f=ac.createBiquadFilter(),u=ac.createGain(),t=ac.currentTime+.5;s.buffer=fru.b;f.type='lowpass';f.frequency.value=130;u.gain.setValueAtTime(0,t);u.gain.linearRampToValueAtTime(.045,t+.12);u.gain.exponentialRampToValueAtTime(.0005,t+2);s.connect(f).connect(u).connect(ac.destination);s.start(t);s.stop(t+2.1)}catch{}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&fru){fru.l=-1;fru.u.gain.setTargetAtTime(0,ac.currentTime,.05)}});
let ultimoStormo=0;
function chiamaSera(T){const r=[3,5,7].filter(n=>n!=ultimoStormo);ultimoStormo=r[Math.random()*r.length|0];volo={sera:true,t:T,sin:Math.random()<.5,y:15+Math.random()*7,n:ultimoStormo}}
function stormo(g,T,L){const d=(T-volo.t)/1000*27;if(d>144+75||d<0){volo=null;prossimo=T+6000+Math.random()*8000;return}
 for(let j=0;j<volo.n;j++){const r=Math.ceil(j/2),q=d-12-r*13-rnd(j,9)*4,f=[0,1,2,1][Math.floor((T+j*53)/85)%4],n=L.notte>.6,m=img(`rs${f}${n}${volo.sin}`,()=>rondinella(f,n,volo.sin));
  const X=Math.round(volo.sin?132-q:q),Y=Math.round(volo.y+(j%2?-1:1)*r*5-4+Math.sin(T/650+j*.8)*1.6);g.drawImage(m,X,Y)}}
function uccelli(g,T,L){const sera=L.p>.52&&L.p<.95;
 if(!volo){if(T<prossimo||L.cop>.3)return;sera?chiamaSera(T):chiama(T)}
 if(volo.sera)return stormo(g,T,L);passano(g,T)}
function passano(g,T){
 const u=UCCELLI[volo.i],d=(T-volo.t)/1000*u.vel;
 if(d>144+90||d<0){volo=null;prossimo=T+7000+Math.random()*13000;return}
 u.gruppo.slice(0,volo.n).forEach(([gx,gy],j)=>{const q=d+gx-u.w,f=[0,1,2,1][Math.floor((T+j*70)/u.passo)%4],m=img(`uc${volo.i}${f}${volo.sin}`,()=>uccello(volo.i,f,volo.sin));
  const X=Math.round(volo.sin?144-q-m.width:q),Y=Math.round(volo.y+gy+Math.sin(T/u.freq+j)*u.onda);g.drawImage(m,X,Y)})}
function disegna(){if(zona=='stagno')return disegnaStagno();if(zona=='pollaio')return disegnaPollaio();if(zona=='frutteto')return disegnaFrutteto();if(zona=='osservatorio')return disegnaOs();const T=Date.now(),t=calmo?0:Math.floor(T/600),H=alt(),f=fase(),k=scatto?7:Math.max(2,Math.ceil(scala()*(devicePixelRatio||1)));
 if(cv.width!=144*k||cv.height!=H*k){cv.width=144*k;cv.height=H*k}
 const g=cv.getContext('2d');g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,144,H);const L=luce(f);g.imageSmoothingEnabled=false;
 g.drawImage(img(`bg${f}`,()=>sfondo(f,122+6*23+4)),0,-TAGLIO);
 scuoti(g,T,f);
 if(S.house>5&&!calmo)for(let i=0;i<5;i++){const q=(T/3000+i/5)%1,r=1+q*3|0;g.globalAlpha=.8*(1-q);g.drawImage(img('fumo'+r,()=>{const o=new Px(r*2+1,r*2+1);o.disc(r,r,r,'#ffffff');return o}),58+Math.round(q*9+Math.sin(q*7+i)*2)-r,42-TAGLIO-Math.round(q*26)-r);g.globalAlpha=1}
 decora(g,'orto',T,'collina');g.drawImage(img('h'+S.house,()=>house(S.house)),4,40-TAGLIO);paneV(g,T);decora(g,'orto',T);festaS(g,T);carroM(g,T);visitatore(g,T,'orto');
 for(let i=0;i<righe()*4;i++){const x=5+i%4*34,y=Y0+(i/4|0)*23;
  if(i>=S.plots.length){g.drawImage(img('wd',()=>ricolora(Object.assign(new Px(weed.w,weed.h),{a:[...weed.a]}),TINTE[STG])),x+3,y+7);if(i>S.plots.length)i%2?g.drawImage(img('rk',()=>rock),x+15,y+6):g.drawImage(img('st',()=>stump),x+16,y+4);continue}
  const p=S.plots[i];g.drawImage(img('t'+(f==0)+!!p,()=>tile(f==0,!!p)),x,y);if(!p||p.g)continue;
  const q=T>=p.e?1:Math.max(0,(T-p.s)/(p.e-p.s)),s=q>=1?2:q>.7?3:q>.35?1:0,rr=s==2?p.r||0:0,c=rr?figR('o',p.c,rr):img(`c${p.c}${s}`,()=>crop(p.c,s)),b=q>=1&&!calmo&&Math.floor(T/250+i)%3==0?1:0,nata=p.s+(p.e-p.s)*[0,.35,1,.7][s];
  pianta(g,c,x+8,y+15-b,i,T,nata);pianta(g,c,x+24,y+15-b,i,T,nata+70);
  if(q>=1&&!calmo){const l=(T/900+i*.37)%1;if(l<.3){const X=x+5+rnd(i,Math.floor(T/900+i*.37)%50)*22|0,Y=y+2+rnd(i+9,Math.floor(T/900+i*.37)%50)*9|0,z=l>.08&&l<.22;g.fillStyle='#fffbd0';g.fillRect(X,Y,1,1);if(z){g.fillRect(X-1,Y,3,1);g.fillRect(X,Y-1,1,3)}}}
  if(p.r&&q>.7&&!calmo)for(let j=0;j<1+p.r;j++){const l=(T/800+j/(1+p.r)+i*.2)%1,k=Math.floor(T/800+j/(1+p.r)+i*.2);g.fillStyle=p.r==4?arcobaleno(rnd(k,j),.7):ALONI[p.r];g.globalAlpha=1-l;g.fillRect(Math.round(x+3+rnd(k,j+20)*26),Math.round(y+13-l*15),l<.5?2:1,l<.5?2:1);g.globalAlpha=1} // qualcosa di speciale sta crescendo
  if(p.c>5&&!calmo)for(let j=0;j<4;j++){const l=(T/1100+j/4+i*.2)%1,k=Math.floor(T/1100+j/4+i*.2),X=Math.round(x+3+rnd(k,j+31)*26),Y=Math.round(y+12-l*17);g.globalAlpha=1-l;g.fillStyle=j%2?'#fff3b8':'#a4f08a';g.fillRect(X,Y,1,1);if(l<.55){g.fillRect(X-1,Y,3,1);g.fillRect(X,Y-1,1,3)}g.globalAlpha=1}
  if(q<1)barraTempo(g,x+1,y+15,30,q)}
 disegnaG(g,T);bestiola('racc',g,T);bestiola('semi',g,T);animaleInScena(g,T);contadino(g,T,f,t);
 g.globalCompositeOperation='source-atop';const [vr,vg,vb,va]=L.velo;g.fillStyle=`rgba(${vr|0},${vg|0},${vb|0},${va})`;g.fillRect(0,0,144,H);g.globalCompositeOperation='source-over';
 luci(g,T,L);sfarfalla(g,T,L);disegnaSorpresa(g,T);particelle(g,T);if(!calmo)uccelli(g,T,L);dietro(g,T,L,f);accese(g,L);meteoScena(g,T,L,H);orologio();
 const st=tinta(['#a9a050','#86bd48','#6cc244'][f]);$('campo').style.background=mix(st,'#'+[vr,vg,vb].map(v=>(v|0).toString(16).padStart(2,'0')).join(''),va)}
// bottoni trasparenti sopra le zolle
let bz=[];
function zolle(){$('bcasa2').hidden=$('zolle').hidden=$('semi').hidden=zona!='orto';$('canne').hidden=$('pesci').hidden=zona!='stagno';$('nidi').hidden=$('galline').hidden=zona!='pollaio';$('alberi').hidden=$('frutti').hidden=zona!='frutteto';$('cieli').hidden=$('bcasa').hidden=zona=='osservatorio';$('cieli').hidden=zona!='osservatorio';classe($('azioni'),zona=='osservatorio'?'oss':'');testo($('bmig'),zona=='osservatorio'?S.oss.n<6?'Costruisci':'Osservatorio':'Migliora');if(zona=='osservatorio')return;if(zona=='stagno'){canne();return}if(zona=='pollaio'){nidi();return}if(zona=='frutteto'){alberi();return}
 const n=righe()*4,H=alt();$('zolle').textContent='';bz=[];
 Object.assign($('bcasa2').style,{top:36/H*100+'%',height:74/H*100+'%'});
 for(let i=0;i<Math.min(n,S.plots.length+1,MAXZOLLE);i++){const b=el('button');b.id='z'+i;Object.assign(b.style,{left:(4+i%4*34)/1.44+'%',width:34/1.44+'%',top:(Y0-1+(i/4|0)*23)/H*100+'%',height:23/H*100+'%'});const s=el('span');b.append(s);b.onclick=()=>tocca(i);$('zolle').append(b);bz.push([b,s])}}

// ---------- barra in basso
const icona=(px,h)=>{const o=px.img(),c=el('canvas');c.width=o.width;c.height=o.height;c.getContext('2d').drawImage(o,0,0);c.setAttribute('aria-hidden','true');return c};
// carta di un prodotto: figura, prezzo, tempo. Uguale per ortaggi, pesci e galline
function vesti(b,t){const f=el('div','fig'),v=el('span','val');f.append(b.querySelector('canvas'),el('i'));v.append(icona(COIN),el('b'));t.className='tmp';b.prepend(f,v)}
const tondoC=v=>v<1e3?Math.round(v*100)/100:Math.round(v); // sopra le mille monete niente mezzi: il prezzo deve stare nella carta
function carte(z,lista,L,unl,sel,tempo,prezzo,verbo,cosa){lista.forEach(([b,t],i)=>{const o=i<unl,pros=i==unl,m=o?moltM(S,z,i):1,k=L[i].sblocco,v=b.children[1].lastChild,r=S.mom?Math.max(0,S.mom.f-S.gioco):0;
 classe(b,o?m>1?'mom':'':pros?S.coins>=k?'pross ok':'pross':'chiuso');testo(v,o?num(tondoC(prezzo(i)*m*valeP(S,z,i))):pros?num(k):'?');testo(t,m>1?`${Math.floor(r/60)}:${String(Math.floor(r%60)).padStart(2,'0')}`:o?tempo(i):pros?S.coins>=k?'Sblocca':Math.floor(S.coins/k*100)+'%':'');
 const w=m>1?r/MOMENTO:pros?Math.min(1,S.coins/k):0;b.firstChild.lastChild.style.width=Math.round(w*100)+'%';
 b.setAttribute('aria-pressed',sel==i);const a=o?`${L[i].n}, ${verbo} in ${tempo(i)}, vale ${num(tondoC(prezzo(i)*m*valeP(S,z,i)))} monete`+(m>1?`, prodotto del momento x${num(m)}`:''):pros?`Sblocca ${L[i].n}: ${num(k)} monete`:cosa;if(b.ariaLabel!=a)b.ariaLabel=a;
 const e=b.querySelector('.momento');if(e){e.hidden=m==1;testo(e,'x'+num(m))}})}
let bs=[];COLTURE.forEach((c,i)=>{const b=el('button');b.id='s'+i;const t=el('span');b.append(icona(crop(i,2)),t);vesti(b,t);b.onclick=()=>{if(i<S.unl){S.sel=i;basta();suono(440)}else if(i==S.unl&&paga(c.sblocco)){S.unl++;S.sel=i;basta();suono(392,523,659,784);salva();festeggia(i)}else{suono(160);messaggio(i==S.unl?`${c.n}: si sblocca con ${num(c.sblocco)} monete.`:'Prima sblocca la semente precedente.')}aggiorna()};$('semi').append(b);bs.push([b,t])});
const testo=(e,t)=>{if(e.textContent!=t)e.textContent=t},classe=(e,c)=>{if(e.className!=c)e.className=c};
const FIGURE_Z={orto:()=>crop(0,2),stagno:()=>pesce(1),pollaio:()=>gallina(0),frutteto:()=>frutta(4),osservatorio:()=>teleI()};
function aggiorna(){if(zona=='stagno'&&!haStagno(S)||zona=='pollaio'&&!haPollaio(S)||zona=='frutteto'&&!haFrutteto(S)||zona=='osservatorio'&&!haOss(S))cambia('orto');
 testo($('coins'),num(S.coins));classe($('nome'),S.name.length>10?'lungo2':S.name.length>7?'lungo':'');testo($('gemme'),num(S.gemme));$('bgemme').ariaLabel=`Diamanti: ${S.gemme}. Apri`;$('bonus').hidden=!(S.doppio>0);testo($('bonus'),`Guadagno x2: ${Math.floor(S.doppio/60)}:${String(Math.floor(S.doppio%60)).padStart(2,'0')}`);testo($('nome'),S.name);
 carte('o',bs,COLTURE,S.unl,sceltoI(S)==null?S.sel:-1,fascia,i=>prezzo(S,i),'cresce','Semente bloccata');carteM('o');
 const q=quanti(),auto=haCarretto(S);classe($('bvendi'),auto?'auto':'');if(auto){$('bvendi').disabled=true;if(!$('bvendi').firstElementChild)$('bvendi').replaceChildren(icona(iconaPot('carro')),el('span','','Vendita attiva'))}else{$('bvendi').disabled=!q;testo($('bvendi'),q?`Vendi +${num(valore())}`:'Vendi')}
 const inOs=zona=='osservatorio',tre=!inOs&&haPollaio(S),qua=!inOs&&haFrutteto(S),altre=inOs?[primaZ]:['orto','stagno',...(tre?['pollaio']:[]),...(qua?['frutteto']:[])].filter(z=>z!=zona),NOMI={orto:'Orto',stagno:'Stagno',pollaio:'Pollaio',frutteto:'Frutteto'};classe($('vie'),qua?'qua':tre?'tre':'');
 [$('bzona'),$('bzona2'),$('bzona3')].forEach((b,i)=>{const z=altre[i];b.hidden=!haStagno(S)&&!inOs||!z;if(!z)return;if(!qua&&b.dataset.f){delete b.dataset.f;b.textContent=''}b.dataset.z=z;b.toggleAttribute('data-ombra',!!col&&z=='stagno');b.toggleAttribute('data-stella',!!S.mom&&{o:'orto',s:'stagno',p:'pollaio',f:'frutteto'}[S.mom.z]==z);if(qua){if(b.dataset.f!=z){b.dataset.f=z;b.replaceChildren(icona(FIGURE_Z[z]()))}}else testo(b,inOs?'Alla fattoria':tre?NOMI[z]:z=='stagno'?'Vai allo stagno':'Torna all\'orto');b.ariaLabel='Vai a: '+NOMI[z];
  classe(b,(z=='stagno'?S.st.canne.some(p=>!p||Date.now()>=p.e)&&!(S.st.up.lontra&&S.st.up.rana):z=='frutteto'?S.fr.alberi.some(p=>p&&Date.now()>=p.e)&&!S.fr.up.scoia||S.fr.miele>=capArnia(S)&&!S.fr.up.orso:z=='pollaio'?S.po.nidi.some(p=>p&&quanteUova(p)>=maxUova(S))&&!S.po.up.cane||S.po.cibo<=0&&!S.po.up.maiale:S.house<12&&S.coins>=costoCasa(S))||vuoleV(z)?'nuovo':'')});$('besci').hidden=!prova;aggiornaR();
 testo($('bcasa'),{orto:'Casa',stagno:'Stagno',pollaio:'Pollaio',frutteto:'Frutteto'}[zona]);$('bcasa').toggleAttribute('data-l',zona=='frutteto');
 if(zona=='stagno')aggiornaSt();else if(zona=='pollaio')aggiornaPo();else if(zona=='frutteto')aggiornaFr();else if(zona=='osservatorio')aggiornaOs();else classe($('bmig'),Object.keys(MIGLIORIE).some(k=>S.up[k]<MIGLIORIE[k].max&&S.coins>=costoMig(S,k))||COLTURE.some((c,i)=>i<S.unl&&S.coins>=costoLiv(S,i))?'nuovo':'');
 if(zona=='orto')classe($('bcasa'),S.house<12&&S.coins>=costoCasa(S)?'nuovo':'');
 classe($('bprest'),(S.house>11?'pronto':'')+(S.ram.v!=S.gold&&matureR()||S.sfi?.e==1||S.runs&&!S.rec.visto&&!S.sfi?' nuovo':''));testo($('pstato'),S.house>11?'Pronto!':`Casa ${S.house}/12`);
 if(zona=='orto')bz.forEach(([b,s],i)=>{const p=S.plots[i];let t='',c='',a;if(i>=S.plots.length){const z=costoZolla(i);t='+ '+num(z);c='cartello'+(S.coins<z?' no':'');a=`Compra una zolla per ${num(z)} monete`}else if(p?.g){const G=S.mest.gi;a=nomeO(p.c)+' gigante'+(G&&Date.now()<G.e?', sta crescendo':': tocca più volte per tirare')}else if(p){const r=(p.e-Date.now())/1000;if(r>0){t=dur(Math.ceil(r));c='tempo'}a=nomeO(p.c)+(r>0?', sta crescendo':', da raccogliere')}else a='Zolla vuota, semina '+nomeO(semeO());testo(s,t);classe(s,c);if(b.ariaLabel!=a)b.ariaLabel=a});
 aiuto();if($('foglio').open)rinfresca()}

// ---------- fogli (Migliora, Casa, Contadino)
let righeF=[];
// ---------- il tocco nelle finestre: i tasti scendono, il telefono vibra appena, tenendo premuto si comprano più livelli
const vibra=q=>{if(S.vib!==false&&!document.hidden)try{navigator.vibrate?.(q)}catch{}};
function comprato(b){vibra(serie?6:[10,30,16]);if(calmo||!b.isConnected)return;const f=b.closest('dialog');if(!f||f.querySelectorAll('.scin').length>30)return;const r=b.getBoundingClientRect(),z=f.getBoundingClientRect(),oro=!b.classList.contains('gemma');
 for(let i=0;i<(serie?3:8);i++){const e=el('i','scin'),a=caso(-2.7,-.45),d=caso(22,46);e.style.cssText=`left:${r.left-z.left-f.clientLeft+r.width*caso(.15,.85)}px;top:${r.top-z.top-f.clientTop+8}px;background:${(oro?['#ffd23f','#fff3b0','#7ed957']:['#7fd4f0','#ffffff','#4aa3d2'])[i%3]};--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d}px`;f.append(e);setTimeout(()=>e.remove(),480)}}
let serie=0,tieni=0,premuto=null,scesoT=0,daSaltare=null;
const lasciaT=()=>{clearTimeout(tieni);tieni=0;if(serie)daSaltare=premuto;serie=0;const b=premuto;premuto=null;if(b)setTimeout(()=>{if(b!=premuto)delete b.dataset.giu},Math.max(0,90-(performance.now()-scesoT)))};
document.addEventListener('pointerdown',e=>{daSaltare=null;if(e.button||!e.isPrimary)return;const b=e.target.closest?.('button');if(!b||!b.closest('dialog,footer,header,#menu')||b.closest('#lotta'))return;lasciaT();daSaltare=null;
 if(b.disabled){if(b.classList.contains('max')||!b.closest('dialog'))return;delete b.dataset.no;void b.offsetWidth;b.dataset.no='';return}
 premuto=b;scesoT=performance.now();b.dataset.giu='';
 if(b.classList.contains('ripeti')&&!S.guida){const giro=()=>{if(premuto!=b||!b.isConnected||b.disabled||document.hidden){if(premuto==b)lasciaT();return}serie++;b.click();tieni=setTimeout(giro,Math.max(65,170-serie*9))};tieni=setTimeout(giro,420)}},true);
for(const t of ['pointerup','pointercancel','blur'])addEventListener(t,lasciaT,true);
// dopo una serie, il tocco finale non compra un livello in più
document.addEventListener('click',e=>{if(e.isTrusted&&daSaltare&&daSaltare.contains(e.target)){daSaltare=null;e.stopPropagation();e.preventDefault()}},true);
// i tasti che non hanno un loro suono fanno un clic leggero
document.addEventListener('click',e=>{if(!e.isTrusted||!e.detail||serie)return;const b=e.target.closest?.('button');if(!b||!b.closest('dialog,footer,header,#menu')||b.closest('#lotta'))return;const m=performance.now()-suonato>60;if(m){vibra(8);piano=.45;suono(b.id=='chiudi'?330:392);piano=1}else if(b.getAttribute('role')=='tab')vibra(8)});
function apri(t,f){$('foglio').className='';$('foglio').dataset.t=t;$('ftit').textContent=t;$('fcorpo').textContent='';righeF=[];f($('fcorpo'));rinfresca();if(!$('foglio').open){$('foglio').toggleAttribute('data-su',!S.guida&&!calmo);$('foglio').showModal()}$('fcorpo').scrollTop=0}
const rinfresca=()=>{testo($('fsoldi'),num(S.coins));testo($('fgemme'),num(S.gemme));righeF.forEach(f=>f())};
// una carta per potenziamento: icona, valori, avanzamento (da 0 a 1) e prezzo
// gem: si paga in diamanti, e allora niente acquisti di fila tenendo premuto
function riga(box,px,nome,desc,costo,fai,ora,quanto,liv,gem){const ho=()=>gem?S.gemme:S.coins,spendi=c=>gem?S.gemme>=c&&(S.gemme-=c,true):paga(c);const r=el('div','riga'),fo=el('div','foto'),d=el('div'),s=el('small'),v=el('strong','ora'),bb=el('div','avanza'),bi=el('i'),k=el('button','compra'),p=el('span','prezzo');
 const lv=el('span','liv');fo.append(icona(px),lv);bb.append(bi);d.append(el('b','',nome),v,bb,s);k.append(p);if(gem){k.append(icona(GEMMA));k.classList.add('gemma')}r.append(fo,d,k);box.append(r);
 k.onclick=()=>{const c=costo();if(c!=null&&spendi(c)){fai();if(serie)suono(Math.min(1047,523+serie*18));else suono(523,784);aggiorna();salva();comprato(k);if(!calmo){r.classList.remove('preso');void r.offsetWidth;r.classList.add('preso')}}};
 righeF.push(()=>{const c=costo();testo(s,desc());testo(v,ora());testo(lv,'Liv '+liv());const w=Math.round(quanto()*100)+'%';if(bi.style.width!=w)bi.style.width=w;testo(p,c==null?'Massimo':num(c));k.disabled=c==null||ho()<c;k.classList.toggle('max',c==null);k.setAttribute('aria-label',nome+', '+p.textContent+(gem&&c!=null?' diamanti':''));const q=gem||c==null||ho()>=c?0:Math.floor(ho()/c*100);if(k.p!=q)k.style.setProperty('--p',(k.p=q)+'%')});if(!gem)k.classList.add('ripeti');return k}
const bot=(x,n,f,c='neutro')=>{const b=el('button',c,n);b.onclick=()=>f(b);x.append(b);return b};
// schede in alto: una sola sezione alla volta, si ricorda l'ultima aperta e il numero rosso dice quanti acquisti sono possibili
const scelta={prest:0,aiuto:0,bacheca:0,orto:0,stagno:0,pollaio:0,frutteto:0,diamanti:0,mut:0};
function schede(x,z,voci){$('foglio').className='schede';const barra=el('div','linguette'),corpi=[],bott=[];barra.setAttribute('role','tablist');barra.style.gridTemplateColumns=`repeat(${voci.length},minmax(0,1fr))`;x.append(barra);
 const mostra=i=>{scelta[z]=i;corpi.forEach((c,j)=>c.hidden=j!=i);bott.forEach((b,j)=>b.setAttribute('aria-selected',j==i));x.scrollTop=0;if(z=='bacheca'&&$('foglio').open)portaA()};
 voci.forEach(([id,titolo,px,quanti],i)=>{const b=el('button'),n=el('span','quanti'),c=el('div','carte');b.id='l-'+id;c.id='t-'+id;b.setAttribute('role','tab');b.setAttribute('aria-controls',c.id);c.setAttribute('role','tabpanel');c.setAttribute('aria-labelledby',b.id);
  b.append(icona(px),el('span','',titolo),n);b.onclick=()=>{suono(440);mostra(i)};barra.append(b);x.append(c);corpi.push(c);bott.push(b);
  righeF.push(()=>{const q=quanti();testo(n,q?q+'':'');n.hidden=!q;n.title=n.ariaLabel=q+(z=='bacheca'?' novità':q==1?' acquisto possibile':' acquisti possibili')})});
 mostra(Math.min(scelta[z],voci.length-1));return corpi}
// riga rossa delle colture e dei pesci: valore di adesso e del prossimo livello
// aumento vero del prossimo traguardo, provando il conto con la quantità richiesta
const premioT=(cnt,i,q,f)=>{const a=f(),v=cnt[i];cnt[i]=Math.max(v,q);const b=f();cnt[i]=v;return `+${Math.round((b/a-1)*100)}%`};
const dopo=(a,b)=>a+(b==null?'':` ➜\u00a0${b}`),valePoi=(lv,i,f)=>{const a=f();lv[i]++;const b=f();lv[i]--;return soldi(a)==soldi(b)?`${soldi(a)} +${Math.max(1,Math.round((b/a-1)*100))}%`:dopo(soldi(a),soldi(b))};
// ---------- finestra Migliora: tessere per i prodotti, righe per gli attrezzi, riquadri grandi per gli aiutanti
const pagina=(x,t,q)=>{const h=el('h3','pagina',t);if(q)h.append(el('small','',q));x.append(h)},gruppo=(x,cl)=>{const w=el('div','tessere '+cl);x.append(w);return w};
// z: la parte di salvataggio con lv e cnt; mae, sog, cos, pre sono le regole della zona
// i bonus dei poderi, scritti accanto al titolo di quello che fanno salire: valore di zona e valore di tutto in un'etichetta sola
const etPod=(x,q,...altri)=>{const h=x.querySelector(':scope>.pagina:last-of-type'),f=v=>v>=2?'x'+(''+Math.round(v*100)/100).replace('.',','):`+${Math.round((v-1)*100)}%`,v=q.reduce((t,a)=>t*pd(S,a),1),T=[];if(v>1)T.push('Poderi '+f(v));for(const [a,n] of altri)if(pd(S,a)>1)T.push(`${n} ${f(pd(S,a))}`);if(!T.length)return;h.classList.add(T.length>1?'conpiu':'conpod');for(const t of T)h.append(el('small','etpod',t))};
function prodottiM(x,t,L,z,dis,mae,sog,cos,pre,chiave){pagina(x,t,'quanto valgono');etPod(x,[z==S?'o':z==S.st?'s':z==S.po?'p':'f','val'],['vel','Crescita'],['rari','Rari']);const w=gruppo(x,'t3');
 L.forEach((p,i)=>{if(i>=z.unl){const r=el('div','riga ignota'),f=el('div','foto'),d=el('div');f.append(icona(dis(i)));d.append(el('b','','???'),el('small','','Da sbloccare'));r.append(f,d);w.append(r);return}
  const k=riga(w,dis(i),p.n,()=>{const m=mae(S,i);return m<TRAGUARDI.length?`${num(z.cnt[i])}/${num(sog(i,m))}: ${premioT(z.cnt,i,sog(i,m),()=>pre(S,i))}`:'Premi finiti'},()=>cos(S,i),()=>z.lv[i]++,()=>valePoi(z.lv,i,()=>pre(S,i)),()=>{const m=mae(S,i);return m<TRAGUARDI.length?Math.min(1,z.cnt[i]/sog(i,m)):1},()=>z.lv[i]);if(chiave)k.dataset.k=chiave+i});x.append(el('p','sugg tienip','Tieni premuto il prezzo per comprare più livelli di fila.'));
 x.append(el('p','sugg','La barra verde segna il prossimo premio: più ne raccogli, più ognuno vale.'+(z.unl>3?' I prodotti veloci rendono di più se li raccogli tu oppure con aiutanti veloci.':'')))}
function migliorM(x,m,k,px,up,cos,aiuto){const b=riga(x,px,m.n,()=>m.d.call?m.d(up[k],S):m.d,()=>up[k]<m.max?cos(S,k):null,()=>up[k]++,
  ()=>{const l=up[k];if(aiuto)return l?'Ogni '+dopo(tempoAiuto(l,S),l<m.max?tempoAiuto(l+1,S):null):'Uno ogni '+tempoAiuto(1,S);return(m.eti?m.eti+' ':'')+dopo(m.va(l,S),l<m.max?m.va(l+1,S):null)},()=>up[k]/m.max,()=>up[k]+'/'+m.max),r=b.parentNode;
 b.dataset.k=k;r.classList.add('gradi');r.style.setProperty('--n',m.max);if(aiuto){r.classList.add('aiuto');const q=el('button','turnoa');q.onclick=()=>{if(S.pau[k])delete S.pau[k];else S.pau[k]=1;S.pau[k]?suono(440,330):suono(440,554);aggiorna();salva()};r.querySelector('.foto').append(q);
  righeF.push(()=>{r.classList.toggle('assente',!up[k]);q.hidden=!up[k]||S.guida;const f=!!S.pau[k];testo(q,f?'Fermo':'Attivo');classe(q,'turnoa'+(f?' fermi':''));q.setAttribute('aria-pressed',!f);q.ariaLabel=`${m.n}: ${f?'a riposo, tocca per farlo lavorare':'al lavoro, tocca per farlo riposare'}`})}return b}
$('bmig').onclick=()=>zona=='stagno'?miglioraSt():zona=='pollaio'?miglioraPo():zona=='frutteto'?miglioraFr():zona=='osservatorio'?osservatorio():apri('Migliora',x=>{
 const pagabili=ks=>ks.filter(k=>S.up[k]<MIGLIORIE[k].max&&S.coins>=costoMig(S,k)).length,chiavi=o=>Object.keys(MIGLIORIE).filter(k=>!MIGLIORIE[k].off==!o);
 const [xc,xa,xo]=schede(x,'orto',[['colture','Ortaggi',crop(0,2),()=>COLTURE.filter((c,i)=>i<S.unl&&S.coins>=costoLiv(S,i)).length],['attrezzi','Attrezzi e aiutanti',animale('racc','fermo'),()=>pagabili(chiavi(0))],['offline','Guadagno offline',iconaPot('tempo'),()=>pagabili(chiavi(1))]]);$('foglio').classList.add('mig');
 prodottiM(xc,'Ortaggi',COLTURE,S,i=>crop(i,2),maestria,soglia,costoLiv,prezzo,'c');
 pagina(xa,'Aiutanti','lavorano da soli');etPod(xa,['aiuti']);const w=gruppo(xa,'t2');for(const k of ['racc','semi'])migliorM(w,MIGLIORIE[k],k,animale(k,'fermo'),S.up,costoMig,1);carretto(xa);
 pagina(xa,'Attrezzi');for(const k of chiavi(0))if(!w.querySelector(`[data-k=${k}]`))migliorM(xa,MIGLIORIE[k],k,iconaNu(k),S.up,costoMig);
 pagina(xo,'A gioco chiuso','lavorano gli aiutanti');etPod(xo,['off']);const o=gruppo(xo,'t2');for(const k of ['tempo','guad'])migliorM(o,MIGLIORIE[k],k,iconaPot(k),S.up,costoMig);
 // quanto rende un'assenza intera, zona per zona, o chi manca
 pagina(xo,'Per ogni assenza','al massimo');const zone=(px,n,chi,f)=>{const r=el('div','assenza'),d=el('div'),v=el('strong','ora'),q=el('small');d.append(el('b','',n),q);r.append(icona(px),d,v);xo.append(r);
  righeF.push(()=>{const y=f()*3600;r.classList.toggle('ferma',!y||!oreS(S));testo(v,y&&oreS(S)?'+'+num(y*oreS(S)):'0');testo(q,!y?`Servono ${chi}`:'Prodotto scelto: '+(z=>prodM(z,colViaZ(S,z)).n)({Orto:'o',Stagno:'s',Pollaio:'p',Frutteto:'f'}[n]))})};
 zone(crop(0,2),'Orto','marmotta e coniglietto',()=>ritmoVia(S,'o')*valVia(S,'o'));if(haStagno(S))zone(pesce(1),'Stagno','lontra e ranocchio',()=>ritmoVia(S,'s')*valVia(S,'s'));if(haPollaio(S))zone(gallina(0),'Pollaio','cagnolino e maialino',()=>ritmoVia(S,'p')*valVia(S,'p'));if(haFrutteto(S))zone(frutta(4),'Frutteto','scoiattolo e orsetto',()=>ritmoVia(S,'f')*valVia(S,'f'))});
function carretto(x){if(!haCarretto(S))return;const r=el('div','riga'),d=el('div'),fo=el('div','foto');fo.append(icona(iconaPot('carro')));d.append(el('b','','Carretto del mercato'),el('small','','Vende da solo il raccolto'),el('strong','ora','Ora: attivo'));r.append(fo,d,el('span','premio','Ottenuto'));r.classList.add('carro');x.append(r)}
let conferma=0;
// casa: com'è e come diventa, il valore, le tacche, i prossimi premi; riparazione e pulsante sempre in vista in fondo
const rigaPremio=(x,px,nome,d,mancano,ombra,che=['lavoro','lavori'])=>{const r=el('div','ppremio'),m=el('div'),v=el('span'),c=icona(px);if(ombra)c.className='ombra';m.append(el('b','',nome),el('small','',d));v.append(el('small','',mancano==1?'manca':'mancano'),el('strong','',mancano+''),el('small','',che[mancano==1?0:1]));r.append(c,m,v);x.append(r)};
// la strada dei lavori: una tacca per ogni riparazione, con i premi appesi dove si sbloccano
function strada(x,titolo,n,max,premi=[]){x.append(pagina2(titolo,`${n}/${max}`));const s=el('div','strada');s.style.gridTemplateColumns=`repeat(${max},1fr)`;
 for(let i=0;i<max;i++){const t=el('div',i<n?'si':i==n?'ora':''),p=premi.find(p=>p[3]==i+1);if(premi.length){const f=el('span');if(p){const c=icona(p[0]);if(p[4]&&i>=n)c.className='ombra';f.append(c)}t.append(f)}t.append(el('i'));s.append(t)}
 s.setAttribute('role','img');s.ariaLabel=`${titolo}: ${n} su ${max}`;x.append(s);for(const [px,nome,d,q,o] of premi.filter(p=>p[3]>n).slice(0,2))rigaPremio(x,px,nome,d,q-n,o)}
const pagina2=(t,q)=>{const e=el('h3','pagina',t);e.append(el('small','',q));return e};
// pezzi comuni alle finestre di casa, stagno e pollaio: com'è e come diventa, il guadagno, le tacche
function viste(x,px){const v=el('div','cviste');px.forEach((o,i)=>{const d=el('div');d.append(icona(o));if(px[1])d.append(el('small','',['Adesso','Dopo','Alla fine'][i]));v.append(d)});if(px[2])v.classList.add('tre');x.append(v);return v}
function confronto(x,voci){const cf=el('div','pconf'+(voci[1]?'':' uno'));voci.forEach(([t,n],i)=>{const d=el('div');d.append(el('small','',t),el('b','',n));if(i)cf.append(el('i','','➜'));cf.append(d)});x.append(cf)}
// pulsante dei lavori: mentre si risparmia si riempie
function lavoro(piede,nome,d,k,quanto,parola){const z=el('button','compra largo lavoro'),p=el('span','prezzo'),t=el('div','ctit');z.append(p);t.append(el('b','cnome',nome),el('span','',quanto));piede.append(t,el('small','',d),z);righeF.push(()=>{const si=S.coins>=k;testo(p,si?`${parola}: ${num(k)} monete`:`${suDi(k)} monete`);z.style.setProperty('--p',Math.min(100,S.coins/k*100|0)+'%');z.disabled=!si});return z}
// stagno e pollaio: stessa finestra, cambiano disegni e parole
const volteF=v=>'x'+(Math.round(v*100)/100+'').replace('.',',');
function schedaZona(o){const n=o.posti().length;apri(o.titolo,x=>{$('foglio').className='prest casa';const fine=n>=o.max;
 viste(x,(fine?[n]:[n,n+1]).map(k=>o.vista(k,n))).classList.add('zona');confronto(x,(fine?[n]:[n,n+1]).map((k,i)=>[i?'Dopo i lavori':o.cosa,String(k)]));
 for(const [px,t,f] of o.fama){const e=el('p','fama');e.append(icona(px),el('span','',t),el('b','',fine?volteF(f(n)):`${volteF(f(n))} ➜ ${volteF(f(n+1))}`));x.append(e)}
 strada(x,o.livelli[n-1].n,n,o.max);if(zona!='orto')vaiMest(x,{stagno:'s',pollaio:'p',frutteto:'f'}[zona]);vaiDec(x,zona);
 x.append(el('h3','pagina',o.come));const g=el('ol','cpassi');for(const t of o.passi())g.append(el('li','',t));x.append(g);
 const piede=el('div','ppiede');x.append(piede);if(fine){piede.append(el('p','cfatta',o.finito));return}
 const q=o.livelli[n],k=o.costi[n],z=lavoro(piede,q.fai,q.d,k,'+1 '+o.uno,'Amplia');
 z.onclick=()=>{if(n==o.posti().length&&paga(k)){o.posti().push(null);o.nuovo?.(n);salva(true);zolle();aggiorna();schedaZona(o);o.festa(n)}}})}
function casa(){apri(`Casa di ${S.name}`,x=>{$('foglio').className='prest casa';const h=S.house,fine=h>11,volte=n=>'x'+num(Math.round(1.2**n*10)/10);
 viste(x,(fine?[h]:!S.runs&&h<11?[h,h+1,12]:[h,h+1]).map(house));confronto(x,fine?[['Valore dei prodotti',volte(h)]]:[['Valore prodotti',volte(h)],['Dopo la riparazione',volte(h+1)]]);if(S.pod.k)x.append(cartaPodere(S.pod.k,'div'));
 // i premi legati alla casa, appesi alla strada dei lavori
 const pr=[];if(!S.runs)pr.push([GEMMA,'Diamanti extra','Guardando le pubblicità',CASA_PUB]);pr.push(S.runs||haStagno(S)?[pesce(1),'Stagno',S.runs?'Riapre la zona di pesca':'La zona di pesca',CASA_STAGNO]:[pesce(1),'Nuova zona','Un posto da esplorare',CASA_STAGNO,1]);if(!S.runs)pr.push([VASO,'Decorazioni','Oggetti per abbellire la fattoria',CASA_DEC]);if(S.runs>=PODERI_POLLAIO)pr.push([gallina(0),'Pollaio','La zona delle galline',CASA_POLLAIO]);if(S.runs>=PODERI_FRUTTETO)pr.push([frutta(4),'Frutteto','La zona degli alberi e delle api',CASA_FRUTTETO]);pr.push(haCarretto(S)?[iconaPot('seme'),'Prestigio',"Nuovo podere e semi d'oro",12]:[iconaPot('carro'),'Prestigio e carretto','Vende da solo il raccolto',12]);
 if(!S.runs)pr.splice(1,0,[MERCANTE,'Mercante di passaggio','Tre offerte a ogni visita',CASA_MERC],[TENDA,'Fiera del paese','Ogni sabato e domenica',CASA_FIERA]);rigaS(x);strada(x,'I lavori della casa',h,12,pr.sort((a,b)=>a[3]-b[3]));vaiMest(x);vaiDec(x,'orto');
 const piede=el('div','ppiede');x.append(piede);
 if(fine){piede.append(el('p','cfatta','La casa è completa!'));bot(piede,'Vai al prestigio',prestigio,'compra largo');return}
 const [n,d]=RIPARAZIONI[h],k=costoCasa(S),z=lavoro(piede,n,d,k,'+20% su tutto','Ripara');
 z.onclick=()=>{if(paga(k)){const v=fase();S.house++;salva(true);aggiorna();casa();ripara(n,v)}}})}
// ---------- prestigio: si vede sempre, si può usare a casa completata. Ordine fisso: quanto guadagni, i premi, cosa resta, il pulsante sempre in vista
const NOMI_SEMI=q=>q==1?"seme d'oro":"semi d'oro";
const cartaPodere=(k,tag='button')=>{const n=voltaP(S,k),d=dopoP(S,k);const C=CARATTERI[k],e=el(tag,'pcarta'),t=el('span','ptesto');t.append(el('b','',C.n));t.append(el('span','psu',tag!='button'?suP(k,n):n?`${suP(k,n)} ➜\u00a0${scritP(k,d)}`:suP(k)));if(MESTIERI[C.z]&&tag=='button'){const M=MESTIERI[C.z],q=grado(S,C.z),m=el('span','pmest');m.append(el('small','pquando','Mestiere'),el('strong','',q<GRADI_MAX?`${M.n} grado ${q+1}`:M.n+' al massimo'),el('span','',q<GRADI_MAX?M.g[q]:'Hai già imparato tutto'));t.append(m)}e.append(icona(paesaggio(k)),t);return e};
// la scelta: tutte le zone, sempre, anche quella di adesso, più due bonus per tutta la fattoria. Restano gli stessi finché non si parte
function scegliPodere(){if(!zoneP(S).every(k=>S.pod.p.includes(k))||S.pod.p.length!=zoneP(S).length+2){S.pod.p=proponiP(S);salva(true)}let sel=null;const q=semiOro(S);apri('Scegli il podere',x=>{$('foglio').className='prest stel scelta';x.append(el('p','psub','Il bonus che scegli resta per sempre e si somma a quelli presi prima. Se lo hai già, cresce.'));
 const B=[],gr=(t,d,l)=>{x.append(pagina2(t,d));const L=el('div','pcarte');for(const k of l){const e=cartaPodere(k),n=voltaP(S,k);e.dataset.k=k;if(n)e.append(el('i','padesso','Preso '+volteP(n)));e.setAttribute('aria-pressed','false');e.onclick=()=>{sel=k;suono(440,554);B.forEach(b=>b.setAttribute('aria-pressed',b==e));v.disabled=false;v.textContent=`Scegli il ${CARATTERI[k].n.replace(/^P/,'p')}`};L.append(e);B.push(e)}x.append(L)};
 gr('Punta su una zona','anche più volte',S.pod.p.filter(k=>CARATTERI[k].z));gr('Oppure su tutto','bonus a sorpresa',S.pod.p.filter(k=>!CARATTERI[k].z));
 const piede=el('div','ppiede');x.append(piede);const v=bot(piede,'Tocca un podere',()=>{if(sel){suono(440,554);sceltaS(sel)}},'compra largo');v.disabled=true;piede.append(el('small','pnota',`Con te porti ${q?'+'+num(q)+' '+NOMI_SEMI(q):'i tuoi semi d\'oro'}`))})}
// ---------- la sfida del podere: si sceglie partendo, o anche dopo. Una riga in Casa e in Prestigio porta qui
const figS=k=>k=='rac'?crop(1,2):k=='ric'?BACHECA:k=='sor'?GEMMA:k=='rar'?figuraP('o',0,3):k=='gig'?gigante(0,2):k=='ban'?bancoP(false):k=='cov'?pulcini3(0):k=='alb'?alberoCarico(4):house(12);
const premioS=(d,c='sgem')=>{const e=el('span',c,'+'+d);e.append(icona(GEMMA));e.setAttribute('aria-label',d+' diamanti');return e},ricS=()=>haRichieste(S)&&S.mer.visto;
const attivaS=()=>S.sfi&&S.sfi.e<3?S.sfi:null,statoS=o=>o.k=='casa'?`Casa ${S.house} su 12, restano ${dur(restaS(S,o))}`:`${num(fattoS(S,o))} su ${num(o.q)}`,parteS=o=>o.k=='casa'?S.house/12:fattoS(S,o)/o.q;
// sel: la proposta toccata. Toccandola di nuovo si toglie: si può sempre partire senza
function sceltaS(k){const parti=!!k,q=k||S.pod.k;let sel=null;S.rec.visto=true;apri('La sfida del podere',x=>{$('foglio').className='sfida';
 const h=el('div','shero'),t=el('div');t.append(el('b','',q?CARATTERI[q].n:'Il tuo podere'),el('span','','Vuoi provare una sfida? Se non ci riesci non perdi niente.'));h.classList.add('basso');h.append(icona(paesaggio(q)),icona(BANDIERA),t);x.append(h);
 const L=el('div','slista'),B=[];proponiS(S,q,parti).forEach(o=>{const F=SFIDE[o.k],e=el('button','scarta s'+o.i),m=el('span','stx');m.append(el('b','',F.n),el('small','sdiff',DIFF_S[o.i]),el('span','',F.d(o.q)));e.append(icona(figS(o.k)),m,premioS(o.d));e.dataset.k=o.k;e.setAttribute('aria-pressed','false');e.onclick=()=>{sel=sel==o?null:o;suono(sel?554:392,sel?660:330);B.forEach(([b,p])=>b.setAttribute('aria-pressed',p==sel));dico()};B.push([e,o]);L.append(e)});x.append(L);
 const piede=el('div','ppiede'),nota=el('small','pnota');x.append(piede);const v=bot(piede,'',()=>{if(parti)riparti(k,sel);else if(sel){S.sfi=iniziaS(S,sel);salva(true);aggiorna();suono(523,659,784);sfida()}},'compra largo');if(parti){const d=el('div','sdue');piede.append(d);bot(d,'Indietro',scegliPodere);d.append(v)}piede.append(nota);
 const dico=()=>{v.textContent=parti?sel?'Parti con la sfida':'Parti senza sfida':sel?'Accetta la sfida':'Tocca una sfida';v.disabled=!parti&&!sel;nota.textContent=sel?SFIDE[sel.k].c:parti?'Puoi anche sceglierla più tardi, dal menu Prestigio.':'Il conto parte da quando la accetti.'};dico()})}
function sfida(){const o=attivaS();if(!o){sceltaS();return}const F=SFIDE[o.k];apri('La sfida del podere',x=>{$('foglio').className='sfida';const vinta=o.e>0;
 const h=el('div','shero'+(vinta?' vinta':'')),t=el('div');t.append(el('b','',vinta?'Sfida vinta!':F.n),el('span','',F.d(o.q)));h.append(icona(paesaggio(S.pod.k)),icona(vinta?STELLA:BANDIERA),t);x.append(h);
 if(!vinta){const p=el('div','sprog'),n=el('b'),b=el('div','barra'),i=el('i');b.append(i);p.append(icona(figS(o.k)),n,b);x.append(p,el('p','spieg',F.c));righeF.push(()=>{if(S.sfi!=o||o.e){if(attivaS())sfida();else $('foglio').close();return}testo(n,statoS(o));i.style.width=parteS(o)*100+'%'})}
 const pr=el('div','spremio'),pt=el('div');pt.append(el('b','',o.e==2?'Premio ritirato':'Premio'),el('small','',o.e==2?'Al prossimo podere ne scegli un\'altra.':vinta?'È tuo: ritiralo qui sotto.':'Se non ci riesci non perdi niente.'));pr.append(pt,premioS(o.d));x.append(pr);
 const piede=el('div','ppiede');x.append(piede);const va=(n,z)=>bot(piede,n,()=>{$('foglio').close();cambia(z)},'compra largo');
 if(o.e==1)bot(piede,`Ritira ${o.d} diamanti`,()=>{if(o.e!=1)return;o.e=2;guadagnaGemme(o.d);sfida()},'compra largo');
 else if(o.e==2)bot(piede,'Apri il diario',diario,'neutro largo');
 else if(o.k=='ric'&&ricS())bot(piede,'Vai alle richieste',()=>{scelta.bacheca=0;richieste()},'compra largo');
 else if(o.k=='casa')bot(piede,'Vai alla casa',casa,'compra largo');
 else if(F.z=='o')va("Vai all'orto",'orto');else if(F.z=='s'&&haStagno(S))va('Vai allo stagno','stagno');else if(F.z=='p'&&haPollaio(S))va('Vai al pollaio','pollaio');else if(F.z=='f'&&haFrutteto(S))va('Vai al frutteto','frutteto');
 else if(F.z)piede.append(el('p','cfatta',`Prima ripara la casa: si apre ${F.z=='s'?'lo stagno':F.z=='p'?'il pollaio':'il frutteto'}.`));else piede.remove()})}
// la riga: cosa manca, sempre aggiornata
function rigaS(x,sempre){if(!S.runs)return;const o=attivaS();if(!sempre&&(!o||o.e>1))return;const b=el('button','vaidec vsfida'+(o?.e==1||!o&&!S.rec.visto?' nuovo':'')),t=el('span'),s=el('small');
 t.append(el('b','',o?o.e?'Sfida vinta!':(SFIDE[o.k].r||SFIDE[o.k].d)(o.q):S.sfi?.e==3?'Tempo finito':'Sfida del podere'),s);b.append(icona(o?.e?STELLA:BANDIERA),t,el('i','',o?o.e==1?'Ritira':'Apri':'Scegli'));
 if(o&&!o.e){const B=el('span','barra'),i=el('em');B.append(i);t.append(B);righeF.push(()=>{testo(s,statoS(o));i.style.width=parteS(o)*100+'%'})}else s.textContent=o?o.e==1?`Ti aspettano ${o.d} diamanti`:'Premio ritirato':S.sfi?'Non hai perso niente: provane un\'altra':'Facoltativa, si vincono diamanti';
 b.onclick=()=>{suono(440,554);sfida()};x.append(b)}
function passoS(){if(S.house>11&&S.ini.g!=null&&!S.ini.c)S.ini.c=Math.max(1,S.gioco-S.ini.g);const o=S.sfi;if(!o||prova||o.e>1)return;const pronto=Date.now()>msgT&&libero()&&!S.guida;
 if(o.e){if(!o.a&&pronto){o.a=1;suono(523,659,784,1047);messaggio('Sfida vinta! Tocca qui per il premio.',sfida)}return}
 const v=fattoS(S,o),vinta=o.k=='casa'?S.house>11:v>=o.q;if(vinta){o.e=1;S.rec.v++;salva(true);aggiorna();return}
 if(o.k=='casa'){if(!restaS(S,o)){o.e=3;salva(true);messaggio('Il tempo della sfida è finito. Non hai perso niente!')}return}
 const g=o.q>12?Math.floor(v/o.q*2):v;if(g>o.u&&pronto){o.u=g;messaggio(o.q>12?`Sfida a metà: ${num(v)} su ${num(o.q)}!`:`Sfida: ${v} su ${o.q}!`)}}
// ---------- il diario dei poderi: in alto i primati, poi una pagina per podere, dall'ultimo al primo
const nomeD=v=>v.k?CARATTERI[v.k].n:v.r?`Podere numero ${v.r+1}`:'La prima fattoria';
function diario(){apri('Diario dei poderi',x=>{$('foglio').className='diario';const R=S.rec,ora=vociD(S),V=[...S.dia].reverse(),L=el('div','drec'),
 cr=(px,t,f)=>{const e=el('div'),b=el('b');e.append(icona(px),b,el('small','',t));L.append(e);righeF.push(()=>testo(b,f()))};
 const minC=()=>S.ini.c&&R.c?Math.min(R.c,S.ini.c):S.ini.c||R.c;cr(iconaPot('tempo'),'Casa più veloce',()=>minC()?dur(minC()):'?');cr(COIN,'Guadagno più alto',()=>num(Math.max(R.l,S.life)));cr(BANDIERA,'Sfide vinte',()=>num(R.v));
 x.append(L);
 const pag=(v,qui)=>{const e=el('div','dpag'+(qui?' qui':'')),f=el('div','dfoto'),t=el('div','dtx'),l=el('ul');f.append(icona(v.r?paesaggio(v.k):house(S.runs?12:S.house)),el('i','',qui?'Sei qui':'n. '+(v.r+1)));t.append(el('b','',nomeD(v)),l);
  const riga=(px,f,rec)=>{const i=el('li'),w=el('div'),s=el('span');w.append(s);if(rec)w.append(' ',el('em','','Record'));i.append(icona(px),w);l.append(i);if(qui)righeF.push(()=>testo(s,f()));else s.textContent=f()};
  if(qui)riga(iconaPot('tempo'),()=>S.ini.c?`Casa in ${dur(S.ini.c)}`:S.ini.g==null?`Casa ${S.house} su 12`:`Casa ${S.house} su 12, da ${dur(S.gioco-S.ini.g)}`);
  else if(v.c||v.t)riga(iconaPot('tempo'),()=>v.c?`Casa in ${dur(v.c)}`:`Durato ${dur(v.t)}`,v.c&&v.c==minC());
  if(qui||v.l)riga(COIN,()=>num(qui?S.life:v.l)+' monete',!qui&&v.l==R.l&&v.l>=S.life&&V.length>1);
  if(!qui&&v.s)riga(iconaPot('seme'),()=>`+${num(v.s)} ${NOMI_SEMI(v.s)}`);if(v.f)riga(BANDIERA,()=>`Sfida vinta: ${SFIDE[v.f].n}`);e.append(f,t);x.append(e)};
 x.append(pagina2('Adesso',`podere ${S.runs+1}`));pag(ora,true);if(V.length)x.append(pagina2('I poderi passati',V.length==1?'1 pagina':V.length+' pagine'));V.forEach(v=>pag(v));
 const m=S.runs-V.length;if(m>0)x.append(el('p','dnota',m==1?'Di un altro podere non c\'è la pagina: il diario è cominciato dopo.':`Di altri ${m} poderi non c'è la pagina: il diario ${S.dia.length<MAX_DIA?'è cominciato dopo':`tiene gli ultimi ${MAX_DIA}`}.`))})}
function rigaDia(x){if(!S.runs)return;const b=el('button','vaidec vdia'),t=el('span');t.append(el('b','','Diario dei poderi'),el('small','',`Podere ${S.runs+1}${S.rec.c?`, casa in ${dur(S.rec.c)} al meglio`:', tempi e guadagni'}`));b.append(icona(DIARIO),t,el('i','','Apri'));b.onclick=()=>{suono(440,554);diario()};x.append(b)}
function riparti(k,sf){const o=S;S=nuovo(o.name);{const v=vociD(o),R=o.rec;v.s=semiOro(o);S.dia=[...o.dia,v].slice(-MAX_DIA);S.rec={...R,c:v.c&&R.c?Math.min(R.c,v.c):v.c||R.c,l:Math.max(R.l,v.l)};S.ini={g:o.gioco,c:0}}S.pod={k,p:[],n:{...o.pod.n}};if(k)S.pod.n[k]=dopoP(o,k);S.mest={...o.mest,g:{...o.mest.g},gi:null};{const z=CARATTERI[k]?.z;if(z){if(z=='o'&&!grado(o))S.mest.nu=1;S.mest.g[z]++;if('spf'.includes(z)&&o.mest['r'+z]&&o.mest['r'+z]==grado(o,z))S.mest['r'+z]=grado(S,z)}}for(const z of ['st','po','fr'])S[z].visto=o[z].visto;S.arr={...o.arr};S.gold=o.gold+semiOro(o);S.runs=o.runs+1;S.ram=o.ram;dote(S);S.mute=o.mute;S.vib=o.vib;S.musica=o.musica;S.gioco=o.gioco;S.pres=o.pres;S.don=o.don;S.met=o.met;S.fes=o.fes;S.dec=o.dec;S.fie=o.fie;S.stri=o.stri;S.spR=o.spR;S.spi=o.spi;S.oss=o.oss;S.vis=o.vis;S.mut=o.mut;S.via=o.via;S.inc={...o.inc,sel:null,lv:[...o.inc.lv],cnt:[0,0,0,0,0,0]};S.inst=o.inst;S.col=o.col;S.car={...o.car,resta:0,off:[],t:o.car.resta>0?Date.now()+36e5:o.car.t};S.gdia=o.gdia;S.primo=o.primo||(o.runs?0:o.gioco);S.gemme=o.gemme+(o.sfi?.e==1?o.sfi.d:0);S.perm=o.perm;S.doppio=o.doppio;S.evento=o.evento;S.pub=o.pub;S.mer={visto:o.mer.visto,fatte:o.mer.fatte,r:[]};S.alb=o.alb;S.alb.mon+=o.life;S.stelle=o.stelle;if(sf)S.sfi=iniziaS(S,sf);if(zona=='osservatorio')cambia('orto');zolle();$('foglio').close();salva(true);aggiorna();{const z=CARATTERI[k]?.z;viaggio(S.gold-o.gold,MESTIERI[z]&&grado(o,z)<grado(S,z))}}
function prestigio(){const pronto=S.house>11;apri('Prestigio',x=>{let xa,xm;if(haAlbero(S)){const b=x;[x,xm,xa]=schede(b,'prest',[['podere','Nuovo podere',house(1),()=>0],['mestieri','Mestieri',crop(0,2),()=>0],['albero',"Albero d'oro",iconaPot('seme'),matureR]]);$('l-albero').addEventListener('click',vistoR);$('foglio').classList.add('prest','stel');schedaMest(xm);alberoOro(xa);if(!$('t-albero').hidden)vistoR()}else $('foglio').className='prest stel';
 // quanto guadagni: il podere di adesso, i semi, il podere nuovo
 const t=el('div','pvale'),v=el('div','ppoderi'),su=el('div','psemi'),n=el('b'),ns=el('small'),cf=el('div','pconf'),lato=(e)=>{const d=el('div'),b=el('b');d.append(el('small','',e),b);cf.append(d);return b},ora=lato('Tutto vale ora');cf.append(el('i','','➜'));const poi=lato('Nel nuovo podere');
 su.append(icona(iconaPot('seme')),n,ns);v.append(icona(house(S.house)),su,icona(house(0)));const bs=el('div','barra'),is=el('i'),ps=el('small');bs.append(is);t.append(el('p','psub','Lasci questo podere per uno nuovo, più ricco.'),v,cf,bs,ps);x.append(t);rigaS(x,true);rigaDia(x);
 const meglio=el('p','avviso','Se riparti ora non ricevi semi d\'oro: conviene aspettare il primo.');x.append(meglio);
 righeF.push(()=>{const q=semiOro(S),da=q?monetePerSemi(q,S):0,a=monetePerSemi(q+1,S);testo(n,'+'+num(q));testo(ns,NOMI_SEMI(q));meglio.hidden=!pronto||q>0;const tanto=(S.gold+q)*10>=1e4,pv=o=>tanto?'x'+num(1+o/10):`+${num(o*10)}%`;testo(ora,pv(S.gold));testo(poi,pv(S.gold+q));is.style.width=Math.max(0,Math.min(1,(S.life-da)/(a-da)))*100+'%';testo(ps,num(S.life)==num(a)?`Prossimo seme: mancano ${num(Math.max(1,Math.ceil(a-S.life)))} monete`:`Prossimo seme: ${num(S.life)} / ${num(a)} monete`)});
 // premi dei prestigi: la strada si vede finché ne manca uno
 if(S.runs<PODERI_FRUTTETO){x.append(pagina2('Premi dei prestigi',`${S.runs} fatti`));for(const [px,nome,d,q] of [[iconaPot('carro'),'Carretto','Vende da solo il raccolto',1],[iconaPot('seme'),"Albero dei semi d'oro",'Bonus a scelta, per sempre',1],[gallina(0),'Pollaio',`Nuova zona, dalla riparazione ${CASA_POLLAIO}`,PODERI_POLLAIO],[teleI(),'Osservatorio','Si costruisce a pezzi e resta per sempre',PODERI_OSS],[frutta(4),'Frutteto',`Nuova zona, dalla riparazione ${CASA_FRUTTETO}`,PODERI_FRUTTETO]])if(S.runs<q)rigaPremio(x,px,nome,d,q-S.runs,0,['prestigio','prestigi'])}
 // cosa resta e cosa no
 const due=el('div','due'),caro=num(Math.round(costoCasa({...S,house:11,runs:S.runs+1,eco:nuovo().eco,pod:{n:{...S.pod.n,altro:+(S.runs+1>=PODERI_SCELTA)}}})/costoCasa({...S,house:11})*10)/10);
 for(const [tit,voci] of [['Resta tuo',[[iconaPot('seme'),S.runs?"Semi d'oro e albero":"Semi d'oro"],[GEMMA,'Diamanti e acquisti'],[ALBUM,'Album e stelle'],...(presiP().length?[[paesaggio(presiP()[0]),'Bonus dei poderi']]:[]),...(L=>L.length?[[MESTIERI[L[0]].px(),L.length>1?'Mestieri':'Mestiere']]:[])(Object.keys(MESTIERI).filter(z=>grado(S,z))),...(S.dec.visto?[[VASO,'Decorazioni']]:[]),...(haOss(S)?[[teleI(),'Osservatorio']]:[]),...(haCarretto(S)?[[iconaPot('carro'),'Carretto']]:[])]],['Ricomincia',[[COIN,'Monete e zolle'],[animale('racc','fermo'),'Livelli e aiutanti'],[house(1),`Casa (costo x${caro})`],...(S.house>=CASA_STAGNO||S.runs?[[pesce(1),S.runs>=PODERI_FRUTTETO?'Stagno, pollaio e frutteto':haPollaio(S)||S.runs>=PODERI_POLLAIO?'Stagno e pollaio':'Stagno']]:[])]]]){const d=el('div'),u=el('ul');d.append(el('h3','',tit),u);for(const [px,q] of voci){const l=el('li');l.append(icona(px),el('span','',q));u.append(l)}due.append(d)}x.append(due);
 const piede=el('div','ppiede');x.append(piede);x=piede;
 if(pronto&&S.runs+1>=PODERI_SCELTA)bot(x,'Scegli il nuovo podere',scegliPodere,'compra largo');
 else if(pronto)bot(x,'Riparti con un nuovo podere',b=>{if(Date.now()-conferma>4000){conferma=Date.now();b.textContent='Sicuro? Tocca ancora per ripartire';setTimeout(()=>b.textContent='Riparti con un nuovo podere',4000);return}
   conferma=0;riparti(null)},'compra largo');
 else{const r=el('div','pcasa'),s=el('div','ctacche');for(let i=0;i<12;i++)s.append(el('i',i<S.house?'si':''));r.append(el('span','','Prima completa la casa'),el('b','',`${S.house}/12`));x.append(r,s);bot(x,'Vai alla casa',casa,'compra largo')}})}
$('bprest').onclick=()=>{if(S.house>11||S.sfi?.e==1||S.runs&&!S.rec.visto&&!S.sfi)scelta.prest=0;else if(matureR())scelta.prest=2;prestigio()};
// ---------- albero dei semi d'oro: cinque rami, uno per zona più gli aiutanti sul tronco, e una cima. Si tocca un frutto, sotto si legge cosa fa, il pulsante lo pianta
const matureR=()=>FRUTTI_R.filter(k=>maturaR(S,k)).length,vistoR=()=>{if(S.ram.v!=S.gold){S.ram.v=S.gold;aggiorna();salva()}}; // il pallino va via quando si apre l'albero
const POSTI_R={o:[[17,146],[14,124],[14,102],[17,80],[25,58]],s:[[47,140],[45,117],[45,94],[47,71],[54,48]],a:[[80,137],[80,113],[80,89],[80,65],[80,41]],p:[[113,140],[115,117],[115,94],[113,71],[106,48]],f:[[143,146],[146,124],[146,102],[143,80],[135,58]],l:[[80,163]],c:[[80,15]]};
// cornici tonde dei frutti, una per stato
for(const [k,b,q,h] of [['chiuso','#141a44','#2c3672','#36418a'],['prossimo','#141a44','#6472c8','#7f8de0'],['maturo','#c98a14','#fffdf6','#ffffff'],['fatto','#7a4a12','#fff3c0','#ffffff']]){const o=new Px(23,23);o.disc(11,11,11,b);if(k=='fatto')o.disc(11,11,10,'#f0b429');o.disc(11,11,k=='fatto'?8:9,q);for(let x=6;x<17;x++)o.set(x,x<8||x>14?4:3,h);const v=o.img(),e=el('canvas');e.width=e.height=23;e.getContext('2d').drawImage(v,0,0);document.documentElement.style.setProperty('--fr-'+k,`url(${e.toDataURL()})`)}
let frutto=null;
const AW=160,AH=190;
function disegnaAlbero(c){const g=c.getContext('2d'),R=(x,y,w,h,q)=>{g.fillStyle=q;g.fillRect(Math.round(x),Math.round(y),w,h)};c.width=AW;c.height=AH;['#161c48','#1a2154','#1f2862','#263071','#2e3a80'].forEach((q,i)=>{R(0,i*36,AW,46,q);if(i)for(let x=0;x<AW;x+=2)R(x+(i%2),i*36-1,1,1,q)});
 for(let i=0;i<54;i++){const x=rnd(i,3)*AW,y=rnd(i,8)*140;R(x,y,1,1,i%5?'#8fa0e8':'#fff3b8');if(i%11==0){R(x-1,y,3,1,'#c9d2ff');R(x,y-1,1,3,'#c9d2ff')}}
 {const o=new Px(17,17);o.disc(8,8,7,'#fff3c4');o.disc(11,6,6,null);g.drawImage(o.img(),134,8)}
 const suolo=x=>169-Math.round(Math.sin(x/AW*Math.PI)*6);for(let x=0;x<AW;x++){const y=suolo(x);R(x,y,1,AH-y,'#24583a');R(x,y,1,2,'#6fb858');R(x,y+2,1,1,'#3f8f4a');if(rnd(x,1)<.16)R(x,y+4+rnd(x,2)*7,1,2,'#3f8f4a')}
 // legno: ogni ramo parte dal tronco, si apre e poi sale. Prima il contorno, poi il colore, poi luce e ombra
 const L=[],curva=(x0,y0,x1,y1,x2,y2,a,b)=>{const n=Math.ceil(Math.hypot(x2-x0,y2-y0)*1.4);for(let i=0;i<=n;i++){const t=i/n,u=1-t;L.push([u*u*x0+2*u*t*x1+t*t*x2,u*u*y0+2*u*t*y1+t*t*y2,a+(b-a)*t])}};
 for(const v of [-1,1]){curva(80,158,80+v*10,166,80+v*22,171,8,2);curva(80,160,80+v*5,169,80+v*11,175,7,2)}
 for(const k of ['o','f','s','p']){const Q=POSTI_R[k],v=Q[0][0]<80?-1:1,far=k=='o'||k=='f';curva(80,far?160:150,Q[0][0]-v*6,far?164:153,Q[0][0],Q[0][1],far?6:5,4);for(let i=1;i<Q.length;i++)curva(...Q[i-1],Q[i][0]+v,(Q[i-1][1]+Q[i][1])/2,...Q[i],4-i*.5,3.5-i*.5)}
 curva(80,172,80,120,80,18,13,2.5);
 for(const [x,y,w] of L)R(x-w/2-1,y-w/2-1,Math.round(w)+2,Math.round(w)+2,INK);for(const [x,y,w] of L)R(x-w/2,y-w/2,Math.max(1,Math.round(w)),Math.max(1,Math.round(w)),'#84512c');
 for(const [x,y,w] of L)if(w>2){R(x-w/2,y,1,1,'#b98248');if(w>5&&rnd(Math.round(x),Math.round(y))<.3)R(x+rnd(Math.round(y),2)*w/2-1,y,1,2,'#5d3418')}
 // chioma: verde scura finché il frutto non è piantato, d'oro dopo
 const chioma=(x,y,oro,cima)=>{const F=[];for(let i=0;i<8;i++){const a=i/8*2*Math.PI+rnd(x,y);F.push([x+Math.cos(a)*(oro?11:9.5),y+Math.sin(a)*(oro?9:8),(oro?4:3)+rnd(i,x+y)*2])}
  const D=(m,q)=>F.forEach(([a,b,r])=>{r=Math.round(r);for(let j=-r-m;j<=r+m;j++){const w=Math.sqrt(Math.max(0,(r+m)**2-j*j));R(a-w,b+j,Math.round(w*2),1,q)}});D(1,oro?'#7a4a12':'#10263a');D(0,oro?'#d99a2b':'#1f5a52');F.forEach(([a,b,r])=>{r=Math.round(r);for(let j=-r;j<0;j++){const w=Math.sqrt(r*r-j*j)*.7;R(a-w,b+j,Math.round(w*1.6),1,oro?cima?'#ffe66e':'#ffc92e':'#2c7562')}if(oro)R(a-1,b-r+1,2,1,'#fff3b8')})};
 for(const oro of [0,1])for(const k of FRUTTI_R)POSTI_R[k].forEach(([x,y],i)=>{if(k!='l'&&i<ram(S,k)==oro)chioma(x,y,oro,k=='c')})}
function alberoOro(x){const testa=el('div','atesta'),n=el('b'),t=el('span'),t1=el('strong'),box=el('div','albero'),c=el('canvas'),car=el('div','riga acarta'),fo=el('div','foto'),d=el('div'),no=el('b'),ef=el('strong','ora'),de=el('small'),b=el('button','compra'),pr=el('span','prezzo'),B=[],FF={};
 t.append(t1,el('small','','Anche piantati, danno il loro +10%'));testa.append(icona(iconaPot('seme')),n,t);c.setAttribute('aria-hidden','true');box.append(c);x.append(testa,box,car);d.append(no,ef,de);b.append(pr,icona(iconaPot('seme')));car.append(fo,d,b);
 for(const k of RAMI){const e=el('span','anome',ALBERO[k].n);e.style.left=POSTI_R[k][0][0]/AW*100+'%';e.setAttribute('aria-hidden','true');box.append(e)}
 for(const k of FRUTTI_R){const F=FF[k]=FRUTTI[k]();POSTI_R[k].forEach(([X,Y],i)=>{const q=el('button','frutto'+(k=='c'?' cima':''));q.style.left=X/AW*100+'%';q.style.top=Y/AH*100+'%';q.append(icona(F[i]));q.onclick=()=>{frutto=[k,i];suono(440);mostra()};q.dataset.r=k+i;box.append(q);B.push([q,k,i])})}
 // si parte dal frutto più conveniente fra i prossimi
 const primo=()=>{const P=FRUTTI_R.filter(k=>!chiusoR(S,k)&&ram(S,k)<ALBERO[k].f.length).sort((a,b)=>costoRamo(a,ram(S,a))-costoRamo(b,ram(S,b)))[0];return P?[P,ram(S,P)]:['c',0]};
 const mostra=()=>{const [k,i]=frutto,[a,e,f]=ALBERO[k].f[i];testo(no,a);testo(ef,f);testo(de,e);fo.textContent='';fo.append(icona(FF[k][i]),el('span','liv',ALBERO[k].n));rinfresca()};
 b.onclick=()=>{const [k,i]=frutto;if(i!=ram(S,k)||!maturaR(S,k))return;S.ram[k]=ram(S,k)+1;dote(S);if(k=='l')messaggio("Le mutazioni sono pronte: le trovi nella tendina in alto!");zolle();disegnaAlbero(c);suono(523,659,784,1047);const q=box.querySelector(`[data-r=${k+i}]`);if(!calmo){q.classList.remove('salta');void q.offsetWidth;q.classList.add('salta')}if(k!='c'&&!chiusoR(S,k)&&i+1<ALBERO[k].f.length&&maturaR(S,k))frutto=[k,i+1];else if(matureR())frutto=primo();salva(true);aggiorna();if(frutto[0]==k&&frutto[1]==i)rinfresca();else mostra()};
 righeF.push(()=>{const [k,i]=frutto,l=ram(S,k),v=liberiR(S),co=costoRamo(k,i),fatto=i<l,ok=i==l&&maturaR(S,k);testo(n,num(v));testo(t1,(v==1?"seme d'oro":"semi d'oro")+' da piantare');
  testo(pr,fatto?'Piantato':chiusoR(S,k)?k=='p'?`Dal ${PODERI_POLLAIO}° prestigio`:k=='f'?`Dal ${PODERI_FRUTTETO}° prestigio`:`Prima ${CIMA_R} rami completi`:i>l?'Prima quello sotto':num(co));b.disabled=!ok;b.classList.toggle('max',fatto);b.classList.toggle('scritta',fatto||i>l||chiusoR(S,k));b.setAttribute('aria-label',`${ALBERO[k].f[i][0]}: ${pr.textContent}${ok?" semi d'oro, pianta":''}`);
  for(const [q,r,j] of B){const L=ram(S,r),st=j<L?'fatto':j==L&&!chiusoR(S,r)?maturaR(S,r)?'maturo':'prossimo':'chiuso';classe(q,'frutto'+(r=='c'?' cima':'')+' '+st+(r==k&&j==i?' scelto':'')+(q.classList.contains('salta')?' salta':''));q.setAttribute('aria-label',`${ALBERO[r].n}, ${ALBERO[r].f[j][0]}: ${{fatto:'piantato',maturo:'si può piantare',prossimo:'servono altri semi',chiuso:'chiuso'}[st]}`)}});
 if(!frutto||matureR())frutto=primo();disegnaAlbero(c);mostra();
 // sugli schermi piccoli l'albero si scorre: si parte dal frutto scelto
 const centra=()=>{const f=$('fcorpo'),q=box.querySelector('.scelto');if(!q||!q.offsetParent||f.scrollHeight<=f.clientHeight+40)return;const a=q.getBoundingClientRect(),z=f.getBoundingClientRect(),giu=car.offsetHeight;f.scrollTop+=(a.top+a.bottom)/2-(z.top+(z.height-giu)/2)};requestAnimationFrame(centra);$('l-albero')?.addEventListener('click',()=>requestAnimationFrame(centra))}
$('bcasa').onclick=()=>zona=='stagno'?schedaStagno():zona=='pollaio'?schedaPollaio():zona=='frutteto'?schedaFrutteto():casa();$('bcasa2').onclick=casa;
// ---------- codice di salvataggio: tutta la partita in un testo da copiare e incollare altrove
const passa=async(dati,T)=>new Uint8Array(await new Response(new Blob([dati]).stream().pipeThrough(T)).arrayBuffer());
async function creaCodice(){S.t=Date.now();const b=new TextEncoder().encode(JSON.stringify(S));let q='z',d;try{d=await passa(b,new CompressionStream('deflate'))}catch{q='j';d=b}
 let s='';for(const x of d)s+=String.fromCharCode(x);return'FATT'+q+btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'')+'.'}
async function leggiCodice(testo){const m=testo.replace(/\s/g,'').match(/FATT([zj])([\w-]+)\./);if(!m)return null;
 try{let d=Uint8Array.from(atob(m[2].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));if(m[1]=='z')d=await passa(d,new DecompressionStream('deflate'));const r=JSON.parse(new TextDecoder().decode(d));return valido(r)&&typeof r.name=='string'?r:null}catch{return null}}
async function copia(area){try{await navigator.clipboard.writeText(area.value);return true}catch{}area.focus();area.select();area.setSelectionRange(0,area.value.length);try{return document.execCommand('copy')}catch{return false}}
function campoCodice(x){const l=el('label','','Incolla qui il codice'),a=el('textarea','codice'),e=el('p','esito');l.htmlFor=a.id='incolla';a.rows=3;a.autocapitalize='off';a.spellcheck=false;a.setAttribute('autocomplete','off');e.setAttribute('role','status');x.append(l,a);let sicuro=0;
 bot(x,'Riprendi la partita',async b=>{const r=await leggiCodice(a.value);if(!r){sicuro=0;b.textContent='Riprendi la partita';e.textContent=a.value.trim()?'Il codice non è completo: copialo tutto, da FATT fino al punto finale.':'Prima incolla il codice qui sopra.';suono(160);return}
  if(S.name&&Date.now()-sicuro>4000){sicuro=Date.now();b.textContent=`Sicuro? Tocca ancora: sostituisci questa partita con quella di ${r.name.slice(0,14)}`;return}
  r.name=r.name.slice(0,14);carica(r);cambia('orto');$('foglio').close();riprendi();salva(true);suono(523,659,784);messaggio(`Bentornata, fattoria di ${S.name}!`)},'compra largo');x.append(e)}
function codice(){apri('Il tuo codice',X=>{$('foglio').className='prest opz';const x=el('div','ocarta'),y=el('div','ocarta');X.append(x,y);x.append(el('h3','pagina','Salva la partita'),el('p','',ospite?'Qui il gioco non può ricordare la tua partita. Prima di uscire copia il codice e conservalo, per esempio nelle note del telefono. Quando torni lo incolli e riparti da dove eri.':'Il codice contiene tutta la tua partita: serve per continuarla su un altro telefono o browser.'));
  const a=el('textarea','codice');a.id='codice';a.readOnly=true;a.rows=3;a.setAttribute('aria-label','Il tuo codice');x.append(a);const b=bot(x,'Copia il codice',async b=>{a.value=await creaCodice();const ok=await copia(a);b.textContent=ok?'Copiato! Ora incollalo in un posto sicuro':'Tieni premuto sul codice e scegli Copia';if(ok)suono(660,880)},'compra largo');b.disabled=true;creaCodice().then(c=>{a.value=c;b.disabled=false});
  x.append(el('p','sugg','Il codice vale per questo momento: se giochi ancora, copiane uno nuovo.'));y.append(el('h3','pagina','Hai già un codice?'));campoCodice(y)})}
$('bcodice').onclick=()=>apri('Riprendi',x=>{$('foglio').className='prest opz';const y=el('div','ocarta');x.append(y);y.append(el('h3','pagina','Continua la tua fattoria'));campoCodice(y)});
// a chi gioca senza account lo si ricorda ogni tanto, senza finestre
let promemoria=300;function passoCodice(d){if(!ospite||prova||S.guida)return;promemoria-=d;if(promemoria<=0&&libero()&&Date.now()>msgT){promemoria=600;messaggio('Prima di uscire copia il codice: tocca il tuo nome in alto.')}}

// ---------- gioco installato: solo sul sito, la copia su Claude non ha il manifesto
const comeApp=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const MELA=/iphone|ipad|ipod/i.test(navigator.userAgent)||navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1;let invito=null;
function installa(){S.inst=Math.max(S.inst||0,1);apri('Installa il gioco',X=>{$('foglio').className='prest opz';const x=el('div','ocarta inst'),i=el('img');i.src='icona-192.png';i.alt='';X.append(x);
  x.append(i,el('p','','Il gioco avrà la sua icona sul telefono, si aprirà senza la barra del browser e funzionerà anche senza internet.'));
  const passi=(t,L)=>{const y=el('div','ocarta'),o=el('ol');y.append(el('h3','pagina',t));for(const l of L)o.append(el('li','',l));y.append(o);X.append(y);return y};
  if(invito){bot(x,'Installa',async()=>{const v=invito;if(!v)return;invito=null;v.prompt();const {outcome}=await v.userChoice;$('foglio').close();if(outcome=='accepted'){S.inst=2;salva(true)}},'compra largo');x.append(el('p','sugg','La tua partita continua da dove sei.'))}
  else if(MELA){const y=passi('Prima copia la partita',['Su iPhone e iPad il gioco installato parte da zero: copia il codice per portarci la tua fattoria.']);y.querySelector('ol').className='uno';
   const a=el('textarea','codice');a.readOnly=true;a.rows=2;a.setAttribute('aria-label','Il tuo codice');y.append(a);const b=bot(y,'Copia il codice',async b=>{a.value=await creaCodice();const ok=await copia(a);b.textContent=ok?'Copiato!':'Tieni premuto sul codice e scegli Copia';if(ok)suono(660,880)},'compra largo');b.disabled=true;creaCodice().then(c=>{a.value=c;b.disabled=false});
   passi('Poi installa',['Tocca Condividi, il quadrato con la freccia in su. Se non lo vedi, è nel menu del browser.','Scorri e scegli Aggiungi alla schermata Home.','Apri il gioco dalla nuova icona, tocca Ho un codice di salvataggio e incollalo.'])}
  else passi('Come si fa',['Apri il menu del browser: di solito sono tre puntini o tre righe.','Scegli Installa app oppure Aggiungi a schermata Home.','Se la voce non c\'è, apri questa pagina con Chrome.'])})}
// l'invito compare una volta sola, quando la fattoria è già avviata
function passoInst(){if(SITO&&!S.inst&&!S.guida&&!prova&&(S.house>2||S.runs)&&(invito||MELA)&&!comeApp()&&libero()&&Date.now()>msgT){S.inst=1;messaggio('Vuoi il gioco sul telefono con la sua icona? Tocca qui.',installa)}}
if(SITO){addEventListener('beforeinstallprompt',e=>{e.preventDefault();invito=e});addEventListener('appinstalled',()=>{invito=null;S.inst=2;salva(true)});
 if(comeApp())navigator.storage?.persist?.().catch(()=>{});
 // versione nuova: si scarica da sola e parte alla prossima apertura, o subito toccando il messaggio
 const sw=navigator.serviceWorker;if(sw){const prima=!!sw.controller;let vista=Date.now();sw.register('sw.js',{updateViaCache:'none'}).then(r=>{document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-vista>6e5){vista=Date.now();r.update().catch(()=>{})}})}).catch(()=>{});
  sw.addEventListener('controllerchange',()=>{if(prima)nuovaV=1})}
 const torna=()=>{if(document.hidden||ricarico)return;if(!mia()||nuovaV&&!prova&&libero())ricarica()};
 document.addEventListener('visibilitychange',torna,true);addEventListener('focus',()=>{if(!mia())torna()})}
function passoVersione(){if(nuovaV==1&&!prova&&!S.guida&&libero()&&Date.now()>msgT){nuovaV=2;messaggio('C\'è una versione nuova del gioco! Tocca qui per aggiornare.',()=>{salva(true);ricarica()})}}

// ---------- statistiche e aiuto
function statistiche(){let tocchi=0;apri('Statistiche',x=>{$('foglio').className='prest stati';
 const testa=el('div','stesta'),td=el('div'),tg=el('strong');td.append(el('b','',`La fattoria di ${S.name}`),el('small','','Tempo giocato'),tg);testa.append(icona(house(S.house)),td);x.append(testa);righeF.push(()=>testo(tg,dur(S.gioco)));let t;
 const parte=n=>{x.append(el('h3','pagina',n));t=el('dl','stat');x.append(t)};
 // f: il valore; se c'è anche max, sotto compare la barra
 const v=(px,n,f,max)=>{const r=el('div'),d=el('dd'),b=max&&el('div','avanza'),i=b&&el('i');r.append(icona(px),el('dt','',n),d);if(b){b.append(i);r.append(b)}t.append(r);righeF.push(()=>{const q=f();testo(d,max?`${num(q)} su ${max}`:q+'');if(b){const w=Math.min(100,q/max*100)+'%';if(i.style.width!=w)i.style.width=w;r.classList.toggle('piena',q>=max)}})};
 parte('La tua storia');v(COIN,'Monete guadagnate in tutto',()=>num(S.alb.mon+S.life));v(DONO,'Giorni in cui hai giocato',()=>S.pres.n+'');v(iconaPot('seme'),'Prestigi',()=>S.runs+'');if(S.primo)v(iconaPot('tempo'),'Primo prestigio dopo',()=>dur(S.primo));v(GEMMA,'Diamanti da spendere',()=>num(S.gemme));if(haRichieste(S)||S.mer.fatte)v(BACHECA,'Richieste completate',()=>S.mer.fatte+'');
 parte('Questo podere');v(house(1),'Riparazioni della casa',()=>S.house,12);v(crop(0,2),'Ortaggi sbloccati',()=>S.unl,COLTURE.length);if(haStagno(S))v(pesce(1),'Pesci sbloccati',()=>S.st.unl,PESCI.length);if(haPollaio(S))v(gallina(0),'Galline sbloccate',()=>S.po.unl,GALLINE.length);if(haFrutteto(S))v(frutta(4),'Frutti sbloccati',()=>S.fr.unl,FRUTTA.length);v(iconaPot('zappa'),'Zolle',()=>S.plots.length+'');
 if(haAlbum(S)||S.dec.visto||trovatiR(S)){parte('Le collezioni');if(haAlbum(S))v(STELLA,'Stelle',()=>S.stelle,STELLE_MAX);if(S.dec.visto)v(VASO,'Decorazioni',()=>bellezza(S),TOT_DEC);if(quanteM())v(figI(),'Mutazioni sbloccate',quanteM,24);if(haOss(S))v(teleI(),'Costellazioni accese',()=>S.oss.n,6);if(S.fes.tot)v(ICONE_F[0],'Feste riuscite',()=>S.fes.tot+'');if(S.car.n)v(MERCANTE,'Affari col mercante',()=>S.car.n+'');if(S.col.n.some(q=>q))v(colosso(0),'Colossi pescati',()=>S.col.n.reduce((a,b)=>a+b,0)+'');if(S.fie.visto)v(COPPA(0),'Coppe vinte alla fiera',()=>S.fie.n.reduce((a,b)=>a+b,0)+'');v(figuraP('o',0,4),'Prodotti rari trovati',()=>num(LETTERE_R.reduce((t,z)=>t+S.alb.r[z].flat().reduce((a,b)=>a+b,0),0)))}
 // strumenti di prova nascosti: cinque tocchi sulla versione
 const ver=el('p','versione','Versione di prova 1');x.append(ver);ver.onclick=()=>{if(++tocchi!=5)return;suono(660,880);
  if(!haPollaio(S))bot(x,'Prova il pollaio in anteprima',()=>{$('foglio').close();iniziaProva()});bot(x,'Prova il frutteto in anteprima',()=>{$('foglio').close();provaFrutteto()});bot(x,'Prova le mutazioni',()=>{$('foglio').close();provaIncroci()});bot(x,'Prova il mercante',()=>{$('foglio').close();provaMerc()});bot(x,'Prova il pesce gigante',()=>{$('foglio').close();provaColosso()});bot(x,'Prova la fiera del paese',()=>{$('foglio').close();provaFiera()});bot(x,'Rivedi la guida iniziale (prova)',()=>{$('foglio').close();provaGuida()});x.scrollTop=x.scrollHeight}})}
// solo le cose già sbloccate, così non rovina le sorprese
function aiutoGioco(){const voci=[[],[],[]],v=(k,...q)=>voci[k].push(q);
 v(0,crop(0,2),'Coltivare','Scegli un ortaggio in basso, tocca una zolla per seminare e toccala di nuovo quando è pronto. Poi vendi.');
 if(S.plots.length>1||S.runs)v(0,MANINA,'Più dita insieme','Tocca due o più zolle nello stesso momento, un dito per ognuna: semini e raccogli molto più in fretta. Vale in tutte le zone.');
 if(S.plots.length>2||S.runs)v(0,MANINA,'Trascinare il dito','Appoggia il dito su una zolla e, senza alzarlo, fallo scorrere sulle altre: quelle pronte si raccolgono, quelle vuote si seminano. Per andare in su o in giù, tieni prima il dito fermo un attimo. Vale anche per canne, nidi e alberi.');
 v(0,iconaPot('conc'),'Migliora','Alza il valore dei prodotti, compra attrezzi e chiama gli aiutanti, che lavorano da soli. Tieni premuto il prezzo per comprare più livelli di fila.');if(['orto','stagno','pollaio','frutteto'].some(z=>squadra(z).length))v(0,animale('racc','fermo'),'Aiutanti attivi o fermi','In Migliora, sul disegno di ogni aiutante, tocca Attivo per farlo riposare: così raccogli tu e sfrutti i miglioramenti che premiano chi gioca. Tocca Fermo per richiamarlo. A gioco chiuso lavorano sempre.');v(0,iconaPot('cas'),'Effetti speciali','In Migliora, in fondo agli attrezzi, ogni zona ha tre miglioramenti che ogni tanto fanno scattare un effetto: radici che ricrescono, due pesci insieme, il gallo che sveglia le galline... Quando succede, in quel punto sale il suo disegno.');
 v(0,house(1),'Casa','Ogni riparazione fa valere di più quello che vendi. Dopo la dodicesima puoi fare il prestigio.');
 if(S.up.racc||S.up.semi||S.runs)v(0,iconaPot('tempo'),'A gioco chiuso','Gli aiutanti continuano a lavorare per un po\'. Durata e guadagno si alzano in Migliora. Pesci grandi, uova d\'oro e altri colpi di fortuna capitano solo mentre giochi.');
 if(haStagno(S))v(1,pesce(0),'Stagno','Lancia la lenza e ritirala quando il pesce abbocca. Si apre dal pulsante in alto a destra. Ogni ampliamento fa valere di più tutto, in ogni zona.');
 if(haPollaio(S))v(1,UOVO(0),'Pollaio','Le galline fanno le uova nei nidi. Tieni piena la mangiatoia: se è vuota vanno a metà velocità. Ogni ampliamento fa valere di più tutto, in ogni zona.');
 if(haFrutteto(S))v(1,MIELE,'Frutteto','Gli alberi rifanno la frutta da soli: raccoglila quando è matura. Intanto le api riempiono l\'arnia: quando è piena prendi il miele, e le api in volo faranno maturare la frutta al doppio della velocità. Ogni ampliamento fa valere di più tutto, in ogni zona.');
 if(haOss(S))v(1,teleI(),'Osservatorio','È nella tendina, in alto a sinistra. Si costruisce in sei pezzi: ogni pezzo chiede dei traguardi e non costa niente. Ogni pezzo accende una costellazione, che dà il 10% in più per sempre, e abbellisce la collina. Resta anche nei prossimi poderi.');
 if(haRichieste(S))v(1,BACHECA,'Richieste','In bacheca gli abitanti chiedono dei prodotti e pagano un premio in più. Conta quello che raccogli, e non c\'è scadenza.');
 if(haMomento(S))v(1,STELLA,'Prodotto del momento','Per 10 minuti un prodotto vale da 2 a 4 volte tanto: ha il bordo dorato e il conto alla rovescia. Conviene passare a quello!');
 if(S.met.visto)v(1,IC.pioggia,'Meteo e stagioni','Ogni tempo dà un piccolo aiuto e ogni stagione fa valere di più alcuni prodotti. Tocca il giorno, in alto a sinistra, per vedere effetti e previsioni.');
 if(haAlbero(S))v(1,figI(),'Mutazioni',"Si sbloccano con l'albero d'oro, in Prestigio. Poi le trovi in ogni zona, nella tendina della bacheca: due prodotti si uniscono e ne nasce uno nuovo. Ce ne sono 6 per zona: le prime tre sono frenetiche e valgono di più se le raccogli col dito; le ultime tre sono tranquille e valgono di più se le raccolgono gli aiutanti, anche a gioco chiuso. Mutazioni e livelli si pagano in diamanti e restano per sempre, anche nei prossimi poderi. Chi completa una zona riceve 10 diamanti.");
 if(haVis(S))v(1,cuoreV(),'Visitatori','Ogni 40-60 minuti di gioco passa un abitante del paese e resta 10 minuti. Toccalo: ti racconta la sua storia e ti chiede una cosa da fare. Ogni volta guadagni un cuore e 2 diamanti; al quinto cuore ti lascia un ricordo. Li trovi tutti in Amici, toccando il tuo nome.');
 if(haMerc(S))v(1,MERCANTE,'Mercante di passaggio','Arriva con il suo carro ogni 60-90 minuti, anche se il gioco era chiuso, e resta 5 minuti. Ogni volta ha tre offerte diverse, una sola per tipo.');
 if(haColossi(S)||S.col.sp)v(1,colosso(0),'Colossi dello stagno','Ogni tanto nello stagno passa un\'ombra enorme. Toccala, poi tieni premuto per avvicinare il pesce e alza il dito quando si agita, altrimenti la lenza si spezza. In premio monete e, la prima volta che peschi ogni colosso, un diamante. Il peso record resta nell\'album, tra i pesci.');
 if(S.met.visto)v(1,ICONE_F[0],'Feste di stagione',`L'ultimo giorno di ogni stagione la fattoria si addobba. Raccogli i prodotti della festa e vinci ${PREMIO_FES} diamanti, più ${PREMIO_ANNO} se riesci in tutte e quattro nello stesso anno. Le trovi toccando il giorno, in alto a sinistra.`);if(haFiera(S))v(1,TENDA,'Fiera del paese','Ogni sabato e domenica c\'è una gara contro gli abitanti. Contano i raccolti fatti a gioco aperto, e le mutazioni valgono più di tutto: più un prodotto è lento, più punti dà. In premio coppe e diamanti. La trovi anche nella bacheca, tra le richieste.');if(grado(S))v(1,crop(0,2),'Ortolano','Ogni tanto, mentre lavori nell\'orto, quattro zolle si uniscono in un ortaggio gigante: toccalo più volte per tirarlo fuori. Se non lo tocchi, dopo un minuto si raccoglie da solo. Sali di grado a ogni podere dei campi; i gradi li trovi in Prestigio, alla voce Mestieri.');if(grado(S,'s'))v(1,pesciolino(0),'Pescatore','Ogni tanto, mentre peschi, passa un banco di pesci: per 15 secondi abboccano tutte le canne, di continuo. Toccale più in fretta che puoi. Le lenze già in acqua non si perdono. Sali di grado a ogni podere sul fiume; i gradi li trovi in Prestigio, alla voce Mestieri.');if(grado(S,'p'))v(1,pulcino(),'Allevatore','Ogni tanto, mentre sei nel pollaio, una gallina cova: toccala e nascono i pulcini. Per 18 secondi corrono da un nido all\'altro e lasciano uova: tocca i nidi per prenderle. Le uova delle galline ti aspettano. Sali di grado a ogni podere dell\'aia.');if(grado(S,'f'))v(1,frutta(4),'Frutticoltore','Ogni tanto, mentre sei nel frutteto, un albero si carica di frutta: toccalo più volte, o striscia il dito avanti e indietro. Più vai in fretta, più frutti cadono. Se non lo tocchi, dopo un minuto la frutta cade da sola. Sali di grado a ogni podere in fiore.');if(S.runs){v(1,BANDIERA,'Sfida del podere','Quando parti per un podere nuovo puoi accettare una sfida, facoltativa. Se la vinci ritiri dei diamanti, se non ci riesci non perdi niente. A che punto sei si legge nelle finestre Casa e Prestigio.');v(1,DIARIO,'Diario dei poderi','Una pagina per ogni podere: quanto ci hai messo a finire la casa, quanto hai guadagnato e quali sfide hai vinto. In alto trovi i tuoi record. Si apre da Prestigio.')}if(S.dec.visto)v(1,VASO,'Decorazioni','Tocca il vaso di fiori nella tendina della bacheca: si comprano con le monete e restano per sempre. Ognuna fa valere tutto l\'1% in più, anche se non la metti in mostra.');
 if(haDono(S))v(2,DONO,'Premio giornaliero','Un regalo al giorno, sempre più ricco fino al settimo; poi si ricomincia. Se salti un giorno riprendi da dove eri. È il pacchetto nella tendina della bacheca.');
 if(S.spR||trovatiR(S))v(2,figuraP('o',0,2),'Rarità',`Ogni tanto qualcosa nasce di un colore diverso e vale di più: ${RARI.slice(1).map(k=>k.n+' x'+k.m).join(', ')}. La prima di ogni tipo regala anche monete e un diamante.`);
 if(haAlbum(S))v(2,ALBUM,'Album e obiettivi','Danno stelle: ognuna aumenta dell\'1% tutto quello che vendi, per sempre, e regala un diamante. Anche ogni pagina completa e ogni nuova rarità ne regalano uno: tocca la voce per ritirarlo.');
 v(2,GEMMA,'Diamanti','Arrivano dalle sorprese da toccare mentre giochi, dalla bacheca e dalle pubblicità. Servono per potenziamenti che restano per sempre.');
 v(2,animaleG('riccio','fermo'),'Animali speciali','Uno per ogni zona: si sbloccano e si potenziano con i diamanti, e restano per sempre.');
 if(S.house>5||S.runs)v(0,iconaPot('seme'),'Prestigio','Ricominci con un nuovo podere e ottieni semi d\'oro: ognuno aumenta del 10% il valore di tutto.');if(S.runs)v(2,iconaPot('seme'),"Albero d'oro","In Prestigio puoi piantare i semi d'oro sull'albero: ogni frutto dà un bonus che resta per sempre. I semi piantati continuano a dare il loro 10%.");if(S.runs)v(2,house(1),'Scegli il podere','Dal secondo prestigio ogni nuovo podere ti dà un bonus a scelta, che resta per sempre e si somma a quelli presi prima. Li rivedi tutti in Prestigio, alla voce Mestieri.');
 apri('Aiuto',x=>{const T=[['base','Le basi',crop(0,2)],['mondo','La fattoria',house(9)],['premi','Premi',GEMMA]].map((t,k)=>[...t,voci[k]]).filter(t=>t[3].length),B=schede(x,'aiuto',T.map(([k,n,px])=>['a'+k,n,px,()=>0]));$('foglio').classList.add('guida');
  T.forEach(([,,,L],k)=>{for(const [px,t,s] of L){const r=el('div','voce'),f=el('div','foto'),d=el('div');f.append(icona(px));d.append(el('b','',t),el('p','',s));r.append(f,d);B[k].append(r)}B[k].append(el('p','sugg','Quando sblocchi qualcosa di nuovo, qui compare la sua spiegazione.'))})})}
$('bnome').onclick=()=>apri(S.name,x=>{$('foglio').className='prest opz';
 const testa=el('div','otesta'),d=el('div'),l=el('label','','Come ti chiami'),n=el('input'),nu=el('div','onumeri');l.htmlFor='nuovonome';n.id='nuovonome';n.maxLength=14;n.value=S.name;n.autocomplete='off';n.oninput=()=>{const v=n.value.trim();if(v){S.name=v;$('ftit').textContent=v;aggiorna()}};n.onchange=()=>{n.value=S.name;salva(true)};d.append(l,n);testa.append(icona(man(fase())),d);x.append(testa,nu);
 for(const [px,f,t] of [[COIN,()=>num(S.life),'in questo podere'],[iconaPot('seme'),()=>num(S.gold),"semi d'oro"],[house(9),()=>S.runs+'',S.runs==1?'podere finito':'poderi finiti']]){const q=el('div'),b=el('b');q.append(icona(px),b,el('small','',t));nu.append(q);righeF.push(()=>testo(b,f()))}
 const riga=(px,t,s,f,cl='')=>{const b=el('button','ovoce '+cl),w=el('span');w.append(el('b','',t),el('small','',s));b.append(icona(px),w);b.onclick=()=>f(b);x.append(b);return b};
 // interruttori: si vede sempre se sono accesi o spenti
 const leva=(px,t,s,acceso,cambia)=>{const b=riga(px,t,s,()=>{cambia();mostra();salva()},'oleva'),k=el('i');b.append(k);b.setAttribute('role','switch');const mostra=()=>{b.setAttribute('aria-checked',acceso());k.textContent=acceso()?'Sì':'No'};mostra()};
 x.append(el('h3','pagina','Suoni'));leva(NOTA_I,'Musica','Il flauto in sottofondo',()=>!!S.musica,()=>{S.musica=!S.musica;musica()});leva(CASSA_I,'Effetti sonori','Raccolti, animali e acquisti',()=>!S.mute,()=>{S.mute=!S.mute;suono(660)});if(navigator.vibrate)leva(VIBRA_I,'Vibrazione','Leggera, quando tocchi i tasti',()=>S.vib!==false,()=>{S.vib=S.vib===false;vibra([10,30,16])});
 if(prova){bot(x,'Esci dalla prova',()=>{$('foglio').close();esciProva()});return}
 {x.append(el('h3','pagina','La tua fattoria'));if(haVis(S))riga(cuoreV(),'Amici',`${somma(S.vis.c)} cuori su 25`,()=>{suono(440,554);amiciV()},'vai');if(S.runs)riga(DIARIO,'Diario dei poderi',`Podere ${S.runs+1}`,()=>{suono(440,554);diario()},'vai');riga(ICONA_C(),'Cartolina','Una foto da mandare agli amici',()=>{suono(440,554);cartolina()},'vai')}
 x.append(el('h3','pagina','La tua partita'));if(SITO&&!comeApp())riga(FACCIA,'Installa il gioco','Con la sua icona, anche senza internet',installa,'vai');riga(DISCO_I,'Codice di salvataggio','Per continuare su un altro telefono',codice,'vai');riga(BARRE_I,'Statistiche','Tutti i tuoi numeri',statistiche,'vai');riga(LIBRO_I,'Aiuto','Come funziona ogni cosa',aiutoGioco,'vai');
 bot(x,'Cancella la partita',b=>{if(Date.now()-conferma>4000){conferma=Date.now();b.textContent='Sicuro? Tocca ancora: perdi tutto';setTimeout(()=>b.textContent='Cancella la partita',4000);return}conferma=0;S=nuovo();try{localStorage.removeItem(KEY)}catch{}if(doc)doc.delete().catch(()=>{});$('foglio').close();riprendi()},'ocanc')});
// ---------- pop-up di riparazioni e ampliamenti: i pezzi nuovi volano al loro posto, ogni volta in modo diverso
// modo: lancio (li tira il contadino), pioggia (dall'alto), cade (un pezzo unico), vortice, pittura (una passata di colore), spinta (raddrizza)
const LW=134,LH=92,INIZIO=.3,FINE=1.25,SCENE=[
 ['Non piove più!','lancio',['#e8b878','#b9854a']],['Addio spifferi!','lancio',['#a08463','#e8b878']],['Che luce!','pioggia',['#7fd4f0','#ffffff']],['Toc toc!','cade',['#8c5a30','#ffd860']],
 ['Dritta come un fuso!','spinta',['#dccfb4','#efe6d2']],['Che calduccio!','cade',['#9c6a56','#ff8c2e']],['Profuma di legno!','vortice',['#cfa56c','#b06038']],['Che bel tetto!','pioggia',['#d9452f','#f06a48']],
 ['Come nuova!','pittura',['#f7e6bd','#ffffff']],['Che eleganza!','pittura',['#3f8a52','#fff6da']],['Che profumo!','pioggia',['#ff6f91','#ffd860','#58b044']],['La casa è completa!','cade',['#e8392c','#ffd23f','#74c04a','#4aa3d2']]],
 SCENE_ST=[null,['Acqua limpida!','onda',['#7cc6e6','#ffffff']],['Che fioritura!','pittura',['#ff9fb8','#7ccc58']],['Quanto spazio!','vortice',['#5fa544','#7cc6e6']],['Solido come la roccia!','pioggia',['#a9b3b8','#ffd966']],['Il lago è completo!','cascata',['#a9def2','#ffffff','#ffd23f']]];
let lav=null;
function scena(dati,nome,prima){lav={...dati,t0:performance.now()+(calmo?-9e3:120),colpo:-1,fatto:false,ord:ordina(dati)};
 $('ctit').textContent='Al lavoro!';$('cnome').textContent=nome;$('cinfo').textContent=prima;$('lavori').showModal();lavora()}
const ripara=(nome,f0)=>scena({L:S.house,f0,f1:fase(),s:SCENE[S.house-1],a:f=>['h'+(S.house-1),()=>house(S.house-1)],b:f=>['h'+S.house,()=>house(S.house)],x:2,y:12,lato:7},nome,'Si comincia!');
function amplia(n){const giu=n>4?56:n>2?74:91;scena({st:n,f0:fase(),f1:fase(),s:SCENE_ST[n],a:f=>['va'+f+n,()=>vista(n,f,giu)],b:f=>['vb'+f+n,()=>vista(n+1,f,giu)],x:0,y:0,lato:6},STAGNI[n].fai,'Si comincia!')}
// divide il disegno in quadretti, tiene solo quelli che cambiano e decide quando arriva ognuno (da 0 a 1)
function ordina({a,b,lato:l,s,f1}){const A=a(f1)[1](),B=b(f1)[1](),W=B.w??B.img().width,H=B.h??B.img().height,q=[];
 for(let y=0;y<H;y+=l)for(let x=0;x<W;x+=l){let d=false;for(let j=0;j<l&&!d;j++)for(let i=0;i<l;i++)if(x+i<W&&y+j<H&&A.get(x+i,y+j)!=B.get(x+i,y+j)){d=true;break}
  if(d)q.push({x,y,r:rnd(x+3,y+7)})}
 const m=s[1],v=c=>m=='pittura'?c.x+c.r*8:m=='cascata'||m=='onda'?Math.hypot(c.x-W/2,(c.y-(m=='cascata'?0:H/2))*1.4):m=='pioggia'||m=='vortice'?-c.y+c.r*14:c.r;
 const n=q.map(v),lo=Math.min(...n),hi=Math.max(...n);q.forEach((c,i)=>c.q=m=='cade'||m=='spinta'?1:.2+.8*(n[i]-lo)/(hi-lo||1));return q}
const tela=document.createElement('canvas');
function lavora(){if(!lav||!$('lavori').open){lav=null;return}
 const t=(performance.now()-lav.t0)/1000,c=$('clav'),k=Math.max(3,Math.ceil(c.clientWidth*(devicePixelRatio||1)/LW));if(c.width!=LW*k){c.width=LW*k;c.height=LH*k}
 const g=c.getContext('2d'),dopo=t>FINE,f=dopo?lav.f1:lav.f0,sta=lav.st,[titolo,modo,col]=lav.s,p=Math.max(0,Math.min(1,(t-INIZIO)/(FINE-INIZIO))),d=t-FINE;
 // colpi: tre, uno più forte dell'altro
 const colpo=Math.floor(p*3.99),lavoro=t>INIZIO&&!dopo,giu=lavoro&&p*4%1>.5;
 if(lavoro&&giu&&colpo!=lav.colpo){lav.colpo=colpo;suono(modo=='pittura'||sta?260+colpo*60:150+colpo*25,modo=='pittura'||sta?330+colpo*60:95)}
 const sc=calmo?0:giu?(colpo%2?1:-1):dopo&&d<.18?Math.round(Math.sin(d*90)*2):0;
 g.setTransform(k,0,0,k,0,0);g.imageSmoothingEnabled=false;g.drawImage(img('lci'+f,()=>cielo(CIELO[f])),0,0);
 if(!sta)g.drawImage(img('bgc'+f,()=>sfondo(f,130)),0,-24);
 if(!sta&&dopo){const a=calmo?.3:t*.7,z=Math.min(1,d*4)*.38;g.fillStyle=`rgba(255,240,150,${z})`;for(let i=0;i<10;i++){const A=a+i*Math.PI/5;g.beginPath();g.moveTo(44,52);g.lineTo(44+Math.cos(A)*130,52+Math.sin(A)*130);g.lineTo(44+Math.cos(A+.28)*130,52+Math.sin(A+.28)*130);g.fill()}} // raggi
 const A=img(...lav.a(f)),B=img(...lav.b(f)),w=B.width,h=B.height,l=lav.lato;if(tela.width!=w||tela.height!=h){tela.width=w;tela.height=h}
 const o=tela.getContext('2d');o.clearRect(0,0,w,h);o.drawImage(dopo?B:A,0,0);
 const volo=[];if(!dopo)for(const c of lav.ord){const dur=modo=='cade'?.8:.3,u=(p-(c.q-dur))/dur;if(u<=0)continue;
  if(u>=1||modo=='pittura'&&u>.4||modo=='onda'&&u>.5||modo=='cascata'&&u>.5){o.clearRect(c.x,c.y,l,l);o.drawImage(B,c.x,c.y,l,l,c.x,c.y,l,l);continue}
  if(modo!='spinta')volo.push([c,u])}
 // rimbalzo elastico quando tutto è a posto
 const e=calmo||!dopo?0:Math.exp(-d*7)*Math.sin(d*26),X=lav.x+sc,Y=lav.y;
 if(sta){g.drawImage(tela,0,0);if(sc)g.drawImage(tela,X,Y)}
 else{const hh=h*(1+e*.12),ww=w*(1-e*.08);g.save();if(modo=='spinta'&&lavoro)g.transform(1,0,Math.sin(p*19)*.12*(1-p*.5),1,-Math.sin(p*19)*.12*(1-p*.5)*84,0);g.drawImage(tela,X-(ww-w)/2,Y+h-hh,ww,hh);g.restore()}
 for(const [c,u] of volo){const s=1-u,x=X+c.x,y=Y+c.y;let ax=x,ay=y,gira=0;
  if(modo=='lancio'){ax=98+(x-98)*u;ay=66+(y-66)*u-Math.sin(u*Math.PI)*34;gira=s*9}
  else if(modo=='pioggia'){ay=y-s*s*(80+c.r*30);gira=s*(c.r-.5)*5}
  else if(modo=='cade')ay=y-(1-u*u)*95;
  else if(modo=='vortice'){const a=s*5+c.r*6;ax=x+Math.cos(a)*s*70;ay=y+Math.sin(a)*s*45;gira=a*s}
  else{g.fillStyle=col[(c.x+c.y)/l%2|0];g.fillRect(x-1,y-1,l+2,l+2);continue} // colore fresco o schiuma dell'onda
  g.save();g.translate(Math.round(ax+l/2),Math.round(ay+l/2));if(gira)g.rotate(gira);g.drawImage(B,c.x,c.y,l,l,-l/2,-l/2,l,l);g.restore()}
 // schegge a ogni colpo, coriandoli alla fine
 if(!calmo){const sch=(i,q,x0,y0,vx,vy,z)=>{const y=y0+vy*q+150*q*q;if(q<0||y>LH)return;g.fillStyle=col[i%col.length];g.fillRect(Math.round(x0+vx*q),Math.round(y),z,z)};
  if(lavoro)for(let i=0;i<10;i++)sch(i,(p*4%1-.5)*.35,sta?70:82,sta?70:64,(rnd(i,colpo+50)-.6)*150,-40-rnd(i,colpo+60)*60,2);
  if(dopo)for(let i=0;i<46;i++)sch(i,d,sta?67:44,sta?50:44,(rnd(i,71)-.5)*190,-50-rnd(i,72)*110,i%3?2:3)}
 // il contadino arriva di corsa, lavora e poi esulta
 const pit=modo=='pittura'&&!sta;let x=88,posa,dy=0;
 if(t<INIZIO){x=88+50*(1-Math.max(0,t/INIZIO));posa=Math.floor(t*16)%2?'p1k':'p2k'}else if(lavoro){posa=giu?'m2':'m1';x=pit?96-p*8:modo=='spinta'?80+(giu?0:4):88;dy=giu||calmo?0:3+colpo}
 else{posa='rk';if(!calmo&&d<2.4)dy=Math.round(Math.abs(Math.sin(d*8))*9*Math.exp(-d*.7))}
 if(sta)posa={m1:'z1',m2:'z2',rk:'r'}[posa]||posa.replace('k','');
 const m=img(`m${f}0${posa}`,()=>man(f,0,posa));g.save();g.translate(Math.round(x)*2+30,0);g.scale(-1,1);g.drawImage(m,Math.round(x),59-dy);g.restore();
 if(dopo){ // chi ti aiuta viene a festeggiare; nello stagno saltano i pesci
  const amici=(lav.fr?['scoia','orso'].filter(a=>S.fr.up[a]).map(a=>['fr'+a+'fermo',()=>animaleFr(a,'fermo')]):lav.po?['cane','maiale'].filter(a=>S.po.up[a]).map(a=>['po'+a+'fermo',()=>animalePo(a,'fermo')]):sta?['lontra','rana'].filter(a=>S.st.up[a]).map(a=>['st'+a+'lavoro',()=>animaleSt(a,'lavoro')]):['racc','semi'].filter(a=>S.up[a]).map(a=>['fe'+a,()=>animale(a,'fermo')]));
  amici.forEach((a,i)=>{const o=img(...a),salto=calmo?0:Math.round(Math.abs(Math.sin(d*7+i*1.3))*7*Math.exp(-d*.6)),ent=calmo?0:Math.max(0,1-d*4)*60;g.drawImage(o,Math.round((i?122:76)-o.width/2+(i?ent:0)),Math.round(LH-1-o.height-salto+(i?0:ent)))});
  if(lav.po){const o=img('ga'+(S.po.unl-1),()=>gallina(S.po.unl-1));g.drawImage(o,18,LH-1-o.height-(calmo?0:Math.round(Math.abs(Math.sin(d*8))*8*Math.exp(-d*.6))))}
  if(sta&&!lav.po&&!lav.fr&&!calmo)for(let i=0;i<3;i++){const q=(d-.1-i*.22)/.65;if(q<0||q>1)continue;const n=i%Math.max(1,S.st.unl),o=img('pe'+n,()=>pesce(n));g.save();g.translate(28+i*24+q*16,56+i%2*10-Math.sin(q*Math.PI)*34);g.rotate((q-.5)*2);g.drawImage(o,-(o.width>>1),-(o.height>>1));g.restore()}
  const z=calmo?1:Math.min(1,d*6),sy=calmo?0:Math.min(6,d*14);g.font=`${Math.round((sta?18:20)+(calmo?0:Math.max(0,1-d*5)*(sta?6:14)))}px "Jersey 10",sans-serif`;g.textAlign='center';g.lineWidth=3;g.lineJoin='round';g.strokeStyle=INK;g.fillStyle='#ffd23f';g.globalAlpha=z;const tx=lav.fr?'+1 albero':lav.po?'+1 nido':sta?'+1 canna':'+20%';const ex=sta?96:104;g.strokeText(tx,ex,30-sy);g.fillText(tx,ex,30-sy);g.globalAlpha=1;
  if(!calmo&&d<.16){g.fillStyle=`rgba(255,255,255,${.75*(1-d/.16)})`;g.fillRect(0,0,LW,LH)}}
 if(dopo&&!lav.fatto){lav.fatto=true;suono(392,523,659,784,1047);$('ctit').textContent=titolo;if(!calmo){$('ctit').className='';void $('ctit').offsetWidth;$('ctit').className='salta'}
  if(lav.fr){$('cnome').textContent=FRUTTETI[sta].n;$('cinfo').textContent=`Livello ${sta+1} su ${MAXALBERI}. Ora hai ${sta+1} alberi, e tutti gli altri prodotti valgono di più!`}
  else if(lav.po){$('cnome').textContent=POLLAI[sta].n;$('cinfo').textContent=`Livello ${sta+1} su ${MAXNIDI}. Ora hai ${sta+1} nidi, e ortaggi e pesci valgono di più!`}
  else if(sta){$('cnome').textContent=STAGNI[sta].n;$('cinfo').textContent=`Livello ${sta+1} su ${MAXCANNE}. Ora hai ${sta+1} canne da pesca, e gli ortaggi valgono di più!`}
  else $('cnome').textContent=RIPARAZIONI[lav.L-1][3],$('cinfo').textContent=`Riparazioni: ${lav.L} su 12. Tutto quello che vendi ora vale il 20% in più.`+(lav.L==CASA_STAGNO?S.st.visto?' Lo stagno è di nuovo aperto!':' E lì vicino hai scoperto qualcosa...':lav.L==CASA_POLLAIO&&haPollaio(S)?S.po.visto?' Il pollaio è di nuovo aperto!':' E hai scoperto un vecchio pollaio!':lav.L==CASA_FRUTTETO&&haFrutteto(S)?S.fr.visto?' Il frutteto è di nuovo aperto!':' E dietro alla casa hai scoperto un frutteto!':'')+(lav.L>11?' Ora puoi fare il prestigio!':'')}
 requestAnimationFrame(lavora)}
// ---------- prestigio: i semi d'oro saltano sul carretto e si parte, passa una notte, si arriva al nuovo podere. La partita è già salvata prima di cominciare
const VH=118,PARTE=1.7,ARRIVA=5,STRADA=620;let via_=null;
const CARRO_V=ruota=>{const o=new Px(38,20);o.rect(1,5,28,7,'#a56a38').rect(1,5,28,2,'#c98a50').rect(1,11,28,1,'#7a4a28').rect(29,8,8,2,'#7a4a28');for(let x=6;x<28;x+=6)o.rect(x,5,1,7,'#7a4a28');for(const x of [8,22]){o.disc(x,14,4,'#5d3a1e');o.disc(x,14,2,'#c98a50');if(ruota)o.rect(x-3,14,7,1,'#5d3a1e').rect(x,11,1,7,'#5d3a1e');else for(let i=-2;i<3;i++){o.set(x+i,14+i,'#5d3a1e');o.set(x+i,14-i,'#5d3a1e')}}return o.outline()};
const SEME_V=new Px(7,8).map(['..yy.','.ywyy','.wyyY','yyyyY','.yYY.'],{y:'#ffd23f',w:'#fff6c2',Y:'#d99a2b'},1,1).outline();
function viaggio(semi,sale){$('vpod').hidden=true;via_={semi,sale,t0:performance.now()+(calmo?-9e3:150),nota:-1,passo:-1,fatto:false,amici:Object.keys(SPECIALI).filter(k=>S.perm[k])};
 $('vtit').textContent='Si parte!';$('vnome').textContent="I semi d'oro vengono con te";$('vinfo').textContent='Saluta la vecchia casa...';$('vok').ariaLabel='Salta il viaggio';$('viaggio').showModal();muovi()}
function muovi(){const w=via_;if(!w||!$('viaggio').open){via_=null;return}
 const t=(performance.now()-w.t0)/1000,c=$('vtela'),k=Math.max(3,Math.ceil(c.clientWidth*(devicePixelRatio||1)/LW));if(c.width!=LW*k){c.width=LW*k;c.height=VH*k}
 const g=c.getContext('2d'),u=Math.max(0,Math.min(1,(t-PARTE)/(ARRIVA-PARTE))),liscio=u*u*(3-2*u),cam=Math.round(STRADA*liscio),nuovo=u>.5,f=nuovo?0:2,d=t-ARRIVA,arrivo=d>0,cammina=u>0&&u<1;
 g.setTransform(k,0,0,k,0,0);g.imageSmoothingEnabled=false;
 g.drawImage(img('lci'+f,()=>cielo(CIELO[f])),0,0);
 // notte in mezzo al viaggio: sole che scende, stelle e luna, poi di nuovo giorno
 const buio=Math.max(0,1-Math.abs(u-.5)/.3),nt=buio*buio*(3-2*buio);
 if(u<.5){const o=img('solev',()=>{const p=new Px(20,20);p.disc(10,10,8,'#ffd860');p.disc(9,9,5,'#fff0a8');return p});g.drawImage(o,100,8+Math.round(u*150))}
 const fondo=()=>{const o=img('bgc'+f,()=>sfondo(f,130));for(let i=Math.floor(cam/144)-1;i<=Math.floor(cam/144)+1;i++){const X=i*144-cam;if(X>LW||X<-144)continue;g.save();if(i&1){g.translate(X*2+144,0);g.scale(-1,1)}g.drawImage(o,X,-12);g.restore()}
  g.fillStyle=f?'#ecd08c':'#b99b62';g.fillRect(0,101,LW,11);g.fillStyle=f?'#d2b16a':'#a08350';g.fillRect(0,111,LW,1);for(let i=0;i<12;i++){const x=((i*37-cam)%170+170)%170-10;g.fillRect(x,103+i*5%8,3,1)}};
 fondo();
 g.drawImage(img('h12',()=>house(12)),2-cam,24);g.drawImage(img('h0',()=>house(0)),46+STRADA-cam,24);
 if(nt>0){g.fillStyle=`rgba(14,18,58,${.74*nt})`;g.fillRect(0,0,LW,VH);g.fillStyle=`rgba(255,250,215,${nt})`;for(let i=0;i<26;i++)g.fillRect(rnd(i,3)*LW|0,rnd(i,9)*36|0,i%5?1:2,i%5?1:2);g.globalAlpha=nt;g.drawImage(img('luna',()=>LUNA),Math.round(100-(u-.2)*110),10);g.globalAlpha=1}
 if(arrivo){const a=calmo?.3:d*.6;g.fillStyle=`rgba(255,226,110,${Math.min(1,d*3)*.34})`;for(let i=0;i<10;i++){const A=a+i*Math.PI/5;g.beginPath();g.moveTo(56,84);g.lineTo(56+Math.cos(A)*150,84+Math.sin(A)*150);g.lineTo(56+Math.cos(A+.28)*150,84+Math.sin(A+.28)*150);g.fill()}}
 // carretto, contadino e animali speciali: restano al centro mentre scorre il paesaggio, poi si spostano a sinistra
 const sx=Math.round(44-34*liscio),su=cammina?Math.floor(t*9)%2:0,N=Math.min(12,Math.max(1,w.semi)),SY=93;
 const sali=q=>[sx+5+q%6*4,SY-1-(q/6|0)*3];
 for(let i=0;i<N;i++){const q=calmo?2:(t-.1-i*(1/N))/.55;if(q<1)continue;const [x,y]=sali(i);if(!arrivo||calmo)g.drawImage(SEME_V.img(),x,y-su)}
 w.amici.forEach((a,i)=>{const posa=cammina?(Math.floor(t*7+i)%2?'a':'b'):'fermo',o=img('sp'+a+posa,()=>animaleG(a,posa)),x=sx+4+i*23,h=arrivo&&!calmo?Math.round(Math.abs(Math.sin(d*7+i))*6*Math.exp(-d*.5)):0;w.dis=w.dis||[];w.dis[i]=()=>g.drawImage(o,x-(o.width>>1),117-o.height-h)});
 g.drawImage(img('carv'+su,()=>CARRO_V(su)),sx,SY-1);
 const posa=cammina?(Math.floor(t*8)%2?'p1':'p2'):arrivo?'r':'',salto=arrivo&&!calmo?Math.round(Math.abs(Math.sin(d*8))*8*Math.exp(-d*.7)):0,ff=arrivo?0:2;
 g.drawImage(img(`m${ff}0${posa}`,()=>man(ff,0,posa)),sx+33,76-salto);for(const h of w.dis||[])h();
 // i semi volano dalla casa al carretto
 if(!calmo&&t<PARTE)for(let i=0;i<N;i++){const q=(t-.1-i/N)/.55;if(q<0||q>=1)continue;const [x,y]=sali(i),x0=14+rnd(i,5)*62,y0=50+rnd(i,6)*40;g.drawImage(SEME_V.img(),Math.round(x0+(x-x0)*q),Math.round(y0+(y-y0)*q-Math.sin(q*Math.PI)*36));if(i>w.nota&&q>.8){w.nota=i;if(i%2==0)suono(523+i*45)}}
 // all'arrivo i semi escono dal carretto e girano attorno al contadino
 if(arrivo&&!calmo){for(let i=0;i<N;i++){const q=Math.min(1,d*2.4),A=i/N*Math.PI*2+d*1.3,[x,y]=sali(i),X=sx+45+Math.cos(A)*34,Y=78+Math.sin(A)*24;g.drawImage(SEME_V.img(),Math.round(x+(X-x)*q),Math.round(y+(Y-y)*q))}
  const col=['#ffd23f','#fff6c2','#74c04a','#e8392c'];for(let i=0;i<46;i++){const X=56+(rnd(i,71)-.5)*200*d,Y=70+(-60-rnd(i,72)*100)*d+140*d*d;if(Y>VH)continue;g.fillStyle=col[i%4];g.fillRect(Math.round(X),Math.round(Y),i%3?2:3,i%3?2:3)}}
 if(arrivo){g.font=`${Math.round(22+(calmo?0:Math.max(0,1-d*4)*14))}px "Jersey 10",sans-serif`;g.textAlign='center';g.lineWidth=3;g.lineJoin='round';g.strokeStyle=INK;g.fillStyle='#ffd23f';const tx=S.gold<1e3?`+${num(S.gold*10)}%`:'x'+num(1+S.gold/10);g.strokeText(tx,LW/2,20);g.fillText(tx,LW/2,20);if(!calmo&&d<.16){g.fillStyle=`rgba(255,255,255,${.75*(1-d/.16)})`;g.fillRect(0,0,LW,VH)}}
 if(cammina){const n=Math.floor(t*2);if(n!=w.passo){w.passo=n;suono([392,440,523,587,523,440,392,330][n%8])}if($('vtit').textContent!='In viaggio...'){$('vtit').textContent='In viaggio...';$('vnome').textContent='Verso il nuovo podere';$('vinfo').textContent='Dietro le colline c\'è una casa da rimettere a posto.'}}
 if(arrivo&&!w.fatto){w.fatto=true;suono(523,659,784,1047);$('vtit').textContent='Nuovo podere!';if(!calmo){$('vtit').className='';void $('vtit').offsetWidth;$('vtit').className='salta'}
  $('vnome').textContent=`+${num(w.semi)} ${NOMI_SEMI(w.semi)}`;$('vinfo').textContent=(S.gold<1e3?`Ora i tuoi prodotti valgono il ${num(S.gold*10)}% in più.`:`Ora i tuoi prodotti valgono x${num(1+S.gold/10)}.`)+(S.runs==1?' E hai il carretto! In Prestigio ora c\'è l\'albero: pianta lì i tuoi semi.':S.runs==PODERI_POLLAIO?` E alla riparazione ${CASA_POLLAIO} si aprirà il pollaio!`:S.runs==PODERI_FRUTTETO?` E alla riparazione ${CASA_FRUTTETO} si aprirà il frutteto!`:'');arrivoPod(w.sale);$('vok').ariaLabel='Chiudi'}
 requestAnimationFrame(muovi)}
// all'arrivo: il bonus del podere scelto e, se c'è, il grado appena salito
function arrivoPod(sale){const k=S.pod.k,C=CARATTERI[k],v=$('vpod');v.replaceChildren();v.hidden=!C;if(!C)return;const r1=el('div'),t1=el('span');t1.append(el('b','',C.n),el('span','psu',suP(k,voltaP(S,k))));{const m=presiP().length;if(m>1)t1.append(el('small','',`Ora hai ${m} bonus che si sommano`))}r1.append(icona(paesaggio(k)),t1);v.append(r1);const K=MESTIERI[C.z];if(!K)return;const g=grado(S,C.z),r2=el('div'),t2=el('span');t2.append(el('b','',g<GRADI_MAX||sale?`${K.n}, grado ${g}`:K.n+', grado massimo'),tacche(g,sale));if(sale)t2.append(el('small','',K.g[g-1]));r2.append(icona(figM(C.z,g)),t2);v.append(r2)}
$('vok').onclick=()=>{if(via_&&!via_.fatto){via_.t0=performance.now()-ARRIVA*1000;return}$('viaggio').close();suono(587,784)};
$('cok').onclick=()=>{$('lavori').close();suono(587,784)};
let dopoNovita=null,poiNovita=null; // dopoNovita: cosa fa il pulsante; poiNovita: cosa succede quando si chiude
function novita({foto=[],arrivo=null,cosa,info,titolo='Congratulazioni!',tasto='Vai',acqua=false,fai=null,poi=null,extra=null}){$('nextra').replaceChildren(...(extra||[]));$('nextra').hidden=!extra;$('nfoto').replaceChildren(...foto.map(([px,z])=>{const k=icona(px);k.style.width=k.width*z+'px';return k}));$('nfoto').className=acqua?'acqua':'';$('nfoto').hidden=!!arrivo;$('cnov').hidden=!arrivo;
 $('ntit').textContent=titolo;$('ncosa').textContent=cosa;$('ninfo').textContent=info.replace(/(\d)-(\d)/g,'$1-\u2060$2');$('nok').textContent=tasto;$('nok').hidden=!fai;dopoNovita=fai;poiNovita=poi;$('novita').scrollTop=0;$('novita').showModal();if(arrivo){nov={...arrivo,f:fase(),t0:performance.now()+(calmo?-9e3:120),fatto:false,colpo:-1};entrata()}}
// ---------- arrivo di un ortaggio o di un pesce nuovo: una scena diversa per ognuno
// [frase, modo di arrivare, colori, ingrandimento]
let nov=null;const ARRIVO=1; // secondi
const ARRIVI={orto:[['Croccante!','spunta',['#ff8c2e','#74c04a'],4],['Rosso e succoso!','spunta',['#e8392c','#ff8a7a','#74c04a'],4],['Arriva rotolando!','rotola',['#74c04a','#b9e87a'],4.4],['Dolcissime!','girotondo',['#e8392c','#ff9fb8','#ffffff'],4],['Pop pop pop!','razzo',['#ffd23f','#fff6da','#ffffff'],3.9],['È gigantesca!','tonfo',['#ff8c2e','#cf5c16','#ffd23f'],5]],
 stagno:[['Primo pesce!','salto',['#b9cbd8','#ffffff'],3],['Che salto!','salto',['#c98a3a','#f0cf86'],3.2],['Guizzante!','saltelli',['#ef8f86','#7d9a5c'],3.2],['Velocissimo!','scatto',['#b5d46a','#4f8a4a'],2.8],['Che baffi!','bolle',['#b9b4cc','#d9f3fd'],3.2],['Pesce leggendario!','tiro',['#ffcf3f','#fff6c2','#ffffff'],3.1]],
 pollaio:[['Coccodè!','spunta',['#fffdf6','#f2cf5b'],3],['Bella rossa!','rotola',['#c9713a','#f0b99a'],3],['Uova azzurre!','razzo',['#8fa9c9','#a9dcea'],3],['Elegantissima!','girotondo',['#8a5236','#fff6da'],3],['Che ciuffo!','spunta',['#ecd3a0','#8a6236'],3.1],['Una vera regina!','tonfo',['#ffd23f','#fff0a8','#ffffff'],3.4]],
 frutteto:[['Una tira l\'altra!','spunta',['#e2263a','#ff9aa6'],4],['Che profumo!','razzo',['#ffdf3a','#fffbd0'],4.2],['Che dolci!','girotondo',['#8a4fc4','#d3aef2'],4.2],['Succosa!','rotola',['#ff9a26','#ffd996'],4.2],['Croccantissima!','spunta',['#e8382c','#ffb3a0','#74c04a'],4.2],['Il re dei frutti!','tonfo',['#d62a5c','#ffd23f','#ffffff'],4.8]]};
function entrata(){if(!nov||!$('novita').open||$('cnov').hidden){nov=null;return}
 const t=(performance.now()-nov.t0)/1000,c=$('cnov'),k=Math.max(3,Math.ceil(c.clientWidth*(devicePixelRatio||1)/LW));if(c.width!=LW*k){c.width=LW*k;c.height=LH*k}
 const g=c.getContext('2d'),{z:zona,i,f}=nov,[frase,modo,col,zoom]=ARRIVI[zona][i],mare=zona=='stagno',dopo=t>ARRIVO,d=t-ARRIVO,u=Math.max(0,Math.min(1,mare?t/ARRIVO:(t-.4)/(ARRIVO-.4)));
 const trema=calmo?0:dopo&&d<.25?Math.round(Math.sin(d*85)*(modo=='tonfo'||modo=='tiro'?3:1.5)*(1-d*4)):modo=='tiro'&&!dopo?Math.round(Math.sin(t*60)):0;
 g.setTransform(k,0,0,k,0,0);g.imageSmoothingEnabled=false;g.drawImage(img('lci'+f,()=>cielo(CIELO[f])),0,0);
 g.drawImage(img('bgn'+f,()=>sfondo(f,140)),trema,-26);if(trema)g.drawImage(img('bgn'+f,()=>sfondo(f,140)),0,-26);
 const cx=mare?84:72,cy=mare?46:52,suolo=78;
 if(dopo){const a=calmo?.3:t*.8,z=Math.min(1,d*4)*.45;g.fillStyle=`rgba(255,240,150,${z})`;for(let j=0;j<10;j++){const A=a+j*Math.PI/5;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(A)*140,cy+Math.sin(A)*140);g.lineTo(cx+Math.cos(A+.28)*140,cy+Math.sin(A+.28)*140);g.fill()}}
 // disegna una figura ingrandita: x,y è il punto d'appoggio (il centro per i pesci)
 const fig=(o,x,y,s,gira=0,sch=0,spec=false)=>{g.save();g.translate(x,y);if(!mare&&gira){g.translate(0,-o.height*s/2);g.rotate(gira);g.translate(0,o.height*s/2)}else if(gira)g.rotate(gira);g.scale((spec?-1:1)*s*(1-sch),s*(1+sch));g.drawImage(o,-o.width/2,mare?-o.height/2:-o.height);g.restore()};
 const molla=v=>v<=0?0:v>=1?1:1+2.7*(v-1)**3+1.7*(v-1)**2; // cresce, supera un poco e torna
 const e=calmo||!dopo?0:Math.exp(-d*6)*Math.sin(d*24)*(modo=='tonfo'?-.28:.16),bob=calmo||!dopo?0:Math.sin(d*4);
 if(!mare){
  g.save();g.translate(cx-32+trema,suolo-11);g.scale(2,1.35);g.drawImage(img('t'+(f==0),()=>tile(f==0)),0,0);g.restore();
  const giu=t>0&&t<.45&&t*7%1>.5,colpo=Math.floor(t*7);if(giu&&colpo!=nov.colpo){nov.colpo=colpo;suono(180+colpo*40,120)}
  const posa=t<.45?(giu?'z2':'z1'):dopo?'r':'',dy=dopo&&!calmo&&d<2?Math.round(Math.abs(Math.sin(d*8))*8*Math.exp(-d*.7)):0;
  g.drawImage(img(`m${f}0${posa}`,()=>man(f,0,posa)),2+trema,60-dy);
  const po=zona=='pollaio',fr=zona=='frutteto',G=fr?img('fu'+i,()=>frutta(i)):po?img('ga'+i,()=>gallina(i)):img(`c${i}2`,()=>crop(i,2));let x=cx,y=suolo+4,s=zoom,gira=0;
  if(!dopo){
   if(t<.45||modo=='spunta'&&u<.25||modo=='girotondo'&&u<.25){if(t>.12){const st=t<.3?0:1;fig(fr?img(`al${i}${st}0`,()=>alberoF(i,st)):po?img('uo'+i,()=>UOVO(i)):img(`c${i}${st}`,()=>crop(i,st)),cx,y,(fr?1+st*.2:po?2+st:2.6)*molla((t-(st?.3:.12))/.14))}s=0}
   else if(modo=='spunta'||modo=='girotondo')s=zoom*molla((u-.25)/.75);
   else if(modo=='rotola'){x=cx+(1-u)*105;gira=(1-u)*8;y-=Math.abs(Math.sin(u*Math.PI*2.5))*16*(1-u)}
   else if(modo=='razzo'){y=suolo+4-Math.sin(u*Math.PI)*46;s=zoom*Math.min(1,.4+u*1.4);gira=Math.sin(u*Math.PI*2)*.25}
   else if(modo=='tonfo'){y=suolo+4-(1-u*u)*110;const q=Math.round(4+u*22);g.fillStyle='rgba(43,28,16,.35)';g.fillRect(cx-q,suolo+1,q*2,4)}}
  const M=po?img('uo'+i,()=>UOVO(i)):G,mini=(j,q)=>{const vx=j%2?30+rnd(j,81)*34:-10-rnd(j,81)*20,T=.55+rnd(j,82)*.2,arrivo=suolo+9+j%3*3;let X=cx+vx*Math.min(q/T,1)+(q>T?vx*.25*Math.min(1,(q-T)/.4):0),Y=q<T?cy-10+(arrivo-cy+10)*(q/T)**2-Math.sin(q/T*Math.PI)*34:q<T+.4?arrivo-Math.sin((q-T)/.4*Math.PI)*9:arrivo;fig(M,Math.round(X),Math.round(Y),1,q<T?q*9*(j%2?1:-1):0)};
  const giro=davanti=>{for(let j=0;j<8;j++){const A=(calmo?0:t*2.4)+j*Math.PI/4;if(Math.sin(A)>0!=davanti)continue;const r=Math.min(1,dopo?.7+d*2:u*.7);fig(M,cx+Math.cos(A)*37*r,suolo-10+Math.sin(A)*11,1.1)}};
  if(modo=='girotondo'&&u>.3)giro(false);
  if(s>0)fig(G,x+trema,y,s*(1+bob*.015),gira,e);
  if(modo=='girotondo'&&u>.3)giro(true);else if(dopo)for(let j=0;j<8;j++)mini(j,calmo?9:d*1.25);
 }else{
  const S0=57,O=img('pe'+i,()=>pesce(i)),acqua=a=>{g.globalAlpha=a;g.fillStyle='#4aa3d2';g.fillRect(0,S0,LW,LH);g.globalAlpha=1;g.fillStyle='#2f78a8';g.fillRect(0,S0,LW,1);g.fillStyle='#a9dcf2';for(let j=0;j<16;j++)g.fillRect(Math.round((rnd(j,91)*150+(calmo?0:t*(5+j%4*3)))%150)-8,S0+3+j*2,4+j%4*2,1)};
  acqua(1);let x=cx,y=cy,gira=0,spec=true;const P=Math.PI; // i pesci sono disegnati verso destra: di solito guardano il contadino
  if(!dopo){if(modo=='salto'){x=138-54*u;y=82-Math.sin(u*P*.72)*(82-cy)*1.29+(u>.72?(u-.72)*20:0);gira=(.5-u)*1.3}
   else if(modo=='saltelli'){const n=u*3,q=n%1;x=140-56*u;y=n<2.5?S0+16-Math.sin(q*P)*36:S0+16-Math.min(1,(n-2.5)*2)*(S0+16-cy);if(n>=2&&n<2.5)y=S0+16-Math.sin(q*P)*(S0+16-cy);if(n>=2.5)y=cy;gira=Math.cos(q*P)*.6}
   else if(modo=='scatto'){if(u<.5){x=190-u*2*270;y=S0+8}else{spec=false;x=-60+(u-.5)*2*(cx+60);y=S0+8-(u-.5)*2*(S0+8-cy)}g.fillStyle='#e6f7ff';for(let j=0;j<8;j++)g.fillRect(Math.round(x+(spec?1:-1)*(24+j*7)),Math.round(y-10+j*3%20),9,1)}
   else if(modo=='bolle'){y=100-(100-cy)*molla(u);gira=Math.sin(u*14)*.12}
   else if(modo=='tiro'){y=u<.65?86+Math.sin(t*38)*3:86-(86-cy)*molla((u-.65)/.35);x=cx+Math.sin(t*30)*(u<.65?5:0);gira=u<.65?.25:.5*(1-u)}}
  else if(modo=='scatto')spec=false;
  fig(O,Math.round(x)+trema,y+(dopo?bob*1.5:0),zoom,gira+(dopo&&!calmo?Math.sin(d*3)*.05:0),e,spec);
  if(!dopo)acqua(.62);
  // pontile e contadino con la canna
  g.fillStyle='#5a341c';g.fillRect(6,74,3,18);g.fillRect(28,74,3,18);g.fillStyle='#b98248';g.fillRect(0,70,36,6);g.fillStyle='#d9a665';g.fillRect(0,70,36,1);
  const tira=modo=='tiro'&&!dopo,posa=dopo?'rf':'f',dy=dopo&&!calmo&&d<2?Math.round(Math.abs(Math.sin(d*8))*7*Math.exp(-d*.7)):0,px=tira?Math.round(Math.sin(t*45)):0;
  g.drawImage(img(`m${f}0${posa}`,()=>man(f,0,posa)),2+px,41-dy);
  if(tira)riga2(g,30+px,42,x-22,y,'#ffffff');
  if(!calmo){const sp=(q,X,n,v)=>{if(q<0||q>.7)return;g.fillStyle='#e6f7ff';for(let j=0;j<n;j++){const Y=S0-(v*(.5+rnd(j,95)))*q+190*q*q;if(Y<S0+2)g.fillRect(Math.round(X+(rnd(j,96)-.5)*130*q),Math.round(Y),j%3?1:2,2)}};
   const tuffi={salto:[[.12,126]],saltelli:[[.02,136],[.33,120],[.66,104]],scatto:[[.05,120],[.5,10],[.75,50]],bolle:[[.55,cx]],tiro:[[.1,cx],[.35,cx],[.75,cx]]}[modo];for(const [a,X] of tuffi)sp(t-a,X,modo=='tiro'?26:14,modo=='tiro'?90:62);
   tuffi.forEach(([a],j)=>{if(t>a&&nov.colpo<j){nov.colpo=j;suono(420-j*60,300)}});
   if(modo=='bolle')for(let j=0;j<12;j++){const q=(t*1.3+rnd(j,97))%1,X=cx-26+rnd(j,98)*52,r=1+j%3;g.fillStyle='#d9f3fd';g.fillRect(Math.round(X+Math.sin(q*9)*2),Math.round(LH-q*(dopo?34:60)),r,r)}
   if(dopo)for(let j=0;j<4;j++){const q=(d*1.1-.1-j*.28)/.75;if(q<0||q>1)continue;const X=48+j*22+q*16,Y=S0+30-Math.sin(q*P)*22;fig(O,X,Y,1,(q-.5)*2)}}
 }
 if(!calmo&&dopo){for(let j=0;j<48;j++){const y=cy-(45+rnd(j,72)*110)*d+150*d*d;if(y>LH)continue;g.fillStyle=col[j%col.length];const q=j%3?2:3;g.fillRect(Math.round(cx+(rnd(j,71)-.5)*210*d),Math.round(y),q,q)}
  if(d<.14){g.fillStyle=`rgba(255,255,255,${.75*(1-d/.14)})`;g.fillRect(0,0,LW,LH)}}
 if(dopo){const q=calmo?1:molla(d*5);g.font=`${Math.max(1,Math.round(18*q))}px "Jersey 10",sans-serif`;g.textAlign='center';g.lineWidth=3;g.lineJoin='round';g.strokeStyle=INK;g.fillStyle='#ffd23f';g.strokeText(frase,67,15);g.fillText(frase,67,15);
  if(!nov.fatto){nov.fatto=true;suono(...(modo=='tonfo'?[110,70,523,784,1047]:modo=='tiro'?[523,659,784,1047,1319]:[523,659,784,1047]))}}
 requestAnimationFrame(entrata)}

const esteso=t=>t.replace(/([\d,]+)([ms])/g,(x,n,u)=>`${n} ${u=='m'?n=='1'?'minuto':'minuti':n=='1'?'secondo':'secondi'}`).replace(/(minut[oi])\s/,'$1 e ');
// un prodotto si presenta una volta sola, la prima in assoluto; quando si risblocca dopo un prestigio basta un avviso. S.arr: quanti ne sono già arrivati in ogni zona
const arriva=(z,o)=>{const {i}=o.arrivo,gia=S.arr[z]>i;S.arr[z]=Math.max(S.arr[z],i+1);salva();if(gia)messaggio(`${o.cosa} ${o.info.match(/Valore: .*? monete\./)[0]}`);else{respiro(25);novita(o)}};
const festeggia=i=>arriva('o',{arrivo:{z:'orto',i},cosa:`Ora puoi piantare ${COLTURE[i].art}!`,info:`Tempo: ${esteso(fascia(i))}. Valore: ${soldi(prezzo(S,i))} monete.${i==4?' Seminane una fila e poi torna alle fragole: così hai sempre qualcosa da raccogliere!':S.unl>3?' Anche gli ortaggi che avevi già ora valgono di più!':''}`});
const chiudiN=f=>{const p=poiNovita;dopoNovita=poiNovita=null;$('novita').close();suono(587,784);f?.();p?.()};
$('nok').onclick=()=>chiudiN(dopoNovita);$('nx').onclick=()=>chiudiN();
$('rok').onclick=()=>{$('ritorno').close();suono(880,1175)};
$('chiudi').onclick=()=>$('foglio').close();
$('foglio').onclick=e=>{if(e.target==$('foglio'))$('foglio').close()};
$('bvendi').onclick=()=>{vendi();aggiorna();salva()};

// ========== STAGNO ==========
const salti=[],pescatore={fino:0,posa:'f',x:38,meta:38};
// chi pesca si sposta lungo la riva, accanto alla postazione toccata
const vai=i=>pescatore.meta=[pescatore.x<62?38:86,38,86][i%3];
let pastura=0;
const lancia=i=>{if(S.st.canne[i])return;const n=Date.now(),k=pastura?1-pPast(S):1;if(pastura){pastura--;if(zona=='stagno'){const [x,y]=POSTI[i];for(let j=0;j<9;j++)lancia1({x:x+caso(-8,8),y:y-12,vy:12,g:70,d:.45,c:j%2?'#e8b23a':'#a8703a'});potere('past','stagno',x,y+6,30,22,'')}}S.st.canne[i]={c:S.st.sel,s:n,e:n+durataP(S,S.st.sel)*k*1000/(1+effetto(S,'abbocca')),r:sorteR(S.st.sel)}};
function tira(i,mano){const st=S.st,p=st.canne[i],n=Date.now();if(!p||n<p.e)return;
 const tg=taglia(S),due=Math.random()<pAmo(S)?2:1,volo=mano&&n-p.e<=finestra(S)*1000,x5=Math.random()<PERM.pesca5.passo*(S.perm.pesca5||0),r=p.r||0,v=Math.round(prezzoP(S,p.c)*bonusM('s',p.c,mano)*moltV('s',p.c)*RARI[r].m*(tg==5?valG(S):tg)*due*(volo?bonusVolo(S):1)*(x5?5:1)),m=maestriaP(S,p.c);
 if(r)trovaR('s',p.c,r,v,mano);st.cesto+=v;if(S.perm.tarta)st.perla=(st.perla||0)+v*SPECIALI.tarta.passo*S.perm.tarta;if(volo&&S.st.up.past)pastura=Math.min(6,pastura+1);st.cnt[p.c]+=due;if(tg==5)S.alb.gig++;if(volo)S.alb.volo++;segnaR('s',p.c,due);puntiF('s',p.c,due,mano);st.canne[i]=null;let detto=false;
 if(zona=='stagno'){const [x,y]=POSTI[i];schizzo(x,y,['#e6f7ff','#a9dcf2','#7cc6e6'],tg==5?26:12,tg==5?1.6:1);if(tg==5&&S.st.up.rich)detto=potere('rich','stagno',x,y+6,34,26,'+'+num(v),mano);else if(due>1)detto=potere('amo','stagno',x,y+6,34,26,'+'+num(v),mano);for(let j=0;j<2;j++)lancia1({x,y,t:n+j*140,d:.8,anello:13,c:'#d9f3fd'});if(tg>1)for(let j=0;j<6;j++)lancia1({x,y:y-8,vx:caso(-40,40),vy:caso(-50,-15),g:60,d:.9,o:segno('stella')});if(r)scintille(x,y-6,r);salti.push({c:p.c,r,t:n,x,y,tg,mano});if(due>1)salti.push({c:p.c,r:0,t:n+120,x:x+(x>72?-14:14),y,tg:1,mano});if(salti.length>8)salti.shift();if(x5||r){if(x5)for(const q of [-1.5,-.5,.5,1.5])lancia1({x:x+q*7,y:y-6,vx:q*26,vy:-88+Math.abs(q)*8,g:120,d:1.2,o:figR('s',p.c,r),giro:q>0?3:-3});if(x5)for(let j=0;j<10;j++){const a=j/5*Math.PI;lancia1({x,y:y-10,vx:Math.cos(a)*46,vy:Math.sin(a)*34-12,g:30,d:1,o:segno('stella')})}
   const e=fluttua(Math.max(17,Math.min(83,x/1.44)),(y-14)*scala(),'+'+num(v),r?'cinque r'+r:'cinque');e.dataset.t=r?etichettaR(r,x5):(tg==5?'Gigante ':due>1?'Doppio ':tg==2?'Grande ':volo?'Al volo ':'')+'x5!';if(e.textContent.length>4)e.classList.add('lungo')}
  else if(!detto)fluttua(x/1.44,(y-14)*scala(),(tg==5?'Gigante! ':due>1?'Due pesci! ':tg==2?'Grande! ':volo?'Al volo! ':'')+'+'+num(v),tg>1||due>1||volo?'oro':'')}
 if(maestriaP(S,p.c)>m){suono(523,659,784,1047);messaggio(`${prodM('s',p.c).n}: traguardo raggiunto, ora vale di più!`)}
 return{tg,volo,x5}}
function toccaSt(i){const st=S.st,p=st.canne[i],n=Date.now();
 if(ban){vai(i);pescatore.posa='rf';pescatore.fino=n+300;prendiB(i);return}
 vai(i);if(!p){lancia(i);pescatore.posa='z1f';pescatore.fino=n+350;suono(300,240)}
 else if(n>=p.e){const q=tira(i,true);pescatore.posa='rf';pescatore.fino=n+900;q.x5?suono(587,784,988,1175,1568):q.tg==5?suono(523,659,784,1047,1319):q.volo||q.tg>1?suono(587,784,988):suono(587,784)}
 else messaggio(`${prodM('s',p.c).n}: non ha ancora abboccato, aspetta che il galleggiante affondi.`);
 aggiorna()}
const costoStagno=()=>S.st.canne.length<MAXCANNE?COSTI_CANNE[S.st.canne.length]:1/0;
function aiutoSt(){if(ban)return ban.presi?`Banco di pesci: ${ban.presi} su ${ban.N}!`:'Un banco di pesci! Tocca tutte le canne, in fretta!';const st=S.st,n=Date.now(),tot=st.cnt.reduce((a,b)=>a+b,0),ab=st.canne.some(p=>p&&n>=p.e);
 if(tot<3)return !ab&&st.canne.some(p=>!p)?'Tocca la postazione per lanciare la lenza.':ab?'Abbocca! Tocca subito per il bonus al volo!':'Aspetta che il galleggiante affondi...';
 const nc=costoStagno(),np=st.unl<PESCI.length?PESCI[st.unl].sblocco:1/0;
 if(np<=nc&&np<1/0)return S.coins>=np?`Puoi sbloccare: ${PESCI[st.unl].n}! Tocca il pesce qui sotto.`:`Prossimo pesce, ${PESCI[st.unl].n}: ${suDi(np)}`;
 if(nc<1/0)return S.coins>=nc?'Puoi ampliare lo stagno e avere una canna in più!':`Stagno più grande: ${suDi(nc)} monete`;
 return 'Tira su il pesce appena abbocca: vale di più!'}

// aiutanti: la lontra tira su, il ranocchio rilancia
const CUCCIA={lontra:{x:88,y:152},rana:{x:72,y:187+PRATO}},bestieSt={},contaSt={};
function azzeraSt(){for(const k in CUCCIA){bestieSt[k]={...CUCCIA[k],i:null};contaSt[k]=0}if(S.st.up.rana)contaSt.rana=-passoAiuto(S,S.st.up.rana)/2;salti.length=0}
const metaSt=(k,i)=>k=='lontra'?{x:POSTI[i][0]+(i%3==2?-12:12),y:POSTI[i][1]+6}:{x:POSTI[i][0]-7,y:POSTI[i][1]+17};
function turnoSt(k,n,d){const l=S.st.up[k];if(!l||riposa(k,bestieSt[k],contaSt))return;const o=passoAiuto(S,l)/(1+effetto(S,'aiuti')),b=bestieSt[k],C=S.st.canne;b.o=o;contaSt[k]+=d;
 const ok=(i,t)=>k=='lontra'?!!C[i]&&t>=C[i].e:!C[i],cerca=t=>piuVicino(b,C.length,i=>ok(i,t),i=>POSTI[i],'stagno');
 if(contaSt[k]>=o){let q=Math.min(6,Math.floor(contaSt[k]/o));contaSt[k]=q>5?0:contaSt[k]%o;
  while(q--){const i=b.i!=null&&!b.fatto&&b.i<C.length&&ok(b.i,n)?b.i:cerca(n);if(i<0){b.i=null;return}k=='lontra'?tira(i,false):lancia(i);b.att=Date.now();b.i=i;b.fatto=true;b.lav=Date.now()+gesto(b,650)}}
 else if(o-contaSt[k]<1.4&&(b.i==null||b.fatto)&&!(b.lav>Date.now())){const i=cerca(n+(o-contaSt[k])*1000);if(i>=0){b.i=i;b.fatto=false}}}
function bestiolaSt(k,g,T){if(!S.st.up[k])return;const b=bestieSt[k],dt=Math.min(.1,(T-(b.ora||T))/1000);b.ora=T;let posa='fermo',su=0;
 const libero=b.i==null||b.fatto&&T>b.lav,m=libero?CUCCIA[k]:metaSt(k,b.i),dx=m.x-b.x,dy=m.y-b.y,l=Math.hypot(dx,dy),v=(libero?28:Math.max(70,l*2.5)*corsa(b))*dt;
 if(calmo){b.x=CUCCIA[k].x;b.y=CUCCIA[k].y}
 else if(l>.01){if(l<=v){b.x=m.x;b.y=m.y}else{b.x+=dx/l*v;b.y+=dy/l*v}if(Math.abs(dx)>1)b.sin=dx<0;const q=T%360/360;posa=q<.5?'a':'b';if(k=='rana'){posa='b';su=Math.round(Math.sin(q*Math.PI)*7)}}
 else if(b.fatto&&!libero)posa='lavoro';
 const allegro=gioia(b,T),zz=dorme(b,T,!libero||posa!='fermo'||allegro);if(posa=='fermo'){if(allegro)posa='lavoro';else if(!zz&&k=='rana'&&T%5200<420)posa='lavoro';else if(T%3700<150||zz)posa='chiude'}su+=allegro;
 if(posa=='chiude'&&zz&&!calmo&&T-(b.zeta||0)>1100){b.zeta=T;lancia1({x:b.x+6,y:b.y-13,vx:5,vy:-9,d:1.4,onda:1.5,o:segno('zeta')})}
 const o=img('st'+k+posa,()=>animaleSt(k,posa)),x=Math.round(b.x),y=Math.round(b.y)-su+(k=='lontra'&&!calmo&&Math.floor(T/500)%2?1:0);
 g.save();g.globalAlpha=velato(b,T);if(b.sin){g.translate(x*2,0);g.scale(-1,1)}g.drawImage(o,x-(o.width>>1),y-o.height);g.restore();
 if(k=='lontra'){g.fillStyle='#bfe4f4';g.fillRect(x-8,y-1,16,1);g.fillRect(x-5,y+1,4,1);g.fillRect(x+3,y+1,3,1)}}

// ---------- animali speciali: nessuno occupa il posto degli altri e il loro effetto è nei conti, qui c'è solo la scena
const CASA_G={riccio:()=>({x:72,y:Math.min(alt()-3,Y0+Math.ceil(S.plots.length/4)*23+19)}),tarta:()=>({x:89,y:189+PRATO}),gatto:()=>({x:99,y:107}),regina:()=>({x:108,y:160})},bestieG={},ZONA_G={orto:'riccio',stagno:'tarta',pollaio:'gatto',frutteto:'regina'};
function animaleInScena(g,T){const k=ZONA_G[zona];if(!S.perm[k])return;const c=CASA_G[k](),b=bestieG[k]??={...c,i:null,pross:T+3000,dx:0},dt=Math.min(.1,(T-(b.ora||T))/1000);b.ora=T;let posa='fermo';
 if(calmo){b.x=c.x;b.y=c.y}
 else{if(k=='riccio'){const P=S.plots,ok=i=>P[i]&&!P[i].g&&P[i].e-T>1800;
   if(b.i!=null&&!b.lav&&(!ok(b.i)||attivo())){b.i=null;b.pross=T+2500}
   if(b.lav&&T>b.lav){b.lav=0;b.i=null;b.pross=T+caso(5000,9000)}
   if(b.i==null&&T>b.pross&&!attivo()){const i=piuVicino(b,P.length,j=>ok(j)&&j!=b.prima,centro,'orto');if(i>=0){b.i=b.prima=i}else{b.pross=T+1500;b.prima=null}}}
  else if(T>b.pross){b.dx=b.dx?0:k=='tarta'?4:caso(6,10)*(Math.random()<.5?-1:1);b.pross=T+caso(15000,30000)}
  const m=b.i!=null?{x:5+b.i%4*34+9,y:Y0+(b.i/4|0)*23+13}:{x:c.x+(b.dx||0),y:c.y},dx=m.x-b.x,dy=m.y-b.y,l=Math.hypot(dx,dy),v=(k=='tarta'?7:k=='riccio'?34:22)*dt;
  if(l>.01&&!b.lav){if(l<=v){b.x=m.x;b.y=m.y}else{b.x+=dx/l*v;b.y+=dy/l*v}if(Math.abs(dx)>1)b.sin=dx<0;posa=T%(k=='tarta'?700:340)<(k=='tarta'?350:170)?'a':'b'}
  else if(b.i!=null&&!b.lav){b.lav=T+1500;b.sin=false}}
 if(b.lav>T){posa='lavoro';if(k=='riccio'&&T-(b.goccia||0)>110){b.goccia=T;lancia1({x:b.x+11,y:b.y-9,vx:caso(4,16),vy:caso(-6,4),g:90,d:.35,c:Math.random()<.5?'#a9dcf2':'#5fb0e0'})}}
 const allegro=gioia(b,T),zz=dorme(b,T,posa!='fermo'||allegro);if(posa=='fermo'&&!allegro&&(T%3600<150||zz))posa='chiude';
 if(posa=='chiude'&&zz&&!calmo&&T-(b.zeta||0)>1100){b.zeta=T;lancia1({x:b.x+6,y:b.y-13,vx:5,vy:-9,d:1.4,onda:1.5,o:segno('zeta')})}
 if(k=='regina'&&posa=='fermo'&&!calmo&&T%180<90)posa='b';const o=img('sp'+k+posa,()=>animaleG(k,posa)),x=Math.round(b.x),y=Math.round(b.y)-allegro-(k=='regina'&&!calmo&&!zz?Math.round(Math.sin(T/420)*2):0),w=posa=='lavoro'&&k=='riccio'?8:o.width>>1;g.save();g.globalAlpha=velato(b,T);if(b.sin&&(k!='gatto'||posa=='a'||posa=='b')){g.translate(x*2,0);g.scale(-1,1)}g.drawImage(o,x-w,y-o.height);g.restore()}
// la tartaruga mette da parte una quota del pescato e ogni tanto la porta a riva come tesoro
let contaT=0;function passoTarta(d){const st=S.st;if(!haStagno(S)||!S.perm.tarta||!(st.perla>=1)){contaT=0;return}contaT+=d;if(contaT<40)return;contaT=0;const v=Math.floor(st.perla);st.perla-=v;st.cesto+=v;
 const b=bestieG.tarta;if(zona=='stagno'&&b){b.lav=b.att=Date.now();b.lav+=1800;fluttua(Math.max(16,b.x/1.44),(b.y-30)*scala(),'Tesoro! +'+num(v),'oro')}}

function riga2(g,x0,y0,x1,y1,c,giu=0){const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));g.fillStyle=c;for(let i=0;i<=n;i++){const q=i/n;g.fillRect(Math.round(x0+(x1-x0)*q),Math.round(y0+(y1-y0)*q+Math.sin(q*Math.PI)*giu),1,1)}}
// ---------- vita dello stagno: cresce col livello, nessuno di questi animali si può toccare
const specchi={};
// punti d'acqua libera, calcolati una volta per livello
const specchio=n=>specchi[n+'-'+fase()]??=(()=>{const c=img('bgst'+fase()+n,()=>sfondoStagno(fase(),n)),p=c.getContext('2d').getImageData(0,0,144,ALTO_ST).data,q=[];for(let y=96;y<170;y++)for(let x=2;x<140;x++){const i=(y*144+x)*4;if(p[i+2]>p[i]+40&&p[i+2]>=p[i+1]&&p[i+22]>p[i+20]+40)q.push([x,y])}return q})();
function vitaAcqua(g,T,n,L){const t=calmo?0:T;
 if(n==1){if(!calmo)for(let i=0;i<4;i++){const q=(T/1900+i*.27)%1,k=Math.floor(T/1900+i*.27),x=50+rnd(k,i+3)*44|0,y=140+rnd(k,i+9)*16|0;g.fillStyle='#a9b67c';if(q<.6)g.fillRect(x,y,q<.3?1:3,q<.3?1:2);else if(q<.75){g.fillRect(x-2,y,1,1);g.fillRect(x+4,y,1,1);g.fillRect(x+1,y-2,1,1)}}return}
 const P=specchio(n);if(!P.length)return;
 for(let i=0;i<5+n*3;i++){const q=(t/2600+i*.37)%1,k=Math.floor(t/2600+i*.37),[x,y]=P[rnd(k,i+31)*P.length|0],w=q<.25||q>.75?2:4;g.fillStyle=`rgba(230,247,255,${.75*Math.sin(q*Math.PI)*(1-.5*L.notte)+(calmo?.3:0)})`;g.fillRect(x,y,w,1)} // riflessi
 if(n>4)for(let i=0;i<2;i++){const o=img('ko'+i,()=>carpa(...[['#f0783c','#ffffff'],['#ffffff','#e8463a'],['#ffd05a','#f0a020'],['#f0783c','#33303c']][i])),s=t/1000*.22+i*1.7,x=72+Math.cos(s)*(i%2?52:36),y=(i%2?133:116)+Math.sin(s*2)*10,vx=-Math.sin(s);g.globalAlpha=.72;g.save();g.translate(Math.round(x),Math.round(y));if(vx>0)g.scale(-1,1);g.drawImage(o,-5,-2);g.restore();g.globalAlpha=1}} // carpe colorate
function vitaRiva(g,T,n){
 if(n>5&&!calmo)for(let i=0;i<6;i++){const q=(T/1700+i/6)%1;g.fillStyle=`rgba(235,248,255,${.5*(1-q)})`;g.fillRect(Math.round(36+i*4+Math.sin(i*9)*3),Math.round(95-q*9),3,2)}} // vapore della cascata
function luciStagno(g,T,n,a,notte){
 if(n>5&&notte<.15)['#ff6b5e','#ffb04a','#ffe85a','#7fd66a','#5fb8f0','#9a80e0'].forEach((c,i)=>{g.globalAlpha=.42*(1-notte/.15);g.fillStyle=c;const R=30-i;for(let k=8;k<=112;k++){const A=Math.PI+k/120*Math.PI;g.fillRect(Math.round(62+Math.cos(A)*R),Math.round(96+Math.sin(A)*R),1,1)}g.globalAlpha=1});} // arcobaleno
function disegnaStagno(){const T=Date.now(),f=fase(),H=ALTO_ST,k=scatto?7:Math.max(2,Math.ceil(scala()*(devicePixelRatio||1))),st=S.st;
 if(cv.width!=144*k||cv.height!=H*k){cv.width=144*k;cv.height=H*k}
 const g=cv.getContext('2d');g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,144,H);const L=luce(f);g.imageSmoothingEnabled=false;
 const n=st.canne.length;g.drawImage(img('bgst'+f+n,()=>sfondoStagno(f,n)),0,0);festaS(g,T);
 if(n>5&&!calmo)for(let i=0;i<16;i++){const y=51+(T/26+i*17)%44;g.fillStyle='#e6f7ff';g.fillRect(43+i*5%9,Math.round(y),1,3);if(i<7)g.fillRect(39+i*3+Math.floor(T/160+i)%2,95+i%2,2,1)} // cascata
 vitaAcqua(g,T,n,L);nuotaC(g,T);nuotaB(g,T);
 st.canne.forEach((p,i)=>{if(ban)p={c:0,s:ban.b[i]-RIABBOCCA*1e3,e:ban.b[i]};const [x,y]=POSTI[i],ab=p&&T>=p.e,oro=ab&&T-p.e<finestra(S)*1000,q=p?Math.min(1,(T-p.s)/(p.e-p.s)):0;
  // cerchio d'acqua: segna la postazione
  g.fillStyle=oro?'#ffe27a':ab?'#ffffff':n==1?'#b3bf8a':'#a9dcf2';const R=ab&&!calmo?1+Math.floor(T/150)%2:0;
  for(let a=0;a<40;a++){if(!p&&a%4>1)continue;const A=a/40*2*Math.PI;g.fillRect(Math.round(x+Math.cos(A)*(17+R)),Math.round(y+Math.sin(A)*(9+R)),1,1)}
  // l'ombra del pesce gira nel cerchio e si stringe verso l'esca
  if(ban){if(ab){const o=img('pb'+(ban.oro.has(ban.presi)?1:0),()=>ban.oro.has(ban.presi)?pesciolino(1):pesciolino(0,1));for(let j=0;j<3;j++){const A=T/(calmo?1e9:260)+i+j*2.1;g.drawImage(o,Math.round(x-6+Math.cos(A)*9),Math.round(y+Math.sin(A)*4))}}}
  else if(p&&q>.1){const cd=calmo?0:[0,1,0,-1][Math.floor(T/(ab?70:170)+i)%4],o=img('om'+p.c+cd+(p.r||''),()=>pesce(p.c,true,cd,p.r)),A=calmo?0:T/700+i,z=ab?0:(1-q)*11+3,ox=x+Math.cos(A)*z,oy=y+4+Math.sin(A)*z*.35;g.globalAlpha=.45+.5*q;g.save();if(Math.sin(A)>0&&!ab){g.translate(Math.round(ox)*2,0);g.scale(-1,1)}g.drawImage(o,Math.round(ox-o.width/2),Math.round(oy-o.height/2));g.restore();g.globalAlpha=1}
  // pontile con la canna
  const px=x-15,py=y+12,tx=x-3,ty=y-13+(ab?3+(calmo?0:Math.floor(T/110)%2):0);
  g.fillStyle='#5a341c';g.fillRect(px-3,py+4,2,5);g.fillRect(px+27,py+4,2,5);g.fillStyle='#b98248';g.fillRect(px-4,py,34,5);g.fillStyle='#d9a665';g.fillRect(px-4,py,34,1);g.fillStyle='#8a5a30';for(let a=4;a<34;a+=7)g.fillRect(px-4+a,py+1,1,4);
  riga2(g,px,py-1,tx,ty,'#6e3f1e');riga2(g,px+1,py-1,tx+1,ty,'#d39a52');g.fillStyle=INK;g.fillRect(px,py-5,3,3);
  if(!p)riga2(g,tx+1,ty,px+4,py-2,'#f4f1e4',2);
  else{const L=T-p.s<350?(T-p.s)/350:1,by=y+(ab?2:calmo?0:Math.floor(T/700+i)%2),fx=Math.round(px+(x+2-px)*L),fy=Math.round(py+(by-py)*L-Math.sin(L*Math.PI)*16);
   riga2(g,tx+1,ty,fx,fy-3,'#f4f1e4');g.fillStyle='#e8392c';g.fillRect(fx-2,fy-3,5,ab?2:3);if(!ab){g.fillStyle='#fff';g.fillRect(fx-2,fy,5,2)}
   // barra dell'attesa, come nell'orto
   barraTempo(g,x-15,py-1,31,ban?Math.max(0,1-ban.eta/DURA_B):q,ab||ban?'pronto':'')}});
 lanternaV(g,T);decora(g,'stagno',T);vitaRiva(g,T,n);visitatore(g,T,'stagno');scuoti(g,T,f);guizza(g,T);bestiolaSt('lontra',g,T);bestiolaSt('rana',g,T);animaleInScena(g,T);
 const P=pescatore,dtp=Math.min(.1,(T-(P.ora||T))/1000);P.ora=T;const dxp=P.meta-P.x,corre=Math.abs(dxp)>.5&&!calmo;if(calmo)P.x=P.meta;else if(corre)P.x+=Math.sign(dxp)*Math.min(Math.abs(dxp),95*dtp);
 const pp=corre?(Math.floor(T/120)%2?'p1f':'p2f'):T<P.fino?P.posa:'f',bo=pp=='f'?Math.floor(T/600)%2:0;g.drawImage(img(`m${f}${pp}${bo}`,()=>man(f,bo,pp)),Math.round(P.x)-3,160+PRATO-gioia({gioia:P.salto},T));
 for(let j=salti.length-1;j>=0;j--){const a=salti[j],q=(T-a.t)/700;if(q>1){salti.splice(j,1);continue}const o=a.o||figR('s',a.c,a.r),z=a.tg==5?1.5:a.tg==2?1.25:1,w=o.width*z,x=a.x+((a.mano?P.x+12:a.x+8)-a.x)*q,y=a.y+((a.mano?168+PRATO:a.y)-a.y)*q-Math.sin(q*Math.PI)*26;
  g.save();g.translate(Math.round(x),Math.round(y));if(!calmo)g.rotate((q-.5)*1.6);g.drawImage(o,-w/2,-o.height*z/2,w,o.height*z);g.restore();if(q<.4){g.fillStyle='#e6f7ff';for(let i=0;i<6;i++)g.fillRect(Math.round(a.x+(i-2.5)*4*(q+.4)*2),Math.round(a.y-Math.sin(q/.4*Math.PI)*(5+i%3*3)),1,2)}}
 g.globalCompositeOperation='source-atop';const [vr,vg,vb,va]=L.velo;g.fillStyle=`rgba(${vr|0},${vg|0},${vb|0},${va})`;g.fillRect(0,0,144,H);g.globalCompositeOperation='source-over';
 const a=Math.max(0,(L.notte-.3)/.7);if(a){g.fillStyle=`rgba(230,236,255,${.5*a})`;const lx=8+128*Math.max(0,Math.min(1,(L.p-.6)/.37));if(n>2)for(let i=0;i<9;i++){const w=2+(i*7)%5+(calmo?0:Math.round(Math.sin(T/500+i)*1.5));g.fillRect(Math.round(lx-w/2),(n>4?98:134)+i*4,Math.max(1,w),1)}lucciole(g,T,a,H);if(n>4)for(const x of LANTERNE){g.fillStyle=`rgba(255,205,90,${.2*a})`;g.fillRect(x-9,150,20,22);g.fillRect(x-6,153,14,16);g.fillStyle=`rgba(255,225,120,${a})`;g.fillRect(x-1,158,4,6)}}
 luciStagno(g,T,n,a,L.notte);sfarfalla(g,T,L);disegnaSorpresa(g,T);particelle(g,T);if(!calmo)uccelli(g,T,L);dietro(g,T,L,f);accese(g,L);meteoScena(g,T,L,H);orologio();
 $('campo').style.background=mix(tinta(['#a9a050','#86bd48','#6cc244'][f]),'#'+[vr,vg,vb].map(v=>(v|0).toString(16).padStart(2,'0')).join(''),va)}

// bottoni sopra ai galleggianti
let bc=[];
function canne(){$('canne').textContent='';bc=[];
 S.st.canne.forEach((p,i)=>{const [x,y]=POSTI[i],b=el('button'),s=el('span');b.id='c'+i;Object.assign(b.style,{left:(x-23)/1.44+'%',width:46/1.44+'%',top:(y-18)/ALTO_ST*100+'%',height:36/ALTO_ST*100+'%'});b.append(s);b.onclick=()=>toccaSt(i);$('canne').append(b);bc.push([b,s])})}
let bp=[];PESCI.forEach((c,i)=>{const b=el('button'),t=el('span');b.id='p'+i;b.append(icona(pesce(i)),t);b.onclick=()=>{const st=S.st;if(i<st.unl){st.sel=i;suono(440)}
  else if(i==st.unl&&paga(c.sblocco)){st.unl++;st.sel=i;suono(392,523,659,784);arriva('s',{arrivo:{z:'stagno',i},cosa:`Ora puoi pescare ${c.art}!`,info:`Tempo: ${esteso(fasciaP(i))}. Valore: ${num(prezzoP(S,i))} monete.`})}
  else{suono(160);messaggio(i==st.unl?`${c.n}: si sblocca con ${num(c.sblocco)} monete.`:'Prima sblocca il pesce precedente.')}aggiorna()};$('pesci').append(b);vesti(b,t);bp.push([b,t])});
const nomiSt=ks=>ks.filter(k=>S.st.up[k]<MIGLIORIE_ST[k].max&&S.coins>=costoMigP(S,k)).length;
function aggiornaSt(){const st=S.st;
 carte('s',bp,PESCI,st.unl,st.sel,fasciaP,i=>prezzoP(S,i),'abbocca','Pesce bloccato');carteM('s');
 classe($('bmig'),nomiSt(Object.keys(MIGLIORIE_ST))||PESCI.some((c,i)=>i<st.unl&&S.coins>=costoLivP(S,i))?'nuovo':'');
 classe($('bcasa'),S.coins>=costoStagno()?'nuovo':'');
 bc.forEach(([b,s],i)=>{const p=st.canne[i],r=p?(p.e-Date.now())/1000:0;let t='',c='',a;
  if(ban){const ab=Date.now()>=ban.b[i];if(ab){t='Tira!';c='gesto tira oro'}a='Banco di pesci'+(ab?': tira su':'')}
  else if(!p){if(!st.up.rana){t='Lancia';c='gesto'}a='Lancia la lenza, '+prodM('s',st.sel).n}
  else if(r<=0){const oro=-r<finestra(S);if(!st.up.lontra||oro){t='Tira!';c='gesto tira'+(oro?' oro':'')}a=prodM('s',p.c).n+', ha abboccato: tira su'}
  else{t=dur(Math.ceil(r));c='tempo';a=prodM('s',p.c).n+', in attesa'}
  testo(s,t);classe(s,c);if(b.ariaLabel!=a)b.ariaLabel=a})}
// scheda dello stagno: come quella della casa
const vista=(n,f=fase(),giu=n>5?56:n>3?74:91)=>{const o=new Px(LW,LH);o.put(sfondoStagno(f,n),-5,-giu);return o};
const schedaStagno=()=>schedaZona({titolo:'Il tuo stagno',posti:()=>S.st.canne,max:MAXCANNE,livelli:STAGNI,costi:COSTI_CANNE,cosa:'Canne da pesca',uno:'canna',fama:S.eq?[[COIN,'In ogni zona tutto vale',n=>1+FAMA.canna*(n-1)]]:[[crop(2,2),'Tutti gli ortaggi valgono',n=>1+FAMA_V.canna*(n-1)]],vista:(k,n)=>vista(k,fase(),n>4?56:n>2?74:91),festa:n=>amplia(n),finito:'Lo stagno è al completo!',come:'Come si pesca',
 passi:()=>['Tocca una postazione per lanciare la lenza.','Aspetta che la barra si riempia.',`Appare «Tira!»: tocca. Se è dorata vale il ${50+10*S.st.up.muli}% in più.`]});
function miglioraSt(){apri('Migliora',x=>{const att=[...['esca','lenza','muli'],...Object.keys(MIGLIORIE_ST).filter(k=>MIGLIORIE_ST[k].nu)],aiu=['lontra','rana'];
 const [xp,xt,xa]=schede(x,'stagno',[['pesci','Pesci',pesce(1),()=>PESCI.filter((c,i)=>i<S.st.unl&&S.coins>=costoLivP(S,i)).length],['attrezzi-st','Attrezzi',iconaPot('lenza'),()=>nomiSt(att)],['aiutanti-st','Aiutanti',animaleSt('rana','fermo'),()=>nomiSt(aiu)]]);
 $('foglio').classList.add('mig');prodottiM(xp,'Pesci',PESCI,S.st,pesce,maestriaP,sogliaP,costoLivP,prezzoP);
 pagina(xt,'Attrezzi da pesca');for(const k of att)migliorM(xt,MIGLIORIE_ST[k],k,iconaNu(k),S.st.up,costoMigP);
 pagina(xa,'Aiutanti','lavorano da soli');etPod(xa,['aiuti']);const w=gruppo(xa,'t2');for(const k of aiu)migliorM(w,MIGLIORIE_ST[k],k,animaleSt(k,k=='rana'?'fermo':'lavoro'),S.st.up,costoMigP,1);
 xa.append(el('p','sugg','Con lontra e ranocchio insieme lo stagno va avanti da solo e rende anche a gioco chiuso.'))})}
function cambia(z){if(z==zona)return;if(z=='osservatorio')primaZ=zona;else if(opera&&S.oss.n<6)opera=null;zona=z;$('bcolosso').hidden=!col||z!='stagno';$('bmerc').hidden=!(S.car.resta>0)||z!='orto';fx.length=0;if(ev){via(30)}guizzo=null;msgT=0;$('scena').querySelectorAll('.su,.pot').forEach(e=>e.remove());$('campo').scrollTop=0;cv.setAttribute('aria-label',{orto:'La fattoria',stagno:'Lo stagno',pollaio:'Il pollaio',frutteto:'Il frutteto',osservatorio:"L'osservatorio sulla collina"}[z]);zolle();aggiorna();disegna();$('campo').scrollTop=vistaZ(z)}
// all'apertura si vede più in basso possibile, ma con la fila alta libera dai pulsanti e dalla tendina, se è aperta
function vistaZ(z){if(z=='orto')return 0;const k=scala(),fondo=ALTO_ST*k-$('campo').clientHeight;if(z=='osservatorio')return Math.max(0,Math.min(fondo,58*k));return Math.max(0,Math.min(fondo,tenda?fondo-(z=='frutteto'?PRATO+7:PRATO)*k:(z=='pollaio'?105:z=='stagno'?92:88)*k-104))}
$('campo').onscroll=()=>{const y=$('campo').scrollTop;$('vie').style.top=8+y+'px';$('besci').style.top=122+y+'px';$('menu').style.top=40+y+'px';$('bonus').style.top=48+y+'px'};
for(const b of [$('bzona'),$('bzona2'),$('bzona3')])b.onclick=()=>{suono(330,440);cambia(b.dataset.z)};
function scopri(){respiro(60);S.st.visto=true;salva(true);suono(392,523,659,784,1047);novita({titolo:'Nuova zona!',acqua:true,foto:[[pesce(1),5],[animaleSt('rana','fermo'),4]],cosa:'Hai scoperto uno stagno!',info:'Per ora è solo una pozza fangosa con una canna. Pesca, guadagna e falla diventare un lago!',tasto:'Vai allo stagno',fai:()=>cambia('stagno')})}

// ========== POLLAIO: le galline depongono da sole; tu raccogli le uova e tieni piena la mangiatoia ==========
const fattore={x:34,fino:0,posa:''},bestiePo={},contaPo={},TANA={cane:{x:66,y:189+PRATO},maiale:{x:94,y:189+PRATO}};
const quanteUova=(p,n=Date.now())=>n<p.e?0:Math.min(maxUova(S),1+Math.floor((n-p.e)/(p.e-p.s)));
const cova=i=>{const n=Date.now();S.po.nidi[i]={c:S.po.sel,s:n,e:n+durataU(S,S.po.sel)*1000/(1+effetto(S,'cova')),r:sorteR(S.po.sel)}};
function azzeraPo(){for(const k in TANA){bestiePo[k]={...TANA[k],i:null};contaPo[k]=0}}
// colpo fortunato, x5: altri pezzi saltano fuori insieme alle stelle
function festa5(x,y,o,mano){for(const q of [-1.5,-.5,.5,1.5])lancia1({x:x+q*7,y:y-6,vx:q*26,vy:-88+Math.abs(q)*8,g:120,d:1.2,o,giro:q>0?3:-3});for(let j=0;j<10;j++){const a=j/5*Math.PI;lancia1({x,y:y-10,vx:Math.cos(a)*46,vy:Math.sin(a)*34-12,g:30,d:1,o:segno('stella')})}if(mano)suono(587,784,988,1175,1568)}
function raccogliUova(i,mano){const po=S.po,p=po.nidi[i],n=Date.now();let q=p?quanteUova(p,n):0,gem=0;if(!q)return 0;const pieni=q;let detto=false;for(let j=q;j--;)if(Math.random()<pGem(S))gem++;q+=gem;let oro=0,v=0;const r=p.r||0,x5=Math.random()<PERM.uova5.passo*(S.perm.uova5||0),u=Math.round(prezzoU(S,p.c)*bonusM('p',p.c,mano)*moltV('p',p.c))*(x5?5:1),m=maestriaU(S,p.c);
 for(let j=0;j<q;j++){const o=Math.random()<pOro(S);if(o)oro++;v+=u*(o?5:1)*(j?1:RARI[r].m)}if(r)trovaR('p',p.c,r,u*RARI[r].m,mano);po.cesto+=v;po.cnt[p.c]+=q;S.alb.oro+=oro;if(oro&&zona=='pollaio'&&bestieG.gatto)bestieG.gatto.lav=Date.now()+1500;segnaR('p',p.c,q);puntiF('p',p.c,q,mano);cova(i);
 if(zona=='pollaio'){const [x,y]=NIDI[i];if(gem)detto=potere('gem','pollaio',x,y+13,36,28,'+'+num(v),mano);else if(pieni>MAXUOVA)detto=potere('nidi','pollaio',x,y+13,36,28,'+'+num(v),mano);schizzo(x,y,['#f2cf5b','#fff0a8','#d9ab3a'],8);for(let j=0;j<q;j++)lancia1({x:x+(j-(q-1)/2)*7,y:y-2,vx:(j-(q-1)/2)*14,vy:-62,g:120,d:.8,o:r&&!j?figR('p',p.c,r):figR('p',j<oro?5:p.c),giro:j%2?3:-3});if(oro)for(let j=0;j<6;j++)lancia1({x,y:y-8,vx:caso(-40,40),vy:caso(-50,-15),g:60,d:.9,o:segno('stella')});if(x5)festa5(x,y,figR('p',p.c,r),mano);if(r||x5){if(r)scintille(x,y-4,r);const e=fluttua(Math.max(17,Math.min(83,x/1.44)),(y-18)*scala(),'+'+num(v),r?'cinque r'+r:'cinque');e.dataset.t=r?etichettaR(r,x5):'x5!';if(e.textContent.length>4)e.classList.add('lungo')}else if(!detto)fluttua(x/1.44,(y-18)*scala(),(oro?'Uovo d\'oro! ':gem?'Gemelle! ':'')+'+'+num(v),oro||gem?'oro':'')}
 if(maestriaU(S,p.c)>m){suono(523,659,784,1047);messaggio(`${prodM('p',p.c).n}: traguardo raggiunto, ora le uova valgono di più!`)}return oro?2:1}
function toccaNido(i){if(covata?.f=='uova'&&i==covata.i){schiudi();return}if(covata?.f=='corsa'){prendiCov(i);return}const p=S.po.nidi[i];if(!p)return;const q=raccogliUova(i,true);if(q){fattore.posa='r';fattore.fino=Date.now()+700;q>1?suono(587,784,988,1175):suono(587,784)}else messaggio(`${prodM('p',p.c).n}: depone tra ${dur((p.e-Date.now())/1000)}.`);aggiorna()}
function versaMangime(sec){const po=S.po,m=ciboMax(S);po.cibo=Math.min(m,po.cibo+sec);if(zona=='pollaio')for(let j=0;j<(sec>9?14:4);j++)lancia1({x:TROGOLO[0]+caso(4,32),y:TROGOLO[1]-caso(8,16),vy:10,g:110,d:.4,c:j%2?'#f2cf5b':'#d99a2b',s:j%3?1:2})}
function riempi(){if(S.po.cibo>ciboMax(S)*.95){messaggio('La mangiatoia è già piena.');return}versaMangime(1e9);suono(262,330,392);messaggio('Mangiatoia piena: le galline depongono a pieno ritmo!');aggiorna()}
// scorre il tempo del pollaio: il mangime cala e, quando finisce, le galline vanno a metà velocità
function passoPo(n,d){const po=S.po;for(let i=0;i<po.nidi.length;i++)if(!po.nidi[i])cova(i);
 if(po.cibo<=0)for(const p of po.nidi){p.s+=d*500;p.e+=d*500}po.cibo=Math.max(0,po.cibo-d);if(po.up.gallo&&(po.canto+=d)>=ogniGallo(S))cantaGallo(n);turnoPo('cane',n,d);turnoPo('maiale',n,d)}
// il gallo canta: ogni gallina fa subito l'uovo che stava preparando
let galloT=0;
function cantaGallo(n){const po=S.po;po.canto=0;for(const p of po.nidi)if(p&&quanteUova(p,n)<maxUova(S)){const L=p.e-p.s,m=n<p.e?p.e-n:L-(n-p.e)%L;p.s-=m;p.e-=m}galloT=n;
 if(zona=='pollaio'){suono(587,784,740,587);const [x,y]=GALLO_P;for(const q of [0,1,2])lancia1({x:x+11+q*3,y:y-20,t:n+q*180,vx:9+q*4,vy:-14,d:1.3,onda:2,o:segno('nota')});potere('gallo','pollaio',x,y,24,22,'Chicchirichì!')}}
function turnoPo(k,n,d){const l=S.po.up[k];if(!l||riposa(k,bestiePo[k],contaPo))return;const o=passoAiuto(S,l)/(1+effetto(S,'aiuti')),b=bestiePo[k],N=S.po.nidi;b.o=o;contaPo[k]+=d;
 if(k=='maiale'){if(contaPo[k]>=o){const q=Math.min(6,Math.floor(contaPo[k]/o));contaPo[k]%=o;if(S.po.cibo<ciboMax(S)-VERSATA*doppioM(S)){versaMangime(VERSATA*doppioM(S)*q);b.lav=Date.now()+600}}return}
 const cerca=t=>piuVicino(b,N.length,i=>N[i]&&t>=N[i].e,i=>NIDI[i],'pollaio');
 if(contaPo[k]>=o){let q=Math.min(6,Math.floor(contaPo[k]/o));contaPo[k]=q>5?0:contaPo[k]%o;
  while(q--){const i=b.i!=null&&!b.fatto&&N[b.i]&&n>=N[b.i].e?b.i:cerca(n);if(i<0){b.i=null;return}raccogliUova(i);b.att=Date.now();b.i=i;b.fatto=true;b.lav=Date.now()+gesto(b,650)}}
 else if(o-contaPo[k]<1.4&&(b.i==null||b.fatto)&&!(b.lav>Date.now())){const i=cerca(n+(o-contaPo[k])*1000);if(i>=0){b.i=i;b.fatto=false}}}
function bestiolaPo(k,g,T){if(!S.po.up[k])return;const b=bestiePo[k],dt=Math.min(.1,(T-(b.ora||T))/1000);b.ora=T;let posa='fermo',su=0;
 const libero=k=='maiale'||b.i==null||!NIDI[b.i]||b.fatto&&T>b.lav,m=libero?TANA[k]:{x:NIDI[b.i][0]+(b.i%3==2?-19:19),y:NIDI[b.i][1]+9},dx=m.x-b.x,dy=m.y-b.y,l=Math.hypot(dx,dy),v=(libero?38:Math.max(75,l*2.5)*corsa(b))*dt;
 if(calmo){b.x=TANA[k].x;b.y=TANA[k].y}
 else if(l>.01){if(l<=v){b.x=m.x;b.y=m.y}else{b.x+=dx/l*v;b.y+=dy/l*v}if(Math.abs(dx)>1)b.sin=dx<0;posa=T%300<150?'a':'b'}
 else if(b.lav>T)posa='lavoro';
 const allegro=gioia(b,T),zz=dorme(b,T,!libero||posa!='fermo'||allegro);if(posa=='fermo'){if(allegro)posa='lavoro';else if(T%3900<150||zz)posa='chiude'}su+=allegro;
 if(posa=='chiude'&&zz&&!calmo&&T-(b.zeta||0)>1100){b.zeta=T;lancia1({x:b.x+6,y:b.y-14,vx:5,vy:-9,d:1.4,onda:1.5,o:segno('zeta')})}
 const o=img('po'+k+posa,()=>animalePo(k,posa)),x=Math.round(b.x),y=Math.round(b.y)-su;g.save();g.globalAlpha=velato(b,T);if(b.sin&&(posa=='a'||posa=='b')){g.translate(x*2,0);g.scale(-1,1)}g.drawImage(o,x-(o.width>>1),y-o.height);g.restore()}
function disegnaPollaio(){const T=Date.now(),f=fase(),H=ALTO_ST,k=scatto?7:Math.max(2,Math.ceil(scala()*(devicePixelRatio||1))),po=S.po,n=po.nidi.length;
 if(cv.width!=144*k||cv.height!=H*k){cv.width=144*k;cv.height=H*k}
 const g=cv.getContext('2d');g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,144,H);const L=luce(f);g.imageSmoothingEnabled=false;
 g.drawImage(img('bgpo'+f+n,()=>sfondoPollaio(f,n)),0,0);decora(g,'pollaio',T);scuoti(g,T,f);festaS(g,T);visitatore(g,T,'pollaio');
 animaleInScena(g,T);
 if(po.up.gallo){const canta=T-galloT<1500,o=img('gallo'+canta,()=>galloP(canta)),[x,y]=GALLO_P,s=canta&&!calmo?Math.round(Math.abs(Math.sin((T-galloT)/140))*2):0;g.drawImage(o,x-(o.width>>1),y-o.height-s)}
 // nidi, dal fondo in avanti: gallina, paglia, uova pronte e barra
 for(const i of [3,4,5,0,1,2]){const p=po.nidi[i];if(!p)continue;const [x,y]=NIDI[i],cv1=covata?.f=='uova'&&covata.i==i,corre=covata?.f=='corsa',q=cv1||corre?0:quanteUova(p,T),fame=po.cibo<=0,v=(T/1000+i*1.7)%5,posa=di==1?'chiude':!calmo&&v<.35&&!q?'giu':'',vicino=!calmo&&!q&&p.e-T<900?Math.floor(T/80)%2:0,su=q&&!calmo?Math.round(Math.abs(Math.sin(T/260+i))*2)+2:fame?-1:0;
  const o=img('ga'+p.c+posa,()=>gallina(p.c,posa));const gx=x-11+(cv1&&!calmo?Math.round(Math.sin(T/70)):vicino),gy=y-15-su-(cv1?2:0);g.drawImage(o,gx,gy);if(!i)sciarpaV(g,gx,gy,posa,T);g.drawImage(img('nido',()=>NIDO),x-16,y);
  if(cv1){for(let j=-1;j<2;j++){const u=img('uocov',()=>UOVO(4));g.drawImage(u,x-5+j*8+(calmo?0:Math.round(Math.sin(T/60+j*2))),y+7-u.height)}if(!calmo&&T%700<20)lancia1({x:x+caso(-14,14),y:y-10,vy:-12,d:.9,o:segno('stella')})}
  if(corre)(covata.ov[i]||[]).forEach((oro,j,L)=>{const u=figR('p',oro?5:covata.c);g.drawImage(u,x-(u.width>>1)+(j-(L.length-1)/2)*8,y+6-u.height+(calmo?0:Math.floor(T/160+j)%3==0?-2:0))});
  for(let j=0;j<q;j++){const u=figR('p',p.c,j?0:p.r);g.drawImage(u,x-(u.width>>1)+(j-(q-1)/2)*Math.min(8,23/(q-1||1)),y+7-u.height+(calmo?0:Math.floor(T/220+j)%4==0?-1:0))}
  barraTempo(g,x-15,y+7,30,corre?Math.max(0,1-covata.eta/DURA_C):cv1||q?1:(T-p.s)/(p.e-p.s),q>=maxUova(S)?'pieno':q||cv1||corre?'pronto':fame?'lento':'')}
 disegnaPulcini(g,T);
 // mangiatoia
 {const [x,y]=TROGOLO,q=po.cibo/ciboMax(S);g.fillStyle=INK;g.fillRect(x-1,y,38,10);g.fillRect(x+3,y+10,4,3);g.fillRect(x+29,y+10,4,3);g.fillStyle='#8fa0ab';g.fillRect(x,y+1,36,8);g.fillStyle='#c3ced5';g.fillRect(x,y+1,36,1);g.fillStyle='#4b3a2a';g.fillRect(x+2,y+2,32,5);const h=Math.ceil(q*5);if(h){g.fillStyle='#e8b23a';g.fillRect(x+2,y+7-h,32,h);g.fillStyle='#ffe08a';for(let j=0;j<8;j++)g.fillRect(x+3+j*4,y+7-h,2,1)}}
 bestiolaPo('cane',g,T);bestiolaPo('maiale',g,T);
 {const F=fattore,posa=T<F.fino?F.posa:'',sal=gioia({gioia:F.salto},T),p=sal&&!posa?'r':posa,b=p||calmo?0:Math.floor(T/600)%2;g.drawImage(img(`m${f}${b}${p}`,()=>man(f,b,p)),F.x-3,160+PRATO-sal)}
 g.globalCompositeOperation='source-atop';const [vr,vg,vb,va]=L.velo;g.fillStyle=`rgba(${vr|0},${vg|0},${vb|0},${va})`;g.fillRect(0,0,144,H);g.globalCompositeOperation='source-over';
 const a=Math.max(0,(L.notte-.3)/.7);if(a){lucciole(g,T,a,H);if(n>1)for(const x of [16,48]){g.fillStyle=`rgba(255,205,90,${.2*a})`;g.fillRect(x-4,79,15,15);g.fillStyle=`rgba(255,217,102,${.92*a})`;for(const i of [0,4])for(const j of [83,87])g.fillRect(x+i,j,3,3)}}
 sfarfalla(g,T,L);disegnaSorpresa(g,T);particelle(g,T);if(!calmo)uccelli(g,T,L);dietro(g,T,L,f);accese(g,L);meteoScena(g,T,L,H);orologio();
 $('campo').style.background=mix(tinta(['#a9a050','#86bd48','#6cc244'][f]),'#'+[vr,vg,vb].map(v=>(v|0).toString(16).padStart(2,'0')).join(''),va)}
let bn=[],bg=[],bma=null;
function nidi(){$('nidi').textContent='';bn=[];S.po.nidi.forEach((p,i)=>{const [x,y]=NIDI[i],b=el('button'),s=el('span');b.id='n'+i;Object.assign(b.style,{left:(x-23)/1.44+'%',width:46/1.44+'%',top:(y-16)/ALTO_ST*100+'%',height:30/ALTO_ST*100+'%'});b.append(s);b.onclick=()=>toccaNido(i);$('nidi').append(b);bn.push([b,s])});
 const b=el('button'),s=el('span'),[x,y]=TROGOLO;b.id='mangia';Object.assign(b.style,{left:(x-2)/1.44+'%',width:40/1.44+'%',top:(y-8)/ALTO_ST*100+'%',height:23/ALTO_ST*100+'%'});b.append(s);b.onclick=riempi;$('nidi').append(b);bma=[b,s]}
GALLINE.forEach((c,i)=>{const b=el('button'),t=el('span');b.id='g'+i;b.append(icona(gallina(i)),t);b.onclick=()=>{const po=S.po;if(i<po.unl){po.sel=i;suono(440);messaggio(`${c.n}: va nel nido appena raccogli le uova.`)}
  else if(i==po.unl&&paga(c.sblocco)){po.unl++;po.sel=i;suono(392,523,659,784);arriva('p',{arrivo:{z:'pollaio',i},cosa:`${c.n} ora è con te!`,info:`${c.uovo}. Tempo: ${esteso(fasciaU(i))}. Valore: ${num(prezzoU(S,i))} monete.`})}
  else{suono(160);messaggio(i==po.unl?`${c.n}: si sblocca con ${num(c.sblocco)} monete.`:'Prima sblocca la gallina precedente.')}aggiorna()};$('galline').append(b);vesti(b,t);bg.push([b,t])});
const costoPollaio=()=>S.po.nidi.length<MAXNIDI?COSTI_NIDI[S.po.nidi.length]:1/0;
const nomiPo=ks=>ks.filter(k=>S.po.up[k]<MIGLIORIE_PO[k].max&&S.coins>=costoMigU(S,k)).length;
function aiutoPo(){if(covata)return covata.f=='uova'?'Una gallina sta covando: toccala!':covata.presi?`Uova dei pulcini: ${covata.presi} su ${covata.N}!`:'Sono nati! Tocca i nidi con le uova, in fretta!';const po=S.po,tot=po.cnt.reduce((a,b)=>a+b,0);
 if(po.cibo<=0)return 'Mangiatoia vuota: le galline vanno a metà velocità! Toccala per riempirla.';
 if(tot<3)return po.nidi.some(p=>p&&quanteUova(p))?'Un uovo! Tocca il nido per raccoglierlo.':'La gallina sta per fare l\'uovo: aspetta un po\'...';
 const nc=costoPollaio(),np=po.unl<GALLINE.length?GALLINE[po.unl].sblocco:1/0;
 if(np<=nc&&np<1/0)return S.coins>=np?`Puoi sbloccare: ${GALLINE[po.unl].n}! Toccala qui sotto.`:`Prossima gallina, ${GALLINE[po.unl].n}: ${suDi(np)}`;
 if(nc<1/0)return S.coins>=nc?'Puoi ingrandire il pollaio e avere un nido in più!':`Pollaio più grande: ${suDi(nc)} monete`;
 return `Nei nidi si accumulano fino a ${maxUova(S)} uova: raccoglile!`}
function aggiornaPo(){const po=S.po;
 carte('p',bg,GALLINE,po.unl,po.sel,fasciaU,i=>prezzoU(S,i),'depone','Gallina bloccata');carteM('p');
 classe($('bmig'),nomiPo(Object.keys(MIGLIORIE_PO))||GALLINE.some((c,i)=>i<po.unl&&S.coins>=costoLivU(S,i))?'nuovo':'');classe($('bcasa'),S.coins>=costoPollaio()?'nuovo':'');
 bn.forEach(([b,s],i)=>{const p=po.nidi[i];if(!p)return;const r=(p.e-Date.now())/1000,q=quanteUova(p);if(covata&&(covata.f=='corsa'||covata.i==i)){const uv=covata.f=='uova';testo(s,uv?'Tocca!':'');classe(s,uv?'gesto oro':'');const a=uv?'Gallina che cova: tocca':`Nido, uova dei pulcini: ${covata.ov[i]?.length||0}`;if(b.ariaLabel!=a)b.ariaLabel=a;return}testo(s,r>0?dur(Math.ceil(r)):'');classe(s,r>0?'tempo':'');const a=prodM('p',p.c).n+(q?`, ${q==1?'un uovo pronto':q+' uova pronte'}`:', sta facendo l\'uovo');if(b.ariaLabel!=a)b.ariaLabel=a});
 if(bma){const v=po.cibo<=0;testo(bma[1],v?'Vuota!':'');classe(bma[1],v?'gesto vuota':'');bma[0].ariaLabel=`Mangiatoia, piena al ${Math.round(po.cibo/ciboMax(S)*100)}%. Tocca per riempirla`}}
const vistaPo=(n,f=fase())=>{const o=new Px(LW,LH);o.put(sfondoPollaio(f,n),-5,-(n>5?14:44));return o};
const vistaPoG=(n,f,giu)=>{const o=new Px(LW,LH);o.put(sfondoPollaio(f,n),-5,-giu);return o};
const SCENE_PO=[null,['Come nuovo!','pioggia',['#c08a50','#8a5a34']],['Che bel rosso!','pittura',['#c8402f','#fff6e6']],['Tutto recintato!','vortice',['#fffaf0','#c8402f']],['Quanto spazio!','lancio',['#4f6d8c','#e8bf4a']],['Chicchirichì!','cascata',['#ffd23f','#fff0a8','#c8402f']]];
function ampliaPo(n){const giu=n>4?14:36;scena({st:n,po:true,f0:fase(),f1:fase(),s:SCENE_PO[n],a:f=>['pa'+f+n,()=>vistaPoG(n,f,giu)],b:f=>['pb'+f+n,()=>vistaPoG(n+1,f,giu)],x:0,y:0,lato:6},POLLAI[n].fai,'Si comincia!')}
const schedaPollaio=()=>schedaZona({titolo:'Il tuo pollaio',posti:()=>S.po.nidi,max:MAXNIDI,livelli:POLLAI,costi:COSTI_NIDI,cosa:'Nidi',uno:'nido',fama:S.eq?[[COIN,'In ogni zona tutto vale',n=>1+FAMA.nido*(n-1)]]:[[crop(2,2),'Tutti gli ortaggi valgono',n=>1+FAMA_V.nido*(n-1)],[pesce(1),'Tutti i pesci valgono',n=>1+FAMA_V.nidoPesci*(n-1)]],vista:(k,n)=>vistaPoG(k,fase(),n>4?14:36),nuovo:n=>cova(n),festa:n=>ampliaPo(n),finito:'Il pollaio è al completo!',come:'Come funziona',
 passi:()=>[`Tocca un nido per raccogliere: tiene fino a ${maxUova(S)} uova.`,'Tocca la mangiatoia per riempirla: se è vuota, le uova rallentano.','La gallina scelta entra nel nido al prossimo raccolto.']});
function miglioraPo(){apri('Migliora',x=>{const att=[...['grano','mangia','oro'],...Object.keys(MIGLIORIE_PO).filter(k=>MIGLIORIE_PO[k].nu)],aiu=['cane','maiale'];
 const [xg,xt,xa]=schede(x,'pollaio',[['galline-po','Galline',gallina(0),()=>GALLINE.filter((c,i)=>i<S.po.unl&&S.coins>=costoLivU(S,i)).length],['cura-po','Mangime e nidi',iconaPot('conc'),()=>nomiPo(att)],['aiutanti-po','Aiutanti',animalePo('cane','fermo'),()=>nomiPo(aiu)]]);
 $('foglio').classList.add('mig');prodottiM(xg,'Galline',GALLINE,S.po,i=>gallina(i),maestriaU,sogliaU,costoLivU,prezzoU);
 const IC={grano:iconaPot('conc'),mangia:iconaPot('tempo'),oro:UOVO(5)};
 pagina(xt,'Mangime e nidi');for(const k of att)migliorM(xt,MIGLIORIE_PO[k],k,IC[k]||iconaNu(k),S.po.up,costoMigU);
 pagina(xa,'Aiutanti','lavorano da soli');etPod(xa,['aiuti']);const w=gruppo(xa,'t2');for(const k of aiu)migliorM(w,MIGLIORIE_PO[k],k,animalePo(k,'fermo'),S.po.up,costoMigU,1);
 xa.append(el('p','sugg','Con cagnolino e maialino insieme il pollaio va avanti da solo e rende anche a gioco chiuso.'))})}
function scopriPo(){S.po.visto=true;salva(true);suono(392,523,659,784,1047);novita({titolo:'Nuova zona!',foto:[[gallina(0),5],[UOVO(0),4]],cosa:'Hai scoperto il pollaio!',info:'È un vecchio rudere con una gallina. Raccogli le uova, tieni piena la mangiatoia e fallo diventare un pollaio reale!',tasto:'Vai al pollaio',fai:()=>cambia('pollaio')})}
// anteprima per chi crea il gioco: da togliere prima della versione per gli store. La partita vera resta ferma e intatta
function iniziaProva(){salva(true);prova=JSON.stringify({...S,t:Date.now()});const d=JSON.parse(prova);d.runs=Math.max(d.runs,PODERI_POLLAIO);d.house=Math.max(d.house,10);d.gold=Math.max(d.gold,70);d.coins=Math.max(d.coins,1e11);d.st={...d.st,visto:true};d.po={...nuovoPollaio(),visto:true};d.t=0;carica(d);riprendi();cambia('pollaio');messaggio('Prova: la tua partita è al sicuro.')}
// ========== FRUTTETO: gli alberi rifanno la frutta da soli; le api riempiono l'arnia e, quando si prende il miele, volano a far maturare tutto più in fretta ==========
const fruttaiolo={x:34,fino:0,posa:''},bestieFr={},contaFr={},TANA_FR={scoia:{x:64,y:190+PRATO},orso:{x:86,y:190+PRATO}};
// foglie, petali o neve che cadono da un albero da frutto
function scuotiF(i){const [x,y]=ALBERI[i],C=FOGLIE_F[STG];if(STG=='inverno')nevica(x-15,y-38,30,14,8);else{schizzo(x,y-24,[C[1],C[2],C[0]],7,.8);if(STG=='primavera')petali(x-13,y-34,26,12,3)}}
const cresci=i=>{const n=Date.now();S.fr.alberi[i]={c:S.fr.sel,s:n,e:n+durataFr(S,S.fr.sel)*1000/(1+effetto(S,'cresce')),r:sorteR(S.fr.sel)}};
function azzeraFr(){for(const k in TANA_FR){bestieFr[k]={...TANA_FR[k],i:null};contaFr[k]=0}}
function prendiFrutta(i,mano){const fr=S.fr,p=fr.alberi[i];if(!p||Date.now()<p.e)return 0;const r=p.r||0,k=Math.random()<doppiaF(S)?2:1,fio=!!p.f,x5=Math.random()<PERM.frutta5.passo*(S.perm.frutta5||0),u=Math.round(prezzoFr(S,p.c)*bonusM('f',p.c,mano)*moltV('f',p.c)),v=u*RARI[r].m*k*(fio?FIORE:1)*(x5?5:1),m=maestriaFr(S,p.c);
 if(r)trovaR('f',p.c,r,v,mano);fr.cesto+=v;fr.cnt[p.c]+=k;segnaR('f',p.c,k);puntiF('f',p.c,k,mano);cresci(i);const rif=Math.random()<pRif(S);if(rif){const q=fr.alberi[i],L=q.e-q.s;q.e=Date.now();q.s=q.e-L}
 if(zona=='frutteto'){const [x,y]=ALBERI[i];scuotiF(i);let detto=false;if(rif||fio)petali(x-13,y-34,26,12,8);if(fio)detto=potere('fiore','frutteto',x,y+2,38,44,'+'+num(v),mano);else if(rif)detto=potere('rif','frutteto',x,y+2,38,44,'+'+num(v),mano);if(fio)for(let j=0;j<8;j++)lancia1({x,y:y-24,vx:caso(-44,44),vy:caso(-50,-15),g:60,d:.9,o:segno('stella')});for(let j=0;j<3;j++)lancia1({x:x+(j-1)*9,y:y-22-(j%2)*7,vx:(j-1)*16,vy:-46,g:130,d:.8,o:figR('f',p.c,r),giro:j%2?3:-3});
  if(x5)festa5(x,y-18,figR('f',p.c,r),mano);if(r||x5){if(r)scintille(x,y-22,r);const e=fluttua(Math.max(17,Math.min(83,x/1.44)),(y-46)*scala(),'+'+num(v),r?'cinque r'+r:'cinque');e.dataset.t=r?etichettaR(r,fio||x5):'x5!';if(e.textContent.length>4)e.classList.add('lungo')}else if(!detto)fluttua(x/1.44,(y-46)*scala(),(fio?'In fiore x5! ':k>1?'Doppio! ':rif?'Altra frutta! ':'')+'+'+num(v),k>1||fio||rif?'oro':'')}
 if(maestriaFr(S,p.c)>m){suono(523,659,784,1047);messaggio(`${prodM('f',p.c).n}: traguardo raggiunto, ora vale di più!`)}return 1}
function toccaAlbero(i){if(carico?.i==i){scuotiCar();return}const p=S.fr.alberi[i];if(!p)return;if(prendiFrutta(i,true)){fruttaiolo.posa='r';fruttaiolo.fino=Date.now()+700;suono(494,659)}else{if(zona=='frutteto')scuotiF(i);messaggio(`${prodM('f',p.c).n}: pronta tra ${dur((p.e-Date.now())/1000)}.`.replace(/^(\S+): pronta/,(t,n)=>prodM('f',p.c).tante.endsWith('e')?t:n+': pronto'))}aggiorna()}
function prendiMiele(mano){const fr=S.fr;if(fr.miele<capArnia(S)){if(mano){suono(196);messaggio(`Le api stanno lavorando: arnia piena al ${Math.floor(fr.miele/capArnia(S)*100)}%.`)}return 0}
 if(mano&&S.spi.h==1)S.spi.h=2;const v=Math.round(fr.vm);fr.cesto+=v;fr.miele=0;fr.vm=0;fr.volo=voloApi(S);S.alb.miele++;
 if(zona=='frutteto'){const [x,y]=ARNIA;lancia1({x,y:y-26,vy:-40,g:60,d:1.1,o:MIELE.img()});schizzo(x,y-14,['#ffb52e','#ffe58a','#dd8a14'],10);if(!(fr.up.arnia&&potere('arnia','frutteto',x,y,30,28,'+'+num(v),mano)))fluttua(x/1.44,(y-44)*scala(),'Miele! +'+num(v),'oro')}
 if(mano){fruttaiolo.posa='r';fruttaiolo.fino=Date.now()+700;suono(392,523,659);messaggio(`Le api sono in volo: per ${voloApi(S)} secondi la frutta matura al doppio della velocità!`);aggiorna()}return v}
// scorre il tempo del frutteto. Le api lavorano solo se c'è frutta che cresce: il miele vale una quota di quella frutta
function passoFr(n,d){const fr=S.fr,A=fr.alberi,q=quotaMiele(S),vola=Math.min(d,fr.volo);let cr=0,v=0;for(let i=0;i<A.length;i++)if(!A[i])cresci(i);
 for(const p of A)if(n<p.e){cr++;v+=prezzoFr(S,p.c)*moltV('f',p.c)*q*(d+vola)*1000/(p.e-p.s);if(vola){p.s-=vola*1000;p.e-=vola*1000}}
 if(fr.up.fiore&&(fr.fio+=d)>=ogniFiore(S))fiorisce();fr.volo=Math.max(0,fr.volo-d);if(cr&&fr.miele<capArnia(S)){fr.miele=Math.min(capArnia(S),fr.miele+d*cr/A.length);fr.vm+=v}turnoFr('scoia',n,d);turnoFr('orso',n,d)}
// un albero fiorisce: il suo prossimo raccolto vale FIORE volte tanto
function fiorisce(){const fr=S.fr,L=fr.alberi.map((p,i)=>p&&!p.f?i:-1).filter(i=>i>=0);if(!L.length)return;fr.fio=0;const i=L[Math.floor(Math.random()*L.length)];fr.alberi[i].f=1;if(zona=='frutteto'){const [x,y]=ALBERI[i];petali(x-13,y-34,26,12,8);potere('fiore','frutteto',x,y+2,38,44,'x'+FIORE)}}
function turnoFr(k,n,d){const l=S.fr.up[k];if(!l||riposa(k,bestieFr[k],contaFr))return;const o=passoAiuto(S,l)/(1+effetto(S,'aiuti')),b=bestieFr[k],A=S.fr.alberi;b.o=o;contaFr[k]+=d;
 if(k=='orso'){if(contaFr[k]>=o){contaFr[k]%=o;if(prendiMiele()){b.att=Date.now();b.lav=Date.now()+1600}}return}
 const cerca=t=>piuVicino(b,A.length,i=>A[i]&&t>=A[i].e,i=>ALBERI[i],'frutteto');
 if(contaFr[k]>=o){let q=Math.min(6,Math.floor(contaFr[k]/o));contaFr[k]=q>5?0:contaFr[k]%o;
  while(q--){const i=b.i!=null&&!b.fatto&&A[b.i]&&n>=A[b.i].e?b.i:cerca(n);if(i<0){b.i=null;return}prendiFrutta(i);b.att=Date.now();b.i=i;b.fatto=true;b.lav=Date.now()+gesto(b,650)}}
 else if(o-contaFr[k]<1.4&&(b.i==null||b.fatto)&&!(b.lav>Date.now())){const i=cerca(n+(o-contaFr[k])*1000);if(i>=0){b.i=i;b.fatto=false}}}
function bestiolaFr(k,g,T){if(!S.fr.up[k])return;const b=bestieFr[k],dt=Math.min(.1,(T-(b.ora||T))/1000);b.ora=T;let posa='fermo',su=0;
 const libero=k=='orso'||b.i==null||!ALBERI[b.i]||b.fatto&&T>b.lav,m=libero?TANA_FR[k]:{x:ALBERI[b.i][0]+(b.i%3==2?-15:15),y:ALBERI[b.i][1]+3},dx=m.x-b.x,dy=m.y-b.y,l=Math.hypot(dx,dy),v=(libero?38:Math.max(75,l*2.5)*corsa(b))*dt;
 if(calmo){b.x=TANA_FR[k].x;b.y=TANA_FR[k].y}
 else if(l>.01){if(l<=v){b.x=m.x;b.y=m.y}else{b.x+=dx/l*v;b.y+=dy/l*v}if(Math.abs(dx)>1)b.sin=dx<0;posa=T%300<150?'a':'b'}
 else if(b.lav>T)posa='lavoro';
 const allegro=gioia(b,T),zz=dorme(b,T,!libero||posa!='fermo'||allegro);if(posa=='fermo'){if(allegro)posa='lavoro';else if(T%4100<150||zz)posa='chiude'}su+=allegro;
 if(posa=='chiude'&&zz&&!calmo&&T-(b.zeta||0)>1100){b.zeta=T;lancia1({x:b.x+6,y:b.y-14,vx:5,vy:-9,d:1.4,onda:1.5,o:segno('zeta')})}
 const o=img('fr'+k+posa,()=>animaleFr(k,posa)),x=Math.round(b.x),y=Math.round(b.y)-su;g.save();g.globalAlpha=velato(b,T);if(b.sin&&(posa=='a'||posa=='b')){g.translate(x*2,0);g.scale(-1,1)}g.drawImage(o,x-(o.width>>1),y-o.height);g.restore()}
// le api: poche e tranquille di solito, uno sciame mentre volano a maturare la frutta. Di notte e in inverno restano nell'arnia
function sciame(g,T,L){const fr=S.fr,vola=fr.volo>0,A=fr.alberi,q=vola?6+A.length*2:L.notte>.4||STG=='inverno'?0:Math.min(5,1+A.length);
 for(let i=0;i<q;i++){const per=vola?1500+i*70:5200+i*640,t=calmo?.5+i*7.3:T/per+i*7.3,giro=Math.floor(t),u=t-giro,[ax,ay]=ALBERI[(giro*3+i)%A.length],s=u<.2?u/.2:u>.8?(1-u)/.2:1,e=s*s*(3-2*s),X=ARNIA[0]+(ax-ARNIA[0])*e+(calmo?0:Math.sin(T/330+i*2)*9*e),Y=ARNIA[1]-11+(ay-25-ARNIA[1]+11)*e+(calmo?0:Math.sin(T/210+i)*4),sin=(u<.5)==(ax<ARNIA[0]);
  if(u>.02&&u<.98)g.drawImage(img('ape'+(Math.floor(T/70+i)%2)+sin,()=>ape(Math.floor(T/70+i)%2,sin)),Math.round(X)-4,Math.round(Y)-3)}}
function disegnaFrutteto(){const T=Date.now(),f=fase(),H=ALTO_ST,k=scatto?7:Math.max(2,Math.ceil(scala()*(devicePixelRatio||1))),fr=S.fr,n=fr.alberi.length;
 if(cv.width!=144*k||cv.height!=H*k){cv.width=144*k;cv.height=H*k}
 const g=cv.getContext('2d');g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,144,H);const L=luce(f);g.imageSmoothingEnabled=false;
 g.drawImage(img('bgfr'+f+n,()=>sfondoFrutteto(f,n)),0,0);decora(g,'frutteto',T);scuoti(g,T,f);festaS(g,T);
 // alberi, dal fondo in avanti: in fiore, con i frutti acerbi, maturi
 for(const i of [3,4,5,0,1,2]){const p=fr.alberi[i];if(!p)continue;const [x,y]=ALBERI[i],q=(T-p.s)/(p.e-p.s),st=q>=1?2:q>.45?1:0,r=st>1?p.r||0:0,o=img(`al${p.c}${st}${r}${p.f||''}`,()=>p.f?inFiore(alberoF(p.c,st,r)):alberoF(p.c,st,r)),an=calmo?0:st>1?Math.sin(T/260+i)*.035:fr.volo>0?Math.sin(T/60+i)*.02:0;
  if(carico?.i==i){const C=carico,k=Math.ceil(15*(1-C.presi/C.N)),u=img(`alc${C.c}${k}`,()=>alberoCarico(C.c,k)),t=(T-C.colpo)/300,a=calmo?0:t<1?Math.sin(t*16)*.2*(1-t):Math.sin(T/200)*.04;g.save();g.translate(x,y+1);if(a)g.transform(1,0,a,1,0,0);g.drawImage(u,-20,-u.height);g.restore();if(!calmo&&!C.via&&T%600<20)lancia1({x:x+caso(-16,16),y:y-caso(18,40),vy:-10,d:.9,o:segno('stella')});barraTempo(g,x-15,y+1,30,C.via?Math.max(0,1-C.eta/DURA_F):1,'pronto');continue}
  g.save();g.translate(x,y+1);if(an)g.transform(1,0,an,1,0,0);g.drawImage(o,-20,-o.height);g.restore();barraTempo(g,x-15,y+1,30,Math.min(1,q),q>=1?'pronto':'')}
 {const [x,y]=ARNIA,q=fr.miele/capArnia(S),h=Math.min(6,Math.floor(q*6)),pieno=q>=1,o=img('ar'+(pieno?7:h),()=>arnia(pieno?1:Math.min(.99,h/6))),b=pieno&&!calmo?Math.round(Math.abs(Math.sin(T/260))*2):0;g.drawImage(o,x-12,y-o.height-b);barraTempo(g,x-13,y-1,26,q,pieno?'pronto':'')}
 amacaV(g,T);visitatore(g,T,'frutteto');bestiolaFr('scoia',g,T);bestiolaFr('orso',g,T);
 {const F=fruttaiolo,posa=T<F.fino?F.posa:'',sal=gioia({gioia:F.salto},T),p=sal&&!posa?'r':posa,b=p||calmo?0:Math.floor(T/600)%2;g.drawImage(img(`m${f}${b}${p}`,()=>man(f,b,p)),F.x-3,160+PRATO-sal)}
 sciame(g,T,L);animaleInScena(g,T);
 g.globalCompositeOperation='source-atop';const [vr,vg,vb,va]=L.velo;g.fillStyle=`rgba(${vr|0},${vg|0},${vb|0},${va})`;g.fillRect(0,0,144,H);g.globalCompositeOperation='source-over';
 const a=Math.max(0,(L.notte-.3)/.7);if(a)lucciole(g,T,a,H);
 sfarfalla(g,T,L);disegnaSorpresa(g,T);particelle(g,T);if(!calmo)uccelli(g,T,L);dietro(g,T,L,f);accese(g,L);meteoScena(g,T,L,H);orologio();
 $('campo').style.background=mix(tinta(['#a9a050','#86bd48','#6cc244'][f]),'#'+[vr,vg,vb].map(v=>(v|0).toString(16).padStart(2,'0')).join(''),va)}
let bal=[],bfr=[],bar=null;
function alberi(){$('alberi').textContent='';bal=[];const posa=(b,x,y,w,h)=>Object.assign(b.style,{left:(x-w/2)/1.44+'%',width:w/1.44+'%',top:(y-h)/ALTO_ST*100+'%',height:h/ALTO_ST*100+'%'});
 S.fr.alberi.forEach((p,i)=>{const [x,y]=ALBERI[i],b=el('button'),s=el('span');b.id='a'+i;posa(b,x,y+5,46,i<3?48:46);b.append(s);b.onclick=()=>toccaAlbero(i);$('alberi').append(b);bal.push([b,s])});
 const b=el('button'),s=el('span');b.id='arnia';posa(b,ARNIA[0],ARNIA[1]+2,34,30);b.append(s);b.onclick=()=>prendiMiele(true);$('alberi').append(b);bar=[b,s]}
FRUTTA.forEach((c,i)=>{const b=el('button'),t=el('span');b.id='f'+i;b.append(icona(frutta(i)),t);b.onclick=()=>{const fr=S.fr;if(i<fr.unl){fr.sel=i;suono(440);messaggio(`${c.tante}: cresceranno su ogni albero dopo il prossimo raccolto.`)}
  else if(i==fr.unl&&paga(c.sblocco)){fr.unl++;fr.sel=i;suono(392,523,659,784);arriva('f',{arrivo:{z:'frutteto',i},cosa:`Ora puoi coltivare ${c.art}!`,info:`Tempo: ${esteso(fasciaFr(i))}. Valore: ${num(prezzoFr(S,i))} monete.`})}
  else{suono(160);messaggio(i==fr.unl?`${c.n}: si sblocca con ${num(c.sblocco)} monete.`:'Prima sblocca il frutto precedente.')}aggiorna()};$('frutti').append(b);vesti(b,t);bfr.push([b,t])});
const costoFrutteto=()=>S.fr.alberi.length<MAXALBERI?COSTI_ALBERI[S.fr.alberi.length]:1/0;
const nomiFr=ks=>ks.filter(k=>S.fr.up[k]<MIGLIORIE_FR[k].max&&S.coins>=costoMigFr(S,k)).length;
function aiutoFr(){if(carico)return carico.via?`Scuoti in fretta: ${carico.presi} frutti su ${carico.N}!`:'Un albero è carico: toccalo più volte per scuoterlo!';const fr=S.fr,tot=fr.cnt.reduce((a,b)=>a+b,0);
 if(fr.miele>=capArnia(S)&&!fr.up.orso)return 'L\'arnia è piena! Toccala per prendere il miele.';
 if(tot<3)return fr.alberi.some(p=>p&&Date.now()>=p.e)?'La frutta è matura! Tocca l\'albero per raccoglierla.':'L\'albero è in fiore: la frutta arriva da sola, aspetta un po\'...';
 if(fr.volo>0)return `Api in volo: la frutta matura al doppio della velocità per ${Math.ceil(fr.volo)} s!`;
 const nc=costoFrutteto(),np=fr.unl<FRUTTA.length?FRUTTA[fr.unl].sblocco:1/0;
 if(np<=nc&&np<1/0)return S.coins>=np?`Puoi sbloccare: ${FRUTTA[fr.unl].n}! Tocca qui sotto.`:`Prossimo frutto, ${FRUTTA[fr.unl].n}: ${suDi(np)}`;
 if(nc<1/0)return S.coins>=nc?'Puoi ingrandire il frutteto e avere un albero in più!':`Frutteto più grande: ${suDi(nc)} monete`;
 return 'Le api fanno il miele finché la frutta cresce: raccoglila appena è matura!'}
function aggiornaFr(){const fr=S.fr,n=Date.now();
 carte('f',bfr,FRUTTA,fr.unl,fr.sel,fasciaFr,i=>prezzoFr(S,i),'matura','Frutto bloccato');carteM('f');
 classe($('bmig'),nomiFr(Object.keys(MIGLIORIE_FR))||FRUTTA.some((c,i)=>i<fr.unl&&S.coins>=costoLivFr(S,i))?'nuovo':'');classe($('bcasa'),S.coins>=costoFrutteto()?'nuovo':'');
 bal.forEach(([b,s],i)=>{const p=fr.alberi[i];if(!p)return;const r=(p.e-n)/1000;if(carico?.i==i){testo(s,carico.via?'':'Scuoti!');classe(s,carico.via?'':'gesto oro');if(b.ariaLabel!='Albero carico: scuotilo')b.ariaLabel='Albero carico: scuotilo';return}testo(s,r>0?dur(Math.ceil(r)):'');classe(s,r>0?'tempo':'');const a=`Albero, ${prodM('f',p.c).tante.toLowerCase()}: `+(r>0?'in crescita':'da raccogliere');if(b.ariaLabel!=a)b.ariaLabel=a});
 if(bar){const q=Math.floor(fr.miele/capArnia(S)*100);testo(bar[1],q>99?'Miele!':'');classe(bar[1],q>99?'gesto miele':'');const a=q>99?'Arnia piena: tocca per prendere il miele':`Arnia, piena al ${Math.floor(q/10)*10}%`;if(bar[0].ariaLabel!=a)bar[0].ariaLabel=a}}
// il frutteto intero, con gli alberi carichi: per le finestre
const frutteto=(n,f)=>{const o=new Px(144,ALTO_ST);o.put(sfondoFrutteto(f,n),0,0);for(const i of [3,4,5,0,1,2])if(i<n){const a=alberoF(S.fr.sel,2);o.put(a,ALBERI[i][0]-20,ALBERI[i][1]+1-a.h)}const a=arnia(.7);return o.put(a,ARNIA[0]-12,ARNIA[1]-a.h)};
const GIU_FR=[0,86,86,68,50,36,36],vistaFr=(n,f,giu)=>{const o=new Px(LW,LH);return o.put(frutteto(n,f),-5,-giu)};
const SCENE_FR=[null,['Tutto pulito!','lancio',['#6d7a35','#8a5630']],['Che bel muretto!','pioggia',['#b6c0c4','#8a959b']],['Che fioritura!','pittura',['#ff9fb8','#ffd84a','#a67be0']],['Arrivano le api!','vortice',['#ffc92e','#3a2214']],['Che meraviglia!','cascata',['#a67be0','#d3b4f7','#ffd23f']]];
function ampliaFr(n){const giu=GIU_FR[n];scena({st:n,fr:true,f0:fase(),f1:fase(),s:SCENE_FR[n],a:f=>['fa'+f+n+S.fr.sel,()=>vistaFr(n,f,giu)],b:f=>['fb'+f+n+S.fr.sel,()=>vistaFr(n+1,f,giu)],x:0,y:0,lato:6},FRUTTETI[n].fai,'Si comincia!')}
const schedaFrutteto=()=>schedaZona({titolo:'Il tuo frutteto',posti:()=>S.fr.alberi,max:MAXALBERI,livelli:FRUTTETI,costi:COSTI_ALBERI,cosa:'Alberi',uno:'albero',fama:S.eq?[[COIN,'In ogni zona tutto vale',n=>1+FAMA.albero*(n-1)]]:[[crop(2,2),'Tutti gli altri prodotti valgono',n=>1+FAMA_V.albero*(n-1)]],vista:(k,n)=>vistaFr(k,fase(),GIU_FR[n]),nuovo:n=>cresci(n),festa:n=>ampliaFr(n),finito:'Il frutteto è al completo!',come:'Come funziona',
 passi:()=>['Tocca un albero quando la frutta è matura: poi ricresce da sola.','Finché la frutta cresce, le api riempiono l\'arnia.',`Tocca l'arnia piena: prendi il miele e le api fanno maturare la frutta al doppio della velocità per ${voloApi(S)} s.`]});
function miglioraFr(){apri('Migliora',x=>{const att=[...['pota','fiori','api'],...Object.keys(MIGLIORIE_FR).filter(k=>MIGLIORIE_FR[k].nu)],aiu=['scoia','orso'];
 const [xg,xt,xa]=schede(x,'frutteto',[['frutta-fr','Frutta',frutta(4),()=>FRUTTA.filter((c,i)=>i<S.fr.unl&&S.coins>=costoLivFr(S,i)).length],['cura-fr','Alberi e api',MIELE,()=>nomiFr(att)],['aiutanti-fr','Aiutanti',animaleFr('scoia','fermo'),()=>nomiFr(aiu)]]);
 $('foglio').classList.add('mig');prodottiM(xg,'Frutta',FRUTTA,S.fr,i=>frutta(i),maestriaFr,sogliaFr,costoLivFr,prezzoFr);
 const IC={pota:alberoF(4,2),fiori:MIELE,api:ape(1)};
 pagina(xt,'Alberi e api');for(const k of att)migliorM(xt,MIGLIORIE_FR[k],k,IC[k]||iconaNu(k),S.fr.up,costoMigFr);
 pagina(xa,'Aiutanti','lavorano da soli');etPod(xa,['aiuti']);const w=gruppo(xa,'t2');for(const k of aiu)migliorM(w,MIGLIORIE_FR[k],k,animaleFr(k,'fermo'),S.fr.up,costoMigFr,1);
 xa.append(el('p','sugg','Con scoiattolo e orsetto insieme il frutteto va avanti da solo e rende anche a gioco chiuso.'))})}
function scopriFr(){S.fr.visto=true;salva(true);suono(392,523,659,784,1047);novita({titolo:'Nuova zona!',foto:[[alberoF(4,2),2],[MIELE,4]],cosa:'Hai scoperto un frutteto!',info:'Per ora ci sono un albero, un\'arnia e tanti rovi. Raccogli la frutta, prendi il miele e fallo diventare un frutteto reale!',tasto:'Vai al frutteto',fai:()=>cambia('frutteto')})}
// anteprima, come quella del pollaio: la partita vera resta ferma e intatta
function provaFrutteto(){salva(true);prova=JSON.stringify({...S,t:Date.now()});const d=JSON.parse(prova);d.spi=spiProva('h');d.runs=Math.max(d.runs,PODERI_FRUTTETO);d.house=Math.max(d.house,10);d.gold=Math.max(d.gold,150);d.coins=Math.max(d.coins,2e13);d.st={...d.st,visto:true};d.po={...d.po,visto:true};d.fr={...nuovoFrutteto(),visto:true};d.t=0;carica(d);riprendi();cambia('frutteto');messaggio('Prova: la tua partita è al sicuro.')}
function provaGuida(){salva(true);prova=JSON.stringify({...S,t:Date.now()});const d=nuovo(S.name);d.mute=S.mute;d.vib=S.vib;d.musica=S.musica;d.guida=true;carica(d);msgT=0;cambia('orto');zolle();riprendi();aggiorna()}
function esciProva(){if(!prova)return;const d=JSON.parse(prova);prova=null;spostaF=0;if(col)viaC();carica(d);if(zona=='pollaio'||zona=='frutteto')cambia('orto');riprendi()}
$('besci').onclick=()=>{suono(440,330);esciProva()};

// ========== RICHIESTE DEL MERCATO: quello che raccogli conta da solo e si vende comunque ==========
$('brich').prepend(icona(BACHECA));
const chiede={};for(const [z,l] of [['o',bs],['s',bp],['p',bg]])l.forEach(([b],c)=>{const e=el('span','chiede');b.append(e);chiede[z+c]=e});
function segnaR(z,c,n){if(c>5){S.mut[z].n[c-6]+=n;return}S.alb[z][c]+=n;for(const r of S.mer.r){if(!r?.p||completa(r))continue;for(const p of r.p)if(p.z==z&&p.c==c)p.f=Math.min(p.n,p.f+n);if(completa(r)){suono(659,784,988);messaggio(`${ABITANTI[r.v].n}: richiesta pronta! Tocca la bacheca.`)}}}
function passoR(){if(!haRichieste(S))return;const m=S.mer;
 if(!m.visto){if(!libero()||ev||!calmaN())return;m.visto=true;m.r[0]=nuovaRichiesta(S);salva(true);suono(392,523,659,784);const r=m.r[0],p=r.p[0];
  svela(`${ABITANTI[r.v].n} ha una richiesta per te! Tocca qui.`,{titolo:'Richieste del mercato!',foto:[[volto(r.v),5],[BACHECA,4]],cosa:`${ABITANTI[r.v].n} ha bisogno di te!`,info:`Servono: ${nomeP(p.z,p.c)} x${p.n}. Ogni richiesta completata ti dà un premio extra, senza scadenza. Le trovi sulla bacheca in alto.`});return}
 for(let i=0;i<postiR(S);i++){const r=m.r[i];if(!r||r.q!=null&&S.gioco>=r.q){m.r[i]=null;m.r[i]=nuovaRichiesta(S);if(Date.now()>msgT)messaggio(`Nuova richiesta: ${ABITANTI[m.r[i].v].n}.`)}}}
const nuB=()=>S.alb.nu;
function aggiornaR(){const b=$('brich'),su=haRichieste(S)&&S.mer.visto,R=su?S.mer.r.filter(r=>r?.p):[],pronte=R.filter(completa).length,nuove=su&&haAlbum(S)&&S.alb.visto&&nuB().length>0;b.hidden=!su;classe(b,pronte?'pronta':'');b.toggleAttribute('data-stella',!!nuove);testo(b.lastElementChild,pronte?'!':R.length?R.length+'':'');
 const a=`Bacheca. Richieste: ${R.length}${pronte?`, pronte: ${pronte}`:''}${nuove?'. Nuove stelle':''}`;if(b.ariaLabel!=a)b.ariaLabel=a;
 const manca={};for(const r of R)for(const p of r.p)if(p.f<p.n)manca[p.z+p.c]=Math.max(manca[p.z+p.c]||0,p.n-p.f);for(const k in chiede)testo(chiede[k],manca[k]?manca[k]+'':'')}
const pagaR=r=>premioR(S,r)*(S.doppio>0?2:1);
let festaR=0;const inBacheca=()=>$('foglio').open&&$('foglio').dataset.t=='Bacheca';
function chiudiR(i){S.mer.r[i]={q:S.gioco+ATTESA_R*postiR(S)};salva(true);aggiorna()}
function richieste(k){festaR=0;if(k)scelta.bacheca=schedaN(k);const firma=()=>JSON.stringify(S.mer.r.map(r=>r?.p?r.p.map(p=>[p.z,p.c,p.n,r.v]):0));
 apri('Bacheca',x0=>{let x=x0;if(haAlbum(S)){const [xr,xo,xa,xq]=schede(x0,'bacheca',[['richieste','Richieste',BACHECA,()=>S.mer.r.filter(completa).length],['obiettivi','Obiettivi',STELLA,()=>nuoviIn(1)],['album','Album',ALBUM,()=>nuoviIn(2)],['rari','Rarità',figuraP('o',0,4),()=>nuoviIn(3)]]);obiettivi(xo);album(xa);collezione(xq);x=xr}else{scelta.bacheca=0;$('foglio').className='sola'}$('foglio').classList.add('bach');
  const f0=firma();righeF.push(()=>{if(!festaR&&!scelta.bacheca&&firma()!=f0){festaR=1;setTimeout(()=>{if(inBacheca())richieste()},0)}});
  S.mer.r.slice(0,postiR(S)).forEach((r,i)=>{if(!r?.p){const e=el('div','rattesa'),d=el('div'),s=el('span'),av=el('span','avanza'),bi=el('i');av.append(bi);d.append(el('b','','Foglio libero'),s,av);e.append(icona(iconaPot('tempo')),d);righeF.push(()=>{const m=Math.max(1,(r?.q||0)-S.gioco);testo(s,`La prossima richiesta arriva tra ${dur(m)} di gioco.`);bi.style.width=Math.max(0,1-m/(ATTESA_R*postiR(S)))*100+'%'});x.append(e);return}
   const A=ABITANTI[r.v],box=el('div','richiesta'),t=el('div','rtesta'),d=el('div'),frase=el('small','',A.d),l=el('div','rprod');d.append(el('b','',A.n),frase);t.append(icona(volto(r.v)),d);
   for(const p of r.p){const w=el('div'),s=el('strong'),av=el('span','avanza'),bi=el('i');av.append(bi);w.append(icona(figuraP(p.z,p.c)),el('span','nomep',nomeP(p.z,p.c)),av,s);l.append(w);righeF.push(()=>{testo(s,p.f>=p.n?'Fatto!':p.f+'/'+p.n);classe(w,p.f>=p.n?'ok':'');bi.style.width=p.f/p.n*100+'%'})}
   const fo=el('div','rfondo'),pr=el('div','rpremio'),v=el('span'),mo=el('b'),k=el('button','compra','Consegna'),ca=el('button','rcambia neutro','Cambia'),bo=el('div','rtasti');ca.ariaLabel='Cambia richiesta';v.append(icona(COIN),mo);if(r.g)v.append(icona(GEMMA),el('b','dia1','1'));v.setAttribute('role','img');pr.append(el('small','','Premio'),v);bo.append(ca,k);fo.append(pr,bo);box.append(t,l,fo);x.append(box);
   righeF.push(()=>{if(festaR)return;testo(mo,num(pagaR(r)));const a=`${num(pagaR(r))} monete${r.g?' e 1 diamante':''}`;if(v.ariaLabel!=a)v.ariaLabel=a;const c=completa(r);k.disabled=!c;ca.hidden=c;classe(box,c?'richiesta pronta':'richiesta')});
   k.onclick=()=>{if(festaR||!completa(r)||S.mer.r[i]!=r)return;const q=pagaR(r);festaR=1;S.coins+=q;S.life+=q;if(r.g)S.gemme++;S.mer.fatte++;chiudiR(i);suono(523,659,784,1047,1319);k.disabled=true;testo(mo,'+'+num(q));testo(frase,'Grazie mille, sei un tesoro!');box.className='richiesta pronta grazie';setTimeout(()=>{if(festaR&&inBacheca())richieste();festaR=0},1500)};
   let sicuro=0;ca.onclick=()=>{if(Date.now()-sicuro>4000){sicuro=Date.now();ca.textContent='Sicuro?';ca.ariaLabel='Sicuro? Tocca ancora per cambiare';testo(frase,'Se cambi, quello raccolto per questa richiesta non conta più.');setTimeout(()=>{if(!ca.isConnected||festaR)return;ca.textContent='Cambia';ca.ariaLabel='Cambia richiesta';testo(frase,A.d)},4000);return}if(S.mer.r[i]==r){chiudiR(i);richieste()}}});
  x.append(el('p','nota','Quello che raccogli mentre giochi conta da solo e lo vendi lo stesso: il premio è in più. Il numero arancione qui sotto, sui prodotti, dice quanti ne mancano.'))});if(k)portaA()}
// con una richiesta pronta si apre lì, altrimenti sulla novità più recente
$('brich').onclick=()=>{suono(440,554);if(S.mer.r.some(completa)){scelta.bacheca=0;richieste()}else richieste(S.alb.visto&&nuB().at(-1))};

// ========== GUIDA INIZIALE: semina, raccogli, vendi, zolla, due dita insieme, migliora la carota, altra zolla, tetto. Non si può saltare: ogni passo si ricava dallo stato, anche dopo una ricarica ==========
for(const [k,o] of [['freccia',FRECCIA],['mano',MANINA],['mano2',MANINA]]){const px=o.img(),c=$(k);c.width=px.width;c.height=px.height;c.getContext('2d').drawImage(px,0,0)}
const TAB={conc:'attrezzi',zappa:'attrezzi',racc:'attrezzi',semi:'attrezzi'},MANCIA=5,PREMIO_DITA=10,PROVE_DITA=8; // regali che accorciano l'attesa; tocchi con un dito solo dopo i quali si va avanti lo stesso
// due dita: lo schermo deve sentirne più di uno. Contano due zolle diverse toccate mentre sono giù due dita
const DITA2=navigator.maxTouchPoints>1,ditaS=()=>S.due||={s:0,r:0,e:0};let dueT=0,ultimeZ=[];
// trascinare: vale un gesto solo che passa su almeno due zolle. Se si toccano una alla volta, la guida lo fa notare; dopo un po' va avanti lo stesso
const TOCCO=navigator.maxTouchPoints>0,PROVE_TRA=5,traS=()=>S.tra||={s:0,r:0,e:0};let gestoS=null,toccate=0,chiesto=false;
const insieme=i=>{const n=Date.now(),e=S.plots[i].e;for(const q of S.plots)if(q&&q.e>n)q.e=e}; // maturano tutte insieme
function segnaTra(i,k){const D=traS(),n=Date.now();if(k=='s')insieme(i);
 if(gestoS){const g=gestoS.fatte||={s:0,r:0};if(++g[k]>1&&!D[k]){D[k]=1;D.e=0;suono(659,880)}toccate=0}else if(chiesto){D.e++;toccate++}
 const basta=D.e>=PROVE_TRA;if(basta)D.s=D.r=1;
 if(D.s&&D.r){S.stri=basta?S.stri:2;S.coins+=PREMIO_DITA;suono(659,784,988,1319);fluttua(50,centro(i)[1]*scala()-40,`+${PREMIO_DITA} monete`,'oro');messaggio(basta?`Va bene così! Trascinando il dito farai prima. Premio: +${PREMIO_DITA} monete!`:`Che velocità! Tutte in un gesto solo. Premio: +${PREMIO_DITA} monete!`);msgT=n+2000;salva(true)}}
function segnaDita(i,k){if(S.guida&&tappa()?.tra)return segnaTra(i,k);if(!S.guida||!tappa()?.due)return;const D=ditaS(),n=Date.now(),piu=n-dueT<2500;ultimeZ=ultimeZ.filter(q=>n-q.t<1500&&q.k==k&&q.i!=i);const ok=piu&&ultimeZ.some(q=>q.piu);ultimeZ.push({i,k,t:n,piu});D.e++;
 if(k=='s')insieme(i);
 if(ok&&!D[k]){D[k]=1;D.e=0;if(!(D.s&&D.r)){suono(659,880);messaggio(k=='s'?'Perfetto, due in un colpo solo!':'Perfetto! Ora semina allo stesso modo.');msgT=n+1300}}
 const basta=D.e>=PROVE_DITA;if(basta)D.s=D.r=1;
 if(D.s&&D.r){S.coins+=PREMIO_DITA;suono(659,784,988,1319);fluttua(50,centro(i)[1]*scala()-40,`+${PREMIO_DITA} monete`,'oro');messaggio(basta?`Va bene così! Con due dita insieme farai prima. Premio: +${PREMIO_DITA} monete!`:`Che velocità! Premio: +${PREMIO_DITA} monete!`);msgT=n+1800;salva(true)}}
// tappe della guida, in ordine: [fatto?, costo, per cosa, dove, invito, spiegazione dentro la finestra]
const zollaG=(n,vai)=>({fatto:()=>S.plots.length>n,costo:()=>costoZolla(n),per:'una nuova zolla',dove:'z'+n,vai});
const TAPPE=[zollaG(1,'Compra una seconda zolla: tocca il cartello!'),
 ...(DITA2?[{due:true,fatto:()=>!!(S.due&&S.due.s&&S.due.r),costo:()=>0}]:[]),
 {fatto:()=>S.lv[0]>0,costo:()=>costoLiv(S,0),per:'migliorare la carota',mig:'c0',vai:'Tocca Migliora: farai valere di più le carote.',dentro:'Spendi sempre le monete: ogni acquisto ti fa guadagnare di più. Tocca il prezzo verde!'},
 zollaG(2,'Compra un\'altra zolla: più zolle, più raccolto!'),
 ...(TOCCO?[{tra:true,fatto:()=>!!(S.tra&&S.tra.s&&S.tra.r),costo:()=>0}]:[]),
 {fatto:()=>S.house>0,costo:()=>costoCasa(S),per:'riparare il tetto',casa:true,vai:'Tocca Casa per riparare il tetto!',dentro:'Ogni riparazione fa valere tutto il 20% in più. Tocca il pulsante verde!'}];
const tappa=()=>TAPPE.find(t=>!t.fatto());
// t = cosa dire, dove = id del pulsante da indicare (o niente se bisogna solo aspettare), dove2 = la seconda zolla da toccare insieme
function passoGuida(){const p=S.plots,n=Date.now(),pronte=[],vuote=[];p.forEach((q,i)=>!q?vuote.push(i):n>=q.e&&pronte.push(i));const [pronta=-1]=pronte,[vuota=-1]=vuote,cresce=p.length-pronte.length-vuote.length,sacca=quanti(),qui=pronta>=0?'z'+pronta:vuota>=0?'z'+vuota:null;
 if(!S.life){if(sacca)return{t:'Ottimo! Ora tocca Vendi.',dove:'bvendi'};
  return pronta>=0?{t:'È pronta! Toccala per raccoglierla.',dove:'z'+pronta}:vuota>=0?{t:'Tocca la terra per seminare una carota.',dove:'z'+vuota}:{t:'La carota sta crescendo...'}}
 const o=tappa();if(!o)return{t:''};
 if(o.due){const D=ditaS(),coppia=(L,t)=>({t,dove:'z'+L[0],dove2:'z'+L[1]});
  if(pronte.length>1)return D.r?{t:'Raccogli le carote.',dove:qui}:coppia(pronte,'Ora raccogli con due dita: tocca le due carote insieme!');
  if(vuote.length>1)return D.s?{t:'Semina di nuovo.',dove:qui}:coppia(vuote,'Usa due dita: tocca le due zolle nello stesso momento!');
  if(vuota>=0)return{t:'Semina anche questa zolla.',dove:'z'+vuota};
  return cresce?{t:pronta>=0?'Aspetta che siano pronte tutte e due...':'Crescono insieme: tieni pronte due dita...'}:{t:'Raccogli la carota.',dove:qui}}
 if(o.tra){const D=traS(),fila=L=>L.filter(i=>(i/4|0)==(L[0]/4|0)),gesto=(L,t)=>{const f=fila(L);return{t:toccate?'Non toccarle una per una: tieni giù il dito e fallo scorrere!':t,dove:'z'+f[0],fino:'z'+f.at(-1)}};
  if(pronte.length==p.length)return D.r?{t:'Raccogli le carote.',dove:qui}:gesto(pronte,'Tieni giù il dito sulla prima carota e trascinalo fino all\'ultima!');
  if(vuote.length==p.length&&!D.s)return gesto(vuote,D.r?'Raccolte tutte! Ora trascina il dito allo stesso modo per seminare.':'Tieni giù il dito sulla prima zolla e trascinalo fino all\'ultima!');
  if(D.r&&pronta>=0)return{t:'Raccogli anche questa.',dove:'z'+pronta};
  if(vuota>=0)return vuote.length>1&&!D.s&&pronta<0?gesto(vuote,'Trascina il dito sulle zolle vuote per seminarle!'):{t:'Semina anche questa zolla.',dove:'z'+vuota};
  return{t:'Aspetta che siano pronte tutte: le raccoglierai con un gesto solo...'}}
 const costo=o.costo();
 if(S.coins>=costo)return{t:o.vai,o};
 if(sacca&&(S.coins+valore()>=costo||sacca>=p.length*4))return{t:'Vendi quello che hai raccolto.',dove:'bvendi'};
 const sa=!!(S.tra&&S.tra.s&&S.tra.r); // imparato a trascinare, non si indica più una zolla sola
 return{t:`${sa?'Trascina il dito sulle zolle':'Semina e raccogli'}: ${num(S.coins)}\u00a0/\u00a0${num(costo)} per ${o.per}.`,dove:!sa&&n-dito.t>2500?qui:null}} // la freccia torna se ci si ferma
// il pulsante giusto per un acquisto, dentro o fuori dalle finestre
const inMigliora=()=>$('foglio').open&&$('foglio').dataset.t=='Migliora',inCasa=()=>$('foglio').open&&$('foglio').dataset.t.startsWith('Casa di ');
function bersaglio(o){if(o.mig){if(!inMigliora())return $('foglio').open?null:$('bmig');const l=$('l-'+(TAB[o.mig]||'colture'));return l.getAttribute('aria-selected')=='true'?document.querySelector(`#fcorpo [data-k="${o.mig}"]`):l}
 if(o.casa)return inCasa()?document.querySelector('#fcorpo .compra.largo'):$('foglio').open?null:$('bcasa');return $('foglio').open?null:$(o.dove)}
let mirato=null;
function punta2(b,b2,fino){const c=$('campo').getBoundingClientRect(),r=b.getBoundingClientRect();if(r.bottom<=c.bottom+4&&r.top>=c.top-4)punta(b,b2,fino);else $('mira').hidden=true} // dopo lo scorrimento
function punta(b,b2,fino){const m=$('mira'),m2=$('mira2');m2.hidden=true;if(!b){m.hidden=true;mirato=null;return}
 const dentro=$('foglio').contains(b),casa=dentro?$('foglio'):document.body;if(m.parentNode!=casa)casa.append(m);
 if(b!=mirato&&dentro&&$('fcorpo').contains(b)&&b.classList.contains('compra'))b.scrollIntoView({block:'center'});mirato=b;
 let r=b.getBoundingClientRect();const c=$('campo').getBoundingClientRect();if(/^z\d/.test(b.id)&&(r.bottom>c.bottom+4||r.top<c.top-4)){if(S.guida&&!strisce.size)$('campo').scrollTop+=r.bottom>c.bottom?r.bottom-c.bottom+10:r.top-c.top-40;else{m.hidden=true;return}return punta2(b,b2,fino)}
 if(fino){const f=fino.getBoundingClientRect();r={left:r.left,top:r.top,width:f.right-r.left,height:r.height}}
 const cl=fino?'tra':b2?'due':/^[spgf]\d|^l-|chiudi|bgemme|^bzona/.test(b.id)?'sotto':'';classe(m,cl);const metti=(m,r)=>{m.hidden=false;Object.assign(m.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})};metti(m,r);if(b2)metti(m2,b2.getBoundingClientRect())}
function dilloDentro(t){const f=$('fguida');f.hidden=!t;testo(f,t||'');f.classList.toggle('esci',/la X\.$/.test(t||''))}
let tappaIn=null; // tappa in corso quando si è aperta la finestra: se cambia, è stata comprata
function passoG(d=0){const A=$('aiuto');
 if(!S.guida){if(A.dataset.g&&!colT&&!nuT)delete A.dataset.g;if(!guidaC()&&!guidaN(d)&&!passoDia(d))passoSpinta(d);return}
 $('scena').toggleAttribute('data-tra',!!(S.life&&tappa()?.tra));if(msgT>Date.now()&&!/^(Perfetto|Che velo|Va bene)/.test(msg))msgT=0; // le istruzioni non si coprono
 const altra=document.querySelector('dialog[open]:not(#foglio)'),o=tappa(),f=$('foglio').open,g=`Guida: passo ${S.life?o?TAPPE.indexOf(o)+2:TAPPE.length+1:1} di ${TAPPE.length+1}`;if(A.dataset.g!=g)A.dataset.g=g;
 if(altra){punta(null);dilloDentro('');return}if(zona!='orto')cambia('orto');
 if(!o){if(f)$('foglio').close();fineGuida();return}
 if(!f){tappaIn=null;dilloDentro('');const q=passoGuida();chiesto=!!q.fino;punta(q.o?bersaglio(q.o):q.dove?$(q.dove):null,q.dove2?$(q.dove2):null,q.fino?$(q.fino):null);return}
 const qui=inMigliora()?o.mig:inCasa()&&o.casa;
 if(qui&&S.coins>=o.costo()){tappaIn=o;dilloDentro(o.dentro);punta(bersaglio(o));return}
 if(tappaIn&&tappaIn.fatto()){dilloDentro(`Ben fatto! Ora ogni carota vale ${soldi(prezzo(S,0))} monete. Tocca la X.`);punta($('chiudi'));return}
 dilloDentro('Per continuare la guida, tocca la X.');punta($('chiudi'))}
function fineGuida(){punta(null);dilloDentro('');S.guida=false;delete S.due;delete S.tra;$('scena').removeAttribute('data-tra');delete $('aiuto').dataset.g;salva(true);
 novita({titolo:'Ottimo lavoro!',foto:[[animale('racc','fermo'),4],[animale('semi','fermo'),4]],cosa:'Ora la fattoria è tua!',info:'Il quadratino rosso su un pulsante vuol dire che puoi comprare qualcosa. Presto in Migliora arriveranno la marmotta e il coniglietto, che lavorano da soli.'+(ospite?' Prima di uscire, tocca il tuo nome in alto e copia il codice di salvataggio.':'')})}
// ---------- novità spiegate la prima volta: una finestra, poi la freccia. S.spi: 0 mai vista, 1 freccia accesa, 2 fatta. Resta anche dopo il prestigio
const spiProva=k=>({a:2,m:2,o:2,h:2,i:2,...(k?{[k]:0}:{})}),tastoZ=z=>[$('bzona'),$('bzona2'),$('bzona3')].find(b=>!b.hidden&&b.dataset.z==z)||null,ZONA_DI={o:'orto',s:'stagno',p:'pollaio',f:'frutteto'},SEL_Z={o:()=>sceltoI(S)==null?S.sel:-1,s:()=>S.st.sel,p:()=>S.po.sel,f:()=>S.fr.sel};
const piantato=()=>FRUTTI_R.some(k=>ram(S,k)>0);
// vivo: si può fare adesso; gia: chi l'ha già usata non ha bisogno di spiegazioni; fatto: la freccia ha finito; passo: cosa dire e dove
const NUOVE={
 a:{n:"Albero d'oro",vivo:()=>haAlbero(S)&&matureR()>0,gia:piantato,fatto:piantato,
  apre:()=>({titolo:"L'albero d'oro!",foto:[[iconaPot('seme'),6]],cosa:"Pianta i tuoi semi d'oro!",info:"Ogni frutto dell'albero dà un bonus che resta per sempre, anche nei prossimi poderi. I semi piantati non si perdono: continuano a dare il loro 10%."}),
  passo:f=>{if(!f)return{t:"Tocca Prestigio: lì c'è l'albero d'oro!",b:$('bprest')};if($('foglio').dataset.t!='Prestigio')return null;const l=$('l-albero');if(!l)return null;if(l.getAttribute('aria-selected')!='true')return{t:"Tocca Albero d'oro.",b:l};
   const c=document.querySelector('#fcorpo .acarta .compra');return c.disabled?{t:'Tocca un frutto illuminato.',b:document.querySelector('#fcorpo .frutto.maturo')}:{t:'I frutti illuminati si possono piantare. Tocca il pulsante verde!',b:c}}},
 m:{n:'Mercante',vivo:()=>S.car.resta>0,fatto:()=>S.car.vi>0,quando:()=>!S.car.vi,
  apre:()=>{S.car.resta=Math.max(S.car.resta,SOSTA_M*2);return{titolo:'Un mercante di passaggio!',foto:[[CARRO_M,4]],cosa:'Ha tre offerte per te!',info:'A ogni visita porta cose diverse: diamanti, semi fortunati, monete... Stavolta resta 10 minuti. Poi tornerà ogni 60-90 minuti e si fermerà 5 minuti.',tasto:'Vediamo!'}},
  passo:f=>f?null:zona=='orto'?{t:'Tocca il carro del mercante!',b:$('bmerc')}:{t:"Il mercante è nell'orto: tocca qui!",b:tastoZ('orto')}},
 o:{n:'Prodotto del momento',vivo:()=>!!S.mom&&S.mom.f-S.gioco>5,quando:()=>S.mom.f-S.gioco>60,fatto:()=>!!S.mom&&zona==ZONA_DI[S.mom.z]&&SEL_Z[S.mom.z]()==S.mom.c,
  apre:()=>{const {z,c,m}=S.mom;return{titolo:'Prodotto del momento!',foto:[[figuraP(z,c),5],[STELLA,4]],cosa:`${nomeP(z,c)} vale x${num(m)}!`,info:'Ogni 10 minuti un prodotto diverso vale da 2 a 4 volte tanto. Ha il bordo dorato e il conto alla rovescia: passa a quello finché dura!',tasto:'Ho capito!'}},
  passo:f=>{if(f)return null;const {z,c}=S.mom,q=ZONA_DI[z];return zona==q?{t:S.runs?`Tocca ${nomeP(z,c)}: ora vale di più!`:`Tocca ${nomeP(z,c)}: vale x${num(S.mom.m)} per 10 minuti!`,b:barre[z][c][0]}:{t:`${nomeP(z,c)} ora vale di più: tocca qui!`,b:tastoZ(q)}}},
 i:{n:'Mutazioni',vivo:()=>haIncroci(S),quando:()=>zona=='orto',gia:()=>S.inc.v>0||quanteM()>0,fatto:()=>S.inc.v>0||quanteM()>0,
  apre:()=>({titolo:'Mutazioni!',foto:[[crop(0,2),4],[figI(),5],[crop(1,2),4]],cosa:'Unisci due prodotti, ne nasce uno nuovo!',info:'Sblocca una mutazione una volta sola e poi usala quando vuoi. Alcune rendono di più col dito, altre con gli aiutanti. Ce ne sono per ogni zona e si sbloccano con i diamanti.'}),
  passo:f=>{if(!f)return $('bapri').hidden?{t:'Tocca le mutazioni!',b:$('bincr')}:{t:'Le mutazioni sono qui dentro: tocca!',b:$('bapri')};const b=[...document.querySelectorAll('#fcorpo .vaii:not(:disabled)')].find(q=>q.offsetParent);return $('foglio').dataset.t=='Mutazioni'&&b?{t:'Sblocca la tua prima mutazione!',b}:null}},
 h:{n:'Miele',vivo:()=>haFrutteto(S)&&zona=='frutteto'&&S.fr.miele>=capArnia(S),gia:()=>S.fr.up.orso>0,fatto:()=>false,
  apre:()=>({titolo:"L'arnia è piena!",foto:[[MIELE,5],[frutta(S.fr.sel),4]],cosa:'Prendi il miele!',info:`Le api lo fanno mentre la frutta cresce. Quando lo prendi lo vendi, e le api si alzano in volo: per ${voloApi(S)} secondi la frutta matura al doppio della velocità.`}),
  passo:f=>f?null:{t:"Tocca l'arnia per prendere il miele!",b:$('arnia')}}};
let nuT='',nuK='',nuD=0,nuS=0,nuV='';
function passoSpiega(){const n=Date.now();if(S.guida||!calmaN()||nuK||colT||diaT||passoD||!libero()||ev||col||lot||strisce.size||n<nuD||n-dito.t<700)return;
 if(!S.runs&&!S.spi.q&&S.up.racc&&S.up.semi){S.spi.q=1;salva(true);respiro(60);if(!S.up.tempo){messaggio(`Ora lavorano anche a gioco chiuso, fino a ${oraT(oreS(S))}! Tocca qui.`,()=>{scelta.orto=2;$('bmig').click()});msgT=Date.now()+12e3}return}
 for(const k in NUOVE){const N=NUOVE[k];if(S.spi[k])continue;if(N.gia&&N.gia()){S.spi[k]=2;continue}if(!N.vivo()||N.quando&&!N.quando())continue;S.spi[k]=1;nuS=0;const o=N.apre();salva(true);suono(523,659,784);respiro(60);if(S.runs||prova||!'mo'.includes(k))novita(o);return}}
function guidaN(d){const A=$('aiuto'),f=$('foglio').open;let k=null;for(const q in NUOVE)if(S.spi[q]==1){if(NUOVE[q].fatto()){S.spi[q]=2;salva(true)}else if(!k&&NUOVE[q].vivo())k=q}
 if(k&&libero()&&(nuS+=d)>90){S.spi[k]=2;k=null} // chi non è interessato non se la ritrova sempre davanti
 if(!k){if(nuK){nuK=nuT=nuV='';nuD=Date.now()+2e4;punta(null);dilloDentro('');delete A.dataset.g}return false}
 nuK=k;const altra=document.querySelector('dialog[open]:not(#foglio)'),q=altra?null:NUOVE[k].passo(f);
 if(f||altra){dilloDentro(q?q.t:'');punta(q?q.b:null);return true}
 dilloDentro('');nuT=q.t;msgT=0;if(A.dataset.g!=NUOVE[k].n)A.dataset.g=NUOVE[k].n;let b=q.b;
 if(b&&$('campo').contains(b)){const c=$('campo').getBoundingClientRect(),v=k+zona;let r=b.getBoundingClientRect();if(nuV!=v){nuV=v;if(r.bottom>c.bottom-6||r.top<c.top+40)$('campo').scrollTop+=r.bottom>c.bottom-6?r.bottom-c.bottom+20:r.top-c.top-60;r=b.getBoundingClientRect()}if(r.bottom>c.bottom+4||r.top<c.top-4)b=null}
 punta(b);aiuto();return true}
// ---------- frecce verso i diamanti: partono quando si sbloccano le pubblicità e si vedono una volta sola in tutta la vita della fattoria (S.gdia)
let diaT='',passoD=0,diaS=0;
function passoDia(d=0){const f=$('foglio').open,qui=f&&$('foglio').dataset.t=='Diamanti',zitto=()=>{diaT='';punta(null);dilloDentro('')};
 if(!haPub(S)||S.gdia&&!passoD)return false;
 if(document.querySelector('dialog[open]:not(#foglio)')){if(passoD==2&&$('pubblicita').open||passoD==1&&S.perm.riccio)passoD=0;zitto();return true}
 if(!qui){if(passoD){passoD=0;zitto();return false}if(f){zitto();return true}if((diaS+=d)>60){S.gdia=true;diaS=0;zitto();salva(true);return false}diaT='Novità: gli animali speciali! Tocca i diamanti in alto.';punta($('bgemme'));return true}
 if(!S.gdia){S.gdia=true;passoD=1;salva(true)}diaT='';
 const su=$('l-ottieni').getAttribute('aria-selected')=='true';if(su)passoD=2;
 if(passoD==2){if(!su||pubRimaste()<=0){passoD=0;zitto();return false}dilloDentro(`Guarda una pubblicità e ricevi ${PUBBLICITA.premio} diamanti. Puoi farlo ${PUBBLICITA.alGiorno} volte al giorno.`);punta(document.querySelector('#fcorpo [data-k="pub"]'));return true}
 const c=SPECIALI.riccio.costo(0);if(S.perm.riccio){passoD=0;zitto();return false}
 if(S.gemme>=c){dilloDentro('Hai abbastanza diamanti: chiama il riccio!');punta($('l-gortaggi').getAttribute('aria-selected')=='true'?document.querySelector('#fcorpo [data-k="riccio"]'):$('l-gortaggi'))}
 else{dilloDentro(`Con ${c} diamanti arriva il riccio, che annaffia l'orto. Tocca Ottieni per scoprire come averli.`);punta($('l-ottieni'))}return true}
// ---------- spinta: finita la guida, se per un po' non si compra nulla pur potendo, la freccia lo ricorda. Solo nel primo podere e finché non si apre lo stagno
const ATTESA_S=20,DURATA_S=20,PAUSA_S=60;let spinta=null,fermoS=0,firmaS='';
function possibile(){const ok=c=>S.coins>=c,mg=(k,t)=>S.up[k]<MIGLIORIE[k].max&&ok(costoMig(S,k))&&{mig:k,t};
 for(const [k,t] of [['racc','Puoi chiamare la marmotta: raccoglierà da sola!'],['semi','Puoi chiamare il coniglietto: seminerà da solo!']])if(!S.up[k]&&ok(costoMig(S,k)))return{mig:k,t,subito:true};
 if(S.unl<COLTURE.length&&ok(COLTURE[S.unl].sblocco))return{dove:'s'+S.unl,t:`Puoi sbloccare un nuovo ortaggio: ${COLTURE[S.unl].n}!`};
 if(ok(costoCasa(S)))return{casa:true,t:'Puoi riparare la casa: tutto varrà di più!'};
 for(const i of [S.sel,...COLTURE.keys()])if(i<S.unl&&ok(costoLiv(S,i)))return{mig:'c'+i,t:`Hai monete da spendere: fai valere di più ${COLTURE[i].art||'le carote'}!`};
 return mg('conc','Hai monete da spendere: compra il concime!')||mg('zappa','Hai monete da spendere: migliora la zappa!')||(S.plots.length<MAXZOLLE&&ok(costoZolla(S.plots.length))?{dove:'z'+S.plots.length,t:'Puoi comprare una nuova zolla!'}:null)}
function passoSpinta(d){const via=()=>{spinta=null;punta(null);dilloDentro('')};
 if(S.runs||S.house>=7||!S.life||zona!='orto'||document.querySelector('dialog[open]:not(#foglio)')){via();return}
 const f=S.plots.length+'/'+S.unl+'/'+S.house+'/'+S.lv+'/'+Object.values(S.up);if(f!=firmaS){firmaS=f;fermoS=0;via();return}
 if($('foglio').open){const b=spinta&&(spinta.mig?inMigliora():spinta.casa&&inCasa())&&bersaglio(spinta);punta(b||null);dilloDentro(b?b.id?'Apri questa scheda.':'Tocca qui per comprare.':'');return}
 dilloDentro('');const o=possibile();if(!o){fermoS=Math.min(fermoS,0);spinta=null;punta(null);return}
 fermoS+=d;const da=o.subito?2:ATTESA_S;if(fermoS<da){spinta=null;punta(null);return}
 if(fermoS>da+DURATA_S){fermoS=-PAUSA_S;spinta=null;punta(null);return}
 spinta=o;punta(bersaglio(o))}

// ========== OBIETTIVI E ALBUM: ogni stella dà +1% su tutte le vendite, per sempre ==========
const ICONE_OB=[()=>crop(2,2),()=>pesce(1),()=>UOVO(0),()=>COIN,()=>volto(0),()=>house(12),()=>iconaPot('zappa'),()=>pesce(3),()=>gallina(1),()=>pesce(4),()=>iconaPot('lenza'),()=>UOVO(5),()=>animale('semi','fermo'),()=>SORPRESE.pacco(),()=>iconaPot('tempo'),()=>frutta(4),()=>alberoF(4,2),()=>MIELE];
const PAGINE=[['o','Ortaggi'],['s','Pesci'],['p','Uova'],['f','Frutta']];
// nome e stelle di ogni voce, per dire quale è appena cresciuta
const vociA=()=>[...OBIETTIVI.map((o,i)=>[o.n,stelleO(S,i)]),...PAGINE.flatMap(([z,n])=>[...ZONE[z].lista.map((p,c)=>[nomeP(z,c),stelleA(S,z,c)]),['Pagina '+n,paginaPiena(S,z)?STELLE_PAGINA:0]])];
let primaA=null,primaDi=null;
// novità da leggere: o+indice obiettivo, a+zona+prodotto figurina, g+zona pagina completa, r+zona+prodotto+rarità. Restano finché non si toccano
const CHIAVI_A=[...OBIETTIVI.map((o,i)=>'o'+i),...PAGINE.flatMap(([z])=>[0,1,2,3,4,5].map(c=>'a'+z+c).concat('g'+z))];
const segnala=k=>{const n=S.alb.nu,i=n.indexOf(k);if(i>=0)n.splice(i,1);n.push(k)},schedaN=k=>({o:1,a:2,g:2,r:3})[k[0]],nuoviIn=t=>S.alb.nu.filter(k=>schedaN(k)==t).length;
// toccare una novità la segna come vista e ritira i suoi diamanti
const leggi=(...K)=>{let n=0;for(const k of K)n+=ritira(S,k);S.alb.nu=S.alb.nu.filter(v=>!K.includes(v));if(n)guadagnaGemme(n);else{suono(784,1047);salva(true);aggiorna()}return n};
function voloD(e,n){if(!n)return;const v=el('span','volod');v.append(icona(GEMMA),el('b','','+'+n));e.append(v);setTimeout(()=>v.remove(),1100)}
// mette il puntino rosso su una voce finché non la si tocca
function puntino(e,k){const f=()=>{const si=S.alb.nu.includes(k);e.classList.toggle('dia',si&&dovuti(S,k)>0);if(e.classList.contains('nuova')==si)return;e.classList.toggle('nuova',si);if(si){e.tabIndex=0;e.setAttribute('role','button')}else{e.removeAttribute('tabindex');e.removeAttribute('role')}};f();righeF.push(f);
 e.addEventListener('click',()=>{if(!S.alb.nu.includes(k))return;const n=leggi(k);f();e.classList.add('letta');voloD(e,n)});e.addEventListener('keydown',v=>{if(v.key=='Enter'||v.key==' '){v.preventDefault();e.click()}});return e}
// scorre fino alla prima novità della scheda aperta
function portaA(){const x=$('fcorpo'),e=[...x.querySelectorAll('.nuova')].find(q=>q.offsetParent);if(!e)return;const y=x.scrollTop+e.getBoundingClientRect().top-x.getBoundingClientRect().top-130;x.scrollTop=y<150?0:y}
function passoA(){const a=S.alb;a.zolle=Math.max(a.zolle,S.plots.length);if(haStagno(S))a.canne=Math.max(a.canne,S.st.canne.length);if(haPollaio(S))a.nidi=Math.max(a.nidi,S.po.nidi.length);if(haFrutteto(S))a.alberi=Math.max(a.alberi,S.fr.alberi.length);
 if(!haAlbum(S)||!S.mer.visto)return;const v=vociA(),n=totO(S)+totA(S);
 if(!a.visto){if(!libero()||ev||!calmaN())return;a.visto=true;v.forEach((q,j)=>{if(q[1])segnala(CHIAVI_A[j])});S.stelle=n;primaA=v;primaDi=a;salva(true);suono(523,659,784,1047);
  svela('Ora puoi collezionare le stelle! Tocca qui.',{titolo:'Album e obiettivi!',foto:[[ALBUM,5],[STELLA,5]],cosa:'Colleziona le stelle!',info:`Ogni stella aumenta dell'1% tutto quello che vendi, per sempre, e ti regala un diamante.${n?` Ne hai già ${n}!`:''} Trovi tutto sulla bacheca.`});return}
 // premi non ancora ritirati di una partita appena aperta: tornano fra le novità
 if(primaDi!=a){const L=CHIAVI_P.filter(k=>dovuti(S,k)&&!a.nu.includes(k));if(L.length){a.nu.unshift(...L);const t=L.reduce((q,k)=>q+dovuti(S,k),0);messaggio(`Hai ${t} diamant${t>1?'i':'e'} da ritirare! Tocca qui.`,nuB().at(-1));salva(true)}}
 if(n>S.stelle&&primaDi==a){let i=-1;v.forEach((x,j)=>{if(x[1]>primaA[j][1]){i=j;segnala(CHIAVI_A[j])}});suono(659,784,988,1319);if(i>=0)messaggio(`Nuova stella: ${v[i][0]}! Tocca qui: c'è un diamante.`,CHIAVI_A[i]);salva(true)}
 S.stelle=n;primaA=v;primaDi=a}
const stelline=(n,m=3)=>{const e=el('span','stelle');for(let i=0;i<m;i++)e.append(el('i',i<n?'':'no'));e.setAttribute('role','img');e.ariaLabel=`${n} stelle su ${m}`;return e};
// in cima a ogni scheda: quanto hai, a cosa serve e quanto manca
function totale(x,t,px,f,max,cosa){const r=el('div','rtotale'),d=el('div'),b=el('b'),bs=el('div','barra'),i=el('i'),s=el('small');bs.append(i);d.append(b,bs,s);r.append(icona(px),d);x.append(r);righeF.push(()=>{testo(b,`${f()} / ${max}`);testo(s,cosa());i.style.width=f()/max*100+'%'});
 const K=()=>S.alb.nu.filter(v=>schedaN(v)==t),k=bot(r,'',()=>{const n=leggi(...K());voloD(r,n)},'vistek'),w=el('span'),q=el('b');w.append(icona(GEMMA),q);const e=el('small');k.append(e,w);
 righeF.push(()=>{const L=K(),n=L.reduce((a,v)=>a+dovuti(S,v),0);k.hidden=!L.length;w.hidden=!n;testo(q,n+'');testo(e,n?'Ritira':'Segna viste');classe(k,(n?'compra':'neutro')+' vistek');const a=n?`Ritira tutto: ${n} diamant${n>1?'i':'e'}`:'Segna tutte come viste';if(k.ariaLabel!=a)k.ariaLabel=a})}
// segnalibri dentro ad album e rarità: una pagina per zona. Si apre su quella con la novità più recente
const paginaDi=k=>k[0]=='r'&&ZONA_M[k[1]]||k[1];
function segnalibri(x,t,conta){const nav=el('div','segnalibri'),corpi=[],bott=[],id='pag'+t,ult=S.alb.nu.filter(k=>schedaN(k)==t).at(-1);nav.setAttribute('role','tablist');x.append(nav);if(ult)scelta[id]=PAGINE.findIndex(p=>p[0]==paginaDi(ult));
 const mostra=i=>{scelta[id]=i;corpi.forEach((c,j)=>c.hidden=j!=i);bott.forEach((b,j)=>b.setAttribute('aria-selected',j==i))};
 PAGINE.forEach(([z,n],i)=>{const b=el('button'),q=el('small'),c=el('div','foglioa');b.id=`p${t}-${z}`;c.id=`c${t}-${z}`;b.setAttribute('role','tab');b.setAttribute('aria-controls',c.id);c.setAttribute('role','tabpanel');c.setAttribute('aria-labelledby',b.id);b.append(icona(z=='o'?crop(1,2):z=='s'?pesce(1):z=='f'?frutta(4):UOVO(0)),el('span','',n),q);b.onclick=()=>{suono(440);mostra(i)};nav.append(b);x.append(c);corpi.push(c);bott.push(b);
  righeF.push(()=>{testo(q,conta(z));b.toggleAttribute('data-n',S.alb.nu.some(k=>schedaN(k)==t&&paginaDi(k)==z))})});mostra(scelta[id]||0);return corpi}
const bonusS=()=>`Obiettivi ${totO(S)}/${OBIETTIVI.length*3}, album ${totA(S)}/${LETTERE.length*(18+STELLE_PAGINA)}. Vendite +${stelleT(S)}%`;
// barra con i numeri scritti dentro, come il tempo delle piante
function barraN(){const e=el('div','barran'),i=el('i'),s=el('span');e.append(i,s);return[e,(v,q)=>{i.style.width=Math.min(1,v/q)*100+'%';testo(s,`${num(Math.min(v,q))} / ${num(q)}`)},t=>{i.style.width='100%';testo(s,t);e.classList.add('fatta')}]}
// ogni voce si ridisegna solo quando guadagna una stella
function voceA(box,fai,n){let e=fai(n()),u=n();box.append(e);righeF.push(()=>{if(n()!=u){u=n();const f=fai(u);e.replaceWith(f);e=f}})}
function obiettivi(x){totale(x,1,STELLA,()=>stelleT(S),STELLE_MAX,bonusS);
 // prima le novità, poi quelli più vicini al traguardo, in fondo i completati
 const vicino=(o,i)=>{const n=stelleO(S,i);return S.alb.nu.includes('o'+i)?9+S.alb.nu.indexOf('o'+i)/99:n>2?-1:Math.min(1,o.v(S)/o.q[n])},L=OBIETTIVI.map((o,i)=>({o,i,k:vicino(o,i)})).sort((a,b)=>b.k-a.k);let gruppo='',box=x;
 for(const {o,i,k} of L){const t=k>2?'Appena raggiunti':k<0?'Completati':'In corso';if(t!=gruppo){gruppo=t;const h=el('h3','pagina',t);h.append(el('small','',L.filter(q=>(q.k>2?2:q.k<0?0:1)==(k>2?2:k<0?0:1)).length+''));x.append(h);box=x;if(k<0){box=el('div','medaglie');x.append(box)}}
  if(k<0){const e=el('div','obiettivo medaglia'),q=el('small');e.append(icona(ICONE_OB[i]()),el('b','',o.n),stelline(3),q);righeF.push(()=>testo(q,num(o.v(S))));e.title=o.d;box.append(puntino(e,'o'+i));continue}
  voceA(x,n=>{const r=el('div','riga obiettivo'+(n>2?' piena':'')),d=el('div'),fo=el('div','foto'),[b,va,fine]=barraN();fo.append(icona(ICONE_OB[i]()));const lato=el('div','lato'),pr=el('span','premiod'),pn=el('b');pr.append(icona(GEMMA),pn,el('small','','Ritira'));lato.append(stelline(n),pr);righeF.push(()=>testo(pn,dovuti(S,'o'+i)+''));d.append(el('b','',o.n),el('small','',o.d),b);r.append(fo,d,lato);
   righeF.push(()=>n>2?fine(`${num(o.v(S))}, completato!`):va(o.v(S),o.q[n]));return puntino(r,'o'+i)},()=>stelleO(S,i))}}
function album(x){totale(x,2,ALBUM,()=>stelleT(S),STELLE_MAX,bonusS);segnalibri(x,2,z=>`${paginaS(S,z)}/${18+STELLE_PAGINA}`).forEach((box0,i)=>{const z=PAGINE[i][0],L=ZONE[z].lista,te=el('div','testap'),pr=el('div'),t=el('b'),pu=el('span','punti'),pm=el('span','premiop'),box=el('div','figurine z'+z);
  for(let j=0;j<6;j++)pu.append(el('i'));pr.append(t,pu);const ps=el('span');pm.append(ps,icona(GEMMA),el('b','dia1','+1'));te.append(pr,pm);box0.append(puntino(te,'g'+z),box);
  righeF.push(()=>{const p=paginaPiena(S,z);testo(t,p?'Pagina completa!':'Una stella su ogni figurina');if(ps.dataset.p!=p){ps.dataset.p=p;ps.replaceChildren(stelline(p?STELLE_PAGINA:0,STELLE_PAGINA))}[...pu.children].forEach((e,j)=>classe(e,stelleA(S,z,j)?'si':''));te.classList.toggle('piena',p)});
  L.forEach((p,c)=>voceA(box,k=>{const n=k-1,e=el('div','figurina'+(n<0?' ignota':n>2?' piena':'')),[b,va,fine]=barraN(),f=el('div','ffoto');f.append(icona(z=='p'?gallina(c):figuraP(z,c)));e.append(f,el('b','',n<0?'???':z=='p'?GALLINE[c].uovo:nomeP(z,c)),stelline(Math.max(0,n)),n<0?el('small','','Da scoprire'):b);
   if(n>=0)righeF.push(()=>n>2?fine(num(S.alb[z][c])):va(S.alb[z][c],sogliaA(z,c,n)));return puntino(e,'a'+z+c)},()=>S.alb[z][c]?stelleA(S,z,c)+1:0));if(z=='s'&&(haColossi(S)||S.col.n.some(q=>q)))scaffaleC(box0);if(haIncroci(S))scaffaleM(box0,z)});
 x.append(el('p','nota','Raccogli i prodotti per far crescere le figurine. Ogni stella vale +1% sulle vendite e regala 1 diamante.'))}

// collezione delle rarità: una riga per prodotto, una colonna per rarità
function collezione(x){totale(x,3,figuraP('o',0,4),()=>trovatiR(S),TOT_R(S),()=>'La prima di ogni tipo regala monete e 1 diamante');
 const conI=TOT_R(S)>96;segnalibri(x,3,z=>conI?`${trovatiR(S,z)+trovatiR(S,LETTERA_M[z])}/48`:`${trovatiR(S,z)}/24`).forEach((box,i)=>{const z=PAGINE[i][0],L=el('div','legenda');RARI.forEach((q,i)=>{const e=el('div','r'+i);e.append(el('b','',q.n),el('span','','x'+q.m),el('small','',i?'1 su '+Math.round(1/q.p/(1+PERM.fortuna.passo*(S.perm.fortuna||0))):'sempre'));L.append(e)});box.append(L);
  const file=(z,L,quanti)=>L.forEach((q,c)=>voceA(box,()=>{const noto=quanti(c)>0,n=S.alb.r[z][c],m=n.filter(v=>v).length,w=el('div','filaR'+(m>3?' piena':'')),k=el('div'),h=el('b','',noto?nomeP(z,c):'???');h.append(el('small','',m+'/4'));w.append(h,k);
   for(let r=0;r<5;r++){const ok=r?n[r-1]>0:noto,e=el('div','r'+r+(ok?'':' ignota')),s=el('small');e.append(icona(figuraP(z,c,ok?r:0)),s);righeF.push(()=>testo(s,!ok?'?':r?num(S.alb.r[z][c][r-1]):num(quanti(c))));k.append(ok&&r?puntino(e,'r'+z+c+r):e)}return w},()=>(quanti(c)>0)+'|'+S.alb.r[z][c].map(v=>+(v>0))));
  file(z,ZONE[z].lista,c=>S.alb[z][c]);if(conI){const m=LETTERA_M[z],M=datiM(S,z);box.append(pagina2('Mutazioni',`${trovatiR(S,m)} su 24`));file(m,MUT[z],c=>M.ok[c]?M.n[c]:0)}});
 x.append(el('p','nota','Le probabilità valgono per i prodotti veloci: quelli lenti hanno fino al doppio della fortuna. La collezione resta anche dopo il prestigio.'))}

// ========== PRODOTTO DEL MOMENTO ==========
for(const [k,px] of [['--stella',segno('stella')],['--stellona',STELLA.img()],['--gemma',GEMMA.img()],['--moneta',COIN.img()]]){const c=el('canvas');c.width=px.width;c.height=px.height;c.getContext('2d').drawImage(px,0,0);document.documentElement.style.setProperty(k,`url(${c.toDataURL()})`)}
const barre={o:bs,s:bp,p:bg,f:bfr},DOVE={o:'',s:' (stagno)',p:' (pollaio)',f:' (frutteto)'};
for(const z in barre)barre[z].forEach(([b],c)=>{b.append(el('span','momento'));b.addEventListener('click',()=>{if(S.mom&&S.mom.z==z&&S.mom.c==c)messaggio(`${nomeP(z,c)}: prodotto del momento, vale x${num(moltM(S,z,c))} ancora per ${dur(S.mom.f-S.gioco)}.`)})});
function passoM(){if(S.mom&&S.gioco>=S.mom.f&&S.mom.z=='o'){const c=S.mom.c;S.st.cesto+=Math.round(S.bag[c]*prezzo(S,c)*(moltM(S,'o',c)-1)*valeP(S,'o',c))} // quello raccolto in tempo conserva il premio
 if(S.mom&&(S.gioco>=S.mom.f||S.mom.c>=ZONE[S.mom.z].unl(S))||!S.mom&&haMomento(S)&&Date.now()>msgT){const n=haMomento(S)?scegliMomento(S):null;S.mom=n;if(n&&S.spi.o)messaggio(`Prodotto del momento: ${nomeP(n.z,n.c)}${DOVE[n.z]}! Vale x${num(n.m)} per 10 minuti.`)}}

// ========== MUTAZIONI ==========
// nelle zolle un incrocio ha il numero 6 + il suo posto in INCROCI. semeO: cosa si pianta adesso
const nomeO=c=>c>5?INCROCI[c-6].n:COLTURE[c].n,semeO=()=>{const k=sceltoI(S);return k==null?S.sel:6+k},basta=()=>{S.inc.sel=null};
function raccogliI(i,mano){const k=S.plots[i].c-6,r=S.plots[i].r||0,x5=Math.random()<PERM.cinque.passo*(S.perm.cinque||0),n=(Math.random()<doppioO(S)?2:1)*(x5?5:1),m=maestriaI(S,k),u=Math.round(valoreI(S,k)*bonusM('o',6+k,mano)),v=u*n*RARI[r].m;S.plots[i]=null;extraO(i,u,n,mano);ricresce(i,6+k,mano);if(r)trovaR('i',k,r,v,mano);S.st.cesto+=v;S.inc.n[k]+=n;S.inc.cnt[k]+=n;puntiF('o',6+k,n,mano);if(maestriaI(S,k)>m){suono(523,659,784,1047);messaggio(`${INCROCI[k].n}: traguardo raggiunto, ora vale di più!`)}suR(i,n,r,v,x5);
 if(zona=='orto'){const [x,y]=centro(i);if(r)scintille(x,y-4,r);schizzo(x,y,['#74c04a','#3f8f3a','#8a5630'],9);for(const v of x5?[-16,-8,0,8,16]:[-7,7])lancia1({x:x+v,y:y-5,vx:v*2,vy:-62,g:120,d:.9,o:figR('o',6+k,r),giro:v/3})}return n}
// le carte delle mutazioni sbloccate, in fila dopo gli altri prodotti: la barra allora si scorre con il dito
const SEMI_M={o:'semi',s:'pesci',p:'galline',f:'frutti'},VERBO_M={o:['Pianta','cresce'],s:['Pesca','abbocca'],p:['Alleva','depone'],f:['Coltiva','matura']},figMu=(z,k)=>z=='p'?gallina(6+k):figuraP(z,6+k),fasciaM=(z,k)=>({o:fasciaI,s:k=>fasciaP(6+k),p:k=>fasciaU(6+k),f:k=>fasciaFr(6+k)})[z](k);
const quanteM=()=>LETTERE.reduce((t,z)=>t+datiM(S,z).ok.filter(q=>q).length,0);
const DOPO_M={p:k=>`${MUT.p[k].n}: va nel nido appena raccogli le uova.`,f:k=>`${MUT.f[k].tante}: cresceranno su ogni albero dopo il prossimo raccolto.`};
const metteM=(z,k)=>{if(z=='o')S.inc.sel=k;else S[PARTE_M[z]].sel=6+k;if(DOPO_M[z])messaggio(DOPO_M[z](k))};
const bi={};for(const z of LETTERE)bi[z]=MUT[z].map((K,k)=>{const b=el('button','ibr'),t=el('span');b.id=(z=='o'?'i':'m'+z)+k;b.hidden=true;b.append(icona(figMu(z,k)),t);vesti(b,t);b.onclick=()=>{metteM(z,k);suono(440,554);aggiorna()};$(SEMI_M[z]).append(b);return[b,t]});
function carteM(z){let si=false;bi[z].forEach(([b,t],k)=>{const ok=prontaM(S,z,k);b.hidden=!ok;if(!ok)return;si=true;const v=num(tondoC(valoreM(S,z,k))),f=fasciaM(z,k);testo(b.children[1].lastChild,v);testo(t,f);b.setAttribute('aria-pressed',sceltaM(S,z)==k);const a=`${MUT[z][k].n}, ${VERBO_M[z][1]} in ${f}, vale ${v} monete`;if(b.ariaLabel!=a)b.ariaLabel=a});classe($(SEMI_M[z]),si?'scorre':'');if(zona!=ZONA_DI[z]||barraM==z||$(SEMI_M[z]).hidden)return;barraM=z;if(sceltaM(S,z)!=null)mostraM(z,sceltaM(S,z))}
let barraM=''; // entrando in una zona la barra va da sola alla mutazione in uso
// ---------- tendina in alto a sinistra: chiusa mostra solo la bacheca, aperta tutte le icone. Con una sola icona non serve
let tenda=false;const ICONE=['brich','bdono','bdeco','bfiera','bincr','bosse'];
function passoTenda(){passoOs();const V=ICONE.map($).filter(b=>!b.hidden),n=V.length,su=tenda&&n>1||n==1,m=$('menu'),a=$('bapri');m.hidden=!n;if(!n)return;
 $('tenda').hidden=!su;a.hidden=su;$('bchiudi').hidden=n<2;classe(m,su&&n>1?'aperta':'');$('tenda').style.setProperty('--c',n<4?n:n==4?2:3);if(su)return;
 const k=V[0].id;if(a.dataset.k!=k){a.dataset.k=k;const v=V[0].querySelector('canvas'),o=el('canvas');o.width=v.width;o.height=v.height;o.getContext('2d').drawImage(v,0,0);o.setAttribute('aria-hidden','true');a.querySelector('canvas')?.remove();a.prepend(o)}
 const pr=V.some(b=>b.className=='pronta'),t=pr?'!':$('brich').lastElementChild.textContent;testo(a.querySelector('span'),t);classe(a,pr?'pronta':!t&&V.some(b=>b.classList.contains('nuovo'))?'nuovo':'');a.toggleAttribute('data-stella',$('brich').hasAttribute('data-stella'));
 const l='Apri la bacheca e le altre icone'+(pr?': qualcosa ti aspetta':'');if(a.ariaLabel!=l)a.ariaLabel=l}
const apriTenda=v=>{tenda=v;suono(v?440:392,v?554:330);passoTenda();if(v&&!calmo){const t=$('tenda');t.classList.remove('cala');void t.offsetWidth;t.classList.add('cala')}if(document.activeElement?.matches(':focus-visible'))$(v?'bchiudi':'bapri').focus({preventScroll:true})};
$('bapri').onclick=()=>apriTenda(true);$('bchiudi').onclick=()=>{fissa=false;apriTenda(false)};
const mostraM=(z,k)=>{const s=$(SEMI_M[z]),b=bi[z][k][0];s.scrollLeft=b.offsetLeft-(s.clientWidth-b.offsetWidth)/2};
function passoI(){const b=$('bincr');b.hidden=!haIncroci(S)||S.guida;classe(b,!b.hidden&&(LETTERE.some(z=>premioM(S,z))||!S.mut.v&&haStagno(S)&&quanteM()>0)?'nuovo':'')}
function usaM(z,k){$('foglio').close();if(zona!=ZONA_DI[z])cambia(ZONA_DI[z]);metteM(z,k);salva();aggiorna();mostraM(z,k)}
function sbloccaM(z,k){const K=MUT[z][k],D=datiM(S,z),L=LISTE_M[z];if(D.ok[k]||!apertaM(S,z,k)||S.gemme<costoM(z,k))return;S.gemme-=costoM(z,k);D.ok[k]=1;usaM(z,k);salva(true);suono(523,659,784,1047,1319);
 const base=c=>z=='p'?gallina(c):figuraP(z,c),v=z=='s'||z=='p'?4:6;
 novita({titolo:'Nuova mutazione!',acqua:z=='s',foto:[[base(K.a),z=='s'||z=='p'?2:3],[figMu(z,k),v],[base(K.b),z=='s'||z=='p'?2:3]],cosa:K.n+'!',info:`${{o:'Ora puoi piantare',s:'Ora puoi pescare',p:'Ora puoi allevare',f:'Ora puoi coltivare'}[z]} ${K.art} quando vuoi. È in basso, dopo gli altri prodotti. Tempo: ${esteso(fasciaM(z,k))}. Valore: ${num(valoreM(S,z,k))} monete. ${diceM(z,k)}.${premioM(S,z)?` Zona completa: ritira ${PREMIO_Z} diamanti in Mutazioni!`:''}`})}
for(const [k,px] of [['--cel0',cellula('#5b7a83','#48646d','#6b8b94')],['--cel1',cellula('#c8f2e4','#4fc4a8','#a3e2cf')],['--cel2',cellula('#fff0b0','#f0b429','#ffdf7a')],['--cel3',cellula('#a9c7c9','#ff9c4a','#94b5b8')]]){const c=px.img();document.documentElement.style.setProperty(k,`url(${c.toDataURL()})`)}
// le due famiglie: la mano per le frenetiche, la luna per le tranquille
const LUNA_M=()=>img('lunam',()=>new Px(12,12).map(['...yyyy...','.yyYY.....','.yYY......','yyYY......','yyYY......','yyYYY....y','.yYYYYYYyy','.yyYYYYyy.','...yyyyy..'],{y:'#ffd23f',Y:'#fff3b8'},1,1).outline()),comePx=c=>({img:()=>c}),MANO_F=()=>iconaNu('mano'),frenetica=k=>k<3;
const diceM=(z,k)=>frenetica(k)?`Col dito vale x${num(MANO_M[k])}`:`Con gli aiutanti vale +${Math.round((AIUTO_M[z][k-3]-1)*100)}%`;
document.documentElement.style.setProperty('--lunam',`url(${LUNA_M().toDataURL()})`);
const provaM={o:0,s:0,p:0,f:0}; // la mutazione nella macchina, zona per zona
const DATE_M={o:['Orto',()=>crop(0,2),"dell'orto"],s:['Stagno',()=>pesce(1),'dello stagno'],p:['Pollaio',()=>gallina(0),'del pollaio'],f:['Frutteto',()=>frutta(4),'del frutteto']},APRE_M={s:()=>`Lo stagno torna alla riparazione ${CASA_STAGNO} della casa.`,p:()=>S.runs<PODERI_POLLAIO?`Il pollaio arriva dopo ${PODERI_POLLAIO} prestigi.`:`Il pollaio torna alla riparazione ${CASA_POLLAIO} della casa.`,f:()=>S.runs<PODERI_FRUTTETO?`Il frutteto arriva dopo ${PODERI_FRUTTETO} prestigi.`:`Il frutteto torna alla riparazione ${CASA_FRUTTETO} della casa.`};
const zonaAperta=z=>ZONE[z].unl(S)>0,puoiM=(z,k)=>!datiM(S,z).ok[k]&&apertaM(S,z,k)&&S.gemme>=costoM(z,k),nuoveIn=z=>MUT[z].filter((K,k)=>puoiM(z,k)).length+(premioM(S,z)?1:0);
let giraM=0;
function mutazioni(z0){const Z=LETTERE;if(!quanteM()&&!Z.some(z=>MUT[z].some((K,k)=>puoiM(z,k))))S.inc.v=1;S.mut.v=1;scelta.mut=Math.max(0,Z.indexOf(z0||Z.find(z=>ZONA_DI[z]==zona)));
 for(const z of Z){const T=MUT[z].map((K,k)=>k);provaM[z]=T.find(k=>puoiM(z,k))??sceltaM(S,z)??T.find(k=>!datiM(S,z).ok[k])??0}
 apri('Mutazioni',X=>{const corpi=schede(X,'mut',Z.map(z=>['mu-'+z,DATE_M[z][0],DATE_M[z][1](),()=>nuoveIn(z)]));$('foglio').classList.add('mut');const dis=Z.map((z,i)=>macchinaM(corpi[i],z));Z.forEach(z=>$('l-mu-'+z).classList.toggle('spenta',!zonaAperta(z)));
  clearInterval(giraM);if(!calmo)giraM=setInterval(()=>{if(!$('foglio').open||!$('foglio').classList.contains('mut')){clearInterval(giraM);return}if(!document.hidden)corpi.forEach((c,i)=>{if(!c.hidden)dis[i](Date.now()%1e7)})},110)})}
// una zona: in alto la macchina e la scheda della mutazione scelta, sotto l'elica dei progressi e le sei cellule
function macchinaM(x,z){const D=datiM(S,z),L=MUT[z],LB=LISTE_M[z],nb=c=>LB[c].n.replace('Gallina ','').replace(/^./,a=>a.toUpperCase()),su=el('div','mumtesta'),q=el('div','mumscena'),t=el('canvas'),c=el('div','mumcarta'),h=el('div','mumnome'),no=el('b'),ge=el('span','geni'),d=el('p'),v=el('strong','ora'),ri=el('small'),fa=el('p','mumfam'),[ba,vaB,fine]=barraN(),bv=el('button','compra mumvia'),bvt=el('span'),ta=el('div','mumtasti'),b=el('button','compra'),b2=el('button','compra vaii mumsu'),W=el('div','mumgiu'),G=el('div','ltess'),B=[];
 t.width=192;t.height=72;t.setAttribute('role','img');q.append(t);for(let i=0;i<MAX_I;i++)ge.append(el('i'));const gl=el('em');ge.append(gl);h.append(no,ge);d.append(v,ri);
 const bs=el('small'),bp=el('span','prezzo'),b2s=el('small','',`Valore +${PIU_I*100}%`),b2p=el('span','prezzo dcosto');b.append(bs,bp);b2.append(b2s,b2p);{const q=el('span','prezzo');q.append(icona(comePx(LUNA_M())),bvt);bv.append(el('small','','Quando esci'),q)}ta.append(b,b2,bv);c.append(h,d,fa,ba,ta);su.append(q,c);x.append(su,W);
 const fig=c=>z=='p'?gallina(c):figuraP(z,c);let F=[];const disegna=(T=0)=>{const k=provaM[z],U=ZONE[z].unl(S),g=t.getContext('2d');g.clearRect(0,0,192,72);const o=scenaM(z,F,[L[k].a<U,L[k].b<U],!!D.ok[k],T);g.drawImage(o.img(),0,0)};
 const mostra=()=>{const K=L[provaM[z]];F=[fig(K.a),fig(K.b),figMu(z,provaM[z])];disegna(calmo?0:Date.now()%1e7);t.setAttribute('aria-label',`${LB[K.a].n} più ${LB[K.b].n}: ${K.n}`);testo(no,K.n);testo(ri,`${nb(K.a)} + ${nb(K.b)}`);{const k=provaM[z],t=el('span'),m=el('b','',diceM(z,k));t.append(m,el('small','',frenetica(k)?'Trascina: più sei veloce, più rende':'Rende anche a gioco chiuso'));fa.replaceChildren(icona(frenetica(k)?MANO_F():comePx(LUNA_M())),t);fa.className='mumfam'+(frenetica(k)?'':' calma')}};
 const scegli=k=>{provaM[z]=k;mostra();rinfresca();if(!calmo){q.classList.remove('lampo');void q.offsetWidth;q.classList.add('lampo')}};
 const fi=el('div','mumfilo'),fc=el('canvas'),ft=el('div'),fb=el('b'),fs=el('small'),fr=el('button','compra vaii mumpr'),fq=el('span','mumdia');fc.width=110;fc.height=15;ft.append(fb,fc,fs);fr.append(el('small','','Ritira'),el('span','prezzo dcosto','+'+PREMIO_Z));fq.append(icona(GEMMA),el('b','','+'+PREMIO_Z));fi.append(ft,fr,fq);W.append(fi,G);
 fr.onclick=()=>{if(!premioM(S,z))return;S.mut.pr[z]=1;guadagnaGemme(PREMIO_Z);voloD(fi,PREMIO_Z);salva(true);rinfresca()};
 L.forEach((K,k)=>{if(k%3==0){const t=el('div','lfam'+(k?' calma':''));t.append(icona(k?comePx(LUNA_M()):MANO_F()),el('b','',k?'Tranquille':'Frenetiche'),el('small','',k?'lascia fare agli aiutanti':'per chi trascina col dito'));G.append(t)}const e=el('button'),f=el('span','cella'),s=el('span','lstato');f.append(icona(figMu(z,k)));e.append(f,el('b','',K.n.replace('Gallina ','').replace(/^./,a=>a.toUpperCase())),s);e.onclick=()=>{suono(440);scegli(k)};e.dataset.k='l'+k;G.append(e);B.push([e,s])});
 let visto='';righeF.push(()=>{const n=D.ok.filter(q=>q).length,ap0=zonaAperta(z);B.forEach(([e,s],k)=>{const ok=D.ok[k],ap=apertaM(S,z,k),on=sceltaM(S,z)==k,st=on?'uso':ok?ap?'mio':'attesa':puoiM(z,k)?'pronto':'chiuso';classe(e,'lt '+st+(k==provaM[z]?' scelto':'')+(S.via[z]==k&&ok?' via':''));classe(s,'lstato'+(ok?'':' dcosto'));testo(s,on?'In uso':ok?ap?'Liv '+D.lv[k]:'In attesa':num(costoM(z,k)));e.setAttribute('aria-pressed',k==provaM[z])});
  const j=D.ok.join('');if(j!=visto){visto=j;const g=fc.getContext('2d');g.clearRect(0,0,110,15);g.drawImage(filoM(D.ok).img(),0,0)}testo(fb,`${n} su 6`);testo(fs,n>5?S.mut.pr[z]?'Zona completa!':'Zona completa: ritira il premio!':`Completa le mutazioni ${DATE_M[z][2]}`);fr.hidden=!premioM(S,z);fq.hidden=!fr.hidden||!!S.mut.pr[z];
  const k=provaM[z],K=L[k],ap=apertaM(S,z,k),ok=!!D.ok[k],on=sceltaM(S,z)==k,co=costoM(z,k),li=D.lv[k],m=maeM(S,z,k);
  testo(v,ap?`Vale ${num(valoreM(S,z,k))} in ${fasciaM(z,k)}`:!ap0?APRE_M[z]():ZONE[z].unl(S)<=K.a?`Prima sblocca ${nb(K.a)} e ${nb(K.b)}`:`Prima sblocca: ${nb(K.b)}`);ri.hidden=!ap0;classe(v,'ora'+(ap?'':' ferma'));
  ge.hidden=!ok;[...ge.children].forEach((e,i)=>{if(i<MAX_I)classe(e,i<li?'si':'')});testo(gl,`Liv ${li}`);ba.hidden=!ok||!ap;if(!ba.hidden){ba.classList.remove('fatta');const cn=cntM(S,z,k);m<TRAGUARDI.length?(vaB(cn,sogM(z,k,m)),testo(ba.lastChild,`${num(cn)} / ${num(sogM(z,k,m))} raccolti: valore +${Math.round((PREMIO_I-1)*100)}%`)):fine('Premi di raccolta finiti')}
  testo(bs,ok?'':'Sblocca');bs.hidden=ok;testo(bp,ok?on?'In uso':ap?VERBO_M[z][0]:'In attesa':num(co));classe(bp,'prezzo'+(ok?'':' dcosto'));b.disabled=!ap||on||!ok&&S.gemme<co;classe(b,'compra'+(ok?on?' inuso':'':' vaii'));b.setAttribute('aria-label',ok?`${K.n}: ${bp.textContent}`:`Sblocca ${K.n}: ${co} diamanti`);
  bv.hidden=!ok||!ap;if(!bv.hidden){const q=S.via[z]==k;testo(bvt,q?'Attiva':'Usa');classe(bv,'compra mumvia'+(q?' si':''));bv.setAttribute('aria-pressed',q);bv.setAttribute('aria-label',`${K.n} quando esci: ${q?'attiva':'non attiva'}`)}
  b2.hidden=!ok||!ap;if(!b2.hidden){const mx=li>=MAX_I,cl=mx?0:costoLivM(S,z,k);testo(b2p,mx?'Al massimo':num(cl));classe(b2p,'prezzo'+(mx?'':' dcosto'));b2s.hidden=mx;b2.disabled=mx||S.gemme<cl;b2.setAttribute('aria-label',mx?'Livello massimo':`Migliora ${K.n}, valore +5%: ${cl} diamanti`)}});
 bv.onclick=()=>{const k=provaM[z];if(!D.ok[k])return;S.via[z]=S.via[z]==k?null:k;suono(...(S.via[z]==k?[392,523]:[392]));salva(true);aggiorna();rinfresca()};
 b.onclick=()=>{const k=provaM[z];if(D.ok[k]){suono(440,554,659);usaM(z,k)}else sbloccaM(z,k)};
 b2.onclick=()=>{const k=provaM[z],cl=costoLivM(S,z,k);if(D.lv[k]>=MAX_I||S.gemme<cl||!prontaM(S,z,k))return;S.gemme-=cl;D.lv[k]++;suono(523,659,784);salva(true);aggiorna();rinfresca();if(!calmo){c.classList.remove('salita');void c.offsetWidth;c.classList.add('salita')}};
 altriD(W);W.append(el('p','sugg','Le mutazioni e i loro livelli restano per sempre. In ogni podere nuovo, per usarle ti servono i due prodotti da cui nascono. La luna sceglie cosa coltivano gli aiutanti mentre il gioco è chiuso.'));mostra();return disegna}
$('bincr').append(icona(figI()));$('bincr').onclick=()=>{suono(440,554);mutazioni()};
// nell'album, sotto i prodotti di ogni zona
function scaffaleM(x,z){const t=el('div','testap'),d=el('div'),L=el('div','figurine'),D=datiM(S,z);d.append(el('b','','Le mutazioni'));t.append(d);x.append(t,L);
 MUT[z].forEach((K,k)=>voceA(L,q=>{const e=el('div','figurina'+(q?'':' ignota')),f=el('div','ffoto');f.append(icona(figMu(z,k)));e.append(f,el('b','',q?K.n:'???'),el('small','',!q?'Da sbloccare':D.n[k]==1?'Raccolto 1 volta':`Raccolto ${num(D.n[k])} volte`));return e},()=>D.ok[k]?D.n[k]+1:0))}
const altriD=x=>bot(x,'Ottieni diamanti',()=>{suono(440);diamanti();$('l-ottieni')?.click()},'altrid');
// prova nascosta: una copia della partita con le mutazioni già aperte
function provaIncroci(){salva(true);prova=JSON.stringify({...S,t:Date.now()});const d=JSON.parse(prova);d.spi=spiProva('i');d.t=0;d.inc=nuovoIncroci();d.mut=nuoveMut();d.ram={...nuovoRam(),...d.ram,l:1};d.gemme=Math.max(d.gemme||0,100);d.coins=Math.max(d.coins,2e8);d.runs=Math.max(d.runs,1);d.unl=6;while(d.plots.length<12)d.plots.push(null);d.fr.visto=d.po.visto=d.st.visto=true;carica(d);riprendi();cambia('orto');aggiorna()}

// ========== COLOSSI DELLO STAGNO ==========
// col: l'ombra che passa. lot: la lotta in corso (regole in passoLotta)
let col=null,lot=null,colT='';const posC=T=>{const s=calmo?.6:(T-col.nato)/(S.col.sp<2?4200:3000);return{x:S.st.canne.length>2?72+Math.sin(s)*28:64+Math.sin(s)*18,y:147+Math.sin(s*2)*3,v:Math.cos(s)}};
function viaC(fra){col=null;$('bcolosso').hidden=true;S.col.t=fra??caso(...ATTESA_COL);aggiorna()}
function passoC(d){if(!haColossi(S)||S.guida||lot)return;if(!libero())return;
 if(col){col.eta+=S.col.sp<2?d*.25:d;$('bcolosso').hidden=zona!='stagno';if(col.eta>DURATA_COL){if(zona=='stagno')messaggio('L\'ombra è tornata sul fondo. Ripasserà!');viaC()}return}
 if(ev||ban)return;S.col.t-=d;if(S.col.t<=0&&Date.now()>msgT)ombra()}
function ombra(i=scegliColosso()){col={i,eta:0,nato:Date.now()};suono(131,110,98);$('bcolosso').hidden=zona!='stagno';aggiorna();
 if(!S.col.sp){S.col.sp=1;salva(true);novita({titolo:'Un\'ombra nell\'acqua!',acqua:true,foto:[[ombraS(i,2),3]],cosa:'Nello stagno c\'è un pesce gigante!',info:'Ogni tanto un colosso passa nello stagno e poi se ne va. Tocca la sua ombra e prova a pescarlo: vale tante monete e, la prima volta che ne prendi uno, anche un diamante.',tasto:zona=='stagno'?'Vai a pescarlo!':'Andiamo allo stagno!'});return}
 if(zona=='stagno')messaggio('Un\'ombra enorme nell\'acqua! Toccala.');else messaggio('Un\'ombra enorme nello stagno! Tocca qui.',()=>cambia('stagno'))}
// la prima volta le frecce portano allo stagno e poi sull'ombra
function guidaC(){const A=$('aiuto');if(!col||S.col.sp!=1||lot){if(colT){colT='';delete A.dataset.g;punta(null)}return false}
 if(!libero()){punta(null);return true}
 colT=zona=='stagno'?'Tocca l\'ombra del pesce gigante!':'Tocca lo stagno: il pesce gigante è lì!';msgT=0;if(A.dataset.g!='Pesce gigante')A.dataset.g='Pesce gigante';
 if(zona!='stagno')punta([$('bzona'),$('bzona2'),$('bzona3')].find(b=>!b.hidden&&b.dataset.z=='stagno')||null);
 else{const c=$('campo').getBoundingClientRect(),r=$('bcolosso').getBoundingClientRect();if(r.height&&(r.bottom>c.bottom-6||r.top<c.top+40))$('campo').scrollTop+=r.bottom>c.bottom-6?r.bottom-c.bottom+20:r.top-c.top-60}
 aiuto();return true}
function nuotaC(g,T){if(!col)return;const {x,y,v}=posC(T),fr=calmo?2:Math.floor(T/130)%8,o=img('oms'+col.i+fr,()=>ombraS(col.i,fr)),q=Math.min(1,(T-col.nato)/900,Math.max(0,(DURATA_COL-col.eta)/1.5)),s=v<0?-1:1,gira=Math.max(.4,Math.min(1,Math.abs(v)*2.6)),w=Math.round(72*gira);
 // quando si volta si accorcia, come se girasse davvero
 g.save();g.globalAlpha=.9*q;g.translate(Math.round(x),Math.round(y));g.scale(s,1);g.drawImage(o,-(w>>1),-15,w,30);
 // la scia che si apre dietro la testa e qualche bolla
 g.globalAlpha=.75*q;g.fillStyle='#d9f3fd';if(!calmo&&gira>.7)for(let j=0;j<7;j++){const k=(T/90+j*4)%28;for(const e of [-1,1])g.fillRect(Math.round(30-k*1.5),Math.round(e*(7+k*.33)),k>18?1:2,1)}g.restore();
 if(!calmo&&Math.floor(T/1100)!=col.o){col.o=Math.floor(T/1100);lancia1({x:x+s*26,y:y-1,d:1.1,anello:13,c:'#d9f3fd'})}
 const k=scala();Object.assign($('bcolosso').style,{left:(x-36)*k+'px',top:(y-14)*k+'px',width:72*k+'px',height:28*k+'px'});if(colT&&zona=='stagno'&&libero())punta($('bcolosso'))}
$('bcolosso').onclick=()=>{if(!col||lot)return;const i=col.i,primo=!S.col.n.some(q=>q);viaC();S.col.sp=2;guidaC();ditaL.clear();lot={...nuovaLotta(i,primo||!S.col.g),fase:'attesa',scuola:!S.col.g,ora:0,tic:0,ul:0};
 testo($('ltit'),'Ha abboccato!');testo($('lnome'),S.col.n[i]?COLOSSI[i].n:'Che cos\'è?');$('lpremi').textContent='';$('lotta').className='pop';$('lok').hidden=false;$('lx').hidden=true;statoL();$('lotta').showModal();requestAnimationFrame(giroL)};
// tenere premuto in qualunque punto della finestra tira la lenza, alzare il dito la allenta
const ditaL=new Set();
function tira1(){const l=lot;if(!l||l.fase!='attesa'&&l.fase!='lotta')return;const giu=ditaL.size>0;if(giu&&l.fase=='attesa')l.fase='lotta';l.giu=giu;statoL()}
$('lotta').addEventListener('pointerdown',e=>{if(e.button||!lot)return;lot.ul=performance.now();ditaL.add(e.pointerId);tira1()});
for(const k of ['pointerup','pointercancel'])document.addEventListener(k,e=>{if(ditaL.delete(e.pointerId))tira1()});
addEventListener('blur',()=>{ditaL.clear();tira1()});
$('lotta').addEventListener('keydown',e=>{if(e.key!=' '&&e.key!='Enter')return;if(lot&&/attesa|lotta/.test(lot.fase)){e.preventDefault();ditaL.add('t');tira1()}else if(e.repeat)e.preventDefault()});
$('lotta').addEventListener('keyup',e=>{if((e.key==' '||e.key=='Enter')&&ditaL.delete('t')){e.preventDefault();tira1()}});
$('lx').onclick=()=>{if(!lot||performance.now()-lot.fine>=500)$('lotta').close()};
$('lok').onclick=e=>{const l=lot;if(!l){$('lotta').close();return}if(l.fase=='attesa'||l.fase=='lotta'){if(!e.detail&&!ditaL.has('t')){ditaL.has('v')?ditaL.delete('v'):ditaL.add('v');tira1()}return} // i lettori di schermo premono e basta: un clic tira, il successivo lascia
 if(performance.now()-l.fine<500||e.detail&&l.ul<l.fine)return;$('lotta').close()}; // il dito che teneva la lenza non chiude la finestra
$('lotta').addEventListener('cancel',e=>{e.preventDefault();if(lot&&(lot.fase=='preso'||lot.fase=='via'))$('lotta').close();else fineL(false)});
$('lotta').addEventListener('close',()=>{ditaL.clear();lot=null;aggiorna()});
// scritte, barre e pulsante dicono sempre cosa fare adesso
function statoL(){const l=lot,cattivo=l.umore!='calmo',b=$('lok');if(l.fase!='attesa'&&l.fase!='lotta')return;
 testo($('linfo'),l.fase=='attesa'?'Tieni il dito premuto per avvicinarlo alla riva.':cattivo?l.giu?'Si agita! Alza il dito o la lenza si spezza!':'Bene! Aspetta che si calmi...':l.giu?'Così! Quando si agita, alza subito il dito.':'Si è calmato: tieni premuto!');
 testo(b,cattivo?l.giu?'Alza il dito!':'Aspetta...':'Tieni premuto!');classe(b,'compra largo '+(cattivo?l.giu?'molla':'pausa':l.giu?'giu':'tieni'));classe($('linfo'),l.scuola?'scuola':'');
 $('lvic').firstChild.style.width=Math.max(0,l.p)*100+'%';const t=$('lbarra');t.firstChild.style.width=l.te*100+'%';classe(t,l.te>.66?'poco':l.te>.36?'':'quasi')}
function fineL(preso){const l=lot,i=l.i,C=COLOSSI[i],K=S.col;l.fase=preso?'preso':'via';l.fine=performance.now();$('lotta').className='pop '+l.fase;$('lx').hidden=false;$('lx').focus();$('lok').hidden=true;classe($('linfo'),'');
 if(!preso){K.t=caso(240,360);testo($('ltit'),l.te>=1?'Lenza spezzata!':'È scappato!');testo($('lnome'),K.n[i]?C.n:'Chissà cos\'era...');testo($('linfo'),(l.te>=1?'La prossima volta alza il dito appena si agita. ':'')+'Ripasserà tra qualche minuto!');suono(294,220,165);salva();return}
 const kg=Math.round((C.kg[0]+(C.kg[1]-C.kg[0])*Math.random()**1.5)*10)/10,nuovo=!K.n[i],record=!nuovo&&kg>K.kg[i],m=premioColosso(S,i),dia=nuovo||Math.random()<.2?1:0;
 K.n[i]++;K.kg[i]=Math.max(K.kg[i],kg);S.coins+=m;S.life+=m;S.gemme+=dia;salva(true);aggiorna();
 testo($('ltit'),nuovo?'Colosso nuovo!':'Preso!');testo($('lnome'),C.n);testo($('linfo'),`Pesa ${pesoC(kg)}${record?': è il tuo nuovo record!':nuovo?'. Lo trovi nell\'album.':`. Il tuo record è ${pesoC(K.kg[i])}.`}`);
 const v=(px,t)=>{const e=el('span');e.append(icona(px),el('b','',t));$('lpremi').append(e)};v(COIN,'+'+num(m));if(dia)v(GEMMA,'+1');suono(523,659,784,1047,1319)}
const pesoC=k=>String(k).replace('.',',')+' kg';
function giroL(n){const l=lot;if(!l||!$('lotta').open)return;const dt=Math.min(.05,(n-(l.ora||n))/1000);l.ora=n;
 if(l.fase=='lotta'){const prima=l.umore;
  // prima pesca: si aspetta il gesto giusto prima di andare avanti
  const fermo=l.scuola&&(l.umore=='strappo'&&l.giu&&l.q<.3||l.umore=='calmo'&&!l.giu);const fine=passoLotta(l,fermo?0:dt);if(fermo&&l.giu)l.te=Math.min(.9,l.te+dt*.5);if(fermo&&!l.giu)l.te=Math.max(0,l.te-dt*.8);
  if(prima!=l.umore){if(l.umore=='avviso')suono(196,185);if(l.umore=='calmo'&&!l.giu)l.lasciato=(l.lasciato||0)+1}
  if(l.scuola&&l.lasciato&&l.giu&&l.umore=='calmo'){l.scuola=false;S.col.g=1}
  if(l.giu&&n-l.tic>(l.umore=='strappo'?90:190)){l.tic=n;suono(l.umore=='strappo'?150:210+l.p*240)}
  if(fine){fineL(fine=='preso');requestAnimationFrame(giroL);return}statoL()}
 scenaL(l,n);requestAnimationFrame(giroL)}
function scenaL(l,n){const c=$('ltela'),k=Math.max(2,Math.ceil(c.clientWidth*(devicePixelRatio||1)/134));if(c.width!=134*k){c.width=134*k;c.height=104*k}const g=c.getContext('2d'),q=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(Math.round(x),Math.round(y),w,h)},T=calmo?0:n,C=l.i,preso=l.fase=='preso',f=(n-(l.fine||0))/1000;
 g.setTransform(k,0,0,k,0,0);g.imageSmoothingEnabled=false;
 if(preso){ // il pesce in mostra, con i raggi che girano
  q(0,0,134,104,'#2f6f9f');g.save();g.translate(67,52);for(let i=0;i<12;i++){const a=i/12*2*Math.PI+T/4000;g.fillStyle=i%2?'#4f9cc4':'#3a82b0';g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*110,Math.sin(a)*110);g.lineTo(Math.cos(a+.53)*110,Math.sin(a+.53)*110);g.fill()}g.restore();
  const z=calmo?1.7:Math.min(1.7,.5+f*4+(f<.45?Math.sin(f/.45*Math.PI)*.35:0)),o=img('cl'+C+(calmo?0:Math.floor(T/300)%2),()=>colosso(C,calmo?0:Math.floor(T/300)%2));g.save();g.translate(67,52+(calmo?0:Math.sin(T/500)*2));g.rotate(calmo?0:Math.sin(T/700)*.05);g.drawImage(o,-33*z,-15*z,66*z,30*z);g.restore();
  if(!calmo)for(let i=0;i<34;i++){const t=(f*(.55+rnd(i,2)*.5)-rnd(i,5)*.5);if(t<0)continue;q(rnd(i,1)*134+Math.sin(t*5+i)*3,-6+(t*90)%116,2,2,['#ffd23f','#fff6da','#e8392c','#7cc552','#8fe3ff'][i%5])}return}
 const st=l.fase=='lotta'&&l.umore!='calmo',via=l.umore=='strappo'?1:0,tira=l.fase=='lotta'&&l.giu,fu=l.fase=='via'?f:0;
 ['#8fd0ee','#a9dcf2','#c9ebf7'].forEach((c,i)=>q(0,i*11,134,12,c));for(let x=0;x<134;x++){const h=6+Math.sin(x/17)*3+Math.sin(x/7)*1.4;q(x,34-h,1,h+1,'#7cb85a')}
 ['#5aabd6','#4796c4','#377fae','#2a6793','#1f5179'].forEach((c,i)=>q(0,34+i*14,134,15,c));for(let i=0;i<9;i++)q((i*31+T/90)%150-10,36+i*5%9,7,1,'#a9dcf2');for(let x=0;x<134;x+=3)q(x,34+(Math.floor(T/400+x/6)%2),2,1,'#e6f7ff');
 for(let i=0;i<7;i++){const y=100-(T/38+i*19)%64;q(58+i*41%70,y,i%3?1:2,i%3?1:2,'#a9dcf2')}
 // pontile e contadino che si piega a ogni colpo
 q(0,33,42,5,'#b98248');q(0,33,42,1,'#d9a665');for(let x=6;x<42;x+=8)q(x,34,1,4,'#8a5a30');q(8,38,4,40,'#5a341c');q(32,38,4,36,'#5a341c');
 const m=fase();g.save();g.translate(17,34);if(!calmo)g.rotate(l.fase=='lotta'?(tira?-.2:st?.1:-.05):0);g.drawImage(img('mp'+m,()=>man(m)),-14,-30);g.restore();
 // il pesce tira a destra e verso il fondo, la lenza lo porta sotto il pontile
 l.sc=(l.sc||0)+((via?9:0)-(l.sc||0))*.12;const px=106-l.p*44+l.sc+(st?Math.sin(T/28)*2:Math.sin(T/240)*1.5)+fu*90,py=86-l.p*26+(st?Math.cos(T/33)*2:Math.sin(T/390)*1.5)+fu*18,b=calmo?0:[0,1,0,-1][Math.floor(T/(st?55:130))%4],o=img('cl'+C+b,()=>colosso(C,b)),omb=img('omc'+C+b,()=>ombraC(C,b)),noto=S.col.n[C]>0,s=fu?1:-1;
 g.save();g.translate(Math.round(px),Math.round(py));g.scale(s,1);g.rotate((st?.2:.1)*(fu?1:1));g.globalAlpha=1;g.drawImage(o,-33,-15);g.globalAlpha=noto?.3:l.p<.45?1:Math.max(.15,1-(l.p-.45)*1.8);g.drawImage(omb,-33,-15);g.restore();
 const te=l.fase=='lotta'?l.te:0,ax=48+Math.round(te*5)-(tira?2:0),ay=9+Math.round(te*11),lenza=te>.66?'#ff6a55':te>.36?'#ffd23f':'#f4f1e4';riga2(g,24,25,36,14,'#6e3f1e');riga2(g,36,14,ax,ay,'#6e3f1e');riga2(g,24,24,36,13,'#d39a52');
 if(!fu)riga2(g,ax,ay,px-31+(te>.66&&!calmo?Math.sin(T/20):0),py-1,lenza,tira||st?0:7);else riga2(g,ax,ay,ax+3+Math.sin(T/200)*2,ay+16,'#f4f1e4');
 if(!calmo&&!fu&&(st||tira))for(let i=0;i<6;i++){const w=(T/300+i/6)%1,X=ax+(px-31-ax)*(34-ay)/Math.max(1,py-ay);q(X+(i-2.5)*3*(1+w),33-Math.sin(w*Math.PI)*(5+i%3*2),1,2,'#ffffff')}
 if(st&&!fu){const x=px-8,y=py-32+(calmo?0:Math.floor(T/120)%2);q(x-3,y-2,9,15,'#2b1c10');q(x-2,y-1,7,13,'#e8392c');q(x,y+1,3,6,'#ffffff');q(x,y+8,3,2,'#ffffff')}}
// nell'album, sotto i pesci: chi manca resta un'ombra
function scaffaleC(x){const t=el('div','testap'),d=el('div'),L=el('div','figurine colossi');d.append(el('b','','I colossi dello stagno'));t.append(d);x.append(t,L);
 COLOSSI.forEach((C,i)=>voceA(L,q=>{const e=el('div','figurina'+(q?'':' ignota')),f=el('div','ffoto');f.append(icona(colosso(i)));e.append(f,el('b','',q?C.n:'???'),el('small','',q?`Record ${pesoC(S.col.kg[i])}`:'Da scoprire'));if(q)e.append(el('small','',q==1?'Pescato 1 volta':`Pescato ${q} volte`));return e},()=>S.col.n[i]))}
// prova nascosta: una copia della partita con lo stagno, l'ombra arriva subito
function provaColosso(){salva(true);prova=JSON.stringify({...S,t:Date.now()});const d=JSON.parse(prova);d.spi=spiProva('');d.t=0;d.house=Math.max(d.house,CASA_STAGNO);while(d.st.canne.length<CANNE_COL)d.st.canne.push(null);d.st.visto=true;d.col.t=1e9;d.col.sp=d.col.g=0;carica(d);riprendi();cambia('stagno');ombra();aggiorna()}

// ========== MERCANTE DI PASSAGGIO ==========
const inMerc=()=>$('foglio').open&&$('foglio').classList.contains('merc');let viaggioM=0; // quando il carro è arrivato o ripartito, per farlo scorrere
function passoMerc(d){const c=S.car,n=Date.now(),b=$('bmerc');if(!haMerc(S)||S.guida){b.hidden=true;return}
 if(c.resta>0){c.resta-=d; // scorre anche con la finestra aperta
  if(c.resta<=0){c.resta=0;c.off=[];c.t=n+caso(...PAUSA_M)*6e4;viaggioM=-n;const w=inMerc();if(w)$('foglio').close();if(w||zona=='orto'&&n>msgT)messaggio('Il mercante è ripartito. Tornerà!')}}
 else{if(!c.t)c.t=n+9e4;c.t=Math.min(c.t,n+PAUSA_M[1]*6e4); // se l'orologio è tornato indietro
  if(n>=c.t&&S.vis.q<0&&libero()&&!col&&!ev&&n>msgT)arrivaM()}
 b.hidden=!(c.resta>0)||zona!='orto';classe(b,c.vi?'':'nuovo')}
function arrivaM(){const c=S.car;c.resta=SOSTA_M;c.off=nuoveOfferte(S);c.vi=0;viaggioM=Date.now();suono(392,523,659);if(S.spi.m)messaggio('È arrivato il mercante! Tocca qui.',mercante);salva()}
function carroM(g,T){const c=S.car,q=(T-Math.abs(viaggioM))/2200,qui=c.resta>0;if(!qui&&!(viaggioM<0&&q<1))return;const e=calmo?1:Math.min(1,q),x=106+Math.round(qui?(1-e)**2*42:e*e*42),muove=e<1&&!calmo,y=84-TAGLIO+(muove?Math.floor(T/120)%2:0);
 g.drawImage(img('carroM',()=>CARRO_M),x,y);if(qui){const s=scala();Object.assign($('bmerc').style,{left:110*s+'px',top:(84-TAGLIO)*s+'px',width:34*s+'px',height:32*s+'px'})}}
$('bmerc').onclick=()=>{suono(392,523);mercante()};
const TIPI_M={dia:{px:()=>GEMMA,n:'Diamante',d:()=>'Uno vero, brilla che è una meraviglia'},
 doppio:{px:()=>DOPPIO,n:'Tonico del mercante',d:()=>'Per 5 minuti ogni vendita vale il doppio'},
 rari:{px:()=>figuraP('o',0,2),n:'Semi fortunati',d:()=>`Le prossime ${OFFERTE.rari.q} semine${haStagno(S)?(haFrutteto(S)?', lenze, uova o frutti':', lenze o uova'):''} sono tutte rare o meglio`},
 voce:{px:()=>figuraP('o',S.sel),n:'Voce di mercato',d:()=>`${COLTURE[S.sel].n}: prodotto del momento, vale x${OFFERTE.voce.m} per 10 minuti`},
 baratto:{px:()=>COIN,n:'Sacco di monete',d:o=>`Ti dà ${num(o.v)} monete per un diamante`}};
function compraM(o){const c=S.car,O=OFFERTE[o.k];if(o.ok||!(c.resta>0)||(O.gem?S.gemme<O.gem:S.coins<o.v))return false;
 if(O.gem){S.gemme-=O.gem;S.coins+=o.v;S.life+=o.v}else S.coins-=o.v;
 if(o.k=='dia')S.gemme++;else if(o.k=='doppio')S.doppio+=O.sec;else if(o.k=='rari')c.sf+=O.q;
 else if(o.k=='voce'){if(S.mom)S.mom.f=S.gioco;passoM();S.mom={z:'o',c:S.sel,f:S.gioco+O.sec,m:O.m};messaggio(`Prodotto del momento: ${COLTURE[S.sel].n}! Vale x${O.m} per 10 minuti.`)}
 o.ok=1;c.n++;suono(523,659,784,1047);salva(true);aggiorna();return true}
function mercante(){const c=S.car;if(!(c.resta>0)){messaggio('Il mercante è già ripartito. Tornerà!');return}c.vi=1;apri('Mercante',x=>{$('foglio').className='merc';
 const hero=el('div','fhero'),t=el('canvas'),fas=el('div','ffascia'),ch=el('span','ftempo');t.width=140;t.height=64;t.getContext('2d').drawImage(img('pratoM',pratoM),0,0);t.setAttribute('aria-hidden','true');fas.append(el('b','','Affari di passaggio!'),el('small','','Un pezzo per tipo, poi riparto'));hero.append(t,ch,fas);x.append(hero);
 righeF.push(()=>testo(ch,c.off.every(o=>o.ok)?'Tutto venduto!':'Riparte tra '+dur(Math.max(1,c.resta))));
 for(const o of c.off){const O=OFFERTE[o.k],T=TIPI_M[o.k],r=el('div','moff'),f=el('div','mfoto'),w=el('div'),ds=el('small'),k=el('button','compra'),p=el('b');w.append(el('b','',T.n),ds);k.append(icona(O.gem?GEMMA:COIN),p);r.append(w,k);r.prepend(f);x.append(r);let px='';
  k.onclick=()=>{if(!compraM(o))return;r.classList.add('scatto');rinfresca()};
  righeF.push(()=>{const q=o.k=='voce'?S.sel+'':'x';if(px!=q){px=q;f.replaceChildren(icona(T.px()))}testo(ds,T.d(o));const si=O.gem?S.gemme>=O.gem:S.coins>=o.v;testo(p,o.ok?'Preso':O.gem?O.gem+'':num(o.v));k.disabled=!!o.ok||!si;k.setAttribute('aria-label',`${T.n}: ${o.ok?'già preso':O.gem?O.gem+' diamante':num(o.v)+' monete'}`);classe(r,'moff'+(o.ok?' preso':si?'':' caro')+(r.classList.contains('scatto')?' scatto':''))})}
 const n=el('p','fnota');x.append(n);righeF.push(()=>testo(n,c.sf?`Semi fortunati: ne restano ${c.sf}.`:'Torna ogni 60-90 minuti, anche mentre il gioco è chiuso.'))})}
// prova nascosta: una copia della partita, il carro arriva subito
function provaMerc(){salva(true);prova=JSON.stringify({...S,t:Date.now()});const d=JSON.parse(prova);d.spi=spiProva('m');d.t=0;d.house=Math.max(d.house,CASA_MERC);d.coins=Math.max(d.coins,resaR(d)*3600);d.car.t=1e15;carica(d);riprendi();cambia('orto');arrivaM();aggiorna()}

// ========== OSSERVATORIO: una zona che si costruisce per sempre, un pezzo alla volta ==========
const astronomo={x:74,salto:0},galO={x:32,y:172,vx:0,pross:0,sin:false},POSTI_C=[[27,24],[57,22],[87,24],[116,28],[8,50],[113,51]];let opera=null,luceC={};
const teleI=()=>img0('teleI',()=>{const o=new Px(24,24);for(let t=0;t<17;t+=.5){const w=t>12?3:t>5?2:1;for(let i=-w;i<=w;i++){const x=Math.round(4+t*.8+i*.6),y=Math.round(15-t*.62+i*.8),q=t>9.5&&t<11.5;o.set(x,y,q?'#ffd23f':i<0?'#e2614a':'#c8452f');o.set(x+1,y,q?'#ffd23f':i<0?'#e2614a':'#c8452f')}}for(let i=0;i<8;i++){o.rect(11-(i>>1),14+i,2,1,'#b98248');o.rect(12+(i>>1),14+i,2,1,'#8a5a30')}for(const [a,b] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]])o.set(4+a,4+b,a||b?'#ffe27a':'#ffffff');return o.outline()});
const FISSI_O={},img0=(k,f)=>FISSI_O[k]??=f();
const aiutoOs=()=>{const n=S.oss.n;if(opera)return `Si accende ${PEZZI_O[n-1].art}!`;if(n>5)return 'Il cielo è completo: tocca una costellazione!';if(prontoO(S))return `${PEZZI_O[n].n}: tutto pronto, puoi costruire!`;const v=vociO(S).filter(o=>o.v<o.q).sort((a,b)=>b.v/b.q-a.v/a.q)[0];return `${PEZZI_O[n].n}: ${v.n.toLowerCase()} ${num(v.v)} su ${num(v.q)}`};
function disegnaOs(){const T=Date.now(),f=fase(),H=Math.max(ALTO_ST,Math.min(ALTO_ST+90,Math.ceil($('campo').clientHeight/scala()))),k=scatto?7:Math.max(2,Math.ceil(scala()*(devicePixelRatio||1))),n=S.oss.n;if(cv.width!=144*k||cv.height!=H*k){cv.width=144*k;cv.height=H*k}
 const g=cv.getContext('2d');g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,144,H);const L=luce(f);g.imageSmoothingEnabled=false;const t=opera?(T-opera.t)/1000:9,cade=opera&&t<CADE_O,no=cade?n-1:n,buio=Math.max(0,(L.notte-.3)/.7);
 g.drawImage(img(`bgos${f}${no}`,()=>sfondoO(f,no)),0,0);
 aquiloneV(g,T);if(n<6&&!opera){g.globalAlpha=prontoO(S)?calmo?.9:.65+.3*Math.sin(T/260):.5;g.drawImage(img('peo'+(n+1),()=>pezzoO(n+1,1)),OSS_X,OSS_Y);g.globalAlpha=1}
 if(no)g.drawImage(img('oss'+no,()=>osserva(no)),OSS_X,OSS_Y);if(cade){const q=t/CADE_O;g.drawImage(img('pzo'+n,()=>pezzoO(n)),OSS_X,OSS_Y-Math.round(70*(1-q*q)))}
 if(no>1&&STG!='inverno'){const q=calmo?2:(T/1000%7)/.9;if(q<1){const x=Math.round(110+q*17),y=Math.round(171-Math.sin(q*Math.PI)*13);g.drawImage(img('pesO'+(q<.5),()=>new Px(9,7).map(q<.5?['....oo.','o.oOOko','ooOOOO.','o..oo..']:['o..oo..','ooOOOO.','o.oOOko','....oo.'],{o:'#c9682a',O:'#f0a04a',k:INK},1,1)),x-4,y-3)}else if(q<1.6){g.fillStyle=`rgba(217,243,253,${1.6-q})`;const w=3+(q-1)*8|0;g.fillRect(127-w,171,w*2,1)}}
 if(no>2){const G=galO;if(!calmo){if(T>G.pross){G.vx=G.vx?0:Math.random()<.5?-6:6;G.pross=T+caso(1500,5e3);if(G.vx)G.sin=G.vx<0}const d=Math.min(.1,(T-(G.t||T))/1000);G.t=T;G.x+=G.vx*d;if(G.x<14||G.x>44){G.x=Math.max(14,Math.min(44,G.x));G.vx=-G.vx;G.sin=G.vx<0}}const o=img('ga0',()=>gallina(0)),b=G.vx&&Math.floor(T/160)%2;g.save();g.translate(Math.round(G.x),208-b);if(!G.sin)g.scale(-1,1);g.drawImage(o,-(o.width>>1),-o.height);g.restore()}
 visitatore(g,T,'osservatorio');{const F=astronomo,sal=gioia({gioia:F.salto},T),b=calmo||sal?0:Math.floor(T/600)%2;g.drawImage(img(`m${f}${b}${sal?'r':''}`,()=>man(f,b,sal?'r':'')),F.x+20,160+PRATO-sal)}
 g.globalCompositeOperation='source-atop';const [vr,vg,vb,va]=L.velo;g.fillStyle=`rgba(${vr|0},${vg|0},${vb|0},${va})`;g.fillRect(0,0,144,H);g.globalCompositeOperation='source-over';
 // luci: finestre, siepi, lucine e il raggio della lente
 if(buio&&no>1)for(const x of [20,42]){const X=OSS_X+x,Y=OSS_Y+50;g.fillStyle=`rgba(255,205,90,${.18*buio})`;g.fillRect(X-3,Y-3,9,10);g.fillStyle=`rgba(255,217,102,${.95*buio})`;g.fillRect(X,Y,3,4)}
 if(buio&&no>4)for(const [x,y] of LAMPIONI){for(const [r,q] of [[8,.1],[5,.16],[3,.25]]){g.fillStyle=`rgba(255,215,110,${q*buio})`;g.fillRect(x-r,y-15-r,r*2+1,r*2+1)}g.fillStyle=`rgba(255,240,176,${buio})`;g.fillRect(x-1,y-17,3,5)}
 if(no>5){LUCINE.forEach(([x,y],i)=>{const c=['#ffd23f','#ff8a5a','#8fe3ff','#ff9fc4'][i%4],v=calmo||Math.sin(T/420+i*2)>-.5;if(buio&&v){g.globalAlpha=.28*buio;g.fillStyle=c;g.fillRect(x-1,y-1,4,4);g.globalAlpha=1}g.fillStyle=v?c:'#a8763a';g.fillRect(x,y,2,2)});
  if(buio)for(let i=0;i<3;i++){g.fillStyle=`rgba(255,243,184,${.08*buio})`;g.beginPath();g.moveTo(OSS_X+54,OSS_Y+2);g.lineTo(144,14+i*7);g.lineTo(144,46-i*7);g.fill()}}
 if(buio)lucciole(g,T,buio,H);
 // le costellazioni: di notte brillano, di giorno si intravedono
 POSTI_C.forEach(([x,y],i)=>{const acc=i<n-(opera?1:0),nu=opera&&i==n-1,notte=L.notte*(1-L.cop*.6),vela=astro&&Math.abs(astro.x-x-13)<22&&Math.abs(astro.y-y-13)<22?.25:1;if(nu){const q=Math.max(0,Math.min(1,(t-CADE_O)/1.5));if(q)g.drawImage(img(`cn${i}${Math.round(q*24)}`,()=>costella(new Px(28,28),i,1,1,1,.66,Math.round(q*24)/24)),x,y);return}
  const l=luceC[i]?1-(T-luceC[i])/900:0;if(acc){const a=calmo?1:.82+.18*Math.sin(T/800+i*1.9);if(notte<.98){g.globalAlpha=(1-notte)*.7*vela;g.drawImage(img('cg'+i,()=>miniC(i,3)),x,y)}g.globalAlpha=Math.max(notte*a*vela,l>0?l:0);g.drawImage(img('cz'+i,()=>miniC(i,1)),x,y)}else if(notte>.1){g.globalAlpha=notte*vela*(i==n?.9:.6);g.drawImage(img((i==n?'cp':'cs')+i,()=>miniC(i,i==n?2:0)),x,y)}g.globalAlpha=1});
 sfarfalla(g,T,L);disegnaSorpresa(g,T);particelle(g,T);if(!calmo)uccelli(g,T,L);dietro(g,T,L,f);meteoScena(g,T,L,H);orologio();
 $('campo').style.background=mix(tinta(['#a9a050','#86bd48','#6cc244'][f]),'#'+[vr,vg,vb].map(v=>(v|0).toString(16).padStart(2,'0')).join(''),va);passoOpera(t)}
// ---------- costruire: il pezzo scende, la costellazione si disegna, poi la finestra. L'ultimo pezzo apre il finale
const CADE_O=.7,FINE_O=2.9;
function costruisciO(){if(!prontoO(S))return;S.oss.n++;if(S.oss.n>5)S.oss.f=S.runs;salva(true);$('foglio').close();if(zona!='osservatorio')cambia('osservatorio');zolle();opera={t:Date.now()-(calmo?1e4:0),colpo:false,nota:-1};$('campo').scrollTop=0;suono(196,262);aggiorna()}
function passoOpera(t){if(!opera)return;const n=S.oss.n;if(t>=CADE_O&&!opera.colpo){opera.colpo=true;vibra(40);suono(131,196,262);for(const x of [-24,-8,8,24])schizzo(72+x,OSS_Y+64-Math.min(4,n-1)*11,['#d8c9a0','#ffffff','#b98248'],9,1.1);astronomo.salto=Date.now();for(let i=0;i<14;i++)lancia1({x:caso(8,136),y:caso(160,204),vy:-10,d:.9,t:Date.now()+i*50,o:segno('stella')})}
 const q=Math.floor((t-CADE_O)/1.5*6);if(q>opera.nota&&q<6&&t>CADE_O){opera.nota=q;suono([523,587,659,784,880,1047][q])}
 if(t<FINE_O||!libero())return;opera=null;aggiorna();$('campo').scrollTop=vistaZ('osservatorio');if(n>5){finaleO();return}const P=PEZZI_O[n-1],k=n-1;
 novita({titolo:'Nuova costellazione!',foto:[[osserva(n),1.6],[iconaC(k),2.6]],cosa:`Si accende ${P.art}!`,info:`${P.su} +10%, per sempre. Sulla collina ora ${P.pl?'ci sono':"c'è"} ${P.g}.`});$('nfoto').className='notte'}
function toccaOs(x,y){const T=Date.now(),i=POSTI_C.findIndex(([a,b],k)=>x>=a&&x<=a+26&&y>=b&&y<=b+26);if(i>=0&&(i<=S.oss.n)){dettoC(i);return}
 if(Math.abs(x-105)<11&&y>176){astronomo.salto=T;verso('contadino');fumetto(105,176,S.oss.n>4?'Quante stelle!':'Qui si vede tutto!');return}
 if(S.oss.n>2&&Math.abs(x-galO.x)<11&&y>188){suono(620,740,620);lancia1({x:galO.x,y:188,vy:-7,d:.9,sempre:true,o:segno('cuore')});return}
 if(x>OSS_X&&x<OSS_X+64&&y>(S.oss.n>3?90:S.oss.n>1?108:138)&&y<152){suono(440,554);osservatorio();return}
 if(S.oss.n>1&&x>101&&x<137&&y>162&&y<178){suono(392,294);schizzo(119,170,['#e6f7ff','#a9dcf2'],9,.8);return}
 if(y>150)toccoTerra(x,y);else if(!calmo&&luce(fase()).notte>.4){suono(1047,1319);lancia1({x,y,vx:-55,vy:26,d:.8,o:segno('stella')})}}
function dettoC(i){const P=PEZZI_O[i],n=S.oss.n;if(i<n){luceC[i]=Date.now();suono(784,988,1319);messaggio(`${P.art.replace(/^./,a=>a.toUpperCase())}: ${P.su.toLowerCase()} +10%, per sempre.`)}else if(i==n)osservatorio();else{suono(196);messaggio(`${P.art.replace(/^./,a=>a.toUpperCase())} si accende con: ${P.n.toLowerCase()}.`)}}
// le sei carte in basso
const bcie=PEZZI_O.map((P,k)=>{const b=el('button'),f=el('div','fig'),v=el('span','val'),w=el('b'),t=el('span','tmp',P.c);b.id='k'+k;f.append(icona(iconaC(k)));v.append(w);b.append(f,v,t);b.onclick=()=>dettoC(k);$('cieli').append(b);return[b,w]});
function aggiornaOs(){const n=S.oss.n,V=vociO(S),p=prontoO(S);bcie.forEach(([b,w],k)=>{classe(b,k<n?'accesa':k==n?p?'pross ok':'pross':'chiuso');testo(w,k<=n&&k!=n?'+10%':k==n?p?'Pronta!':`${V.filter(o=>o.v>=o.q).length}/${V.length}`:'?');const a=`${PEZZI_O[k].c}, ${PEZZI_O[k].su.toLowerCase()} più 10%, ${k<n?'accesa':k==n?'la prossima':'spenta'}`;if(b.ariaLabel!=a)b.ariaLabel=a});classe($('bmig'),p?'nuovo':'');testo($('bmig'),n<6?'Costruisci':'Osservatorio')}
const FIG_O={runs:()=>house(12),o:()=>crop(0,2),s:()=>pesce(1),p:()=>UOVO(0),f:()=>frutta(4),gig:()=>colosso(0),ric:()=>BACHECA,rar:()=>figuraP('o',0,2),mut:()=>figI(),sfi:()=>BANDIERA};
function osservatorio(){if(opera&&S.oss.n<6)opera=null;apri('Osservatorio',x=>{$('foglio').className='oss';const n=S.oss.n,s=icona(scenaO(n)),c=el('div','oscarta');s.className='oscena';s.setAttribute('role','img');s.setAttribute('aria-label',`L'osservatorio: ${n} pezzi su 6`);x.append(s,c);
 if(n<6){const P=PEZZI_O[n],h=el('h3','',P.n);h.append(el('small','',`Pezzo ${n+1} di 6`));c.append(h,el('p','ora',`Accende ${P.art}: ${P.su.toLowerCase()} +10%, per sempre`));for(const o of vociO(S)){const g=el('div','osvoce'),b=el('span'),r=el('i'),z=el('b');r.append(z);g.append(icona(FIG_O[o.k]()),el('span','',o.n),b,r);c.append(g);righeF.push(()=>{const w=Math.min(o.q,COSE_O[o.k][1](S)),si=w>=o.q;classe(g,'osvoce'+(si?' si':''));testo(b,si?'Fatto!':`${num(w)} / ${num(o.q)}`);z.style.width=w/o.q*100+'%'})}
  const b=bot(c,'Costruisci',costruisciO,'compra largo');righeF.push(()=>{b.disabled=!prontoO(S);testo(b,prontoO(S)?'Costruisci':'Mancano dei traguardi')})}
 else{c.append(el('h3','',"L'osservatorio è finito!"),el('p','ora','Tutte le costellazioni sono accese'));bot(c,'Rivedi il finale',()=>{$('foglio').close();finaleO()},'compra largo')}
 const G=el('div','ostelle');PEZZI_O.forEach((P,k)=>{const e=el('div',k<n?'si':k==n?'no':'');e.append(icona(iconaC(k,k<n?1:k==n?2:0)),el('b','',P.c),el('span','',`${P.su} +10%`));G.append(e)});x.append(G,el('p','sugg',"L'osservatorio e le costellazioni restano per sempre, anche nei prossimi poderi. Costruire non costa niente."))})}
function scopriOs(){S.oss.visto=true;salva(true);suono(392,523,659,784,1047);novita({titolo:'Nuovo luogo!',foto:[[teleI(),4],[iconaC(5),2.6]],cosa:'Hai scoperto una collina!',info:'Costruisci un osservatorio, un pezzo alla volta: ogni pezzo accende una costellazione che ti aiuta per sempre. Lo trovi nella tendina in alto a sinistra.',tasto:'Vai alla collina',fai:()=>cambia('osservatorio')});$('nfoto').className='notte'}
// ---------- la tendina: un pannello con nomi e icone. Si chiude da sola quando si sceglie o si tocca altrove
let primaZ='orto',fissa=false;
for(const [k,n] of [['brich','Richieste'],['bdono','Premio'],['bdeco','Decora'],['bfiera','Fiera'],['bincr','Mutazioni'],['bosse','Osservatorio']])$(k).prepend(el('b','tnome',n));
$('bosse').append(icona(teleI()));$('bosse').onclick=()=>{suono(440,554);if(zona=='osservatorio')osservatorio();else cambia('osservatorio')};
function passoOs(){const b=$('bosse');b.hidden=!haOss(S)||!!prova||S.guida;if(b.hidden)return;const p=prontoO(S),a='Osservatorio'+(p?': puoi costruire un pezzo':'');classe(b,p||vuoleV('osservatorio')&&zona!='osservatorio'?'nuovo':'');if(b.ariaLabel!=a)b.ariaLabel=a}
const chiudiTenda=()=>{if(tenda&&!fissa){tenda=false;passoTenda()}};
$('tenda').addEventListener('click',e=>{if(e.target.closest('button')&&!e.target.closest('#bchiudi'))chiudiTenda()});
document.addEventListener('click',e=>{if(!e.target.closest?.('#menu'))chiudiTenda()},true);
// ---------- il finale: le costellazioni si accendono una alla volta sopra la fattoria
let fin=null;const LF=130;
function finaleO(){$('finsu').textContent=`${S.name} ce l'ha fatta, dopo ${S.oss.f||S.runs} poderi`;$('finale').className='';$('finale').showModal();fin={t:performance.now()-(calmo?2e4:0),nota:-1};girF()}
function girF(){const F=fin;if(!F||!$('finale').open){fin=null;return}const c=$('cfin'),t=(performance.now()-F.t)/1000,k=Math.max(2,Math.ceil(c.clientWidth*(devicePixelRatio||1)/LF)),H=Math.round(LF*c.clientHeight/c.clientWidth);if(c.width!=LF*k||c.height!=H*k){c.width=LF*k;c.height=H*k}
 const g=c.getContext('2d');g.setTransform(k,0,0,k,0,0);g.imageSmoothingEnabled=false;const basso=H<240,giu=Math.ceil(80*LF/c.clientWidth),V=H-giu,cy=basso?60:62;
 g.drawImage(img('fc'+H,()=>cieloN(LF,H)),0,0);for(let i=0;i<26;i++){const v=calmo?.7:.5+.5*Math.sin(t*2+i*1.7);g.fillStyle=`rgba(255,250,225,${v})`;g.fillRect(rnd(i,51)*LF|0,rnd(i,52)*H*.7|0,1,1)}
 (basso?[[3,cy],[35,cy],[67,cy],[99,cy],[3,cy+30],[32,cy+30]]:[[4,cy],[47,cy-8],[90,cy],[4,cy+44],[90,cy+35],[47,cy+34]]).forEach(([x,y],i)=>{const q=Math.max(0,Math.min(1,(t-.8-i*.9)/.85));if(q)g.drawImage(img(`cf${i}${Math.round(q*20)}`,()=>basso?costella(new Px(28,28),i,1,1,1,.66,Math.round(q*20)/20):costella(new Px(40,40),i,2,2,1,1,Math.round(q*20)/20)),x,y)});
 const nota=Math.floor((t-.8)/.45);if(nota>F.nota&&nota<12&&t>.8){F.nota=nota;suono([392,523,440,587,494,659,523,784,587,880,784,1047][nota])}
 g.drawImage(img('fp'+H,()=>{const o=new Px(LF,H);pratoN(o,LF,H,x=>V-50+4*Math.sin(x/18),'#1d4336','#2c6149','#1d4336');pratoN(o,LF,H,x=>V-22-(basso?18:28)*Math.exp(-(((x-88)/38)**2)),'#2f6a4c','#5da06a','#24523f');return o}),0,0);
 g.drawImage(img('oss6',()=>osserva(6)),56,V-22-(basso?18:28)-66);const festa=t>6.4;
 const chi=[['f0',()=>animale('semi','fermo'),12,4],['f1',()=>man(2,0,''),34,0],['f2',()=>gallina(0),56,1],['f3',()=>animale('racc','fermo'),76,2],['f4',()=>animaleSt('rana','fermo'),95,3],['f5',()=>animaleFr('scoia','fermo'),114,5]];chi.forEach(([n,f,x,d])=>{const o=img('fi'+n,f),s=festa&&!calmo?Math.round(Math.abs(Math.sin(t*4+d))*4):0;g.drawImage(o,x-(o.width>>1),V-6-o.height-s)});
 if(!calmo&&t>5)for(let i=0;i<3;i++){const q=(t*.55+i*.37)%1.6;if(q>1)continue;const n=Math.floor(t*.55+i*.37)/1|0,x=LF*(.3+.8*rnd(n,i+60))-q*70,y=8+rnd(n,i+70)*60+q*34;for(let j=0;j<14;j++){g.fillStyle=`rgba(255,240,170,${(1-j/14)*(1-q)})`;g.fillRect(Math.round(x+j),Math.round(y-j/2),1,1)}}
 if(t<.8){g.fillStyle=`rgba(8,12,36,${1-t/.8})`;g.fillRect(0,0,LF,H)}classe($('finale'),t>6.4?'fatto':'');
 calmo&&t>30?setTimeout(girF,900):requestAnimationFrame(girF)}
$('finx').onclick=$('finok').onclick=()=>$('finale').close();$('finale').addEventListener('close',()=>{fin=null;salva()});

// ========== DIAMANTI ==========
// sorprese: ogni tanto, solo mentre si gioca, compare qualcosa da toccare con dentro uno o più diamanti
let ev=null;
const libero=()=>!document.querySelector('dialog[open]');
function via(fra){ev=null;$('evento').hidden=true;S.evento=fra??caso(...EVENTO)}
function sorpresa(d){if(!libero()||S.guida||col||ban||covata||carico)return; // con una finestra aperta tutto aspetta
 if(ev){ev.eta+=d;if(ev.eta>DURATA_EVENTO)via();return}
 S.evento-=d;if(S.evento<=0)appare()}
function appare(tipo){const st=zona=='stagno';tipo??=Math.random()<.5?'pacco':st?'ostrica':'talpa';
 ev={tipo,eta:0,nato:Date.now(),x:tipo=='pacco'?caso(34,110):tipo=='talpa'?caso(20,78):caso(108,126),suolo:tipo=='pacco'?(st?106:112):tipo=='talpa'?(zona=='pollaio'?190+PRATO:115):188+(zona=='orto'?0:PRATO)};if(zona=='pollaio')ev.x=tipo=='pacco'?caso(78,100):caso(12,24);if(zona=='frutteto'){ev.x=tipo=='pacco'?caso(92,100):caso(10,20);ev.suolo=tipo=='pacco'?150:190+PRATO}if(zona=='osservatorio'){ev.x=tipo=='pacco'?caso(56,62):caso(118,130);ev.suolo=190+PRATO}
 $('evento').ariaLabel={talpa:'Una talpa con un diamante: tocca',pacco:'Un pacco con dei diamanti: tocca',ostrica:'Un\'ostrica con un diamante: tocca'}[tipo];$('evento').hidden=false;suono(1047,1319);messaggio({talpa:'Una talpa ha trovato un diamante! Toccala.',pacco:'Arriva un pacco dal cielo! Toccalo.',ostrica:'Un\'ostrica luccica sulla riva! Toccala.'}[tipo])}
function disegnaSorpresa(g,T){if(!ev||scatto)return;const o=img('so'+ev.tipo,SORPRESE[ev.tipo]),t=(T-ev.nato)/1000,sparisce=ev.eta>DURATA_EVENTO-4&&!calmo&&Math.floor(T/160)%2;let x=ev.x,y=ev.suolo,gira=0;
 if(ev.tipo=='pacco'){const q=calmo?1:Math.min(1,ev.eta/10);y=8+(ev.suolo-8)*q;if(q<1){x+=Math.sin(t*1.3)*7;gira=Math.sin(t*1.3+.6)*.12}}
 const su=ev.tipo=='pacco'||calmo?1:Math.min(1,t*4),h=Math.round(o.height*su);
 if(!sparisce){g.save();g.translate(Math.round(x),Math.round(y));if(gira)g.rotate(gira);g.drawImage(o,0,0,o.width,h,-(o.width>>1),-h,o.width,h);
  if(ev.tipo!='pacco'){const G=img('gemma',()=>GEMMA),b=calmo?0:Math.round(Math.sin(t*4)*1.5);g.drawImage(G,-6,ev.tipo=='talpa'?-h-9+b:-h+1+b)}g.restore();
  const l=(T/700)%1;if(l<.4&&!calmo){const j=Math.floor(T/700),X=Math.round(x+(rnd(j,61)-.5)*20),Y=Math.round(y-h*rnd(j,62)-3);g.fillStyle='#ffffff';g.fillRect(X-1,Y,3,1);g.fillRect(X,Y-1,1,3)}}
 ev.X=x;ev.Y=y-h/2;const s=scala();Object.assign($('evento').style,{left:x*s-28+'px',top:Math.max(0,ev.Y*s-32)+'px'})}
function guadagnaGemme(n){S.gemme+=n;salva(true);aggiorna();suono(1047,1319,1568,2093);$('bgemme').classList.remove('incassa');void $('bgemme').offsetWidth;$('bgemme').classList.add('incassa')}
$('evento').onclick=()=>{if(!ev)return;S.alb.sorp++;const n=premioEvento(),{X,Y}=ev;for(let i=0;i<n+2;i++)lancia1({x:X,y:Y,vx:caso(-24,24),vy:caso(-75,-45),g:110,d:.9,o:GEMMA.img()});schizzo(X,Y,['#c9f4ff','#5fd0f5','#ffffff'],14);fluttua(X/1.44,Y*scala()-10,`+${n}`,'gemma');messaggio(n==1?'Hai trovato un diamante!':`Hai trovato ${n} diamanti!`);via();guadagnaGemme(n)};

// finestra dei diamanti
const oggi=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()},pubRimaste=()=>PUBBLICITA.alGiorno-(S.pub.g==oggi()?S.pub.n:0);
function cartaG(box,px,nome,rosso,desc,tasto,attivo,fai,gemma){const r=el('div','riga'),fo=el('div','foto'),t=el('div'),v=el('strong','ora'),s=el('small'),k=el('button','compra'),p=el('span','prezzo');fo.append(icona(px));t.append(el('b','',nome),v,s);k.append(p);if(gemma)k.append(icona(GEMMA));k.classList.toggle('gemma',!!gemma);r.append(fo,t,k);box.append(r);k.onclick=()=>{if(attivo())fai(r)};
 righeF.push(()=>{testo(v,rosso());testo(s,desc());testo(p,tasto());k.disabled=!attivo();k.setAttribute('aria-label',`${nome}: ${p.textContent}${gemma&&p.textContent!='Massimo'?' diamanti':''}`)});return r}
// potenziamento permanente: o è l'oggetto che contiene il livello, k la sua chiave
function cartaP(box,px,nome,P,o,k,rosso,desc){const max=()=>o[k]>=P.max,r=cartaG(box,px,nome,rosso,desc,()=>max()?'Massimo':P.costo(o[k])+'',()=>!max()&&S.gemme>=P.costo(o[k]),r=>{S.gemme-=P.costo(o[k]);o[k]++;suono(784,1047,1319);salva(true);aggiorna();if(P.primo&&o[k]==1)P.primo();if(!calmo){r.classList.remove('preso');void r.offsetWidth;r.classList.add('preso')}},true);
 const lv=el('span','liv'),bb=el('div','avanza'),bi=el('i');bb.append(bi);r.querySelector('.foto').append(lv);r.querySelector('small').before(bb);
 righeF.push(()=>{testo(lv,o[k]+'/'+P.max);bi.style.width=o[k]/P.max*100+'%';r.querySelector('.compra').classList.toggle('max',max())});return r}
const poi=(l,max,f)=>f(l)+(l<max?` ➜ ${f(l+1)}`:'');
const inCrescita=()=>[...S.plots,...(haStagno(S)?S.st.canne:[]),...(haPollaio(S)?S.po.nidi:[]),...(haFrutteto(S)?S.fr.alberi:[])].filter(p=>p&&Date.now()<p.e);
const usa=(k,f)=>()=>{if(S.gemme<USI[k].c)return;S.gemme-=USI[k].c;f();suono(784,1047,1319);salva(true);aggiorna()};
// carta di un animale speciale, in cima alla scheda della sua zona
const TESTI_G={riccio:['Il riccio è con te!','Annaffia le piante: crescono più in fretta anche quando non guardi.',l=>`+${5*l}%`,'Crescita','Le piante crescono prima'],
 tarta:['La tartaruga è con te!','Nuota sul fondo e ogni tanto porta a riva un tesoro: vale una parte di quello che peschi.',l=>`+${5*l}%`,'Tesori','Monete extra da ciò che peschi'],
 gatto:['Il gattino è con te!','Porta fortuna alle galline: fanno più spesso le uova d\'oro.',l=>`+${2*l}%`,'Uova d\'oro','Più probabilità di uova d\'oro'],
 regina:['L\'ape regina è con te!','Con lei le api fanno un miele più pregiato.',l=>`+${3*l}%`,'Miele','Il miele vale di più']};
function cartaG2(b,k){const [t,i,v,e,d]=TESTI_G[k];const r=cartaP(b,animaleG(k,'fermo'),SPECIALI[k].n,{...SPECIALI[k],primo:()=>novita({titolo:'Un nuovo amico!',acqua:k=='tarta',foto:[[animaleG(k,'fermo'),6]],cosa:t,info:i+' Resta con te anche dopo il prestigio.'})},S.perm,k,()=>e+' '+(S.perm[k]?poi(S.perm[k],SPECIALI[k].max,v):v(1)),()=>d);const z=r.querySelector('.compra'),q=el('span','cosa');z.dataset.k=k;z.prepend(q);r.classList.add('speciale',k);righeF.push(()=>{testo(q,S.perm[k]>=SPECIALI[k].max?'':S.perm[k]?'Potenzia':'Sblocca');r.classList.toggle('nuovo',!S.perm[k])})}
function diamanti(){if(!S.gdia&&haPub(S))scelta.diamanti=0;apri('Diamanti',x=>{const st=haStagno(S),PP=PERM.prod,[co,...resto]=schede(x,'diamanti',[['gortaggi','Ortaggi',crop(1,2),()=>0],...(st?[['gpesci','Pesci',pesce(1),()=>0]]:[]),...(haPollaio(S)?[['guova','Uova',UOVO(5),()=>0]]:[]),...(haFrutteto(S)?[['gfrutta','Frutta',frutta(4),()=>0]]:[]),['usa','Fattoria',iconaPot('tempo'),()=>0],['ottieni','Ottieni',GEMMA,()=>0]]),pe=st&&resto.shift(),uo=haPollaio(S)&&resto.shift(),fu=haFrutteto(S)&&resto.shift(),[u,o]=resto;
 $('foglio').classList.add('gem');const extra=l=>`+${l*5}%`,PERS='per sempre';
 const titolo=(b,t,q)=>{const h=el('h3','pagina',t);h.append(el('small','',q));b.append(h)},griglia=(b,n)=>{const w=el('div','tessere t'+n);b.append(w);return w},chiave=(r,k)=>{r.querySelector('.compra').dataset.k=k;return r};
 const fortuna=(b,k,px,f,desc)=>chiave(cartaP(b,px,PERM[k].n,PERM[k],S.perm,k,()=>poi(S.perm[k]||0,PERM[k].max,f),desc),k);
 // un prodotto per tessera, tutti insieme in una schermata; quelli da sbloccare restano in ombra
 const prodotti=(b,t,L,liv,unl,dis,val)=>{titolo(b,t,PERS);const w=griglia(b,3);L.forEach((p,i)=>{if(i<unl||liv[i])cartaP(w,dis(i),p.n,PP,liv,i,()=>poi(liv[i],PP.max,extra),()=>`Vale ${soldi(val(S,i))}`);else{const r=el('div','riga ignota'),f=el('div','foto'),q=el('div');f.append(icona(dis(i)));q.append(el('b','','???'),el('small','','Da sbloccare'));r.append(f,q);w.append(r)}})};
 // tempo: una carta per zona, con il prodotto in uso come esempio
 const svelti=(b,k,z,px)=>{titolo(b,'Tempo',PERS);const o=new Px(px.w+7,Math.max(px.h,17)+2).put(px,0,0),c=iconaPot('tempo');o.put(c,o.w-c.w,o.h-c.h);chiave(cartaP(b,o,PERM[k].n,PERM[k],S.perm,k,()=>{const l=S.perm[k]||0;return poi(l,PERM[k].max,l=>l?`-${l*3}%`:'0%')},()=>{const l=S.perm[k]||0,p=PERM[k];return daA(z,l<p.max?(1-p.passo*(l+1))/(1-p.passo*l):1)}),k)};
 cartaG2(co,'riccio');svelti(co,'svO','o',crop(1,2));titolo(co,'Fortuna',PERS);const fo=griglia(co,2);fortuna(fo,'cinque',iconaPot('trif'),l=>`${l}%`,()=>'Probabilità che una pianta valga 5 volte tanto');fortuna(fo,'fortuna',figuraP('o',0,4),l=>`+${l*10}%`,()=>st?'Più prodotti rari in ogni zona':'Più prodotti rari');
 prodotti(co,'Valore degli ortaggi',COLTURE,S.perm.col,S.unl,i=>crop(i,2),prezzo);
 if(pe){cartaG2(pe,'tarta');svelti(pe,'svS','s',pesce(1));titolo(pe,'Fortuna',PERS);fortuna(pe,'pesca5',iconaPot('ferro'),l=>`${l}%`,()=>'Probabilità che un pesce valga 5 volte tanto');prodotti(pe,'Valore dei pesci',PESCI,S.perm.pes,S.st.unl,pesce,prezzoP)}
 if(uo){cartaG2(uo,'gatto');svelti(uo,'svP','p',UOVO(0));titolo(uo,'Fortuna',PERS);fortuna(uo,'uova5',iconaPot('trif'),l=>`${l}%`,()=>'Probabilità che le uova valgano 5 volte tanto');prodotti(uo,'Valore delle uova',GALLINE,S.perm.uov,S.po.unl,i=>gallina(i),prezzoU)}
 if(fu){cartaG2(fu,'regina');svelti(fu,'svF','f',frutta(4));titolo(fu,'Fortuna',PERS);fortuna(fu,'frutta5',iconaPot('trif'),l=>`${l}%`,()=>'Probabilità che un frutto valga 5 volte tanto');prodotti(fu,'Valore della frutta',FRUTTA,S.perm.fru,S.fr.unl,i=>frutta(i),prezzoFr)}
 titolo(u,'Mentre non giochi',PERS);const of=griglia(u,2);
 cartaP(of,iconaPot('guad'),PERM.guad.n,PERM.guad,S.perm,'guad',()=>poi(S.perm.guad,10,l=>`+${l*2}%`),()=>`Ora ${quotaT(quotaS({...S,pod:null}))}, massimo 100%`);
 cartaP(of,iconaPot('tempo'),PERM.tempo.n,PERM.tempo,S.perm,'tempo',()=>S.perm.tempo?poi(S.perm.tempo,10,l=>'+'+oraT(l*.1)):'+0 min ➜ +6 min',()=>`Ora ${oraT(oreS(S))}, massimo ${ram(S,'a')>1?4:3} h`);
 titolo(u,'Aiuti immediati','si usano una volta');const saldo=()=>S.gemme,subito=(...a)=>{const r=cartaG(...a);r.classList.add('subito');return r};
 subito(u,iconaPot('lampo'),USI.lampo.n,()=>{const n=inCrescita().length;return n?`${n} ${n==1?'pronto':'pronti'} subito`:'Niente in crescita'},()=>haFrutteto(S)?'Tutto quello che cresce, all\'istante':haPollaio(S)?'Piante, pesci e uova all\'istante':st?'Piante e pesci pronti all\'istante':'Tutte le piante pronte all\'istante',()=>USI.lampo.c+'',()=>saldo()>=USI.lampo.c&&inCrescita().length>0,usa('lampo',()=>{const n=Date.now();for(const p of inCrescita()){const l=p.e-p.s;p.s=n-l;p.e=n}}),true);
 const dp=subito(u,DOPPIO,USI.doppio.n,()=>S.doppio>0?`Attivo: ancora ${dur(S.doppio)}`:'10 minuti di gioco',()=>'Ogni vendita vale il doppio',()=>USI.doppio.c+'',()=>saldo()>=USI.doppio.c,usa('doppio',()=>{S.doppio+=USI.doppio.sec}),true);righeF.push(()=>dp.classList.toggle('attiva',S.doppio>0));
 subito(u,SALTO,USI.salto.n,()=>{const v=resaAiutanti(S,USI.salto.sec);return v?`+${num(v)} monete`:'Servono gli aiutanti'},()=>'30 minuti di lavoro degli aiutanti, subito',()=>USI.salto.c+'',()=>saldo()>=USI.salto.c&&resaAiutanti(S,USI.salto.sec)>0,usa('salto',()=>{const v=resaAiutanti(S,USI.salto.sec);S.coins+=v;S.life+=v}),true);
 // come si ottengono: pubblicità con le caselle di oggi, sorprese e bacheca
 titolo(o,'Ogni giorno',`fino a ${PUBBLICITA.premio*PUBBLICITA.alGiorno}`);const pu=chiave(cartaG(o,iconaPot('muli'),'Guarda una pubblicità',()=>`+${PUBBLICITA.premio} diamanti`,()=>{if(!haPub(S))return`Si sblocca alla riparazione ${CASA_PUB} della casa`;const n=pubRimaste();return n>0?`Oggi ne restano ${n} su ${PUBBLICITA.alGiorno}`:'Finite per oggi, tornano domani'},()=>!haPub(S)?`Casa ${S.house}/${CASA_PUB}`:pubRimaste()>0?'Guarda':'Domani',()=>haPub(S)&&pubRimaste()>0,pubblicita),'pub');
 pu.classList.add('pubc');const ca=el('div','caselle');for(let i=0;i<PUBBLICITA.alGiorno;i++)ca.append(icona(GEMMA));pu.append(ca);righeF.push(()=>{const n=haPub(S)?PUBBLICITA.alGiorno-pubRimaste():PUBBLICITA.alGiorno;[...ca.children].forEach((e,i)=>classe(e,i<n?'fatta':''))});
 const modo=(px,t,q,desc)=>{const r=el('div','modo'),f=el('div','modof'),w=el('div');f.append(...px.map(p=>icona(p)));w.append(el('b','',t),el('strong','ora',q),el('small','',desc));r.append(f,w);o.append(r);return r};
 titolo(o,'Giocando','gratis');modo([SORPRESE.talpa(),SORPRESE.pacco(),SORPRESE.ostrica()],'Sorprese','Ogni 5-10 minuti','Compaiono mentre giochi: toccale prima che spariscano!');
 if(haAlbum(S)){const TOT=OBIETTIVI.length*3+LETTERE.length*(18+1)+TOT_R(S),r=modo([STELLA,ALBUM,figuraP('o',0,4)],'Bacheca','','Un diamante per ogni stella, pagina completa e nuova rarità.'),q=r.querySelector('.ora'),k=bot(r,'',()=>{suono(440,554);richieste(S.alb.nu.at(-1)||'o0')});k.className='neutro vaib';righeF.push(()=>{let a=0,b=0;for(const v of CHIAVI_P){const n=dovuti(S,v);b+=n;a+=guadagnati(S,v)-n}testo(q,`Ritirati ${a} su ${TOT}`);testo(k,b?`Ritira ${b}`:'Apri');classe(k,(b&&S.alb.visto?'verde':'neutro')+' vaib')})}
 if(haRichieste(S))modo([BACHECA],'Richieste del mercato','A volte 1 diamante','Alcuni abitanti lo aggiungono al premio in monete.');
 if(NEGOZIO)for(const n of PACCHETTI)cartaG(o,GEMMA,`${n} diamanti`,()=>'Non ancora acquistabile',()=>'Si potrà comprare nell\'app per telefono',()=>'Presto',()=>false,()=>{})})}
$('bgemme').onclick=diamanti;
// pubblicità di prova: nell'app vera qui partirà il video del circuito pubblicitario
let conto=0;
function pubblicita(){if(!haPub(S)||pubRimaste()<=0)return;clearInterval(conto);const fine=Date.now()+PUBBLICITA.secondi*1000;let pronta=false;const b=$('pubok');b.disabled=true;$('pubblicita').showModal();
 const giro=()=>{const r=Math.ceil((fine-Date.now())/1000);if(r>0)testo(b,`Ancora ${r} s`);else if(!pronta){pronta=true;b.disabled=false;testo(b,`Ritira ${PUBBLICITA.premio} diamanti`);clearInterval(conto)}};giro();conto=setInterval(giro,200);
 b.onclick=()=>{if(!pronta||pubRimaste()<=0)return;pronta=false;S.pub={g:oggi(),n:(S.pub.g==oggi()?S.pub.n:0)+1};$('pubblicita').close();guadagnaGemme(PUBBLICITA.premio)}}
$('pubno').onclick=()=>$('pubblicita').close();$('pubblicita').addEventListener('close',()=>clearInterval(conto));

// ========== METEO E STAGIONI ==========
const mmss=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
let fermoMet=false; // per le prove: il tempo non cambia e non compare
$('bmet').onclick=()=>{suono(440,554);meteo(0)};
const svuota=()=>{for(const c in cache)delete cache[c];for(const c in specchi)delete specchi[c]};
const cambiaStagione=k=>{if(k==STG)return;STG=k;svuota()};
let ultV=null,ultS=null,icM='';
function passoMet(){const m=S.met,b=$('bmet');
 if(!m.visto){cambiaStagione('estate');cambiaTempo('sole');if(icM)$('bmi').replaceChildren(icM='');b.disabled=true;if(fermoMet||prova||S.guida||!haMeteo(S)||!libero()||ev)return;
  if(!calmaN())return;respiro(60);m.visto=true;m.g0=giornoDi(S.gioco);m.q=[];m.u='sole';previsioni(S);salva(true);suono(392,523,659,784);novita({titolo:'Meteo e stagioni!',foto:[[IC.primavera,4],[IC.pioggia,4]],cosa:'Il tempo cambia!',info:'Sole, pioggia, vento: ogni tempo dà un piccolo aiuto. E ogni stagione fa valere di più alcuni prodotti. Trovi tutto toccando il giorno, in alto a sinistra.',tasto:'Guarda il meteo',fai:()=>meteo(0)});return}
 const prima=m.q[0]?.m;previsioni(S);const ora=tempoOra(S),s=STAGIONI[stagione(S)];b.disabled=false;
 if(m.s!=null&&m.s!=s.k){suono(523,659,784);messaggio(`${s.arriva} Tocca qui per vedere cosa vale di più.`,()=>meteo(0));dissolvi()}else if(prima&&prima!=ora&&ora=='arcobaleno'){suono(659,784,988,1319);messaggio('Un arcobaleno! Finché dura, tutto vale +20%.',()=>meteo(0))}
 m.s=s.k;cambiaStagione(s.k);cambiaTempo(ora);
 if(icM!=ora){icM=ora;$('bmi').replaceChildren(icona(IC[ora]))}const a=`Meteo e stagioni: ${s.n.toLowerCase()}, ${METEO[ora].n.toLowerCase()}`;if(b.ariaLabel!=a)b.ariaLabel=a;
 // se un aiuto finisce, il raccolto già nel carretto conserva il suo valore
 const w=S.bag.map((n,c)=>valeP(S,'o',c));if(ultS==S&&ultV)S.bag.forEach((n,c)=>{if(n&&w[c]<ultV[c]-1e-9)S.st.cesto+=Math.round(n*prezzo(S,c)*moltM(S,'o',c)*(ultV[c]-w[c]))});ultV=w;ultS=S}
function meteo(t=null){if(t!=null)scelta.meteo=t;apri('Meteo',x=>{const [a,b]=schede(x,'meteo',[['adesso','Adesso',IC.estate,()=>0],['effetti','Effetti',IC.arcobaleno,()=>0]]),m=S.met;$('foglio').classList.add('meteo');
 voceA(a,()=>{const e=el('div'),s=STAGIONI[stagione(S)],an=el('div','anno'),o=m.q[0],ad=el('div','adesso'),d=el('div'),r=el('span'),fs=el('small'),ti=(t,x)=>{const h=el('h3','pagina',t);if(x)h.append(typeof x=='string'?el('small','',x):x);return h};
  STAGIONI.forEach(q=>{const c=el('div',q==s?'ora1':'');c.append(icona(IC[q.k]),el('b','',q.n));an.append(c)});
  d.append(el('b','',METEO[o.m].n),el('small','',effettoMT(S,o.m)),r);{const q=el('div','cielo');q.append(icona(IC[o.m]));ad.append(q,d)}
  const w=el('div','disp');for(const [z,c] of s.p){if(!ZONE[z].unl(S))continue;const si=c<ZONE[z].unl(S),q=el('div',si?'':'ignoto');q.append(icona(figuraP(z,c)),el('b','',si?nomeP(z,c):'?'));w.append(q)}
  const p=el('div','prev');m.q.slice(1,4).forEach((q,i)=>{const c=el('div'),t=el('small');c.append(t,icona(IC[q.m]),el('b','',METEO[q.m].n));p.append(c);righeF.push(()=>testo(t,`tra ${Math.max(1,Math.round((m.q[i]?.f-S.gioco)/60)||1)} min`))});
  righeF.push(()=>{testo(r,'ancora '+mmss(Math.max(0,o.f-S.gioco)));const v=fineStagione(S)-S.gioco;testo(fs,`+${PIU_STAGIONE*100}% per ${v>90?`altri ${Math.ceil(v/60)} minuti`:'ancora un minuto'}`)});
  w.classList.add(s.k);w.classList.toggle('d4',w.children.length>3);const F=el('button','rfesta'),fk=festaDi(S)?S.fes.k:stagione(S),ft=el('small'),fd=el('div');fd.append(el('b','',FESTE[fk].n),ft);F.append(icona(ICONE_F[fk]),fd,freccia());F.onclick=()=>{suono(440);festa()};righeF.push(()=>{const f=S.fes,in1=festaDi(S);testo(ft,!in1?`Tra ${dur(Math.max(1,prossimaFes(S)-S.gioco))} di gioco`:f.r?'Riuscita!':f.f>=f.q?'Premio da ritirare!':`${num(f.f)} / ${num(f.q)} prodotti`);classe(F,'rfesta'+(in1&&!f.r?' ora1':''))});e.append(an,F,ti('Che tempo fa'),ad,ti('Di stagione',fs),w,ti('Previsioni','minuti di gioco'),p);return e},()=>m.q[0].f+STG+!!festaDi(S)+S.unl+S.st.unl+S.po.unl+S.fr.unl);
 b.append(el('p','nota','Il tempo dà solo aiuti, mai danni. Conta mentre giochi.'));
 for(const k in METEO){const r=el('div','rigam');righeF.push(()=>classe(r,'rigam'+(m.q[0].m==k?' ora1':'')));r.append(icona(IC[k]),el('b','',METEO[k].n),...(()=>{const t=effettoMT(S,k),i=t.lastIndexOf(': ');return i<0?[el('span','',t)]:[el('span','',t.slice(0,i)),el('strong','',t.slice(i+2))]})());b.append(r)}})}

// ========== FESTE DI STAGIONE ==========
const freccia=()=>{const e=el('i','frec');e.setAttribute('aria-hidden','true');return e},contaA=()=>S.fes.ok.reduce((a,b)=>a+b,0);
function premiaF(){const f=S.fes;if(f.w<0||f.r||f.f<f.q)return 0;f.r=1;f.ok[f.k]=1;f.tot++;const n=PREMIO_FES+(contaA()>3?PREMIO_ANNO:0);S.gemme+=n;salva(true);return n}
const inFesta=()=>$('foglio').open&&$('foglio').classList.contains('festaq');
let avF=0,provF=0,dopoF=0;function passoFes(){if(prova)return;const f=S.fes,o=S.guida?null:festaDi(S),b=$('bmet');
 if(f.w>=0&&f.w!=o?.w){const n=premiaF();if(n)messaggio(`La festa è finita: ecco i tuoi ${n} diamanti!`);f.w=-1;if(inFesta())$('foglio').close()}
 if(o&&f.w!=o.w){if(f.a!=o.a){f.a=o.a;f.ok=[0,0,0,0]}Object.assign(f,{w:o.w,k:o.k,f:0,r:0,n:+tuttiFesta(S,o.k),q:quantiFes(S,o.k)});salva()}
 // fattoria appena ricominciata: se i prodotti di stagione non ci sono più, vale tutto e il traguardo si abbassa
 if(f.w>=0&&!f.n&&!f.r&&f.f<f.q&&tuttiFesta(S,f.k)){f.n=1;f.q=Math.max(f.f+1,Math.min(f.q,f.f+quantiFes(S,f.k)))}
 const k=o?o.k:-1;if(k!=FST){FST=k;svuota()}
 // l'avviso vale come visto se resta almeno 5 secondi: se un altro messaggio lo copre, riprova più tardi, tre volte al massimo
 if(avF){if(msgK!=festa||f.w<0||Date.now()>msgT&&Date.now()<avF+5e3){avF=0;dopoF=Date.now()+15e3;if(++provF>3){provF=0;f.vi=f.w}}else if(Date.now()>avF+5e3){avF=provF=0;f.vi=f.w;salva()}}
 else if(f.w>=0&&f.vi!=f.w&&libero()&&!ev&&calmaN()&&!$('aiuto').dataset.g&&Date.now()>Math.max(msgT,dopoF)){avF=Date.now();respiro(30);if(!provF)suono(523,659,784,1047);messaggio(FESTE[f.k].m,festa);msgT=Date.now()+8e3}
 classe(b,f.w>=0&&!f.r&&f.f>=f.q?'nuovo':'')}
function contaFes(z,c,n){const f=S.fes;if(prova||f.w<0||f.r||f.f>=f.q)return;const v=valeFes(S,z,c)*n;if(!v)return;f.f=Math.min(f.q,f.f+v);if(f.f>=f.q){suono(523,659,784,1047,1319);messaggio('Festa riuscita! Tocca qui per il premio.',festa);msgT=Date.now()+8e3;salva()}}
// addobbi: i fili stanno sotto la grondaia e tra gli alberi, l'oggetto grande dove il gioco tiene libero il posto
const lineeF=()=>{const k=[zona,S.house,!!S.dec.posti['orto-casa'],S.vis.r[1]]+'';if(lineeF.k!=k){lineeF.k=k;lineeF.v=filiF(zona,S)}return lineeF.v};
const pianoF=()=>{const n=zona=='stagno'?S.st.canne.length:zona=='pollaio'?S.po.nidi.length:zona=='frutteto'?S.fr.alberi.length:0,q=postoS(zona,n);return q&&[q[0]-2,86+q[1]-(zona=='orto'?TAGLIO:14)-1]};
function festaS(g,T){if(FST<0||zona=='osservatorio')return;const k=FST,q=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 for(const L of lineeF()){for(const [x,y] of L)q(x,y,1,1,FILO_F[k]);for(let j=2,i=0;j<L.length-1;j+=PASSO_F[k],i++)pezzoF(q,k,L[j][0],L[j][1],COLORI_F[k][i%4])}
 const p=pianoF();if(p){const f=k==1&&!calmo?Math.floor(T/150)%3:0;g.drawImage(img('fes'+k+f,()=>oggettoF(k,f)),p[0],p[1])}}
// di notte lanterne, lucine e fuoco restano accesi
function festaL(g,T,L){if(FST<0||zona=='osservatorio')return;const n=Math.max(0,(L.notte-.15)/.85),k=FST;if(!n)return;const q=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},alone=(x,y,r,c,a)=>{g.globalAlpha=a*n;g.fillStyle=c;for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(r*r-j*j));g.fillRect(x-w,y+j,w*2+1,1)}g.globalAlpha=1};
 if(k==1||k==3)for(const F of lineeF())for(let j=2,i=0;j<F.length-1;j+=PASSO_F[k],i++){const [x,y]=F[j],c=COLORI_F[k][i%4];if(k==3&&!calmo&&(Math.floor(T/900)+i)%5==0)continue;alone(x,y+2,k==1?5:3,c,.2);g.globalAlpha=n;q(x-(k==1?1:0),y+(k==1?2:1),k==1?3:2,k==1?3:2,c);g.globalAlpha=1}
 const p=pianoF();if(!p||!k)return;const [X,Y]=p;
 if(k==1){alone(X+12,Y+14,24,'#ff9a3c',.12);alone(X+12,Y+15,16,'#ffb84a',.16);const f=calmo?0:Math.floor(T/150)%3;g.globalAlpha=n;g.drawImage(img('fes1'+f,()=>oggettoF(1,f)),X,Y);g.globalAlpha=1;if(!calmo)for(let j=0;j<6;j++){const l=(T/1600+j/6)%1;g.globalAlpha=(1-l)*n;q(Math.round(X+11+Math.sin(j*2+l*5)*6),Math.round(Y+6-l*26),1,1,'#ffd23f');g.globalAlpha=1}}
 if(k==2){alone(X+8,Y+19,13,'#ff9a3c',.18);alone(X+18,Y+22,8,'#ffb84a',.18);g.globalAlpha=n;for(const [x,y,w,h] of [[4,17,2,2],[11,17,2,2],[6,21,5,1],[16,20,1,1],[20,20,1,1],[17,24,3,1]])q(X+x,Y+y,w,h,'#fff0a0');g.globalAlpha=1}
 if(k==3){alone(X+12,Y+4,6,'#ffd23f',.3);g.globalAlpha=n;q(X+11,Y+2,3,3,'#ffe27a');LUCI_A.forEach(([x,y],i)=>{if(!calmo&&(Math.floor(T/700)+i)%4==0)return;q(X+x,Y+y,1,1,COLORI_F[3][i%4])});g.globalAlpha=1}}
function festa(){const o=festaDi(S),f=S.fes,k=o?o.k:stagione(S);if(o&&f.w==o.w){f.vi=f.w}apri(FESTE[k].n,x=>{$('foglio').className='fiera festaq';const fatta=()=>f.r||f.f>=f.q,viva=o&&f.w==o.w;
 const hero=el('div','fhero'),c=el('canvas'),fas=el('div','ffascia'),n=el('b'),d=el('small'),ch=el('span','ftempo');c.width=140;c.height=64;c.getContext('2d').drawImage(img('fesq'+k,()=>quadroF(k)),0,0);c.setAttribute('aria-hidden','true');fas.append(n,d);hero.append(c,fas,ch);x.append(hero);
 righeF.push(()=>{testo(ch,!viva?`Comincia tra ${dur(Math.max(1,prossimaFes(S)-S.gioco))}`:f.r?'Riuscita!':`Finisce tra ${dur(Math.max(1,fineStagione(S)-S.gioco))}`);testo(n,!viva?'Preparati!':fatta()?'Festa riuscita!':'Raccogli per la festa');testo(d,!viva?'È l\'ultimo giorno della stagione':f.r?'Gli addobbi restano fino a mezzanotte':fatta()?'Il tuo premio è pronto':f.n?'Oggi contano tutti i prodotti':'Contano i prodotti di stagione')});
 if(viva){const b=el('div','fprog'),i=el('i'),s=el('span');b.append(i,s);x.append(b);righeF.push(()=>{i.style.width=f.f/f.q*100+'%';testo(s,`${num(f.f)} / ${num(f.q)}`)})}
 const L=(viva?f.n:tuttiFesta(S,k))?tuttoZ(S):diFesta(S,k),M=mutFesta(S,k,viva?f.n:tuttiFesta(S,k)),w=el('div','fpunti');for(const [z,c] of L){const e=el('div');e.append(icona(figuraP(z,c)));e.title=nomeP(z,c);w.append(e)}for(const [z,c] of M){const e=el('div','fm2');e.append(icona(figuraP(z,c)),el('b','','x'+FES_MUT));e.title=nomeP(z,c);w.append(e)}x.append(el('h3','pagina','Contano questi'),w);
 const tutte=()=>contaA()+(f.ok[k]?0:1)>3,t=bot(x,'',()=>{const q=premiaF();if(!q)return;suono(523,659,784,1047,1319);vibra([20,40,30]);aggiorna();festa()},'compra largo'),ts=el('span'),tb=el('b');t.append(ts,tb,icona(GEMMA));
 righeF.push(()=>{t.hidden=!!(viva&&f.r);t.disabled=!viva||!fatta();testo(ts,viva&&fatta()?'Ritira il premio':'Premio');testo(tb,'+'+(PREMIO_FES+(tutte()?PREMIO_ANNO:0)))});
 const a=el('h3','pagina','Le quattro feste'),as=el('small','',`tutte: +${PREMIO_ANNO}`);as.append(icona(GEMMA));a.append(as);x.append(a);const m=el('div','fanno');FESTE.forEach((q,j)=>{const e=el('div',f.ok[j]&&(!o||f.a==o.a)?'ok':j==k?'ora1':'');e.append(icona(ICONE_F[j]),el('small','',q.b));m.append(e)});x.append(m,el('p','fnota',"Se ne salti una non perdi niente: torna l'anno dopo."))})}
// il quadretto in cima: la casa addobbata, uguale per tutti
function quadroF(k){const s=STG,t=TET,q0=FST;STG=STAGIONI[k].k;FST=k;TET='rosso';const o=new Px(140,64),R=(x,y,w,h,c)=>o.rect(x,y,w,h,c),notte=k==1||k==3,C=notte?['#2b2f66','#4a3f7a','#7a5a86']:k?['#6fb4dc','#a2cfe0','#f2dcb4']:['#6cc6f4','#9adcf8','#d4f2f6'];C.forEach((c,i)=>R(0,i*16,140,20,c));if(notte)for(let i=0;i<22;i++)o.set(rnd(i,3)*140|0,rnd(i,4)*30|0,'#fff6da');
 const G=[['#8ed46a','#6cc244'],['#4f8f4a','#3c7a3c'],['#d8a848','#c08a34'],['#c9d4ee','#e6ecfa']][k];for(let x=0;x<140;x++){const y=36+Math.round(Math.sin(x/22+k)*4);R(x,y,1,64-y,G[0])}R(0,52,140,12,G[1]);
 const h=house(12),A=[[102,24],[122,28]];o.put(h,-1,-22);for(const [x,y] of A){R(x-2,y+10,5,16,'#6e4424');const F=[['#5fb04a','#8ad06a','#ff9fc4'],['#2f6e38','#4f9a4a','#ffd23f'],['#b8541e','#e07a2c','#ffb84a'],['#a9bcd8','#e6f0ff','#ffffff']][k];o.disc(x,y,11,INK);o.disc(x,y,10,F[0]);o.disc(x-3,y-3,6,F[1]);for(let i=0;i<6;i++)o.set(x-7+rnd(i,x)*14|0,y-6+rnd(i,y)*12|0,F[2])}
 const L=[filoF(8,17,35,17,3),filoF(35,17,62,17,3),filoF(91,21,112,24,4),filoF(112,24,133,28,3)];for(const l of L){for(const [x,y] of l)o.set(x,y,FILO_F[k]);for(let j=2,i=0;j<l.length-1;j+=PASSO_F[k],i++)pezzoF(R,k,l[j][0],l[j][1],COLORI_F[k][i%4])}
 o.put(oggettoF(k),84,34);STG=s;TET=t;FST=q0;return o}

// ========== VISITATORI ==========
const POSTO_V=[[36,113],null,[60,206],[62,208],[80,208]],DOVE_V={orto:"nell'orto",stagno:'allo stagno',pollaio:'nel pollaio',frutteto:'nel frutteto',osservatorio:"all'osservatorio"},PASSA_V={orto:"dall'orto",stagno:'dallo stagno',pollaio:'dal pollaio',frutteto:'dal frutteto',osservatorio:"dall'osservatorio"};
// Gino sta accanto alla casa; se lì c'è una decorazione o la casa è al completo, aspetta davanti alla porta
const postoV=i=>i==1?[1,110]:POSTO_V[i],quiV=z=>!prova&&!S.guida&&S.vis.q>=0&&ZONA_V[S.vis.q]==z,inVis=()=>$('foglio').open&&$('foglio').classList.contains('visita');let natoV=0;
const vuoleV=z=>quiV(z)&&(!S.vis.vi||prontaV(S,S.vis.q));
function passoVis(d){const V=S.vis,b=$('bvis'),n=Date.now();if(prova||S.guida||!haVis(S)){b.hidden=true;return}
 if(V.q>=0&&!ciV(S,V.q)){if(inVis())$('foglio').close();V.q=-1;V.t=300}
 for(let i=0;i<5;i++)if(!V.ok[i]&&prontaV(S,i)){if(n<=msgT||!libero()&&!inVis())break;V.ok[i]=1;if(V.q==i){V.resta=Math.max(V.resta,180);if(!inVis())messaggio(`${ABITANTI[i].n} ti aspetta per ringraziarti!`,()=>vaiVis())}else{V.t=Math.min(V.t,300);messaggio(`Fatto! ${ABITANTI[i].n} tornerà a ringraziarti.`,()=>amiciV())}suono(523,659,784);salva();break}
 if(V.q>=0){if(!inVis()){V.resta-=d;if(V.resta<=0)parteV(!V.vi&&libero()&&n>msgT)}}
 else{V.t-=d;if(V.t<=0&&libero()&&!ev&&!col&&!ban&&!covata&&!carico&&!(S.car.resta>0)&&n>msgT){const q=prossimaV(S);if(q<0)V.t=300;else{Object.assign(V,{q,resta:SOSTA_V,vi:0});natoV=n;suono(523,659,587);messaggio(prontaV(S,q)?`${ABITANTI[q].n} torna a ringraziarti!`:`${ABITANTI[q].n} ti aspetta ${DOVE_V[ZONA_V[q]]}!`,()=>vaiVis());salva()}}}
 const qui=quiV(zona);b.hidden=!qui;if(qui){const [x,y]=postoV(V.q),s=scala(),h=V.q==2?27:32;Object.assign(b.style,{left:(x+2)*s+'px',top:(y-h-(vuoleV(zona)?13:0))*s+'px',width:21*s+'px',height:(h+(vuoleV(zona)?13:0))*s+'px'});const a=ABITANTI[V.q].n+' è qui: tocca per parlare';if(b.ariaLabel!=a)b.ariaLabel=a}}
function parteV(dillo){const V=S.vis,i=V.q;if(i<0)return;V.u=i;V.q=-1;V.resta=0;V.t=caso(...PAUSA_V);if(dillo)messaggio(`${ABITANTI[i].n} deve andare. Tornerà!`);salva()}
function vaiVis(){const V=S.vis;if(V.q<0){amiciV();return}const z=ZONA_V[V.q];if(zona!=z)cambia(z);visita()}
$('bvis').onclick=()=>{suono(523,659);visita()};
function visitatore(g,T,z){if(!quiV(z))return;const i=S.vis.q,[x,y]=postoV(i),q=calmo?1:Math.min(1,(T-natoV)/600),b=calmo?0:Math.floor(T/650)%2,o=img('abi'+i+b,()=>abitante(i,b)),su=calmo?0:Math.round(Math.sin(q*Math.PI)*5);
 g.fillStyle='rgba(43,28,16,.22)';g.fillRect(x+4,y-1,17,2);g.globalAlpha=q;g.drawImage(o,x,y-o.height-su);if(vuoleV(z)&&!scatto){const k=prontaV(S,i)?0:1;g.drawImage(img('fuV'+k,()=>fumettoV(k)),x+(i==3?18:5),y-o.height-(i==3?-2:14)+(calmo?0:Math.round(Math.sin(T/320))))}g.globalAlpha=1}
// ---------- la finestra della visita
const cuoriV=n=>{const e=el('div','vcuori');for(let i=0;i<CUORI_V;i++)e.append(icona(cuoreV(i<n)));e.setAttribute('role','img');e.ariaLabel=`${n} cuori su ${CUORI_V}`;return e};
const testaV=(x,i,n)=>{const s=icona(scenaV(i,fase())),t=el('div','vchi');s.className='vscena';t.append(el('b','',ABITANTI[i].n),cuoriV(n));x.append(s,t)};
const figuraV=k=>({o:()=>crop(0,2),s:()=>pesce(0),p:()=>UOVO(0),f:()=>frutta(4),ro:()=>figuraP('o',1,2),rs:()=>figuraP('s',1,2),rp:()=>figuraP('p',0,2),rf:()=>figuraP('f',4,2),rar:()=>figuraP('o',2,3),volo:()=>pesce(1),gig:()=>pesce(4),oro:()=>UOVO(5),miele:()=>MIELE_V(),cocc:()=>cuoreV(),sorp:()=>GEMMA})[k]();
const MIELE_V=()=>new Px(12,13).map(['.kkkkkkkk.','.kKKKKKKk.','..wwwwww..','.yYyyyyyo.','yYyyyyyyoo','yYywwwwyoo','yyywoowyoo','yyywwwwyoo','yyyyyyyyoo','.yyyyyyoo.'],{k:'#a56a38',K:'#c98a50',w:'#fff6da',y:'#ffb52e',Y:'#ffe08a',o:'#d98414'},1,1).outline();
function visita(){const V=S.vis,i=V.q;if(i<0)return;const A=ABITANTI[i],Q=chiestaV(S,i),fatta=prontaV(S,i);if(Q&&V.b[i]==null)V.b[i]=CONTI_V[Q[0]](S);V.vi=1;if(fatta)V.ok[i]=1;salva();
 apri(fatta?'Grazie!':Q?'Una visita!':'Che bello vederti!',x=>{$('foglio').className='visita';testaV(x,i,V.c[i]);x.append(el('p','vdice',Q?Q[fatta?4:3]:SALUTI_V[i]));
  if(Q){const r=el('div','vfare'+(fatta?' fatto':'')),n=el('b'),bi=el('i'),ba=el('div','barra');ba.append(bi);r.append(icona(figuraV(Q[0])),el('span','',Q[2]),n,ba);x.append(r);righeF.push(()=>{if(V.q!=i||V.b[i]==null)return;const v=fattiV(S,i);testo(n,`${v} / ${Q[1]}`);bi.style.width=v/Q[1]*100+'%';if(!fatta&&v>=Q[1]&&!r.dataset.via){r.dataset.via=1;setTimeout(()=>{if(inVis()&&V.q==i)visita()},0)}})}
  const p=el('div','vpremio'),w=el('span');p.append(el('small','',Q?'Per ringraziarti':'Un pensierino'),w);if(Q)w.append(icona(cuoreV()),el('b','','+1'));w.append(icona(GEMMA),el('b','',Q?GEMME_V+'':'1'));x.append(p);
  if(Q&&!fatta){bot(x,'Ci penso io!',()=>$('foglio').close(),'compra largo');x.append(el('p','vnota',"Non c'è fretta: quello che fai conta anche dopo che va via, e quando torna si continua."))}
  else bot(x,Q?'È stato un piacere!':'Grazie!',b=>{if(b.disabled||V.q!=i)return;b.disabled=true;graziaV(i,!!Q)},'compra largo')})}
function graziaV(i,Q){const V=S.vis;if(Q){V.c[i]++;V.b[i]=null;V.ok[i]=0;S.gemme+=GEMME_V}else S.gemme++;const fine=Q&&V.c[i]>=CUORI_V;if(fine)V.r[i]=1;parteV(false);salva(true);aggiorna();suono(523,659,784,1047,1319);
 if(fine){ricordoV(i);return}$('foglio').close();messaggio(Q?V.c[i]==CUORI_V-1?`${ABITANTI[i].n}: manca un cuore solo!`:`Un cuore in più con ${ABITANTI[i].n}!`:`A presto, ${ABITANTI[i].n}!`,()=>amiciV());fluttua(40,scala()*70,'+'+(Q?GEMME_V:1),'gemma')}
function ricordoV(i){const [n,d]=RICORDI_V[i];apri('Amici per sempre!',x=>{$('foglio').className='visita';testaV(x,i,CUORI_V);x.append(el('p','vdice',STORIE_V[i][4][4]));const r=el('div','vfare vric'),t=el('span');t.append(el('b','',n),el('small','',d));r.append(icona(RICORDO_V[i]()),t);x.append(r);
 bot(x,'Guardalo in fattoria',()=>{$('foglio').close();cambia(ZONA_V[i]);luceV={i,t:Date.now()}},'compra largo');x.append(el('p','vnota','I ricordi restano per sempre, anche nei prossimi poderi. Li metti e li togli da Decora e dalla pagina Amici.'))})}
// ---------- la pagina degli amici
const levaV=i=>{S.vis.r[i]=S.vis.r[i]==1?2:1;suono(440,554);salva(true)};
function amiciV(){apri('Amici',x=>{$('foglio').className='visita';const V=S.vis,ord=[1,4,0,3,2];
 for(const i of ord){const e=el('div','vamico'),d=el('div'),s=el('small'),noto=V.c[i]||V.b[i]!=null,z=ZONA_V[i],r=el(V.r[i]?'button':'div','vtile'+(V.r[i]?' si':'')),st=el('small');d.append(el('b','',noto?ABITANTI[i].n:'Chi sarà?'),cuoriV(V.c[i]),s);r.append(icona(RICORDO_V[i]()));if(V.r[i])r.append(st);e.append(icona(abitante(i)),d,r);x.append(e);
  if(V.r[i])r.onclick=()=>{levaV(i);rinfresca()};else r.setAttribute('aria-hidden','true');
  righeF.push(()=>{const Q=chiestaV(S,i),qui=V.q==i;classe(e,'vamico'+(qui?' ora':'')+(noto?'':' no'));
   testo(s,prontaV(S,i)?qui?'Ti aspetta per ringraziarti!':'Tornerà a ringraziarti':noto&&Q&&V.b[i]!=null?`${Q[2]}: ${fattiV(S,i)} su ${Q[1]}`:qui?`Ora è ${DOVE_V[z]}`:!ciV(S,i)?`Passa ${PASSA_V[z]}, quando c'è`:`Passa ${PASSA_V[z]}`);
   if(V.r[i]){testo(st,V.r[i]==1?'In mostra':'Tolto');classe(r,'vtile si'+(V.r[i]==1?'':' via'));r.ariaLabel=`${RICORDI_V[i][0]}: ${V.r[i]==1?'in mostra, tocca per togliere':'tolto, tocca per mettere'}`}})}
 x.append(el('p','vnota','A ogni cuore ti raccontano un pezzo della loro storia. Al quinto ti lasciano un ricordo per la fattoria.'))})}
// nelle decorazioni di ogni zona, il ricordo che le appartiene
function decoV(W,z){const i=ZONA_V.indexOf(z);if(i<0||!S.vis.r[i])return;const h=pagina2('Il ricordo',ABITANTI[i].n),b=el('button','vleva'),t=el('span'),k=el('i');t.append(el('b','',RICORDI_V[i][0]),el('small','',RICORDI_V[i][1]));b.append(icona(RICORDO_V[i]()),t,k);b.onclick=()=>{levaV(i);rinfresca()};righeF.push(()=>{testo(k,S.vis.r[i]==1?'In mostra':'Metti qui');classe(b,'vleva'+(S.vis.r[i]==1?' si':''))});{const e=el('div');e.append(b);W.append(h,e)}}
// ---------- i ricordi nella scena
let luceV=null;const ricV=i=>S.vis.r[i]==1;
function brillaV(i,x,y,T){if(luceV?.i!=i)return;if(T-luceV.t>2600){luceV=null;return}if(!calmo&&T%180<17)lancia1({x:x+caso(-9,9),y:y+caso(-6,4),vy:-10,d:.8,o:segno('stella')})}
function paneV(g,T){if(!ricV(1))return;const x=S.house>11?76:57,y=94;g.drawImage(img('riV1',PANE_V),x-6,y-9);if(!calmo)for(let i=0;i<2;i++){const q=(T/2400+i/2)%1;g.globalAlpha=.7*(1-q);g.fillStyle='#ffffff';g.fillRect(Math.round(x-2+i*4+Math.sin(q*6+i)*1.5),Math.round(y-10-q*8),1,2)}g.globalAlpha=1;brillaV(1,x,y-6,T)}
let dovLa=null;const lanternaP=()=>{const k=fase()+'|'+S.st.canne.length+STG;if(dovLa?.k!=k){const v=(x,y)=>[-6,0,6].every(a=>acquaIn(x+a,y));dovLa={k,p:[[48,119],[96,119],[48,150],[96,150]].find(p=>STG=='inverno'?S.st.canne.length>3:v(...p))||[112,194]}}return dovLa.p};
function lanternaV(g,T,L){if(!ricV(4))return;const [X,y0]=lanternaP(),a=y0<180,x=X+(calmo||!a?0:Math.round(Math.sin(T/2300)*1.5)),y=y0+(calmo||!a?0:Math.floor(T/800)%2);if(L){const n=Math.max(0,(L.notte-.3)/.7);if(n)for(const [r,q] of [[13,.1],[9,.15],[5,.28]]){g.fillStyle=`rgba(255,205,100,${q*n})`;g.fillRect(x-r,y-8-r,r*2+1,r*2+1)}return}g.drawImage(img('riV4',LANTERNA_V),x-7,y-15);brillaV(4,x,y-8,T)}
function amacaV(g,T){if(!ricV(3))return;const p=!S.fr.alberi[1];g.drawImage(img('riV3'+p,()=>AMACA_V(p)),27,143);brillaV(3,48,156,T)}
function sciarpaV(g,x,y,posa,T){if(!ricV(0)||posa=='giu')return;g.drawImage(img('riV0',SCIARPA_V),x+11,y+8);brillaV(0,x+12,y+6,T)}
function aquiloneV(g,T){if(!ricV(2))return;const x=28+(calmo?0:Math.sin(T/1700)*4),y=90+(calmo?0:Math.sin(T/1100)*3),X=Math.round(x),Y=Math.round(y);g.fillStyle='rgba(43,28,16,.55)';for(let i=0;i<=44;i++){const q=i/44;g.fillRect(Math.round(X+(38-X)*q+Math.sin(q*Math.PI)*5),Math.round(Y+17+(150-Y-17)*q),1,1)}
 for(let i=1;i<4;i++){g.fillStyle=['','#ff9fc4','#ffd23f','#8fe3ff'][i];g.fillRect(Math.round(X-1-i*2+(calmo?0:Math.sin(T/300+i)*1.5)),Y+16+i*4,3,2)}g.drawImage(img('riV2',AQUILONE_V),X-8,Y-1);brillaV(2,X,Y+8,T)}

// ========== CARTOLINA: una fotografia della fattoria da tenere o da mandare. Si crea sul telefono, non passa da nessun server ==========
const COLORI_C={carta:{n:'Panna',f:'#fff8e8',b:'#e2cfa3',t:'#5b3a1e',v:'#b52c16',s:'#9a7b4e'},legno:{n:'Legno',f:'#6b4224',b:'#8f5e35',t:'#fff3d2',v:'#ffd23f',s:'#d9b98a'},notte:{n:'Notte',f:'#17235a',b:'#33458f',t:'#fff6e0',v:'#ffd23f',s:'#9fb0ea'}};
const LUOGHI_C={orto:["L'orto",0],stagno:['Lo stagno',36],pollaio:['Il pollaio',32],frutteto:['Il frutteto',42],osservatorio:["L'osservatorio",16]}; // da che altezza della scena parte la foto
const zoneC=()=>Object.keys(LUOGHI_C).filter(z=>z=='orto'||{stagno:haStagno,pollaio:haPollaio,frutteto:haFrutteto,osservatorio:haOss}[z](S)&&S[{stagno:'st',pollaio:'po',frutteto:'fr',osservatorio:'oss'}[z]].visto);
// la scena si disegna una volta in più, senza tempi, fumetti e sorprese; un attimo dopo la tela torna quella di prima
function scatta(z){const qui=zona,c=el('canvas');zona=z;scatto=qui==z?1:2;try{disegna();c.width=144*7;c.height=135*7;c.getContext('2d').drawImage(cv,0,LUOGHI_C[z][1]*7,144*7,135*7,0,0,144*7,135*7)}finally{zona=qui;scatto=0;disegna()}return c}
function componi(foto,cor){const U=7,c=el('canvas');c.width=160*U;c.height=200*U;const g=c.getContext('2d'),C=COLORI_C[cor],q=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x*U,y*U,w*U,h*U)},F=s=>g.font=s+'px "Jersey 10",sans-serif';g.imageSmoothingEnabled=false;q(0,0,160,200,C.f);q(7,8,146,137,C.b);g.drawImage(foto,8*U,9*U);
 const V=[[house(12),S.runs],[STELLA,S.oss.n],[cuoreV(),somma(S.vis.c)]].filter(v=>v[1]>0),t=`La fattoria di ${S.name}`,y=V.length?160:166;g.textBaseline='middle';g.textAlign='center';let s=118;F(s);while(g.measureText(t).width>142*U)F(s-=4);g.fillStyle=C.t;g.fillText(t,80*U,y*U);
 F(66);g.fillStyle=C.v;const L=V.map(([o,n])=>{const z=11/Math.max(o.w,o.h);return{o,n:num(n),z,w:o.w*z+3+g.measureText(num(n)).width/U}});let x=80-(L.reduce((a,v)=>a+v.w,0)+13*(L.length-1))/2;g.textAlign='left';for(const v of L){const i=v.o.img();g.drawImage(i,x*U,(175-i.height*v.z/2)*U,i.width*v.z*U,i.height*v.z*U);g.fillText(v.n,(x+v.o.w*v.z+3)*U,175.6*U);x+=v.w+13}
 g.textAlign='center';F(50);g.fillStyle=C.s;g.fillText('Dalle stalle alle stelle',80*U,(V.length?190:182)*U);return c}
const ICONA_C=()=>new Px(15,14).map(['wwwwwwwwwwwww','wbbbbbbbbbyyw','wbbbbbbbbbyyw','wbbrrrbbbbbbw','wbrrrrrbbbggw','wgwwkwwgggggw','wgwwkwwgggggw','wgggggggggggw','wwwwwwwwwwwww','wwkkkkkkkkkww','wwwwwwwwwwwww'],{w:'#fffdf6',b:'#7cc4f0',y:'#ffd23f',g:'#6cc244',r:'#d9452f',k:'#8a5a30'},1,1).outline();
let urlC=null;
function cartolina(){let blob=null,giro=0;const Z=zoneC();if(!Z.includes(scelta.luogo))scelta.luogo=Z.includes(zona)?zona:'orto';scelta.cor??='carta';let foto=scatta(scelta.luogo);
 apri('Cartolina',x=>{$('foglio').className='carto';const im=el('img','cfoto'),lu=el('div','criga'),co=el('div','criga'),ta=el('div','ctasti'),no=el('p','cnota');im.width=1120;im.height=1400;x.append(im);
  const fai=()=>{const q=++giro;const c=componi(foto,scelta.cor);im.alt=`Cartolina: La fattoria di ${S.name}, ${LUOGHI_C[scelta.luogo][0].toLowerCase()}`;blob=null;c.toBlob(b=>{if(q!=giro||!b)return;blob=b;if(urlC)URL.revokeObjectURL(urlC);im.src=urlC=URL.createObjectURL(b)},'image/png')};
  const gruppo=(w,nome,L,k,crea,dopo)=>{const d=el('div');d.setAttribute('role','group');d.ariaLabel=nome;w.append(el('b','',nome),d);for(const v of L){const b=el('button');crea(b,v);b.onclick=()=>{if(scelta[k]==v)return;scelta[k]=v;suono(440);dopo?.();fai();rinfresca()};righeF.push(()=>{const si=scelta[k]==v;classe(b,si?'si':'');b.setAttribute('aria-pressed',si)});d.append(b)}x.append(w)};
  if(Z.length>1)gruppo(lu,'Luogo',Z,'luogo',(b,z)=>{b.append(icona(FIGURE_Z[z]()));b.ariaLabel=LUOGHI_C[z][0]},()=>{foto=scatta(scelta.luogo)});
  gruppo(co,'Cornice',Object.keys(COLORI_C),'cor',(b,c)=>{b.style.background=COLORI_C[c].f;b.ariaLabel=COLORI_C[c].n});co.classList.add('colori');
  const detto=(b,t)=>{const p=b.dataset.t??=b.textContent;b.textContent=t;clearTimeout(b.tm);b.tm=setTimeout(()=>b.textContent=p,2200)},file=()=>new File([blob],'la-mia-fattoria.png',{type:'image/png'});
  const salvaB=el('button','neutro','Salva'),manda=el('button','compra','Manda agli amici');ta.append(salvaB);x.append(ta,no);let scarica=null;
  const mostra=()=>{const m=manda.isConnected;salvaB.hidden=!scarica;salvaB.className=m?'neutro':'compra';classe(ta,'ctasti'+(m?' doppi':''));ta.hidden=!scarica&&!m;no.hidden=!!scarica||m;testo(no,"Tieni premuta l'immagine per salvarla o mandarla.")};
  if(window.claude?.use)claude.use('downloads').then(d=>{if(d){scarica=b=>d.save({filename:'la-mia-fattoria.png',data:b});if(salvaB.isConnected)mostra()}}).catch(()=>{});
  else scarica=async b=>{const a=el('a');a.href=URL.createObjectURL(b);a.download='la-mia-fattoria.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3e4)};
  if(!window.claude?.use)try{if(navigator.canShare?.({files:[new File([new Blob(['x'],{type:'image/png'})],'a.png',{type:'image/png'})]}))ta.append(manda)}catch{}
  mostra();
  salvaB.onclick=async()=>{if(!blob||!scarica)return;try{await scarica(blob);suono(659,880);detto(salvaB,'Salvata!')}catch{detto(salvaB,'Non salvata')}};
  manda.onclick=async()=>{if(!blob)return;try{await navigator.share({files:[file()]});suono(659,880)}catch(e){if(e?.name!='AbortError')detto(manda,'Qui non si può: salvala')}};
  fai();document.fonts?.load('66px "Jersey 10"').then(()=>{if(im.isConnected)fai()}).catch(()=>{})})}

// ========== DECORAZIONI: si aprono dal vaso di fiori sul campo e dalle finestre Casa, Stagno e Pollaio ==========
const tettiD=['blu','verde','viola'],chiaviD=z=>[...POSTI_D[z].flatMap(p=>Object.keys(p[2])),...(z=='orto'?tettiD:[])];
// novità: quelle che ora puoi comprare e non hai ancora visto nella loro scheda
const nuoveD=z=>{const D=S.dec;D.viste||=[];return chiaviD(z).filter(k=>!D.mie.includes(k)&&!D.viste.includes(k)&&S.coins>=DECORAZIONI[k].c)};
const zoneD=()=>['orto',...(haStagno(S)?['stagno']:[]),...(haPollaio(S)?['pollaio']:[]),...(haFrutteto(S)?['frutteto']:[])],tutteD=()=>zoneD().some(z=>nuoveD(z).length);
$('bdeco').append(icona(VASO));$('bdeco').onclick=()=>{suono(440,554);decorazioni(zona)};
function passoDec(){const D=S.dec,P=D.posti,largo=S.house>11,carro=largo&&(S.car.resta>0||viaggioM<0&&Date.now()+viaggioM<2300),k=JSON.stringify([P,D.tetto,largo,carro,S.house<2]),bd=$('bdeco');bd.hidden=!D.visto||!!prova||S.guida;if(!bd.hidden){const n=tutteD();classe(bd,n?'nuovo':'');const a='Decorazioni'+(n?': puoi comprarne una nuova':'');if(bd.ariaLabel!=a)bd.ariaLabel=a}
 if(k!=decF){decF=k;TET=D.tetto;SGOMBRO.orto=carro?false:largo?!P['orto-alberi']&&!P['orto-casa']&&[121,0,1]:!P['orto-casa']&&P['orto-alberi']!='fieno'&&(S.house>1||!P['orto-alberi'])&&[S.house<2?82:74,0,1];SGOMBRO.riva=!P['stagno-riva'];SGOMBRO.stagno=!P['stagno-dietro'];SGOMBRO.pollaio=!P['pollaio-recinto'];SGOMBRO.frutteto=!P['frutteto-muretto'];svuota()}
 if(D.visto||prova||S.guida||!haDec(S)||!S.met.visto&&!fermoMet||!libero()||ev||!calmaN())return;
 respiro(60);D.visto=true;salva(true);suono(392,523,659,784);novita({titolo:'Le decorazioni!',foto:[[figD('fontana'),3],[VASO,3],[figD('nano'),3]],cosa:'Fai bella la fattoria!',info:'Compra oggetti da mettere in mostra: restano tuoi per sempre e ognuno fa valere tutto l\'1% in più. Li trovi toccando il vaso di fiori, nella tendina della bacheca.',tasto:'Guarda le decorazioni',fai:()=>decorazioni('orto')})}
// il pulsante dentro alle finestre Casa, Stagno e Pollaio
function vaiDec(x,z){if(!S.dec.visto)return;const b=el('button','vaidec'+(nuoveD(z).length?' nuovo':'')),t=el('span');t.append(el('b','','Decorazioni'),el('small','',`${bellezza(S)} su ${TOT_DEC}, tutto vale +${bellezza(S)}%`));b.append(icona(VASO),t,el('i','','Apri'));b.onclick=()=>{suono(440,554);decorazioni(z)};x.append(b)}
// la zona in piccolo, con quello che è in mostra
function quadroD(c,z){const g=c.getContext('2d'),f=fase(),y0=z=='orto'?22:44,T=Date.now();c.width=144;c.height=z=='orto'?86:148+PRATO;g.drawImage(cieloD(f),0,0);g.translate(0,-y0);
 if(z=='orto'){g.drawImage(img(`bg${f}`,()=>sfondo(f,122+6*23+4)),0,-TAGLIO);decora(g,z,T,'collina');g.drawImage(img('h'+S.house,()=>house(S.house)),4,40-TAGLIO)}
 else if(z=='frutteto')g.drawImage(img('vf'+f+S.fr.alberi.length+S.fr.sel,()=>frutteto(S.fr.alberi.length,f)),0,0);else{const n=(z=='stagno'?S.st.canne:S.po.nidi).length;g.drawImage(z=='stagno'?img('bgst'+f+n,()=>sfondoStagno(f,n)):img('bgpo'+f+n,()=>sfondoPollaio(f,n)),0,0)}decora(g,z,T)}
const cieloD=f=>img('cid'+f,()=>cielo(CIELO_S[STG]||CIELO[f]));
const NOMI_P={casa:'Casa',alberi:'Alberi',collina:'Collina',cima:'Tetto',tetto:'Colore',riva:'Riva',dietro:'Dietro',aia:'Aia',recinto:'Recinto',prato:'Prato',muretto:'Muretto'};
function decorazioni(z){const Z=[['orto','Orto',crop(1,2)],...(haStagno(S)?[['stagno','Stagno',pesce(1)]]:[]),...(haPollaio(S)?[['pollaio','Pollaio',gallina(0)]]:[]),...(haFrutteto(S)?[['frutteto','Frutteto',frutta(4)]]:[])],D=S.dec;scelta.deco=Math.max(0,Z.findIndex(q=>q[0]==z));
 apri('Decorazioni',x=>{const B=schede(x,'deco',Z.map(([k,n,p])=>['d'+k,n,p,()=>nuoveD(k).length]));$('foglio').classList.add('deco');Z.forEach(([z],i)=>{const b=B[i],q=el('div','dvista'),t=el('div','dtot'),n=el('b'),pc=el('strong'),c=el('canvas','quadrod'),W=el('div','dgruppi'),te=el('div','dtesta'),po=el('div','dposti'),ba=el('div','barra'),bi=el('i');c.width=144;c.height=z=='orto'?86:148+PRATO;ba.append(bi);t.append(icona(VASO),n,el('small','','decorazioni'),ba,pc,el('small','','su tutto'));c.setAttribute('role','img');c.ariaLabel='La zona con le decorazioni in mostra';q.append(c,t);te.append(q,po);b.append(te,W);
  righeF.push(()=>{testo(n,`${bellezza(S)} / ${TOT_DEC}`);testo(pc,`+${bellezza(S)}%`);bi.style.width=bellezza(S)/TOT_DEC*100+'%';if(!b.hidden){quadroD(c,z);const v=nuoveD(z);if(v.length){for(const k of v)b.querySelector(`[data-k="${k}"]`)?.classList.add('fresca');D.viste.push(...v)}}});
  const sezione=(posto,titolo,chiavi,messa,metti)=>{const se=el('section','q'+chiavi.length),h=pagina2(titolo,''),w=el('div','dg');se.append(h,w);W.append(se);
   // un riquadro per posto, sotto alla scena: dice cosa c'è e porta alla sua sezione
   const pb=el('button','dposto'),pi=el('span','dico');pb.append(pi,el('span','',NOMI_P[posto]));po.append(pb);pb.onclick=()=>{suono(440);W.scrollTo({top:se.offsetTop-W.offsetTop,behavior:calmo?'auto':'smooth'})};
   righeF.push(()=>{const m=messa()||'',q=chiavi.filter(k=>!DECORAZIONI[k]||D.mie.includes(k)).length;testo(h.lastChild,`${q} / ${chiavi.length}`);if(pb.dataset.m!=m||!pb.ariaLabel){pb.dataset.m=m;pi.replaceChildren(...(m?[icona(figD(m))]:[]));classe(pb,'dposto'+(m?' piena':''));pb.ariaLabel=`${titolo}: ${m?DECORAZIONI[m]?.n||'Rosso':'vuoto'}`}});for(const k of chiavi){const o=DECORAZIONI[k],e=el('button'),s=el('span','dp');e.dataset.k=k;e.append(icona(figD(k)),el('b','',o?o.n:'Rosso'),s);w.append(e);
   const mia=()=>!o||D.mie.includes(k);righeF.push(()=>{const m=mia(),su=messa()==k;classe(e,(su?'messa':m?'mia':S.coins>=o.c?'':'caro')+(!m&&e.classList.contains('fresca')?' fresca':''));testo(s,su?'In mostra':m?'Metti qui':num(o.c));classe(s,'dp'+(m?'':' dcosto'));const a=(o?o.n:'Rosso')+(su?', in mostra':m?', metti qui':`, costa ${num(o.c)} monete`);if(e.ariaLabel!=a)e.ariaLabel=a});
   e.onclick=()=>{if(!mia()){if(!paga(o.c)){suono(160);e.classList.remove('no');void e.offsetWidth;e.classList.add('no');return}D.mie.push(k);metti(k);suono(523,659,784,1047)}else{metti(messa()==k?null:k);suono(440,554)}passoDec();salva(true);aggiorna()}}};
  for(const [p,titolo,L] of POSTI_D[z])sezione(p,titolo,Object.keys(L).sort((a,b)=>DECORAZIONI[a].c-DECORAZIONI[b].c),()=>D.posti[z+'-'+p],k=>{if(k)D.posti[z+'-'+p]=k;else delete D.posti[z+'-'+p]});
  if(z=='orto'){sezione('tetto','Colore del tetto',['rosso','blu','verde','viola'],()=>D.tetto,k=>{D.tetto=k||'rosso'});if(S.house<8)W.append(el('p','sugg','Il colore si vede dalla riparazione 8, quando il tetto è nuovo.'))}
  decoV(W,z);W.append(el('p','sugg','Ogni decorazione comprata fa valere tutto l\'1% in più, per sempre, anche se non è in mostra. Tocca quelle tue per metterle o toglierle.'))
 })})}

// ========== PREMIO GIORNALIERO: si apre da solo quando si torna; il pacchetto accanto alla bacheca lo riapre quando si vuole ==========
// ---------- fiera del paese
let spostaF=0,attesaF=0,dettoF=0; // spostaF: solo per la prova, porta l'orologio al fine settimana
const oraF=()=>Date.now()+spostaF,parteF=(w,q=sabato(oraF()))=>q.w==w?Math.max(0,Math.min(1,(oraF()-q.da)/(q.a-q.da))):1;
const mancaF=ms=>{const m=Math.max(1,Math.ceil(ms/6e4)),g=Math.floor(m/1440),h=Math.floor(m%1440/60);return g?`${g} ${g==1?'giorno':'giorni'}${h?` e ${h} ${h==1?'ora':'ore'}`:''}`:h?`${h} h ${m%60} min`:`${m} min`};
function puntiF(z,c,n,mano){contaFes(z,c,n);const f=S.fie;if(!f.w||!GARE[f.t].z.includes(z)||f.t=='mani'&&!mano)return;adattaF(S);f.p+=f.t=='mani'?c>5?MANI_MUT:1:puntiM(z,c)*n;
 const o=postoF(f.w,f.r,f.p,parteF(f.w));if(o<f.b){const chi=avversari(f.w,f.r,parteF(f.w)).filter(a=>a.p<f.p).sort((a,b)=>b.p-a.p)[0];f.b=o;if(chi&&Math.abs(Date.now()-dettoF)>4e4){dettoF=Date.now();messaggio(`Fiera: superi ${ABITANTI[chi.v].n}! Ora il ${o}° posto è tuo.`,fiera)}}}
function finisciF(){const f=S.fie;if(f.pre)ritiraF();if(f.p>0){f.pre={w:f.w,t:f.t,r:f.r,p:f.p,posto:postoF(f.w,f.r,f.p)};messaggio('La fiera è finita: guarda la classifica!',fiera)}f.u=f.w;f.w=0;f.p=0;f.b=5;salva(true)}
function ritiraF(){const f=S.fie,q=f.pre;if(!q)return;f.pre=null;S.gemme+=PREMI_F[q.posto-1];if(q.posto<4){f.n[q.posto-1]++;f.coppe[q.t]=Math.min(f.coppe[q.t]||9,q.posto)}salva(true)}
function passoFiera(){adattaF(S);const f=S.fie,b=$('bfiera'),q=sabato(oraF()),aperta=oraF()>=q.da;
 if(haFiera(S)&&!S.guida){if(f.u>q.w)f.u=q.w;if(f.w&&(f.w!=q.w||!aperta))finisciF();
  if(aperta&&!f.w&&q.w>f.u){if(!f.visto&&(!libero()||ev||!calmaN()))return;if(!f.visto)respiro(60);f.w=q.w;f.t=garaDi(S,q.w);f.r=ritmoF(S,f.t);f.p=0;f.b=5;
   if(!f.visto){f.visto=true;suono(392,523,659,784);novita({titolo:'C\'è la fiera!',foto:[[COPPA(1),3],[TENDA,5],[COPPA(0),3]],cosa:GARE[f.t].n,info:`${GARE[f.t].d}. Hai tempo fino a domenica sera per battere gli altri abitanti e vincere coppe e diamanti.`,tasto:'Guarda la gara',fai:fiera})}else messaggio(`È tornata la fiera: ${GARE[f.t].n}!`,fiera);salva(true)}
  if(f.w)f.b=Math.max(f.b,postoF(f.w,f.r,f.p,parteF(f.w)))}
 const vedi=!S.guida&&haFiera(S),nuova=f.w?f.vi!=f.w:!f.ap,po=f.w&&!nuova?postoF(f.w,f.r,f.p,parteF(f.w)):0,k=[vedi,f.pre?1:0,nuova,po]+'';if(b.dataset.k==k)return;b.dataset.k=k;b.hidden=!vedi;
 classe(b,f.pre?'pronta':nuova?'nuovo':'');testo(b.lastElementChild,f.pre?'!':po?po+'°':'');b.ariaLabel='Fiera del paese, la gara della settimana'+(f.pre?': c\'è un premio da ritirare':po?`: sei al ${po}° posto`:'')}
$('bfiera').append(icona(TENDA),el('span'));$('bfiera').onclick=()=>{suono(440,554);fiera()};
const FACCIA=(()=>{const m=man(1),o=new Px(18,14);for(let y=0;y<14;y++)for(let x=0;x<18;x++)o.set(x,y,m.get(x+5,y+1));return o})();
const ICONE_G={orto:()=>crop(2,2),pesca:()=>pesce(1),tutto:()=>house(12),uova:()=>UOVO(0),mani:()=>iconaPot('zappa')};
function fiera(){const f=S.fie;if(f.w)f.vi=f.w;f.ap=1;salva();const fi=f.pre,g=fi||(f.w?f:null);apri('Fiera del paese',x=>{$('foglio').className='fiera';
 const hero=el('div','fhero'),c=el('canvas'),fas=el('div','ffascia'),n=el('b'),d=el('small'),ch=el('span','ftempo');c.width=140;c.height=64;const G=c.getContext('2d');G.drawImage(img('fiera',pratoF),0,0);c.setAttribute('aria-hidden','true');hero.append(c);fas.append(n,d);hero.append(fas);x.append(hero);
 let q=sabato(oraF());if(!g&&oraF()>=q.da)q=sabato(q.a+864e5); // la gara di questa settimana è già finita
 if(fi){testo(n,fi.posto==1?'Hai vinto la fiera!':`${fi.posto}° posto alla fiera!`);testo(d,GARE[fi.t].n);if(fi.posto<4){const k=icona(COPPA(fi.posto-1));k.className='fcoppa';hero.append(k)}}
 else if(g){testo(n,GARE[g.t].n);testo(d,GARE[g.t].d);hero.append(ch);righeF.push(()=>testo(ch,'Finisce tra '+mancaF(sabato(oraF()).a-oraF())))}
 else{const t=garaDi(S,q.w);testo(n,'Sabato: '+GARE[t].n);testo(d,GARE[t].d);hero.append(ch);righeF.push(()=>testo(ch,'Apre tra '+mancaF(q.da-oraF())))}
 // classifica: ogni riga ha il suo posto e il premio di quel posto
 const premio=(e,i)=>{e.textContent='';if(i<3)e.append(icona(COPPA(i)));e.append(el('b','',PREMI_F[i]+''),icona(GEMMA))};
 x.append(el('h3','pagina',fi?'Classifica finale':g?'Classifica':'In palio'));const box=el('div','fclass');x.append(box);
 if(g){const riga=(px,nome,io)=>{const r=el('div','friga'+(io?' io':'')),p=el('span','fposto'),m=el('div'),b=el('div','avanza'),i=el('i'),v=el('strong'),pr=el('span','fpremio');b.append(i);m.append(el('b','',nome),b);r.append(p,icona(px),m,v,pr);box.append(r);return{r,p,i,v,pr,io}};
  const A=avversari(g.w,g.r,1),R=[...A.map(a=>riga(volto(a.v),ABITANTI[a.v].n.replace(' della locanda',''))),riga(FACCIA,S.name,true)];
  righeF.push(()=>{const P=avversari(g.w,g.r,fi?1:parteF(g.w)).map(a=>a.p).concat(g.p),M=Math.max(1,...P),O=P.map((p,i)=>[p,i]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]);O.forEach(([p,i],o)=>{const e=R[i];testo(e.v,num(Math.floor(p)));const w=Math.round(p/M*100)+'%';if(e.i.style.width!=w)e.i.style.width=w;if(e.o!=o){e.o=o;e.r.style.order=o;e.p.textContent=o+1+'°';premio(e.pr,o)}})})}
 else ['Primo posto','Secondo posto','Terzo posto','Dal quarto posto'].forEach((t,i)=>{const r=el('div','friga vuota'),pr=el('span','fpremio');premio(pr,i);r.append(el('span','fposto',i+1+'°'),el('b','',t),pr);box.append(r)});
 if(fi){const k=bot(x,'Ritira il premio',()=>{ritiraF();suono(523,659,784,1047,1319);aggiorna();fiera()},'compra largo');k.append(el('b','',' +'+PREMI_F[fi.posto-1]),icona(GEMMA))}
 else if(g){x.append(el('h3','pagina','Punti per ogni raccolto'));if(g.t=='mani')x.append(el('p','fnota',`1 punto per ogni raccolto${haIncroci(S)?`, ${MANI_MUT} se è una mutazione`:''}. Conta solo se lo fai tu.`));else{const casella=(w,z,c)=>{const e=el('div');e.append(icona(figuraP(z,c)),el('b','',num(puntiM(z,c))));e.title=nomeP(z,c);w.append(e)},w=el('div','fpunti');for(const z of GARE[g.t].z)for(let c=0;c<ZONE[z].unl(S);c++)casella(w,z,c);x.append(w);
   if(haIncroci(S)){const m=el('div','fpunti fmut');for(const z of GARE[g.t].z)for(const k of mieM(S,z))if(apertaM(S,z,k))casella(m,z,6+k);x.append(el('h3','pagina','Mutazioni: i punti più alti'),m.children.length?m:el('p','fnota','Sblocca una mutazione e coltivala: vale più di qualsiasi altro prodotto.'))}}
  x.append(el('p','fnota','Contano i raccolti fatti a gioco aperto. Gli altri continuano a fare punti fino a domenica sera.'))}
 const tot=f.n.reduce((a,b)=>a+b,0),h=el('h3','pagina','Le tue coppe');h.append(el('small','',tot?`${tot} ${tot==1?'vinta':'vinte'}`:'una per ogni gara'));x.append(h);const M=el('div','fmensola');for(const t in GARE){const e=el('div'),o=f.coppe[t],k=icona(COPPA(o?o-1:1));if(!o)k.className='ombra';e.append(k,icona(ICONE_G[t]()),el('small','',GARE[t].c));e.title=GARE[t].n+(o?`: miglior posto ${o}°`:': ancora da vincere');M.append(e)}x.append(M);
 if(prova&&spostaF&&f.w)bot(x,'Prova: vai alla fine della fiera',()=>{spostaF+=sabato(oraF()).a-oraF()+1e3;passoFiera();fiera()});
 // la gara comincia o finisce mentre la finestra è aperta
 const era=[f.w,!!f.pre]+'';righeF.push(()=>{if([f.w,!!f.pre]+''!=era&&!attesaF)attesaF=setTimeout(()=>{attesaF=0;if($('foglio').open&&$('foglio').classList.contains('fiera'))fiera()},0)})})}
function provaFiera(){salva(true);prova=JSON.stringify({...S,t:Date.now()});const d=JSON.parse(prova);d.spi=spiProva('');d.house=Math.max(d.house,CASA_FIERA);d.fie=nuovaFiera();d.t=0;const q=sabato(Date.now()),n=Date.now()>=q.da?sabato(q.a+864e5):q;spostaF=n.da+36e6-Date.now();carica(d);riprendi();aggiorna()}
$('bdono').append(icona(DONO),el('span'));$('bdono').onclick=()=>{suono(440,554);premioG()};
const giornoN=()=>{const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};
const donoPronto=()=>!prova&&!S.guida&&haDono(S)&&giornoN()>S.don.g;
let donoT=8; // secondi, dopo il ritorno, in cui la finestra può aprirsi da sola: poi non interrompe più
function passoDono(d){const o=giornoN();if(S.don.g>o)S.don.g=o; // orologio del telefono rimesso indietro: il prossimo regalo è domani
 const p=donoPronto(),b=$('bdono'),a='Premio giornaliero'+(p?': c\'è un regalo da ritirare':'');b.hidden=!!prova||S.guida||!haDono(S);classe(b,p?'pronta':'');testo(b.lastElementChild,p?'!':'');if(b.ariaLabel!=a)b.ariaLabel=a;if(!libero()||S.guida||prova)return;const prima=!S.don.n&&!S.don.v;donoT-=d;
 if(p&&!ev&&(prima?calmaN():donoT>0&&donoT<7.3)){donoT=0;S.don.v=1;if(S.runs||!prima)premioG();else{respiro(60);messaggio('C\'è un regalo per te! Tocca qui.',premioG);msgT=Date.now()+12e3}}}
const fraDono=()=>{const d=new Date(),m=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1);return Math.max(1,(m-d)/1000)};
const FIG_DONI=['mucchio','tempo','mucchio','tempo','sacco','tempo','scrigno'];
function premioG(){apri('Premio giornaliero',x=>{$('foglio').className='dono';const preso=!donoPronto(),n=S.don.n,fatti=preso?n&&(n-1)%7+1:n%7,oggiI=preso?-1:fatti,carte=[],grande=preso?n%7:oggiI;
 const testoP=i=>[moneteDono(S,i)&&'+'+num(moneteDono(S,i)),DONI[i].x2&&`x2 per ${DONI[i].x2/60} min`].filter(Boolean);
 const eroe=el('div','dhero'+(preso?' domani':'')),et=el('b','dquando',preso?'Domani':'Oggi'),ed=el('div','dcosa');for(const s of testoP(grande))ed.append(el('b','',s));eroe.append(icona(figuraDono(FIG_DONI[grande])),et,ed);
 x.append(eroe,pagina2(preso?'Per oggi hai già il tuo regalo!':n?'Che bello rivederti!':'Un regalo ogni giorno',`${fatti}/7`));const gr=el('div','dgriglia');x.append(gr);
 DONI.forEach((q,i)=>{const c=el('div','dcarta'+(i<fatti?' preso':i==oggiI?' oggi':'')+(i==6?' grande':'')),t=el('div','dtesto');c.append(el('small','',i==oggiI?'Oggi':'Giorno '+(i+1)),icona(figuraDono(FIG_DONI[i])),t);
  if(i<fatti)t.append(el('b','','Preso'));else{const v=moneteDono(S,i);if(v)t.append(el('b','','+'+num(v)));if(q.x2)t.append(el('b','',`x2, ${q.x2/60} min`))}gr.append(c);carte.push(c)});
 const nota=el('p','nota'),pie=el('div','ppiede');x.append(pie);pie.append(nota);const k=bot(pie,preso?'Torna alla fattoria':'Ritira il regalo',()=>{if(preso||k.dataset.ok){$('foglio').close();return}if(!donoPronto())return;
  const q=DONI[oggiI],v=moneteDono(S,oggiI),c=eroe,mia=carte[oggiI];S.don={g:giornoN(),n:n+1,v:1};S.coins+=v;S.life+=v;S.doppio+=q.x2||0;k.dataset.ok=1;salva(true);aggiorna();if(v)monete();oggiI==6?suono(523,659,784,1047,1319,1568):suono(523,659,784,1047);
  c.className+=' aperta';testo(et,'È tuo!');mia.classList.replace('oggi','preso');mia.firstChild.textContent='Giorno '+(oggiI+1);mia.lastChild.replaceChildren(el('b','','Preso'));testo(x.querySelector('.pagina small'),`${oggiI+1}/7`);for(let j=0;j<(oggiI==6?18:10);j++){const m=icona(v?COIN:STELLA),a=j/(oggiI==6?18:10)*2*Math.PI;m.className='dvola';m.style.setProperty('--x',Math.cos(a)*(70+j%3*22)+'px');m.style.setProperty('--y',Math.sin(a)*(38+j%3*12)-22+'px');c.append(m)}
  testo(nota,v&&q.x2?`Hai ricevuto ${num(v)} monete e ${q.x2/60} minuti di guadagno doppio!`:v?`Hai ricevuto ${num(v)} monete!`:`Per ${q.x2/60} minuti ogni vendita vale il doppio!`);nota.className='nota festa';k.textContent='Evviva!'},'compra largo');
 righeF.push(()=>{if(!k.dataset.ok)testo(nota,preso?`Il prossimo arriva tra ${dur(fraDono())}.`:'I premi crescono insieme alla fattoria. Se salti un giorno non perdi niente.')})})}

// ---------- inizio, ritorno e ciclo di gioco
$('inizio').addEventListener('cancel',e=>e.preventDefault());
// schermata iniziale: la stalla all'alba e, sopra, le stelle. Il cielo e il prato si disegnano una volta sola, poi si muovono solo stelle e contadino
let fondoI=null;const CIELO_I=['#141a45','#1f2560','#35307c','#5a3f92','#8d5299','#c96a8e','#f0906f','#ffbf72','#ffe09a'];
function preparaI(){const s=$('iscena'),w=132,h=Math.max(70,Math.round(w*s.clientHeight/Math.max(1,s.clientWidth))),p=new Px(w,h),t=h-30;
 for(let y=0;y<t;y++)for(let x=0;x<w;x++){const v=(y/t)**1.25*(CIELO_I.length-1),k=Math.floor(v);p.set(x,y,CIELO_I[Math.min(CIELO_I.length-1,k+(v-k>[.2,.7,.95,.45][x%2+y%2*2]?1:0))])}
 p.disc(106,t-17,11,'#ffe9a8');p.disc(106,t-17,8,'#fff8dc');
 const colle=(b,a,f,q,c)=>{for(let x=0;x<w;x++){const y=Math.round(t-b-a*Math.sin(x/f+q));p.rect(x,y,1,h-y,c)}};colle(7,5,21,1,'#6d5a92');colle(2,4,15,3.4,'#4c7a5e');
 for(let y=t;y<h;y++)for(let x=0;x<w;x++)p.set(x,y,y<t+2?'#8fd05a':rnd(x,y)>.93?'#7cc455':rnd(x+9,y)>.95?'#4f9a3d':'#62b046');
 p.put(house(0),4,t+10-76);p.rect(8,h-14,50,9,'#5b3520').rect(9,h-13,48,7,'#7a4a2c');for(let x=10;x<56;x+=5)p.rect(x,h-12,3,1,'#93603a');for(let i=0;i<3;i++)p.put(crop(0,2),12+i*15,h-23);
 const c=$('ritratto');c.width=w;c.height=h;const st=[];for(let i=0;i<46;i++){const x=rnd(i,3)*w|0,y=rnd(i,7)**1.3*t*.62|0;if(x>2&&x<92&&y>t-69)continue;st.push([x,y,rnd(i,5)*6.28,i%6==0])}fondoI={img:p.img(),w,h,t,st}}
function scenaI(T){if(!fondoI)preparaI();const {img,w,h,t,st}=fondoI,g=$('ritratto').getContext('2d'),q=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};g.drawImage(img,0,0);
 for(const [x,y,f,grande] of st){const v=calmo?1:Math.sin(T/900+f);if(v<-.55)continue;q(x,y,1,1,v>.2?'#ffffff':'#a9b4ea');if(grande&&v>-.1){q(x-1,y,3,1,'#fff3b8');q(x,y-1,1,3,'#fff3b8')}}
 const s=T%7000/900;if(!calmo&&s<1)for(let i=0;i<9;i++)q(w-4-s*46+i|0,t*.36+s*20-i*.45|0,1,1,i<3?'#fff':'#c9d0ff');
 g.drawImage(man(0,!calmo&&T%1400>700?1:0).img(),92,t-12);const a=animale('racc','fermo').img();g.drawImage(a,72,h-a.height-3-(!calmo&&T%3200<160?2:0))}
let primaI=0;function giroI(T){if(!$('inizio').open)return;if(T-primaI>90){primaI=T;scenaI(T)}if(!calmo)requestAnimationFrame(giroI)}
function apriInizio(){$('inizio').showModal();$('inome').blur();fondoI=null;primaI=0;requestAnimationFrame(giroI)}
addEventListener('resize',()=>{if($('inizio').open){fondoI=null;if(calmo)scenaI(0)}});
$('finizio').onsubmit=e=>{e.preventDefault();const n=$('inome').value.trim();if(!n)return;S.name=n;S.guida=true;$('inizio').close();suono(523,659,784);salva(true);zolle();aggiorna()};
let ultimo=Date.now();
function assenza(sec){
 if(!(sec>=20))return;const n=Date.now(),max=oreS(S)*3600,q=Math.min(sec,max),co=colViaZ(S,'o'),cp=colViaZ(S,'s'),cu=colViaZ(S,'p'),cf=colViaZ(S,'f'),vo=valVia(S,'o'),vp=valVia(S,'s'),vu=valVia(S,'p'),vf=valVia(S,'f');if(haPollaio(S))S.po.cibo=Math.max(0,S.po.cibo-sec);
 if(!S.up.racc||!S.up.semi){ // da solo, un aiutante fa un giro dell'orto e poi si ferma
  let f=Math.floor(q/passoAiuto(S,S.up.racc||S.up.semi||1)*quotaS(S));if(S.up.racc)S.plots.forEach((p,i)=>{if(f>0&&p&&!p.g&&!p.r&&n>=p.e){f--;if(p.c>5){S.st.cesto+=Math.round(valoreI(S,p.c-6)*bonusM('o',p.c));S.inc.n[p.c-6]++;S.inc.cnt[p.c-6]++}else{S.bag[p.c]++;S.cnt[p.c]++}S.plots[i]=null}});
  if(S.up.semi)S.plots.forEach((p,i)=>{if(f>0&&!p){f--;semina(i)}})}
 // non conta per i traguardi: quelli si raggiungono giocando
 const k=Math.floor(ritmoVia(S,'o')*q),kp=Math.floor(ritmoVia(S,'s')*q),ku=Math.floor(ritmoVia(S,'p')*q),kf=Math.floor(ritmoVia(S,'f')*q),v=k*vo+kp*vp+ku*vu+kf*vf;if(!v)return;S.coins+=v;S.life+=v;
 if(sec<120){messaggio(`Mentre non c'eri: +${num(v)} monete.`);return}
 $('rtempo').textContent=`Gioco chiuso per ${dur(sec)}.`+(sec>max?` Gli aiutanti hanno lavorato per ${oraT(oreS(S))}, il loro massimo.`:'');
 // una riga per zona: chi ha lavorato, cosa ha venduto e quanto ha reso
 const riga=(chi,nome,q,cosa,m)=>{const r=el('div','rriga'),a=el('div','rchi'),d=el('div');a.append(...chi.map(o=>icona(o)));d.append(el('b','',nome),el('small','',`${num(q)} ${cosa}`));r.append(a,d,el('strong','','+'+num(m)));return r},righe=[];
 if(k)righe.push(riga(['racc','semi'].map(a=>animale(a,'fermo')),nomeO(co),k,k==1?'raccolto venduto':'raccolti venduti',k*vo));
 if(kp)righe.push(riga([animaleSt('lontra','lavoro'),animaleSt('rana','fermo')],prodM('s',cp).n,kp,kp==1?'pesce venduto':'pesci venduti',kp*vp));
 if(ku)righe.push(riga(['cane','maiale'].map(a=>animalePo(a,'fermo')),prodM('p',cu).uovo,ku,ku==1?'venduto':'vendute',ku*vu));
 if(kf)righe.push(riga(['scoia','orso'].map(a=>animaleFr(a,'fermo')),prodM('f',cf).tante,kf,prodM('f',cf).tante.endsWith('e')?(kf==1?'venduta':'vendute'):kf==1?'venduto':'venduti',kf*vf));
 const mira=S.house<12&&S.coins<costoCasa(S)?el('p','rmira',`Prossimo traguardo: ${RIPARAZIONI[S.house][0].toLowerCase()}. `):S.house<12?el('p','rmira','Puoi permetterti: '):null;if(mira)mira.append(el('b','',S.coins<costoCasa(S)?`Mancano ${num(costoCasa(S)-S.coins)} monete`:RIPARAZIONI[S.house][0].toLowerCase()+'!'));
 $('rani').replaceChildren(icona(house(S.house)));
 $('rsoldi').textContent='+'+num(v);$('rcosa').replaceChildren(...righe,...(mira?[mira]:[]),el('p','sugg',`Gli aiutanti hanno reso il ${quotaT(quotaS(S))} del ritmo normale. ${kp||ku?(kp&&ku?'Pesci grandi e uova d\'oro capitano':kp?'I pesci grandi capitano':'Le uova d\'oro capitano')+' solo mentre giochi.':''}${kf?' Il miele si fa solo mentre giochi.':''}`+(sec>max&&S.up.tempo<MIGLIORIE.tempo.max?' Con Tempo offline, in Migliora, lavorano più a lungo.':'')));
 if(!$('ritorno').open)$('ritorno').showModal()}
function riprendi(){donoT=8;pausaN=0;ban=covata=carico=null;if(S.name){if($('inizio').open)$('inizio').close();if(S.t)assenza((Date.now()-S.t)/1000)}else if(!$('inizio').open)apriInizio();ultimo=Date.now();Object.assign(om,CASA,{coda:[],fa:null});for(const k in bestie)bestie[k]={r:0,...bordo(k,0)};azzeraSt();azzeraPo();azzeraFr();conta.racc=0;conta.semi=S.up.semi?-ogni(S.up.semi)/2:0; // sfalsati: prima si raccoglie, poi si semina
 zolle();aggiorna();salva()}
function passo(){if(!pronto||!S.name||document.hidden)return;const n=Date.now(),d=Math.max(0,n-ultimo)/1000;ultimo=n;if(d>20){assenza(d);salva();donoT=8}S.gioco+=Math.min(d,1);if(S.pres.g!=oggi())S.pres={g:oggi(),n:S.pres.n+1};S.doppio=Math.max(0,S.doppio-Math.min(d,1));sorpresa(Math.min(d,1));
 turno('racc',n,d);turno('semi',n,d);if(haStagno(S)){turnoSt('lontra',n,d);turnoSt('rana',n,d);if(!S.st.visto&&!document.querySelector('dialog[open]'))scopri()}
 if(haPollaio(S)){passoPo(n,d);if(!S.po.visto&&!document.querySelector('dialog[open]'))scopriPo()}
 if(haFrutteto(S)){passoFr(n,d);if(!S.fr.visto&&!document.querySelector('dialog[open]'))scopriFr()}
 if(haOss(S)&&!S.oss.visto&&libero())scopriOs();
 passoTarta(Math.min(d,1));passoG(Math.min(d,1));passoCodice(Math.min(d,1));passoM();passoR();passoA();passoDono(Math.min(d,1));passoMet();passoDec();passoFes();passoFiera();passoC(Math.min(d,1));passoMerc(Math.min(d,1));passoVis(Math.min(d,1));passoVersione();passoInst();passoRari();passoSpiega();passoMest(d);passoS();passoI();passoTenda();if(!S.stri&&!S.guida&&S.plots.length>5&&zona=='orto'&&Date.now()>msgT&&libero()){S.stri=1;messaggio('Trascina il dito di lato sulle zolle, senza alzarlo: raccogli e semini tutta la fila!');msgT=Date.now()+8e3}if(haCarretto(S)&&quanti())vendi(true);aggiorna()}
// ---------- più dita insieme: il browser crea il clic solo quando lo schermo lo tocca un dito alla volta. Con due o più lo creiamo noi, uno per dito
const dita=new Map();
function ditoSu(e){for(const t of e.changedTouches){const d=dita.get(t.identifier);if(!d||d.t!=e.currentTarget)continue;dita.delete(t.identifier);if(!d.piu)continue;
 if(e.cancelable)e.preventDefault(); // così non arriva anche il clic del browser
 if(d.via||Date.now()-d.da>(S.guida?2500:700)||!d.t.isConnected)continue; // ha trascinato, oppure era solo appoggiato
 const su=document.elementFromPoint(t.clientX,t.clientY),b=d.t.closest('button,a,label,input,textarea')||d.t;if(!su||!b.contains(su)||b.disabled)continue;
 if(b.matches('input,textarea'))b.focus();d.t.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window,detail:1,clientX:t.clientX,clientY:t.clientY}))}}
function ditoVia(e){for(const t of e.changedTouches)dita.delete(t.identifier)}
document.addEventListener('touchstart',e=>{const vive=new Set([...e.touches].map(t=>t.identifier));for(const k of dita.keys())if(!vive.has(k))dita.delete(k);
 for(const t of e.changedTouches){dita.set(t.identifier,{t:t.target,x:t.clientX,y:t.clientY,da:Date.now(),qu:e.timeStamp});
  // si ascolta sull'elemento toccato: se nel frattempo sparisce dalla pagina, il dito che si alza si sente lo stesso
  t.target.addEventListener('touchend',ditoSu,{passive:false});t.target.addEventListener('touchcancel',ditoVia)}
 if(e.touches.length>1){dueT=Date.now();for(const d of dita.values())d.piu=true}},{capture:true,passive:true});
document.addEventListener('touchmove',e=>{for(const t of e.changedTouches){const d=dita.get(t.identifier);if(d&&Math.hypot(t.clientX-d.x,t.clientY-d.y)>14)d.via=true}},{capture:true,passive:true});
// ---------- strisciare il dito: ogni zolla, canna o nido su cui passa si raccoglie o si semina, una cosa per passaggio.
// Di lato si striscia subito; in su e in giù si scorre il campo, a meno di tenere prima il dito fermo un attimo o che non ci sia niente da scorrere
const FERMO_S=280,strisce=new Set();let giroS=0;
function passaSu(b){if(!b||!b.isConnected)return;const i=+b.id.slice(1),k=b.id[0],T=Date.now();
 if(k=='z'){const p=S.plots[i];if(i>=S.plots.length||p&&T<p.e)return;tocca(i);const [x,y]=centro(i);dito={x,y,t:T,z:zona}}
 else if(k=='c'){const p=S.st.canne[i];if(ban?T<ban.b[i]:p&&T<p.e)return;toccaSt(i);dito={x:POSTI[i][0],y:POSTI[i][1],t:T,z:zona}}
 else if(k=='a'){if(b.id=='arnia'){if(S.fr.miele>=capArnia(S))prendiMiele(true);return}const p=S.fr.alberi[i];if(!p||T<p.e&&carico?.i!=i)return;toccaAlbero(i);dito={x:ALBERI[i][0],y:ALBERI[i][1],t:T,z:zona}}
 else{const p=S.po.nidi[i];if(!p||!(covata?.f=='corsa'?covata.ov[i]?.length:quanteUova(p)||covata?.i==i))return;toccaNido(i);dito={x:NIDI[i][0],y:NIDI[i][1],t:T,z:zona}}
 S.stri=2}
const sottoS=(x,y)=>document.elementFromPoint(x,y)?.closest('#zolle button,#canne button,#nidi button,#alberi button');
function avanzaS(d,x,y){const n=Math.max(1,Math.ceil(Math.hypot(x-d.px,y-d.py)/12));for(let i=1;i<=n;i++){const b=sottoS(d.px+(x-d.px)*i/n,d.py+(y-d.py)*i/n);if(b!=d.su){d.su=b;gestoS=d;passaSu(b);gestoS=null}}if(carico&&d.su?.id=='a'+carico.i&&(d.sc=(d.sc||0)+Math.hypot(x-d.px,y-d.py))>26){d.sc=0;scuotiCar()}d.px=x;d.py=y}
// mentre si striscia la visuale resta dov'era quando si è appoggiato il dito
function fermaS(y){const c=$('campo');giroS=requestAnimationFrame(()=>{for(const d of strisce)if(dita.get(d.id)!=d||document.querySelector('dialog[open]'))strisce.delete(d);
 if(strisce.size){if(c.scrollTop!=y)c.scrollTop=y;fermaS(y)}else giroS=0})}
$('scena').addEventListener('touchmove',e=>{for(const t of e.changedTouches){const d=dita.get(t.identifier);if(!d||d.no)continue;
 if(!d.st){const dx=Math.abs(t.clientX-d.x),dy=Math.abs(t.clientY-d.y),c=$('campo');if(!d.mo&&Math.max(dx,dy)>2)d.mo=e.timeStamp;if(Math.max(dx,dy)<8)continue;
  if(!e.cancelable&&!$('scena').hasAttribute('data-tra')||d.t.closest('#vie,#evento,#bcolosso,#bmerc,#bvis,#besci,#menu,#bmet,#bcasa2')||!$('scena').hasAttribute('data-tra')&&dx<dy&&d.mo-d.qu<FERMO_S&&c.scrollHeight>c.clientHeight+2){d.no=true;continue}
  d.st=d.via=true;d.id=t.identifier;d.px=d.x;d.py=d.y;d.su=sottoS(d.x,d.y);gestoS=d;passaSu(d.su);gestoS=null;strisce.add(d);if(!giroS)fermaS($('campo').scrollTop)}
 avanzaS(d,t.clientX,t.clientY)}
 if([...e.touches].some(t=>dita.get(t.identifier)?.st)&&e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener('contextmenu',e=>{if(!e.target.closest('input,textarea'))e.preventDefault()}); // tenere premuto non apre menu
function giro(){if(!document.hidden)disegna();requestAnimationFrame(giro)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)salva(true)});addEventListener('pagehide',()=>salva(true));
for(const k of ['gemmac','gemmaf'])$(k).getContext('2d').drawImage(GEMMA.img(),0,0);
document.querySelectorAll('.coin').forEach(c=>c.getContext('2d').drawImage(COIN.img(),0,0));
$('faccia').getContext('2d').drawImage(man(1).img(),-5,-1);
function avvia(h){if(SITO)try{localStorage.setItem(CHI,IO)}catch{}try{const d=JSON.parse(localStorage.getItem(KEY));if(valido(d))carica(d)}catch{}
 if(valido(h?.S)&&h.S.t>=S.t)carica(h.S);const t0=S.t;pronto=true;riprendi();setInterval(passo,100);setInterval(()=>salva(),5000);giro();if(window.claude?.use)cloud(t0)}
window.claude?.hot?.snapshot(()=>({S:prova?JSON.parse(prova):{...S,t:document.hidden?ultimo:Date.now()}}));
window.claude?.hot?.ready?window.claude.hot.ready(avvia):avvia(window.claude?.hot?.data);
window.__gioco={cartolina,scatta,visita,amici:amiciV,passoVis,parteV,ricordoV,vaiVis,postoV,osservatorio,costruisciO,finaleO,mutazioni,usaM,sbloccaM,sfida,sceltaS,diario,passoS,riparti,nasceCov,schiudi,prendiCov,fineCov,get covata(){return covata},nasceCar,scuotiCar,fineCar,get carico(){return carico},moltV,potere,cantaGallo,fiorisce,lancia,get pastura(){return pastura},nasceB,prendiB,fineB,get ban(){return ban},nasceG,postiG,mestiere,prendiFrutta,prendiMiele,bestieFr,fruttaiolo,mv,passoMet,meteo,set fermoMet(v){fermoMet=v},trovaR,raccogli,tira,raccogliUova,cartello,premioG,passoDono,donoPronto,set donoT(v){donoT=v},bestieG,passoTarta,get dito(){return dito},tappa,get spinta(){return spinta},set fermoS(v){fermoS=v},creaCodice,leggiCodice,set ospite(v){ospite=v;promemoria=.5},get ospite(){return ospite},mus,suonaBattuta,nuovaParte,preparaMusica,LIVELLO_MUSICA,bestiePo,fattore,get prova(){return prova},set tenda(v){tenda=v;fissa=!!v;passoTenda()},appare,get ev(){return ev},fx,acquaIn,pescatore,get astro(){return astro},get nubi(){return nubi},get farfalle(){return farfalle},bestieSt,VERSI,toccaScena,get volo(){return volo},get nov(){return nov},cambia,get zona(){return zona},get lav(){return lav},disegna,chiamaSera:dt=>chiamaSera(Date.now()-dt),om,bestie,chiama:(i,dt=0)=>{chiama(Date.now()-dt,i)},get volo(){return volo},get S(){return S},carica(d){carica(d);riprendi()}}; // per le prove
}
