// Regole e prezzi del gioco: qui si regola la velocità della partita.
const COLTURE=[ // min/max: secondi di crescita, estratti a caso a ogni semina
 // resa per zolla al secondo: 0,25 - 0,82 - 1,4 - 2,4 - 4,2 - 9 (dal pomodoro in poi ogni coltura rende circa il doppio della precedente)
 {n:'Carota',min:3,max:5,v:1,sblocco:0},
 {n:'Pomodoro',art:'i pomodori',min:7,max:10,v:7,sblocco:30},
 {n:'Cavolo',art:'i cavoli',min:25,max:40,v:45,sblocco:250},
 {n:'Fragola',art:'le fragole',min:75,max:120,v:235,sblocco:5000},
 {n:'Mais',art:'il mais',min:210,max:330,v:1130,sblocco:3e5},
 {n:'Zucca',art:'le zucche',min:600,max:900,v:6800,sblocco:25e6}];
const RIPARAZIONI=[
 ['Rattoppa il tetto','Due assi chiudono i buchi: non piove più dentro.',35],
 ['Chiudi i buchi nei muri','Fuori il vento, dentro il caldo.',180],
 ['Metti i vetri','Via le assi, entra la luce.',1000],
 ['Aggiusta la porta','Finalmente si chiude.',8e3],
 ['Raddrizza la casa','Niente più muri storti.',4e4],
 ['Costruisci il camino','Un fuoco per l\'inverno.',2e5],
 ['Cambia il legno','Assi nuove per muri e tetto.',11e5],
 ['Tetto rosso','Tegole nuove, si vede da lontano.',6e6],
 ['Intonaca i muri','La casa cambia faccia.',35e6],
 ['Porta verde e infissi bianchi','I dettagli contano.',2e8],
 ['Fiori alle finestre','Un tocco di colore.',9e8],
 ['Costruisci una stanza in più','La casa è completa.',4e9]];
// a ogni nuovo podere la casa costa di più: semi d'oro, stelle e diamanti si accumulano e così ogni partita resta sulle 3 ore.
// Dal quarto podere rincarano di più le prime riparazioni: le ultime non restano una lunga attesa.
// eco: versione dei prezzi. Un podere cominciato prima (eco 0) tiene i suoi fino al prestigio
const RINCARO={2:[1.4,1.1],3:[2.4,.92],4:[2.4,.9,1.25],5:[2.4,.93,1.3]}; // 5: con le decorazioni // 4: con meteo e stagioni, che fanno guadagnare circa un decimo in più
const rincaro=(runs,h,eco=5)=>{const x=Math.max(0,runs-2),[k,p,m=1]=RINCARO[eco];return(runs?m:1)*(1+runs)**3*(1+k*x)**p*(1+x)**(1.3*(11-h)/11)},tondo=v=>{const k=10**Math.max(0,Math.floor(Math.log10(v))-2);return Math.round(v/k)*k}; // tre cifre
const costoCasa=s=>(s.eco?tondo(RIPARAZIONI[s.house][2]*rincaro(s.runs,s.house,s.eco)):RIPARAZIONI[s.house][2]*(1+s.runs)**3*(1+.45*Math.max(0,s.runs-3)));
// le zone si aiutano: allargare lo stagno fa valere di più gli ortaggi, allargare il pollaio ortaggi e pesci. Così nessuna zona diventa inutile
const FAMA={canna:.3,nido:.8,nidoPesci:.25};
const fama=(z,canne,nidi)=>z=='o'?(1+FAMA.canna*(canne-1))*(1+FAMA.nido*(nidi-1)):1+FAMA.nidoPesci*(nidi-1),famaS=(s,z)=>fama(z,s.st.canne.length,s.po.nidi.length);
const oraAiuto=l=>(l?`1 ogni ${tempoAiuto(l)}`:'non attivo')+(l<10?` (poi ${tempoAiuto(l+1)})`:'');
// guadagno a gioco chiuso: ore massime per livello (0 = non attivo) e quota del ritmo degli aiutanti, sempre ben sotto a chi gioca
const ORE=[0,.25,.5,1,1.5,2];
const oraT=h=>{const m=Math.round(h*60);return m?[m>=60?(m/60|0)+' h':'',m%60?m%60+' min':''].filter(Boolean).join(' ').replace(/ /g,'\u00a0'):'non attivo'};
const oreOff=l=>ORE[l],quotaOff=l=>(250+55*l)/1000,quotaT=q=>(Math.round(q*1e3)/10+'').replace('.',',')+'%'; // da 25% a 80% in 10 livelli
// potenziamenti permanenti, pagati in diamanti: si sommano a quelli comprati con le monete e restano dopo il prestigio
const PERM={
 guad:{n:'Guadagno offline',max:10,passo:.02,costo:l=>5+2*l},  // da 80% a 100%
 tempo:{n:'Tempo offline',max:10,passo:.1,costo:l=>5+2*l},     // 6 minuti a livello: da 2 a 3 ore
 fortuna:{n:'Mano fortunata',max:10,passo:.1,costo:l=>10+3*l}, // rarità più probabili, in tutte le zone: al massimo il doppio
 cinque:{n:'Raccolto fortunato',max:10,passo:.01,costo:l=>8+3*l}, // probabilità che una pianta renda 5 volte tanto
 pesca5:{n:'Pesca fortunata',max:10,passo:.01,costo:l=>8+3*l}, // lo stesso per i pesci
 prod:{max:20,passo:.05,costo:l=>2+(l>>1)}};                   // +5% a livello su un ortaggio o un pesce, fino a +100%
