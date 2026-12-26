// Regole e prezzi del gioco: qui si regola la velocità della partita.
const COLTURE=[ // t: secondi di crescita, sempre gli stessi. In ogni zona si sale con lo stesso passo: secondi, mezzo minuto, un minuto e mezzo, qualche minuto, un quarto d'ora
 // resa per zolla al secondo: 0,25 - 0,88 - 1,5 - 2,6 - 4,7 - 9,4 (dal pomodoro in poi ogni coltura rende circa il doppio della precedente)
 {n:'Carota',t:4,v:1,sblocco:0},
 {n:'Pomodoro',art:'i pomodori',t:8,v:7,sblocco:30},
 {n:'Cavolo',art:'i cavoli',t:30,v:45,sblocco:250},
 {n:'Fragola',art:'le fragole',t:90,v:235,sblocco:5000},
 {n:'Mais',art:'il mais',t:240,v:1130,sblocco:3e5},
 {n:'Zucca',art:'le zucche',t:720,v:6800,sblocco:25e6}];
const RIPARAZIONI=[
 ['Rattoppa il tetto','Due assi chiudono i buchi: non piove più dentro.',35,'Tetto rattoppato'],
 ['Chiudi i buchi nei muri','Fuori il vento, dentro il caldo.',180,'Muri senza buchi'],
 ['Metti i vetri','Via le assi, entra la luce.',1000,'Vetri nuovi'],
 ['Aggiusta la porta','Finalmente si chiude.',8e3,'Porta aggiustata'],
 ['Raddrizza la casa','Niente più muri storti.',4e4,'Casa raddrizzata'],
 ['Costruisci il camino','Un fuoco per l\'inverno.',2e5,'Camino costruito'],
 ['Cambia il legno','Assi nuove per muri e tetto.',11e5,'Legno nuovo'],
 ['Metti le tegole rosse','Un tetto nuovo che si vede da lontano.',6e6,'Tetto rosso'],
 ['Intonaca i muri','La casa cambia faccia.',35e6,'Muri intonacati'],
 ['Dipingi porta e infissi','Porta verde, infissi bianchi.',2e8,'Porta e infissi dipinti'],
 ['Metti i fiori alle finestre','Un tocco di colore.',9e8,'Fiori alle finestre'],
 ['Costruisci una stanza in più','È l\'ultimo lavoro: poi la casa è completa.',4e9,'Una stanza in più']];
// a ogni nuovo podere la casa costa di più: semi d'oro, stelle e diamanti si accumulano e così ogni partita resta sulle 3 ore.
// Dal quarto podere rincarano di più le prime riparazioni: le ultime non restano una lunga attesa.
// eco: versione dei prezzi. Un podere cominciato prima (eco 0) tiene i suoi fino al prestigio
const RINCARO={2:[1.4,1.1],3:[2.4,.92],4:[2.4,.9,1.25],5:[2.4,.93,1.3],6:[2.4,.93,1.1],7:[2.4,.93,1.1,0],8:[2.4,.93,1.1,1],9:[2.4,.93,1.1,1,[0.7,0.5,0.6,0.4,0.4,0.35,0.35,0.4,0.5,0.8,1]],10:[2.4,.93,1.1,1,[0.7,0.5,0.6,0.4,0.4,0.35,0.35,0.4,0.5,0.8,1]]}; // 4: con meteo e stagioni; 5: con le decorazioni; 6: senza la cucina; 7: con l'albero dei semi d'oro, che fa guadagnare di più; 8: con il frutteto
const CON_ALBERO=[[1,1.1,1.2,1.5,2.2,3,4.5,6,8,9,10],[1,1.1,1.2,1.5,2.2,6,12,18,26,32,36]];
// i bonus dei poderi si sommano: dal terzo in poi la casa costa un po' di più, sempre molto meno di quanto rendono (eco 10, dal prossimo podere)
const CASA_P=.3,casaP=s=>1+CASA_P*Math.max(0,Object.values(s.pod?.n||{}).reduce((a,b)=>a+b,0)-2);
RINCARO[11]=RINCARO[10];
const CASA_M=[1,1,1,1,1,1.15,1.4,1.8,2.2,2.6,3],casaM=(runs,h)=>CASA_M[Math.min(runs,10)]**Math.min(1,h/8); // eco 11: con le mutazioni tranquille si guadagna di più a gioco chiuso, e i poderi avanzati non devono accorciarsi
const rincaro=(runs,h,eco=9)=>{const x=Math.max(0,runs-2),[k,p,m=1,a,t]=RINCARO[eco];return(t?t[Math.min(runs,10)]**(Math.max(0,h-3)/8):1)*(a!=null?CON_ALBERO[a][Math.min(runs,10)]:1)*(runs?m:1)*(1+runs)**3*(1+k*x)**p*(1+x)**(1.3*(11-h)/11)},tondo=v=>{const k=10**Math.max(0,Math.floor(Math.log10(v))-2);return Math.round(v/k)*k}; // tre cifre
const SCONTO_1={6:.75,7:.65}; // nel primo podere la settima e l'ottava riparazione costano meno: lì gli acquisti si allontanavano troppo
const costoCasa=s=>(s.eco?tondo(RIPARAZIONI[s.house][2]*(s.runs?1:SCONTO_1[s.house]||1)*rincaro(s.runs,s.house,s.eco)*(s.eco>9?casaP(s):1)*(s.eco>10?casaM(s.runs,s.house):1)):RIPARAZIONI[s.house][2]*(1+s.runs)**3*(1+.45*Math.max(0,s.runs-3)));
// le zone si aiutano: ogni ampliamento di stagno, pollaio e frutteto fa valere di più tutto quello che si vende, in ogni zona. Così allargarne una conviene sempre e nessuna resta indietro
// eq: un podere cominciato prima di questo equilibrio (eq 0) tiene i suoi valori fino al prestigio, così niente perde valore a metà partita
const FAMA={canna:0.2,nido:0.25,albero:0.3},FAMA_V={canna:.3,nido:.8,nidoPesci:.25,albero:.3};
const fama=(s,z)=>{const c=s.st.canne.length-1,n=s.po.nidi.length-1,a=s.fr.alberi.length-1,V=FAMA_V;return s.eq?(1+FAMA.canna*c)*(1+FAMA.nido*n)*(1+FAMA.albero*a):(z=='o'?(1+V.canna*c)*(1+V.nido*n):z=='s'?1+V.nidoPesci*n:1)*(z=='f'?1:1+V.albero*a)};
// quanto vale ogni pezzo delle zone nuove, su misura: a parità di impegno e senza specializzarsi ogni zona rende un po' più della precedente
const RESA={s:0.23,p:0.077,f:0.028},resaZ=(s,z)=>s.eq?RESA[z]:1;
const oraAiuto=l=>(l?`1 ogni ${tempoAiuto(l)}`:'non attivo')+(l<10?` (poi ${tempoAiuto(l+1)})`:'');
// guadagno a gioco chiuso: ore massime per livello (0 = non attivo) e quota del ritmo degli aiutanti, sempre ben sotto a chi gioca
const ORE=[.5,.75,1,1.25,1.5,2]; // la prima mezz'ora è per tutti, appena ci sono gli aiutanti

const oraT=h=>{const m=Math.round(h*60);return m?[m>=60?(m/60|0)+' h':'',m%60?m%60+' min':''].filter(Boolean).join(' ').replace(/ /g,'\u00a0'):'non attivo'};
const oreOff=l=>ORE[l],quotaOff=l=>(250+55*l)/1000,quotaT=q=>(Math.round(q*1e3)/10+'').replace('.',',')+'%'; // da 25% a 80% in 10 livelli
// potenziamenti permanenti, pagati in diamanti: si sommano a quelli comprati con le monete e restano dopo il prestigio
const PERM={
 guad:{n:'Guadagno offline',max:10,passo:.02,costo:l=>5+2*l},  // da 80% a 100%
 tempo:{n:'Tempo offline',max:10,passo:.1,costo:l=>5+2*l},     // 6 minuti a livello: da 2 a 3 ore
 fortuna:{n:'Mano fortunata',max:10,passo:.1,costo:l=>10+3*l}, // rarità più probabili, in tutte le zone: al massimo il doppio
 cinque:{n:'Raccolto fortunato',max:10,passo:.01,costo:l=>8+3*l}, // probabilità che una pianta renda 5 volte tanto
 pesca5:{n:'Pesca fortunata',max:10,passo:.01,costo:l=>8+3*l}, // lo stesso per i pesci
 uova5:{n:'Uova fortunate',max:10,passo:.01,costo:l=>8+3*l}, // e per le uova
 frutta5:{n:'Frutta fortunata',max:10,passo:.01,costo:l=>8+3*l}, // e per la frutta
 svO:{n:'Acqua di sorgente',max:10,passo:.03,costo:l=>8+3*l},  // -3% di tempo a livello, uno per zona: ortaggi e incroci
 svS:{n:'Esca irresistibile',max:10,passo:.03,costo:l=>8+3*l}, // pesci
 svP:{n:'Cova veloce',max:10,passo:.03,costo:l=>8+3*l},        // galline
 svF:{n:'Linfa dolce',max:10,passo:.03,costo:l=>8+3*l},        // frutta
 prod:{max:20,passo:.05,costo:l=>2+(l>>1)}};                   // +5% a livello su un ortaggio o un pesce, fino a +100%
// animali speciali, uno per zona: si sbloccano con i diamanti (primo) e poi si potenziano. Restano dopo il prestigio
const costoAn=primo=>l=>l?8+4*l:primo;
const SPECIALI={riccio:{n:'Riccio annaffiatore',max:10,passo:.05,costo:costoAn(20)},   // piante più veloci
 tarta:{n:'Tartaruga cercatesori',max:10,passo:.05,costo:costoAn(30)},                 // tesori in proporzione al pescato
 gatto:{n:'Gattino portafortuna',max:10,passo:.02,costo:costoAn(50)},                  // più uova d'oro
 regina:{n:'Ape regina',max:10,passo:.03,costo:costoAn(60)}};                         // miele che vale di più
const CASA_PUB=5,haPub=s=>s.house>=CASA_PUB||s.runs>0; // da quando si possono guardare le pubblicità
const nuoviPerm=()=>({cinque:0,fortuna:0,pesca5:0,uova5:0,frutta5:0,svO:0,svS:0,svP:0,svF:0,riccio:0,tarta:0,gatto:0,regina:0,guad:0,tempo:0,col:[0,0,0,0,0,0],pes:[0,0,0,0,0,0],uov:[0,0,0,0,0,0],fru:[0,0,0,0,0,0]});
const quotaS=(s,l=s.up.guad)=>(quotaOff(l)+PERM.guad.passo*s.perm.guad)*pd(s,'off'),oreS=(s,l=s.up.tempo)=>oreOff(l)+PERM.tempo.passo*s.perm.tempo+(ram(s,'a')>1?RAMO.ore:0);
// sotto le 100 monete il bonus si calcola al centesimo, così ogni livello si sente anche sui prodotti che valgono poco
// st = stelle dell'album e degli obiettivi: +1% ciascuna
const conBonus=(v,l,st=0,m=1)=>{const x=v*(1+PERM.prod.passo*l)*(1+st/100)*m;return !l&&!st&&m==1?v:x<100?Math.round(x*100)/100:Math.ceil(x-1e-6)};
const MIGLIORIE={
 conc:{n:'Concime',d:"Le piante crescono prima",eti:"Crescita",va:l=>`+${6*l}%`,ora:l=>`Crescita +${6*l}%`,c:25,k:3.9,max:12},
 zappa:{n:'Zappa affilata',d:"Probabilità di raccogliere il doppio",eti:"Doppio",va:(l,s)=>`${Math.round(100*doppioO(s,l))}%`,ora:(l,s)=>`Raccolto doppio ${Math.round(100*doppioO(s,l))}%`,c:40,k:3.2,max:15},
 racc:{n:'Marmotta raccoglitrice',d:'Raccoglie le piante pronte',ora:oraAiuto,c:700,k:3.4,s:1,max:10},
 semi:{n:'Coniglietto seminatore',d:'Risemina le zolle vuote',ora:oraAiuto,c:1500,k:3.4,s:1,max:10},
 tempo:{off:1,n:'Tempo offline',d:"Durata del lavoro a gioco chiuso",eti:"",va:(l,s)=>oraT(oreS(s,l)),c:600,k:15,max:5,ora:(l,s)=>(oreS(s,l)?'fino a ':'')+oraT(oreS(s,l))+(l<5?` (poi ${oraT(oreS(s,l+1))})`:'')},
 guad:{off:1,n:'Guadagno offline',d:"Rispetto a quando giochi",eti:"",va:(l,s)=>quotaT(quotaS(s,l)),c:2500,k:5.7,max:10,ora:(l,s)=>quotaT(quotaS(s,l))+(l<10?` (poi ${quotaT(quotaS(s,l+1))})`:'')},
 rad:{nu:1,n:"Radici forti",d:"Dopo il raccolto, a volte la pianta rinasce da sola già matura",eti:"Rinasce",va:(l,s)=>pct(pRad(s,l)).replace('.',','),c:1e10,k:4,max:10},
 cas:{nu:1,n:"Cassetta scelta",d:"Ogni 20 raccolti, uno vale molto di più",eti:"Vale",va:(l,s)=>'x'+multCas(s,l),c:3e10,k:4,max:10},
 mano:{nu:1,n:"Mano esperta",d:"Il valore sale se raccogli a mano senza fermarti",eti:"Fino a",va:(l,s)=>`+${Math.round(100*piuMano(s,l))}%`,c:1e10,k:4,max:10}};
// ---------- miglioramenti per chi è avanti (nu): tre per zona, con un effetto che scatta ogni tanto. Costano molto e ricominciano a ogni podere, come gli altri
const pct=x=>Math.round(x*1000)/10+'%';
const pRad=(s,l=s.up.rad)=>.025*l,multCas=(s,l=s.up.cas)=>l?2+l:1,CASSA_N=20,piuMano=(s,l=s.up.mano)=>.05*l,SERIE_M=20,PAUSA_MANO=4;
const pAmo=(s,l=s.st.up.amo)=>.03*l,pPast=(s,l=s.st.up.past)=>.04*l,valG=(s,l=s.st.up.rich)=>5+.3*l;
const maxUova=(s,l=s.po.up.nidi)=>MAXUOVA+l,pGem=(s,l=s.po.up.gem)=>.03*l,ogniGallo=(s,l=s.po.up.gallo)=>Math.max(300-18*l,durataU(s,s.po.sel)*(3-.15*l)); // con le galline lente canta più di rado, sennò varrebbe troppo
const capArnia=(s,l=s.fr.up.arnia)=>PIENA*(1+.1*l),pRif=(s,l=s.fr.up.rif)=>.015*l,FIORE=5,ogniFiore=(s,l=s.fr.up.fiore)=>Math.max(300-18*l,(durataFr(s,s.fr.sel)+1.5)/s.fr.alberi.length*(25-1.6*l));
const fraMin=x=>x<60?Math.round(x)+'\u00a0s':(x>=600?Math.round(x/60)+'':(Math.round(x/6)/10+'').replace('.',','))+'\u00a0min',virg=x=>(Math.round(x*10)/10+'').replace('.',',');
const tempoAiuto=(l,s)=>{const x=s?passoAiuto(s,l):ogni(l),q=x<1?100:10;return(''+Math.round(x*q)/q).replace('.',',')+'\u00a0s'};
const GIORNATA=840; // secondi di gioco per un giorno intero (14 minuti): un'ora del gioco dura 35 secondi
const COSTO_VECCHIO_CARRETTO=4000; // rimborso a chi l'aveva comprato quando era un miglioramento
const haCarretto=s=>s.runs>0; // ricompensa del primo nuovo podere
const MAXZOLLE=24,TRAGUARDI=[10,60,300,1500,6000,25e3,1e5];
const nuovoStagno=()=>({visto:false,canne:[null],sel:0,unl:1,lv:[0,0,0,0,0,0],cnt:Array(12).fill(0),cesto:0,perla:0,up:{esca:0,lenza:0,muli:0,lontra:0,rana:0,amo:0,past:0,rich:0}});
const nuovoPollaio=()=>({visto:false,nidi:[null],sel:0,unl:1,lv:[0,0,0,0,0,0],cnt:Array(12).fill(0),cibo:90,cesto:0,up:{grano:0,mangia:0,oro:0,cane:0,maiale:0,nidi:0,gem:0,gallo:0},canto:0});
// ---------- rarità: 0 comune, 1 raro, 2 epico, 3 leggendario, 4 mistico. p: probabilità, m: quanto vale in più, min: minuti di guadagno in regalo la prima volta
const RARI=[{n:'Comune',p:0,m:1,min:0},{n:'Raro',p:1/30,m:2,min:1},{n:'Epico',p:1/150,m:5,min:3},{n:'Leggendario',p:1/800,m:15,min:10},{n:'Mistico',p:1/5000,m:50,min:30}];
const FORTUNA_R=[1,1,1.2,1.4,1.7,2]; // chi cresce piano si raccoglie meno spesso: più fortuna per compensare
const rarita=(c,x=Math.random(),l=0)=>{for(let i=4;i;i--){const p=RARI[i].p*FORTUNA_R[c%6]*(1+PERM.fortuna.passo*l);if(x<p)return i;x-=p}return 0};
const vuotoR=()=>[0,1,2,3,4,5].map(()=>[0,0,0,0]); // quanti trovati di ogni rarità, per ogni prodotto
const LETTERE=['o','s','p','f']; // orto, stagno, pollaio, frutteto
const LETTERA_M={o:'i',s:'t',p:'u',f:'v'},ZONA_M={i:'o',t:'s',u:'p',v:'f'}; // le mutazioni di ogni zona, nella collezione delle rarità
const LETTERE_R=[...LETTERE,'i','t','u','v'],TOT_R=s=>24*LETTERE.length*(haIncroci(s)||trovatiR(s,'i')>0?2:1); // le rarità contano anche le mutazioni, da quando si sbloccano
const trovatiR=(s,z)=>(z?[z]:LETTERE_R).reduce((t,k)=>t+s.alb.r[k].flat().filter(v=>v).length,0);
const nuovoAlbum=()=>({visto:false,nu:[],pre:{},o:[0,0,0,0,0,0],s:[0,0,0,0,0,0],p:[0,0,0,0,0,0],f:[0,0,0,0,0,0],alberi:0,miele:0,mon:0,zolle:1,canne:0,nidi:0,gig:0,volo:0,oro:0,cocc:0,sorp:0,r:{o:vuotoR(),s:vuotoR(),p:vuotoR(),f:vuotoR(),i:vuotoR(),t:vuotoR(),u:vuotoR(),v:vuotoR()}});
// ---------- poderi con un carattere: ogni scelta dà un bonus che resta per sempre e si somma a quelli presi prima. Si sceglie dal secondo prestigio
// e: quanto dà la prima volta; piu: quanto aggiunge ogni volta dopo; max: quante volte si può prendere (senza max, sempre)
const CARATTERI={ // da: dal terzo prestigio il pollaio, dal quinto il frutteto
 fiume:{z:'s',n:'Podere sul fiume',su:'Pesci x2',e:{s:2},piu:.25},
 campi:{z:'o',n:'Podere dei campi',su:'Ortaggi x2',e:{o:2},piu:.25},
 aia:{z:'p',n:"Podere dell'aia",su:'Uova x2',e:{p:2},piu:.25,da:3},
 fiore:{z:'f',n:'Podere in fiore',su:'Frutta e miele x2',e:{f:2},piu:.25,da:5},
 vento:{n:'Podere ventoso',su:'Tutto cresce +10%',e:{vel:1.1},piu:.1,max:5},
 quieto:{n:'Podere tranquillo',su:'Guadagno offline +40%',e:{off:1.4},piu:.15,max:5},
 bosco:{n:'Podere nel bosco',su:'Prodotti rari x2',e:{rari:2},piu:.5,max:5},
 amici:{n:'Podere degli amici',su:'Velocità aiutanti x2',e:{aiuti:2},piu:.25,max:3},
 collina:{n:'Podere in collina',su:'Valore di tutto +15%',e:{val:1.15},piu:.15},
 oro:{n:'Podere del grano',su:"Semi d'oro +10%",e:{semi:1.1},piu:.1}};
// pod.n: quante volte si è preso ogni podere. bonusP: quanto vale dopo n volte, suP: come si scrive, dopoP: quante sarebbero scegliendolo ancora
const CHI_P=Object.fromEntries(Object.entries(CARATTERI).map(([k,C])=>[Object.keys(C.e)[0],k])),voltaP=(s,k)=>s.pod?.n?.[k]||0,pienoP=(s,k)=>voltaP(s,k)>=(CARATTERI[k].max||1/0),dopoP=(s,k)=>voltaP(s,k)+!pienoP(s,k);
const bonusP=(k,n)=>{const C=CARATTERI[k];return C&&n>0?Math.round((Object.values(C.e)[0]+C.piu*(Math.min(n,C.max||n)-1))*100)/100:1};
const scritP=(k,n)=>{const v=bonusP(k,n);return Object.values(CARATTERI[k].e)[0]>=2?'x'+(''+v).replace('.',','):`+${Math.round((v-1)*100)}%`},suP=(k,n=1)=>CARATTERI[k].su.replace(/(x2|\+\d+%)$/,scritP(k,n));
const PODERI_SCELTA=2,pd=(s,q)=>CHI_P[q]?bonusP(CHI_P[q],voltaP(s,CHI_P[q])):1;
// partite di prima: le zone scelte si ritrovano nei mestieri, degli altri poderi si conosce solo quello di adesso
const contaP=s=>{const n={};for(const k in CARATTERI){const C=CARATTERI[k],v=Math.max(C.z&&s.mest?.g[C.z]||0,s.pod.k==k?s.pod.v||1:0);if(v)n[k]=v}return n};
// si può sempre puntare su una zona (z), anche la stessa di adesso, purché nel nuovo podere ci sarà; in più due bonus per tutta la fattoria, a sorpresa, fra quelli che possono ancora crescere e diversi da quello che si lascia
const cePod=(s,k)=>(CARATTERI[k].da||0)<=s.runs+1,zoneP=s=>['campi','fiume','aia','fiore'].filter(k=>cePod(s,k)),proponiP=(s,rnd=Math.random)=>{const T=Object.keys(CARATTERI).filter(k=>!CARATTERI[k].z&&!pienoP(s,k)&&cePod(s,k)),l=T.length>2?T.filter(k=>k!=s.pod?.k):T,o=zoneP(s);for(let i=0;i<2;i++)o.push(l.splice(Math.floor(rnd()*l.length),1)[0]);return o};
// ---------- mestieri: ogni podere dedicato a una zona fa salire di un grado, per sempre e in ogni podere. Uno per zona
// g: quanti poderi per zona; t: secondi giocati verso il prossimo gigante; gi: il gigante che c'è adesso; n: quanti per coltura; nu: grado nuovo da raccontare
const nuoviMest=()=>({g:{o:0,s:0,p:0,f:0},t:0,gi:null,n:[0,0,0,0,0,0],nu:0,visto:false,ts:0,rs:0,b:{n:0,p:0,t:0},tp:0,rp:0,bp:{n:0,p:0,t:0},tf:0,rf:0,bf:{n:0,p:0,t:0}});
// pescatore. ts: secondi giocati verso il prossimo banco; rs: ultimo grado raccontato; b: banchi passati, pesci presi, banchi presi per intero
const GRADI_MAX=5,grado=(s,z='o')=>Math.min(GRADI_MAX,s.mest.g[z]);
const ORTOLANO=['Unisci quattro zolle in un ortaggio gigante','I giganti danno il 50% in più','I giganti crescono più spesso','I giganti danno il doppio','A volte dentro c\'è un diamante'];
const COLPI_G=8,CRESCE_G=9,ASPETTA_G=60,DIA_G=.2; // tocchi per tirarlo fuori, secondi per crescere, secondi prima che si raccolga da solo, probabilità del diamante
const ogniG=s=>grado(s)>2?180:240,resaG=s=>grado(s)>3?2:grado(s)>1?1.5:1;
// quanti ortaggi dà: quelli di 25 secondi di raccolta di tutto l'orto, mai meno dei quattro che ci sarebbero stati
const PESCATORE=['Passa un banco: abboccano tutte le canne','Il banco è più grande: 30 pesci invece di 20','In ogni banco ci sono 3 pesci d\'oro (x5)','I banchi passano più spesso','Se lo prendi tutto, a volte vinci un diamante'];
const DURA_B=15,RIABBOCCA=.8,ORO_B=3; // secondi che resta il banco, secondi prima che una canna abbocchi di nuovo, pesci d'oro
const ogniB=s=>grado(s,'s')>3?180:240,quantiB=s=>Math.min(grado(s,'s')>1?30:20,s.st.canne.length*12);
// quanto vale un pesce del banco: 20 pesci fanno 25 secondi di pesca di tutto lo stagno, almeno un settimo delle canne piene. Col banco grande si guadagna la metà in più
const valoreB=(s,c)=>{const n=s.st.canne.length,q=Math.max(n/7,25*Math.min(RITMO_MANO.s,n/(durataP(s,c)+GESTO)))*(grado(s,'s')>1?1.5:1);return Math.max(1,Math.round(q*prezzoP(s,c)*bonusM('s',c,1)*mediaTaglia(s)/quantiB(s)))};
// allevatore (p): una chioccia cova; al tocco nascono i pulcini, che corrono di nido in nido e lasciano uova. Frutticoltore (f): un albero si carica, a scuoterlo cade la frutta
// tp, tf: secondi giocati verso la prossima volta; rp, rf: ultimo grado raccontato; bp, bf: volte, pezzi presi, volte presi tutti
const ALLEVATORE=['Nascono i pulcini e lasciano uova nei nidi','I pulcini lasciano 30 uova invece di 20','Nasce anche un pulcino d\'oro: 3 uova valgono x5','Le covate arrivano più spesso','Se prendi tutte le uova, a volte vinci un diamante'];
const FRUTTICOLTORE=['Un albero si carica: scuotilo e piove frutta','L\'albero porta 45 frutti invece di 30','Quando è vuoto, le api partono in volo','Gli alberi si caricano più spesso','Se lo svuoti, a volte vinci un diamante'];
const DURA_C=18,PULCINI=4,PIENO_C=3,DURA_F=14,ATTESA_M=60; // secondi per prendere le uova, pulcini, uova che stanno in un nido, secondi per scuotere, secondi prima che parta da solo
const ogniM=(s,z)=>grado(s,z)>3?180:240,quanteC=s=>Math.min(grado(s,'p')>1?30:20,s.po.nidi.length*12),quantiF=s=>grado(s,'f')>1?45:30;
// come per il banco: in tutto 25 secondi di raccolta della zona, la metà in più dal secondo grado
const resaEv=(s,z,n,t)=>Math.max(n/7,25*Math.min(RITMO_MANO[z],n/(t+GESTO)))*(grado(s,z)>1?1.5:1);
const valoreC=(s,c)=>Math.max(1,Math.round(resaEv(s,'p',s.po.nidi.length,durataU(s,c))*prezzoU(s,c)*bonusM('p',c,1)*mediaOro(s)/quanteC(s))),valoreF=(s,c)=>Math.max(1,Math.round(resaEv(s,'f',s.fr.alberi.length,durataFr(s,c))*prezzoFr(s,c)*bonusM('f',c,1)/quantiF(s)));
const pezziG=(s,c)=>Math.round(Math.max(4,(25*Math.min(RITMO_MANO.o,s.plots.length/((c>5?durataI(s,c-6,.5):durata(s,c))+GESTO)))*resaG(s)));
// ---------- sfide: una per podere, facoltativa. Chi non ci riesce non perde niente
// n: nome, d: cosa fare, c: come, v: il conto (si parte dal valore di quando la si accetta), z: zona
const sommaS=L=>L.reduce((a,b)=>a+b,0),minutiS=q=>q<3600?`${Math.round(q/60)} minuti`:`${Math.floor(q/3600)}h ${Math.round(q%3600/60)}m`;
const SFIDE={
 rac:{n:'Grande raccolto',d:q=>`Raccogli ${q.toLocaleString('it')} prodotti`,c:'Valgono tutti: ortaggi, pesci, uova e frutta. Contano anche quelli degli aiutanti.',v:s=>Math.floor(sommaS(s.cnt)+sommaS(s.inc.cnt)+sommaS(s.st.cnt)+sommaS(s.po.cnt)+sommaS(s.fr.cnt))},
 ric:{n:'Buon vicinato',d:q=>`Consegna ${q} richieste`,c:'Le trovi nella bacheca: ne arriva una nuova ogni tre minuti circa.',v:s=>s.mer.fatte},
 sor:{n:'Occhio svelto',d:q=>`Prendi ${q} sorprese con i diamanti`,c:'Compaiono ogni 5-10 minuti, in tutte le zone: toccale prima che spariscano.',v:s=>s.alb.sorp},
 rar:{n:'Cercatore di rarità',d:q=>`Raccogli ${q} prodotti rari`,c:'Si riconoscono dal bordo colorato. Vanno bene di ogni tipo, anche quelli che hai già.',v:s=>sommaS(LETTERE_R.map(k=>sommaS(s.alb.r[k].flat())))},
 gig:{z:'o',n:'Mani forti',d:q=>`Raccogli ${q} ortaggi giganti`,c:"Crescono mentre lavori nell'orto, ogni pochi minuti.",v:s=>sommaS(s.mest.n)},
 ban:{z:'s',n:'Rete piena',d:q=>`Prendi tutti i pesci di ${q} banchi`,c:'I banchi passano mentre peschi, ogni pochi minuti.',v:s=>s.mest.b.t},
 cov:{z:'p',n:'Cestino pieno',d:q=>`Prendi tutte le uova di ${q} covate`,c:'Le covate arrivano mentre lavori nel pollaio, ogni pochi minuti.',v:s=>s.mest.bp.t},
 alb:{z:'f',n:'Scossa finale',d:q=>`Svuota ${q} alberi carichi`,c:'Gli alberi si caricano mentre lavori nel frutteto, ogni pochi minuti.',v:s=>s.mest.bf.t},
 casa:{n:'Casa in fretta',d:q=>`Completa la casa in meno di ${minutiS(q)}`,r:q=>`Casa in meno di ${minutiS(q)}`,c:"È il tempo dell'ultimo podere: prova a batterlo. Conta solo il tempo di gioco."}};
const DIFF_S=['Facile','Media','Difficile'],GEMME_S=[2,3,5];
// tre proposte per il podere k: una facile, una della sua zona, una difficile. nuovoP: si sta partendo (solo allora ha senso la casa a tempo)
const proponiS=(s,k,nuovoP)=>{const n=s.runs+(nuovoP?1:0),z=CARATTERI[k]?.z,u=s.ini.c||s.dia.findLast(e=>e.c)?.c||0,p=n%2;
 return[p?['ric',5]:['rac',2000],z?{o:['gig',5],s:['ban',4],p:['cov',3],f:['alb',3]}[z]:k=='bosco'?['rar',200]:p?['sor',4]:['rar',100],nuovoP&&u?['casa',Math.max(600,Math.floor(u/60)*60)]:p?['rac',8000]:['ric',12]].map(([k,q],i)=>({k,q,d:GEMME_S[i],i}))};