// animali speciali, uno per zona: si sbloccano con i diamanti (primo) e poi si potenziano. Restano dopo il prestigio
const costoAn=primo=>l=>l?8+4*l:primo;
const SPECIALI={riccio:{n:'Riccio annaffiatore',max:10,passo:.05,costo:costoAn(20)},   // piante più veloci
 tarta:{n:'Tartaruga cercatesori',max:10,passo:.05,costo:costoAn(30)},                 // tesori in proporzione al pescato
 gatto:{n:'Gattino portafortuna',max:10,passo:.02,costo:costoAn(50)}};                 // più uova d'oro
const CASA_PUB=5,haPub=s=>s.house>=CASA_PUB||s.runs>0; // da quando si possono guardare le pubblicità
const nuoviPerm=()=>({cinque:0,fortuna:0,pesca5:0,riccio:0,tarta:0,gatto:0,guad:0,tempo:0,col:[0,0,0,0,0,0],pes:[0,0,0,0,0,0],uov:[0,0,0,0,0,0]});
const quotaS=(s,l=s.up.guad)=>quotaOff(l)+PERM.guad.passo*s.perm.guad,oreS=(s,l=s.up.tempo)=>oreOff(l)+PERM.tempo.passo*s.perm.tempo;
// sotto le 100 monete il bonus si calcola al centesimo, così ogni livello si sente anche sui prodotti che valgono poco
// st = stelle dell'album e degli obiettivi: +1% ciascuna
const conBonus=(v,l,st=0)=>{const x=v*(1+PERM.prod.passo*l)*(1+st/100);return !l&&!st?v:x<100?Math.round(x*100)/100:Math.ceil(x-1e-6)};
const MIGLIORIE={
 conc:{n:'Concime',d:'+6% a livello',ora:l=>`Crescita +${6*l}%`,c:25,k:3.9,max:12},
 zappa:{n:'Zappa affilata',d:'+4% a livello',ora:l=>`Raccolto doppio ${4*l}%`,c:40,k:3.2,max:15},
 racc:{n:'Marmotta raccoglitrice',d:'Raccoglie le piante pronte',ora:oraAiuto,c:700,k:5.5,max:10},
 semi:{n:'Coniglietto seminatore',d:'Risemina le zolle vuote',ora:oraAiuto,c:1500,k:5.5,max:10},
 tempo:{off:1,n:'Tempo offline',d:'Durata del lavoro a gioco chiuso',c:600,k:15,max:5,ora:(l,s)=>(oreS(s,l)?'fino a ':'')+oraT(oreS(s,l))+(l<5?` (poi ${oraT(oreS(s,l+1))})`:'')},
 guad:{off:1,n:'Guadagno offline',d:'Rispetto a quando giochi',c:2500,k:5.7,max:10,ora:(l,s)=>quotaT(quotaS(s,l))+(l<10?` (poi ${quotaT(quotaS(s,l+1))})`:'')}};