// b: conto alla partenza, t: tempo di gioco alla partenza, u: ultimo progresso raccontato, e: 0 in corso, 1 riuscita, 2 premio ritirato, 3 tempo finito
const iniziaS=(s,o)=>({k:o.k,q:o.q,d:o.d,b:SFIDE[o.k].v?.(s)||0,t:s.gioco,u:0,e:0}),fattoS=(s,o=s.sfi)=>o.k=='casa'?s.house:Math.max(0,Math.min(o.q,SFIDE[o.k].v(s)-o.b)),restaS=(s,o=s.sfi)=>Math.max(0,o.q-(s.gioco-o.t));
// ---------- diario: r: quanti prestigi prima, k: podere, c: tempo per finire la casa, t: tempo in tutto (0 se non si sa), l: monete, s: semi, f: sfida vinta
const MAX_DIA=40,vociD=s=>({r:s.runs,k:s.pod.k,c:s.ini.c,t:s.ini.g==null?0:s.gioco-s.ini.g,l:s.life,s:0,f:s.sfi&&(s.sfi.e==1||s.sfi.e==2)?s.sfi.k:0});
const nuovo=(name='')=>({via:{o:null,s:null,p:null,f:null},ini:{g:0,c:0},sfi:null,dia:[],rec:{c:0,l:0,v:0,visto:false},v:1,cassa:0,eco:11,eq:1,name,coins:0,life:0,plots:[null],sel:0,unl:1,lv:[0,0,0,0,0,0],cnt:[0,0,0,0,0,0],bag:[0,0,0,0,0,0],house:0,up:{conc:0,zappa:0,racc:0,semi:0,tempo:0,guad:0,rad:0,cas:0,mano:0},gold:0,spi:{a:0,m:0,o:0,h:0,i:0},inc:nuovoIncroci(),mut:nuoveMut(),oss:nuovoOss(),vis:nuovaVis(),ram:nuovoRam(),runs:0,gemme:0,perm:nuoviPerm(),doppio:0,evento:120,pub:{g:'',n:0},st:nuovoStagno(),po:nuovoPollaio(),fr:nuovoFrutteto(),mer:{visto:false,fatte:0,r:[]},mom:null,pau:{},alb:nuovoAlbum(),met:nuovoMeteo(),pod:{k:null,p:[],n:{}},mest:nuoviMest(),arr:{o:1,s:1,p:1,f:1},dec:nuoveDec(),col:nuovoColosso(),car:nuovoCarro(),fie:nuovaFiera(),fes:nuoveFes(),stelle:0,guida:false,gdia:false,don:{g:0,n:0},pres:{g:'',n:0},primo:0,mute:false,musica:true,gioco:0,gg:GIORNATA,t:0});
// i primi acquisti restano facili; dopo la soglia ogni passo costa un po' di più del precedente
const salita=(l,da,k)=>k**Math.max(0,l-da);
const costoZolla=n=>Math.round(5*2**(n-1)*salita(n,6,1.06));
const SCONTO=[1,1,.8,.6,.45,.35]; // livelli meno cari, in proporzione, per le colture lente
const costoLiv=(s,c)=>Math.round(COLTURE[c].v*8*SCONTO[c]*1.6**s.lv[c]*salita(s.lv[c],5,1.05));
const costoMig=(s,k)=>Math.round(MIGLIORIE[k].c*MIGLIORIE[k].k**s.up[k]*salita(s.up[k],2,MIGLIORIE[k].s||1.1));
const PESO=[1,.7,.25,.09,.035,.014]; // le colture lente raggiungono prima i traguardi
const soglia=(c,i)=>Math.max(i+1,Math.round(TRAGUARDI[i]*PESO[c]));
const maestria=(s,c)=>TRAGUARDI.filter((x,i)=>s.cnt[c]>=soglia(c,i)).length;
// carota: +0,5 monete per ognuno dei primi 10 livelli, poi +0,3; le altre +30% del valore base
const base=(s,c)=>{const l=s.lv[c];return c?COLTURE[c].v*(1+.3*l):1+.5*Math.min(l,10)+.3*Math.max(0,l-10)};
// prezzi a passi esatti (mezza moneta per la carota, intera per le altre): prezzo x quantità è uguale al totale mostrato
const proprio=(s,c)=>base(s,c)*1.5**maestria(s,c)*1.2**s.house*(1+.1*s.gold)*fama(s,'o')*valR(s,'o');
const prezzo=(s,c)=>{const p=c?1:2;return conBonus(Math.ceil((proprio(s,c)+traino(s,'o',c))*p-1e-9)/p,s.perm.col[c],s.stelle+bellezza(s),luceO(s,'o'))};
// traino: i prodotti veloci prendono una parte del valore di quelli più lenti già sbloccati, così conviene tornare a raccoglierli.
// Il conto è fatto su chi raccoglie a buon ritmo (RITMO_MANO prodotti al secondo).
// Cresce coi livelli (+2%) e coi traguardi (+10%). All'inizio della partita non c'è
const RITMO_MANO={o:2,s:1,p:1,f:1},QUOTA={o:[.5,.5,.38,.34,.3],s:[.4,.4,.36,.34,.3],p:[.4,.4,.36,.34,.3],f:[.4,.4,.36,.34,.3]},AVVIO={o:[0,0,0,.4,.8,1,1],s:[0,0,.5,.8,1,1,1],p:[0,0,.5,.8,1,1,1],f:[0,0,.5,.8,1,1,1]};
function traino(s,z,c){const [L,n,unl,lv,vel,val,m]=z=='o'?[COLTURE,s.plots.length,s.unl,s.lv,velocita,proprio,maestria]:z=='s'?[PESCI,s.st.canne.length,s.st.unl,s.st.lv,velocitaP,proprioP,maestriaP]:z=='p'?[GALLINE,s.po.nidi.length,s.po.unl,s.po.lv,velocitaU,proprioU,maestriaU]:[FRUTTA,s.fr.alberi.length,s.fr.unl,s.fr.lv,velocitaFr,proprioFr,maestriaFr];
 const a=AVVIO[z][unl];if(!a||c>=unl-1)return 0;const v=vel(s),al=j=>Math.min(n/(L[j].t*v+1.2),z=='o'&&!s.eq?1.2:RITMO_MANO[z]);let y=0;for(let j=c+1;j<unl;j++)y=Math.max(y,al(j)*val(s,j));
 return a*QUOTA[z][c]*(1+.02*lv[c])*(1+.1*m(s,c))*y/al(c)}
const svelto=(s,k)=>1-PERM[k].passo*(s.perm?.[k]||0); // quanto resta del tempo con i miglioramenti in diamanti
const velocita=s=>svelto(s,'svO')/((1+.06*s.up.conc)*(1+SPECIALI.riccio.passo*(s.perm?.riccio||0))*velR(s,'o')); // +6% di velocità per livello: al livello 4 è +24%
const durata=(s,c)=>COLTURE[c].t*velocita(s);
const PASSI=[6,4.5,3.4,2.6,2,1.5,1.1,.9,.7,.5],ogni=l=>PASSI[Math.max(1,l)-1]; // secondi fra un gesto e l'altro degli aiutanti, livello per livello: i bonus di velocità si applicano sopra
// raccolti al secondo a gioco chiuso, con la semente scelta: servono tutti e due gli aiutanti
const ritmoOff=(s,c=s.sel)=>s.up.racc&&s.up.semi?quotaS(s)*(1+doppioO(s))*Math.min(s.plots.length/(durata(s,c)*(1-pRad(s))+1),1/passoAiuto(s,Math.min(s.up.racc,s.up.semi))):0;
const doppioO=(s,l=s.up.zappa)=>.04*l+(ram(s,'o')>3?RAMO.doppio:0),doppiaF=s=>ram(s,'f')>3?RAMO.doppio:0; // probabilità di raccogliere il doppio, nell'orto e nel frutteto
const semiOro=s=>Math.floor((s.life/8e7)**.45*pd(s,'semi')+1e-9),monetePerSemi=(n,s)=>8e7*(n/(s?pd(s,'semi'):1))**(1/.45);
// ---------- albero dei semi d'oro: ogni seme si pianta una volta sola e continua a dare il suo +10%. Resta per sempre.
// ram: quanti frutti sono maturi su ogni ramo, dal basso verso l'alto; c è la cima, che chiede quattro rami completi su cinque
const COSTI_RAMO=[4,12,40,130,400],COSTO_CIMA=800,COSTO_LAB=6,RAMO={val:1.25,val2:1.6,vel:1.2,cima:1.5,aiuti:[1.2,1.3],presa:1,volo:.5,oro:.08,ore:1,zolle:8,semi:4,doppio:.25,giganti:.05,miele:.15,cibo:3,aiuto:3};
// ogni frutto: nome, cosa fa, effetto in breve. Sullo stesso gradino i rami danno più o meno lo stesso vantaggio
const ALBERO={
 o:{n:'Orto',f:[['Orto pronto','Parti con 8 zolle, pomodoro, cavolo e fragola','8 zolle e 3 ortaggi'],['Cassetta piena','Gli ortaggi si vendono meglio','Valore +25%'],['Terra fertile','Tutto quello che pianti cresce più in fretta','Crescita +20%'],['Doppio raccolto','Più spesso una pianta ne dà due','Raccolto doppio +25%'],['Zucca d\'oro','Gli ortaggi valgono ancora di più','Valore +60%']]},
 s:{n:'Stagno',f:[['Pescato fresco','I pesci si vendono meglio','Valore +25%'],['Presa al volo','Più tempo per tirare subito il pesce, e più premio','+1 secondo, premio +50%'],['Acqua viva','I pesci abboccano più in fretta','Velocità +20%'],['Canna di scorta','Parti con 2 canne e peschi più spesso i giganti','2 canne, giganti +5%'],['Pesce d\'oro','I pesci valgono ancora di più','Valore +60%']]},
 a:{n:'Aiutanti',f:[['Amici fedeli','Parti con la marmotta e il coniglietto','2 aiutanti in regalo'],['Notti lunghe','Gli aiutanti lavorano di più a gioco chiuso','Offline +1 ora'],['Zampe svelte','Gli aiutanti di tutte le zone sono più veloci','Velocità +20%'],['Grande famiglia','Parti con gli aiutanti di tutte le zone, già bravi','8 aiutanti al livello 3'],['Zampa d\'oro','Gli aiutanti di tutte le zone sono ancora più veloci','Velocità +30%']]},
 p:{n:'Pollaio',f:[['Nido pieno','Le uova si vendono meglio','Valore +25%'],['Scorta di mangime','La mangiatoia si svuota molto più piano','Mangime x3'],['Cova veloce','Le galline depongono più in fretta','Velocità +20%'],['Uova d\'oro','Trovi più uova d\'oro, che valgono x5','Uova d\'oro +8%'],['Gallina d\'oro','Le uova valgono ancora di più','Valore +60%']]},
 f:{n:'Frutteto',f:[['Frutta matura','La frutta si vende meglio','Valore +25%'],['Miele denso','Il miele vale di più','Miele +15%'],['Acqua di fonte','La frutta matura più in fretta','Velocità +20%'],['Rami carichi','A volte un albero dà due frutti insieme','Frutto doppio 25%'],['Mela d\'oro','La frutta vale ancora di più','Valore +60%']]},
 l:{n:'Tronco',f:[['Mutazioni','Unisci due prodotti e ne nasce uno nuovo','Sblocca le mutazioni']]},
 c:{n:'Cima',f:[['Stella d\'oro','I prodotti di tutte le zone valgono di più','Tutto +50%']]}};
const ram=(s,k)=>s.ram?.[k]||0,nuovoRam=()=>({o:0,s:0,p:0,f:0,a:0,l:0,c:0}),RAMI=['o','s','a','p','f'],CIMA_R=4,FRUTTI_R=[...RAMI,'l','c']; // l: il laboratorio, un frutto solo sul tronco
const costoRamo=(k,i)=>k=='c'?COSTO_CIMA:k=='l'?COSTO_LAB:COSTI_RAMO[i],spesiR=s=>RAMI.reduce((t,k)=>t+COSTI_RAMO.slice(0,ram(s,k)).reduce((a,b)=>a+b,0),0)+ram(s,'c')*COSTO_CIMA+ram(s,'l')*COSTO_LAB,liberiR=s=>Math.max(0,s.gold-spesiR(s));
const chiusoR=(s,k)=>k=='p'?s.runs<PODERI_POLLAIO:k=='f'?s.runs<PODERI_FRUTTETO:k=='c'&&RAMI.filter(r=>ram(s,r)>4).length<CIMA_R,haAlbero=s=>s.runs>0;
const maturaR=(s,k)=>haAlbero(s)&&!chiusoR(s,k)&&ram(s,k)<ALBERO[k].f.length&&liberiR(s)>=costoRamo(k,ram(s,k)); // si può piantare adesso
const valR=(s,k)=>{const l=ram(s,k);return(l>=(k=='o'?2:1)?RAMO.val:1)*(l>4?RAMO.val2:1)*(ram(s,'c')?RAMO.cima:1)*pd(s,k)*pd(s,'val')},velR=(s,k)=>(ram(s,k)>2?RAMO.vel:1)*pd(s,'vel'),sveltiR=s=>(ram(s,'a')>2?RAMO.aiuti[0]:1)*(ram(s,'a')>4?RAMO.aiuti[1]:1)*pd(s,'aiuti');
const passoAiuto=(s,l)=>ogni(l)/sveltiR(s),finestra=s=>FINESTRA+(ram(s,'s')>1?RAMO.presa:0);
// quello che si trova già pronto: vale subito e all'inizio di ogni podere, senza togliere niente
function dote(s){while(ram(s,'o')>0&&s.plots.length<RAMO.zolle)s.plots.push(null);if(ram(s,'o')>0)s.unl=Math.max(s.unl,RAMO.semi);if(ram(s,'s')>3)while(s.st.canne.length<2)s.st.canne.push(null);
 const a=ram(s,'a'),d=(u,...k)=>k.forEach(k=>u[k]=Math.max(a>3?RAMO.aiuto:1,u[k]));if(a>0)d(s.up,'racc','semi');if(a>3){d(s.st.up,'lontra','rana');d(s.po.up,'cane','maiale');d(s.fr.up,'scoia','orso')}return s}
// ---------- diamanti: arrivano da eventi a sorpresa, pubblicità, acquisti e, una volta sola, da obiettivi, album e rarità; il prestigio non li tocca
const EVENTO=[300,600],DURATA_EVENTO=22; // secondi di gioco fra una sorpresa e l'altra, e quanto resta sullo schermo
const premioEvento=(x=Math.random())=>x<.7?1:x<.95?2:5;
const PUBBLICITA={premio:2,alGiorno:5,secondi:5},PACCHETTI=[50,150,500],NEGOZIO=false; // NEGOZIO: diventa true quando i diamanti si potranno comprare davvero
const USI={lampo:{n:'Raccolto lampo',c:8},doppio:{n:'Guadagno doppio',c:8,sec:600},salto:{n:'Salto nel tempo',c:20,sec:1800}};
// quanto renderebbero gli aiutanti a ritmo pieno in un certo tempo, come se si giocasse: contano anche pesci grandi, uova d'oro e i bonus fortunati
const resaAiutanti=(s,sec)=>{const q=quotaS(s),p=s.perm,v=z=>Math.floor(ritmoVia(s,z)/q*sec)*valVia(s,z);return Math.floor(v('o')*(1+4*PERM.cinque.passo*p.cinque)+v('s')*mediaTaglia(s)*(1+4*PERM.pesca5.passo*p.pesca5)*(1+SPECIALI.tarta.passo*p.tarta)+v('p')*mediaOro(s)*(1+4*PERM.uova5.passo*(p.uova5||0))+v('f')*(1+4*PERM.frutta5.passo*(p.frutta5||0)))};
// ---------- stagno: si apre con la quarta riparazione della casa. I pesci lenti rendono di più per canna, ma vanno sbloccati e migliorati
const CASA_STAGNO=4,haStagno=s=>s.house>=CASA_STAGNO;
const PESCI=[
 {n:'Alborella',art:'le alborelle',t:8,v:200,sblocco:0},
 {n:'Carpa',art:'le carpe',t:20,v:700,sblocco:4e4},
 {n:'Trota',art:'le trote',t:45,v:2500,sblocco:4e5},
 {n:'Luccio',art:'i lucci',t:120,v:9000,sblocco:3e6},
 {n:'Pesce gatto',art:'i pesci gatto',t:300,v:5e4,sblocco:25e6},
 {n:'Storione dorato',art:'gli storioni dorati',t:720,v:35e4,sblocco:12e7}];
const FINESTRA=1.5; // secondi dall'abbocco per la presa al volo
// ogni ampliamento allarga lo stagno e aggiunge una postazione con la sua canna; il livello è il numero di canne
const STAGNI=[
 {n:'Pozza fangosa'},
 {n:'Stagnetto pulito',fai:'Ripulisci la pozza',d:'Via il fango: acqua limpida, recinto riparato, un cartello e la seconda canna.'},
 {n:'Stagno fiorito',fai:'Scava verso destra',d:'Arrivano ninfee, cespugli fioriti, tulipani e la terza canna.'},
 {n:'Stagno con canneto',fai:'Allarga verso le colline',d:'Più acqua, canne palustri, una barchetta e la quarta canna da pesca.'},
 {n:'Laghetto di pietra',fai:'Costruisci la riva di pietra',d:'Una riva di pietra, due lanterne e la quinta canna.'},
 {n:'Lago della cascata',fai:'Fai arrivare la cascata',d:'Una grande cascata con l\'arcobaleno e la sesta canna.'}];
const COSTI_CANNE=[0,2e4,15e4,1e6,7e6,45e6],MAXCANNE=6;
const MIGLIORIE_ST={
 esca:{n:'Esca profumata',d:"I pesci abboccano prima",eti:"Velocità",va:l=>`+${6*l}%`,ora:l=>`Abboccano +${6*l}%`,c:15e3,k:3,max:12},
 lenza:{n:'Lenza robusta',d:(l,s)=>`Valgono il doppio. Giganti (x${virg(valG(s))}): ${Math.round(100*pGigante(s,l))}%`,eti:"Grandi",va:l=>`${15+3*l}%`,ora:(l,s)=>`${15+3*l}% grandi, ${Math.round(100*pGigante(s,l))}% giganti`,c:2e4,k:3.2,max:10},
 muli:{n:'Mulinello veloce',d:"Se tiri su subito il pesce",eti:"Extra",va:(l,s)=>`+${Math.round(100*bonusVolo(s,l))-100}%`,ora:(l,s)=>`+${Math.round(100*bonusVolo(s,l))-100}% se tiri subito`,c:12e3,k:2.8,max:10},
 lontra:{n:'Lontra pescatrice',d:'Tira su i pesci',ora:oraAiuto,c:5e4,k:2.5,s:1,max:10},
 rana:{n:'Ranocchio lanciatore',d:'Rilancia le lenze vuote',ora:oraAiuto,c:8e4,k:2.5,s:1,max:10},
 amo:{nu:1,n:"Doppio amo",d:"A volte la lenza tira su due pesci",eti:"Due pesci",va:(l,s)=>`${Math.round(100*pAmo(s,l))}%`,c:2e10,k:4,max:10},
 past:{nu:1,n:"Pastura",d:"Dopo una presa al volo, il pesce dopo abbocca prima",eti:"Attesa",va:(l,s)=>l?`-${Math.round(100*pPast(s,l))}%`:'0%',c:1e10,k:4,max:10},
 rich:{nu:1,n:"Richiamo del lago",d:"I pesci giganti abboccano più spesso e valgono di più",eti:"Giganti",va:(l,s)=>`${virg(100*pGigante(s,s.st.up.lenza,l))}%, x${virg(valG(s,l))}`,c:3e10,k:4,max:10}};
const PESO_ST=[1,.5,.22,.09,.036,.015, .6,.25,.09,.04,.02,.014];
const sogliaP=(c,i)=>Math.max(i+1,Math.round(TRAGUARDI[i]*PESO_ST[c]));
const maestriaP=(s,c)=>TRAGUARDI.filter((x,i)=>s.st.cnt[c]>=sogliaP(c,i)).length;
const costoLivP=(s,c)=>Math.round(PESCI[c].v*8*SCONTO[c]*1.6**s.st.lv[c]*salita(s.st.lv[c],5,1.07));
const costoMigP=(s,k)=>Math.round(MIGLIORIE_ST[k].c*MIGLIORIE_ST[k].k**s.st.up[k]*salita(s.st.up[k],2,MIGLIORIE_ST[k].s||1.1));
const proprioP=(s,c)=>PESCI[c].v*(1+.3*s.st.lv[c])*1.5**maestriaP(s,c)*1.2**s.house*(1+.1*s.gold)*fama(s,'s')*resaZ(s,'s')*valR(s,'s');
const prezzoP=(s,c)=>c>5?valoreM(s,'s',c-6):conBonus(Math.ceil(proprioP(s,c)+traino(s,'s',c)-1e-6),s.perm.pes[c],s.stelle+bellezza(s),luceO(s,'s'));
const velocitaP=s=>svelto(s,'svS')/((1+.06*s.st.up.esca)*velR(s,'s'));
const durataP=(s,c)=>prodM('s',c).t*velocitaP(s);
const pGigante=(s,l=s.st.up.lenza,h=s.st.up.rich)=>.03+.01*l+.008*h+(ram(s,'s')>3?RAMO.giganti:0),pGrande=s=>.15+.03*s.st.up.lenza,mediaTaglia=s=>1+pGrande(s)+(valG(s)-1)*pGigante(s);
const taglia=(s,r=Math.random())=>r<pGigante(s)?5:r<pGigante(s)+pGrande(s)?2:1;
const bonusVolo=(s,l=s.st.up.muli)=>1.5+.1*l+(ram(s,'s')>1?RAMO.volo:0);
// pesci al secondo a gioco chiuso: servono lontra e ranocchio
const ritmoOffP=(s,c=s.st.sel)=>haStagno(s)&&s.st.up.lontra&&s.st.up.rana?quotaS(s)*(1+pAmo(s))*Math.min(s.st.canne.length/(durataP(s,c)+1),1/passoAiuto(s,Math.min(s.st.up.lontra,s.st.up.rana))):0;
// ---------- pollaio: terza zona, si apre dopo qualche prestigio quando la casa è quasi finita. Le galline depongono da sole
const PODERI_POLLAIO=3,CASA_POLLAIO=6,haPollaio=s=>s.runs>=PODERI_POLLAIO&&s.house>=CASA_POLLAIO;
const GALLINE=[
 {n:'Gallina bianca',uovo:'Uova bianche',t:12,v:1e4,sblocco:0},
 {n:'Gallina rossa',uovo:'Uova rosate',t:40,v:38e3,sblocco:7e7},
 {n:'Gallina azzurra',uovo:'Uova azzurre',t:90,v:11e4,sblocco:5e8},
 {n:'Gallina nera',uovo:'Uova al cioccolato',t:240,v:36e4,sblocco:3e9},
 {n:'Gallina padovana',uovo:'Uova a pois',t:360,v:8e5,sblocco:15e9},
 {n:'Gallina dorata',uovo:'Uova reali',t:720,v:29e5,sblocco:7e10}];
const MAXUOVA=3; // uova che aspettano in un nido: poi la gallina si ferma
const POLLAI=[
 {n:'Pollaio abbandonato'},
 {n:'Pollaio riparato',fai:'Ripara il tetto',d:'Assi nuove, niente più buchi e il secondo nido.'},
 {n:'Pollaio rosso',fai:'Dipingi le pareti',d:'Una bella mano di rosso e il terzo nido.'},
 {n:'Pollaio recintato',fai:'Costruisci il recinto',d:'Un recinto bianco tutto intorno e il quarto nido.'},
 {n:'Grande pollaio',fai:'Allarga il pollaio',d:'Un\'ala nuova, balle di fieno e il quinto nido.'},
 {n:'Pollaio reale',fai:'Costruisci la torretta',d:'La torretta con il galletto segnavento e il sesto nido.'}];
const COSTI_NIDI=[0,4e7,3e8,2e9,1e10,5e10],MAXNIDI=6;
const doppioM=s=>ram(s,'p')>1?RAMO.cibo:1,ciboMax=s=>(90+30*s.po.up.mangia)*doppioM(s),VERSATA=4; // secondi di mangime nella mangiatoia; quanti ne aggiunge il maialino a ogni gesto
const MIGLIORIE_PO={
 grano:{n:'Mangime ricco',d:"Le galline depongono prima",eti:"Velocità",va:l=>`+${6*l}%`,ora:l=>`Velocità +${6*l}%`,c:25e6,k:2.2,max:12},
 mangia:{n:'Mangiatoia grande',d:"Si svuota più lentamente",eti:"Dura",va:(l,s)=>`${(90+30*l)*doppioM(s)}\u00a0s`,ora:(l,s)=>`Dura ${(90+30*l)*doppioM(s)}\u00a0s`,c:15e6,k:2,max:10},
 oro:{n:'Paglia dorata',d:"Valgono 5 volte tanto",eti:"Uova d'oro",va:(l,s)=>`${Math.round(100*pOro(s,l))}%`,ora:(l,s)=>`${Math.round(100*pOro(s,l))}% uova d'oro`,c:35e6,k:2.3,max:10},
 cane:{n:'Cagnolino raccoglitore',d:'Raccoglie le uova',ora:oraAiuto,c:6e7,k:1.8,s:1,max:10},
 maiale:{n:'Maialino del mangime',d:'Riempie la mangiatoia',ora:oraAiuto,c:6e7,k:1.8,s:1,max:10},
 nidi:{nu:1,n:"Nidi morbidi",d:"Ogni nido tiene più uova prima che la gallina si fermi",eti:"Uova",va:(l,s)=>maxUova(s,l)+'',c:1e12,k:30,max:3},
 gem:{nu:1,n:"Uova gemelle",d:"A volte una gallina fa due uova insieme",eti:"Gemelle",va:(l,s)=>`${Math.round(100*pGem(s,l))}%`,c:1e12,k:4,max:10},
 gallo:{nu:1,n:"Gallo canterino",d:"Quando canta, tutte le galline fanno subito l'uovo",eti:"Canta",va:(l,s)=>l?'ogni\u00a0'+fraMin(ogniGallo(s,l)):'mai',c:2e12,k:4,max:10}};
const PESO_PO=[1,.4,.17,.065,.042,.02, .55,.25,.1,.05,.03,.02];
const sogliaU=(c,i)=>Math.max(i+1,Math.round(TRAGUARDI[i]*PESO_PO[c]));
const maestriaU=(s,c)=>TRAGUARDI.filter((x,i)=>s.po.cnt[c]>=sogliaU(c,i)).length;
const costoLivU=(s,c)=>Math.round(GALLINE[c].v*400*SCONTO[c]*1.6**s.po.lv[c]*salita(s.po.lv[c],5,1.07));
const costoMigU=(s,k)=>Math.round(MIGLIORIE_PO[k].c*MIGLIORIE_PO[k].k**s.po.up[k]*salita(s.po.up[k],2,MIGLIORIE_PO[k].s||1.1));
const proprioU=(s,c)=>GALLINE[c].v*(1+.3*s.po.lv[c])*1.5**maestriaU(s,c)*1.2**s.house*(1+.1*s.gold)*fama(s,'p')*resaZ(s,'p')*valR(s,'p');
const prezzoU=(s,c)=>c>5?valoreM(s,'p',c-6):conBonus(Math.ceil(proprioU(s,c)+traino(s,'p',c)-1e-6),s.perm.uov[c],s.stelle+bellezza(s),luceO(s,'p'));
const velocitaU=s=>svelto(s,'svP')/((1+.06*s.po.up.grano)*velR(s,'p'));
const durataU=(s,c)=>prodM('p',c).t*velocitaU(s);
const pOro=(s,l=s.po.up.oro)=>.05+.02*l+SPECIALI.gatto.passo*(s.perm?.gatto||0)+(ram(s,'p')>3?RAMO.oro:0),mediaOro=s=>1+4*pOro(s);
// uova al secondo a gioco chiuso: servono cagnolino e maialino
const ritmoOffU=(s,c=s.po.sel)=>haPollaio(s)&&s.po.up.cane&&s.po.up.maiale?quotaS(s)*(1+pGem(s))*Math.min(s.po.nidi.length/(durataU(s,c)+1),1/passoAiuto(s,Math.min(s.po.up.cane,s.po.up.maiale))):0;
// ---------- frutteto: quarta zona. Gli alberi restano piantati e rifanno la frutta da soli; mentre cresce, le api riempiono l'arnia.
// Prendere il miele fa uscire le api in volo: per qualche secondo la frutta matura al doppio della velocità
const PODERI_FRUTTETO=5,CASA_FRUTTETO=8,haFrutteto=s=>s.runs>=PODERI_FRUTTETO&&s.house>=CASA_FRUTTETO;
const FRUTTA=[
 {n:'Ciliegia',tante:'Ciliegie',art:'le ciliegie',t:15,v:5e4,sblocco:0},
 {n:'Limone',tante:'Limoni',art:'i limoni',t:45,v:18e4,sblocco:8e9},
 {n:'Prugna',tante:'Prugne',art:'le prugne',t:120,v:6e5,sblocco:6e10},
 {n:'Arancia',tante:'Arance',art:'le arance',t:300,v:19e5,sblocco:35e10},
 {n:'Mela',tante:'Mele',art:'le mele',t:420,v:38e5,sblocco:17e11},
 {n:'Melograno',tante:'Melograni',art:'i melograni',t:900,v:13e6,sblocco:75e11}];
const FRUTTETI=[
 {n:'Frutteto incolto'},
 {n:'Frutteto ripulito',fai:'Taglia i rovi',d:'Via rovi ed erbacce, e arriva il secondo albero.'},
 {n:'Frutteto recintato',fai:'Costruisci il muretto',d:'Un muretto di pietra tutto intorno e il terzo albero.'},
 {n:'Frutteto fiorito',fai:'Semina i fiori',d:'Un prato di fiori per le api e il quarto albero.'},
 {n:'Frutteto delle api',fai:'Aggiungi due arnie',d:'Altre due arnie colorate e il quinto albero.'},
 {n:'Frutteto reale',fai:'Costruisci il pergolato',d:'Un pergolato di glicine e il sesto albero.'}];
const COSTI_ALBERI=[0,5e9,4e10,25e10,12e11,5e12],MAXALBERI=6;
const nuovoFrutteto=()=>({visto:false,alberi:[null],sel:0,unl:1,lv:[0,0,0,0,0,0],cnt:Array(12).fill(0),miele:0,vm:0,volo:0,cesto:0,up:{pota:0,fiori:0,api:0,scoia:0,orso:0,arnia:0,rif:0,fiore:0},fio:0}); // miele: secondi di lavoro delle api, vm: quanto vale quello nell'arnia, volo: secondi di volo rimasti
const PIENA=150,quotaMiele=(s,l=s.fr.up.fiori)=>.3+.04*l+(ram(s,'f')>1?RAMO.miele:0)+SPECIALI.regina.passo*(s.perm?.regina||0),voloApi=(s,l=s.fr.up.api)=>Math.round((20+4*l)*(1+.15*s.fr.up.arnia)); // secondi per riempire l'arnia; il miele vale una quota della frutta che cresce intanto
const MIGLIORIE_FR={
 pota:{n:'Potatura',d:'La frutta matura prima',eti:'Velocità',va:l=>`+${6*l}%`,ora:l=>`Velocità +${6*l}%`,c:3e9,k:2.2,max:12},
 fiori:{n:'Fiori di campo',d:'Il miele vale di più',eti:'Miele',va:(l,s)=>`${Math.round(100*quotaMiele(s,l))}%`,ora:(l,s)=>`Miele ${Math.round(100*quotaMiele(s,l))}% della frutta`,c:4e9,k:2.3,max:10},
 api:{n:'Api operaie',d:'Il volo delle api dura di più',eti:'Volo',va:(l,s)=>`${voloApi(s,l)}\u00a0s`,ora:(l,s)=>`Volo ${voloApi(s,l)}\u00a0s`,c:2e9,k:2,max:10},
 scoia:{n:'Scoiattolo raccoglifrutta',d:'Raccoglie la frutta',ora:oraAiuto,c:7e9,k:1.8,s:1,max:10},
 orso:{n:'Orsetto del miele',d:'Raccoglie il miele',ora:oraAiuto,c:7e9,k:1.8,s:1,max:10},
 arnia:{nu:1,n:"Arnia grande",d:"Tiene più miele e le api volano più a lungo",eti:"Miele",va:(l,s)=>`+${10*l}%`,c:2e13,k:3.5,max:10},
 rif:{nu:1,n:"Seconda fioritura",d:"Dopo il raccolto, a volte l'albero ha subito altra frutta",eti:"Altra frutta",va:(l,s)=>pct(pRif(s,l)).replace('.',','),c:3e13,k:3.5,max:10},
 fiore:{nu:1,n:"Albero in fiore",d:"Ogni tanto un albero fiorisce: il raccolto dopo vale x5",eti:"Uno",va:(l,s)=>l?'ogni\u00a0'+fraMin(ogniFiore(s,l)):'mai',c:5e13,k:3.5,max:10}};