const tempoAiuto=l=>(''+ogni(l)).replace('.',',')+'\u00a0s';
const GIORNATA=840; // secondi di gioco per un giorno intero (14 minuti): un'ora del gioco dura 35 secondi
const COSTO_VECCHIO_CARRETTO=4000; // rimborso a chi l'aveva comprato quando era un miglioramento
const haCarretto=s=>s.runs>0; // ricompensa del primo nuovo podere
const MAXZOLLE=24,TRAGUARDI=[10,60,300,1500,6000,25e3,1e5];
const nuovoStagno=()=>({visto:false,canne:[null],sel:0,unl:1,lv:[0,0,0,0,0,0],cnt:[0,0,0,0,0,0],cesto:0,perla:0,up:{esca:0,lenza:0,muli:0,lontra:0,rana:0}});
const nuovoPollaio=()=>({visto:false,nidi:[null],sel:0,unl:1,lv:[0,0,0,0,0,0],cnt:[0,0,0,0,0,0],cibo:90,cesto:0,up:{grano:0,mangia:0,oro:0,cane:0,maiale:0}});
// ---------- rarità: 0 comune, 1 raro, 2 epico, 3 leggendario, 4 mistico. p: probabilità, m: quanto vale in più, min: minuti di guadagno in regalo la prima volta
const RARI=[{n:'Comune',p:0,m:1,min:0},{n:'Raro',p:1/30,m:2,min:1},{n:'Epico',p:1/150,m:5,min:3},{n:'Leggendario',p:1/800,m:15,min:10},{n:'Mistico',p:1/5000,m:50,min:30}];
const FORTUNA_R=[1,1,1.2,1.4,1.7,2]; // chi cresce piano si raccoglie meno spesso: più fortuna per compensare
const rarita=(c,x=Math.random(),l=0)=>{for(let i=4;i;i--){const p=RARI[i].p*FORTUNA_R[c]*(1+PERM.fortuna.passo*l);if(x<p)return i;x-=p}return 0};
const vuotoR=()=>[0,1,2,3,4,5].map(()=>[0,0,0,0]); // quanti trovati di ogni rarità, per ogni prodotto
const trovatiR=(s,z)=>(z?[z]:['o','s','p']).reduce((t,k)=>t+s.alb.r[k].flat().filter(v=>v).length,0);
const nuovoAlbum=()=>({visto:false,nu:[],pre:{},o:[0,0,0,0,0,0],s:[0,0,0,0,0,0],p:[0,0,0,0,0,0],mon:0,zolle:1,canne:0,nidi:0,gig:0,volo:0,oro:0,cocc:0,sorp:0,r:{o:vuotoR(),s:vuotoR(),p:vuotoR()}});
const nuovo=(name='')=>({v:1,eco:5,name,coins:0,life:0,plots:[null],sel:0,unl:1,lv:[0,0,0,0,0,0],cnt:[0,0,0,0,0,0],bag:[0,0,0,0,0,0],house:0,up:{conc:0,zappa:0,racc:0,semi:0,tempo:0,guad:0},gold:0,runs:0,gemme:0,perm:nuoviPerm(),doppio:0,evento:120,pub:{g:'',n:0},st:nuovoStagno(),po:nuovoPollaio(),mer:{visto:false,fatte:0,r:[]},mom:null,alb:nuovoAlbum(),cuc:nuovaCucina(),met:nuovoMeteo(),dec:nuoveDec(),stelle:0,guida:false,gdia:false,don:{g:0,n:0},pres:{g:'',n:0},primo:0,mute:false,musica:true,gioco:0,gg:GIORNATA,t:0});
// i primi acquisti restano facili; dopo la soglia ogni passo costa un po' di più del precedente
const salita=(l,da,k)=>k**Math.max(0,l-da);
const costoZolla=n=>Math.round(5*2**(n-1)*salita(n,6,1.06));
const SCONTO=[1,1,.8,.6,.45,.35]; // livelli meno cari, in proporzione, per le colture lente
const costoLiv=(s,c)=>Math.round(COLTURE[c].v*8*SCONTO[c]*1.6**s.lv[c]*salita(s.lv[c],5,1.05));
const costoMig=(s,k)=>Math.round(MIGLIORIE[k].c*MIGLIORIE[k].k**s.up[k]*salita(s.up[k],2,1.1));
const PESO=[1,.7,.25,.09,.035,.014]; // le colture lente raggiungono prima i traguardi
const soglia=(c,i)=>Math.max(i+1,Math.round(TRAGUARDI[i]*PESO[c]));
const maestria=(s,c)=>TRAGUARDI.filter((x,i)=>s.cnt[c]>=soglia(c,i)).length;
// carota: +0,5 monete per ognuno dei primi 10 livelli, poi +0,3; le altre +30% del valore base
const base=(s,c)=>{const l=s.lv[c];return c?COLTURE[c].v*(1+.3*l):1+.5*Math.min(l,10)+.3*Math.max(0,l-10)};
// prezzi a passi esatti (mezza moneta per la carota, intera per le altre): prezzo x quantità è uguale al totale mostrato
const proprio=(s,c)=>base(s,c)*1.5**maestria(s,c)*1.2**s.house*(1+.1*s.gold)*famaS(s,'o');
const prezzo=(s,c)=>{const p=c?1:2;return conBonus(Math.ceil((proprio(s,c)+traino(s,'o',c))*p-1e-9)/p,s.perm.col[c],s.stelle+bellezza(s))};
// traino: i prodotti veloci prendono una parte del valore di quelli più lenti già sbloccati, così conviene tornare a raccoglierli.
// Il conto è fatto su chi raccoglie a buon ritmo (RITMO_MANO prodotti al secondo): con i soli aiutanti i più veloci rendono meno.
// Cresce coi livelli (+2%) e coi traguardi (+10%). All'inizio della partita non c'è
const RITMO_MANO={o:1.2,s:1,p:1},QUOTA={o:[.5,.5,.38,.34,.3],s:[.4,.4,.36,.34,.3],p:[.4,.4,.36,.34,.3]},AVVIO={o:[0,0,0,.4,.8,1,1],s:[0,0,.5,.8,1,1,1],p:[0,0,.5,.8,1,1,1]};
function traino(s,z,c){const [L,n,unl,lv,vel,val,m]=z=='o'?[COLTURE,s.plots.length,s.unl,s.lv,velocita,proprio,maestria]:z=='s'?[PESCI,s.st.canne.length,s.st.unl,s.st.lv,velocitaP,proprioP,maestriaP]:[GALLINE,s.po.nidi.length,s.po.unl,s.po.lv,velocitaU,proprioU,maestriaU];
 const a=AVVIO[z][unl];if(!a||c>=unl-1)return 0;const v=vel(s),al=j=>Math.min(n/((L[j].min+L[j].max)/2*v+1.2),RITMO_MANO[z]);let y=0;for(let j=c+1;j<unl;j++)y=Math.max(y,al(j)*val(s,j));
 return a*QUOTA[z][c]*(1+.02*lv[c])*(1+.1*m(s,c))*y/al(c)}
const velocita=s=>1/((1+.06*s.up.conc)*(1+SPECIALI.riccio.passo*(s.perm?.riccio||0))); // +6% di velocità per livello: al livello 4 è +24%
const durata=(s,c,r=Math.random())=>(COLTURE[c].min+(COLTURE[c].max-COLTURE[c].min)*r)*velocita(s);
const ogni=l=>Math.round(80*.8**(l-1))/10; // secondi fra un gesto e l'altro degli aiutanti
// raccolti al secondo a gioco chiuso, con la semente scelta: servono tutti e due gli aiutanti
const ritmoOff=s=>s.up.racc&&s.up.semi?quotaS(s)*(1+.04*s.up.zappa)*Math.min(s.plots.length/(durata(s,s.sel,.5)+1),1/ogni(Math.min(s.up.racc,s.up.semi))):0;
const semiOro=s=>Math.floor((s.life/8e7)**.45+1e-9),monetePerSemi=n=>8e7*n**(1/.45);
// ---------- diamanti: arrivano da eventi a sorpresa, pubblicità, acquisti e, una volta sola, da obiettivi, album e rarità; il prestigio non li tocca
const EVENTO=[300,600],DURATA_EVENTO=22; // secondi di gioco fra una sorpresa e l'altra, e quanto resta sullo schermo
const premioEvento=(x=Math.random())=>x<.7?1:x<.95?2:5;
const PUBBLICITA={premio:2,alGiorno:5,secondi:5},PACCHETTI=[50,150,500],NEGOZIO=false; // NEGOZIO: diventa true quando i diamanti si potranno comprare davvero
const USI={lampo:{n:'Raccolto lampo',c:8},doppio:{n:'Guadagno doppio',c:8,sec:600},salto:{n:'Salto nel tempo',c:20,sec:1800}};
// quanto renderebbero gli aiutanti a ritmo pieno in un certo tempo
const resaAiutanti=(s,sec)=>{const q=quotaS(s);return Math.floor(ritmoOff(s)/q*sec)*prezzo(s,s.sel)+Math.floor(ritmoOffP(s)/q*sec)*prezzoP(s,s.st.sel)+(haPollaio(s)?Math.floor(ritmoOffU(s)/q*sec)*prezzoU(s,s.po.sel):0)};
// ---------- stagno: si apre con la settima riparazione della casa. I pesci lenti rendono di più per canna, ma vanno sbloccati e migliorati
const CASA_STAGNO=7,haStagno=s=>s.house>=CASA_STAGNO;
const PESCI=[
 {n:'Alborella',art:'le alborelle',min:6,max:10,v:200,sblocco:0},
 {n:'Carpa',art:'le carpe',min:15,max:25,v:700,sblocco:25e4},
 {n:'Trota',art:'le trote',min:38,max:62,v:2500,sblocco:2e6},
 {n:'Luccio',art:'i lucci',min:95,max:155,v:9000,sblocco:12e6},
 {n:'Pesce gatto',art:'i pesci gatto',min:230,max:370,v:5e4,sblocco:7e7},
 {n:'Storione dorato',art:'gli storioni dorati',min:600,max:900,v:35e4,sblocco:22e7}];