const PESO_FR=[1,.4,.17,.065,.042,.02, .5,.22,.08,.05,.03,.018];
const sogliaFr=(c,i)=>Math.max(i+1,Math.round(TRAGUARDI[i]*PESO_FR[c]));
const maestriaFr=(s,c)=>TRAGUARDI.filter((x,i)=>s.fr.cnt[c]>=sogliaFr(c,i)).length;
const costoLivFr=(s,c)=>Math.round(FRUTTA[c].v*400*SCONTO[c]*1.6**s.fr.lv[c]*salita(s.fr.lv[c],5,1.07));
const costoMigFr=(s,k)=>Math.round(MIGLIORIE_FR[k].c*MIGLIORIE_FR[k].k**s.fr.up[k]*salita(s.fr.up[k],2,MIGLIORIE_FR[k].s||1.1));
const proprioFr=(s,c)=>FRUTTA[c].v*(1+.3*s.fr.lv[c])*1.5**maestriaFr(s,c)*1.2**s.house*(1+.1*s.gold)*fama(s,'f')*resaZ(s,'f')*valR(s,'f');
const prezzoFr=(s,c)=>c>5?valoreM(s,'f',c-6):conBonus(Math.ceil(proprioFr(s,c)+traino(s,'f',c)-1e-6),s.perm.fru[c],s.stelle+bellezza(s),luceO(s,'f'));
const velocitaFr=s=>svelto(s,'svF')/((1+.06*s.fr.up.pota)*velR(s,'f'));
const durataFr=(s,c)=>prodM('f',c).t*velocitaFr(s);
// frutti al secondo a gioco chiuso: servono scoiattolo e orsetto. Il miele capita solo mentre si gioca
const ritmoOffFr=(s,c=s.fr.sel)=>haFrutteto(s)&&s.fr.up.scoia&&s.fr.up.orso?quotaS(s)*(1+doppiaF(s))*Math.min(s.fr.alberi.length/(durataFr(s,c)*(1-pRif(s))+1),1/passoAiuto(s,Math.min(s.fr.up.scoia,s.fr.up.orso))):0;
// ---------- mutazioni (nel codice dell'orto: incroci): si sbloccano una volta sola e poi si piantano come gli altri ortaggi
// a, b: i due ortaggi da cui nasce; min/max: secondi di crescita; m: quanto rende rispetto al miglior ortaggio; gem: diamanti per sbloccarlo
const INCROCI=[{n:'Peperone',art:'il peperone',a:0,b:1,t:8,m:1.9,gem:3},{n:'Ravanello',art:'il ravanello',a:0,b:2,t:25,m:1.8,gem:5},{n:'Peperoncino',art:'il peperoncino',a:1,b:3,t:40,m:1.8,gem:8},{n:'Broccolo',art:'il broccolo',a:2,b:4,t:210,m:1.7,gem:12},{n:'Anguria',art:"l'anguria",a:3,b:5,t:480,m:1.75,gem:16},{n:'Ananas',art:"l'ananas",a:4,b:5,t:720,m:1.9,gem:20}];
// serve il laboratorio, dall'albero d'oro. v: laboratorio già visitato; ok: sbloccati (per sempre); n: quanti raccolti; sel: quello che si sta piantando, o null
const haIncroci=s=>ram(s,'l')>0,nuovoIncroci=()=>({ok:[0,0,0,0,0,0],n:[0,0,0,0,0,0],sel:null,v:0,lv:[0,0,0,0,0,0],cnt:[0,0,0,0,0,0]});
const apertoI=(s,k)=>haIncroci(s)&&s.unl>INCROCI[k].b,pronteI=(s,k)=>!!s.inc.ok[k]&&apertoI(s,k),sceltoI=s=>s.inc.sel!=null&&pronteI(s,s.inc.sel)?s.inc.sel:null;
const durataI=(s,k)=>INCROCI[k].t*velocita(s);
// riferimento: quanto rende davvero un posto col miglior prodotto normale. Quelli troppo veloci per essere raccolti tutti contano come se ci mettessero RIF_M secondi
// (a zona piena, 2 raccolti al secondo nell'orto e 1 nelle altre). In ogni famiglia m per il bonus cresce di almeno il 16% e i traguardi in tutto danno meno del 15%:
// a parità di livello la mutazione dopo rende sempre di più
const GESTO=1.5,RIF_M={o:12,s:6,p:6,f:6},PESO_I=[.7,.3,.1,.04,.02,.014],PREMIO_I=1.02;
// cnt: raccolti in questo podere. Stessi traguardi degli ortaggi, ognuno vale +2%
const sogliaI=(k,i)=>Math.max(i+1,Math.round(TRAGUARDI[i]*PESO_I[k])),maestriaI=(s,k)=>TRAGUARDI.filter((x,i)=>s.inc.cnt[k]>=sogliaI(k,i)).length;
const valoreI=(s,k)=>{const K=INCROCI[k];let q=0;for(let c=0;c<Math.max(s.unl,K.b+1);c++)q=Math.max(q,prezzo(s,c)/Math.max(RIF_M.o,durata(s,c)+GESTO));q*=(durataI(s,k)+GESTO)*K.m;
 return Math.max(5,Math.round(q*(1+PIU_I*s.inc.lv[k])*PREMIO_I**maestriaI(s,k)*luceO(s,'m')))};
// lv: potenziamenti in diamanti, restano per sempre. Costano come quelli permanenti degli ortaggi (PERM.prod)
const PIU_I=.05,MAX_I=10,costoLivI=(s,k)=>PERM.prod.costo(s.inc.lv[k]),costoI=(s,k)=>INCROCI[k].gem;
const ritmoOffI=(s,k)=>s.up.racc&&s.up.semi?quotaS(s)*(1+doppioO(s))*Math.min(s.plots.length/(durataI(s,k)*(1-pRad(s))+1),1/passoAiuto(s,Math.min(s.up.racc,s.up.semi))):0;
// ---------- le mutazioni delle altre zone. Stesse regole dell'orto: a e b i due prodotti da cui nasce, t secondi, m quanto rende, gem diamanti.
// Nelle zone hanno il numero 6 + il loro posto, come nelle zolle: canne, nidi e alberi le trattano come gli altri prodotti
const MUT={o:INCROCI,
 s:[{n:'Pesce rosso',art:'il pesce rosso',a:0,b:1,t:14,m:1.45,gem:3},{n:'Pesce persico',art:'il pesce persico',a:0,b:2,t:32,m:1.45,gem:5},{n:'Carpa koi',art:'la carpa koi',a:1,b:3,t:45,m:1.45,gem:8},{n:'Salmone',art:'il salmone',a:2,b:4,t:210,m:1.7,gem:12},{n:'Anguilla',art:"l'anguilla",a:3,b:5,t:480,m:1.9,gem:16},{n:'Pesce luna',art:'il pesce luna',a:4,b:5,t:720,m:2.1,gem:20}],
 p:[{n:'Gallina pezzata',uovo:'Uova a macchie',art:'la gallina pezzata',a:0,b:1,t:25,m:1.45,gem:3},{n:'Gallina lilla',uovo:'Uova lilla',art:'la gallina lilla',a:0,b:2,t:60,m:1.45,gem:5},{n:'Gallina tramonto',uovo:'Uova tramonto',art:'la gallina tramonto',a:1,b:3,t:80,m:1.45,gem:8},{n:'Gallina stellata',uovo:'Uova stellate',art:'la gallina stellata',a:2,b:4,t:300,m:1.7,gem:12},{n:'Gallina tigrata',uovo:'Uova a strisce',art:'la gallina tigrata',a:3,b:5,t:480,m:1.9,gem:16},{n:'Gallina arcobaleno',uovo:'Uova arcobaleno',art:'la gallina arcobaleno',a:4,b:5,t:720,m:2.1,gem:20}],
 f:[{n:'Pesca',tante:'Pesche',art:'la pesca',a:0,b:1,t:30,m:1.45,gem:3},{n:'Albicocca',tante:'Albicocche',art:"l'albicocca",a:0,b:2,t:75,m:1.45,gem:5},{n:'Pompelmo',tante:'Pompelmi',art:'il pompelmo',a:1,b:3,t:100,m:1.45,gem:8},{n:'Pera',tante:'Pere',art:'la pera',a:2,b:4,t:360,m:1.7,gem:12},{n:'Mango',tante:'Manghi',art:'il mango',a:3,b:5,t:600,m:1.9,gem:16},{n:'Frutto del drago',tante:'Frutti del drago',art:'il frutto del drago',a:4,b:5,t:900,m:2.1,gem:20}]};
const LISTE_M={o:COLTURE,s:PESCI,p:GALLINE,f:FRUTTA},prodM=(z,c)=>c>5?MUT[z][c-6]:LISTE_M[z][c],PARTE_M={s:'st',p:'po',f:'fr'};
// ok: sbloccate (per sempre); n: raccolte in tutto; lv: livelli in diamanti; pr: premio della zona completa ritirato; v: pagina già vista
const nuoveMut=()=>({v:0,pr:{o:0,s:0,p:0,f:0},...Object.fromEntries(['s','p','f'].map(z=>[z,{ok:[0,0,0,0,0,0],n:[0,0,0,0,0,0],lv:[0,0,0,0,0,0]}]))});
const datiM=(s,z)=>z=='o'?s.inc:s.mut[z],apertaM=(s,z,k)=>haIncroci(s)&&ZONE[z].unl(s)>MUT[z][k].b,prontaM=(s,z,k)=>!!datiM(s,z).ok[k]&&apertaM(s,z,k);
const sceltaM=(s,z)=>{if(z=='o')return sceltoI(s);const c=s[PARTE_M[z]].sel;return c>5?c-6:null};
const maeM=(s,z,k)=>z=='o'?maestriaI(s,k):({s:maestriaP,p:maestriaU,f:maestriaFr})[z](s,6+k),sogM=(z,k,i)=>z=='o'?sogliaI(k,i):({s:sogliaP,p:sogliaU,f:sogliaFr})[z](6+k,i),cntM=(s,z,k)=>z=='o'?s.inc.cnt[k]:s[PARTE_M[z]].cnt[6+k];
const durM=(s,z,k)=>z=='o'?durataI(s,k):ZONE[z].dur(s,6+k),costoM=(z,k)=>MUT[z][k].gem,costoLivM=(s,z,k)=>PERM.prod.costo(datiM(s,z).lv[k]);
const valoreM=(s,z,k)=>{if(z=='o')return valoreI(s,k);const K=MUT[z][k],Z=ZONE[z];let q=0;for(let c=0;c<Math.max(Z.unl(s),K.b+1);c++)q=Math.max(q,Z.val(s,c)/Math.max(RIF_M[z],Z.dur(s,c)+GESTO));q*=(Z.dur(s,6+k)+GESTO)*K.m;
 return Math.max(5,Math.round(q*(1+PIU_I*s.mut[z].lv[k])*PREMIO_I**maeM(s,z,k)*luceO(s,'m')))};
// due famiglie. Le prime tre sono frenetiche: valgono di più se raccolte col dito. Le ultime tre sono tranquille: valgono di più se le raccolgono gli aiutanti, anche a gioco chiuso
const MANO_M=[2,2.5,3],AIUTO_M={o:[1.65,1.9,2.1],s:[1.2,1.25,1.4],p:[1.2,1.25,1.4],f:[1.2,1.25,1.4]};
const bonusM=(z,c,mano)=>c<6?1:c<9?(mano?MANO_M[c-6]:1):mano?1:AIUTO_M[z][c-9];
// via: che cosa coltivano gli aiutanti a gioco chiuso, zona per zona (il numero della mutazione, null: quello che si sta coltivando)
const ATTIVA_Z={o:s=>{const k=sceltoI(s);return k==null?s.sel:6+k},s:s=>s.st.sel,p:s=>s.po.sel,f:s=>s.fr.sel},colViaZ=(s,z)=>{const k=s.via?.[z];return k!=null&&prontaM(s,z,k)?6+k:ATTIVA_Z[z](s)};
const ritmoVia=(s,z,c=colViaZ(s,z))=>z=='o'?c>5?ritmoOffI(s,c-6):ritmoOff(s,c):({s:ritmoOffP,p:ritmoOffU,f:ritmoOffFr})[z](s,c),valVia=(s,z,c=colViaZ(s,z))=>Math.round((c>5?valoreM(s,z,c-6):ZONE[z].val(s,c))*bonusM(z,c));
const PREMIO_Z=10,completaM=(s,z)=>datiM(s,z).ok.every(q=>q),premioM=(s,z)=>completaM(s,z)&&!s.mut.pr[z];
// alla fiera ogni mutazione vale più di qualsiasi prodotto normale. Quelle lente valgono di più, così al minuto si equivalgono
const PUNTI_MUT={o:[200,240,330,1500,2700,4000],s:[200,350,430,1750,3200,4500],p:[200,380,480,1750,2750,4000],f:[200,440,500,1800,2800,4200]},MANI_MUT=3;
const puntiM=(z,c)=>c<6?PUNTI_F[z][c]:PUNTI_MUT[z][c-6];
const mieM=(s,z)=>haIncroci(s)?MUT[z].map((m,k)=>k).filter(k=>datiM(s,z).ok[k]):[];
// ---------- osservatorio: sei pezzi, ognuno accende una costellazione che dà il 10% per sempre. Si paga solo giocando: ogni pezzo chiede dei traguardi
const PODERI_OSS=4,haOss=s=>s.runs>=PODERI_OSS,PIU_C=.1,nuovoOss=()=>({n:0,visto:false,f:0}); // n: pezzi costruiti; f: poderi fatti quando è stato completato
const COSE_O={runs:['Poderi completati',s=>s.runs],o:['Ortaggi raccolti',s=>somma(s.alb.o)+somma(s.inc.n)],s:['Pesci pescati',s=>somma(s.alb.s)+somma(s.mut.s.n)],p:['Uova raccolte',s=>somma(s.alb.p)+somma(s.mut.p.n)],f:['Frutti raccolti',s=>somma(s.alb.f)+somma(s.mut.f.n)],
 gig:['Pesci giganti presi',s=>s.alb.gig],ric:['Richieste consegnate',s=>s.mer.fatte],rar:['Rarità trovate',s=>trovatiR(s)],mut:['Mutazioni sbloccate',s=>['o','s','p','f'].reduce((t,z)=>t+somma(datiM(s,z).ok),0)],sfi:['Sfide vinte',s=>s.rec.v]};
const PEZZI_O=[{n:'Le fondamenta',c:'Carota',art:'la Carota',z:'o',su:'Ortaggi',q:{runs:5,o:2e4},g:'un orticello di carote'},{n:'La torre',c:'Pesce',art:'il Pesce',z:'s',su:'Pesci',q:{runs:6,s:5e3,gig:10},g:'un laghetto'},{n:'Il terrazzo',c:'Gallina',art:'la Gallina',z:'p',su:'Uova',q:{runs:7,p:2e3,ric:40},g:'lo steccato e una gallina',pl:1},{n:'La cupola',c:'Mela',art:'la Mela',z:'f',su:'Frutta',q:{runs:8,f:500,rar:40},g:'due meli',pl:1},{n:'Il telescopio',c:'Elica',art:"l'Elica",z:'m',su:'Mutazioni',q:{runs:10,mut:12,sfi:3},g:'i lampioncini',pl:1},{n:'La grande lente',c:'Stella',art:'la Grande Stella',z:'t',su:'Tutto',q:{runs:12,mut:18,rar:75},g:'le luci sul terrazzo',pl:1}];
// le mutazioni nascono dai prezzi dei due prodotti, che hanno già il bonus della zona e quello di tutto: a loro si aggiunge solo l'Elica
const luceO=(s,z)=>{const n=s.oss?.n||0;return(PEZZI_O.findIndex(p=>p.z==z)<n?1+PIU_C:1)*(z!='m'&&n>5?1+PIU_C:1)};
const vociO=s=>Object.entries(PEZZI_O[s.oss.n]?.q||{}).map(([k,q])=>({k,q,n:COSE_O[k][0],v:Math.min(q,COSE_O[k][1](s))})),prontoO=s=>haOss(s)&&s.oss.n<6&&vociO(s).every(o=>o.v>=o.q);
// ---------- album e obiettivi: contano tutta la storia della fattoria, anche dopo i prestigi. Ogni stella vale +1% su tutte le vendite
const haAlbum=s=>s.unl>3||s.runs>0,STELLE_ALBUM=[100,2000,20000],STELLE_PAGINA=3;
const pesoA={o:PESO,s:PESO_ST,p:PESO_PO,f:PESO_FR};
const sogliaA=(z,c,i)=>Math.max(i+1,Math.round(STELLE_ALBUM[i]*pesoA[z][c]));
const stelleA=(s,z,c)=>STELLE_ALBUM.filter((x,i)=>s.alb[z][c]>=sogliaA(z,c,i)).length;
const paginaPiena=(s,z)=>s.alb[z].every((x,c)=>stelleA(s,z,c)>0);
const somma=a=>a.reduce((x,y)=>x+y,0);
const OBIETTIVI=[
 {n:'Mani nella terra',d:'Ortaggi raccolti',v:s=>COSE_O.o[1](s),q:[500,5e3,5e4]},
 {n:'Pazienza sulla riva',d:'Pesci pescati',v:s=>COSE_O.s[1](s),q:[200,2e3,2e4]},
 {n:'Cestino pieno',d:'Uova raccolte',v:s=>COSE_O.p[1](s),q:[200,2e3,2e4]},
 {n:'Salvadanaio',d:'Monete guadagnate in tutto',v:s=>s.alb.mon+s.life,q:[1e6,1e10,1e13]},
 {n:'Buon vicinato',d:'Richieste consegnate',v:s=>s.mer.fatte,q:[10,60,250]},
 {n:'Si ricomincia',d:'Prestigi fatti',v:s=>s.runs,q:[1,5,15]},
 {n:'Un orto enorme',d:'Zolle in un solo podere',v:s=>s.alb.zolle,q:[8,16,24]},
 {n:'Acqua dolce',d:'Livello dello stagno',v:s=>s.alb.canne,q:[2,4,6]},
 {n:'Casa delle galline',d:'Livello del pollaio',v:s=>s.alb.nidi,q:[2,4,6]},
 {n:'Che bestione',d:'Pesci giganti',v:s=>s.alb.gig,q:[5,50,300]},
 {n:'Presa al volo',d:'Pesci presi appena abboccano',v:s=>s.alb.volo,q:[20,200,1500]},
 {n:'Luccica!',d:'Uova d\'oro trovate',v:s=>s.alb.oro,q:[5,50,300]},
 {n:'Amici animali',d:'Carezze agli aiutanti',v:s=>s.alb.cocc,q:[20,150,600]},
 {n:'Occhio attento',d:'Sorprese trovate',v:s=>s.alb.sorp,q:[5,40,200]},
 {n:'Una vita in campagna',d:'Giorni passati alla fattoria',v:s=>Math.floor(s.gioco/GIORNATA),q:[5,40,200]},
 {n:'Cassette piene',d:'Frutti raccolti',v:s=>COSE_O.f[1](s),q:[200,2e3,2e4]},
 {n:'Rami carichi',d:'Livello del frutteto',v:s=>s.alb.alberi,q:[2,4,6]},
 {n:'Dolce lavoro',d:'Vasetti di miele presi',v:s=>s.alb.miele,q:[10,100,600]}]; // nuovi obiettivi sempre in fondo: novità e premi salvati usano la posizione
const stelleO=(s,i)=>{const v=OBIETTIVI[i].v(s);return OBIETTIVI[i].q.filter(q=>v>=q).length};
const totO=s=>somma(OBIETTIVI.map((o,i)=>stelleO(s,i))),totA=s=>somma(LETTERE.map(z=>somma(s.alb[z].map((x,c)=>stelleA(s,z,c)))+(paginaPiena(s,z)?STELLE_PAGINA:0)));
// premi: un diamante per ogni stella di obiettivi e figurine, per ogni pagina completa e per ogni rarità trovata. alb.pre: quanti già ritirati, voce per voce
const stelleT=s=>totO(s)+totA(s),paginaS=(s,z)=>somma(s.alb[z].map((x,c)=>stelleA(s,z,c)))+(paginaPiena(s,z)?STELLE_PAGINA:0);
const guadagnati=(s,k)=>k[0]=='o'?stelleO(s,+k.slice(1)):k[0]=='a'?stelleA(s,k[1],+k[2]):k[0]=='g'?+paginaPiena(s,k[1]):k[0]=='r'?+(s.alb.r[k[1]][+k[2]][+k[3]-1]>0):0;
const dovuti=(s,k)=>Math.max(0,guadagnati(s,k)-(s.alb.pre[k]||0)),ritira=(s,k)=>{const n=dovuti(s,k);if(n)s.alb.pre[k]=guadagnati(s,k);return n}; // segna come ritirati e dice quanti: li accredita chi chiama
const CHIAVI_P=[...OBIETTIVI.map((o,i)=>'o'+i),...LETTERE.flatMap(z=>[...[0,1,2,3,4,5].flatMap(c=>['a'+z+c,...[1,2,3,4].map(q=>'r'+z+c+q)]),'g'+z]),...['i','t','u','v'].flatMap(z=>[0,1,2,3,4,5].flatMap(c=>[1,2,3,4].map(q=>'r'+z+c+q)))];
const STELLE_MAX=OBIETTIVI.length*3+LETTERE.length*(6*3+STELLE_PAGINA);
// ---------- prodotto del momento: a turno uno dei prodotti sbloccati si vende a più. Vale solo mentre si gioca
const MOMENTO=600,PIU_MOMENTO=1.5; // secondi di gioco, moltiplicatore delle partite salvate prima che fosse su misura
const moltM=(s,z,c)=>s.mom&&s.mom.z==z&&s.mom.c==c?s.mom.m||PIU_MOMENTO:1;
const haMomento=s=>s.unl>(s.runs?1:3); // dopo il primo prestigio bastano due ortaggi fra cui scegliere
// il moltiplicatore è su misura: rende sempre circa il 50% in più del prodotto migliore della zona, al ritmo di chi gioca (aiutanti più qualche tocco)
const VANTAGGIO=1.5,MAX_MOMENTO=4,AIUTI={o:s=>Math.min(s.up.racc,s.up.semi),s:s=>Math.min(s.st.up.lontra,s.st.up.rana)};
function resaM(s,z,c){const Z=ZONE[z],l=AIUTI[z]?.(s)||0;return Math.min(Z.posti(s)/(Z.dur(s,c)+1.5),l?1/passoAiuto(s,l)+.4:1)*Z.val(s,c)}
function moltiplicaM(s,z,c){let y=0;for(let j=0;j<ZONE[z].unl(s);j++)y=Math.max(y,resaM(s,z,j));return Math.max(2,Math.ceil(y/resaM(s,z,c)*VANTAGGIO*2-1e-6)/2)}
// mai quello di prima, mai quello che si sta già coltivando, mai uno troppo lento per finire in tempo o troppo debole
function scegliMomento(s,rnd=Math.random){const l=[],sel={o:s.sel,s:s.st.sel,p:s.po.sel,f:s.fr.sel},p=s.mom;
 for(const z in ZONE)for(let c=0;c<ZONE[z].unl(s);c++)if(c!=sel[z]&&ZONE[z].dur(s,c)<=MOMENTO/2&&!(p&&p.z==z&&p.c==c))l.push({z,c,m:moltiplicaM(s,z,c)});
 if(!l.length)return null;const b=l.filter(x=>x.m<=MAX_MOMENTO),q=b.length?b:[l.sort((a,b)=>a.m-b.m)[0]],x=q[Math.floor(rnd()*q.length)];return{...x,f:s.gioco+MOMENTO}}
// ---------- richieste del mercato: gli abitanti chiedono prodotti e pagano un premio in più. Nessuna scadenza
const haRichieste=s=>s.runs>0||s.mer.visto||s.unl>1&&s.house>2,postiR=s=>1+haStagno(s)+haPollaio(s);
const ATTESA_R=180,PREMIO_R=45,GEMMA_R=.12; // secondi di gioco prima della prossima (per posto), secondi di guadagno per prodotto, probabilità di un diamante
// zone: o orto, s stagno, p pollaio, f frutteto
const ZONE={o:{lista:COLTURE,unl:s=>s.unl,posti:s=>s.plots.length,dur:durata,val:prezzo},s:{lista:PESCI,unl:s=>haStagno(s)?s.st.unl:0,posti:s=>s.st.canne.length,dur:durataP,val:prezzoP},p:{lista:GALLINE,unl:s=>haPollaio(s)?s.po.unl:0,posti:s=>s.po.nidi.length,dur:durataU,val:prezzoU},f:{lista:FRUTTA,unl:s=>haFrutteto(s)?s.fr.unl:0,posti:s=>s.fr.alberi.length,dur:durataFr,val:prezzoFr}};
const ritmoR=(s,z,c)=>Math.min(ZONE[z].posti(s)/(ZONE[z].dur(s,c)+1.5),.8);
// guadagno al secondo di chi gioca con calma, col prodotto migliore di ogni zona. Contano anche raccolto doppio, pesci grandi e uova d'oro: così i premi non restano indietro a fine partita
const resaR=s=>{let t=0;for(const z in ZONE){let m=0;for(let c=0;c<ZONE[z].unl(s);c++)m=Math.max(m,ritmoR(s,z,c)*ZONE[z].val(s,c));t+=m*(z=='o'?(1+doppioO(s))*(1+(multCas(s)-1)/CASSA_N):z=='s'?mediaTaglia(s)*(1+pAmo(s)):z=='p'?mediaOro(s)*(1+pGem(s)):1+doppiaF(s)+quotaMiele(s))}return t*.5};
const premioR=(s,r)=>{const q=resaR(s)*PREMIO_R;return Math.ceil(r.p.reduce((a,p)=>a+Math.max(q,2*p.n*ZONE[p.z].val(s,p.c)),0))};
const completa=r=>!!r?.p&&r.p.every(p=>p.f>=p.n);
function nuovaRichiesta(s,rnd=Math.random){const usati=s.mer.r.flatMap(r=>r?.p?r.p.map(p=>p.z+p.c):[]),tutti=[];
 for(const z in ZONE)for(let c=0;c<ZONE[z].unl(s);c++)tutti.push({z,c,k:rnd()+(usati.includes(z+c)?5:0)});
 tutti.sort((a,b)=>a.k-b.k);const quanti=Math.min(tutti.length,s.mer.fatte<1?1:1+Math.floor(rnd()*postiR(s)*.999)),scelti=[];
 for(const t of tutti)if(scelti.length<quanti&&!scelti.some(x=>x.z==t.z))scelti.push(t); // prima un prodotto per zona
 for(const t of tutti)if(scelti.length<quanti&&!scelti.includes(t))scelti.push(t);
 const occupati=s.mer.r.map(r=>r?.v),liberi=[0,1,2,3,4].filter(v=>!occupati.includes(v));
 return{v:liberi[Math.floor(rnd()*liberi.length)],g:rnd()<GEMMA_R?1:0,p:scelti.map(({z,c})=>{let n=ritmoR(s,z,c)*60*(.7+rnd()*.6);n=n>10?Math.min(30,Math.round(n/5)*5):Math.max(ZONE[z].posti(s)>3?2:1,Math.round(n));return{z,c,n,f:0}})}}
// ---------- aiuti che può dare il tempo che fa
const EFFETTI={cresce:'Piante più veloci: +%',valO:'Valore degli ortaggi: +%',abbocca:'Pesca più veloce: +%',aiuti:'Aiutanti più veloci: +%',valS:'Valore dei pesci: +%',cova:'Uova più veloci: +%',tutto:'Tutto vale +%',rari:'Prodotti rari più frequenti: +%'};
const effetto=(s,e)=>{const m=effettoM(s);return m&&m[0]==e?m[1]:0};
const valeP=(s,z,c)=>Math.round((1+effetto(s,'val'+z.toUpperCase()))*(1+effetto(s,'tutto'))*(c!=null&&diStagione(s,z,c)?1+PIU_STAGIONE:1)*1e6)/1e6; // quanto valgono di più i prodotti di una zona
// ---------- meteo e stagioni: solo aiuti, mai danni, e solo mentre si gioca. Continuano dopo il prestigio
// ogni prodotto ha la sua stagione, in cui vale di più. t: quanto è frequente ogni tempo
const GIORNI_S=3,PIU_STAGIONE=.25,STAGIONI=[
 {k:'primavera',n:'Primavera',arriva:'È arrivata la primavera!',p:[['o',0],['o',3],['s',0],['s',2],['p',1],['f',0]],t:{sole:35,pioggia:40,vento:12,nebbia:5,temporale:8}},
 {k:'estate',n:'Estate',arriva:'È arrivata l\'estate!',p:[['o',1],['o',4],['s',1],['s',4],['p',0],['f',1]],t:{sole:55,pioggia:15,vento:10,temporale:20}},
 {k:'autunno',n:'Autunno',arriva:'È arrivato l\'autunno!',p:[['o',5],['s',3],['p',3],['p',4],['f',2],['f',5]],t:{sole:20,pioggia:30,vento:25,nebbia:25}},
 {k:'inverno',n:'Inverno',arriva:'È arrivato l\'inverno!',p:[['o',2],['s',5],['p',2],['p',5],['f',3],['f',4]],t:{sole:25,neve:50,vento:10,nebbia:15}}];
// e: effetto e quanto; se: quando serve a qualcosa; o: l'effetto finché non serve
const METEO={sole:{n:'Sole',e:['cova',.15],se:s=>haPollaio(s),o:['cresce',.1]},pioggia:{n:'Pioggia',e:['cresce',.15]},vento:{n:'Vento',e:['aiuti',.15],se:s=>s.up.racc+s.up.semi>0,o:['cresce',.1]},nebbia:{n:'Nebbia',e:['rari',.5]},
 temporale:{n:'Temporale',e:['abbocca',.2],se:s=>haStagno(s),o:['cresce',.15]},neve:{n:'Neve',e:['valS',.15],se:s=>haStagno(s),o:['valO',.1]},arcobaleno:{n:'Arcobaleno',e:['tutto',.2]}};
const TEMPO_M=[240,360],CASA_METEO=5,haMeteo=s=>s.house>=CASA_METEO||s.runs>0;
const nuovoMeteo=()=>({visto:false,g0:0,q:[]}); // g0: giorno della prima primavera; q: il tempo di adesso e le previsioni, ognuno con la sua fine
const giornoDi=t=>Math.floor(t/GIORNATA+1/3),inizioGiorno=g=>(g-1/3)*GIORNATA; // la partita comincia alle 8 del mattino, il giorno cambia a mezzanotte
const stagione=(s,t=s.gioco)=>s.met.visto?Math.floor(Math.max(0,giornoDi(t)-s.met.g0)/GIORNI_S)%4:1,fineStagione=(s,t=s.gioco)=>inizioGiorno(s.met.g0+(Math.floor(Math.max(0,giornoDi(t)-s.met.g0)/GIORNI_S)+1)*GIORNI_S);
const diStagione=(s,z,c)=>s.met.visto&&STAGIONI[stagione(s)].p.some(p=>p[0]==z&&p[1]==c);
const tempoOra=s=>s.met.visto&&s.met.q[0]?.m||'sole',effettoDi=(s,m)=>METEO[m].se&&!METEO[m].se(s)?METEO[m].o:METEO[m].e,effettoM=s=>s.met.visto&&s.met.q[0]?effettoDi(s,s.met.q[0].m):null;
const effettoMT=(s,m)=>{const [e,v]=effettoDi(s,m);return EFFETTI[e].replace('%',Math.round(v*100)+'%')};
// allunga le previsioni fino a quattro voci; mai due volte di fila lo stesso tempo. L'arcobaleno segue la pioggia, solo di giorno
function previsioni(s,rnd=Math.random){const q=s.met.q;while(q.length&&q[0].f<=s.gioco)q.shift();
 while(q.length<4){const da=q.length?q[q.length-1].f:s.gioco,p=q.length?q[q.length-1].m:s.met.u,fs=fineStagione(s,da),corta=fs-da<120,T=STAGIONI[stagione(s,corta?fs+1:da)].t,ora=(da/GIORNATA+1/12)%1;let m,d=TEMPO_M[0]+rnd()*(TEMPO_M[1]-TEMPO_M[0]);
  if((p=='pioggia'||p=='temporale')&&ora>.04&&ora<.42&&rnd()<.35){m='arcobaleno';d=150}
  else{const k=Object.keys(T).filter(x=>x!=p);let x=rnd()*k.reduce((a,b)=>a+T[b],0);m=k.find(b=>(x-=T[b])<0)||k[0]}
  let f=da+d;if(!corta&&f>fs)f=fs;q.push({m,f:Math.round(f)})}
 s.met.u=q[0].m}