const FINESTRA=1.5; // secondi dall'abbocco per la presa al volo
// ogni ampliamento allarga lo stagno e aggiunge una postazione con la sua canna; il livello è il numero di canne
const STAGNI=[
 {n:'Pozza fangosa'},
 {n:'Stagnetto pulito',fai:'Ripulisci la pozza',d:'Via il fango: acqua limpida, recinto riparato, un cartello e la seconda canna.'},
 {n:'Stagno fiorito',fai:'Scava verso destra',d:'Arrivano ninfee, cespugli fioriti, tulipani e la terza canna.'},
 {n:'Stagno con canneto',fai:'Allarga verso le colline',d:'Più acqua, canne palustri, una barchetta e la quarta canna da pesca.'},
 {n:'Laghetto di pietra',fai:'Costruisci la riva di pietra',d:'Una riva di pietra, due lanterne e la quinta canna.'},
 {n:'Lago della cascata',fai:'Fai arrivare la cascata',d:'Una grande cascata con l\'arcobaleno e la sesta canna.'}];
const COSTI_CANNE=[0,1e5,6e5,3e6,15e6,8e7],MAXCANNE=6;
const MIGLIORIE_ST={
 esca:{n:'Esca profumata',d:'+6% a livello',ora:l=>`Abboccano +${6*l}%`,c:6e4,k:3,max:12},
 lenza:{n:'Lenza robusta',d:'Valgono 2 e 5 volte tanto',ora:l=>`${15+3*l}% grandi, ${3+l}% giganti`,c:9e4,k:3.2,max:10},
 muli:{n:'Mulinello veloce',d:'+10% a livello',ora:l=>`+${50+10*l}% se tiri subito`,c:5e4,k:2.8,max:10},
 lontra:{n:'Lontra pescatrice',d:'Tira su i pesci',ora:oraAiuto,c:25e4,k:3.6,max:10},
 rana:{n:'Ranocchio lanciatore',d:'Rilancia le lenze vuote',ora:oraAiuto,c:4e5,k:3.6,max:10}};
const PESO_ST=[1,.5,.22,.09,.036,.015];
const sogliaP=(c,i)=>Math.max(i+1,Math.round(TRAGUARDI[i]*PESO_ST[c]));
const maestriaP=(s,c)=>TRAGUARDI.filter((x,i)=>s.st.cnt[c]>=sogliaP(c,i)).length;
const costoLivP=(s,c)=>Math.round(PESCI[c].v*8*SCONTO[c]*1.6**s.st.lv[c]*salita(s.st.lv[c],5,1.07));
const costoMigP=(s,k)=>Math.round(MIGLIORIE_ST[k].c*MIGLIORIE_ST[k].k**s.st.up[k]*salita(s.st.up[k],2,1.1));
const proprioP=(s,c)=>PESCI[c].v*(1+.3*s.st.lv[c])*1.5**maestriaP(s,c)*1.2**s.house*(1+.1*s.gold)*famaS(s,'s');
const prezzoP=(s,c)=>conBonus(Math.ceil(proprioP(s,c)+traino(s,'s',c)-1e-6),s.perm.pes[c],s.stelle+bellezza(s));
const velocitaP=s=>1/(1+.06*s.st.up.esca);
const durataP=(s,c,r=Math.random())=>(PESCI[c].min+(PESCI[c].max-PESCI[c].min)*r)*velocitaP(s);
const pGigante=s=>.03+.01*s.st.up.lenza,pGrande=s=>.15+.03*s.st.up.lenza,mediaTaglia=s=>1+pGrande(s)+4*pGigante(s);
const taglia=(s,r=Math.random())=>r<pGigante(s)?5:r<pGigante(s)+pGrande(s)?2:1;
const bonusVolo=s=>1.5+.1*s.st.up.muli;
// pesci al secondo a gioco chiuso: servono lontra e ranocchio
const ritmoOffP=s=>haStagno(s)&&s.st.up.lontra&&s.st.up.rana?quotaS(s)*Math.min(s.st.canne.length/(durataP(s,s.st.sel,.5)+1),1/ogni(Math.min(s.st.up.lontra,s.st.up.rana))):0;
// ---------- pollaio: terza zona, si apre dopo qualche prestigio quando la casa è quasi finita. Le galline depongono da sole
const PODERI_POLLAIO=3,CASA_POLLAIO=9,haPollaio=s=>s.runs>=PODERI_POLLAIO&&s.house>=CASA_POLLAIO;
const GALLINE=[
 {n:'Gallina bianca',uovo:'Uova bianche',min:10,max:16,v:1e4,sblocco:0},
 {n:'Gallina rossa',uovo:'Uova rosate',min:30,max:45,v:36e3,sblocco:5e8},
 {n:'Gallina azzurra',uovo:'Uova azzurre',min:75,max:110,v:11e4,sblocco:3e9},
 {n:'Gallina nera',uovo:'Uova al cioccolato',min:200,max:300,v:36e4,sblocco:15e9},
 {n:'Gallina padovana',uovo:'Uova a pois',min:320,max:440,v:8e5,sblocco:6e10},
 {n:'Gallina dorata',uovo:'Uova d\'oro',min:700,max:900,v:29e5,sblocco:22e10}];
const MAXUOVA=3; // uova che aspettano in un nido: poi la gallina si ferma
const POLLAI=[
 {n:'Pollaio abbandonato'},
 {n:'Pollaio riparato',fai:'Ripara il tetto',d:'Assi nuove, niente più buchi e il secondo nido.'},
 {n:'Pollaio rosso',fai:'Dipingi le pareti',d:'Una bella mano di rosso e il terzo nido.'},
 {n:'Pollaio recintato',fai:'Costruisci il recinto',d:'Un recinto bianco tutto intorno e il quarto nido.'},
 {n:'Grande pollaio',fai:'Allarga il pollaio',d:'Un\'ala nuova, balle di fieno e il quinto nido.'},
 {n:'Pollaio reale',fai:'Costruisci la torretta',d:'La torretta con il galletto segnavento e il sesto nido.'}];
const COSTI_NIDI=[0,3e8,2e9,1e10,4e10,15e10],MAXNIDI=6;
const ciboMax=s=>90+30*s.po.up.mangia,VERSATA=4; // secondi di mangime nella mangiatoia; quanti ne aggiunge il maialino a ogni gesto
const MIGLIORIE_PO={
 grano:{n:'Mangime ricco',d:'+6% a livello',ora:l=>`Velocità +${6*l}%`,c:15e7,k:2.2,max:12},
 mangia:{n:'Mangiatoia grande',d:'Si svuota più tardi',ora:l=>`Dura ${90+30*l}\u00a0s`,c:1e8,k:2,max:10},
 oro:{n:'Paglia dorata',d:'L\'uovo d\'oro vale 5 volte',ora:l=>`${5+2*l}% uova d'oro`,c:2e8,k:2.3,max:10},
 cane:{n:'Cagnolino raccoglitore',d:'Raccoglie le uova',ora:oraAiuto,c:4e8,k:2.4,max:10},
 maiale:{n:'Maialino del mangime',d:'Riempie la mangiatoia',ora:oraAiuto,c:4e8,k:2.4,max:10}};
const PESO_PO=[1,.4,.17,.065,.042,.02];
const sogliaU=(c,i)=>Math.max(i+1,Math.round(TRAGUARDI[i]*PESO_PO[c]));
const maestriaU=(s,c)=>TRAGUARDI.filter((x,i)=>s.po.cnt[c]>=sogliaU(c,i)).length;
const costoLivU=(s,c)=>Math.round(GALLINE[c].v*2000*SCONTO[c]*1.6**s.po.lv[c]*salita(s.po.lv[c],5,1.07));
const costoMigU=(s,k)=>Math.round(MIGLIORIE_PO[k].c*MIGLIORIE_PO[k].k**s.po.up[k]*salita(s.po.up[k],2,1.1));
const proprioU=(s,c)=>GALLINE[c].v*(1+.3*s.po.lv[c])*1.5**maestriaU(s,c)*1.2**s.house*(1+.1*s.gold);
const prezzoU=(s,c)=>conBonus(Math.ceil(proprioU(s,c)+traino(s,'p',c)-1e-6),s.perm.uov[c],s.stelle+bellezza(s));
const velocitaU=s=>1/(1+.06*s.po.up.grano);
const durataU=(s,c,r=Math.random())=>(GALLINE[c].min+(GALLINE[c].max-GALLINE[c].min)*r)*velocitaU(s);
const pOro=s=>.05+.02*s.po.up.oro+SPECIALI.gatto.passo*(s.perm?.gatto||0),mediaOro=s=>1+4*pOro(s);
// uova al secondo a gioco chiuso: servono cagnolino e maialino
const ritmoOffU=s=>haPollaio(s)&&s.po.up.cane&&s.po.up.maiale?quotaS(s)*Math.min(s.po.nidi.length/(durataU(s,s.po.sel,.5)+1),1/ogni(Math.min(s.po.up.cane,s.po.up.maiale))):0;
// ---------- album e obiettivi: contano tutta la storia della fattoria, anche dopo i prestigi. Ogni stella vale +1% su tutte le vendite
const haAlbum=s=>s.unl>3||s.runs>0,STELLE_ALBUM=[100,2000,20000],STELLE_PAGINA=3;
const pesoA={o:PESO,s:PESO_ST,p:PESO_PO};
const sogliaA=(z,c,i)=>Math.max(i+1,Math.round(STELLE_ALBUM[i]*pesoA[z][c]));
const stelleA=(s,z,c)=>STELLE_ALBUM.filter((x,i)=>s.alb[z][c]>=sogliaA(z,c,i)).length;
const paginaPiena=(s,z)=>s.alb[z].every((x,c)=>stelleA(s,z,c)>0);
const somma=a=>a.reduce((x,y)=>x+y,0);
const OBIETTIVI=[
 {n:'Mani nella terra',d:'Ortaggi raccolti',v:s=>somma(s.alb.o),q:[500,5e3,5e4]},
 {n:'Pazienza sulla riva',d:'Pesci pescati',v:s=>somma(s.alb.s),q:[200,2e3,2e4]},
 {n:'Cestino pieno',d:'Uova raccolte',v:s=>somma(s.alb.p),q:[200,2e3,2e4]},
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
 // cucina: sempre in fondo alla lista, perché i puntini rossi salvati usano la posizione
 {n:'Buon appetito',d:'Piatti portati in tavola',v:s=>somma(s.cuc.cnt),q:[5,50,250]},
 {n:'Il ricettario',d:'Ricette scoperte',v:s=>s.cuc.note.length,q:[4,8,12]},
 {n:'Chef stellato',d:'Stelle guadagnate dai piatti',v:s=>somma(RICETTE.map((x,i)=>stelleR(s,i))),q:[6,15,27]},
 {n:'Ingrediente segreto',d:'Piatti con ingredienti rari',v:s=>s.cuc.rari,q:[3,25,100]}];