// ---------- decorazioni: si comprano con le monete e restano per sempre. Ognuna fa valere tutto l'1% in più, anche se non è in mostra
// c: prezzo. I prezzi salgono di pari passo con i poderi: un paio di acquisti per ognuno
const DECORAZIONI={posta:{n:'Cassetta',c:5e6},aiuola:{n:'Aiuola',c:4e7},nano:{n:'Nanetto',c:2e8},gallo:{n:'Segnavento',c:8e8},spavento:{n:'Spauracchio',c:3e9},girandola:{n:'Girandola',c:8e9},lampione:{n:'Lampione',c:25e9},fieno:{n:'Balle di fieno',c:6e10},ombrellone:{n:'Ombrellone',c:15e10},
 pozzo:{n:'Pozzo',c:4e11},fenicottero:{n:'Fenicottero',c:1e12},blu:{n:'Blu',c:2e12,tetto:1},casetta:{n:'Casetta',c:4e12},fontana:{n:'Fontana',c:7e12},verde:{n:'Verde',c:12e12,tetto:1},faro:{n:'Faro',c:2e13},mulino:{n:'Mulino',c:4e13},viola:{n:'Viola',c:8e13,tetto:1}};
// posti fissi di ogni zona: in ognuno sta un oggetto solo. [x, y] del disegno, y è la base
const POSTI_D={orto:[['casa','Accanto alla casa',{fontana:[66,103],pozzo:[70,103],lampione:[80,104],spavento:[72,103]}],['alberi','Vicino agli alberi',{posta:[130,104],nano:[131,104],fieno:[116,104]}],['collina','Sulla collina',{mulino:[68,62]}],['cima','Sul tetto',{gallo:[26,48]}]],
 stagno:[['riva','Sulla riva',{ombrellone:[2,209],aiuola:[2,209],girandola:[8,209]}],['dietro','Dietro allo stagno',{fenicottero:[84,97],faro:[84,98],casetta:[84,97]}]],
 pollaio:[['aia','Davanti all\'aia',{girandola:[5,209],spavento:[2,209],aiuola:[1,209],nano:[8,209]}],['recinto','Dietro al recinto',{casetta:[96,92],pozzo:[92,96],fieno:[90,98]}]],
 frutteto:[['prato','Davanti agli alberi',{girandola:[5,209],spavento:[2,209],aiuola:[1,209],nano:[8,209]}],['muretto','Dietro al muretto',{casetta:[87,82],pozzo:[84,82],fieno:[82,82]}]]};
// la posizione segue il livello della zona: casa, stagno, pollaio e frutteto cambiano misura crescendo. Terzo valore: un disegno più stretto
const livZ=(s,z)=>z=='orto'?s.house:(z=='stagno'?s.st.canne:z=='pollaio'?s.po.nidi:s.fr.alberi).length;
function postoD(s,z,k){const n=livZ(s,z);let v;
 if(z=='orto'){v=n>11&&s.car?.resta>0?{fontana:[81,103],pozzo:[86,103],spavento:[83,103],lampione:[89,104],fieno:[128,104,'fienoS']}[k]:n>11?{fontana:[85,103],pozzo:[87,103],spavento:[87,103],lampione:[89,104],fieno:[128,104,'fienoS']}[k]:n<5?{fontana:[73,103],pozzo:[73,103],spavento:[74,103]}[k]:{fontana:[70,103]}[k];if(k=='mulino')v=[65,65]}
 if(z=='stagno')v={faro:n<2?[88,112]:n<4?[93,115]:n<5?[90,90]:n<6?[90,89]:[93,90],casetta:n<2?[89,112]:n<4?[94,115]:n<5?[90,90]:n<6?[90,89]:[93,90],fenicottero:n<2?[89,112]:n<4?[94,115]:n<5?[90,91]:n<6?[90,89]:[93,91]}[k];
 if(z=='pollaio')v=n<5?{casetta:[75,93],pozzo:[72,93],fieno:[70,93]}[k]:{casetta:[89,92],pozzo:[90,92],fieno:[90,92]}[k];
 if(z=='frutteto')v=n<5?{casetta:[76,92],pozzo:[73,92],fieno:[72,92]}[k]:n<6?{casetta:[113,92],pozzo:[110,92],fieno:[110,92]}[k]:{casetta:[87,81],pozzo:[84,81],fieno:[82,81]}[k];
 if(v)return v;for(const [,,L] of POSTI_D[z])if(L[k])return L[k]}
const CASA_DEC=7,haDec=s=>s.house>=CASA_DEC||s.runs>0,nuoveDec=()=>({visto:false,mie:[],viste:[],posti:{},tetto:'rosso'}),bellezza=s=>s.dec?s.dec.mie.length:0,TOT_DEC=Object.keys(DECORAZIONI).length;
// ---------- fiera del paese: ogni sabato e domenica una gara contro quattro abitanti. Contano solo i raccolti fatti a gioco aperto
// un raccolto dà punti in proporzione al tempo che ci mette: si può vincere con qualsiasi prodotto
const CASA_FIERA=6,haFiera=s=>s.house>=CASA_FIERA||s.runs>0,PUNTI_F={o:[1,2,5,14,38,110],s:[2,5,10,25,60,150],p:[3,9,20,50,75,150],f:[3,10,25,60,85,190]},PREMI_F=[8,5,3,1,1];
const GARE={orto:{n:'Gara dell\'orto',d:'Vince chi raccoglie più ortaggi',z:['o'],c:'Orto'},pesca:{n:'Gara di pesca',d:'Vince chi pesca di più',z:['s'],c:'Pesca'},tutto:{n:'Gran premio del podere',d:'Contano i prodotti di tutte le zone',z:['o','s','p','f'],c:'Podere'},uova:{n:'Sagra delle uova',d:'Vince chi raccoglie più uova',z:['p'],c:'Uova'},mani:{n:'Gara delle mani svelte',d:'Contano solo i raccolti fatti da te, non dagli aiutanti',z:['o','s','p','f'],c:'Mani svelte'}};
const nuovaFiera=()=>({visto:false,w:0,u:0,t:'',r:0,p:0,b:5,vi:0,pre:null,coppe:{},n:[0,0,0]}); // w: fiera in corso, u: ultima finita, r: ritmo di chi gioca, p: punti, b: posto migliore, pre: premio da ritirare
// il fine settimana di adesso o il prossimo: numero, inizio e fine
const sabato=t=>{const d=new Date(t),g=d.getDay(),k=g==0?-1:6-g,Y=d.getFullYear(),M=d.getMonth(),G=d.getDate()+k;return{w:Math.round((Date.UTC(Y,M,G)/864e5-2)/7),da:+new Date(Y,M,G),a:+new Date(Y,M,G+2)}};
const garaDi=(s,w)=>{const t=Object.keys(GARE)[w%5];return t=='pesca'&&!haStagno(s)?'mani':t=='uova'&&!haPollaio(s)?'tutto':t};
// punti al secondo di chi gioca con calma: gli avversari si regolano su questo. Il minimo evita gare regalate a chi ha appena cambiato podere
// chi ha delle mutazioni trova avversari più forti. Se a inizio podere non può ancora coltivarle conta la prima che torna disponibile
const ritmoF=(s,t)=>t=='mani'?.8*(GARE.mani.z.some(z=>mieM(s,z).some(k=>apertaM(s,z,k)))?2:1):GARE[t].z.reduce((q,z)=>{let m=0;for(let c=0;c<ZONE[z].unl(s);c++)m=Math.max(m,ritmoR(s,z,c)*PUNTI_F[z][c]);
 if(ZONE[z].unl(s))mieM(s,z).forEach((k,i)=>{if(!i||apertaM(s,z,k))m=Math.max(m,Math.min(Math.max(ZONE[z].posti(s),z=='o'?8:2)/(durM(s,z,k)+1.5),.8)*PUNTI_MUT[z][k])});
 return q+Math.max(m*(z=='o'?1+doppioO(s):z=='f'?1+doppiaF(s):1),z=='o'?s.runs?1.6:.9:t=='tutto'&&!m?0:.6)},0);
const FIERA_V=3,adattaF=s=>{const f=s.fie;if(f.w&&GARE[f.t]&&f.k!=FIERA_V){const r=ritmoF(s,f.t);f.p*=f.t=='mani'?1:r/f.r;f.r=f.t=='mani'?f.r:r}f.k=FIERA_V}; // una gara già cominciata con i punti vecchi passa ai nuovi senza cambiare posto
const semeF=(w,j)=>{const x=Math.sin(w*12.9898+j*78.233)*43758.5453;return x-Math.floor(x)},MINUTI_F=[9,20,34,50]; // minuti di gioco che servono per superare ognuno dei quattro
// i quattro abitanti in gara, con i punti a una certa parte della fiera (da 0 a 1). Partono con un piccolo vantaggio, così c'è subito qualcuno da rincorrere
function avversari(w,r,parte){const v=[0,1,2,3,4].filter(i=>i!=w%5).sort((a,b)=>semeF(w,a)-semeF(w,b));return v.map((v,j)=>({v,p:Math.round(r*60*MINUTI_F[j]*(.93+.14*semeF(w,j+9))*Math.min(1,.25+.75*parte*(.95+.2*semeF(w,j+20))))}))}
const postoF=(w,r,p,parte=1)=>1+avversari(w,r,parte).filter(a=>a.p>=p).length;
// ---------- premio giornaliero: sette regali di fila, poi si ricomincia. Saltare un giorno non fa perdere niente. Niente diamanti
// min: minuti di guadagno in monete; x2: secondi di guadagno doppio
const DONI=[{min:5},{x2:300},{min:10},{x2:600},{min:20},{x2:900},{min:45,x2:900}];
const haDono=s=>s.house>1||s.runs>0||s.don.n>0;
const moneteDono=(s,i)=>{const v=resaR(s)*60*(DONI[i].min||0),k=10**Math.max(0,Math.floor(Math.log10(v||1))-1);return v?Math.max(10,Math.round(v/k)*k):0}; // due cifre tonde
// ---------- i colossi dello stagno: ogni tanto passa un'ombra enorme. p: ogni quanto capita, vel: quanto si avvicina al secondo tenendo premuto,
// forza: quanto tende la lenza al secondo se si tiene premuto mentre si agita, min: minuti di guadagno
const CANNE_COL=3,haColossi=s=>haStagno(s)&&s.st.canne.length>=(s.col.sp?2:CANNE_COL), // chi l'ha già incontrato lo ritrova appena c'è abbastanza acqua
 ATTESA_COL=[480,840],DURATA_COL=45;
const COLOSSI=[{n:'Carpa imperiale',p:.4,kg:[18,40],vel:.15,forza:.9,min:1.5},{n:'Luccio corazzato',p:.3,kg:[25,55],vel:.14,forza:1.15,min:2},{n:'Siluro baffone',p:.2,kg:[60,130],vel:.13,forza:1.5,min:2.5},{n:'Storione del re',p:.1,kg:[120,260],vel:.12,forza:1.9,min:3.5}];
// la lotta: p quanto è vicino (1 = preso), te la tensione della lenza (1 = si spezza), umore calmo → avviso → strappo → calmo. facile: non si può perdere
const nuovaLotta=(i,facile)=>({i,p:.2,te:0,umore:'calmo',q:2.2,giu:false,facile});
function passoLotta(l,dt,caso=Math.random){const C=COLOSSI[l.i],st=l.umore=='strappo';
 if((l.q-=dt)<=0){if(l.umore=='calmo'){l.umore='avviso';l.q=.5}else if(l.umore=='avviso'){l.umore='strappo';l.q=1+caso()*.7}else{l.umore='calmo';l.q=1.9+caso()*1.2}}
 if(l.giu){l.p+=(st?.02:C.vel)*dt;l.te+=(st?C.forza*(l.facile?.7:1):.08)*dt}else{l.p-=(st?.05:.02)*dt;l.te-=.8*dt}
 l.te=Math.max(0,l.te);if(l.facile){l.te=Math.min(.97,l.te);l.p=Math.max(.12,l.p)}
 return l.p>=1?'preso':l.te>=1?'rotta':l.p<=0?'via':''}