const stelleO=(s,i)=>{const v=OBIETTIVI[i].v(s);return OBIETTIVI[i].q.filter(q=>v>=q).length};
const totO=s=>somma(OBIETTIVI.map((o,i)=>stelleO(s,i))),totA=s=>somma(['o','s','p'].map(z=>somma(s.alb[z].map((x,c)=>stelleA(s,z,c)))+(paginaPiena(s,z)?STELLE_PAGINA:0)));
// premi: un diamante per ogni stella di obiettivi e figurine, per ogni pagina completa e per ogni rarità trovata. alb.pre: quanti già ritirati, voce per voce
const guadagnati=(s,k)=>k[0]=='o'?stelleO(s,+k.slice(1)):k[0]=='a'?stelleA(s,k[1],+k[2]):k[0]=='g'?+paginaPiena(s,k[1]):k[0]=='r'?+(s.alb.r[k[1]][+k[2]][+k[3]-1]>0):0;
const dovuti=(s,k)=>Math.max(0,guadagnati(s,k)-(s.alb.pre[k]||0)),ritira=(s,k)=>{const n=dovuti(s,k);if(n)s.alb.pre[k]=guadagnati(s,k);return n}; // segna come ritirati e dice quanti: li accredita chi chiama
const CHIAVI_P=[...OBIETTIVI.map((o,i)=>'o'+i),...['o','s','p'].flatMap(z=>[...[0,1,2,3,4,5].flatMap(c=>['a'+z+c,...[1,2,3,4].map(q=>'r'+z+c+q)]),'g'+z])];
const STELLE_MAX=OBIETTIVI.length*3+18*3+3*STELLE_PAGINA;
// ---------- prodotto del momento: a turno uno dei prodotti sbloccati si vende a più. Vale solo mentre si gioca
const MOMENTO=600,PIU_MOMENTO=1.5; // secondi di gioco, moltiplicatore delle partite salvate prima che fosse su misura
const moltM=(s,z,c)=>s.mom&&s.mom.z==z&&s.mom.c==c?s.mom.m||PIU_MOMENTO:1;
const haMomento=s=>s.unl>2;
// il moltiplicatore è su misura: rende sempre circa il 50% in più del prodotto migliore della zona, al ritmo di chi gioca (aiutanti più qualche tocco)
const VANTAGGIO=1.5,MAX_MOMENTO=4,AIUTI={o:s=>Math.min(s.up.racc,s.up.semi),s:s=>Math.min(s.st.up.lontra,s.st.up.rana)};
function resaM(s,z,c){const Z=ZONE[z],l=AIUTI[z]?.(s)||0;return Math.min(Z.posti(s)/(Z.dur(s,c,.5)+1.5),l?1/ogni(l)+.4:1)*Z.val(s,c)}
function moltiplicaM(s,z,c){let y=0;for(let j=0;j<ZONE[z].unl(s);j++)y=Math.max(y,resaM(s,z,j));return Math.max(2,Math.ceil(y/resaM(s,z,c)*VANTAGGIO*2-1e-6)/2)}
// mai quello di prima, mai quello che si sta già coltivando, mai uno troppo lento per finire in tempo o troppo debole
function scegliMomento(s,rnd=Math.random){const l=[],sel={o:s.sel,s:s.st.sel,p:s.po.sel},p=s.mom;
 for(const z in ZONE)for(let c=0;c<ZONE[z].unl(s);c++)if(c!=sel[z]&&ZONE[z].dur(s,c,.5)<=MOMENTO/2&&!(p&&p.z==z&&p.c==c))l.push({z,c,m:moltiplicaM(s,z,c)});
 if(!l.length)return null;const b=l.filter(x=>x.m<=MAX_MOMENTO),q=b.length?b:[l.sort((a,b)=>a.m-b.m)[0]],x=q[Math.floor(rnd()*q.length)];return{...x,f:s.gioco+MOMENTO}}