const nuovoColosso=()=>({sp:0,g:0,t:90,n:[0,0,0,0],kg:[0,0,0,0]}); // t: secondi di gioco alla prossima ombra; sp: spiegazione (1 letta, 2 ombra toccata); g: prima pesca guidata fatta
const scegliColosso=(q=Math.random())=>{let i=0;while(i<3&&(q-=COLOSSI[i].p)>=0)i++;return i};
const premioColosso=(s,i)=>Math.max(100,Math.round(resaR(s)*60*COLOSSI[i].min));
// ---------- il mercante di passaggio: torna ogni tanto (tempo vero, anche a gioco chiuso) e si ferma qualche minuto di gioco. min: prezzo in minuti di guadagno
const CASA_MERC=3,haMerc=s=>s.house>=CASA_MERC||s.runs>0,PAUSA_M=[60,90],SOSTA_M=300; // minuti fra una visita e l'altra, secondi di sosta
const OFFERTE={dia:{min:12},doppio:{min:2.5,sec:300},rari:{min:2,q:12},voce:{min:5,m:2,sec:600,se:s=>haMomento(s)},baratto:{gem:1,min:10}};
const nuovoCarro=()=>({t:0,resta:0,off:[],sf:0,n:0,visto:0}); // t: quando torna, sf: semine fortunate rimaste, n: affari fatti
const tondoM=v=>{const k=10**Math.max(0,Math.floor(Math.log10(v||1))-1);return Math.max(50,Math.round(v/k)*k)};
const nuoveOfferte=(s,caso=Math.random)=>{const L=Object.keys(OFFERTE).filter(k=>!OFFERTE[k].se||OFFERTE[k].se(s));while(L.length>3)L.splice(Math.floor(caso()*L.length),1);return L.map(k=>({k,v:tondoM(resaR(s)*60*OFFERTE[k].min),ok:0}))};
// ---------- visitatori: cinque abitanti passano ogni tanto e chiedono una cosa da fare. Ogni volta un cuore; al quinto lasciano un ricordo. Niente bonus sui guadagni
// q: persona di turno (l'indice di ABITANTI, -1 nessuno), resta: secondi di sosta, t: secondi alla prossima visita, u: l'ultima persona, vi: già salutata,
// c: cuori, b: il conto quando ha chiesto (null: non ancora), ok: fatto e già detto, r: ricordo in mostra (0 non c'è, 1 sì, 2 tolto)
const SOSTA_V=600,PAUSA_V=[2400,3600],CUORI_V=5,GEMME_V=2,zeroV=v=>[v,v,v,v,v],nuovaVis=()=>({q:-1,resta:0,t:180,u:-1,vi:0,c:zeroV(0),b:zeroV(null),ok:zeroV(0),r:zeroV(0)});
const haVis=s=>s.runs>0||s.house>4,ZONA_V=['pollaio','orto','osservatorio','frutteto','stagno'];
const ciV=(s,i)=>({orto:true,stagno:haStagno(s)&&s.st.visto,pollaio:haPollaio(s)&&s.po.visto,frutteto:haFrutteto(s)&&s.fr.visto,osservatorio:haOss(s)&&s.oss.visto})[ZONA_V[i]];
const rariV=(s,...L)=>somma(L.map(k=>somma(s.alb.r[k].flat())));
const CONTI_V={o:s=>COSE_O.o[1](s),s:s=>COSE_O.s[1](s),p:s=>COSE_O.p[1](s),f:s=>COSE_O.f[1](s),ro:s=>rariV(s,'o','i'),rs:s=>rariV(s,'s','t'),rp:s=>rariV(s,'p','u'),rf:s=>rariV(s,'f','v'),rar:s=>rariV(s,'o','i','s','t','p','u','f','v'),volo:s=>s.alb.volo,gig:s=>s.alb.gig,oro:s=>s.alb.oro,miele:s=>s.alb.miele,cocc:s=>s.alb.cocc,sorp:s=>s.alb.sorp};
// per ogni cuore: [conto, quanti, cosa fare, che cosa racconta quando chiede, che cosa dice per ringraziare]
const STORIE_V=[
 [['oro',1,"Trova un uovo d'oro","Da giovane avevo una gallina, la Bianca. Un giorno fece un uovo d'oro e nessuno mi ha mai creduto. Me ne trovi uno?","Eccolo, brilla proprio come quello della Bianca! Allora non me l'ero sognato."],
  ['p',100,'Raccogli 100 uova','Domenica vengono a pranzo i nipoti, undici in tutto. Mi serve una montagna di uova per le tagliatelle!','Undici piatti vuoti e tre bis. Il più piccolo ha chiesto se può venire a vedere le galline.'],
  ['rp',4,'Raccogli 4 uova rare','La Bianca mi seguiva fino al cancello della scuola. Le sue uova avevano colori strani: ne hai di così?','Guarda che colori! Le ho messe sulla credenza, accanto alla foto della Bianca.'],
  ['oro',4,"Trova 4 uova d'oro","Ho deciso: a Natale regalo un uovo d'oro a ogni nipote grande. Sono quattro, e io ho gli occhi stanchi.",'Quattro uova e quattro nipoti. Adesso alla storia della Bianca ci credono anche loro.'],
  ['p',400,'Raccogli 400 uova',"Sto lavorando a maglia una cosa, ma è una sorpresa. Tu intanto bada alle galline, che d'inverno hanno freddo.","L'avevo cominciata per la Bianca, tanti anni fa. Ora ha di nuovo un collo da scaldare."]],
 [['ro',3,'Raccogli 3 ortaggi rari','Da piccolo impastavo il pane con mio nonno. Per la sua ricetta mi servono ortaggi speciali: me ne trovi tre?','Sono perfetti! Il nonno diceva che il segreto sta in quello che metti dentro.'],
  ['o',150,'Raccogli 150 ortaggi','Il forno del nonno era spento da vent\'anni. Ieri l\'ho riacceso! Adesso però devo riempirlo di focacce.','Tutto il paese ha sentito il profumo. C\'era la fila fino alla fontana!'],
  ['sorp',2,'Prendi 2 sorprese con i diamanti','Ho perso il quaderno delle ricette. Forse l\'ha preso la talpa! Se vedi qualche sorpresa in giro, guarda bene.','Il quaderno era sotto il sacco della farina. Però grazie: a cercare in due ci si diverte.'],
  ['ro',8,'Raccogli 8 ortaggi rari','Nel quaderno manca una pagina, proprio quella del pane del nonno. Devo fare un po\' di prove: mi aiuti?','Otto prove, sette mattoni e una pagnotta quasi giusta. Ci siamo vicini!'],
  ['o',600,'Raccogli 600 ortaggi','Ho capito che cosa mancava: gli ortaggi appena colti, tanti e di ogni tipo. Come faceva lui.','Ho rifatto il pane del nonno, con quello che mi hai portato. Il primo è per te: qui mi sento a casa.']],
 [['cocc',3,'Accarezza 3 volte gli animali','Ciao! Da grande voglio fare l\'astronauta oppure la veterinaria. Mi fai vedere come si accarezza un animale?','Hai visto come chiudeva gli occhi? Allora da grande faccio tutte e due le cose!'],
  ['sorp',2,'Prendi 2 sorprese con i diamanti','Ho visto una cosa che brillava nel prato! Secondo me è un pezzo di stella. Me la cerchi?','Non era una stella, ma brilla uguale. La tengo sotto il cuscino!'],
  ['rar',8,'Raccogli 8 prodotti rari','A scuola devo portare le cose più strane del mondo. Tu ne hai tantissime!','La maestra ha detto che non aveva mai visto niente di simile. Ho preso dieci!'],
  ['cocc',15,'Accarezza 15 volte gli animali','Ho contato le stelle: sono più di cento. E gli animali quante carezze hanno avuto oggi? Poche, dico io.','Quindici carezze! Adesso dormono tutti contenti, li ho visti.'],
  ['sorp',4,'Prendi 4 sorprese con i diamanti','Sto costruendo una cosa che vola, per arrivare più vicino alle stelle. Mi servono pezzi che brillano!','Vola! Vola altissimo! Lo lascio qui da te, così le stelle sanno dove abiti.']],
 [['miele',2,'Prendi 2 vasetti di miele','Queste api le conosco: le loro bisnonne stavano nel mio giardino. Mi fai assaggiare il miele?','Mmh, sa di fiori di melo. Proprio come quello di una volta.'],
  ['f',100,'Raccogli 100 frutti','Sabato faccio la marmellata nel pentolone grande. Quello grande davvero: ci stava dentro mio cugino.','Trentadue vasetti! E una macchia sul soffitto che non viene più via.'],
  ['rf',4,'Raccogli 4 frutti rari','Ho piantato il mio primo albero a sei anni, storto. Faceva frutti che non ho più rivisto. Qui magari ci sono.','Eccoli, sono proprio loro! Vedi, le cose storte a volte fanno i frutti migliori.'],
  ['miele',5,'Prendi 5 vasetti di miele','Sai che non mi siedo mai? Sempre qualcosa da fare. Il dottore dice miele e riposo. Cominciamo dal miele.','Il miele l\'ho finito. Per il riposo... ci sto lavorando.'],
  ['f',400,'Raccogli 400 frutti','Ultimo raccolto insieme, poi ti faccio vedere una cosa che ho intrecciato la sera davanti al camino.','L\'ho appesa ai tuoi alberi. Quando le gambe dicono basta, sdraiati e guarda le foglie.']],
 [['volo',5,'Prendi 5 pesci appena abboccano','Mia madre pescava senza guardare: sentiva il pesce dal filo. Tu quanto fai in fretta?','Che mani svelte! Mia madre ti voleva subito alla locanda.'],
  ['s',100,'Pesca 100 pesci','La locanda è piena e in cucina c\'è solo una cipolla. Salvami tu!','Zuppa per tutti! Un signore ha cantato in piedi sulla sedia.'],
  ['gig',2,'Pesca 2 pesci giganti','Sopra il camino c\'è un gancio vuoto. Mio padre diceva sempre: lì ci va il pesce più grande del lago.','Il gancio non regge, sono troppo grossi! Allora li ho disegnati sul muro.'],
  ['volo',15,'Prendi 15 pesci appena abboccano','La sera la mamma accendeva una luce sull\'acqua, per chi tornava tardi. Con quella luce si pescava benissimo.','Quindici al volo! Mentre pescavi mi è sembrato di vedere quella luce.'],
  ['rs',6,'Pesca 6 pesci rari','In soffitta ho trovato una cosa della mamma. È un po\' rotta: la aggiusto mentre tu peschi.','Funziona ancora. Lasciala sul lago: così chi torna tardi trova la strada.']]];
const SALUTI_V=['Passavo di qui e ho pensato ai nipoti: a te vogliono già bene. Prendi, è un pensierino.','Ho il forno acceso, ma un saluto te lo dovevo. Questo è per te!','Ho trovato una cosa che brilla! Te la regalo, io ne ho già tante.','Mi sono seduto, hai visto? Cinque minuti interi. Tieni, questo è per te.','Stasera la locanda è chiusa: volevo vedere il lago con calma. Ti ho portato una cosa.'];
const RICORDI_V=[['La sciarpa','Al collo di una gallina, nel pollaio.'],['Il pane caldo','Sul davanzale di casa, ancora fumante.'],["L'aquilone","Nel cielo dell'osservatorio."],["L'amaca",'Fra due alberi del frutteto.'],['La lanterna',"Galleggia sull'acqua dello stagno."]];
const chiestaV=(s,i)=>s.vis.c[i]<CUORI_V?STORIE_V[i][s.vis.c[i]]:null;
const fattiV=(s,i)=>{const Q=chiestaV(s,i),b=s.vis.b[i];return Q&&b!=null?Math.max(0,Math.min(Q[1],CONTI_V[Q[0]](s)-b)):0},prontaV=(s,i)=>{const Q=chiestaV(s,i);return !!Q&&s.vis.b[i]!=null&&fattiV(s,i)>=Q[1]};
// chi arriva: prima chi ha una promessa mantenuta, poi gli altri a caso, mai due volte di fila la stessa persona se c'è scelta
const prossimaV=(s,caso=Math.random)=>{const L=[0,1,2,3,4].filter(i=>ciV(s,i)),P=L.filter(i=>prontaV(s,i));let R=P.length?P:L.filter(i=>s.vis.c[i]<CUORI_V);if(!R.length||R.length==1&&!P.length&&R[0]==s.vis.u)R=L;if(R.length>1)R=R.filter(i=>i!=s.vis.u);return R.length?R[Math.floor(caso()*R.length)]:-1};
// ---------- feste di stagione: l'ultimo giorno di ogni stagione, da mezzanotte a mezzanotte. Un solo traguardo, il premio in diamanti e nessuna penalità per chi la salta
const FESTE=[{n:'Festa dei fiori',b:'Fiori',m:'È la festa dei fiori! Tocca qui.'},{n:'Festa del falò',b:'Falò',m:'È la festa del falò! Tocca qui.'},{n:'Festa della zucca',b:'Zucca',m:'È la festa della zucca! Tocca qui.'},{n:'Festa delle luci',b:'Luci',m:'È la festa delle luci! Tocca qui.'}],PREMIO_FES=2,PREMIO_ANNO=3,FES_MUT=2;
const nuoveFes=()=>({w:-1,k:0,q:0,n:0,f:0,r:0,vi:-1,a:0,ok:[0,0,0,0],tot:0}); // w: festa in corso (conta le stagioni), k: quale, q: di quanti prodotti, n: 1 se vale tutto, f: raccolti, r: premio ritirato, vi: ultima vista, a: anno, ok: riuscite quest'anno, tot: riuscite in tutto
const festaDi=s=>{if(!s.met.visto)return null;const d=Math.max(0,giornoDi(s.gioco)-s.met.g0),w=Math.floor(d/GIORNI_S);return d%GIORNI_S==GIORNI_S-1?{w,k:w%4,a:Math.floor(w/4)}:null},prossimaFes=s=>fineStagione(s)-(festaDi(s)?0:GIORNATA);
const LETTO_Z={o:s=>true,s:s=>haStagno(s),p:s=>haPollaio(s),f:s=>haFrutteto(s)};
// prodotti che contano: quelli della stagione. Un minuto e mezzo di meno e si può sempre finire: se di stagione ci sono solo prodotti lenti, vale tutto
const diFesta=(s,k)=>STAGIONI[k].p.filter(([z,c])=>LETTO_Z[z](s)&&c<ZONE[z].unl(s)),tuttiFesta=(s,k)=>!diFesta(s,k).some(([z,c])=>ZONE[z].dur(s,c)<=200);
const tuttoZ=s=>['o','s','p','f'].flatMap(z=>LETTO_Z[z](s)?Array.from({length:ZONE[z].unl(s)},(_,c)=>[z,c]):[]);
// le mutazioni contano se almeno uno dei due prodotti da cui nascono è di stagione, e valgono doppio
const mutFesta=(s,k,tutto)=>['o','s','p','f'].flatMap(z=>LETTO_Z[z](s)?mieM(s,z).filter(j=>apertaM(s,z,j)&&(tutto||STAGIONI[k].p.some(([a,c])=>a==z&&(c==MUT[z][j].a||c==MUT[z][j].b)))).map(j=>[z,6+j]):[]);
const valeFes=(s,z,c)=>{const f=s.fes;if(c>5)return mutFesta(s,f.k,f.n).some(p=>p[0]==z&&p[1]==c)?FES_MUT:0;return f.n||STAGIONI[f.k].p.some(p=>p[0]==z&&p[1]==c)?1:0};
// il traguardo segue la fattoria: circa quattro minuti di lavoro in una zona sola
const quantiFes=(s,k)=>{const L=tuttiFesta(s,k)?tuttoZ(s):diFesta(s,k),n=240*Math.max(...L.map(([z,c])=>ritmoR(s,z,c)));return Math.max(10,n<50?Math.round(n):Math.round(n/10)*10)};
if(typeof module!='undefined')module.exports={bonusM,MANO_M,AIUTO_M,colViaZ,ritmoVia,valVia,PUNTI_MUT,STORIE_V,CONTI_V,nuovaVis,prossimaV,prontaV,fattiV,haVis,ciV,PEZZI_O,COSE_O,haOss,luceO,vociO,prontoO,nuovoOss,MUT,prodM,nuoveMut,datiM,apertaM,prontaM,sceltaM,maeM,sogM,cntM,durM,costoM,costoLivM,valoreM,PREMIO_Z,completaM,premioM,puntiM,LETTERA_M,ZONA_M,CARATTERI,PODERI_SCELTA,proponiP,pd,INCROCI,haIncroci,apertoI,pronteI,sceltoI,durataI,valoreI,costoI,costoLivI,sogliaI,maestriaI,PIU_I,MAX_I,ritmoOffI,FRUTTA,FRUTTETI,COSTI_ALBERI,MAXALBERI,MIGLIORIE_FR,haFrutteto,PODERI_FRUTTETO,CASA_FRUTTETO,quotaMiele,voloApi,PIENA,costoLivFr,costoMigFr,prezzoFr,durataFr,ritmoOffFr,maestriaFr,sogliaFr,LETTERE,LETTERE_R,TOT_R,CON_ALBERO,FAMA,OFFERTE,tondoM,nuoveOfferte,haMerc,PAUSA_M,SOSTA_M,COLOSSI,premioColosso,scegliColosso,haColossi,nuovaLotta,passoLotta,ATTESA_COL,avversari,postoF,ritmoF,sabato,garaDi,PUNTI_F,GARE,dote,ram,ALBERO,RAMI,CIMA_R,doppioO,doppiaF,bonusVolo,pGigante,pOro,ciboMax,FRUTTI_R,costoRamo,maturaR,liberiR,spesiR,nuovoRam,passoAiuto,guadagnati,dovuti,ritira,CHIAVI_P,DECORAZIONI,POSTI_D,haDec,nuoveDec,bellezza,STAGIONI,METEO,GIORNI_S,PIU_STAGIONE,haMeteo,nuovoMeteo,stagione,fineStagione,diStagione,tempoOra,effettoDi,previsioni,effetto,valeP,FAMA,RESA,fama,RARI,FORTUNA_R,rarita,trovatiR,DONI,haDono,moneteDono,moltiplicaM,resaM,haAlbum,totO,totA,STELLE_MAX,OBIETTIVI,sogliaA,scegliMomento,moltM,haMomento,haRichieste,postiR,resaR,premioR,nuovaRichiesta,ATTESA_R,GALLINE,COSTI_NIDI,MIGLIORIE_PO,costoLivU,costoMigU,prezzoU,durataU,mediaOro,ritmoOffU,haPollaio,costoCasa,rincaro,CASA_STAGNO,PESCI,COSTI_CANNE,MIGLIORIE_ST,costoLivP,costoMigP,prezzoP,durataP,mediaTaglia,ritmoOffP,COLTURE,RIPARAZIONI,MIGLIORIE,MAXZOLLE,nuovo,costoZolla,costoLiv,costoMig,prezzo,durata,ogni,semiOro,ritmoOff,oreOff,oreS,quotaS,PERM,conBonus,oraT,quotaT};