// ---------- richieste del mercato: gli abitanti chiedono prodotti e pagano un premio in più. Nessuna scadenza
const haRichieste=s=>s.unl>1&&s.house>1,postiR=s=>1+haStagno(s)+haPollaio(s);
const ATTESA_R=180,PREMIO_R=45,GEMMA_R=.12; // secondi di gioco prima della prossima (per posto), secondi di guadagno per prodotto, probabilità di un diamante
// zone: o orto, s stagno, p pollaio
const ZONE={o:{lista:COLTURE,unl:s=>s.unl,posti:s=>s.plots.length,dur:durata,val:prezzo},s:{lista:PESCI,unl:s=>haStagno(s)?s.st.unl:0,posti:s=>s.st.canne.length,dur:durataP,val:prezzoP},p:{lista:GALLINE,unl:s=>haPollaio(s)?s.po.unl:0,posti:s=>s.po.nidi.length,dur:durataU,val:prezzoU}};
const ritmoR=(s,z,c)=>Math.min(ZONE[z].posti(s)/(ZONE[z].dur(s,c,.5)+1.5),.8);
// guadagno al secondo di chi gioca con calma, col prodotto migliore di ogni zona
const resaR=s=>{let t=0;for(const z in ZONE){let m=0;for(let c=0;c<ZONE[z].unl(s);c++)m=Math.max(m,ritmoR(s,z,c)*ZONE[z].val(s,c));t+=m}return t*.5};
const premioR=(s,r)=>{const q=resaR(s)*PREMIO_R;return Math.ceil(r.p.reduce((a,p)=>a+Math.max(q,2*p.n*ZONE[p.z].val(s,p.c)),0))};
const completa=r=>!!r?.p&&r.p.every(p=>p.f>=p.n);
function nuovaRichiesta(s,rnd=Math.random){const usati=s.mer.r.flatMap(r=>r?.p?r.p.map(p=>p.z+p.c):[]),tutti=[];
 for(const z in ZONE)for(let c=0;c<ZONE[z].unl(s);c++)tutti.push({z,c,k:rnd()+(usati.includes(z+c)?5:0)});
 tutti.sort((a,b)=>a.k-b.k);const quanti=Math.min(tutti.length,s.mer.fatte<1?1:1+Math.floor(rnd()*postiR(s)*.999)),scelti=[];
 for(const t of tutti)if(scelti.length<quanti&&!scelti.some(x=>x.z==t.z))scelti.push(t); // prima un prodotto per zona
 for(const t of tutti)if(scelti.length<quanti&&!scelti.includes(t))scelti.push(t);
 const occupati=s.mer.r.map(r=>r?.v),liberi=[0,1,2,3,4].filter(v=>!occupati.includes(v));
 return{v:liberi[Math.floor(rnd()*liberi.length)],g:rnd()<GEMMA_R?1:0,p:scelti.map(({z,c})=>{let n=ritmoR(s,z,c)*60*(.7+rnd()*.6);n=n>10?Math.min(30,Math.round(n/5)*5):Math.max(ZONE[z].posti(s)>3?2:1,Math.round(n));return{z,c,n,f:0}})}}
// ---------- cucina: ogni raccolto lascia una porzione in dispensa; i piatti danno un aiuto mentre si gioca, uno alla volta. Resta tutto dopo il prestigio
// i: ingredienti [zona, prodotto, porzioni]; e: che cosa aiuta e quanto; f: secondi di cottura (vanno avanti anche a gioco chiuso)
const RICETTE=[
 {k:'zuppa',n:'Zuppa dell\'orto',i:[['o',0,20],['o',1,10]],e:'cresce',v:.2,f:120},
 {k:'insalata',n:'Insalata di campo',i:[['o',1,15],['o',2,10]],e:'valO',v:.3,f:150},
 {k:'marmellata',n:'Marmellata di fragole',i:[['o',3,12]],e:'doppio',v:.3,f:180},
 {k:'fritto',n:'Frittura di alborelle',i:[['s',0,15],['o',1,10]],e:'abbocca',v:.2,f:150},
 {k:'polenta',n:'Polenta dorata',i:[['o',4,8],['o',2,10]],e:'aiuti',v:.15,f:210},
 {k:'trota',n:'Trota al forno',i:[['s',2,8],['o',1,12]],e:'valS',v:.3,f:210},
 {k:'pesce',n:'Zuppa del lago',i:[['s',1,10],['s',3,5]],e:'giganti',v:.08,f:240},
 {k:'vellutata',n:'Vellutata di zucca',i:[['o',5,6],['o',0,20]],e:'zucca',v:.4,f:300},
 {k:'frittata',n:'Frittata dell\'aia',i:[['p',0,10],['o',1,10]],e:'cova',v:.2,f:180},
 {k:'crostata',n:'Crostata di fragole',i:[['o',3,10],['p',1,6]],e:'valP',v:.3,f:240},
 {k:'torta',n:'Torta al cioccolato',i:[['p',3,5],['p',2,6]],e:'oro',v:.1,f:300},
 {k:'banchetto',n:'Banchetto reale',i:[['o',5,8],['s',5,4],['p',5,3]],e:'tutto',v:.2,f:480}];
// m: quanto è più forte l'effetto, t: quanto dura di più, secondo l'ingrediente più raro
const QUALITA=[{m:1,t:1},{m:1,t:1.5},{m:2,t:2},{m:2.5,t:3},{m:3,t:4}],STELLE_R=[1,10,40],MAXDISP=50,DURATA_P=600;
const EFFETTI={cresce:'Le piante crescono +%',valO:'Gli ortaggi valgono +%',doppio:'Raccolto doppio +%',abbocca:'I pesci abboccano +%',aiuti:'Gli aiutanti lavorano +%',valS:'I pesci valgono +%',giganti:'Pesci giganti +%',zucca:'Le zucche crescono +%',cova:'Le galline covano +%',valP:'Le uova valgono +%',oro:'Uova d\'oro +%',tutto:'Tutto vale +%',rari:'Prodotti rari +%'};
const effettoT=(r,q=0)=>EFFETTI[RICETTE[r].e].replace('%',Math.round(RICETTE[r].v*QUALITA[q].m*100)+'%');
const nuovaCucina=()=>({visto:false,disp:{o:[0,0,0,0,0,0],s:[0,0,0,0,0,0],p:[0,0,0,0,0,0]},rar:{o:[0,0,0,0,0,0],s:[0,0,0,0,0,0],p:[0,0,0,0,0,0]},fuochi:[null,null],tav:null,rari:0,cnt:RICETTE.map(()=>0),note:[]});
const stelleR=(s,r)=>STELLE_R.filter(n=>s.cuc.cnt[r]>=n).length;
const durataP_=(s,r,q)=>DURATA_P*QUALITA[q].t+60*stelleR(s,r); // ogni stella: un minuto in più
const scopertaR=(s,r)=>RICETTE[r].i.every(([z,c])=>s.alb[z][c]>0),bastaR=(s,r)=>RICETTE[r].i.every(([z,c,n])=>s.cuc.disp[z][c]>=n);
// una porzione rara trova posto solo se la dispensa non è già piena
const riponi=(s,z,c,n,r=0)=>{const d=s.cuc.disp[z];if(d[c]>=MAXDISP)return;d[c]=Math.min(MAXDISP,d[c]+n);s.cuc.rar[z][c]=Math.max(s.cuc.rar[z][c],r)};
const cucinaR=(s,r,i,ora)=>{let q=0;for(const [z,c,n] of RICETTE[r].i){s.cuc.disp[z][c]-=n;q=Math.max(q,s.cuc.rar[z][c]);s.cuc.rar[z][c]=0}s.cuc.fuochi[i]={r,q,s:ora,e:ora+RICETTE[r].f*1000}};
const effetto=(s,e)=>{const t=s.cuc.tav,m=effettoM(s);return(t&&t.f>s.gioco&&RICETTE[t.r].e==e?RICETTE[t.r].v*QUALITA[t.q].m:0)+(m&&m[0]==e?m[1]:0)}; // piatto in tavola e tempo che fa si sommano
const valeP=(s,z,c)=>1+effetto(s,'val'+z.toUpperCase())+effetto(s,'tutto')+(c!=null&&diStagione(s,z,c)?PIU_STAGIONE:0); // quanto valgono di più i prodotti di una zona
// ---------- meteo e stagioni: solo aiuti, mai danni, e solo mentre si gioca. Continuano dopo il prestigio
// ogni prodotto ha la sua stagione, in cui vale di più. t: quanto è frequente ogni tempo
const GIORNI_S=3,PIU_STAGIONE=.25,STAGIONI=[
 {k:'primavera',n:'Primavera',arriva:'È arrivata la primavera!',p:[['o',0],['o',3],['s',0],['s',2],['p',1]],t:{sole:35,pioggia:40,vento:12,nebbia:5,temporale:8}},
 {k:'estate',n:'Estate',arriva:'È arrivata l\'estate!',p:[['o',1],['o',4],['s',1],['s',4],['p',0]],t:{sole:55,pioggia:15,vento:10,temporale:20}},
 {k:'autunno',n:'Autunno',arriva:'È arrivato l\'autunno!',p:[['o',5],['s',3],['p',3],['p',4]],t:{sole:20,pioggia:30,vento:25,nebbia:25}},
 {k:'inverno',n:'Inverno',arriva:'È arrivato l\'inverno!',p:[['o',2],['s',5],['p',2],['p',5]],t:{sole:25,neve:50,vento:10,nebbia:15}}];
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
 stagno:[['riva','Sulla riva',{ombrellone:[2,191],aiuola:[2,191],girandola:[8,191]}],['dietro','Dietro allo stagno',{fenicottero:[84,97],faro:[84,98],casetta:[84,97]}]],
 pollaio:[['aia','Davanti all\'aia',{girandola:[5,191],spavento:[2,191],aiuola:[1,191],nano:[8,191]}],['recinto','Dietro al recinto',{casetta:[96,92],pozzo:[92,96],fieno:[90,98]}]]};
const CASA_DEC=8,haDec=s=>s.house>=CASA_DEC||s.runs>0,nuoveDec=()=>({visto:false,mie:[],posti:{},tetto:'rosso'}),bellezza=s=>s.dec?s.dec.mie.length:0,TOT_DEC=Object.keys(DECORAZIONI).length;
// ---------- premio giornaliero: sette regali di fila, poi si ricomincia. Saltare un giorno non fa perdere niente. Niente diamanti
// min: minuti di guadagno in monete; x2: secondi di guadagno doppio
const DONI=[{min:5},{x2:300},{min:10},{x2:600},{min:20},{x2:900},{min:45,x2:900}];
const haDono=s=>s.house>1||s.runs>0||s.don.n>0;
const moneteDono=(s,i)=>{const v=resaR(s)*60*(DONI[i].min||0),k=10**Math.max(0,Math.floor(Math.log10(v||1))-1);return v?Math.max(10,Math.round(v/k)*k):0}; // due cifre tonde
if(typeof module!='undefined')module.exports={guadagnati,dovuti,ritira,CHIAVI_P,DECORAZIONI,POSTI_D,haDec,nuoveDec,bellezza,STAGIONI,METEO,GIORNI_S,PIU_STAGIONE,haMeteo,nuovoMeteo,stagione,fineStagione,diStagione,tempoOra,effettoDi,previsioni,RICETTE,QUALITA,effetto,valeP,riponi,cucinaR,nuovaCucina,FAMA,fama,famaS,RARI,FORTUNA_R,rarita,trovatiR,DONI,haDono,moneteDono,moltiplicaM,resaM,haAlbum,totO,totA,STELLE_MAX,OBIETTIVI,sogliaA,scegliMomento,moltM,haMomento,haRichieste,postiR,resaR,premioR,nuovaRichiesta,ATTESA_R,GALLINE,COSTI_NIDI,MIGLIORIE_PO,costoLivU,costoMigU,prezzoU,durataU,mediaOro,ritmoOffU,haPollaio,costoCasa,rincaro,CASA_STAGNO,PESCI,COSTI_CANNE,MIGLIORIE_ST,costoLivP,costoMigP,prezzoP,durataP,mediaTaglia,ritmoOffP,COLTURE,RIPARAZIONI,MIGLIORIE,MAXZOLLE,nuovo,costoZolla,costoLiv,costoMig,prezzo,durata,ogni,semiOro,ritmoOff,oreOff,oreS,quotaS,PERM,conBonus,oraT,quotaT};
