GIOCHI.fr=(vitaG,lingua,cambioL)=>{const {addEventListener,suDoc,setTimeout,setInterval,requestAnimationFrame}=vitaG;
// Regole e prezzi del gioco: qui si regola la velocità della partita.
const COLTURE=[ // t: secondi di crescita, sempre gli stessi. In ogni zona si sale con lo stesso passo: secondi, mezzo minuto, un minuto e mezzo, qualche minuto, un quarto d'ora
 // resa per zolla al secondo: 0,25 - 0,88 - 1,5 - 2,6 - 4,7 - 9,4 (dal pomodoro in poi ogni coltura rende circa il doppio della precedente)
 {n:"Carotte",t:4,v:1,sblocco:0},
 {n:"Tomate",art:"tomates",t:8,v:7,sblocco:30},
 {n:"Chou",art:"choux",t:30,v:45,sblocco:250},
 {n:"Fraise",art:"fraises",t:90,v:235,sblocco:5000},
 {n:"Maïs",art:"maïs",t:240,v:1130,sblocco:3e5},
 {n:"Citrouille",art:"citrouilles",t:720,v:6800,sblocco:25e6}];
const RIPARAZIONI=[
 ["Rapiécer le toit","Deux planches bouchent les trous : il ne pleut plus à l'intérieur.",35,"Toit rapiécé"],
 ["Boucher les trous des murs","Le vent dehors, la chaleur dedans.",180,"Murs sans trous"],
 ["Poser les fenêtres","Adieu les planches, bonjour la lumière.",1000,"Fenêtres neuves"],
 ["Réparer la porte","Elle ferme enfin.",8e3,"Porte réparée"],
 ["Redresser la maison","Finis les murs de travers.",4e4,"Maison redressée"],
 ["Construire la cheminée","Un bon feu pour l'hiver.",2e5,"Cheminée construite"],
 ["Changer le bois","Des planches neuves pour les murs et le toit.",11e5,"Bois neuf"],
 ["Poser les tuiles rouges","Un toit neuf qui se voit de loin.",6e6,"Toit rouge"],
 ["Enduire les murs","La maison change de visage.",35e6,"Murs enduits"],
 ["Peindre la porte et les fenêtres","Porte verte, cadres blancs.",2e8,"Porte et fenêtres peintes"],
 ["Fleurir les fenêtres","Une touche de couleur.",9e8,"Fenêtres fleuries"],
 ["Construire une pièce de plus","Ce sont les derniers travaux : ensuite la maison est terminée.",4e9,"Une pièce de plus"]];
// a ogni nuovo podere la casa costa di più: semi d'oro, stelle e diamanti si accumulano e così ogni partita resta sulle 3 ore.
// Dal quarto podere rincarano di più le prime riparazioni: le ultime non restano una lunga attesa.
// eco: versione dei prezzi. Un podere cominciato prima (eco 0) tiene i suoi fino al prestigio
const RINCARO={2:[1.4,1.1],3:[2.4,.92],4:[2.4,.9,1.25],5:[2.4,.93,1.3],6:[2.4,.93,1.1],7:[2.4,.93,1.1,0],8:[2.4,.93,1.1,1],9:[2.4,.93,1.1,1,[0.7,0.5,0.6,0.4,0.4,0.35,0.35,0.4,0.5,0.8,1]],10:[2.4,.93,1.1,1,[0.7,0.5,0.6,0.4,0.4,0.35,0.35,0.4,0.5,0.8,1]]}; // 4: con meteo e stagioni; 5: con le decorazioni; 6: senza la cucina; 7: con l'albero dei semi d'oro, che fa guadagnare di più; 8: con il frutteto
const CON_ALBERO=[[1,1.1,1.2,1.5,2.2,3,4.5,6,8,9,10],[1,1.1,1.2,1.5,2.2,6,12,18,26,32,36]];
// i bonus dei poderi si sommano: dal terzo in poi la casa costa un po' di più, sempre molto meno di quanto rendono (eco 10, dal prossimo podere)
const CASA_P=.3,casaP=s=>1+CASA_P*Math.max(0,Object.values(s.pod?.n||{}).reduce((a,b)=>a+b,0)-2);
RINCARO[11]=RINCARO[12]=RINCARO[13]=RINCARO[14]=RINCARO[15]=RINCARO[16]=RINCARO[17]=RINCARO[10];
const CASA_M=[1,1,1,1,1,1.15,1.4,1.8,2.2,2.6,3],casaM=(runs,h)=>CASA_M[Math.min(runs,10)]**Math.min(1,h/8); // eco 11: con le mutazioni tranquille si guadagna di più a gioco chiuso, e i poderi avanzati non devono accorciarsi
const CASA_R=[1,1,1,1,1,1,1,1.4,2,2.3,2.6],casaR=(runs,h)=>CASA_R[Math.min(runs,10)]**Math.min(1,h/8); // eco 12: con l'albero dei bivi, dall'ottavo podere si guadagna di più. eco 13: con il secondo bivio e le radici, ancora un po' dall'undicesimo
// eco 14: le mutazioni valgono la somma dei due prodotti in metà tempo, quindi si guadagna molto di più. La casa e le monete per ogni seme d'oro salgono insieme: i semi per podere restano quelli di prima
const CASA_I=[1,1.3,4,10,13,15,14,12,12,12,12],CASA_Z=[1,1.8,12,24,18,32,65,100,170,210,260],CASA_X=[1,1.8,12,24,18,32,65,110,175,175,320,1150,1850,2850,4100,5700],CASA_A=[1,1,1,1,1,1,1,1,1,1,1.15,1.22,1.25,1.35,1.38,1.4],casaI=(s,h)=>casaI0(s,h)*(REG_CASA[regola(s)]||1)**Math.min(1,h/8)*(s?.eco>16?CASA_A[Math.min(s.runs,15)]**Math.min(1,h/8):1),casaI0=(s,h)=>s?.eco>15?(CASA_X[Math.min(s.runs,15)]*CRESCE_Z.p**Math.max(0,s.runs-15))**Math.min(1,h/8):s?.eco>14?(CASA_Z[Math.min(s.runs,10)]*CRESCE_Z.p**Math.max(0,s.runs-10))**Math.min(1,h/8):s?.eco>13?CASA_I[Math.min(s.runs,10)]**Math.min(1,h/8):1,semeBase=s=>8e7*casaI(s,8); // eco 15: con i guadagni delle zone che salgono a ogni podere. eco 16 (CASA_X): con la settima mutazione e la seconda chioma, che dall'undicesimo fanno guadagnare molto di più. eco 17 (CASA_A): con gli anelli speciali
// nelle sfide che cambiano le regole si guadagna molto meno: casa e monete per seme scendono insieme, così durata e semi d'oro restano vicini a quelli di sempre
const rincaro=(runs,h,eco=9)=>{const x=Math.max(0,runs-2),[k,p,m=1,a,t]=RINCARO[eco];return(t?t[Math.min(runs,10)]**(Math.max(0,h-3)/8):1)*(a!=null?CON_ALBERO[a][Math.min(runs,10)]:1)*(runs?m:1)*(1+runs)**3*(1+k*x)**p*(1+x)**(1.3*(11-h)/11)},tondo=v=>{const k=10**Math.max(0,Math.floor(Math.log10(v))-2);return Math.round(v/k)*k}; // tre cifre
const SCONTO_1={6:.75,7:.49}; // nel primo podere la settima e l'ottava riparazione costano meno: lì gli acquisti si allontanavano troppo
const costoCasa=s=>(s.eco?tondo(RIPARAZIONI[s.house][2]*(s.house<3&&ram(s,'r2')?RAMO.mani:1)*(s.runs?1:SCONTO_1[s.house]||1)*rincaro(s.runs,s.house,s.eco)*(s.eco>9?casaP(s):1)*(s.eco>10?casaM(s.runs,s.house):1)*(s.eco>11?casaR(s.runs,s.house):1)*(s.eco>12&&s.runs>9?1.25**Math.min(1,s.house/8):1)*casaI(s,s.house)):RIPARAZIONI[s.house][2]*(1+s.runs)**3*(1+.45*Math.max(0,s.runs-3)));
// le zone si aiutano: ogni ampliamento di stagno, pollaio e frutteto fa valere di più tutto quello che si vende, in ogni zona. Così allargarne una conviene sempre e nessuna resta indietro
// eq: un podere cominciato prima di questo equilibrio (eq 0) tiene i suoi valori fino al prestigio, così niente perde valore a metà partita
const FAMA={canna:0.2,nido:0.25,albero:0.3},FAMA_V={canna:.3,nido:.8,nidoPesci:.25,albero:.3};
const fama=(s,z)=>{const c=s.st.canne.length-1,n=s.po.nidi.length-1,a=s.fr.alberi.length-1,V=FAMA_V;return s.eq?(1+FAMA.canna*c)*(1+FAMA.nido*n)*(1+FAMA.albero*a):(z=='o'?(1+V.canna*c)*(1+V.nido*n):z=='s'?1+V.nidoPesci*n:1)*(z=='f'?1:1+V.albero*a)};
// quanto vale ogni pezzo delle zone nuove, su misura: a parità di impegno e senza specializzarsi ogni zona rende un po' più della precedente
// eco 15: a ogni podere nuovo salgono i prezzi (tutti x2) e i guadagni di ogni zona. Chi rendeva meno sale di più, così le zone restano vicine; dopo PARI_Z poderi salgono tutte allo stesso passo
const CRESCE_Z={o:1.5,s:1.5,p:1.35,f:1.4},CARO_Z=2,PARI_Z=7,cresceZ=(s,z)=>s.eco>14?CRESCE_Z[z]**Math.min(s.runs,PARI_Z)*CRESCE_Z.p**Math.max(0,s.runs-PARI_Z):1,caroZ=s=>s.eco>14?CARO_Z**s.runs:1,sbloccoZ=(s,c)=>c.sblocco*caroZ(s);
const RESA={s:0.23,p:0.077,f:0.028},resaZ=(s,z)=>(s.eq?RESA[z]:1)*cresceZ(s,z);
const oraAiuto=l=>(l?`1 toutes les ${tempoAiuto(l)}`:"inactif")+(l<10?` (puis ${tempoAiuto(l+1)})`:'');
// guadagno a gioco chiuso: ore massime per livello (0 = non attivo) e quota del ritmo degli aiutanti, sempre ben sotto a chi gioca
const ORE=[.5,.75,1,1.25,1.5,2]; // la prima mezz'ora è per tutti, appena ci sono gli aiutanti

const oraT=h=>{const m=Math.round(h*60);return m?[m>=60?(m/60|0)+' h':'',m%60?m%60+" min":''].filter(Boolean).join(' ').replace(/ /g,'\u00a0'):"inactif"};
const oreOff=l=>ORE[l],quotaOff=l=>(250+55*l)/1000,quotaT=q=>(Math.round(q*1e3)/10+'').replace('.',',')+'%'; // da 25% a 80% in 10 livelli
// potenziamenti permanenti, pagati in diamanti: si sommano a quelli comprati con le monete e restano dopo il prestigio
const PERM={
 guad:{n:"Gains hors ligne",max:10,passo:.02,costo:l=>5+2*l},  // da 80% a 100%
 tempo:{n:"Temps hors ligne",max:10,passo:.1,costo:l=>5+2*l},     // 6 minuti a livello: da 2 a 3 ore
 fortuna:{n:"Main chanceuse",max:10,passo:.1,costo:l=>10+3*l}, // rarità più probabili, in tutte le zone: al massimo il doppio
 cinque:{n:"Récolte chanceuse",max:10,passo:.01,costo:l=>8+3*l}, // probabilità che una pianta renda 5 volte tanto
 pesca5:{n:"Pêche chanceuse",max:10,passo:.01,costo:l=>8+3*l}, // lo stesso per i pesci
 uova5:{n:"Œufs chanceux",max:10,passo:.01,costo:l=>8+3*l}, // e per le uova
 frutta5:{n:"Fruits chanceux",max:10,passo:.01,costo:l=>8+3*l}, // e per la frutta
 svO:{n:"Eau de source",max:10,passo:.03,costo:l=>8+3*l},  // -3% di tempo a livello, uno per zona: ortaggi e incroci
 svS:{n:"Appât irrésistible",max:10,passo:.03,costo:l=>8+3*l}, // pesci
 svP:{n:"Ponte rapide",max:10,passo:.03,costo:l=>8+3*l},        // galline
 svF:{n:"Sève sucrée",max:10,passo:.03,costo:l=>8+3*l},        // frutta
 prod:{max:20,passo:.05,costo:l=>2+(l>>1)}};                   // +5% a livello su un ortaggio o un pesce, fino a +100%
// animali speciali, uno per zona: si sbloccano con i diamanti (primo) e poi si potenziano. Restano dopo il prestigio
const costoAn=primo=>l=>l?8+4*l:primo;
const SPECIALI={riccio:{n:"Hérisson arroseur",max:10,passo:.05,costo:costoAn(20)},   // piante più veloci
 tarta:{n:"Tortue au trésor",max:10,passo:.05,costo:costoAn(30)},                 // tesori in proporzione al pescato
 gatto:{n:"Chaton porte-bonheur",max:10,passo:.02,costo:costoAn(50)},                  // più uova d'oro
 regina:{n:"Reine des abeilles",max:10,passo:.03,costo:costoAn(60)}};                         // miele che vale di più
const nuoviPerm=()=>({cinque:0,fortuna:0,pesca5:0,uova5:0,frutta5:0,svO:0,svS:0,svP:0,svF:0,riccio:0,tarta:0,gatto:0,regina:0,guad:0,tempo:0,col:[0,0,0,0,0,0],pes:[0,0,0,0,0,0],uov:[0,0,0,0,0,0],fru:[0,0,0,0,0,0]});
const quotaS=(s,l=s.up.guad)=>(quotaOff(l)+PERM.guad.passo*s.perm.guad)*pd(s,'off')*(sceltoR(s,'a',1)?RAMO.off:1),oreS=(s,l=s.up.tempo)=>oreOff(l)+PERM.tempo.passo*s.perm.tempo+(sceltoR(s,'a',1)?RAMO.ore:0);
// sotto le 100 monete il bonus si calcola al centesimo, così ogni livello si sente anche sui prodotti che valgono poco
// st = stelle dell'album e degli obiettivi: +1% ciascuna
const conBonus=(v,l,st=0,m=1)=>{const x=v*(1+PERM.prod.passo*l)*(1+st/100)*m;return !l&&!st&&m==1?v:x<100?Math.round(x*100)/100:Math.ceil(x-1e-6)};
const MIGLIORIE={
 conc:{n:"Engrais",d:"Les plantes poussent plus vite",eti:"Croissance",va:l=>`+${6*l}%`,ora:l=>`Croissance +${6*l}%`,c:25,k:3.9,max:12},
 zappa:{n:"Houe aiguisée",d:"Chance de récolte double",eti:"Double",va:(l,s)=>`${Math.round(100*doppioO(s,l))}%`,ora:(l,s)=>`Récolte double ${Math.round(100*doppioO(s,l))}%`,c:40,k:3.2,max:15},
 racc:{n:"Marmotte cueilleuse",d:"Récolte les plantes mûres",ora:oraAiuto,c:700,k:3.4,s:1,max:10},
 semi:{n:"Lapin semeur",d:"Ressème les parcelles vides",ora:oraAiuto,c:1500,k:3.4,s:1,max:10},
 tempo:{off:1,n:"Temps hors ligne",d:"Durée du travail quand le jeu est fermé",eti:"",va:(l,s)=>oraT(oreS(s,l)),c:600,k:15,max:5,ora:(l,s)=>(oreS(s,l)?"jusqu'à ":'')+oraT(oreS(s,l))+(l<5?` (puis ${oraT(oreS(s,l+1))})`:'')},
 guad:{off:1,n:"Gains hors ligne",d:"Par rapport à quand tu joues",eti:"",va:(l,s)=>quotaT(quotaS(s,l)),c:2500,k:5.7,max:10,ora:(l,s)=>quotaT(quotaS(s,l))+(l<10?` (puis ${quotaT(quotaS(s,l+1))})`:'')},
 rad:{nu:1,n:"Racines solides",d:"Après la récolte, la plante repousse parfois déjà mûre",eti:"Repousse",va:(l,s)=>pct(pRad(s,l)).replace('.',','),c:1e10,k:4,max:10},
 cas:{nu:1,n:"Cageot de choix",d:"Toutes les 20 récoltes, une vaut bien plus",eti:"Vaut",va:(l,s)=>'x'+multCas(s,l),c:3e10,k:4,max:10},
 mano:{nu:1,n:"Main experte",d:"La valeur monte si tu récoltes à la main sans t'arrêter",eti:"Jusqu'à",va:(l,s)=>`+${Math.round(100*piuMano(s,l))}%`,c:1e10,k:4,max:10}};
// ---------- miglioramenti per chi è avanti (nu): tre per zona, con un effetto che scatta ogni tanto. Costano molto e ricominciano a ogni podere, come gli altri
const pct=x=>Math.round(x*1000)/10+'%';
const pRad=(s,l=s.up.rad)=>.025*l+(altoR(s,'o',1)?RAMO.rinasce:0),multCas=(s,l=s.up.cas)=>l?2+l:1,CASSA_N=20,piuMano=(s,l=s.up.mano)=>.05*l,SERIE_M=20,PAUSA_MANO=4;
const pAmo=(s,l=s.st.up.amo)=>.03*l+(altoR(s,'s',1)?RAMO.due:0),pPast=(s,l=s.st.up.past)=>.04*l,valG=(s,l=s.st.up.rich)=>(5+.3*l)*(ram(s,'s')>2?RAMO.re:1);
const maxUova=(s,l=s.po.up.nidi)=>MAXUOVA+l,pGem=(s,l=s.po.up.gem)=>.03*l,ogniGallo=(s,l=s.po.up.gallo)=>Math.max(300-18*l,durataU(s,s.po.sel)*(3-.15*l)); // con le galline lente canta più di rado, sennò varrebbe troppo
const capArnia=(s,l=s.fr.up.arnia)=>PIENA*(1+.1*l),pRif=(s,l=s.fr.up.rif)=>.015*l,FIORE=5,ogniFiore=(s,l=s.fr.up.fiore)=>Math.max(300-18*l,(durataFr(s,s.fr.sel)+1.5)/s.fr.alberi.length*(25-1.6*l))*(altoR(s,'f',0)?RAMO.fiori:1);
const fraMin=x=>x<60?Math.round(x)+'\u00a0s':(x>=600?Math.round(x/60)+'':(Math.round(x/6)/10+'').replace('.',','))+'\u00a0min',virg=x=>(Math.round(x*10)/10+'').replace('.',',');
const tempoAiuto=(l,s,z)=>{const x=s?passoAiuto(s,l,z):ogni(l),q=x<1?100:10;return(''+Math.round(x*q)/q).replace('.',',')+'\u00a0s'};
const GIORNATA=840; // secondi di gioco per un giorno intero (14 minuti): un'ora del gioco dura 35 secondi
const COSTO_VECCHIO_CARRETTO=4000; // rimborso a chi l'aveva comprato quando era un miglioramento
const haCarretto=s=>s.runs>0; // ricompensa del primo nuovo podere
const MAXZOLLE=24,TRAGUARDI=[10,60,300,1500,6000,25e3,1e5];
const nuovoStagno=()=>({visto:false,canne:[null],sel:0,unl:1,lv:[0,0,0,0,0,0],cnt:Array(13).fill(0),cesto:0,perla:0,up:{esca:0,lenza:0,muli:0,lontra:0,rana:0,papera:0,amo:0,past:0,rich:0}});
const nuovoPollaio=()=>({visto:false,nidi:[null],sel:0,unl:1,lv:[0,0,0,0,0,0],cnt:Array(13).fill(0),cibo:90,cesto:0,up:{grano:0,mangia:0,oro:0,cane:0,maiale:0,pecora:0,nidi:0,gem:0,gallo:0},canto:0});
// ---------- rarità: 0 comune, 1 raro, 2 epico, 3 leggendario, 4 mistico. p: probabilità, m: quanto vale in più, min: minuti di guadagno in regalo la prima volta
const RARI=[{n:"Commun",p:0,m:1,min:0},{n:"Rare",p:1/30,m:2,min:1},{n:"Épique",p:1/150,m:5,min:3},{n:"Légendaire",p:1/800,m:15,min:10},{n:"Mythique",p:1/5000,m:50,min:30}];
const FORTUNA_R=[1,1,1.2,1.4,1.7,2]; // chi cresce piano si raccoglie meno spesso: più fortuna per compensare
const rarita=(c,x=Math.random(),l=0)=>{for(let i=4;i;i--){const p=RARI[i].p*FORTUNA_R[c%6]*(1+PERM.fortuna.passo*l);if(x<p)return i;x-=p}return 0};
const vuotoR=(n=6)=>Array.from({length:n},()=>[0,0,0,0]); // quanti trovati di ogni rarità, per ogni prodotto
const LETTERE=['o','s','p','f']; // orto, stagno, pollaio, frutteto
const LETTERA_M={o:'i',s:'t',p:'u',f:'v'},ZONA_M={i:'o',t:'s',u:'p',v:'f'}; // le mutazioni di ogni zona, nella collezione delle rarità
const LETTERE_R=[...LETTERE,'i','t','u','v'],TOT_R=s=>LETTERE.length*(24+(haIncroci(s)||trovatiR(s,'i')>0?4*quanteZ(s):0)); // le rarità contano anche le mutazioni, da quando si sbloccano
const trovatiR=(s,z)=>(z?[z]:LETTERE_R).reduce((t,k)=>t+s.alb.r[k].flat().filter(v=>v).length,0);
const nuovoAlbum=()=>({visto:false,nu:[],pre:{},o:[0,0,0,0,0,0],s:[0,0,0,0,0,0],p:[0,0,0,0,0,0],f:[0,0,0,0,0,0],alberi:0,miele:0,mon:0,zolle:1,canne:0,nidi:0,gig:0,volo:0,oro:0,cocc:0,sorp:0,r:{o:vuotoR(),s:vuotoR(),p:vuotoR(),f:vuotoR(),i:vuotoR(7),t:vuotoR(7),u:vuotoR(7),v:vuotoR(7)}});
// ---------- poderi con un carattere: ogni scelta dà un bonus che resta per sempre e si somma a quelli presi prima. Si sceglie dal secondo prestigio
// e: quanto dà la prima volta; piu: quanto aggiunge ogni volta dopo; max: quante volte si può prendere (senza max, sempre)
const CARATTERI={ // da: dal terzo prestigio il pollaio, dal quinto il frutteto
 fiume:{z:'s',n:"Ferme de la rivière",su:"Poissons x2",e:{s:2},piu:.25},
 campi:{z:'o',n:"Ferme des champs",su:"Légumes x2",e:{o:2},piu:.25},
 aia:{z:'p',n:"Ferme de la basse-cour",su:"Œufs x2",e:{p:2},piu:.25,da:3},
 fiore:{z:'f',n:"Ferme en fleurs",su:"Fruits et miel x2",e:{f:2},piu:.25,da:5},
 vento:{n:"Ferme venteuse",su:"Tout pousse +10%",e:{vel:1.1},piu:.1,max:5},
 quieto:{n:"Ferme tranquille",su:"Gains hors ligne +40%",e:{off:1.4},piu:.15,max:5},
 bosco:{n:"Ferme de la forêt",su:"Produits rares x2",e:{rari:2},piu:.5,max:5},
 amici:{n:"Ferme des amis",su:"Vitesse des aides x2",e:{aiuti:2},piu:.25,max:3},
 collina:{n:"Ferme de la colline",su:"Valeur de tout +15%",e:{val:1.15},piu:.15},
 oro:{n:"Ferme du blé",su:"Graines d'or +10%",e:{semi:1.1},piu:.1}};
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
const GRADI_MAX=5,grado=(s,z='o')=>Math.min(GRADI_MAX,s.mest.g[z]||(z=='o'&&altoR(s,'o',0)||z=='p'&&altoR(s,'p',1)?1:0)); // due frutti dell'albero d'oro valgono il primo grado
const ORTOLANO=["Réunis quatre parcelles en un légume géant","Les géants donnent 50% de plus","Les géants poussent plus souvent","Les géants donnent le double","Parfois, il y a un diamant dedans"];
const COLPI_G=8,CRESCE_G=9,ASPETTA_G=60,DIA_G=.2; // tocchi per tirarlo fuori, secondi per crescere, secondi prima che si raccolga da solo, probabilità del diamante
const ogniG=s=>(grado(s)>2?180:240)*(altoR(s,'o',0)?RAMO.giganteO:1),resaG=s=>grado(s)>3?2:grado(s)>1?1.5:1;
// quanti ortaggi dà: quelli di 25 secondi di raccolta di tutto l'orto, mai meno dei quattro che ci sarebbero stati
const PESCATORE=["Un banc passe : ça mord à toutes les cannes","Le banc est plus grand : 30 poissons au lieu de 20","Chaque banc a 3 poissons dorés (x5)","Les bancs passent plus souvent","Attrape-les tous et gagne parfois un diamant"];
const DURA_B=15,RIABBOCCA=.8,ORO_B=3; // secondi che resta il banco, secondi prima che una canna abbocchi di nuovo, pesci d'oro
const ogniB=s=>grado(s,'s')>3?180:240,quantiB=s=>Math.min(grado(s,'s')>1?30:20,s.st.canne.length*12);
// quanto vale un pesce del banco: 20 pesci fanno 25 secondi di pesca di tutto lo stagno, almeno un settimo delle canne piene. Col banco grande si guadagna la metà in più
const valoreB=(s,c)=>{const n=s.st.canne.length,q=Math.max(n/7,25*Math.min(RITMO_MANO.s,n/(durataP(s,c)+GESTO)))*(grado(s,'s')>1?1.5:1);return Math.max(1,Math.round(q*prezzoP(s,c)*bonusM(s,'s',c,1)*mediaTaglia(s)/quantiB(s)))};
// allevatore (p): una chioccia cova; al tocco nascono i pulcini, che corrono di nido in nido e lasciano uova. Frutticoltore (f): un albero si carica, a scuoterlo cade la frutta
// tp, tf: secondi giocati verso la prossima volta; rp, rf: ultimo grado raccontato; bp, bf: volte, pezzi presi, volte presi tutti
const ALLEVATORE=["Les poussins éclosent et laissent des œufs dans les nids","Les poussins laissent 30 œufs au lieu de 20","Un poussin doré éclot aussi : 3 œufs valent x5","Les couvées arrivent plus souvent","Ramasse tous les œufs et gagne parfois un diamant"];
const FRUTTICOLTORE=["Un arbre se remplit : secoue-le et il pleut des fruits","L'arbre porte 45 fruits au lieu de 30","Une fois vidé, les abeilles s'envolent","Les arbres se remplissent plus souvent","Vide-le et gagne parfois un diamant"];
const DURA_C=18,PULCINI=4,PIENO_C=3,DURA_F=14,ATTESA_M=60; // secondi per prendere le uova, pulcini, uova che stanno in un nido, secondi per scuotere, secondi prima che parta da solo
const ogniM=(s,z)=>(grado(s,z)>3?180:240)*(z=='p'&&altoR(s,'p',1)?RAMO.covata:1),quanteC=s=>Math.min(grado(s,'p')>1?30:20,s.po.nidi.length*12),quantiF=s=>grado(s,'f')>1?45:30;
// come per il banco: in tutto 25 secondi di raccolta della zona, la metà in più dal secondo grado
const resaEv=(s,z,n,t)=>Math.max(n/7,25*Math.min(RITMO_MANO[z],n/(t+GESTO)))*(grado(s,z)>1?1.5:1);
const valoreC=(s,c)=>Math.max(1,Math.round(resaEv(s,'p',s.po.nidi.length,durataU(s,c))*prezzoU(s,c)*bonusM(s,'p',c,1)*mediaOro(s)/quanteC(s))),valoreF=(s,c)=>Math.max(1,Math.round(resaEv(s,'f',s.fr.alberi.length,durataFr(s,c))*prezzoFr(s,c)*bonusM(s,'f',c,1)/quantiF(s)));
const pezziG=(s,c)=>Math.round(Math.max(4,(25*Math.min(RITMO_MANO.o,s.plots.length/((c>5?durataI(s,c-6,.5):durata(s,c))+GESTO)))*resaG(s)));
// ---------- sfide: una per podere, facoltativa. Chi non ci riesce non perde niente
// n: nome, d: cosa fare, c: come, v: il conto (si parte dal valore di quando la si accetta), z: zona
const sommaS=L=>L.reduce((a,b)=>a+b,0),minutiS=q=>q<3600?`${Math.round(q/60)} minutes`:`${Math.floor(q/3600)}h ${Math.round(q%3600/60)}m`;
const SFIDE={
 rac:{n:"Grande récolte",d:q=>`Récolte ${q.toLocaleString('fr')} produits`,c:"Tout compte : légumes, poissons, œufs et fruits. Les récoltes des aides comptent aussi.",v:s=>Math.floor(sommaS(s.cnt)+sommaS(s.inc.cnt)+sommaS(s.st.cnt)+sommaS(s.po.cnt)+sommaS(s.fr.cnt))},
 ric:{n:"Bon voisinage",d:q=>`Livre ${q} demandes`,c:"Elles sont sur le tableau : une nouvelle arrive toutes les trois minutes environ.",v:s=>s.mer.fatte},
 sor:{n:"Œil attentif",d:q=>`Attrape ${q} surprises à diamants`,c:"Elles apparaissent toutes les 5 à 10 minutes, dans chaque zone : touche-les avant qu'elles disparaissent.",v:s=>s.alb.sorp},
 rar:{n:"Chasse aux raretés",d:q=>`Récolte ${q} produits rares`,c:"On les reconnaît à leur bord coloré. Tous comptent, même ceux que tu as déjà.",v:s=>sommaS(LETTERE_R.map(k=>sommaS(s.alb.r[k].flat())))},
 gig:{z:'o',n:"Bras solides",d:q=>`Récolte ${q} légumes géants`,c:"Ils poussent pendant que tu travailles au potager, toutes les quelques minutes.",v:s=>sommaS(s.mest.n)},
 ban:{z:'s',n:"Filet plein",d:q=>`Attrape tous les poissons de ${q} bancs`,c:"Les bancs passent pendant que tu pêches, toutes les quelques minutes.",v:s=>s.mest.b.t},
 cov:{z:'p',n:"Panier plein",d:q=>`Ramasse tous les œufs de ${q} couvées`,c:"Les couvées arrivent pendant que tu travailles au poulailler, toutes les quelques minutes.",v:s=>s.mest.bp.t},
 alb:{z:'f',n:"Dernière secousse",d:q=>`Vide ${q} arbres chargés`,c:"Les arbres se remplissent pendant que tu travailles au verger, toutes les quelques minutes.",v:s=>s.mest.bf.t},
 casa:{n:"Maison express",d:q=>`Termine la maison en moins de ${minutiS(q)}`,r:q=>`Maison en moins de ${minutiS(q)}`,c:"C'est ton temps dans la dernière ferme : essaie de le battre. Seul le temps de jeu compte."},
 mani:{reg:1,n:"Tout à la main",d:q=>"Finis la maison sans aides",c:"Dans cette ferme, les aides se reposent, même jeu fermé : on ne gagne qu'en jouant. La maison coûte moins cher.",dec:'carriola'},
 una:{reg:1,n:"Juste le potager",d:q=>"Finis la maison avec le seul potager",c:"Étang, poulailler et verger restent fermés pour toute la ferme. La maison coûte bien moins cher.",dec:'zuccona'},
 inv:{reg:1,n:"Hiver sans fin",d:q=>"Finis la maison sous la neige éternelle",c:"C'est toujours l'hiver : légumes et fruits poussent en deux fois plus de temps. La maison coûte moins cher.",dec:'pupazzo'}};
// sfide che cambiano le regole: dal sesto podere, solo partendo. La regola vale finché si resta nel podere, anche dopo aver vinto; prima di vincere si può lasciare la sfida, e la casa torna da riparare
const PODERI_REG=6,REGOLE=['mani','una','inv'],GEMME_REG=5,LENTO_INV=.5,REG_CASA={mani:.12,una:.03,inv:.75};
const regola=s=>SFIDE[s?.sfi?.k]?.reg?s.sfi.k:null,proponiReg=s=>s.runs>=PODERI_REG?REGOLE.map((k,i)=>({k,q:12,d:GEMME_REG,i:3})):[];
const DIFF_S=["Facile","Moyen","Difficile","Experts"],GEMME_S=[2,3,5];
// tre proposte per il podere k: una facile, una della sua zona, una difficile. nuovoP: si sta partendo (solo allora ha senso la casa a tempo)
const proponiS=(s,k,nuovoP)=>{const n=s.runs+(nuovoP?1:0),z=CARATTERI[k]?.z,u=s.ini.c||s.dia.findLast(e=>e.c)?.c||0,p=n%2;
 return[p?['ric',5]:['rac',2000],z?{o:['gig',5],s:['ban',4],p:['cov',3],f:['alb',3]}[z]:k=='bosco'?['rar',200]:p?['sor',4]:['rar',100],nuovoP&&u?['casa',Math.max(600,Math.floor(u/60)*60)]:p?['rac',8000]:['ric',12]].map(([k,q],i)=>({k,q,d:GEMME_S[i],i}))};
// b: conto alla partenza, t: tempo di gioco alla partenza, u: ultimo progresso raccontato, e: 0 in corso, 1 riuscita, 2 premio ritirato, 3 tempo finito
const iniziaS=(s,o)=>({k:o.k,q:o.q,d:o.d,b:SFIDE[o.k].v?.(s)||0,t:s.gioco,u:0,e:0}),fattoS=(s,o=s.sfi)=>o.k=='casa'||SFIDE[o.k].reg?s.house:Math.max(0,Math.min(o.q,SFIDE[o.k].v(s)-o.b)),restaS=(s,o=s.sfi)=>Math.max(0,o.q-(s.gioco-o.t));
// ---------- diario: r: quanti prestigi prima, k: podere, c: tempo per finire la casa, t: tempo in tutto (0 se non si sa), l: monete, s: semi, f: sfida vinta
const MAX_DIA=40,vociD=s=>({r:s.runs,k:s.pod.k,c:s.ini.c,t:s.ini.g==null?0:s.gioco-s.ini.g,l:s.life,s:0,f:s.sfi&&(s.sfi.e==1||s.sfi.e==2)?s.sfi.k:0});
const nuovo=(name='')=>({via:{o:null,s:null,p:null,f:null},ini:{g:0,c:0},sfi:null,dia:[],rec:{c:0,l:0,v:0,visto:false},v:1,cassa:0,eco:17,eq:1,name,coins:0,life:0,plots:[null],sel:0,unl:1,lv:[0,0,0,0,0,0],cnt:[0,0,0,0,0,0],bag:[0,0,0,0,0,0],house:0,up:{conc:0,zappa:0,racc:0,semi:0,talpa:0,tempo:0,guad:0,rad:0,cas:0,mano:0},gold:0,spi:{a:0,b:0,r:0,c:0,m:0,o:0,h:0,i:0,w7:0,t9:0,t15:0,tr:0,ce:0},inc:nuovoIncroci(),mut:nuoveMut(),oss:nuovoOss(),vis:nuovaVis(),ram:nuovoRam(),runs:0,gemme:0,perm:nuoviPerm(),doppio:0,evento:120,pub:{g:'',n:0},st:nuovoStagno(),po:nuovoPollaio(),fr:nuovoFrutteto(),mer:{visto:false,fatte:0,r:[]},mom:null,pau:{},fat:1,quanti:1,alb:nuovoAlbum(),met:nuovoMeteo(),pod:{k:null,p:[],n:{}},mest:nuoviMest(),arr:{o:1,s:1,p:1,f:1},dec:nuoveDec(),col:nuovoColosso(),car:nuovoCarro(),fie:nuovaFiera(),fes:nuoveFes(),stelle:0,guida:false,gdia:false,don:{g:0,n:0},pres:{g:'',n:0},primo:0,mute:false,musica:true,gioco:0,gg:GIORNATA,t:0});
// i primi acquisti restano facili; dopo la soglia ogni passo costa un po' di più del precedente
const salita=(l,da,k)=>k**Math.max(0,l-da);
const costoZolla=(s,n)=>Math.round(5*2**(n-1)*salita(n,6,1.06)*caroZ(s));
const SCONTO=[1,1,.8,.6,.45,.35]; // livelli meno cari, in proporzione, per le colture lente
const costoLiv=(s,c)=>Math.round(COLTURE[c].v*8*SCONTO[c]*1.6**s.lv[c]*salita(s.lv[c],5,1.05)*caroZ(s));
const costoMig=(s,k)=>Math.round(MIGLIORIE[k].c*MIGLIORIE[k].k**s.up[k]*salita(s.up[k],2,MIGLIORIE[k].s||1.1)*caroZ(s));
const PESO=[1,.7,.25,.09,.035,.014]; // le colture lente raggiungono prima i traguardi
const soglia=(c,i)=>Math.max(i+1,Math.round(TRAGUARDI[i]*PESO[c]));
const maestria=(s,c)=>TRAGUARDI.filter((x,i)=>s.cnt[c]>=soglia(c,i)).length;
// carota: +0,5 monete per ognuno dei primi 10 livelli, poi +0,3; le altre +30% del valore base
const base=(s,c)=>{const l=s.lv[c];return c?COLTURE[c].v*(1+.3*l):1+.5*Math.min(l,10)+.3*Math.max(0,l-10)};
// prezzi a passi esatti (mezza moneta per la carota, intera per le altre): prezzo x quantità è uguale al totale mostrato
const proprio=(s,c)=>base(s,c)*1.5**maestria(s,c)*1.2**s.house*(1+.1*s.gold)*fama(s,'o')*cresceZ(s,'o')*valR(s,'o');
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
const ritmoOff=(s,c=s.sel)=>s.up.racc&&s.up.semi?quotaS(s)*(1+doppioO(s))*Math.min(s.plots.length/(durata(s,c)*(1-pRad(s))+1),1/passoAiuto(s,Math.min(s.up.racc,s.up.semi),'o')):0;
// il terzo aiutante di ogni zona, dal settimo prestigio. A gioco chiuso si somma ai primi due: in orto e stagno fa due lavori, quindi conta per metà
// terzo aiutante: si pianta sull'albero, uno per zona. Non raccoglie: con lui gli altri ci mettono la metà
const PODERI_TERZO=7,TERZI={talpa:{z:'o',con:['racc','semi'],n:"Taupe à tout faire"},papera:{z:'s',con:['lontra','rana'],n:"Canard pêcheur"},pecora:{z:'p',con:['cane','maiale'],n:"Brebis des œufs"},procione:{z:'f',con:['scoia','orso'],n:"Raton des fruits"}};
const doppioO=(s,l=s.up.zappa)=>.04*l,doppiaF=s=>sceltoR(s,'f',0)?RAMO.doppio:0; // probabilità di raccogliere il doppio, nell'orto e nel frutteto
const piuSemi=s=>pd(s,'semi')*(ram(s,'s2')?RAMO.argento:1),semiOro=s=>Math.floor((s.life/semeBase(s))**.45*piuSemi(s)+1e-9),monetePerSemi=(n,s)=>semeBase(s)*(n/(s?piuSemi(s):1))**(1/.45);
// ---------- albero dei semi d'oro: ogni seme si pianta una volta sola e continua a dare il suo +10%. Resta per sempre.
// Ogni ramo ha quattro passi: la partenza, un bivio (si sceglie un lato, l'altro si chiude), la punta e un secondo bivio. ram[k]: passi fatti; ram.b[k] e ram.b2[k]: lato scelto nei due bivi, 0 o 1; ram.m[k] e ram.m2[k]: 1 se in questo podere si è già cambiato lato
// i e g sono gli innesti fra due rami vicini, l le mutazioni, c la cima, n gli anelli del tronco, senza fine
// u il ramo delle mutazioni, sotto terra: tre passi e un bivio solo, si apre dopo l
// to, ts, tp, tf la seconda chioma: un frutto per zona, dopo la Cima, che ne raddoppia la resa
// r1-r7 le radici, per tutta la fattoria; s1 e s2 i frutti segreti, che chiedono prima un'impresa
const COSTI_RAMO=[4,20,130,500],COSTI_RAD={r1:10,r2:15,r3:30,r4:60,r5:60,r6:400,r7:600,s1:300,s2:300,to:1500,ts:2500,tp:4000,tf:6000,wo:500,ws:700,wp:900,wf:1200},COSTO_CIMA=800,COSTO_LAB=2,COSTI_U=[40,200,900],COSTO_INN=150,COSTO_ANELLO=400,PIU_ANELLO=1.5,RAMO={val:1.25,vel:1.4,mano:.5,zolla:.05,presa:1,volo:1,giganti:.1,re:2,oro:.1,gallina:10,doppio:.35,miele:.3,regina:2,svelti:1.4,ore:1,off:1.3,capo:1.3,aiuto:3,innesto:.05,cima:1.5,anello:.1,giganteO:.6,covata:.6,rinasce:.1,diamante:900,due:.25,festa:2,ogniFesta:300,duraFesta:60,cuore:1.5,mangime:.5,uova:1.2,fiori:.6,ali:2,mani:.5,vicini:1.5,trifoglio:1.3,mercante:.6,lucciole:1.2,argento:1.1,zolle:8,semi:4,tre:3,mutaz:1.25,famiglia:1.5,coppia:.1,memoria:.25,chioma:2,terzo:2};
// ogni frutto: nome, cosa fa, effetto in breve. Nei rami: partenza, i due lati del bivio, punta
const ALBERO={
 o:{n:"Potager",f:[["Potager prêt","Commence avec 8 parcelles, tomate, chou et fraise","8 parcelles et 3 légumes"],["Terre fertile","Tout ce que tu plantes pousse plus vite","Pousse +40%"],["Grandes mains","Une touche récolte ou sème toute la rangée, et tu gagnes plus à la main","Rangée entière, à la main +50%"],["Citrouille d'or","Plus tu as de parcelles, plus chaque légume vaut cher","Valeur +5% par parcelle"],["Terre de géants","Les légumes géants poussent plus souvent, même sans métier","Géants plus souvent"],["Parcelles éveillées","Les plantes renaissent déjà mûres plus souvent","Repousse immédiate +10%"]]},
 s:{n:"Étang",f:[["Pêche fraîche","Tu commences avec trois poissons, et ils se vendent mieux","3 poissons, valeur +25%"],["Prise au vol","Plus de temps pour la prise au vol, et une plus belle récompense","+1 seconde, prime +100%"],["Eaux profondes","Tu pêches plus souvent des géants, avec les aides aussi","Géants +10%"],["Poisson d'or","Les poissons géants valent beaucoup plus","Géants : valeur x2"],["Poisson à la gemme","De temps en temps, un poisson géant apporte un diamant","1 diamant toutes les 15 minutes"],["Hameçon double","Tu prends plus souvent deux poissons avec une seule canne","Deux poissons +25%"]]},
 a:{n:"Aides",f:[["Amis fidèles","Commence avec la marmotte et le lapin","2 aides offertes"],["Pattes agiles","Les aides de chaque zone sont plus rapides","Vitesse +40%"],["Longues nuits","Les aides travaillent plus longtemps quand le jeu est fermé","Hors ligne : +1 heure et +30%"],["Patte d'or","Tu commences avec les aides de chaque zone, déjà doués et plus rapides","8 au niveau 3, vitesse +30%"],["Fête à la ferme","Toutes les 5 minutes, toutes les aides courent pendant une minute","Une minute à vitesse x2"],["Zone de cœur","Les aides de la zone que tu regardes sont plus rapides","Vitesse +50% où tu regardes"]]},
 p:{n:"Poulailler",f:[["Nid plein","Tu commences avec trois poules, et les œufs se vendent mieux","3 poules, valeur +25%"],["Ponte rapide","Les poules pondent plus vite","Vitesse +40%"],["Œufs d'or","Tu trouves plus souvent des œufs d'or","Œufs d'or +10%"],["Poule d'or","Les œufs d'or valent x10 au lieu de x5","Œufs d'or x10"],["Garde-manger plein","Le grain dure deux fois plus et les poules pondent plus vite","Grain x2, vitesse +20%"],["Joyeuse couvée","Les poussins arrivent plus souvent, même sans métier","Couvées plus souvent"]]},
 f:{n:"Verger",f:[["Fruits mûrs","Tu commences avec trois fruits, et ils se vendent mieux","3 fruits, valeur +25%"],["Branches chargées","Parfois, un arbre donne deux fruits d'un coup","Fruit double 35%"],["Miel épais","Le miel vaut plus","Miel +30%"],["Abeille d'or","Le miel vaut le double","Miel x2"],["Long printemps","Les arbres fleurissent plus souvent, et une récolte en fleurs vaut x5","Floraisons plus souvent"],["Ailes légères","Les abeilles volent deux fois plus longtemps, et les fruits mûrissent plus vite","Vol des abeilles x2"]]},
 l:{n:"Tronc",f:[["Mutations","Réunis deux produits et un nouveau naît","Débloque les mutations"]]},
 u:{n:"Mutations",f:[["Mutations riches","Les mutations de toutes les zones valent plus","Valeur +25%"],["Doigts d'or","Les mutations frénétiques valent plus quand tu les récoltes au doigt","Au doigt +50%"],["Soin patient","Les mutations calmes valent plus quand les aides les récoltent","Avec les aides +50%"],["Récolte jumelle","Parfois, une mutation en donne deux d'un coup","Deux d'un coup 10%"]]},
 i:{n:"Greffe",f:[["Engrais de poisson","Plus tu as de cannes à l'étang, plus le potager pousse vite","Potager +5% par canne"]]},
 g:{n:"Greffe",f:[["Poules jardinières","Plus tu as de nids au poulailler, plus les fruits mûrissent vite","Fruits +5% par nid"]]},
 c:{n:"Cime",f:[["Étoile d'or","Les produits de chaque zone valent plus","Tout +50%"]]},
 n:{n:"Tronc",f:[["Anneaux du tronc","Chaque anneau augmente la valeur de tout, et un sur cinq est spécial : il donne 50%. Il y en a sans fin","Tout +10% par anneau"]]},
 r1:{n:"Racines",f:[["Héritage","Tu commences chaque nouvelle ferme avec les pièces pour la quatrième réparation de la maison","Des pièces à chaque départ"]]},
 r2:{n:"Racines",f:[["Mains d'artisan","Les trois premières réparations de la maison coûtent moitié prix","3 réparations à moitié prix"]]},
 r3:{n:"Racines",f:[["Bon voisinage","Les demandes du marché paient plus","Demandes +50%"]]},
 r4:{n:"Racines",f:[["Trèfle à quatre feuilles","Tu trouves plus souvent des produits rares, dans chaque zone","Produits rares +30%"]]},
 r5:{n:"Racines",f:[["Ami du marchand","Le marchand passe plus souvent et apporte une offre de plus","4 offres, plus de visites"]]},
 r6:{n:"Racines",f:[["Mémoire de la ferme","Dans chaque nouvelle ferme, les produits repartent avec un quart de leurs niveaux","Garde 1/4 des niveaux"]]},
 r7:{n:"Racines",f:[["Régisseur de confiance","Achète tout seul les niveaux des produits que tu cultives, les outils et les aides de toutes les zones. Il dépense chaque fois au plus un dixième des pièces","Achète les améliorations tout seul"]]},
 to:{n:"Seconde couronne",f:[["Potager d'or","Une nouvelle couronne au-dessus de la Cime : le potager rapporte le double","Potager x2"]]},
 ts:{n:"Seconde couronne",f:[["Lac d'or","Une nouvelle couronne au-dessus de la Cime : l'étang rapporte le double","Étang x2"]]},
 tp:{n:"Seconde couronne",f:[["Nid d'or","Une nouvelle couronne au-dessus de la Cime : le poulailler rapporte le double","Poulailler x2"]]},
 tf:{n:"Seconde couronne",f:[["Fleur d'or","Une nouvelle couronne au-dessus de la Cime : le verger rapporte le double, miel compris","Verger x2"]]},
 wo:{n:"Troisième aide",f:[["Taupe à tout faire","Marmotte et lapin récoltent et sèment en deux fois moins de temps","Temps divisé par deux"]]},
 ws:{n:"Troisième aide",f:[["Canard pêcheur","Loutre et grenouille pêchent et relancent les lignes en deux fois moins de temps","Temps divisé par deux"]]},
 wp:{n:"Troisième aide",f:[["Brebis des œufs","Chiot et cochonnet ramassent les œufs et apportent le grain en deux fois moins de temps","Temps divisé par deux"]]},
 wf:{n:"Troisième aide",f:[["Raton des fruits","Écureuil et ourson récoltent fruits et miel en deux fois moins de temps","Temps divisé par deux"]]},
 s1:{n:"Secret",f:[["Lucioles","Les lucioles habitent l'arbre : tout vaut plus","Tout +20%"]]},
 s2:{n:"Secret",f:[["Feuilles d'argent","L'arbre brille, et chaque prestige te donne plus de graines d'or","Graines d'or +10%"]]}};
const INNESTI={i:['o','s'],g:['p','f']},nuovoRam=()=>({al:2,o:0,s:0,p:0,f:0,a:0,l:0,i:0,g:0,u:0,c:0,n:0,r1:0,r2:0,r3:0,r4:0,r5:0,r6:0,r7:0,s1:0,s2:0,to:0,ts:0,tp:0,tf:0,wo:0,ws:0,wp:0,wf:0,dia:0,b:{},m:{},b2:{},m2:{}}),RAMI=['o','s','a','p','f'],conBivio=k=>k=='u'||RAMI.includes(k),CIMA_R=4,RADICI=['r1','r2','r3','r4','r5','r6','r7'],CHIOMA_R=['to','ts','tp','tf'],TERZO_R=['wo','ws','wp','wf'],SEGRETI=['s1','s2'],FRUTTI_R=[...RAMI,'l','u','i','g','c','n',...RADICI,...SEGRETI,...CHIOMA_R,...TERZO_R];
const ram=(s,k)=>s.ram?.[k]||0,latoR=(s,k)=>s.ram?.b?.[k]||0,sceltoR=(s,k,j)=>ram(s,k)>1&&latoR(s,k)==j,altoR=(s,k,j)=>ram(s,k)>3&&(s.ram.b2?.[k]||0)==j,gradinoR=i=>[0,1,1,2,3,3][i],maxR=k=>k=='n'?1/0:k=='u'?COSTI_U.length:RAMI.includes(k)?4:1; // gradinoR: a che passo del ramo sta ogni frutto
const costoRamo=(k,i)=>k=='c'?COSTO_CIMA:k=='l'?COSTO_LAB:k=='u'?COSTI_U[i]:k=='n'?Math.round(COSTO_ANELLO*PIU_ANELLO**i/10)*10:INNESTI[k]?COSTO_INN:COSTI_RAD[k]||COSTI_RAMO[i],spesiR=s=>FRUTTI_R.reduce((t,k)=>{for(let i=0;i<ram(s,k);i++)t+=costoRamo(k,i);return t},0),liberiR=s=>Math.max(0,s.gold-spesiR(s));
// imprese dei frutti segreti: quanto si è fatto e quanto serve
const impresaR=(s,k)=>k=='s1'?[Math.min(50,s.alb.gig),50]:[Math.max(...LETTERE.map(z=>s.alb[z].filter((x,c)=>stelleA(s,z,c)>0).length)),6],fattaR=(s,k)=>{const [a,b]=impresaR(s,k);return a>=b};
const apertoR=(s,k)=>k=='p'||k=='tp'?s.runs>=PODERI_POLLAIO:k=='f'||k=='tf'?s.runs>=PODERI_FRUTTETO:true,chiusoR=(s,k)=>!apertoR(s,k)||TERZO_R.includes(k)&&s.runs<PODERI_TERZO||k=='u'&&!ram(s,'l')||k=='c'&&RAMI.filter(r=>ram(s,r)>2).length<CIMA_R||(k=='n'||CHIOMA_R.includes(k))&&!ram(s,'c')||!!INNESTI[k]&&INNESTI[k].some(r=>ram(s,r)<3)||SEGRETI.includes(k)&&!fattaR(s,k),haAlbero=s=>s.runs>0;
const maturaR=(s,k)=>haAlbero(s)&&!chiusoR(s,k)&&ram(s,k)<maxR(k)&&liberiR(s)>=costoRamo(k,ram(s,k)); // si può piantare adesso
// pianta il prossimo frutto di un ramo; al bivio j dice quale lato. cambiaR: passa all'altro lato, gratis, una volta per podere
const piantaR=(s,k,j=0)=>{if(!maturaR(s,k))return false;if(conBivio(k)){if(ram(s,k)==1)s.ram.b[k]=j;if(ram(s,k)==3)s.ram.b2[k]=j}s.ram[k]=ram(s,k)+1;if(k=='o'&&altoR(s,'o',0)&&!s.mest.g.o)s.mest.nu=1;dote(s);return true};
// g: il gradino del bivio, 1 o 3
const puoCambiareR=(s,k,g=1)=>conBivio(k)&&ram(s,k)>g&&!s.ram[g>1?'m2':'m'][k],cambiaR=(s,k,g=1)=>{if(!puoCambiareR(s,k,g))return false;const b=s.ram[g>1?'b2':'b'];b[k]=1-(b[k]||0);s.ram[g>1?'m2':'m'][k]=1;if(k=='o'&&g>1&&altoR(s,'o',0)&&!s.mest.g.o)s.mest.nu=1;return true};
// l'albero di prima (senza al) torna in semi, tutti da ripiantare. Le mutazioni restano aperte, perché c'è chi le sta coltivando
const portaR=r=>r?.al==2?{...nuovoRam(),...r,b:{...r.b},m:{...r.m},b2:{...r.b2},m2:{...r.m2},v:r.r1==null?null:r.v}:{...nuovoRam(),l:r?.l?1:0,rifatto:+RAMI.some(k=>r?.[k])};
// anelli del tronco: +10% l'uno, ma uno ogni OGNI_AN è speciale e dà +50%
const OGNI_AN=5,AN_SPEC=.5,specialeR=n=>n>0&&n%OGNI_AN==0,anelliR=n=>RAMO.anello*n+(AN_SPEC-RAMO.anello)*Math.floor(n/OGNI_AN);
const valR=(s,k)=>(k!='o'&&ram(s,k)?RAMO.val:1)*(k=='o'&&ram(s,'o')>2?1+RAMO.zolla*s.plots.length:1)*(ram(s,'c')?RAMO.cima:1)*(1+anelliR(ram(s,'n')))*(ram(s,'s1')?RAMO.lucciole:1)*(ram(s,'t'+k)?RAMO.chioma:1)*pd(s,k)*pd(s,'val');
const velR=(s,k)=>((k=='o'||k=='f')&&regola(s)=='inv'?LENTO_INV:1)*((k=='o'||k=='p')&&sceltoR(s,k,0)?RAMO.vel:1)*(k=='p'&&altoR(s,'p',0)?RAMO.uova:1)*(k=='o'&&ram(s,'i')?1+RAMO.innesto*s.st.canne.length:k=='f'&&ram(s,'g')?1+RAMO.innesto*s.po.nidi.length:1)*pd(s,'vel'),sveltiR=s=>(sceltoR(s,'a',0)?RAMO.svelti:1)*(ram(s,'a')>2?RAMO.capo:1)*pd(s,'aiuti');
const passoAiuto=(s,l,z)=>ogni(l)/sveltiR(s)/(z&&ram(s,'w'+z)?RAMO.terzo:1),finestra=s=>FINESTRA+(sceltoR(s,'s',0)?RAMO.presa:0),valOro=s=>ram(s,'p')>2?RAMO.gallina:5; // valOro: quanto vale un uovo d'oro
// quello che si trova già pronto: vale subito e all'inizio di ogni podere, senza togliere niente
// Memoria del podere: i livelli dei prodotti ripartono da un quarto di quelli del podere prima
const ricorda=(s,o)=>{if(ram(s,'r6'))for(const [a,b] of [[s,o],[s.st,o.st],[s.po,o.po],[s.fr,o.fr]])a.lv=b.lv.map(l=>Math.floor(l*RAMO.memoria))};
function dote(s){if(ram(s,'o')){while(s.plots.length<RAMO.zolle)s.plots.push(null);s.unl=Math.max(s.unl,RAMO.semi)}for(const [k,z] of [['s',s.st],['p',s.po],['f',s.fr]])if(ram(s,k))z.unl=Math.max(z.unl,RAMO.tre);
 const a=regola(s)=='mani'?0:ram(s,'a'),d=(u,...k)=>k.forEach(k=>u[k]=Math.max(a>2?RAMO.aiuto:1,u[k]));if(a)d(s.up,'racc','semi');if(a>2){d(s.st.up,'lontra','rana');d(s.po.up,'cane','maiale');d(s.fr.up,'scoia','orso')}
 for(const k in TERZI){const z=TERZI[k].z;(z=='o'?s:s[PARTE_M[z]]).up[k]=regola(s)=='mani'?0:ram(s,'w'+z)}return s} // il terzo aiutante segue il suo frutto
// ---------- diamanti: arrivano da eventi a sorpresa, pubblicità, acquisti e, una volta sola, da obiettivi, album e rarità; il prestigio non li tocca
const EVENTO=[300,600],DURATA_EVENTO=22; // secondi di gioco fra una sorpresa e l'altra, e quanto resta sullo schermo
const premioEvento=(x=Math.random())=>x<.7?1:x<.95?2:5;
const PUBBLICITA={premio:2,alGiorno:5,secondi:5},PACCHETTI=[50,150,500],NEGOZIO=false; // NEGOZIO: diventa true quando i diamanti si potranno comprare davvero
const USI={lampo:{n:"Récolte immédiate",c:8},doppio:{n:"Gains doublés",c:8,sec:600},salto:{n:"Saut dans le temps",c:20,sec:1800}};
// quanto renderebbero gli aiutanti a ritmo pieno in un certo tempo, come se si giocasse: contano anche pesci grandi, uova d'oro e i bonus fortunati
const resaAiutanti=(s,sec)=>{const q=quotaS(s),p=s.perm,v=z=>Math.floor(ritmoVia(s,z)/q*sec)*valVia(s,z);return Math.floor(v('o')*(1+4*PERM.cinque.passo*p.cinque)+v('s')*mediaTaglia(s)*(1+4*PERM.pesca5.passo*p.pesca5)*(1+SPECIALI.tarta.passo*p.tarta)+v('p')*mediaOro(s)*(1+4*PERM.uova5.passo*(p.uova5||0))+v('f')*(1+4*PERM.frutta5.passo*(p.frutta5||0)))};
// ---------- stagno: si apre con la quarta riparazione della casa. I pesci lenti rendono di più per canna, ma vanno sbloccati e migliorati
const CASA_STAGNO=4,haStagno=s=>s.house>=CASA_STAGNO&&regola(s)!='una';
const PESCI=[
 {n:"Ablette",art:"ablettes",t:8,v:200,sblocco:0},
 {n:"Carpe",art:"carpes",t:20,v:700,sblocco:4e4},
 {n:"Truite",art:"truites",t:45,v:2500,sblocco:4e5},
 {n:"Brochet",art:"brochets",t:120,v:9000,sblocco:3e6},
 {n:"Silure",art:"silures",t:300,v:5e4,sblocco:25e6},
 {n:"Esturgeon doré",art:"esturgeons dorés",t:720,v:35e4,sblocco:12e7}];
const FINESTRA=1.5; // secondi dall'abbocco per la presa al volo
// ogni ampliamento allarga lo stagno e aggiunge una postazione con la sua canna; il livello è il numero di canne
const STAGNI=[
 {n:"Mare boueuse"},
 {n:"Étang propre",fai:"Nettoyer la mare",d:"Adieu la boue : eau claire, clôture réparée, un panneau et la deuxième canne."},
 {n:"Étang fleuri",fai:"Creuser à droite",d:"Nénuphars, buissons fleuris, tulipes et la troisième canne."},
 {n:"Étang aux roseaux",fai:"Agrandir vers les collines",d:"Plus d'eau, des roseaux, une barque et la quatrième canne à pêche."},
 {n:"Lac de pierre",fai:"Construire la rive en pierre",d:"Une rive en pierre, deux lanternes et la cinquième canne."},
 {n:"Lac à la cascade",fai:"Amener la cascade",d:"Une grande cascade avec un arc-en-ciel et la sixième canne."}];
const COSTI_CANNE=[0,2e4,15e4,1e6,7e6,45e6],MAXCANNE=6;
const MIGLIORIE_ST={
 esca:{n:"Appât parfumé",d:"Les poissons mordent plus tôt",eti:"Vitesse",va:l=>`+${6*l}%`,ora:l=>`Vitesse +${6*l}%`,c:15e3,k:3,max:12},
 lenza:{n:"Ligne solide",d:(l,s)=>`Les gros poissons valent le double. Géants (x${virg(valG(s))}) : ${Math.round(100*pGigante(s,l))}%`,eti:"Gros",va:l=>`${15+3*l}%`,ora:(l,s)=>`${15+3*l}% gros, ${Math.round(100*pGigante(s,l))}% géants`,c:2e4,k:3.2,max:10},
 muli:{n:"Moulinet rapide",d:"Les poissons valent plus si tu tires tout de suite",eti:"Bonus",va:(l,s)=>`+${Math.round(100*bonusVolo(s,l))-100}%`,ora:(l,s)=>`+${Math.round(100*bonusVolo(s,l))-100}% si tu tires vite`,c:12e3,k:2.8,max:10},
 lontra:{n:"Loutre pêcheuse",d:"Remonte les poissons",ora:oraAiuto,c:5e4,k:2.5,s:1,max:10},
 rana:{n:"Grenouille lanceuse",d:"Lance les lignes vides",ora:oraAiuto,c:8e4,k:2.5,s:1,max:10},
 amo:{nu:1,n:"Hameçon double",d:"Parfois, la ligne remonte deux poissons",eti:"Deux poissons",va:(l,s)=>`${Math.round(100*pAmo(s,l))}%`,c:2e10,k:4,max:10},
 past:{nu:1,n:"Amorçage",d:"Après une prise au vol, le poisson suivant mord plus tôt",eti:"Attente",va:(l,s)=>l?`-${Math.round(100*pPast(s,l))}%`:'0%',c:1e10,k:4,max:10},
 rich:{nu:1,n:"Appel du lac",d:"Les poissons géants mordent plus souvent et valent plus",eti:"Géants",va:(l,s)=>`${virg(100*pGigante(s,s.st.up.lenza,l))}%, x${virg(valG(s,l))}`,c:3e10,k:4,max:10}};
const PESO_ST=[1,.5,.22,.09,.036,.015, .6,.25,.09,.04,.02,.014,.22];
const sogliaP=(c,i)=>Math.max(i+1,Math.round(TRAGUARDI[i]*PESO_ST[c]));
const maestriaP=(s,c)=>TRAGUARDI.filter((x,i)=>s.st.cnt[c]>=sogliaP(c,i)).length;
const costoLivP=(s,c)=>Math.round(PESCI[c].v*8*SCONTO[c]*1.6**s.st.lv[c]*salita(s.st.lv[c],5,1.07)*caroZ(s));
const costoMigP=(s,k)=>Math.round(MIGLIORIE_ST[k].c*MIGLIORIE_ST[k].k**s.st.up[k]*salita(s.st.up[k],2,MIGLIORIE_ST[k].s||1.1)*caroZ(s));
const proprioP=(s,c)=>PESCI[c].v*(1+.3*s.st.lv[c])*1.5**maestriaP(s,c)*1.2**s.house*(1+.1*s.gold)*fama(s,'s')*resaZ(s,'s')*valR(s,'s');
const prezzoP=(s,c)=>c>5?valoreM(s,'s',c-6):conBonus(Math.ceil(proprioP(s,c)+traino(s,'s',c)-1e-6),s.perm.pes[c],s.stelle+bellezza(s),luceO(s,'s'));
const velocitaP=s=>svelto(s,'svS')/((1+.06*s.st.up.esca)*velR(s,'s'));
const durataP=(s,c)=>prodM('s',c).t*velocitaP(s);
const pGigante=(s,l=s.st.up.lenza,h=s.st.up.rich)=>.03+.01*l+.008*h+(sceltoR(s,'s',1)?RAMO.giganti:0),pGrande=s=>.15+.03*s.st.up.lenza,mediaTaglia=s=>1+pGrande(s)+(valG(s)-1)*pGigante(s);
const taglia=(s,r=Math.random())=>r<pGigante(s)?5:r<pGigante(s)+pGrande(s)?2:1;
const bonusVolo=(s,l=s.st.up.muli)=>1.5+.1*l+(sceltoR(s,'s',0)?RAMO.volo:0);
// pesci al secondo a gioco chiuso: servono lontra e ranocchio
const ritmoOffP=(s,c=s.st.sel)=>haStagno(s)&&s.st.up.lontra&&s.st.up.rana?quotaS(s)*(1+pAmo(s))*Math.min(s.st.canne.length/(durataP(s,c)+1),1/passoAiuto(s,Math.min(s.st.up.lontra,s.st.up.rana),'s')):0;
// ---------- pollaio: terza zona, si apre dopo qualche prestigio quando la casa è quasi finita. Le galline depongono da sole
const PODERI_POLLAIO=3,CASA_POLLAIO=6,haPollaio=s=>s.runs>=PODERI_POLLAIO&&s.house>=CASA_POLLAIO&&regola(s)!='una';
const GALLINE=[
 {n:"Poule blanche",uovo:"Œufs blancs",t:12,v:1e4,sblocco:0},
 {n:"Poule rousse",uovo:"Œufs rosés",t:40,v:38e3,sblocco:7e7},
 {n:"Poule bleue",uovo:"Œufs bleus",t:90,v:11e4,sblocco:5e8},
 {n:"Poule noire",uovo:"Œufs en chocolat",t:240,v:36e4,sblocco:3e9},
 {n:"Poule huppée",uovo:"Œufs à pois",t:360,v:8e5,sblocco:15e9},
 {n:"Poule dorée",uovo:"Œufs royaux",t:720,v:29e5,sblocco:7e10}];
const MAXUOVA=3; // uova che aspettano in un nido: poi la gallina si ferma
const POLLAI=[
 {n:"Poulailler abandonné"},
 {n:"Poulailler réparé",fai:"Réparer le toit",d:"Planches neuves, plus de trous et le deuxième nid."},
 {n:"Poulailler rouge",fai:"Peindre les murs",d:"Une belle couche de rouge et le troisième nid."},
 {n:"Poulailler clôturé",fai:"Construire la clôture",d:"Une clôture blanche tout autour et le quatrième nid."},
 {n:"Grand poulailler",fai:"Agrandir le poulailler",d:"Une aile neuve, des bottes de foin et le cinquième nid."},
 {n:"Poulailler royal",fai:"Construire la tourelle",d:"La tourelle avec sa girouette et le sixième nid."}];
const COSTI_NIDI=[0,4e7,3e8,2e9,1e10,5e10],MAXNIDI=6;
const ciboMax=s=>90+30*s.po.up.mangia,VERSATA=4; // secondi di mangime nella mangiatoia; quanti ne aggiunge il maialino a ogni gesto
const MIGLIORIE_PO={
 grano:{n:"Grain riche",d:"Les poules pondent plus tôt",eti:"Vitesse",va:l=>`+${6*l}%`,ora:l=>`Vitesse +${6*l}%`,c:25e6,k:2.2,max:12},
 mangia:{n:"Grande mangeoire",d:"Se vide plus lentement",eti:"Dure",va:(l,s)=>`${(90+30*l)}\u00a0s`,ora:(l,s)=>`Dure ${90+30*l} s`,c:15e6,k:2,max:10},
 oro:{n:"Paille dorée",d:"Tu trouves plus souvent des œufs d'or",eti:"Œufs d'or",va:(l,s)=>`${Math.round(100*pOro(s,l))}%`,ora:(l,s)=>`${Math.round(100*pOro(s,l))}% d'œufs d'or`,c:35e6,k:2.3,max:10},
 cane:{n:"Chiot ramasseur",d:"Ramasse les œufs",ora:oraAiuto,c:6e7,k:1.8,s:1,max:10},
 maiale:{n:"Cochonnet nourrisseur",d:"Remplit la mangeoire",ora:oraAiuto,c:6e7,k:1.8,s:1,max:10},
 nidi:{nu:1,n:"Nids douillets",d:"Chaque nid contient plus d'œufs avant que la poule s'arrête",eti:"Œufs",va:(l,s)=>maxUova(s,l)+'',c:1e12,k:30,max:3},
 gem:{nu:1,n:"Œufs jumeaux",d:"Parfois, une poule pond deux œufs d'un coup",eti:"Jumeaux",va:(l,s)=>`${Math.round(100*pGem(s,l))}%`,c:1e12,k:4,max:10},
 gallo:{nu:1,n:"Coq chanteur",d:"Quand il chante, toutes les poules pondent un œuf",eti:"Chante",va:(l,s)=>l?'toutes les '+fraMin(ogniGallo(s,l)):'jamais',c:2e12,k:4,max:10}};
const PESO_PO=[1,.4,.17,.065,.042,.02, .55,.25,.1,.05,.03,.02,.22];
const sogliaU=(c,i)=>Math.max(i+1,Math.round(TRAGUARDI[i]*PESO_PO[c]));
const maestriaU=(s,c)=>TRAGUARDI.filter((x,i)=>s.po.cnt[c]>=sogliaU(c,i)).length;
const costoLivU=(s,c)=>Math.round(GALLINE[c].v*400*SCONTO[c]*1.6**s.po.lv[c]*salita(s.po.lv[c],5,1.07)*caroZ(s));
const costoMigU=(s,k)=>Math.round(MIGLIORIE_PO[k].c*MIGLIORIE_PO[k].k**s.po.up[k]*salita(s.po.up[k],2,MIGLIORIE_PO[k].s||1.1)*caroZ(s));
const proprioU=(s,c)=>GALLINE[c].v*(1+.3*s.po.lv[c])*1.5**maestriaU(s,c)*1.2**s.house*(1+.1*s.gold)*fama(s,'p')*resaZ(s,'p')*valR(s,'p');
const prezzoU=(s,c)=>c>5?valoreM(s,'p',c-6):conBonus(Math.ceil(proprioU(s,c)+traino(s,'p',c)-1e-6),s.perm.uov[c],s.stelle+bellezza(s),luceO(s,'p'));
const velocitaU=s=>svelto(s,'svP')/((1+.06*s.po.up.grano)*velR(s,'p'));
const durataU=(s,c)=>prodM('p',c).t*velocitaU(s);
const pOro=(s,l=s.po.up.oro)=>.05+.02*l+SPECIALI.gatto.passo*(s.perm?.gatto||0)+(sceltoR(s,'p',1)?RAMO.oro:0),mediaOro=s=>1+(valOro(s)-1)*pOro(s);
// uova al secondo a gioco chiuso: servono cagnolino e maialino
const ritmoOffU=(s,c=s.po.sel)=>haPollaio(s)&&s.po.up.cane&&s.po.up.maiale?quotaS(s)*(1+pGem(s))*Math.min(s.po.nidi.length/(durataU(s,c)+1),1/passoAiuto(s,Math.min(s.po.up.cane,s.po.up.maiale),'p')):0;
// ---------- frutteto: quarta zona. Gli alberi restano piantati e rifanno la frutta da soli; mentre cresce, le api riempiono l'arnia.
// Prendere il miele fa uscire le api in volo: per qualche secondo la frutta matura al doppio della velocità
const PODERI_FRUTTETO=5,CASA_FRUTTETO=8,haFrutteto=s=>s.runs>=PODERI_FRUTTETO&&s.house>=CASA_FRUTTETO&&regola(s)!='una';
const FRUTTA=[
 {n:"Cerise",tante:"Cerises",art:"cerises",t:15,v:5e4,sblocco:0},
 {n:"Citron",tante:"Citrons",art:"citrons",t:45,v:18e4,sblocco:8e9},
 {n:"Prune",tante:"Prunes",art:"prunes",t:120,v:6e5,sblocco:6e10},
 {n:"Orange",tante:"Oranges",art:"oranges",t:300,v:19e5,sblocco:35e10},
 {n:"Pomme",tante:"Pommes",art:"pommes",t:420,v:38e5,sblocco:17e11},
 {n:"Grenade",tante:"Grenades",art:"grenades",t:900,v:13e6,sblocco:75e11}];
const FRUTTETI=[
 {n:"Verger à l'abandon"},
 {n:"Verger nettoyé",fai:"Couper les ronces",d:"Adieu ronces et mauvaises herbes, voici le deuxième arbre."},
 {n:"Verger clos",fai:"Construire le muret",d:"Un muret de pierre tout autour et le troisième arbre."},
 {n:"Verger fleuri",fai:"Semer les fleurs",d:"Un pré fleuri pour les abeilles et le quatrième arbre."},
 {n:"Verger des abeilles",fai:"Ajouter deux ruches",d:"Deux autres ruches colorées et le cinquième arbre."},
 {n:"Verger royal",fai:"Construire la pergola",d:"Une pergola de glycines et le sixième arbre."}];
const COSTI_ALBERI=[0,5e9,4e10,25e10,12e11,5e12],MAXALBERI=6;
const nuovoFrutteto=()=>({visto:false,alberi:[null],sel:0,unl:1,lv:[0,0,0,0,0,0],cnt:Array(13).fill(0),miele:0,vm:0,volo:0,cesto:0,up:{pota:0,fiori:0,api:0,scoia:0,orso:0,procione:0,arnia:0,rif:0,fiore:0},fio:0}); // miele: secondi di lavoro delle api, vm: quanto vale quello nell'arnia, volo: secondi di volo rimasti
const PIENA=150,quotaMiele=(s,l=s.fr.up.fiori)=>(.3+.04*l+(sceltoR(s,'f',1)?RAMO.miele:0)+SPECIALI.regina.passo*(s.perm?.regina||0))*(ram(s,'f')>2?RAMO.regina:1),voloApi=(s,l=s.fr.up.api)=>Math.round((20+4*l)*(1+.15*s.fr.up.arnia))*(altoR(s,'f',1)?RAMO.ali:1); // secondi per riempire l'arnia; il miele vale una quota della frutta che cresce intanto
const MIGLIORIE_FR={
 pota:{n:"Taille",d:"Les fruits mûrissent plus tôt",eti:"Vitesse",va:l=>`+${6*l}%`,ora:l=>`Vitesse +${6*l}%`,c:3e9,k:2.2,max:12},
 fiori:{n:"Fleurs sauvages",d:"Le miel vaut plus",eti:"Miel",va:(l,s)=>`${Math.round(100*quotaMiele(s,l))}%`,ora:(l,s)=>`Miel ${Math.round(100*quotaMiele(s,l))}% des fruits`,c:4e9,k:2.3,max:10},
 api:{n:"Abeilles ouvrières",d:"Le vol des abeilles dure plus longtemps",eti:"Vol",va:(l,s)=>`${voloApi(s,l)}\u00a0s`,ora:(l,s)=>`Vol ${voloApi(s,l)} s`,c:2e9,k:2,max:10},
 scoia:{n:"Écureuil cueilleur",d:"Cueille les fruits",ora:oraAiuto,c:7e9,k:1.8,s:1,max:10},
 orso:{n:"Ourson au miel",d:"Récolte le miel",ora:oraAiuto,c:7e9,k:1.8,s:1,max:10},
 arnia:{nu:1,n:"Grande ruche",d:"Contient plus de miel et les abeilles volent plus longtemps",eti:"Miel",va:(l,s)=>`+${10*l}%`,c:2e13,k:3.5,max:10},
 rif:{nu:1,n:"Seconde floraison",d:"Après la récolte, l'arbre redonne parfois des fruits aussitôt",eti:"Encore des fruits",va:(l,s)=>pct(pRif(s,l)).replace('.',','),c:3e13,k:3.5,max:10},
 fiore:{nu:1,n:"Arbre en fleurs",d:"De temps en temps, un arbre fleurit : sa prochaine récolte vaut x5",eti:"Un",va:(l,s)=>l?'toutes les '+fraMin(ogniFiore(s,l)):'jamais',c:5e13,k:3.5,max:10}};
const PESO_FR=[1,.4,.17,.065,.042,.02, .5,.22,.08,.05,.03,.018,.2];
const sogliaFr=(c,i)=>Math.max(i+1,Math.round(TRAGUARDI[i]*PESO_FR[c]));
const maestriaFr=(s,c)=>TRAGUARDI.filter((x,i)=>s.fr.cnt[c]>=sogliaFr(c,i)).length;
const costoLivFr=(s,c)=>Math.round(FRUTTA[c].v*400*SCONTO[c]*1.6**s.fr.lv[c]*salita(s.fr.lv[c],5,1.07)*caroZ(s));
const costoMigFr=(s,k)=>Math.round(MIGLIORIE_FR[k].c*MIGLIORIE_FR[k].k**s.fr.up[k]*salita(s.fr.up[k],2,MIGLIORIE_FR[k].s||1.1)*caroZ(s));
const proprioFr=(s,c)=>FRUTTA[c].v*(1+.3*s.fr.lv[c])*1.5**maestriaFr(s,c)*1.2**s.house*(1+.1*s.gold)*fama(s,'f')*resaZ(s,'f')*valR(s,'f');
const prezzoFr=(s,c)=>c>5?valoreM(s,'f',c-6):conBonus(Math.ceil(proprioFr(s,c)+traino(s,'f',c)-1e-6),s.perm.fru[c],s.stelle+bellezza(s),luceO(s,'f'));
const velocitaFr=s=>svelto(s,'svF')/((1+.06*s.fr.up.pota)*velR(s,'f'));
const durataFr=(s,c)=>prodM('f',c).t*velocitaFr(s);
// frutti al secondo a gioco chiuso: servono scoiattolo e orsetto. Il miele capita solo mentre si gioca
const ritmoOffFr=(s,c=s.fr.sel)=>haFrutteto(s)&&s.fr.up.scoia&&s.fr.up.orso?quotaS(s)*(1+doppiaF(s))*Math.min(s.fr.alberi.length/(durataFr(s,c)*(1-pRif(s))+1),1/passoAiuto(s,Math.min(s.fr.up.scoia,s.fr.up.orso),'f')):0;
// ---------- mutazioni (nel codice dell'orto: incroci): si sbloccano una volta sola e poi si piantano come gli altri ortaggi
// a, b: i due ortaggi da cui nasce; gem: diamanti per sbloccarlo. Il tempo t e il valore si ricavano dai due prodotti (vedi MUT e valoreM)
const INCROCI=[{n:"Poivron",art:"poivrons",a:0,b:1,gem:3},{n:"Radis",art:"radis",a:0,b:2,gem:5},{n:"Piment",art:"piments",a:1,b:3,gem:8},{n:"Brocoli",art:"brocolis",a:2,b:4,gem:12},{n:"Pastèque",art:'pastèques',a:3,b:5,gem:16},{n:"Ananas",art:'ananas',a:4,b:5,gem:20},{n:"Aubergine",art:"aubergines",a:1,b:4,gem:30}];
// serve il laboratorio, dall'albero d'oro. v: laboratorio già visitato; ok: sbloccati (per sempre); n: quanti raccolti; sel: quello che si sta piantando, o null
// la settima di ogni zona arriva dal nono prestigio ed è di tutte e due le famiglie
const PODERI_SETTE=9,haSette=s=>s.runs>=PODERI_SETTE,quanteZ=s=>haSette(s)?7:6;
const haIncroci=s=>ram(s,'l')>0,nuovoIncroci=()=>({ok:[0,0,0,0,0,0,0],n:[0,0,0,0,0,0,0],sel:null,v:0,lv:[0,0,0,0,0,0,0],cnt:[0,0,0,0,0,0,0]});
const apertoI=(s,k)=>haIncroci(s)&&k<quanteZ(s)&&s.unl>INCROCI[k].b,pronteI=(s,k)=>!!s.inc.ok[k]&&apertoI(s,k),sceltoI=s=>s.inc.sel!=null&&pronteI(s,s.inc.sel)?s.inc.sel:null;
const durataI=(s,k)=>INCROCI[k].t*velocita(s);
const GESTO=1.5,PESO_I=[.7,.3,.1,.04,.02,.014,.25],PREMIO_I=1.02;
// cnt: raccolti in questo podere. Stessi traguardi degli ortaggi, ognuno vale +2%
const sogliaI=(k,i)=>Math.max(i+1,Math.round(TRAGUARDI[i]*PESO_I[k])),maestriaI=(s,k)=>TRAGUARDI.filter((x,i)=>s.inc.cnt[k]>=sogliaI(k,i)).length;
const valoreI=(s,k)=>valoreM(s,'o',k);
// lv: potenziamenti in diamanti, restano per sempre. Costano come quelli permanenti degli ortaggi (PERM.prod)
const PIU_I=.05,MAX_I=10,costoLivI=(s,k)=>PERM.prod.costo(s.inc.lv[k]),costoI=(s,k)=>INCROCI[k].gem;
const ritmoOffI=(s,k)=>s.up.racc&&s.up.semi?quotaS(s)*(1+doppioO(s))*Math.min(s.plots.length/(durataI(s,k)*(1-pRad(s))+1),1/passoAiuto(s,Math.min(s.up.racc,s.up.semi),'o')):0;
// ---------- le mutazioni delle altre zone. Stesse regole dell'orto: a e b i due prodotti da cui nasce, gem diamanti.
// Nelle zone hanno il numero 6 + il loro posto, come nelle zolle: canne, nidi e alberi le trattano come gli altri prodotti
const MUT={o:INCROCI,
 s:[{n:"Poisson rouge",art:"poissons rouges",a:0,b:1,gem:3},{n:"Perche",art:"perches",a:0,b:2,gem:5},{n:"Carpe koï",art:"carpes koï",a:1,b:3,gem:8},{n:"Saumon",art:"saumons",a:2,b:4,gem:12},{n:"Anguille",art:'anguilles',a:3,b:5,gem:16},{n:"Poisson-lune",art:"poissons-lunes",a:4,b:5,gem:20},{n:"Poisson-ange",art:"poissons-anges",a:1,b:4,gem:30}],
 p:[{n:"Poule tachetée",uovo:"Œufs tachetés",art:"poules tachetées",a:0,b:1,gem:3},{n:"Poule lilas",uovo:"Œufs lilas",art:"poules lilas",a:0,b:2,gem:5},{n:"Poule crépuscule",uovo:"Œufs crépuscule",art:"poules crépuscule",a:1,b:3,gem:8},{n:"Poule étoilée",uovo:"Œufs étoilés",art:"poules étoilées",a:2,b:4,gem:12},{n:"Poule tigrée",uovo:"Œufs rayés",art:"poules tigrées",a:3,b:5,gem:16},{n:"Poule arc-en-ciel",uovo:"Œufs arc-en-ciel",art:"poules arc-en-ciel",a:4,b:5,gem:20},{n:"Poule émeraude",uovo:"Œufs émeraude",art:"poules émeraude",a:1,b:4,gem:30}],
 f:[{n:"Pêche",tante:"Pêches",art:"pêches",a:0,b:1,gem:3},{n:"Abricot",tante:"Abricots",art:'abricots',a:0,b:2,gem:5},{n:"Pample­mousse",tante:"Pamplemousses",art:"pamplemousses",a:1,b:3,gem:8},{n:"Poire",tante:"Poires",art:"poires",a:2,b:4,gem:12},{n:"Mangue",tante:"Mangues",art:"mangues",a:3,b:5,gem:16},{n:"Fruit du dragon",tante:"Fruits du dragon",art:"fruits du dragon",a:4,b:5,gem:20},{n:"Carambole",tante:"Caramboles",art:"caramboles",a:1,b:4,gem:30}]};
const LISTE_M={o:COLTURE,s:PESCI,p:GALLINE,f:FRUTTA},prodM=(z,c)=>c>5?MUT[z][c-6]:LISTE_M[z][c],PARTE_M={s:'st',p:'po',f:'fr'};
// tempo: la metà di quello del più veloce dei due prodotti
for(const z in MUT)for(const K of MUT[z])K.t=Math.min(LISTE_M[z][K.a].t,LISTE_M[z][K.b].t)/2;
// ok: sbloccate (per sempre); n: raccolte in tutto; lv: livelli in diamanti; pr: premio della zona completa ritirato; v: pagina già vista
const nuoveMut=()=>({v:0,pr:{o:0,s:0,p:0,f:0},...Object.fromEntries(['s','p','f'].map(z=>[z,{ok:[0,0,0,0,0,0,0],n:[0,0,0,0,0,0,0],lv:[0,0,0,0,0,0,0]}]))});
const datiM=(s,z)=>z=='o'?s.inc:s.mut[z],apertaM=(s,z,k)=>haIncroci(s)&&k<quanteZ(s)&&ZONE[z].unl(s)>MUT[z][k].b,prontaM=(s,z,k)=>!!datiM(s,z).ok[k]&&apertaM(s,z,k);
const sceltaM=(s,z)=>{if(z=='o')return sceltoI(s);const c=s[PARTE_M[z]].sel;return c>5?c-6:null};
const maeM=(s,z,k)=>z=='o'?maestriaI(s,k):({s:maestriaP,p:maestriaU,f:maestriaFr})[z](s,6+k),sogM=(z,k,i)=>z=='o'?sogliaI(k,i):({s:sogliaP,p:sogliaU,f:sogliaFr})[z](6+k,i),cntM=(s,z,k)=>z=='o'?s.inc.cnt[k]:s[PARTE_M[z]].cnt[6+k];
const durM=(s,z,k)=>z=='o'?durataI(s,k):ZONE[z].dur(s,6+k),costoM=(z,k)=>MUT[z][k].gem,costoLivM=(s,z,k)=>PERM.prod.costo(datiM(s,z).lv[k]);
// valore: la somma di quello che valgono adesso i due prodotti, più livelli in diamanti, traguardi ed Elica
const valoreM=(s,z,k)=>{const K=MUT[z][k],v=ZONE[z].val;return Math.round((v(s,K.a)+v(s,K.b))*(1+PIU_I*datiM(s,z).lv[k])*PREMIO_I**maeM(s,z,k)*(ram(s,'u')?RAMO.mutaz:1)*luceO(s,'m'))};
// due famiglie. Le prime tre sono frenetiche: valgono di più se raccolte col dito. Le ultime tre sono tranquille: valgono di più se le raccolgono gli aiutanti, anche a gioco chiuso
const MANO_M=[2,2.5,3],MANO_7={o:2.2,s:1.5,p:2.3,f:2.4},AIUTO_M={o:[1.65,1.9,2.1,2.1],s:[1.2,1.25,1.4,1.05],p:[1.2,1.25,1.4,1.2],f:[1.2,1.25,1.4,1.2]};
const bonusM=(s,z,c,mano)=>c<6?1:c==12&&mano?MANO_7[z]*(sceltoR(s,'u',0)?RAMO.famiglia:1):c<9?(mano?MANO_M[c-6]*(sceltoR(s,'u',0)?RAMO.famiglia:1):1):mano?1:AIUTO_M[z][c-9]*(sceltoR(s,'u',1)?RAMO.famiglia:1);
// Raccolto gemello: 2 quando una mutazione ne dà due
const gemelloM=(s,c)=>c>5&&ram(s,'u')>2&&Math.random()<RAMO.coppia?2:1;
// via: che cosa coltivano gli aiutanti a gioco chiuso, zona per zona (il numero della mutazione, null: quello che si sta coltivando)
const ATTIVA_Z={o:s=>{const k=sceltoI(s);return k==null?s.sel:6+k},s:s=>s.st.sel,p:s=>s.po.sel,f:s=>s.fr.sel},colViaZ=(s,z)=>{const k=s.via?.[z];return k!=null&&prontaM(s,z,k)?6+k:ATTIVA_Z[z](s)};
const ritmoVia=(s,z,c=colViaZ(s,z))=>z=='o'?c>5?ritmoOffI(s,c-6):ritmoOff(s,c):({s:ritmoOffP,p:ritmoOffU,f:ritmoOffFr})[z](s,c),valVia=(s,z,c=colViaZ(s,z))=>Math.round((c>5?valoreM(s,z,c-6):ZONE[z].val(s,c))*bonusM(s,z,c)*(c>5&&ram(s,'u')>2?1+RAMO.coppia:1));
// Fattore di fiducia: il livello che si ripaga prima fra i prodotti in uso (per una mutazione, i due da cui nasce). null se non conviene niente
const QUOTA_FT=.1,PAGA_FT=600,OGNI_FT=2,LIV_Z={o:costoLiv,s:costoLivP,p:costoLivU,f:costoLivFr};
const ATTREZZI_Z={o:[MIGLIORIE,costoMig],s:[MIGLIORIE_ST,costoMigP],p:[MIGLIORIE_PO,costoMigU],f:[MIGLIORIE_FR,costoMigFr]};
const AIUTANTI=Object.values(TERZI).flatMap(t=>t.con),noAiuto=(s,k)=>regola(s)=='mani'&&AIUTANTI.includes(k);
function fattoreC(s){let m=null;for(const z of LETTERE){const u=ZONE[z].unl(s);if(!u)continue;const c=ATTIVA_Z[z](s),k=c-6,L=(z=='o'?s:s[PARTE_M[z]]).lv,v=()=>c>5?valoreM(s,z,k):ZONE[z].val(s,c),r=Math.min(RITMO_MANO[z],ZONE[z].posti(s)/((c>5?durM(s,z,k):ZONE[z].dur(s,c))+GESTO)),v0=v();
 for(const i of c>5?[MUT[z][k].a,MUT[z][k].b]:[c]){const q=LIV_Z[z](s,i);if(i>=u||q>s.coins*QUOTA_FT)continue;L[i]++;const p=q/((v()-v0)*r);L[i]--;if(p>0&&p<=PAGA_FT&&(!m||p<m.p))m={z,c:i,q,p}}}
 // attrezzi e aiutanti: il più economico fra quelli che può pagare, se costa meno del livello trovato
 const coppia=Object.values(TERZI).some(t=>t.con.every(a=>(t.z=='o'?s:s[PARTE_M[t.z]]).up[a]));
 for(const z of LETTERE){if(!ZONE[z].unl(s))continue;const [M,costo]=ATTREZZI_Z[z],up=(z=='o'?s:s[PARTE_M[z]]).up;for(const k in M){if(up[k]>=M[k].max||noAiuto(s,k)||M[k].off&&!coppia)continue;const q=costo(s,k);if(q<=s.coins*QUOTA_FT&&(!m||q<m.q))m={z,k,q}}}
 return m}
const PREMIO_Z=10,completaM=(s,z)=>datiM(s,z).ok.slice(0,6).every(q=>q),premioM=(s,z)=>completaM(s,z)&&!s.mut.pr[z];
// alla fiera ogni mutazione vale più di qualsiasi prodotto normale. Quelle lente valgono di più, così al minuto si equivalgono
const PUNTI_MUT={o:[200,210,220,260,600,1300,220],s:[200,210,260,450,900,1700,260],p:[200,210,360,600,1300,1800,360],f:[200,210,400,750,1600,2100,400]},MANI_MUT=3;
const puntiM=(z,c)=>c<6?PUNTI_F[z][c]:PUNTI_MUT[z][c-6];
const mieM=(s,z)=>haIncroci(s)?MUT[z].map((m,k)=>k).filter(k=>datiM(s,z).ok[k]&&k<quanteZ(s)):[];
// ---------- osservatorio: sei pezzi, ognuno accende una costellazione che dà il 10% per sempre. Si paga solo giocando: ogni pezzo chiede dei traguardi
const PODERI_OSS=4,haOss=s=>s.runs>=PODERI_OSS,PIU_C=.1,nuovoOss=()=>({n:0,visto:false,f:0}); // n: pezzi costruiti; f: poderi fatti quando è stato completato
const COSE_O={runs:["Fermes terminées",s=>s.runs],o:["Légumes récoltés",s=>somma(s.alb.o)+somma(s.inc.n)],s:["Poissons pêchés",s=>somma(s.alb.s)+somma(s.mut.s.n)],p:["Œufs ramassés",s=>somma(s.alb.p)+somma(s.mut.p.n)],f:["Fruits cueillis",s=>somma(s.alb.f)+somma(s.mut.f.n)],
 gig:["Poissons géants pêchés",s=>s.alb.gig],ric:["Demandes livrées",s=>s.mer.fatte],rar:["Raretés trouvées",s=>trovatiR(s)],mut:["Mutations débloquées",s=>['o','s','p','f'].reduce((t,z)=>t+somma(datiM(s,z).ok),0)],sfi:["Défis gagnés",s=>s.rec.v]};
const PEZZI_O=[{n:"Les fondations",c:"Carotte",art:"la Carotte",z:'o',su:"Légumes",q:{runs:5,o:2e4},g:"un petit carré de carottes"},{n:"La tour",c:"Poisson",art:"le Poisson",z:'s',su:"Poissons",q:{runs:6,s:5e3,gig:10},g:"un petit étang"},{n:"La terrasse",c:"Poule",art:"la Poule",z:'p',su:"Œufs",q:{runs:7,p:2e3,ric:40},g:"une clôture et une poule",pl:1},{n:"La coupole",c:"Pomme",art:"la Pomme",z:'f',su:"Fruits",q:{runs:8,f:500,rar:40},g:"deux pommiers",pl:1},{n:"Le télescope",c:"Hélice",art:"l'Hélice",z:'m',su:"Mutations",q:{runs:10,mut:12,sfi:3},g:"des petits lampadaires",pl:1},{n:"La grande lentille",c:"Étoile",art:"la Grande Étoile",z:'t',su:"Tout",q:{runs:12,mut:18,rar:75},g:"les lumières de la terrasse",pl:1}];
// le mutazioni nascono dai prezzi dei due prodotti, che hanno già il bonus della zona e quello di tutto: a loro si aggiunge solo l'Elica
const luceO=(s,z)=>{const n=s.oss?.n||0;return(PEZZI_O.findIndex(p=>p.z==z)<n?1+PIU_C:1)*(z!='m'&&n>5?1+PIU_C:1)};
const vociO=s=>Object.entries(PEZZI_O[s.oss.n]?.q||{}).map(([k,q])=>({k,q,n:COSE_O[k][0],v:Math.min(q,COSE_O[k][1](s))})),prontoO=s=>haOss(s)&&s.oss.n<6&&vociO(s).every(o=>o.v>=o.q);
// ---------- album e obiettivi: contano tutta la storia della fattoria, anche dopo i prestigi. Ogni stella vale +1% su tutte le vendite
const haAlbum=s=>s.unl>3||s.runs>0||s.alb.visto||!!s.spR&&trovatiR(s)>0,STELLE_ALBUM=[100,2000,20000],STELLE_PAGINA=3;
const pesoA={o:PESO,s:PESO_ST,p:PESO_PO,f:PESO_FR};
const sogliaA=(z,c,i)=>Math.max(i+1,Math.round(STELLE_ALBUM[i]*pesoA[z][c]));
const stelleA=(s,z,c)=>STELLE_ALBUM.filter((x,i)=>s.alb[z][c]>=sogliaA(z,c,i)).length;
const paginaPiena=(s,z)=>s.alb[z].every((x,c)=>stelleA(s,z,c)>0);
const somma=a=>a.reduce((x,y)=>x+y,0);
const OBIETTIVI=[
 {n:"Les mains dans la terre",d:"Légumes récoltés",v:s=>COSE_O.o[1](s),q:[500,5e3,5e4]},
 {n:"Patience au bord de l'eau",d:"Poissons pêchés",v:s=>COSE_O.s[1](s),q:[200,2e3,2e4]},
 {n:"Panier plein",d:"Œufs ramassés",v:s=>COSE_O.p[1](s),q:[200,2e3,2e4]},
 {n:"Tirelire",d:"Pièces gagnées en tout",v:s=>s.alb.mon+s.life,q:[1e6,1e10,1e13]},
 {n:"Bon voisinage",d:"Demandes livrées",v:s=>s.mer.fatte,q:[10,60,250]},
 {n:"Tout recommencer",d:"Prestiges effectués",v:s=>s.runs,q:[1,5,15]},
 {n:"Un immense potager",d:"Parcelles dans une même ferme",v:s=>s.alb.zolle,q:[8,16,24]},
 {n:"Eau fraîche",d:"Niveau de l'étang",v:s=>s.alb.canne,q:[2,4,6]},
 {n:"Maison des poules",d:"Niveau du poulailler",v:s=>s.alb.nidi,q:[2,4,6]},
 {n:"Quel monstre",d:"Poissons géants",v:s=>s.alb.gig,q:[5,50,300]},
 {n:"Prise au vol",d:"Poissons tirés dès qu'ils mordent",v:s=>s.alb.volo,q:[20,200,1500]},
 {n:"Ça brille !",d:"Œufs d'or trouvés",v:s=>s.alb.oro,q:[5,50,300]},
 {n:"Amis des animaux",d:"Aides caressées",v:s=>s.alb.cocc,q:[20,150,600]},
 {n:"Regard attentif",d:"Surprises trouvées",v:s=>s.alb.sorp,q:[5,40,200]},
 {n:"La vie à la campagne",d:"Jours passés à la ferme",v:s=>Math.floor(s.gioco/GIORNATA),q:[5,40,200]},
 {n:"Cageots pleins",d:"Fruits cueillis",v:s=>COSE_O.f[1](s),q:[200,2e3,2e4]},
 {n:"Branches chargées",d:"Niveau du verger",v:s=>s.alb.alberi,q:[2,4,6]},
 {n:"Doux labeur",d:"Pots de miel récoltés",v:s=>s.alb.miele,q:[10,100,600]}]; // nuovi obiettivi sempre in fondo: novità e premi salvati usano la posizione
const stelleO=(s,i)=>{const v=OBIETTIVI[i].v(s);return OBIETTIVI[i].q.filter(q=>v>=q).length};
const totO=s=>somma(OBIETTIVI.map((o,i)=>stelleO(s,i))),totA=s=>somma(LETTERE.map(z=>somma(s.alb[z].map((x,c)=>stelleA(s,z,c)))+(paginaPiena(s,z)?STELLE_PAGINA:0)));
// premi: un diamante per ogni stella di obiettivi e figurine, per ogni pagina completa e per ogni rarità trovata. alb.pre: quanti già ritirati, voce per voce
const stelleT=s=>totO(s)+totA(s),paginaS=(s,z)=>somma(s.alb[z].map((x,c)=>stelleA(s,z,c)))+(paginaPiena(s,z)?STELLE_PAGINA:0);
const guadagnati=(s,k)=>k[0]=='o'?stelleO(s,+k.slice(1)):k[0]=='a'?stelleA(s,k[1],+k[2]):k[0]=='g'?+paginaPiena(s,k[1]):k[0]=='r'?+(s.alb.r[k[1]][+k[2]][+k[3]-1]>0):0;
const dovuti=(s,k)=>Math.max(0,guadagnati(s,k)-(s.alb.pre[k]||0)),ritira=(s,k)=>{const n=dovuti(s,k);if(n)s.alb.pre[k]=guadagnati(s,k);return n}; // segna come ritirati e dice quanti: li accredita chi chiama
const CHIAVI_P=[...OBIETTIVI.map((o,i)=>'o'+i),...LETTERE.flatMap(z=>[...[0,1,2,3,4,5].flatMap(c=>['a'+z+c,...[1,2,3,4].map(q=>'r'+z+c+q)]),'g'+z]),...['i','t','u','v'].flatMap(z=>[0,1,2,3,4,5].flatMap(c=>[1,2,3,4].map(q=>'r'+z+c+q))),...['i','t','u','v'].flatMap(z=>[1,2,3,4].map(q=>'r'+z+6+q))];
const STELLE_MAX=OBIETTIVI.length*3+LETTERE.length*(6*3+STELLE_PAGINA);
// ---------- prodotto del momento: a turno uno dei prodotti sbloccati si vende a più. Vale solo mentre si gioca
const MOMENTO=600,PIU_MOMENTO=1.5; // secondi di gioco, moltiplicatore delle partite salvate prima che fosse su misura
const moltM=(s,z,c)=>s.mom&&s.mom.z==z&&s.mom.c==c?s.mom.m||PIU_MOMENTO:1;
const haMomento=s=>s.unl>(s.runs?1:3); // dopo il primo prestigio bastano due ortaggi fra cui scegliere
// il moltiplicatore è su misura: rende sempre circa il 50% in più del prodotto migliore della zona, al ritmo di chi gioca (aiutanti più qualche tocco)
const VANTAGGIO=1.5,MAX_MOMENTO=4,AIUTI={o:s=>Math.min(s.up.racc,s.up.semi),s:s=>Math.min(s.st.up.lontra,s.st.up.rana)};
function resaM(s,z,c){const Z=ZONE[z],l=AIUTI[z]?.(s)||0;return Math.min(Z.posti(s)/(Z.dur(s,c)+1.5),l?1/passoAiuto(s,l,z)+.4:1)*Z.val(s,c)}
function moltiplicaM(s,z,c){let y=0;for(let j=0;j<ZONE[z].unl(s);j++)y=Math.max(y,resaM(s,z,j));return Math.max(2,Math.ceil(y/resaM(s,z,c)*VANTAGGIO*2-1e-6)/2)}
// mai quello di prima, mai quello che si sta già coltivando, mai uno troppo lento per finire in tempo o troppo debole
function scegliMomento(s,rnd=Math.random){const l=[],sel={o:s.sel,s:s.st.sel,p:s.po.sel,f:s.fr.sel},p=s.mom;
 for(const z in ZONE)for(let c=0;c<ZONE[z].unl(s);c++)if(c!=sel[z]&&ZONE[z].dur(s,c)<=MOMENTO/2&&!(p&&p.z==z&&p.c==c))l.push({z,c,m:moltiplicaM(s,z,c)});
 if(!l.length)return null;const b=l.filter(x=>x.m<=MAX_MOMENTO),q=b.length?b:[l.sort((a,b)=>a.m-b.m)[0]],x=q[Math.floor(rnd()*q.length)];return{...x,f:s.gioco+MOMENTO}}
// ---------- richieste del mercato: gli abitanti chiedono prodotti e pagano un premio in più. Nessuna scadenza
const haRichieste=s=>s.runs>0||s.mer.visto||s.unl>1&&s.house>0,postiR=s=>1+haStagno(s)+haPollaio(s);
const ATTESA_R=180,PREMIO_R=45,GEMMA_R=.12; // secondi di gioco prima della prossima (per posto), secondi di guadagno per prodotto, probabilità di un diamante
// zone: o orto, s stagno, p pollaio, f frutteto
const ZONE={o:{lista:COLTURE,unl:s=>s.unl,posti:s=>s.plots.length,dur:durata,val:prezzo},s:{lista:PESCI,unl:s=>haStagno(s)?s.st.unl:0,posti:s=>s.st.canne.length,dur:durataP,val:prezzoP},p:{lista:GALLINE,unl:s=>haPollaio(s)?s.po.unl:0,posti:s=>s.po.nidi.length,dur:durataU,val:prezzoU},f:{lista:FRUTTA,unl:s=>haFrutteto(s)?s.fr.unl:0,posti:s=>s.fr.alberi.length,dur:durataFr,val:prezzoFr}};
const ritmoR=(s,z,c)=>Math.min(ZONE[z].posti(s)/(ZONE[z].dur(s,c)+1.5),.8);
// guadagno al secondo di chi gioca con calma, col prodotto migliore di ogni zona. Contano anche raccolto doppio, pesci grandi e uova d'oro: così i premi non restano indietro a fine partita
const resaR=s=>{let t=0;for(const z in ZONE){let m=0;for(let c=0;c<ZONE[z].unl(s);c++)m=Math.max(m,ritmoR(s,z,c)*ZONE[z].val(s,c));t+=m*(z=='o'?(1+doppioO(s))*(1+(multCas(s)-1)/CASSA_N):z=='s'?mediaTaglia(s)*(1+pAmo(s)):z=='p'?mediaOro(s)*(1+pGem(s)):1+doppiaF(s)+quotaMiele(s))}return t*.5};
const premioR=(s,r)=>{const q=resaR(s)*PREMIO_R;return Math.ceil((ram(s,'r3')?RAMO.vicini:1)*r.p.reduce((a,p)=>a+Math.max(q,2*p.n*ZONE[p.z].val(s,p.c)),0))};
const completa=r=>!!r?.p&&r.p.every(p=>p.f>=p.n);
function nuovaRichiesta(s,rnd=Math.random){const usati=s.mer.r.flatMap(r=>r?.p?r.p.map(p=>p.z+p.c):[]),tutti=[];
 for(const z in ZONE)for(let c=0;c<ZONE[z].unl(s);c++)tutti.push({z,c,k:rnd()+(usati.includes(z+c)?5:0)});
 tutti.sort((a,b)=>a.k-b.k);const quanti=Math.min(tutti.length,s.mer.fatte<1?1:1+Math.floor(rnd()*postiR(s)*.999)),scelti=[];
 for(const t of tutti)if(scelti.length<quanti&&!scelti.some(x=>x.z==t.z))scelti.push(t); // prima un prodotto per zona
 for(const t of tutti)if(scelti.length<quanti&&!scelti.includes(t))scelti.push(t);
 const occupati=s.mer.r.map(r=>r?.v),liberi=[0,1,2,3,4].filter(v=>!occupati.includes(v));
 return{v:liberi[Math.floor(rnd()*liberi.length)],g:rnd()<GEMMA_R?1:0,p:scelti.map(({z,c})=>{let n=ritmoR(s,z,c)*60*(.7+rnd()*.6);n=n>10?Math.min(30,Math.round(n/5)*5):Math.max(ZONE[z].posti(s)>3?2:1,Math.round(n));return{z,c,n,f:0}})}}
// ---------- aiuti che può dare il tempo che fa
const EFFETTI={cresce:"Plantes plus rapides : +%",valO:"Valeur des légumes : +%",abbocca:"Pêche plus rapide : +%",aiuti:"Aides plus rapides : +%",valS:"Valeur des poissons : +%",cova:"Œufs plus rapides : +%",tutto:"Valeur de tout : +%",rari:"Plus de produits rares : +%"};
const effetto=(s,e)=>{const m=effettoM(s);return m&&m[0]==e?m[1]:0};
// aiutanti più veloci: tempo che fa, festa in fattoria (ogni 5 minuti di gioco, per uno) e zona che si sta guardando
const inFesta=s=>altoR(s,'a',0)&&s.gioco%RAMO.ogniFesta<RAMO.duraFesta,spintaA=(s,guarda)=>(1+effetto(s,'aiuti'))*(inFesta(s)?RAMO.festa:1)*(guarda&&altoR(s,'a',1)?RAMO.cuore:1);
const eredita=s=>ram(s,'r1')?costoCasa({...s,house:3}):0; // monete con cui comincia un podere
const valeP=(s,z,c)=>Math.round((1+effetto(s,'val'+z.toUpperCase()))*(1+effetto(s,'tutto'))*(c!=null&&diStagione(s,z,c)?1+PIU_STAGIONE:1)*1e6)/1e6; // quanto valgono di più i prodotti di una zona
// ---------- meteo e stagioni: solo aiuti, mai danni, e solo mentre si gioca. Continuano dopo il prestigio
// ogni prodotto ha la sua stagione, in cui vale di più. t: quanto è frequente ogni tempo
const GIORNI_S=3,PIU_STAGIONE=.25,STAGIONI=[
 {k:'primavera',n:"Printemps",arriva:"Le printemps est arrivé !",p:[['o',0],['o',3],['s',0],['s',2],['p',1],['f',0]],t:{sole:35,pioggia:40,vento:12,nebbia:5,temporale:8}},
 {k:'estate',n:"Été",arriva:"L'été est arrivé !",p:[['o',1],['o',4],['s',1],['s',4],['p',0],['f',1]],t:{sole:55,pioggia:15,vento:10,temporale:20}},
 {k:'autunno',n:"Automne",arriva:"L'automne est arrivé !",p:[['o',5],['s',3],['p',3],['p',4],['f',2],['f',5]],t:{sole:20,pioggia:30,vento:25,nebbia:25}},
 {k:'inverno',n:"Hiver",arriva:"L'hiver est arrivé !",p:[['o',2],['s',5],['p',2],['p',5],['f',3],['f',4]],t:{sole:25,neve:50,vento:10,nebbia:15}}];
// e: effetto e quanto; se: quando serve a qualcosa; o: l'effetto finché non serve
const METEO={sole:{n:"Soleil",e:['cova',.15],se:s=>haPollaio(s),o:['cresce',.1]},pioggia:{n:"Pluie",e:['cresce',.15]},vento:{n:"Vent",e:['aiuti',.15],se:s=>s.up.racc+s.up.semi>0,o:['cresce',.1]},nebbia:{n:"Brume",e:['rari',.5]},
 temporale:{n:"Orage",e:['abbocca',.2],se:s=>haStagno(s),o:['cresce',.15]},neve:{n:"Neige",e:['valS',.15],se:s=>haStagno(s),o:['valO',.1]},arcobaleno:{n:"Arc-en-ciel",e:['tutto',.2]}};
const TEMPO_M=[240,360],CASA_METEO=5,haMeteo=s=>s.house>=CASA_METEO||s.runs>0;
const nuovoMeteo=()=>({visto:false,g0:0,q:[]}); // g0: giorno della prima primavera; q: il tempo di adesso e le previsioni, ognuno con la sua fine
const giornoDi=t=>Math.floor(t/GIORNATA+1/3),inizioGiorno=g=>(g-1/3)*GIORNATA; // la partita comincia alle 8 del mattino, il giorno cambia a mezzanotte
const stagione=(s,t)=>s.met.visto&&regola(s)=='inv'?3:stagioneC(s,t),stagioneC=(s,t=s.gioco)=>s.met.visto?Math.floor(Math.max(0,giornoDi(t)-s.met.g0)/GIORNI_S)%4:1,fineStagione=(s,t=s.gioco)=>inizioGiorno(s.met.g0+(Math.floor(Math.max(0,giornoDi(t)-s.met.g0)/GIORNI_S)+1)*GIORNI_S);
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
const DECORAZIONI={posta:{n:"Boîte aux lettres",c:5e6},aiuola:{n:"Massif fleuri",c:4e7},nano:{n:"Nain",c:2e8},gallo:{n:"Girouette",c:8e8},spavento:{n:"Épouvantail",c:3e9},girandola:{n:"Moulinet",c:8e9},lampione:{n:"Lampadaire",c:25e9},fieno:{n:"Bottes de foin",c:6e10},ombrellone:{n:"Parasol",c:15e10},
 pozzo:{n:"Puits",c:4e11},fenicottero:{n:"Flamant",c:1e12},blu:{n:"Bleu",c:2e12,tetto:1},casetta:{n:"Nichoir",c:4e12},fontana:{n:"Fontaine",c:7e12},verde:{n:"Vert",c:12e12,tetto:1},faro:{n:"Phare",c:2e13},mulino:{n:"Moulin",c:4e13},viola:{n:"Violet",c:8e13,tetto:1},statua:{n:"Statue dorée",c:1/0,da:15},carriola:{n:"Brouette d'or",c:1/0,sf:'mani'},zuccona:{n:"Citrouille géante",c:1/0,sf:'una'},pupazzo:{n:"Bonhomme de neige",c:1/0,sf:'inv'}}; // da: non si compra, si riceve a quel prestigio; sf: si vince con quella sfida
// posti fissi di ogni zona: in ognuno sta un oggetto solo. [x, y] del disegno, y è la base
const POSTI_D={orto:[['casa',"À côté de la maison",{fontana:[66,103],pozzo:[70,103],lampione:[80,104],spavento:[72,103],statua:[70,103],carriola:[70,103],zuccona:[70,103],pupazzo:[70,103]}],['alberi',"Près des arbres",{posta:[130,104],nano:[131,104],fieno:[116,104]}],['collina',"Sur la colline",{mulino:[68,62]}],['cima',"Sur le toit",{gallo:[26,48]}]],
 stagno:[['riva',"Sur la rive",{ombrellone:[2,209],aiuola:[2,209],girandola:[8,209],statua:[4,209],carriola:[4,209],zuccona:[4,209],pupazzo:[4,209]}],['dietro',"Derrière l'étang",{fenicottero:[84,97],faro:[84,98],casetta:[84,97]}]],
 pollaio:[['aia',"Devant la basse-cour",{girandola:[5,209],spavento:[2,209],aiuola:[1,209],nano:[8,209],statua:[3,209],carriola:[3,209],zuccona:[3,209],pupazzo:[3,209]}],['recinto',"Derrière la clôture",{casetta:[96,92],pozzo:[92,96],fieno:[90,98]}]],
 frutteto:[['prato',"Devant les arbres",{girandola:[5,209],spavento:[2,209],aiuola:[1,209],nano:[8,209],statua:[3,209],carriola:[3,209],zuccona:[3,209],pupazzo:[3,209]}],['muretto',"Derrière le muret",{casetta:[87,82],pozzo:[84,82],fieno:[82,82]}]]};
// la posizione segue il livello della zona: casa, stagno, pollaio e frutteto cambiano misura crescendo. Terzo valore: un disegno più stretto
const livZ=(s,z)=>z=='orto'?s.house:(z=='stagno'?s.st.canne:z=='pollaio'?s.po.nidi:s.fr.alberi).length;
function postoD(s,z,k){const n=livZ(s,z);let v;
 if(z=='orto'){v=n>11&&s.car?.resta>0?{fontana:[81,103],pozzo:[86,103],spavento:[83,103],statua:[83,103],carriola:[80,103],zuccona:[80,103],pupazzo:[83,103],lampione:[89,104],fieno:[128,104,'fienoS']}[k]:n>11?{fontana:[85,103],pozzo:[87,103],spavento:[87,103],statua:[87,103],carriola:[84,103],zuccona:[84,103],pupazzo:[87,103],lampione:[89,104],fieno:[128,104,'fienoS']}[k]:n<5?{fontana:[73,103],pozzo:[73,103],spavento:[74,103],statua:[73,103],carriola:[73,103],zuccona:[73,103],pupazzo:[73,103]}[k]:{fontana:[70,103]}[k];if(k=='mulino')v=[65,65]}
 if(z=='stagno')v={faro:n<2?[88,112]:n<4?[93,115]:n<5?[90,90]:n<6?[90,89]:[93,90],casetta:n<2?[89,112]:n<4?[94,115]:n<5?[90,90]:n<6?[90,89]:[93,90],fenicottero:n<2?[89,112]:n<4?[94,115]:n<5?[90,91]:n<6?[90,89]:[93,91]}[k];
 if(z=='pollaio')v=n<5?{casetta:[75,93],pozzo:[72,93],fieno:[70,93]}[k]:{casetta:[89,92],pozzo:[90,92],fieno:[90,92]}[k];
 if(z=='frutteto')v=n<5?{casetta:[76,92],pozzo:[73,92],fieno:[72,92]}[k]:n<6?{casetta:[113,92],pozzo:[110,92],fieno:[110,92]}[k]:{casetta:[87,81],pozzo:[84,81],fieno:[82,81]}[k];
 if(v)return v;for(const [,,L] of POSTI_D[z])if(L[k])return L[k]}
const PODERI_STATUA=15,CASA_DEC=7,haDec=s=>s.house>=CASA_DEC||s.runs>0,nuoveDec=()=>({visto:false,mie:[],viste:[],posti:{},tetto:'rosso'}),bellezza=s=>s.dec?s.dec.mie.length:0,TOT_DEC=Object.keys(DECORAZIONI).length;
// ---------- fiera del paese: ogni sabato e domenica una gara contro quattro abitanti. Contano solo i raccolti fatti a gioco aperto
// un raccolto dà punti in proporzione al tempo che ci mette: si può vincere con qualsiasi prodotto
const CASA_FIERA=6,haFiera=s=>s.house>=CASA_FIERA||s.runs>0,PUNTI_F={o:[1,2,5,14,38,110],s:[2,5,10,25,60,150],p:[3,9,20,50,75,150],f:[3,10,25,60,85,190]},PREMI_F=[8,5,3,1,1];
const GARE={orto:{n:"Concours du potager",d:"Qui récolte le plus de légumes gagne",z:['o'],c:"Potager"},pesca:{n:"Concours de pêche",d:"Qui pêche le plus gagne",z:['s'],c:'Pêche'},tutto:{n:"Grand prix de la ferme",d:"Les produits de chaque zone comptent",z:['o','s','p','f'],c:"Ferme"},uova:{n:"Fête de l'œuf",d:"Qui ramasse le plus d'œufs gagne",z:['p'],c:"Œufs"},mani:{n:"Concours des mains agiles",d:"Seules tes récoltes comptent, pas celles des aides",z:['o','s','p','f'],c:"Mains agiles"}};
const nuovaFiera=()=>({visto:false,w:0,u:0,t:'',r:0,p:0,b:5,vi:0,pre:null,coppe:{},n:[0,0,0]}); // w: fiera in corso, u: ultima finita, r: ritmo di chi gioca, p: punti, b: posto migliore, pre: premio da ritirare
// il fine settimana di adesso o il prossimo: numero, inizio e fine
const sabato=t=>{const d=new Date(t),g=d.getDay(),k=g==0?-1:6-g,Y=d.getFullYear(),M=d.getMonth(),G=d.getDate()+k;return{w:Math.round((Date.UTC(Y,M,G)/864e5-2)/7),da:+new Date(Y,M,G),a:+new Date(Y,M,G+2)}};
const garaDi=(s,w)=>{const t=Object.keys(GARE)[w%5];return t=='pesca'&&!haStagno(s)?'mani':t=='uova'&&!haPollaio(s)?'tutto':t};
// punti al secondo di chi gioca con calma: gli avversari si regolano su questo. Il minimo evita gare regalate a chi ha appena cambiato podere
// chi ha delle mutazioni trova avversari più forti. Se a inizio podere non può ancora coltivarle conta la prima che torna disponibile
const ritmoF=(s,t)=>t=='mani'?.8*(GARE.mani.z.some(z=>mieM(s,z).some(k=>apertaM(s,z,k)))?2:1):GARE[t].z.reduce((q,z)=>{let m=0;for(let c=0;c<ZONE[z].unl(s);c++)m=Math.max(m,ritmoR(s,z,c)*PUNTI_F[z][c]);
 if(ZONE[z].unl(s))mieM(s,z).forEach((k,i)=>{if(!i||apertaM(s,z,k))m=Math.max(m,Math.min(Math.max(ZONE[z].posti(s),z=='o'?8:2)/(durM(s,z,k)+1.5),.8)*PUNTI_MUT[z][k])});
 return q+Math.max(m*(z=='o'?1+doppioO(s):z=='f'?1+doppiaF(s):1),z=='o'?s.runs?1.6:.9:t=='tutto'&&!m?0:.6)},0);
const FIERA_V=4,adattaF=s=>{const f=s.fie;if(f.w&&GARE[f.t]&&f.k!=FIERA_V){const r=ritmoF(s,f.t);f.p*=f.t=='mani'?1:r/f.r;f.r=f.t=='mani'?f.r:r}f.k=FIERA_V}; // una gara già cominciata con i punti vecchi passa ai nuovi senza cambiare posto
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
const COLOSSI=[{n:"Carpe impériale",p:.4,kg:[18,40],vel:.15,forza:.9,min:1.5},{n:"Brochet cuirassé",p:.3,kg:[25,55],vel:.14,forza:1.15,min:2},{n:"Silure à moustaches",p:.2,kg:[60,130],vel:.13,forza:1.5,min:2.5},{n:"Esturgeon du roi",p:.1,kg:[120,260],vel:.12,forza:1.9,min:3.5}];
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
const nuoveOfferte=(s,caso=Math.random)=>{const L=Object.keys(OFFERTE).filter(k=>!OFFERTE[k].se||OFFERTE[k].se(s));while(L.length>(ram(s,'r5')?4:3))L.splice(Math.floor(caso()*L.length),1);return L.map(k=>({k,v:tondoM(resaR(s)*60*OFFERTE[k].min),ok:0}))};
// ---------- visitatori: cinque abitanti passano ogni tanto e chiedono una cosa da fare. Ogni volta un cuore; al quinto lasciano un ricordo. Niente bonus sui guadagni
// q: persona di turno (l'indice di ABITANTI, -1 nessuno), resta: secondi di sosta, t: secondi alla prossima visita, u: l'ultima persona, vi: già salutata,
// c: cuori, b: il conto quando ha chiesto (null: non ancora), ok: fatto e già detto, r: ricordo in mostra (0 non c'è, 1 sì, 2 tolto)
const SOSTA_V=600,PAUSA_V=[2400,3600],CUORI_V=5,GEMME_V=2,zeroV=v=>[v,v,v,v,v],nuovaVis=()=>({q:-1,resta:0,t:180,u:-1,vi:0,c:zeroV(0),b:zeroV(null),ok:zeroV(0),r:zeroV(0),cena:0});
const haVis=s=>s.runs>0||s.house>4,ZONA_V=['pollaio','orto','osservatorio','frutteto','stagno'];
const ciV=(s,i)=>({orto:true,stagno:haStagno(s)&&s.st.visto,pollaio:haPollaio(s)&&s.po.visto,frutteto:haFrutteto(s)&&s.fr.visto,osservatorio:haOss(s)&&s.oss.visto})[ZONA_V[i]];
const rariV=(s,...L)=>somma(L.map(k=>somma(s.alb.r[k].flat())));
const CONTI_V={o:s=>COSE_O.o[1](s),s:s=>COSE_O.s[1](s),p:s=>COSE_O.p[1](s),f:s=>COSE_O.f[1](s),ro:s=>rariV(s,'o','i'),rs:s=>rariV(s,'s','t'),rp:s=>rariV(s,'p','u'),rf:s=>rariV(s,'f','v'),rar:s=>rariV(s,'o','i','s','t','p','u','f','v'),volo:s=>s.alb.volo,gig:s=>s.alb.gig,oro:s=>s.alb.oro,miele:s=>s.alb.miele,cocc:s=>s.alb.cocc,sorp:s=>s.alb.sorp};
// per ogni cuore: [conto, quanti, cosa fare, che cosa racconta quando chiede, che cosa dice per ringraziare]
const STORIE_V=[
 [['oro',1,"Trouve un œuf d'or","Jeune, j'avais une poule, Bianca. Un jour, elle a pondu un œuf d'or et personne ne m'a jamais crue. Tu m'en trouves un ?","Le voilà, il brille comme celui de Bianca ! Je ne l'avais donc pas rêvé."],
  ['p',100,"Ramasse 100 œufs","Dimanche, mes petits-enfants viennent déjeuner, tous les onze. Il me faut une montagne d'œufs pour les tagliatelles !","Onze assiettes vides et trois qui en ont repris. Le plus petit demande s'il peut venir voir les poules."],
  ['rp',4,"Ramasse 4 œufs rares","Bianca me suivait jusqu'à l'école. Ses œufs avaient d'étranges couleurs : tu en as de pareils ?","Regarde ces couleurs ! Je les ai mis sur le buffet, à côté de la photo de Bianca."],
  ['oro',4,"Trouve 4 œufs d'or","C'est décidé : à Noël, un œuf d'or pour chacun de mes aînés. Ils sont quatre, et mes yeux fatiguent.","Quatre œufs et quatre petits-enfants. Maintenant, eux aussi croient à l'histoire de Bianca."],
  ['p',400,"Ramasse 400 œufs","Je tricote quelque chose, mais c'est une surprise. En attendant, veille sur les poules : l'hiver, elles ont froid.","Je l'avais commencée pour Bianca, il y a bien des années. Elle a de nouveau un cou à réchauffer."]],
 [['ro',3,"Récolte 3 légumes rares","Petit, je pétrissais le pain avec mon grand-père. Sa recette demande des légumes spéciaux : tu m'en trouves trois ?","Ils sont parfaits ! Papi disait que le secret, c'est ce qu'on met dedans."],
  ['o',150,"Récolte 150 légumes","Le four de papi était froid depuis vingt ans. Hier, je l'ai rallumé ! Il faut maintenant le remplir de focaccias.","Tout le village en a senti l'odeur. La file allait jusqu'à la fontaine !"],
  ['sorp',2,"Attrape 2 surprises à diamants","J'ai perdu le livre de recettes. La taupe l'a peut-être pris ! Si tu vois des surprises, regarde bien.","Le livre était sous le sac de farine. Merci quand même : à deux, chercher est plus amusant."],
  ['ro',8,"Récolte 8 légumes rares","Il manque une page au livre, celle du pain de papi justement. Je dois faire des essais : tu m'aides ?","Huit essais, sept briques et un pain presque réussi. On y est presque !"],
  ['o',600,"Récolte 600 légumes","Je sais ce qui manquait : des légumes tout juste cueillis, beaucoup, et de toutes sortes. Comme il faisait.","J'ai refait le pain de papi, avec ce que tu m'as apporté. Le premier est pour toi : ici, je me sens chez moi."]],
 [['cocc',3,"Caresse les animaux 3 fois","Salut ! Plus tard, je veux être astronaute ou vétérinaire. Tu me montres comment on caresse un animal ?","Tu as vu comme il fermait les yeux ? Alors plus tard, je ferai les deux !"],
  ['sorp',2,"Attrape 2 surprises à diamants","J'ai vu briller quelque chose dans le pré ! Je crois que c'est un bout d'étoile. Tu le cherches ?","Ce n'était pas une étoile, mais ça brille pareil. Je le garde sous mon oreiller !"],
  ['rar',8,"Récolte 8 produits rares","Je dois apporter à l'école les choses les plus étranges du monde. Toi, tu en as plein !","La maîtresse n'avait jamais rien vu de tel. J'ai eu la meilleure note !"],
  ['cocc',15,"Caresse les animaux 15 fois","J'ai compté les étoiles : il y en a plus de cent. Et combien de câlins les animaux ont-ils eus aujourd'hui ? Pas assez, je trouve.","Quinze câlins ! Maintenant, ils dorment tous heureux, je les ai vus."],
  ['sorp',4,"Attrape 4 surprises à diamants","Je construis quelque chose qui vole, pour aller plus près des étoiles. Il me faut des morceaux qui brillent !","Il vole ! Il vole super haut ! Je le laisse ici avec toi, comme ça les étoiles sauront où tu habites."]],
 [['miele',2,"Récolte 2 pots de miel","Je connais ces abeilles : leurs arrière-grands-mères vivaient dans mon jardin. Tu me fais goûter le miel ?","Mmm, il a le goût des fleurs de pommier. Comme autrefois."],
  ['f',100,"Cueille 100 fruits","Samedi, je fais de la confiture dans la grande marmite. Vraiment grande : un jour, mon cousin est entré dedans.","Trente-deux pots ! Et une tache au plafond qui ne partira jamais."],
  ['rf',4,"Cueille 4 fruits rares","J'ai planté mon premier arbre à six ans, de travers. Il donnait des fruits que je n'ai jamais revus. Peut-être qu'il y en a chez toi.","Les voilà, exactement les mêmes ! Tu vois, parfois, ce qui est tordu donne les meilleurs fruits."],
  ['miele',5,"Récolte 5 pots de miel","Tu sais que je ne m'assieds jamais ? Il y a toujours quelque chose à faire. Le médecin dit miel et repos. Commençons par le miel.","Le miel est fini. Pour le repos... j'y travaille."],
  ['f',400,"Cueille 400 fruits","Une dernière récolte ensemble, puis je te montre ce que j'ai tissé le soir au coin du feu.","Je l'ai accroché entre tes arbres. Quand tes jambes diront stop, allonge-toi et regarde les feuilles."]],
 [['volo',5,"Tire 5 poissons dès qu'ils mordent","Ma mère pêchait sans regarder : elle sentait le poisson dans la ligne. Et toi, tu réagis vite ?","Quelles mains rapides ! Ma mère t'aurait tout de suite donné du travail à l'auberge."],
  ['s',100,"Pêche 100 poissons","L'auberge est pleine et il n'y a qu'un oignon en cuisine. Sauve-moi !","De la soupe pour tout le monde ! Un client a chanté debout sur une chaise."],
  ['gig',2,"Pêche 2 poissons géants","Au-dessus de la cheminée, il y a un crochet vide. Mon père disait toujours : là, il faut le plus gros poisson du lac.","Le crochet ne tient pas, ils sont trop gros ! Alors je les ai dessinés sur le mur."],
  ['volo',15,"Tire 15 poissons dès qu'ils mordent","Le soir, maman allumait une lumière sur l'eau, pour ceux qui rentraient tard. C'était parfait pour pêcher.","Quinze prises au vol ! Pendant que tu pêchais, j'ai cru voir cette lumière."],
  ['rs',6,"Pêche 6 poissons rares","J'ai trouvé quelque chose de maman au grenier. C'est un peu cassé : je le répare pendant que tu pêches.","Elle marche encore. Laisse-la sur le lac : ainsi, ceux qui rentrent tard trouveront leur chemin."]]];
const SALUTI_V=["Je passais par là en pensant à mes petits-enfants : ils t'aiment déjà bien. Tiens, un petit quelque chose.","Le four chauffe, mais je te devais un bonjour. C'est pour toi !","J'ai trouvé un truc qui brille ! C'est pour toi, moi j'en ai déjà plein.","Je me suis assis, tu as vu ? Cinq minutes entières. Tiens, c'est pour toi.","Ce soir, l'auberge est fermée : je voulais voir le lac au calme. Je t'ai apporté quelque chose."];
const RICORDI_V=[["L'écharpe","Au cou d'une poule, au poulailler."],["Le pain chaud","Au bord de la fenêtre, encore fumant."],["Le cerf-volant","Dans le ciel, au-dessus de l'observatoire."],["Le hamac","Entre deux arbres du verger."],["La lanterne","Elle flotte sur l'étang."]];
const chiestaV=(s,i)=>s.vis.c[i]<CUORI_V?STORIE_V[i][s.vis.c[i]]:null;
const fattiV=(s,i)=>{const Q=chiestaV(s,i),b=s.vis.b[i];return Q&&b!=null?Math.max(0,Math.min(Q[1],CONTI_V[Q[0]](s)-b)):0},prontaV=(s,i)=>{const Q=chiestaV(s,i);return !!Q&&s.vis.b[i]!=null&&fattiV(s,i)>=Q[1]};
// chi arriva: prima chi ha una promessa mantenuta, poi gli altri a caso, mai due volte di fila la stessa persona se c'è scelta
const prossimaV=(s,caso=Math.random)=>{const L=[0,1,2,3,4].filter(i=>ciV(s,i)),P=L.filter(i=>prontaV(s,i));let R=P.length?P:L.filter(i=>s.vis.c[i]<CUORI_V);if(!R.length||R.length==1&&!P.length&&R[0]==s.vis.u)R=L;if(R.length>1)R=R.filter(i=>i!=s.vis.u);return R.length?R[Math.floor(caso()*R.length)]:-1};
// ---------- feste di stagione: l'ultimo giorno di ogni stagione, da mezzanotte a mezzanotte. Un solo traguardo, il premio in diamanti e nessuna penalità per chi la salta
const FESTE=[{n:"Fête des fleurs",b:"Fleurs",m:"C'est la fête des fleurs ! Touche ici."},{n:"Fête du feu de camp",b:"Feu de camp",m:"C'est la fête du feu de camp ! Touche ici."},{n:"Fête de la citrouille",b:"Citrouille",m:"C'est la fête de la citrouille ! Touche ici."},{n:"Fête des lumières",b:"Lumières",m:"C'est la fête des lumières ! Touche ici."}],PREMIO_FES=2,PREMIO_ANNO=3,FES_MUT=2;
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
if(typeof module!='undefined')module.exports={regola,noAiuto,anelliR,specialeR,REGOLE,PODERI_REG,proponiReg,stagioneC,CASA_X,fattoreC,TERZI,TERZO_R,haSette,quanteZ,ATTIVA_Z,LIV_Z,bonusM,gemelloM,ricorda,conBivio,caroZ,cresceZ,sbloccoZ,MANO_M,AIUTO_M,colViaZ,ritmoVia,valVia,PUNTI_MUT,STORIE_V,CONTI_V,nuovaVis,prossimaV,prontaV,fattiV,haVis,ciV,PEZZI_O,COSE_O,haOss,luceO,vociO,prontoO,nuovoOss,MUT,prodM,nuoveMut,datiM,apertaM,prontaM,sceltaM,maeM,sogM,cntM,durM,costoM,costoLivM,valoreM,PREMIO_Z,completaM,premioM,puntiM,LETTERA_M,ZONA_M,CARATTERI,PODERI_SCELTA,proponiP,pd,INCROCI,haIncroci,apertoI,pronteI,sceltoI,durataI,valoreI,costoI,costoLivI,sogliaI,maestriaI,PIU_I,MAX_I,ritmoOffI,FRUTTA,FRUTTETI,COSTI_ALBERI,MAXALBERI,MIGLIORIE_FR,haFrutteto,PODERI_FRUTTETO,CASA_FRUTTETO,quotaMiele,voloApi,PIENA,costoLivFr,costoMigFr,prezzoFr,durataFr,ritmoOffFr,maestriaFr,sogliaFr,LETTERE,LETTERE_R,TOT_R,CON_ALBERO,FAMA,OFFERTE,tondoM,nuoveOfferte,haMerc,PAUSA_M,SOSTA_M,COLOSSI,premioColosso,scegliColosso,haColossi,nuovaLotta,passoLotta,ATTESA_COL,avversari,postoF,ritmoF,sabato,garaDi,PUNTI_F,GARE,dote,ram,ALBERO,RAMI,CIMA_R,doppioO,doppiaF,bonusVolo,pGigante,pOro,ciboMax,FRUTTI_R,costoRamo,maturaR,liberiR,spesiR,nuovoRam,portaR,piantaR,cambiaR,puoCambiareR,sceltoR,latoR,gradinoR,maxR,apertoR,chiusoR,RAMO,INNESTI,valOro,altoR,impresaR,fattaR,RADICI,SEGRETI,inFesta,spintaA,eredita,passoAiuto,guadagnati,dovuti,ritira,CHIAVI_P,DECORAZIONI,POSTI_D,haDec,nuoveDec,bellezza,STAGIONI,METEO,GIORNI_S,PIU_STAGIONE,haMeteo,nuovoMeteo,stagione,fineStagione,diStagione,tempoOra,effettoDi,previsioni,effetto,valeP,FAMA,RESA,fama,RARI,FORTUNA_R,rarita,trovatiR,DONI,haDono,moneteDono,moltiplicaM,resaM,haAlbum,totO,totA,STELLE_MAX,OBIETTIVI,sogliaA,scegliMomento,moltM,haMomento,haRichieste,postiR,resaR,premioR,nuovaRichiesta,ATTESA_R,GALLINE,COSTI_NIDI,MIGLIORIE_PO,costoLivU,costoMigU,prezzoU,durataU,mediaOro,ritmoOffU,haPollaio,costoCasa,rincaro,CASA_STAGNO,PESCI,COSTI_CANNE,MIGLIORIE_ST,costoLivP,costoMigP,prezzoP,durataP,mediaTaglia,ritmoOffP,COLTURE,RIPARAZIONI,MIGLIORIE,MAXZOLLE,nuovo,costoZolla,costoLiv,costoMig,prezzo,durata,ogni,semiOro,ritmoOff,oreOff,oreS,quotaS,PERM,conBonus,oraT,quotaT};

const INK='#2e1c1a';
// griglia di pixel: ogni disegno è una mappa "x,y" -> colore
class Px{constructor(w,h){this.w=w;this.h=h;this.a=Array(w*h).fill(null)}
 set(x,y,c){x|=0;y|=0;if(x>=0&&y>=0&&x<this.w&&y<this.h)this.a[y*this.w+x]=c}
 get(x,y){return x<0||y<0||x>=this.w||y>=this.h?null:this.a[y*this.w+x]}
 rect(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(x+i,y+j,c);return this}
 disc(cx,cy,r,c){for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(i*i+j*j<=r*r+r*.6)this.set(cx+i,cy+j,c)}
 map(rows,pal,x=0,y=0){rows.forEach((s,j)=>[...s].forEach((ch,i)=>{if(ch!='.'&&pal[ch])this.set(x+i,y+j,pal[ch])}));return this}
 put(o,x,y){for(let j=0;j<o.h;j++)for(let i=0;i<o.w;i++){const c=o.a[j*o.w+i];if(c)this.set(x+i,y+j,c)}return this}
 outline(c=INK){const o=[];for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)if(!this.get(x,y)&&(this.get(x-1,y)||this.get(x+1,y)||this.get(x,y-1)||this.get(x,y+1)))o.push([x,y]);o.forEach(([x,y])=>this.set(x,y,c));return this}
 img(){if(this.c)return this.c;const c=document.createElement('canvas');c.width=this.w;c.height=this.h;const g=c.getContext('2d');this.a.forEach((v,i)=>{if(v){g.fillStyle=v;g.fillRect(i%this.w,i/this.w|0,1,1)}});return this.c=c}
}
// ---------- prodotti rari: stesso disegno, colori della rarità e un alone intorno al contorno
const RAMPE=[null,['#1f3f8f','#2f6fd0','#4f9cf0','#8cc8ff','#eaf7ff'],['#4a1f86','#7a36c4','#a65cf0','#d09aff','#f8eaff'],['#b0560a','#f09a14','#ffc92e','#ffe66e','#fffce0'],null],ALONI=[null,'#8cc8ff','#d09aff','#ffd23f','#ff8ae2'];
const FOGLIE=new Set(['#6cc25a','#3a8a44','#256034','#2b6630','#3f8f3a','#74c04a','#b9e87a','#8a5a2c']);
const rgbR=c=>{if(c=='#fff')c='#ffffff';return[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))},esa=v=>'#'+v.map(x=>Math.round(Math.max(0,Math.min(255,x))).toString(16).padStart(2,'0')).join('');
const arcobaleno=(t,l)=>{const h=((t%1)+1)%1*6,f=k=>{const q=(k+h)%6;return q<1?q:q<3?1:q<4?4-q:0};return esa([f(2),f(0),f(4)].map(v=>{const w=70+185*v;return l<.5?w*(.55+.9*l):w+(255-w)*(l-.5)*1.5}))};
function tingi(o,r,foglie){const L=c=>{const [a,b,e]=rgbR(c);return a*.3+b*.59+e*.11},va=c=>c&&c!=INK&&c!='#1d1210'&&!(foglie&&(r<3||r<4&&foglie>1)&&FOGLIE.has(c));let m=255,M=0;for(const c of o.a)if(va(c)){const l=L(c);m=Math.min(m,l);M=Math.max(M,l)}
 for(let i=0;i<o.a.length;i++){const c=o.a[i];if(!va(c))continue;const l=M>m?(L(c)-m)/(M-m):.6;o.a[i]=r==4?arcobaleno((i%o.w+(i/o.w|0))/16,l):RAMPE[r][Math.min(4,Math.round(l*4))]}return o}
function alone(o,r){return new Px(o.w+2,o.h+2).put(o,1,1).outline(ALONI[r])}
const rnd=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5;return v-Math.floor(v)};

const MAN=[
'......hhhhhH......','.....hhhhhhHH.....','.....hhhhhhHH.....','.....bbbbbbBB.....','.hhhhhhhhhhhhhhHH.','..HHHHHHHHHHHHHH..',
'....rrrrrrrrrr....','....rsssssssSr....','...ssssssssssSS...','...sssessssesSS...','...sssessssesSS...','....scssSsscsS....','....ssssssssSS....','.....ssssssSS.....',
'....ttkkkkkkTT....','...tttottttOTTT...','..tttogoooogOTTT..','..ttTooooooOOtTT..','..ssToooPPPOOTSS..','..ss.ooooooOO.SS..',
'.....oooooOOO.....','.....ooo..OOO.....','.....ooo..OOO.....','.....ooo..OOO.....','.....fff..FFF.....','....ffff..FFFF....'];
// pose: ''=fermo, p1/p2=passi, z1/z2=zappa alzata/a terra, r=raccolto in alto, m1/m2=martello alzato/che batte, k in fondo=martello al posto della zappa, f in fondo=canna da pesca
function man(s,bob=0,posa=''){
 const p={h:['#c79a4b','#e8b84c','#ffd050'][s],H:['#9a7133','#bd8a30','#d99a2b'][s],b:['#6d5136','#a23b2c','#e0452f'][s],B:['#523a26','#7a2a22','#a82c22'][s],
 r:'#6b3a22',s:'#f2b487',S:'#d08a62',e:INK,c:'#ea8068',t:['#b3a486','#f1e6c8','#e0452f'][s],T:['#8c7e64','#cbbb94','#a82c22'][s],
 o:['#74828c','#4a80b8','#3568b0'][s],O:['#56626b','#345f91','#244a86'][s],P:['#56626b','#345f91','#244a86'][s],g:'#ffd860',
 f:s?'#7a4a28':'#f2b487',F:s?'#5a341c':'#d08a62',k:['#b3a486','#f1e6c8','#ffd050'][s]};
 const o=new Px(posa?40:28,posa?32:30),X=6,Y=2,up=new Px(18,18),lo=new Px(18,8);
 up.map(MAN.slice(0,18),p);lo.map(MAN.slice(18),p);
 const m='#8c3b2c';
 if(s==0){up.set(8,12,m);up.set(9,12,m);up.set(7,13,m);up.set(10,13,m);up.set(11,15,p.T);up.set(11,16,p.O);
  up.set(7,1,'#f0ddb0');up.set(8,1,'#a87c3c');up.set(8,2,'#f0ddb0');up.a[4*18+3]=null;up.a[4*18+15]=null;lo.rect(5,4,2,2,'#c97b45');lo.set(12,5,p.S);lo.set(7,5,p.s)}
 else{for(let x=7;x<11;x++)up.set(x,12,m);up.set(6,11,m);up.set(11,11,m);if(s==2){up.set(8,12,'#fff');up.set(9,12,'#fff');up.set(8,13,m);up.set(9,13,m)}}
 if(posa[0]=='p'){const a=posa[1]=='1'?0:9;for(let x=a;x<a+9;x++){for(let y=3;y<7;y++)lo.a[y*18+x]=lo.get(x,y+1);lo.a[7*18+x]=null}}
 if(posa[0]=='r'){for(let y=15;y<18;y++)for(let x=2;x<4;x++)up.a[y*18+x]=null;for(let y=0;y<2;y++)for(let x=2;x<4;x++)lo.a[y*18+x]=null;up.rect(1,6,2,9,p.t).rect(1,3,2,3,p.s)}
 o.put(lo,X,Y+18).put(up,X,Y+bob);
 if(posa=='z1f')for(let i=0;i<20;i++)o.set(X+17-i*.45,Y+17-i*.8,i<6?'#6e4526':'#c08a4c');
 else if(posa=='m1')o.rect(X+15,Y+12,3,2,p.S).rect(X+17,Y+4,2,9,'#a56a38').rect(X+14,Y+1,8,4,'#a9b7bf').rect(X+14,Y+4,8,1,'#7f8f99');
 else if(posa=='m2')o.rect(X+15,Y+16,3,2,p.S).rect(X+17,Y+16,8,2,'#a56a38').rect(X+24,Y+13,4,8,'#a9b7bf').rect(X+27,Y+13,1,8,'#7f8f99');
 else if(posa.endsWith('f')){for(let i=0;i<20;i++)o.set(X+17+i*.55,Y+20-i,i<6?'#6e4526':'#c08a4c');o.rect(X+16,Y+16,2,2,p.S)}
 else if(posa.endsWith('k'))o.rect(X+16,Y+18,2,2,p.S).rect(X+17,Y+14,2,8,'#a56a38').rect(X+14,Y+11,8,4,'#a9b7bf').rect(X+14,Y+14,8,1,'#7f8f99');
 else if(posa[0]=='z'){const su=posa=='z1',n=13;for(let i=0;i<n;i++){const x=X+13+i,y=su?Y+18-i:Y+17+(i*.7|0);o.rect(x,y,2,1,'#a56a38')}
  o.rect(X+15,Y+(su?15:18),2,2,p.S);if(su)o.rect(X+24,Y+4,5,2,'#a9b7bf').rect(X+27,Y+6,2,2,'#7f8f99');else o.rect(X+25,Y+23,2,4,'#a9b7bf').rect(X+24,Y+26,2,2,'#7f8f99')}else{
 o.rect(X+18,Y+6,1,20,'#a56a38');o.rect(X+16,Y+18,2,2,p.S);o.rect(X+15,Y+5,4,2,'#a9b7bf');o.rect(X+15,Y+7,2,2,'#7f8f99');}
 if(s==2)o.map(['.g..g.','goggog','.r.or.','wwwwww','WwwwwW','wWWWWw','.wwww.'],{g:'#58b044',o:'#ff8c2e',r:'#e0452f',w:'#c88a48',W:'#94602c'},X-4,Y+17);
 return o.outline()}

// L = riparazioni fatte (0-12): ogni passo cambia un pezzo della casa
function house(L,t=0){return innevata(ricolora(house0(L,t),TETTI[TET]),4)}
function house0(L,t=0){
 const wi=L>8?2:L>6?1:0,ri=L>7?2:L>6?1:0,di=L>9?2:L>3?1:0,vetri=L>2,fine=L>9;
 const o=new Px(84,76),w=[['#a08463','#84694c','#b89a76'],['#cfa56c','#ab8350','#e2bd86'],['#f7e6bd','#dcc48f','#fff6da']][wi],
 r=[['#7d6350','#5d4739','#927662'],['#b06038','#874427','#c97a4c'],['#d9452f','#a62d24','#f06a48']][ri],H='#241815',fr=fine?'#fff6da':'#5d3b22';
 const b=new Px(84,76);
 if(L>11){b.rect(62,48,17,23,w[1]);for(let y=52;y<71;y+=5)b.rect(62,y,17,1,'#c4a872');for(let j=0;j<8;j++)b.rect(60,40+j,14+j,1,j%3==2?r[1]:r[0]);b.rect(67,54,8,8,'#7fd4f0');b.rect(67,54,8,1,fr);b.rect(67,61,8,1,fr);b.rect(67,54,1,8,fr);b.rect(74,54,1,8,fr);b.set(69,56,'#fff');b.set(70,56,'#fff')}
 if(L>5){b.rect(50,6,8,14,'#9c6a56');for(let y=8;y<20;y+=3)b.rect(50,y,8,1,'#754a3c');b.rect(49,4,10,3,'#754a3c')}
 b.rect(12,38,52,33,w[0]);b.rect(54,38,10,33,w[1]);
 for(let y=42;y<71;y+=5){b.rect(12,y,52,1,w[1]);b.rect(12,y+1,40,1,w[2]);b.rect(54,y,10,1,wi==2?'#c4a872':wi==1?'#8f6a3f':'#6b523a')}
 b.rect(12,38,52,3,w[1]);
 for(let y=11;y<39;y++){const d=(38-y)*.5|0,x0=5+d,x1=71-d;for(let x=x0;x<x1;x++){const row=(y-11)/4|0,q=(y-11)%4,j=(x+row*3)%7==0;b.set(x,y,q==3||j?r[1]:x>x1-12-d/3?(q==0?r[0]:r[1]):q==0?r[2]:r[0])}}
 const dc=['#69492f','#8c5a30','#3f8a52'][di],dd=['#4a3322','#66401f','#2c6a3d'][di];
 b.rect(30,48,14,23,INK).rect(31,49,12,22,dc).rect(35,49,1,22,dd).rect(39,49,1,22,dd);b.rect(41,60,1,2,'#ffd860');
 const win=(x,g)=>{b.rect(x,49,11,11,fr).rect(x+1,50,9,9,g);if(vetri){b.rect(x+5,50,1,9,fr).rect(x+1,54,9,1,fr);b.set(x+2,51,'#fff');b.set(x+3,51,'#fff');b.set(x+2,52,'#fff')}};
 win(16,vetri?'#ffd860':H);win(47,vetri?'#7fd4f0':H);
 const hole=(rows,x,y)=>b.map(rows,{x:H,y:'#57402f'},x,y);
 if(!vetri){for(let i=0;i<13;i++){b.rect(15+i,50+(i*.7|0),1,2,'#c79f6e');b.rect(15+i,58-(i*.7|0),1,2,'#b0875a')}
  [[50,52],[51,53],[52,54],[52,55],[53,54],[54,53],[51,56]].forEach(([x,y])=>b.set(x,y,'#b8d4d8'));
  }
 if(L<1){hole(['..xxxx.xx.','.xxxxxxxxx','xxyxxxxyxx','xxyxxxxyx.','.xyxxxxyxx','..yxxx.y..'],22,18);hole(['.xxxx..','xxxxxxx','.xxxxx.','..xxx..'],48,26)}
 if(L<2){hole(['x....','xx...','xxxx.','xxxx.','xxxxx','xxxxx'],12,65);hole(['...xx','..xxx','.xxxx','...xx'],59,44);
  [[44,42],[45,43],[45,44],[46,45],[45,46],[46,47]].forEach(([x,y])=>b.set(x,y,INK))}
 if(L<4)b.rect(31,49,2,22,H);
 {const pt=(x,y,w,h)=>{b.rect(x,y,w,h,'#e8b878').rect(x,y+h-1,w,1,'#b9854a').rect(x,y+(h>>1),w,1,'#b9854a');[[1,1],[w-2,1],[1,h-2],[w-2,h-2]].forEach(([i,j])=>b.set(x+i,y+j,'#6b4526'))};if(L>0&&L<8){pt(23,18,10,8);pt(48,27,9,7)}if(L>1&&L<9){pt(13,63,12,8);pt(56,43,7,6)}}
 if(L>10){[15,46].forEach(x=>{b.rect(x,61,13,3,'#94602c');for(let i=0;i<13;i++){b.set(x+i,60,'#58b044');if(i%3==1){b.set(x+i,59,i%2?'#ff6f91':'#ffd860');b.set(x+i,60,i%2?'#d94470':'#e8a82e')}}});}
 if(L>9)b.rect(27,71,20,2,'#b9b2a4');
 if(L>4)o.put(b,0,0);else for(let y=0;y<76;y++)for(let x=0;x<84;x++){const c=b.get(x,y);if(c)o.set(x+((71-y)/11|0),y,c)}
 o.outline();
 if(L<2){o.map(['.....xxxx','..xxxxyy.','xxxyyy...'],{x:'#a98a64',y:'#6b523a'},68,69);o.map(['g..g.','.g.gg','ggggg'],{g:'#6f8a35'},3,69)}
 return o}

const cp={k:'#2b6630',g:'#3f8f3a',G:'#74c04a',l:'#b9e87a',o:'#ff8c2e',O:'#cf5c16',q:'#ffb765',r:'#e8392c',R:'#a8231f',w:'#fff6da',y:'#ffd23f',Y:'#d99a1f',b:'#8a5a2c',p:'#ff7f78'};
// frutti ancora acerbi: stessa pianta di quella matura, con i colori verdi
const ACERBO={...cp,o:'#a9c052',O:'#7d9a3a',q:'#cbdc7c',r:'#b3d45c',R:'#7fa63c',w:'#e4f3ae',y:'#c9dc7a',Y:'#93b04a',p:'#d6ea8c'};
const SPROUT=['.Gl.lG.','GGg.gGG','.ggkgg.','...k...'];
// nome, pianta giovane, matura, quasi matura (se manca si usa la matura con i colori acerbi)
const CROPS=[["Carotte",['...G.G...','.G.gGg.G.','..gGgGg..','G..gkg..G','.gg.k.gg.','...gkg...'],['...G...G...','.G.gG.Gg.G.','.gG.gGg.Gg.','..gGgGgGg..','G..gGgGg..G','gGg.gkg.gGg','..ggkgkgg..','...qooOO...','..qwoooOO..','..qoooOoO..','..oOooooO..','...oooOO...','...ooOoO...','....oOO....'],['..G...G..','G.gG.Gg.G','.gG.g.Gg.','..gGgGg..','G..gkg..G','.ggkgkgg.','..ggkgg..','..qooOO..','..ooooO..']],
["Tomate",['....b....','..G.b.G..','.gGgbGGg.','..ggbgg..','.GGgbgGG.','gGg.b.gGg','....b....'],['......b......','...gG.b.Gg...','..gGGgbgGGg..','.gGGprrgGGGg.','..ggrwrRggg..','...gRrRbgG...','.prrgggbgprr.','.rwrRgGbgrwrR','.rrrRGGbgrrrR','..RRggbprrRR.','...gGgbrwrRg.','..gGGgbrrrRgG','...ggkbgRRgg.','......b......'],null],
["Chou",['...G.G...','.GGlGlGG.','gGllGllGg','gGGlGlGGg','.kgGGGgk.','..kkgkk..'],['....ggGGgg....','..ggGllllGgg..','.gGGlGllGllGg.','.gGlGllllGlGg.','gGlGllGGllGlGg','gGlGlGllGlGlGg','gGGlGGllGGlGGg','kgGGlGGGGlGGgk','kggGGGggGGGggk','.kkggGGGGggkk.','..kkkggggkkk..'],['....gGGg....','..gGllllGg..','.gGllGGllGg.','gGlGlllGllGg','gGGlGGlGlGGg','.kgGGllGGgk.','..kkgggkkk..']],
["Fraise",['....w....','...wyw...','.GG.w.GG.','GGgGgGgGG','gg.GgG.gg','..g.k.g..'],['....w..ww.....','...wyww.wGG...','..GGwGGgGGG...','.GGgGGgGGgGGg.','GGgGGkGGkGGgGG','.gGGgg.kg.GGg.','.prrg.gg.prrg.','pwryrR..pwryrR','rryrrR..rryrrR','rrrryR..rrrryR','.ryRR....ryRR.','..RR......RR..'],null],
["Maïs",['....G....','G...G...G','.G.gG..G.','.gG.gGg..','..gGgg...','...gkg...','....g....'],['......y......','.....yyy.....','....ywyyY....','....yyYyY....','...ywyyyYY...','...yyYyYyY...','G..ywyyyYY..G','GG.yyYyYyY.GG','gGGywyyyYYGGg','.gGGyYyYyGGg.','.gGlGyyYGlGg.','..gGlGYGlGg..','...gGlGlGg...','....ggGgg....','.....gkg.....'],['.....bYb.....','....b.b.b....','.....yyY.....','....GywYG....','....GlyGg....','...GlGlGgg...','...GlGlGgg...','G..GlGlGgg..G','GG.GlGlGgg.GG','gGgGlGlGgggGg','.gGgGlGggkGg.','..gGgGGgkGg..','...ggGggkg...','.....gkg.....']],
["Citrouille",['....y....','...yYy...','GG..g..GG','gGGgGgGGg','.gg.k.gg.','..k...k..'],['......gkk.....','.GGg..kg......','.gGGgkgoo.....','..gqqooOooOO..','.qwoqqOooOooO.','.qwOqooOoOooOO','qqoOqooOooOoOO','qooOoooOooOoOO','qooOoooOooOoOR','.ooOoooOoOOoR.','.OoOOooOoOORO.','..OROOOOOROO..'],null]];
// incroci: dal posto 6 in poi, con i loro colori
const INCR=[
 [{o:'#ffd22e',O:'#e09a12',q:'#fff2a0',g:'#3f8f3a',G:'#74c04a',k:'#2b6630'},['.....kk...','....kg....','..gGggGg..','.ogGoggOo.','oqoooOoooO','oqoooOooOO','oqoooOooOO','oqoooOooOO','oooooOooOO','.oooOOoOO.','.oooOoooO.','.ooOOooOO.','..oO..oO..']],
 [{m:'#ee4480',n:'#ffa8c6',M:'#b3245e',w:'#fff6f0',G:'#74c04a',g:'#3f8f3a',k:'#2b6630'},['..G.....G..','.GgG.G.GgG.','.GgGgGgGgG.','..gGgGgGg..','...ggkgg...','....gkg....','...mmmmm...','..mnmmmmM..','.mnnmmmmMM.','.mnmmmmmMM.','..mmmmmMM..','...wwwMM...','....www....','.....w.....']],
 [{r:'#f0382c',R:'#a81f1c',p:'#ff9a80',G:'#74c04a',g:'#3f8f3a',b:'#8a5a2c'},['......b.......','..gGg.b.gGg...','.gGGGgbgGGGg..','gGGgGGbGGgGGg.','.gGgGgbgGgGg..','..gg.gbg.gg...','..rr..b..rr...','.prr.rb..prr..','.prR.rrb.prR..','.rrR.prR.rrR..','..rR.prR..rR..','...R.rrR...R..','......rR......','.......R......']],
 [{l:'#a6e39a',G:'#54b465',g:'#33894a',k:'#1f5c36',t:'#c4e69a',T:'#8abb5c'},['....gGGGg.....','..gGlGGlGGg...','.gGlGGgGlGGGg.','gGGgGlGGgGlGGg','gGlGGgGlGGgGgg','kgGGgGGGgGGggk','.kggkggkggkkk.','..kkttttTkk...','....tttTT.....','...ttttTTT....','....tttTT.....','....tttTT.....']],
 [{k:'#1f5a30',G:'#3f9a45',l:'#a4dc6c',w:'#f4fbe0',r:'#ff4a4a',R:'#d42c38',x:'#2b1c10',b:'#8a5a2c'},['.....bb.......','...kGGkGGk....','.kGlkGlkGlkG..','kGlkGGlkGGlkGk','kGlkGlkGlkGlkk','kGlkGlrrrrrrrr','kGlkGlrxrrxrrR','kGlkGlwrrrrrRw','kGlkGGkwrxrRwk','.kGlkGlkwwwwk.','..kGGkGGkkkk..']],
 [{y:'#ffc93a',Y:'#d98f1a',z:'#ffe88a',G:'#6cc25a',g:'#3a8a44',k:'#256034'},['.....G..g.....','..G..gG.G..G..','...G.GgGg.G...','..g.GgGgGg.g..','...gGgGkgGg...','....gGkGkg....','....zyYyyY....','...zyYyyYyY...','...yYyyYyyY...','..zYyyYyyYyY..','..yyyYyyYyyY..','..yyYyyYyyYY..','...YyyYyyYY...','....YYyYYY....']],
 [{v:'#7a45b0',V:'#4d2678',p:'#a56fd6',w:'#d9b8f5',G:'#74c04a',g:'#3f8f3a',k:'#2b6630'},['.....kk....','....kg.....','..GGgggG...','.GgGggGgG..','.gvvgvvgvV.','.pvvvvvvvV.','pwvvvvvvvVV','pwvvvvvvvVV','pvvvvvvvvVV','pvvvvvvvvVV','.vvvvvvvVV.','.vvvvvvVVV.','..VvvVVVV..','...VVVVV...']]];
INCR.forEach(([C,m],i)=>CROPS.push(['',CROPS[[0,0,1,2,3,4,1][i]][1],m,null,C]));
const acerba=C=>Object.fromEntries(Object.entries(C).map(([k,v])=>{const [a,b,c]=rgb(v),l=(a*2+b*3+c)/6;return[k,b>a+20&&b>c+20?v:mix('#4f7a34','#d6ee94',l/255)]}));
const sagoma=(m,c)=>{const o=new Px(m.w,m.h);m.a.forEach((v,i)=>{if(v)o.a[i]=c});return o},doppia=m=>{const o=new Px(m.w*2,m.h*2);m.a.forEach((v,i)=>{if(v)o.rect(i%m.w*2,(i/m.w|0)*2,2,2,v)});return o};
// g: 0 germoglio, 1 giovane, 3 quasi matura, 2 matura
function crop(k,g,r=0){if(r)return alone(tingi(crop(k,g),r,k==3?2:k!=2),r);const C=CROPS[k],m=g==3?C[3]||C[2]:g?C[g]:SPROUT,o=new Px(m[0].length+2,m.length+2);return o.map(m,C[4]&&g>1?g==3?acerba(C[4]):C[4]:g==3&&!C[3]?ACERBO:cp,1,1).outline(g>1?INK:'#33200f')}

// barra del tempo, uguale in tutte le zone: verde, dorata quando manca poco. modo: '' cresce, 'pronto', 'pieno', 'lento'
let scatto=0; // 1 o 2 mentre si fotografa la scena per la cartolina
function barraTempo(g,x,y,w,q,modo=''){if(scatto)return;const [a,b,c]=modo=='pieno'?['#ff9d8c','#e8564a','#b53a30']:modo=='pronto'?['#fff6c2','#ffd23f','#d99a1f']:modo=='lento'?['#ffc98a','#e8943a','#b56a20']:q>.8?['#ffe88a','#ffc02e','#d98f1a']:['#c4f08a','#7cc84a','#4f9a34'],n=Math.round((w-2)*Math.max(0,Math.min(1,q)));
 g.fillStyle=INK;g.fillRect(x+1,y,w-2,7);g.fillRect(x,y+1,w,5);g.fillStyle='#5a3a22';g.fillRect(x+1,y+1,w-2,5);g.fillStyle='#46290f';g.fillRect(x+1,y+1,w-2,1);
 if(n>0){g.fillStyle=b;g.fillRect(x+1,y+1,n,5);g.fillStyle=a;g.fillRect(x+1,y+1,n,1);g.fillStyle=c;g.fillRect(x+1,y+5,n,1);if(n<w-2){g.fillStyle=a;g.fillRect(x+n,y+1,1,5)}}}

function tile(dry,seme){const o=new Px(32,20),a=dry?['#b08a58','#96713f','#c39d6b','#735230']:['#7d4a28','#61351b','#955c34','#43220f'];
 o.rect(0,0,32,18,a[0]).rect(0,18,32,2,a[3]);[4,9,14].forEach(y=>o.rect(2,y,28,2,a[1]));o.rect(1,0,30,1,a[2]);
 for(let i=0;i<14;i++)o.set(1+rnd(i,3)*30,1+rnd(i,8)*16,a[2]);
 // zolla seminata: due monticelli di terra umida sotto le piante
 if(seme)for(const m of [8,24]){o.rect(m-6,13,12,3,a[1]).rect(m-5,12,10,1,a[1]).rect(m-4,16,8,1,a[1]);for(let i=0;i<5;i++)o.set(m-5+rnd(i,m)*10,12+rnd(m,i)*4,i%2?a[3]:a[2])}
 [[0,0],[31,0],[0,19],[31,19]].forEach(([x,y])=>o.a[y*32+x]=null);return o}
// quattro zolle unite per l'ortaggio gigante: un'aiuola sola, stessa terra delle altre, con un monticello rotondo al centro
function aiuola(dry){const W=66,H=43,o=new Px(W,H),a=dry?['#b08a58','#96713f','#c39d6b','#735230']:['#7d4a28','#61351b','#955c34','#43220f'];o.rect(0,0,W,H-2,a[0]).rect(0,H-2,W,2,a[3]).rect(1,0,W-2,1,a[2]);for(const y of [4,9,14,19,24,29,34])o.rect(2,y,W-4,2,a[1]);
 const cx=33,cy=29,ell=(rx,ry,y0,c)=>{for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(1-(y/(ry+.5))**2));o.rect(cx-w,y0+y,w*2,1,c)}};
 ell(30,11,cy+1,a[3]);ell(30,11,cy,a[2]);ell(30,11,cy+1,a[0]);ell(22,6,cy+4,a[1]); // bordo in ombra, cresta illuminata, terra, conca sotto la pianta
 for(const [x,y] of [[8,28],[13,23],[52,23],[56,29],[10,33],[54,34],[20,20],[45,20]])o.rect(x,y,3,2,a[3]).rect(x,y,2,1,a[2]);
 for(const [x,y] of [[3,2],[62,3],[4,39],[61,38],[59,12],[6,12]])o.rect(x,y,2,1,a[2]);
 [[0,0],[W-1,0],[0,H-1],[W-1,H-1]].forEach(([x,y])=>o.a[y*W+x]=null);return o}
// l'ortaggio gigante: stessa pianta, ridisegnata coi pixel del gioco. Si raddoppia due volte smussando gli scalini, poi luce da sinistra, ombra in basso a destra e contorno sottile
const liscia=m=>{const o=new Px(m.w*2,m.h*2),G=(x,y)=>m.get(x,y);for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const p=G(x,y),A=G(x,y-1),R=G(x+1,y),L=G(x-1,y),B=G(x,y+1),s=(X,Y,c)=>{if(c)o.set(x*2+X,y*2+Y,c)};s(0,0,L==A&&L!=B&&A!=R?A:p);s(1,0,A==R&&A!=L&&R!=B?R:p);s(0,1,L==B&&L!=A&&B!=R?L:p);s(1,1,B==R&&B!=L&&R!=A?R:p)}return o};
const sfuma=(c,q)=>{const t=q>0?[255,246,200]:[52,18,40],k=Math.abs(q);return'#'+rgbR(c).map((v,i)=>Math.round(v+(t[i]-v)*k).toString(16).padStart(2,'0')).join('')};
function gigante(k,g){const c=crop(k,g),nudo=new Px(c.w-2,c.h-2);c.a.forEach((v,i)=>{if(v&&v!=(g>1?INK:'#33200f'))nudo.set(i%c.w-1,(i/c.w|0)-1,v)});
 // i puntini (semi, chicchi, riflessi) si rimettono dopo, uno per uno, sennò smussando diventano strisce; le foglie che si toccano solo di spigolo si uniscono
 const V=[[0,-1],[-1,0],[1,0],[0,1]],punti=[],base=new Px(nudo.w,nudo.h);let polpa=null;nudo.a.forEach((v,i)=>{const x=i%nudo.w,y=i/nudo.w|0,n=V.map(([a,b])=>nudo.get(x+a,y+b));if(!v)return;if(k==10&&g>1&&rgbR(v).reduce((a,b)=>a+b)<130){base.set(x,y,polpa=n[0]);return}if((g<2||[3,4,9,11].includes(k))&&n.every(q=>q&&q!=v)){punti.push([x,y,v]);v=n.sort((a,b)=>n.filter(q=>q==b).length-n.filter(q=>q==a).length)[0]}base.set(x,y,v);
  if(!n.some(q=>q))for(const [a,b] of [[1,1],[-1,1],[1,-1],[-1,-1]])if(nudo.get(x+a,y+b)){base.set(x+a,y,v);break}});
 const m=liscia(liscia(base));for(const [x,y,v] of punti)m.rect(x*4,y*4+1,4,2,v).rect(x*4+1,y*4,2,4,v);
 if(k==2&&g>1){const X=m.w/2,Y=m.h*.46;m.a.forEach((v,i)=>{if(!v)return;const x=(i%m.w+.5-X)/X,y=((i/m.w|0)+.5-Y)/(m.h-Y),t=Math.atan2(y,x),q=Math.hypot(x,y)+.045*Math.sin(t*5+.6),l=Math.abs(Math.sin(t*3.5+.4))*q; // il cavolo: tre giri di foglie con le nervature
  m.a[i]=q>.8?'#3f8f3a':q>.755?'#2f6b2c':q>.47?(l<.055?'#b9e87a':'#74c04a'):q>.42?'#4f9a34':q>.17?(l<.03?'#d6f5a0':'#9ad85f'):q>.12?'#74c04a':'#c9f08a'})}
 if(polpa)for(let y=0;y<m.h;y+=7)for(let x=(y/7&1)*4+1;x<m.w;x+=9)if([[-1,-1],[3,-1],[-1,3],[3,3]].every(([a,b])=>m.get(x+a,y+b)==polpa))m.rect(x,y,2,3,'#2b1a10'); // i semini dell'anguria
 const H=Math.min(40,m.h),W=Math.min(56,Math.round(m.w*Math.min(1,H/m.h*1.25))),o=new Px(W+2,H+2);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=m.get((x+.5)*m.w/W|0,(y+.5)*m.h/H|0);if(!v)continue;const u=(x/W-.5)*.75+(y/H-.5),gr=(x*7+y*13+(x*y%5))%11==0?.07:0,q=(u<-.3?.16:u<-.12?.07:u>.38?-.24:u>.2?-.12:0)+gr;o.set(x+1,y+1,q?sfuma(v,q):v)}
 return o.outline(g>1?INK:'#33200f')}
const rock=new Px(14,10).map(['...wwww...','.wwwwwaa..','wwwaaaaab.','waaaaaabbb','aaaaabbbbb','.bbbbbbbb.'],{w:'#c9c9be',a:'#9d9d95',b:'#73736e'},1,1).outline();
const stump=new Px(12,12).map(['.yyyyyyyy.','yywwwwwwyy','yywyyyywyy','.yyyyyyyy.','baaaaabbbb','baabaabbab','baabaabbbb','.aabaabbb.'],{y:'#d3a066',w:'#a8743f',a:'#8c5a30',b:'#66401f'},1,1).outline();
const weed=new Px(9,8).map(['g...g..','.g.g..g','.g.g.g.','..ggg..','..gg...'],{g:'#5f7a2a'},1,1);
function tree(f){return innevata(ricolora(tree0(f),CHIOMA[STG]),2)}
function tree0(f){const o=new Px(30,46);o.rect(12,24,6,20,'#7a4a28').rect(15,24,3,20,'#5a341c');[[14,12,10],[8,18,7],[21,18,7],[14,20,8]].forEach(a=>o.disc(...a,'#3f8f3a'));o.disc(11,10,6,'#5fb044');o.disc(7,17,3,'#5fb044');o.disc(20,15,3,'#5fb044');o.disc(9,8,2,'#92d65c');
 if(f)[[8,14],[16,9],[22,17],[14,20],[7,21],[19,23]].forEach(([x,y])=>{o.rect(x,y,3,3,'#e8392c');o.set(x,y,'#ff9a80')});return o.outline()}
function dead(){const o=new Px(26,40);o.rect(11,10,4,29,'#7d6350').rect(13,10,2,29,'#5d4739');for(let i=0;i<8;i++){o.rect(10-i,20-i,2,2,'#7d6350');o.rect(15+i,16-i,2,2,'#5d4739');if(i<5)o.rect(5-i/2|0,13-i,1,2,'#7d6350')}return o.outline()}


const COIN=new Px(9,9).map(['.yyyy.','yYyyyo','yYywyo','yYywyo','yyyyyo','.oooo.'],{y:'#ffd23f',Y:'#fff3b8',w:'#d99a1f',o:'#d99a1f'},1,1).outline();
const SFOGLIA=new Px(9,9).map(['..g....','.gGg...','..gGgg.','...gGGg','....gg.'],{g:'#3f8f3a',G:'#74c04a'},1,1);
// sfondo: cambia con la fase s (0,1,2), alto quanto serve per le file di zolle
const CIELO=[['#9fb0b2','#b4c1bd','#c9cfc2'],['#79c3e6','#9bd6ec','#c3e9ee'],['#4fb4ee','#7dcdf5','#b4e6f8']];
const PRATI=[['#a9a050','#989044','#b9b161'],['#86bd48','#74aa3d','#9ccd5c'],['#6cc244','#59ad39','#8ad85a']];
function sfondo(s,H,largo=SGOMBRO.orto){ // colline e prato; il cielo resta trasparente perché cambia con l'ora
 const W=144,o=new Px(W,H),gr=PRATI[s],h1=['#8fa08a','#8cc98c','#79cf8a'][s],h2=['#7f8a4c','#63a443','#4fa83c'][s];
 for(let x=0;x<W;x++){const a=62-Math.sin(x/21)*10|0,b=80-Math.sin(x/30+2)*7|0;for(let y=a;y<100;y++)o.set(x,y,h1);for(let y=b;y<100;y++)o.set(x,y,y==b?gr[1]:h2);
  for(let y=94;y<H;y++){const r=rnd(x,y);o.set(x,y,r>.965?gr[2]:r<.04?gr[1]:gr[0])}}
 ricolora(o,TINTE[STG]);if(s){o.put(tree(s==2),92,55);o.put(tree(s==2),118,60)}else o.put(innevata(dead(),2),114,66);
 const pa=tinta(['#b99b62','#d8b775','#ecd08c'][s]),pd=tinta(['#a08350','#bd9a5a','#d2b16a'][s]);
 for(let y=109;y<118;y++)for(let x=36+(y-109);x<W;x++)o.set(x,y,y==117||rnd(x,y)<.07?pd:pa);
 for(let x=10;x<76;x++)o.set(x,112,tinta('#6b5a30'));for(let x=100;x<121;x++)o.set(x,114,tinta('#8a6d3c'));
 return terraS(o,H,largo)}
function nuvola(c,d){const o=new Px(28,14);o.rect(1,8,26,4,c);o.disc(9,7,4,c);o.disc(17,6,5,c);o.rect(2,11,24,2,d);return o}
// uccelli: corpo fisso + ala in tre posizioni (su, metà, giù); guardano a destra
const UCCELLI=[
 {n:'rondine',w:17,h:15,cy:6,ax:4,pal:{k:'#27406f',K:'#4a74b8',w:'#f4f1e4',r:'#d8502f',y:'#2e1c1a',e:'#ffffff'},
  corpo:['k........kkk..','.kk...kkkKkek.','...kkkkkkkkrry','.kk..wwwwwwr..','k.............'],
  ali:[[-6,['k.....','kk....','kKk...','.kKk..','.kKKk.','..kKkk','...kkk']],[-1,['kkk....','.kKKkk.','..kkkkk']],[2,['..kkkk','.kKKk.','.kKk..','kKk...','kk....','k.....']]],
  passo:90,vel:34,onda:4,freq:900,gruppo:[[0,0],[-22,5]]},
 {n:'pettirosso',w:15,h:14,cy:5,ax:3,pal:{k:'#7a5230',K:'#a87848',w:'#f4e6c8',r:'#f0702c',y:'#e8a82e',e:'#1d1210'},
  corpo:['......kkkk..','kk..kkkKrek.','.kkkkkkrrrry','...wwwwrrr..','....wwwrr...'],
  ali:[[-4,['kkk...','kKKk..','.kKKk.','..kKKk','...kkk']],[0,['.kkkk.','kKKKkk','.kkkk.']],[2,['..kkkk','.kKKk.','kKKk..','kkk...']]],
  passo:110,vel:21,onda:3,freq:420,gruppo:[[0,0]]},
 {n:'anatra',w:24,h:18,cy:7,ax:6,pal:{k:'#6b4a32',K:'#a68058',w:'#fff6da',b:'#3f6fc4',g:'#1f7a4a',G:'#3aa566',y:'#ffb52e',e:'#ffffff',c:'#7e4526'},
  corpo:['................ggg...','kk..............gGeg..','wkkkkKKKKKcccwgggggyyy','.wwkKKKKKKcccwggg..yy.','...wwwwwwwwc..........'],
  ali:[[-7,['kk......','kKk.....','kKKk....','.kKKk...','.kKKbk..','..kKbwk.','..kkbwkk']],[0,['.kkkkkkk','kKKbbwkk','.kkkkkk.']],[3,['..kkbwkk','..kKbwk.','.kKKbk..','.kKKk...','kKKk....','kkk.....']]],
  passo:150,vel:17,onda:1.5,freq:1500,gruppo:[[0,0],[-24,-7],[-26,8]]}];
function uccello(i,f,sin){const u=UCCELLI[i],o=new Px(u.w+4,u.h+4),[dy,a]=u.ali[f];
 o.map(u.corpo,u.pal,2,u.cy+2).map(a,u.pal,2+u.ax,u.cy+2+dy).outline();if(!sin)return o;
 const m=new Px(o.w,o.h);for(let y=0;y<o.h;y++)for(let x=0;x<o.w;x++)m.set(o.w-1-x,y,o.get(x,y));return m}
// aiutanti: marmotta (raccoglie) e coniglietto (semina); fermo, passo a, passo b, al lavoro. Guardano a destra
// aiutanti: gli animali visti di fronte si disegnano a metà e si specchiano
const mez=r=>r.map(x=>x+[...x.slice(0,-1)].reverse().join(''));
const PELO={
 racc:{m:'#b0763f',M:'#8a5629',D:'#5f3a1c',h:'#cf9a5c',l:'#f6dcae',L:'#dfb67c',n:'#33190f',e:'#1d1210',g:'#ffffff',q:'#ee9f82',W:'#ffffff',v:'#4fa845',V:'#2f7d38'},
 semi:{w:'#fffaf0',s:'#e2d6c6',S:'#bcad9b',p:'#f7a8b4',n:'#e86f86',e:'#2a1a2c',g:'#7d7599',q:'#ffc9cf',b:'#4a8fe0',B:'#2c62ad'},
 lontra:{m:'#75584d',M:'#4f3a35',h:'#9a7868',l:'#f5e8d6',L:'#d5bfa8',n:'#2a1510',e:'#1d1210',g:'#ffffff',q:'#e59a80',r:'#e8453a',R:'#a92a2a'},
 rana:{g:'#6cc548',h:'#a4e676',G:'#3f9a3c',D:'#276b2e',y:'#f4f8c4',Y:'#d3e08c',w:'#ffffff',e:'#17241a',k:'#23602b',q:'#ff9d8c',c:'#ffd23f',C:'#d99a2b'}};
const ANIMALI={
 racc:{fermo:mez(['..Mm...','..mqmmm','..mhhmm','.mhmmmm','.mgemmm','.meelll','.mqmlln','..mmlWW','..vVvvv','.mmLlll','mmMLlll','.mMLlll','..mmLll','..DDm..']),
  a:['..........Mm...','.........mqmmm.','...hhhhhhmmmge.','..hmmmmmmmmmeen','.mmmmmmmmvmlllW','Mmmmmmmmmvvlll.','MMmMmmmlllv....','M.MMm.....MMm..','..DD.......DD..'],
  b:['..........Mm...','.........mqmmm.','...hhhhhhmmmge.','M.hmmmmmmmmmeen','MmmmmmmmmvmlllW','.mmmmmmmmvvlll.','..mMmmmlllv....','...MMm..MMm....','....DD..DD.....'],
  lavoro:mez(['m.Mm...','mmmqmmm','mmmhhmm','.mhmmmm','.mgemmm','.meelll','.mqmlln','..mmlWW','..vVvvv','..mLlll','..mLlll','..mLlll','..mmLll','..DDm..'])},
 semi:{fermo:mez(['..ww..','..wpw.','..wpw.','..wpw.','..wwww','.wwwww','.wgeww','.weeww','.qwwwn','..swww','..bBbB','.wwwww','.wswww','wwswww','.wwwsw','.sSs..']),
  a:['.......ww.ww..','.......wpwpw..','.......wpwpw..','.......wwwww..','.......wwwgew.','..wwwwwwwweewn','.wwwwwwwwwqww.','swwwwwwwbBb...','sswwwswwwww...','.swwsswwww....','..SSS..SSS....'],
  b:['....www.......','...wppwwww....','....wwwwwwww..','.......wwwgew.','..wwwwwwwweewn','swwwwwwwwwqww.','sswwwwwwbBb...','.sswwwwwwwww..','.sS......sww..','sS.........sS.'],
  lavoro:['.......ww.ww..','.......wpwpw..','...wwwwwpwpw..','.wwwwwwwwwww..','swwwwwwwwwgew.','swwwwwwwwweewn','.sswwwwbBbqww.','..swws..ssww..','..SSs....sSs..']}};
const ANIMALI_ST={
 lontra:{fermo:mez(['.Mm...','.mhhhh','.hmmmm','.mgemm','.meell','.qmlln','..mlll','..rrRr','.mmlll','mmLlll','mMLlll','.mLlll']),
  a:['............Mm.m.','............hhmm.','...hhhhhh..hmmge.','.hhmmmmmmhhmmmeen','mmmmmmmmmmrmlllll','M.MMMMMMMMrRMll..'],
  b:['............Mm.m.','............hhmm.','m..hhhhhh..hmmge.','mmhmmmmmmhhmmmeen','.mmmmmmmmmrmlllll','...MMMMMMMrRMll..'],
  lavoro:mez(['mMm...','mmhhhh','mhmmmm','.mgemm','.meell','.qmlln','..mlll','..rrRr','..mlll','..Llll','.mLlll','.mLlll'])},
 rana:{fermo:mez(['.hhg..','hwwwg.','gwewgh','gwwwgg','ghgggg','gqkggg','gggkkk','.gyyyy','.gCccc','GggyYY','GGgGyy','DD.GG.']),
  b:['.......hhg....','......hwwwg...','......gwewgg..','..hhhhgwwwggg.','.hgggggggggkk.','hggggggggkkgg.','gGGgggGyyyy...','GG.GGgccyy....','D...GGG.GG....','DD.DD...DD....'],
  lavoro:mez(['.hhg..','hwwwg.','gwewgh','gwwwgg','ghgggg','gqgggg','ggkkkk','gyyyyy','yyyyyy','yyyyYY','GgyYYY','GGgCcc','DD.GG.'])}};
ANIMALI_ST.rana.a=ANIMALI_ST.rana.fermo;
// posa 'chiude': come da fermi, ma a occhi chiusi
function bestia(k,righe,posa){const chiude=posa=='chiude',r=righe[chiude?'fermo':posa],corpo={racc:'m',semi:'w',lontra:'m',rana:'g',cane:'m',maiale:'m',scoia:'m',orso:'m',talpa:'m',papera:'m',pecora:'m',procione:'D'}[k],scuro={racc:'D',semi:'S',lontra:'M',rana:'D',cane:'D',maiale:'M',scoia:'D',orso:'M',talpa:'D',papera:'D',pecora:'D',procione:'h'}[k],o=new Px(r[0].length+2,r.length+2);
 o.map(chiude?r.map((x,i)=>k=='rana'?(i>0&&i<4?x.replace(/[we]/g,i==2?scuro:corpo):x):x.replace(/g/g,corpo).replace(/e/g,(r[i].includes('g')?corpo:scuro))):r,PELO[k],1,1);return o.outline('#2b1c14')}
const animale=(k,posa)=>bestia(k,ANIMALI[k],posa);

// ---------- ore del giorno
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,q)=>{a=rgb(a);b=rgb(b);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*q).toString(16).padStart(2,'0')).join('')};
function cielo(c){const o=new Px(144,100);for(let y=0;y<100;y++)for(let x=0;x<144;x++){const v=y/30+((x+y)%2?.18:-.18);o.set(x,y,c[Math.max(0,Math.min(2,v|0))])}return o}
function sole(c,l){const o=new Px(21,21);o.disc(10,10,9,c);o.disc(9,9,6,l);return o}
const LUNA=(()=>{const o=new Px(17,17);o.disc(8,8,7,'#cfd6ea');o.disc(7,7,6,'#f2f4ff');[[5,5,3,2],[10,8,2,3],[6,10,2,2],[9,4,2,1]].forEach(([x,y,w,h])=>o.rect(x,y,w,h,'#c3cbe6'));return o})();
// rondini della sera: piccole, in tre posizioni d'ala; scure al tramonto, chiare di notte
const RONDINELLA={corpo:['k......kk.','.kkkkkkkkk','k..wwwww..'],ali:[[-4,['k...','kk..','.kk.','.kkk']],[-1,['kkk.','.kkk']],[2,['.kkk','.kk.','kk..','k...']]]};
function rondinella(f,notte,sin){const p=notte?{k:'#a9b9ec',w:'#ffffff'}:{k:'#2a2450',w:'#ffe6cf'},o=new Px(12,12),[dy,a]=RONDINELLA.ali[f];o.map(RONDINELLA.corpo,p,1,5).map(a,p,4,5+dy);if(!sin)return o;
 const m=new Px(12,12);for(let y=0;y<12;y++)for(let x=0;x<12;x++)m.set(11-x,y,o.get(x,y));return m}

// ---------- stagno
const PESCE=[
 {p:{k:'#a9c0d0',K:'#7f9bb0',h:'#f6fbfd',l:'#dfeaf0',L:'#b4c6d2',f:'#9fb6c6',F:'#7a93a6',g:'#6d8799',e:INK,w:'#ffffff'},r:['......ff.......','f...KKKKKKK....','Ff.KkKkKkKkkk..','.Ffhhhhhhhgwek.','Fflllllllhgkkk.','f...lLlLlLll...','......f..f.....']},
 {p:{k:'#d2943f',K:'#a56a24',h:'#f2bd68',l:'#f7dfa6',L:'#d9b06a',f:'#e07434',F:'#b0501e',g:'#8a5318',e:INK,w:'#ffffff',P:'#f0a08a'},r:['.......fff........','f....fFfFfKKK.....','Ff..KKkKkKkKkkk...','fFfKkhkhkhkkgkkk..','.FfkKkKkKkKkgwekk.','.FfkhkhkhkhkgkkkkP','fFfkKkKkKkKlgllkk.','Ff..llllllllllll..','f.....LLffLLL.....','........Ff........']},
 {p:{k:'#86a562',K:'#5f7f44',s:'#36482a',h:'#aac784',p:'#f29a90',P:'#d97368',l:'#f7efd8',L:'#d8cba4',f:'#d27e68',F:'#a4543f',g:'#566f3c',e:INK,w:'#ffffff'},r:['........fff.........','f.....KKfFfKKK......','Ff..KKksksKkskkkk...','fFfkkskhskhskkgkkkk.','.Ffpppppppppppgkwekk','.FfPpPpPpPpPppgkkkk.','fFfllllllllllllllll.','Ff...LLLffLLLLLf....','f.......F......Ff...']},
 {p:{k:'#55924e',K:'#34683a',s:'#bfdc74',h:'#7fb768',l:'#eef2cc',L:'#c3cc94',f:'#8a7a3c',F:'#5f5426',g:'#2f5a33',e:INK,w:'#ffd23f',t:'#ffffff'},r:['....fFf...................','f...FfFf..................','Ff.KKKKKKKKKKKKKKK........','fFfkskkskkskkskkskgkkkk...','.FfksshksshksshkssgkwekkkK','fFfkkskkskkskkskkkgkkkkkkk','Ff.llllllllllllllllllltltl','f....LfFLLLLLLLLLfFLLL....','......F..........F........']},
 {p:{k:'#64638a',K:'#434262',h:'#8583ad',l:'#c6c1d8',L:'#9b96b6',f:'#4c4b6c',F:'#33324c',g:'#3a3956',w:'#f1eefa',e:INK},r:['..........fF...........','f......KKKKKKKKKK......','Ff..KKKkkkkkkkkkkkK....','fFfKkkhkkkhkkkhkgkkkk..','.FfkkkkkkkkkkkkkgkwekkK','.FfkhkkkhkkkhkkkgkkkkkK','fFfkkllllllllllllllkkww','Ff...lLLLLLLLLLLLllw.w.','f......FfFf....fF..w..w','........F......F......w']},
 {p:{k:'#ffcb3a',K:'#d08a18',h:'#fff0a0',w:'#fffbe0',l:'#ffeeb4',L:'#e6bd5a',f:'#f0a52a',F:'#b87414',g:'#b87a12',e:INK},r:['.......K...K...K..........','f.....KhK.KhK.KhK.........','Ff..KKkkkkkkkkkkkkKK......','fFfkkkkkkkkkkkkkkkgkkkk...','.FfkwhkwhkwhkwhkwhgkekkkkK','.FfkKkkKkkKkkKkkKkgkkkkkkk','fFfllllllllllllllllllllll.','Ff...LLLfFLLLLLLfFLLw.w...','f.......F.......F....w.w..']}];
// ombra: il pesce visto sott'acqua, con i suoi colori velati di blu. coda: 0 ferma, 1 e -1 la coda che batte
const sottacqua=(c,k=.42)=>{if(!c)return c;const h=c=='#fff'?'#ffffff':c,v=i=>parseInt(h.slice(i,i+2),16),t=[24,74,112];return'#'+[1,3,5].map((i,j)=>Math.round(v(i)*k+t[j]*(1-k)).toString(16).padStart(2,'0')).join('')};
function pesce(i,ombra,coda=0,r=0){const f=PESCE[i],o=new Px(f.r[0].length+2,f.r.length+3).map(f.r,f.p,1,1);
 if(coda){const a=[...o.a];for(let y=0;y<o.h;y++)for(let x=0;x<5;x++){const yy=y-coda*(x<3?1:0);o.a[y*o.w+x]=yy>=0&&yy<o.h?a[yy*o.w+x]:null}}
 if(r)tingi(o,r);if(ombra){const v=r?alone(o,r):o;v.a=v.a.map(c=>sottacqua(c,r?.72:.42));return v}o.outline();return r?alone(o,r):o}
// i pesciolini del banco: argento, oro e in ombra sott'acqua
const pesciolino=(oro,ombra)=>{const o=new Px(13,8).map(['...aaaa...a','.aabbbbaaa.','aebbbbbbba.','.accccccaaa','...cccc...a'],ombra?{a:'#1f5f8c',b:'#2a719f',c:'#1f5f8c',e:'#1f5f8c'}:oro?{a:'#f0a020',b:'#ffe27a',c:'#ffc93a',e:'#2b1c10'}:{a:'#8fb2c6',b:'#f2fbff',c:'#c3dbe8',e:'#2b1c10'},1,1);return ombra?o:o.outline()};
const animaleSt=(k,posa)=>bestia(k,ANIMALI_ST[k],posa);
// postazioni di pesca: la prima fila vicino alla riva, la seconda più in là
// PRATO: la striscia d'erba davanti. Contadino, decorazioni, barca, arnia e mangiatoia stanno qui, sotto ai timer, così niente li copre
const PRATO=18,ALTO_ST=192+PRATO,POSTI=[[72,146],[25,146],[119,146],[72,110],[25,110],[119,110]];
// ---------- arredi dello stagno: ogni livello aggiunge i suoi e tiene quelli di prima
const CARTELLO=new Px(17,19).map(['bbbbbbbbbbbbbbb','bcccccccccccccb','bccccooooccoccb','bcccooooooooccb','bccokooooooocccb'.slice(0,15),'bcccooooooooccb','bccccooooccoccb','bcccccccccccccb','bbbbbbbbbbbbbbb','......pP.......','......pP.......','......pP.......','......pP.......','......pP.......','......pP.......','......pP.......'],{b:'#8a5a30',c:'#e0b070',o:'#4a86b0',k:'#17121f',p:'#8a5a30',P:'#5a341c'},1,1).outline();
const cespuglio=f=>new Px(20,12).map(['.....ggGg.........','...gGGGGGg.gGg....','..gGGpGGGGgGGGg...','.gGGGGGGpGGGpGGg..','.gGpGGGGGGGGGGGgg.','gGGGGGpGGGpGGGpGGg','gdGGGGGGGGGGGGGGdg','.ddgdddgddddgddd..'],{G:'#5fae45',g:'#4a9438',d:'#357029',p:f},1,2).outline();
const BARCA=new Px(32,14).map(['.............................R','b...........................RR','bb.........................Rbb','bBb.......................Rbb.','bBBbbbbbbbbbbbbbbbbbbbbbbRbBb.','.bBwwwwwwwwwwwwwwwwwwwwwRwBb..','.bBBBBBBBBBBBBBBBBBBBBBBBBBb..','..rrrrrrrrrrrrrrrrrrrrrrrrr...','...bBBBBBBBBBBBBBBBBBBBBBb....','....bbbbbbbbbbbbbbbbbbbb......'],{b:'#7a4a28',B:'#b98248',w:'#e2b878',r:'#d8463a',R:'#e8d2a0'},1,2).outline();
const carpa=(a,b)=>new Px(11,5).map(['..aaab.....','.aabaaab.a.','aaaabaaaaaa','.abaaaab.a.','...ab......'],{a,b});
const recinto=(o,x0,x1,y,rotto)=>{for(let x=x0;x<=x1;x+=11){if(rotto&&(x-x0)%33==11)continue;o.rect(x,y,3,11,'#a8743f');o.rect(x,y,1,11,'#c98d4e');o.rect(x,y,3,1,'#e0b070')}for(const j of [3,7])for(let x=x0;x<=x1;x++){if(rotto&&(x*7+j)%46>24)continue;if((x-x0)%11>2)o.rect(x,y+j,1,2,j==3?'#b98248':'#a06a38')}};
const tulipano=(o,x,y,c)=>{o.rect(x,y-4,1,5,'#3f8f3a');o.set(x-1,y-1,'#5fa544');o.set(x+1,y-2,'#5fa544');o.rect(x-1,y-7,3,3,c);o.set(x,y-8,c);o.set(x,y-6,'#ffffff')};
function dietroStagno(o,f,n){ // dietro all'acqua: va disegnato prima dello stagno
 if(n>5){for(let y=48;y<97;y++){const l=10+(y-48)*.3+rnd(y>>2,3)*3|0;for(let x=47-l;x<=47+l;x++){const q=rnd(x>>2,y>>1);o.set(x,y,x-47<-l+1||x-47>l-1||y==48?'#4e585e':q>.75?'#98a4aa':q>.35?'#7f8b92':'#6a767d')}}
  for(let x=36;x<59;x++){o.rect(x,48+(rnd(x,9)*3|0),1,1+rnd(x,8)*3|0,'#5fae45')}for(const [x,y] of [[33,66],[60,72],[34,80],[61,60]])o.rect(x,y,5,2,'#5fae45');
  for(let y=50;y<97;y++){const l=4+(y-50)/14|0;for(let x=47-l;x<=47+l;x++)o.set(x,y,rnd(x,y>>2)>.5?'#a9def2':'#6bbbe0')}}
 if(n<4)recinto(o,n<2?4:0,n<2?80:88,n<2?99:100,n<2);else{recinto(o,2,n>5?24:90,77,false);if(n>5)recinto(o,68,90,77,false)}
 if(n==3&&STG!='inverno'){o.put(cespuglio('#ff9fb8'),4,107);o.put(cespuglio('#ffd84a'),66,107)}
 if(n==1){const s=new Px(24,24);CARTELLO.a.forEach((c,i)=>{const x=i%17,y=i/17|0;if(c)for(const k of [0,1])s.set(x+(17-y)*.45+k*.5,y+x*.25,c==='#4a86b0'?'#8a6a42':c)});o.put(s,114,96)}
 else if(n<6)o.put(CARTELLO,n<4?118:112,n<4?98:86)}
function davantiStagno(o,f,n){ // sul prato davanti
 if(n>2&&STG!='inverno'&&SGOMBRO.riva)for(const [i,x] of [10,15,20,25,30].entries())tulipano(o,x,189+PRATO-(i%2)*3,['#e8463a','#ffd84a','#ff9fb8'][i%3]);
 if(n>3)o.put(BARCA,104,170+PRATO)}
function sfondoStagno(f,n){const o=new Px(144,ALTO_ST);o.put(sfondo(f,ALTO_ST+14,postoS('stagno',n)),0,-14);
 const gr=tinta(['#a9a050','#86bd48','#6cc244'][f]),gs=tinta(['#989044','#74aa3d','#59ad39'][f]),gl=tinta(['#b9b161','#9ccd5c','#8ad85a'][f]);
 for(let y=93;y<118;y++)for(let x=0;x<144;x++){const r=rnd(x,y+9);o.set(x,y,r<.04?gs:r>.965?gl:gr)} // copre il sentiero
 dietroStagno(o,f,n);
 const fango=n==1,A=fango?['#7f8f5c','#72824f','#93a26c','#5d6b3f']:['#4aa3d2','#3f95c6','#7cc6e6','#2f78a8'].map(tinta),riva=n>4?['#a9b3b8','#7f8b92']:fango?['#8a6a42','#6f5333']:['#e2cb8c','#c4a564'].map(tinta);
 // l'acqua è l'unione morbida di una macchia per ogni postazione: più postazioni, più lago
 const campo=(x,y)=>{let v=0;for(let i=0;i<n;i++){const [a,b]=POSTI[i];v+=Math.exp(-(((x-a)/30)**2+((y-b)/21)**2)*1.1)}return v+Math.sin(x*.35+y*.2)*.012},ac=(x,y)=>y>90&&campo(x,y)>.33,W=[];
 for(let y=88;y<174;y++)for(let x=0;x<144;x++)W.push(ac(x,y));
 const w=(x,y)=>x<0?w(0,y):x>143?w(143,y):y>=88&&y<174&&W[(y-88)*144+x];
 for(let y=88;y<177;y++)for(let x=0;x<144;x++){
  if(w(x,y)){const orlo=!w(x,y-1)||!w(x,y-2)||!w(x,y-3);o.set(x,y,orlo?A[3]:rnd(x>>2,y)>.965?A[2]:rnd(x>>3,y+50)<.1?A[1]:A[0])}
  else{let v=9;for(let j=-3;j<4;j++)for(let k=-3;k<4;k++)if(w(x+k,y+j))v=Math.min(v,Math.abs(k)+Math.abs(j));if(v<=3)o.set(x,y,n>4?(v==3||(x+(y>>2)*3)%7==0||y%4==0?riva[1]:riva[0]):v==3?riva[1]:riva[0])}}
 const erba=(x,y,c=gs)=>{o.rect(x,y-3,1,4,c);o.rect(x+2,y-5,1,6,c);o.rect(x+4,y-2,1,3,c)};
 if(fango){[[30,128],[104,132],[112,166],[28,160],[20,112],[92,108]].forEach(([x,y])=>erba(x,y,tinta('#6d7a35')));o.put(stump,16,136);o.put(rock,112,144);o.rect(84,160,14,3,'#7a5230');o.rect(84,160,14,1,'#96683f')}
 else if(n<6)[[8,176],[134,178],[96,180],[16,100],[128,98]].forEach(([x,y])=>erba(x,y));
 const ninfea=(x,y,fi)=>{for(let j=-2;j<=2;j++)for(let k=-5;k<=5;k++)if(k*k/25+j*j/4<=1.1&&!(k>1&&!j)&&w(x+k,y+j))o.set(x+k,y+j,j<0?'#7ccc58':'#4d9a3c');if(fi&&w(x,y)){o.rect(x-1,y-3,3,2,'#ff9fb8');o.set(x,y-4,'#fff')}};
 const gelo=STG=='inverno';if(gelo&&n>1)for(const [x,y,l] of GHIACCI)if(w(x-1,y-2)&&w(x+l,y-2)&&w(x-1,y+4)&&w(x+l,y+4))o.rect(x,y,l,3,'#e6f5fc').rect(x+2,y-1,l-5,1,'#e6f5fc').rect(x+1,y+3,l-3,1,'#b4dcee');
 if(n>2&&!gelo){ninfea(49,136,1);ninfea(96,137,0);ninfea(48,162,0);ninfea(96,162,1)}if(n>4&&!gelo){ninfea(49,102,0);ninfea(95,121,1)}
 if(n>3)[[4,132],[7,136],[1,138],[138,130],[141,135],[135,134]].forEach(([x,y],i)=>{const h=13+i%3*3;o.rect(x,y-h,1,h,'#4a8a35');o.rect(x+2,y-h+5,1,h-5,'#5fa544');o.rect(x-1,y-h-4,3,6,'#7a4a28')});
 if(n>4)for(const x of LANTERNE){o.rect(x,164,2,18,'#5a341c');o.rect(x-2,157,6,8,INK);o.rect(x-1,158,4,6,'#ffd966');o.rect(x-2,156,6,1,'#7a4a28')}
 if(f&&!gelo)[[12,103],[139,104],[60,97],[84,100],[20,181],[52,184],[78,183],[122,182],[40,200],[66,203],[96,198],[139,205]].forEach(([x,y],i)=>{if(!w(x,y)&&!w(x,y+4)){const p=['#ffffff','#ffd84a','#ff9fb8'][i%3];o.rect(x,y,1,4,'#3f8f3a');o.rect(x-1,y-1,3,1,p);o.set(x,y-2,p);o.set(x,y,p);o.set(x,y-1,'#e8a82e')}}); // fiori sul prato
 davantiStagno(o,f,n);
 return o}
const LANTERNE=[4,138];

// ---------- icone dei potenziamenti
const PI={k:'#2b1c10',m:'#a56a38',M:'#7a4a28',g:'#a9b7bf',G:'#7f8f99',w:'#fff6da',y:'#ffd23f',Y:'#d99a2b',v:'#6fbf4e',V:'#3f8f3a',r:'#e8392c',p:'#ef8f9a',P:'#c9606e',s:'#d9b98a',S:'#b08d5c',b:'#4aa3d2',B:'#2f78a8'};
const ICONE={
 conc:['....SS.SS....','.....SsS.....','....ssssS....','...ssssssS...','..sssvvsssS..','..ssvVVvssS..','..ssvVVvssS..','..sssVVsssS..','..ssssVsssS..','..ssssssssS..','...sssssSS...'],
 zappa:['..gggggg.....','.gggggggg....','.GGG...mmg...','.GG....mmM...','.G....mmM....','.....mmM.....','....mmM......','...mmM.......','..mmM........','.mmM.........','.MM..........'],
 tempo:['....yyyyy....','..yywwwwwyy..','.ywwwwkwwwwy.','.ywwwwkwwwwy.','ywwwwwkwwwwwy','ywwwwwkwwwwwy','ywwwwwkkkkwwy','ywwwwwwwwwwwy','.ywwwwwwwwwy.','.ywwwwwwwwwy.','..yywwwwwyy..','....yyyyy....'],
 guad:['.........v...','........vvv..','.......vvvvv.','.........v...','..yyyy...v...','.yyyyyy..v...','yywyyyYY.....','yywyyyYY.....','yywyyyYY.....','yyyyyyYY.....','.yyyyYY......','..YYYY.......'],
 esca:['..........pp.','.........pPp.','.........pp..','...pp...pp...','..pPPp..pP...','.pp..pppp....','.pP...PP.....','..pp.........','...pp........','....pP.......','...pp........'],
 lenza:['mmmmmmmmm....','.MMMMMMM.....','.wwwwwww.....','.wggggwwww...','.wwwwwww..g..','.wggggww..g..','.wwwwwww..g..','.MMMMMMM..g..','mmmmmmmmm.g..','.......g..g..','.......g..g..','........gg...'],
 muli:['mmmmmmmmmmmmm','MMMMMkkMMMMMM','.....kk......','...GggggG....','..GgbbbbgG...','..gbbwwbbg...','..gbwkkwbgkkk','..gbbwwbbg..r','..GgbbbbgG..r','...GggggG....'],
 carro:['..rr..v...r..','.rrrrvvv.rrr.','mmmmmmmmmmmmm','mMmMmMmMmMmMm','mmmmmmmmmmmmm','.MMMMMMMMMMM.','..kkk...kkk..','.kgwgk.kgwgk.','.kwgwk.kwgwk.','..kkk...kkk..'],
 rad:['.....vv......','.vv..vv..vv..','.vvv.vv.vvv..','..vVVvvVVv...','....VvvV.....','MMMMMVVMMMMMM','mmmmmwwmmmmmm','mmmwmwwmwmmmm','mmwmmwmwmwmmm','mwmmwmmwmmwmm','mmmmwmmwmmmmm'],
 cas:['......y......','..r..yyy..r..','.rrryyyyyrrr.','.rrr.yyy.rrr.','mmmmmmmmmmmmm','mMMMMMMMMMMMm','mmmmmmmmmmmmm','mMMMMMMMMMMMm','mmmmmmmmmmmmm','MM.........MM'],
 mano:['....g..g.....','.g..ss.ss.g..','..g.ss.ss..g.','....ss.ss.ss.','.ss.ss.ss.ss.','.sssssssssss.','..sssssssssS.','...ssssssssS.','...ssssssSS..','....rrrrrr...','....PPPPPP...'],
 amo:['......g......','......g......','......g......','...gggggggg..','...g......g..','..bbb...bbb..','.bkbbb.bkbbb.','.bbbbB.bbbbB.','..bBB...bBB..','..b.b...b.b..','.bb.bb.bb.bb.'],
 past:['....y...Y....','..Y...y...y..','....Y...y....','..yyYyyYyyy..','.yYyyyYyyyYy.','mmmmmmmmmmmmm','mMMMMMMMMMMMm','.mmmmmmmmmmm.','.MMMMMMMMMMM.','..MMMMMMMMM..']};
const iconaPot=k=>new Px(15,ICONE[k].length+2).map(ICONE[k],PI,1,1).outline();
ICONE.ferro=['...yyyyyyy...','..yywwwwyyY..','.yyw.....yyY.','.ywy.....yyY.','.ykY.....ykY.','.yyY.....yyY.','.ykY.....ykY.','..yyY...yyY..','.yyyY...yyyY.','.YYYY...YYYY.'];
ICONE.trif=['...vv.vv....','..vVvvvVv...','..vvvvvvv...','...vvyvv....','..vvyyyvv...','.vvvvyvvvv..','.vVvv.vvVv..','..vv.G.vv...','.....GG.....','......GG....'];Object.assign(PI,{v:PI.v||'#4fa845',V:PI.V||'#2f7d38'});
ICONE.seme=['.....yy.....','....ywyy....','...ywwyyy...','...ywyyyy...','..ywwyyyyY..','..ywyyyyyY..','..yyyyyyyY..','..yyyyyyYY..','...yyyyYY...','....YYYY....'];

// ---------- diamanti e sorprese
const GEMMA=new Px(13,11).map(['..aaaaaaa..','.awwbabbcc.','awwbbabbccc','aaaaaaaaaaa','.bwbbabbcd.','..bwbabcd..','...bbacd...','....bad....','.....d.....'],{a:'#c9f4ff',w:'#ffffff',b:'#5fd0f5',c:'#2f9fdc',d:'#1f6fb5'},1,1).outline();
// icone del menù diamanti
ICONE.lampo=['......yyyy...','.....yyyy....','....yyyy.....','...yyyyyyy...','..wwyyyyY....','.....yyY.....','....yyY......','...yyY.......','..yyY........','..yY.........'];
const DOPPIO=new Px(17,14).put(COIN,0,1).put(COIN,7,4),SALTO=new Px(17,14).put(iconaPot('tempo'),0,0);SALTO.put(new Px(10,8).map(['b...b...','bb..bb..','bbb.bbb.','bbb.bbb.','bb..bb..','b...b...'],{b:'#5fd0f5'},1,1).outline(),7,6);
const SORPRESE={
 talpa:()=>new Px(19,15).map(['.....kkkkk.......','....kKKKKKk......','...kKKKKKKKk.....','...kKeKKKeKk.....','..kKKKpppKKKk....','..kKKKKpKKKKk....','.pkKKKwwwKKKkp...','ppkKKKKKKKKKkpp..','..tTttTttTttt....','.tttTtttTttTttt..','tTtttTttttTtttTt.'],{k:'#4b4458',K:'#6d6480',e:'#17121f',p:'#f29aa6',w:'#ffffff',t:'#8a5630',T:'#5d3418'},1,2).outline(),
 pacco:()=>new Px(21,27).map(['.....rrrrrrrrr.....','...rrwwrrrrrwwrr...','..rrwwwrrrrrwwwrr..','.rrrwwwrrrrrwwwrrr.','.rrwwwrrrrrrrwwwrr.','.r..w...r.r...w..r.','.s...s..s.s..s...s.','..s..s..s.s..s..s..','...s..s.s.s.s..s...','....s.s.s.s.s.s....','.....sssssssss.....','....bbbbyybbbbb....','....bBBByyBBBBb....','....bBBByyBBBBb....','....yyyyyyyyyyy....','....bBBByyBBBBb....','....bBBByyBBBBb....','....bBBByyBBBBb....','....bbbbyybbbbb....'],{r:'#e8453a',w:'#fff6da',s:'#6b5a48',b:'#8a5a30',B:'#c98d4e',y:'#5fd0f5'},1,1).outline(),
 ostrica:()=>new Px(19,15).map(['...PPPPPPPPP.....','..PppPppPppPP....','.PppPppPppPppP...','.PpPppPppPppPP...','.PPPPPPPPPPPPP...','.LLLLLLLLLLLLL...','..LLLLLLLLLLL....','.PPPPPPPPPPPPP...','.PppPppPppPppP...','..PppPppPppPP....','...PPPPPPPPP.....'],{P:'#8f6fa8',p:'#c3a3d6',L:'#ffe9f2'},1,1).outline()};

// ---------- pollaio: aiutanti, galline, uova e l'edificio che cresce
PELO.cane={m:'#e0a45c',M:'#b9783a',D:'#7f4a22',h:'#f2c485',l:'#fff3dc',L:'#e3cda6',n:'#2a1510',e:'#1d1210',g:'#ffffff',q:'#f2a184',r:'#9a5fd0',R:'#6f3da0',t:'#ff7a8a'};
PELO.maiale={m:'#f7a3b0',M:'#df7d91',D:'#b4566c',h:'#ffc6cf',l:'#ffdce0',s:'#ee6f8b',S:'#d95574',n:'#7a2740',e:'#1d1210',g:'#ffffff',q:'#ff9fb0',b:'#4a8fe0',B:'#2c62ad',y:'#ffd84a',Y:'#d99a2b'};
const ANIMALI_PO={
 cane:{fermo:mez(['..mhhhh','.Dmhhll','DDmmmll','DDmgmll','DDmeell','.DqmlnN'.replace('N','n'),'...mlln','..rrrRr','..mmlll','.mmLlll','.mMLlll','.mmLlLl','..DDm..']),
  a:['...........mhh....','M.........Dmmge...','mM........DDmeell.','.mm.......DDmlllln','.mmmhhhhhmmrlll...','..mmmmmmmmmrr.....','..mMmmmmlllm......','.mM.mM....mM.mM...','.DD..DD...DD..DD..'],
  b:['...........mhh....','.M........Dmmge...','.mM.......DDmeell.','..m.......DDmlllln','.mmmhhhhhmmrlll...','..mmmmmmmmmrr.....','..mMmmmmlllm......','...mMmM..mMmM.....','...DDDD..DDDD.....'],
  lavoro:mez(['..mhhhh','.Dmhhll','DDmmmll','DDmgmll','DDmeell','.Dqmlnn','...mltt','..rrrtt','..mmlll','.mmLlll','.mMLlll','.mmLlLl','..DDm..'])},
 maiale:{fermo:mez(['DDD....','DMMDmhh','DMMmhhh','.Dmmmmm','.mgemmm','.meesss','qqmsnss','..mmSSS','..bbBbb','.mmmlll','.mMllll','.mmllll','..DD...']),
  a:['........DDD....','...hhhhhDMMmm..','M.hmmmmmmmmgmm.','MMmmmmmmmmmeems','.mmmmmmmmbmmsns','.Mmmmmmmmbbmss.','..mmlllllmB....','..mmM....mmM...','..DD......DD...'],
  b:['........DDD....','M..hhhhhDMMmm..','.MhmmmmmmmmgmM.','.mmmmmmmmmmeems','.mmmmmmmmbmmsns','.Mmmmmmmmbbmss.','..mmlllllmB....','...mMm..mMm....','....DD..DD.....'],
  lavoro:mez(['DDD....','DMMDmhh','DMMmhhh','.Dmmmmm','.mgemmm','.meesss','qqmsnss','m.mmSSS','mmbbBbb','.mmyyyy','..mYyyy','.mmYYYY','..DD...'])}};
const animalePo=(k,posa)=>bestia(k,ANIMALI_PO[k],posa);
const PIUME=[{w:'#fffdf6',s:'#e0dacb',S:'#c4bba6'},{w:'#c9713a',s:'#a65526',S:'#7f3d18'},{w:'#8fa9c9',s:'#6f89ab',S:'#526a8a'},{w:'#4a4560',s:'#353047',S:'#5f8a7a'},{w:'#ecd3a0',s:'#b98d52',S:'#6b4a2a'},{w:'#ffd23f',s:'#e0a022',S:'#b87a12'}];
const PIUMA_CHIARA=['#ffffff','#e2915a','#b4cae4','#6a648a','#fff0cc','#ffef9a'];
const uovoCol=[['#fffaf0','#e6dcc6','#c2b496'],['#f4bfa0','#dc9c78','#b57452'],['#b4e4f0','#86c0d2','#5f98ac'],['#94593a','#6f3f27','#4f2a18'],['#f8e9ca','#dcb981','#b08a50'],['#ffdf5a','#eab02c','#b87c14']];
// gallina accovacciata, guarda a destra; con giu becca, con chiude dorme. h: piume in luce, s e S: ala e coda
// pulcino: due passi, anche d'oro
const pulcino=(oro=0,passo=0)=>{const o=new Px(12,11).map(['...yyy....','..yyyyy...','..yykyyoo.','..yyyyyo..','YyyyyyY...','yYYyyyY...','.yyyyyy...','..YYYY....'],oro?{y:'#ffc21f',Y:'#e8930c',k:'#2b1c10',o:'#ff7a1a'}:{y:'#ffef8a',Y:'#f2cb48',k:'#2b1c10',o:'#ff8a2a'},1,1).outline();for(const x of passo?[4,7]:[5,6])o.set(x,10,'#d9791c');if(oro)o.set(4,2,'#fff6c2');return o};
function gallina(i,posa=''){const o=new Px(22,19),p={h:PIUMA_CHIARA[i],...PIUME[i],r:'#e8453a',R:'#a92a2a',o:'#ffb52e',O:'#d98414',k:'#1d1210',g:'#ffffff',y:'#fff0a8',q:i==3?'#7a4a5a':'#f0a08a'};
 const testa=i==4?['.hwwSh..','hSwwwwS.','.wwwwww.','.wwgkwoo','.wwkkwoO','.qwwwwr.','..wwwrR.','..wwww..']:i==5?['.y.y.y..','.yyyyy..','..wwww..','.wwgkwoo','.wwkkwoO','.qwwwwr.','..wwwrR.','..wwww..']:['..r.rr..','.rRrrR..','..wwww..','.wwgkwoo','.wwkkwoO','.qwwwwr.','..wwwrR.','..wwww..'];
 const corpo=['Ss...............','sSs..............','hwsS.......ww....','hwwsS....wwwww...','.hwwwwwwwwwwww...','.hwwssssssswwww..','.hwwsSwSwSwswww..','..wwwsSwSwSswww..','..swwwsssssswws..','...swwwwwwwwws...','....ssswwwsss....'];
 o.map(corpo,p,1,7);const giu=posa=='giu';o.map(posa=='chiude'?testa.map(r=>r.replace('gk','ww').replace('kk','ss')):testa,p,giu?12:11,giu?5:1);if(i==4)for(const [x,y] of [[4,11],[11,11],[14,14],[6,15]])o.set(x,y,p.S);if(i==5)for(const [x,y] of [[7,12],[13,11]])o.set(x,y,'#fffbe0');if(i>5)mantello(o,i);return o.outline()}
const UOVO=(i,r=0)=>{if(r)return alone(tingi(UOVO(i),r),r);const [a,b,c]=uovoCol[i],o=new Px(9,10).map(['..aaa..','.awwaa.','.awaaab','aawaaab','aaaaabb','aaaabbc','.abbbc.','..ccc..'],{a,b,c,w:i==3?'#c98a68':'#ffffff'},1,1);if(i==4)for(const [x,y] of [[3,2],[6,4],[3,6],[5,7]])o.set(x,y,'#8a6236');if(i>5)mantello(o,i,1);return o.outline()};
const NIDI=[[72,154],[25,154],[119,154],[72,121],[25,121],[119,121]],TROGOLO=[104,177+PRATO];
const NIDO=new Px(32,15);NIDO.rect(3,4,26,10,'#a8703a').rect(3,4,26,1,'#d39a58').rect(3,13,26,1,'#7a4a28').rect(3,4,2,10,'#8a5a30').rect(27,4,2,10,'#8a5a30');for(let x=2;x<30;x++){const v=rnd(x,4),u=rnd(x,9);NIDO.rect(x,1+(v>.4)+(v>.75),1,3+(u>.6),v>.7?'#fff0a8':v>.35?'#f2cf5b':'#d9ab3a')}for(const x of [1,30])NIDO.rect(x,3,1,2,'#f2cf5b');for(const x of [6,11,19,24])NIDO.set(x,6,'#d9ab3a');NIDO.outline();
function pollaio(o,n,f){ // l'edificio, dal rudere alla torretta
 const [m,M,hh]=n<2?['#9a8a74','#7d6e5b','#b3a48c']:n<3?['#c08a50','#9a6a38','#d9a86c']:['#c8402f','#9c2c22','#dd5a46'],[t,T]=n<2?['#7b7466','#5e584d']:n<5?['#8a5a34','#6b4224']:['#4f6d8c','#3a5269'],b=n<3?M:'#fff6e6';
 const muro=(x,y,w,l)=>{o.rect(x,y,w,l,m);for(let j=y+3;j<y+l;j+=4)o.rect(x,j,w,1,M);o.rect(x,y,1,l,hh);o.rect(x-1,y,1,l,INK);o.rect(x+w,y,1,l,INK);o.rect(x-1,y+l,w+2,1,INK)};
 const tetto=(x,y,w,l,sp)=>{for(let j=0;j<l;j++){const e=Math.round(sp*(1-j/l));o.rect(x+e,y+j,w-e*2,1,j%4==3?T:t);o.set(x+e-1,y+j,INK);o.set(x+w-e,y+j,INK)}o.rect(x+sp,y-1,w-sp*2,1,INK);o.rect(x-1,y+l,w+2,1,INK)};
 if(n>4){muro(62,84,22,20);tetto(60,73,27,11,7);o.rect(68,89,9,8,b);o.rect(69,90,7,6,'#6b4224');o.rect(72,90,1,6,b)}
 muro(10,74,50,30);tetto(6,55,58,19,14);
 if(n>5){muro(28,41,14,15);tetto(25,32,20,9,8);o.rect(32,45,6,6,'#fff6e6');o.rect(33,46,4,4,'#8fd3ee');o.rect(35,22,1,10,INK);o.map(['....r..','.y..yy.','yy..yyo','yyyyyy.','.yyyy..','..yy...'],{y:'#ffd23f',r:'#e0392c',o:'#f5a62e'},32,17)}
 if(n>2)for(const x of [10,58])o.rect(x,74,2,30,b);
 o.rect(28,84,14,20,n<2?'#4a3a2c':b);o.rect(29,85,12,19,n<2?'#2a1f18':'#6b4224');if(n>1)for(let j=88;j<104;j+=5)o.rect(29,j,12,1,'#54321a');else{o.rect(29,86,5,18,'#6e5a45');o.rect(33,86,1,18,INK)}
 o.rect(15,82,9,9,b);o.rect(16,83,7,7,n<2?'#2a1f18':'#8fd3ee');if(n>1){o.rect(19,83,1,7,b);o.rect(16,86,7,1,b)}else{for(let k=0;k<9;k++)o.set(15+k,82+k,hh)}
 o.rect(47,82,9,9,b);o.rect(48,83,7,7,n<2?'#2a1f18':'#8fd3ee');if(n>1){o.rect(51,83,1,7,b);o.rect(48,86,7,1,b)}
 if(n<2){for(const [x,y,w,l] of [[22,60,8,5],[40,64,9,6],[52,96,5,6]]){o.rect(x,y,w,l,'#2a1f18');o.rect(x,y,w,1,INK)}o.rect(36,58,14,2,'#b3a48c')}
 if(n>1)for(let j=0;j<6;j++)o.rect(28-j,105+j,14+j*2,1,j%2?'#9a6a38':'#c08a50')} // rampa
const uovoGrande=i=>UOVO(i);
function sfondoPollaio(f,n){const o=new Px(144,ALTO_ST);o.put(sfondo(f,ALTO_ST+14,postoS('pollaio',n)),0,-14);
 const gr=tinta(['#a9a050','#86bd48','#6cc244'][f]),gs=tinta(['#989044','#74aa3d','#59ad39'][f]),gl=tinta(['#b9b161','#9ccd5c','#8ad85a'][f]);
 for(let y=93;y<118;y++)for(let x=0;x<144;x++){const r=rnd(x,y+9);o.set(x,y,r<.04?gs:r>.965?gl:gr)}
 for(let y=104;y<174;y++)for(let x=0;x<144;x++){const v=((x-72)/84)**4+((y-139)/33)**4+Math.sin(x*.3+y*.17)*.05;if(v<1){const r=rnd(x,y+31);o.set(x,y,v>.9?'#b08a4e':r<.05?'#b98f52':r>.96?'#ecd08c':r>.93?'#f2cf5b':'#d6b06a')}} // aia di terra battuta
 if(n>4){o.rect(122,91,18,11,'#e8bf4a');for(let j=93;j<102;j+=3)o.rect(122,j,18,1,'#c99a2e');for(const x of [127,134])o.rect(x,91,1,11,'#a8743f');for(let j=90;j<=102;j++){o.set(121,j,INK);o.set(140,j,INK)}o.rect(122,90,18,1,INK);o.rect(122,102,18,1,INK)}
 if(n>3){const st=(x,y)=>{o.rect(x,y,3,12,'#fffaf0');o.set(x+1,y-1,'#fffaf0');o.rect(x+3,y+1,1,11,'#b9b2a0')};for(let x=n>4?90:66;x<144;x+=7)st(x,93);for(const j of [96,101])o.rect(n>4?88:64,j,144,2,'#e8e0d0');for(let x=n>4?90:66;x<144;x+=7)o.rect(x,93,3,12,'#fffaf0');st(1,93)}
 else for(const x of n<2?[92,128]:[70,84,98,112,126,140])o.rect(x,95,3,10,'#8c5a30').rect(x,95,1,10,'#b98248');
 if(n==2||n==3)for(const j of [97,101])o.rect(68,j,76,2,'#a8743f');
 if(STG=='inverno'){const p=new Px(144,ALTO_ST);pollaio(p,n,f);o.put(innevata(p,5),0,0)}else pollaio(o,n,f);
 return o}

// ---------- mercato: la bacheca e gli abitanti che fanno richieste
// il vaso di fiori: pulsante delle decorazioni
const VASO=new Px(17,16).map(['..rr.......bb..','.rrrr..yy.bbbb.','.ryrr.yyyybbyb.','.rrrr.yoyybbbb.','..rr..yyyy.bb..','..g....yy...g..','..gG...g...Gg..','...gG..g..Gg...','.oooooooooooooo','.OOOOOOOOOOOOOO','..mooooooooooM.','..mmooooooooMM.','...mooooooooM..','...mmoooooMMM..'],{r:'#e8483a',b:'#8f6fe0',y:'#ffd23f',o:'#d9793a',O:'#b4582a',m:'#e8935a',M:'#a34f26',g:'#3f8f3a',G:'#5fae44'},1,1).outline();
// icone delle impostazioni
const IMP=(r,p)=>new Px(16,14).map(r,p,1,1).outline(),NOTA_I=IMP(['....vvvvvvvv','....vvvvvvvv','....v......v','....v......v','....v......v','....v......v','..vvv....vvv','.vVvv...vVvv','.vvvv...vvvv','..vv.....vv.'],{v:'#8f6fe0',V:'#c5b2ff'}),
 VIBRA_I=IMP(['.b..gggg..b.','b..gGGGGg..b','b..gwwwwg..b','b..gwwwwg..b','b..gwwwwg..b','b..gwwwwg..b','b..gwwwwg..b','b..gGGGGg..b','.b..gggg..b.'],{g:'#5a4a86',G:'#8a78c0',w:'#a9def2',b:'#e8892c'}),
 CASSA_I=IMP(['.....g....b..','....gg.....b.','ggggGg..b..b.','gGGGGg...b..b','gGGGGg...b..b','gGGGGg...b..b','gGGGGg...b..b','ggggGg..b..b.','....gg.....b.','.....g....b..'],{g:'#c98a4a',G:'#f0bd78',b:'#3f9ed6'}),
 DISCO_I=IMP(['bbwwwwwwwbb.','bbwwwkkwwbbb','bbwwwkkwwbbb','bbwwwwwwwbbb','bbbbbbbbbbbb','bBBBBBBBBBBb','bBwwwwwwwwBb','bBwkkkkkkwBb','bBwwwwwwwwBb','bBwkkkkwwwBb','bBwwwwwwwwBb'],{b:'#3f8fd0',B:'#2a6ba6',w:'#fff6da',k:'#8a7a62'}),
 LUCCH_I=IMP(['...gggggg...','..gg....gg..','..gg....gg..','..gg....gg..','yyyyyyyyyyyy','yYYYYYYYYYYy','yYYYYkkYYYYy','yYYYYkkYYYYy','yYYYYYkYYYYy','yYYYYYYYYYYy','yyyyyyyyyyyy'],{g:'#8f9aa8',y:'#e0a022',Y:'#ffd23f',k:'#4a3018'}),
 LETTERA_I=IMP(['wwwwwwwwwwww','wrwwwwwwwwrw','wwrwwwwwwrww','wwwrwwwwrwww','wwwwrwwrwwww','wwwwwrrwwwww','wwwwwwwwwwww','wwwwwwwwwwww'],{w:'#fff6da',r:'#d9534a'}),
 MONDO_I=IMP(['....bbbb....','..bbggbbbb..','.bbggggbbgb.','.bgggggbbgb.','bbggggbbbggb','bbbggbbbbggb','bbbbggbbbbgb','bbbbgggbbbbb','.bbbgggbbbb.','.bbbggbbbbb.','..bbbgbbbb..','....bbbb....'],{b:'#3f8fd0',g:'#6fbf4e'}),
 LIBRO_I=IMP(['..rrrrrrrr..','.rrrrrrrrrr.','.rrryyyyrrr.','.rryyrryyrr.','.rrrrrryyrr.','.rrrrryyrrr.','.rrrryyrrrr.','.rrrrrrrrrr.','.rrrryyrrrr.','.rrrrrrrrrr.','..rrrrrrrr..'],{r:'#c9472f',y:'#ffe58a'}),
 BARRE_I=IMP(['.........gg.','.........gg.','.........gg.','.....yy..gg.','.....yy..gg.','.....yy..gg.','.rr..yy..gg.','.rr..yy..gg.','.rr..yy..gg.','.rr..yy..gg.'],{g:'#5fa544',y:'#ffc02e',r:'#e8604a'});
const BACHECA=new Px(17,12).map(['.mmmmmmmmmmmmm.','mMMMMMMMMMMMMMm','mMwwwwwMwwwwwMm','mMwrwwwMwwbwwMm','mMwkkkwMwkkkwMm','mMwwwwwMwwwwwMm','mMwkkwwMwkkwwMm','mMwwwwwMwwwwwMm','mMMMMMMMMMMMMMm','.mmmmmmmmmmmmm.'],{m:'#b98248',M:'#8a5630',D:'#6b4224',w:'#fff6da',k:'#a08a66',r:'#e8392c',b:'#3f8fd0'},1,1).outline();
const VOLTI=[
 {p:{h:'#e4e2ea',H:'#bdb9c9',s:'#f6c9a0',S:'#d99a74',k:'#7a5fb0',e:'#1d1210',q:'#f09a86',m:'#b0483a',c:'#8f6fc4',C:'#6b4d9c'},r:mez(['....hhh','...hhHH','..hhhhh','.hhhhhh','.hhssss','.hsssss','.hsssss','.ssesss','.ssessS','.sqssSS','..ssmmm','...ssss','..ccCss','.cccccC'])},
 {p:{w:'#ffffff',W:'#d5d9e2',h:'#7a4a28',s:'#f2b487',S:'#d08a62',e:'#1d1210',q:'#ea8068',m:'#7a4a28',r:'#e0452f'},r:mez(['..wwwww','.wwwwww','.wwwWww','..wwwWw','..WWWWW','..hssss','.hsssss','.ssesss','.ssessS','.sqssSS','..smmmm','...ssss','..wwwrr','.wwwwww'])},
 {p:{h:'#d9702c',H:'#b0521a',s:'#f8cba6',S:'#dd9c78',e:'#1d1210',q:'#f58f7c',m:'#b0483a',r:'#3fb0a0',c:'#ffd23f',C:'#e0a022'},r:mez(['...hhhh','..hhhHH','.hhhhhh','.hhhhhh','rhhssss','hhsssss','hhsesss','HhsessS','hhqssss','.h.ssmm','...ssss','...cccc','..ccccC','..ccccc'])},
 {p:{h:'#4b3a30',H:'#342720',s:'#d99a68',S:'#b5774a',e:'#1d1210',g:'#4f8a4a',G:'#35652f',m:'#8a3a2a',c:'#c8402f',C:'#9c2c22'},r:mez(['...gggg','..ggggg','.gggggg','GGGGGGG','.hsssss','.hsssss','.ssesss','.ssessS','.hsssSS','.hhhhhh','.hhhhmm','..hhhhh','..chhhh','.ccccCC'])},
 {p:{h:'#2b2233',H:'#4a3c58',s:'#b87a52',S:'#935a38',e:'#1d1210',q:'#d0705a',m:'#a02f3a',c:'#e8628a',C:'#b83e66',y:'#ffd23f'},r:mez(['...hhhh','..hhHHh','.hhHhhh','.hhhhss','.hhssss','hhsssss','hhsesss','hhsessS','hysqsSS','hh.ssmm','.h.ssss','...ssss','..cccss','.cccccC'])}];
const ABITANTI=[{n:"Mamie Pina",d:"Mes petits-enfants viennent déjeuner !"},{n:"Gino le boulanger",d:"J'en ai besoin pour la fournée de demain."},{n:"Bea",d:"Maman m'a donné la liste !"},{n:"Oncle Berto",d:"Ce soir, on cuisine pour tout le monde."},{n:"Rosa de l'auberge",d:"L'auberge est pleine de clients !"}];
const volto=i=>new Px(15,16).map(VOLTI[i].r,VOLTI[i].p,1,1).outline();
const figuraP=(z,c,r=0)=>ZONA_M[z]?figuraP(ZONA_M[z],6+c,r):z=='o'?crop(c,2,r):z=='s'?pesce(c,false,0,r):z=='f'?frutta(c,r):UOVO(c,r),nomeP=(z,c)=>{if(ZONA_M[z]){z=ZONA_M[z];c+=6}const p=prodM(z,c);return z=='f'?p.tante:z=='p'?p.uovo:p.n};

// ---------- obiettivi e album
const STELLA=new Px(13,13).map(['.....y.....','.....y.....','....yYy....','....yYy....','yyyyYYYyyyy','.yyYYYYYoo.','..yyYYyoo..','...yYyyo...','..yyyyyoo..','..yyo.yoo..','.yo.....oo.'],{y:'#ffd23f',Y:'#fff3b8',o:'#e0a022'},1,1).outline();
const BANDIERA=new Px(14,17).map(['yy..........','kkrrr...rrr.','kkrrrrrrrrrr','kkrrrwrrrrr.','kkrwwwwwrr..','kkrrwwwrrr..','kkrrwrwrrrr.','kkRRRrrrrrrr','kkRRR.RRRRR.','kk...........','kk..........','kk..........','kk..........','kk..........','kk..........'],{y:'#ffd23f',k:'#9a6436',r:'#e8453a',R:'#b52f28',w:'#fff3b8'},1,1).outline();
const DIARIO=new Px(15,16).map(['.bbbbbbbbbbb','kbBBBBBBBBBb','.bBffffffBBb','kbBfkkkkfBBb','.bBffffffBBb','kbBBBBBBBBBb','.bBBByBBBBBb','kbBByyyBBBBb','.bBBByBBBBBb','kbBBBBBBBBBb','.bbbbbbbbbbb','.wwwwwwwwwww','.bbbbbbbbbrb','..........r.'],{b:'#3f5f9e',B:'#5f86cc',f:'#fff6da',k:'#c8b48a',y:'#ffd23f',w:'#fff6da',r:'#e8453a'},1,1).outline();
const ALBUM=new Px(15,14).map(['rrrrrr.RRRRRR','rwwwwwrwwwwwR','rwggwwrwbbwwR','rwggwwrwbbwwR','rwwwwwrwwwwwR','rwkkkwrwkkkwR','rwwwwwrwwwwwR','rwoowwrwyywwR','rwoowwrwyywwR','rwwwwwrwwwwwR','rrrrrrrRRRRRR','.....rrR.....'],{r:'#c93a22',R:'#9c2c22',w:'#fff6da',g:'#5fa544',b:'#4a8fe0',k:'#cbb88f',o:'#ff8c2e',y:'#ffd23f'},1,1).outline();

// ---------- premio giornaliero
const DISEGNI_DONO={mucchio:['.....yyyy.....','....yYYyyo....','....yyyyoo....','....oooooo....','.yyyy....yyyy.','yYYyyo..yYYyyo','yyyyoo..yyyyoo','oooooo..oooooo'],sacco:['.....bbbb.....','....bBBBBb....','.....rrrr.....','....rrrrrr....','...bBBBBBBb...','..bBBwBBBBBb..','.bBBwBByyBBBb.','.bBBBByyyyBBb.','.bBBBByyyyBBb.','.bBBBBByyBBBb.','.bbBBBBBBBBbb.','..bbbbbbbbbb..'],scrigno:['..yy.yyyy.yyy...','.yYyyyYYyyyYyyo.','yyyyoyyyyoyyyyoo','mmmmmmmmmmmmmmmm','mMMyMMMMMMMMyMMm','mMMyMMyyyyMMyMMm','mmmymmykkymmymmm','mMMyMMykkyMMyMMm','mMMyMMyyyyMMyMMm','mMMyMMMMMMMMyMMm','mmmmmmmmmmmmmmmm'],tempo:['..mmmmmmmm..','...wwwwww...','...wyyyyw...','...wwyyww...','....wyyw....','.....yw.....','....wyww....','...wwyyww...','...wyyyyw...','...yyyyyy...','..mmmmmmmm..']};
const figuraDono=k=>{const m=DISEGNI_DONO[k];return new Px(m[0].length+2,m.length+2).map(m,{y:'#ffd23f',Y:'#fff3b8',o:'#d99a1f',b:'#a8703a',B:'#d9a05c',w:'#fff6da',r:'#e8453a',R:'#ff8a7a',m:'#6b4224',M:'#a56a38',k:'#2b1c10'},1,1).outline()};
const DONO=new Px(17,15).map(['...rrr...rrr...','..rRRRr.rRRRr..','..rR.RrrrR.Rr..','...rrRrrrRrr...','bbbbbbyyybbbbbb','bBBBBByYyBBBBBb','bBBBBByYyBBBBBb','bbbbbbyyybbbbbb','.bBBBByYyBBBBb.','.bBBBByYyBBBBb.','.bBBBByYyBBBBb.','.bBBBByYyBBBBb.','.bbbbbyyybbbbb.'],{r:'#ffd23f',R:'#d99a1f',y:'#ffd23f',Y:'#fff3b8',b:'#a62d24',B:'#e8453a'},1,1).outline();

// ---------- frutteto: frutta, alberi, arnie, aiutanti e il prato che cresce
const FRUTTAP=[
 {p:{r:'#e2263a',R:'#a31228',w:'#ff9aa6',s:'#6b8a3a',g:'#74c04a',G:'#3f8f3a'},r:['.......gggg','......sggG.','.....ss.G..','....s.s....','...s...s...','.rrr...s...','rwrrr.rrr..','rrrrRrwrrr.','rrrRRrrrrR.','.RRR.rrrRR.','......RRR..'],f:'#ffd3de'},
 {p:{r:'#ffdf3a',R:'#d9a51c',w:'#fffbd0',s:'#6b8a3a',g:'#74c04a',G:'#3f8f3a'},r:['.......ggg.','......sgG..','....rrrr...','..rrwwrrr..','.rrwwrrrrr.','.rwrrrrrrrr','rrrrrrrrrRr','.rrrrrrrRR.','..rrrrRRR..','...RRRR....'],f:'#ffffff'},
 {p:{r:'#8a4fc4',R:'#5a2b8a',w:'#d3aef2',s:'#7a5230',g:'#74c04a',G:'#3f8f3a'},r:['.....s.gg..','.....sggG..','..rrrRrr...','.rwwrRrrr..','rwwrrRrrrr.','rwrrrRrrrR.','rrrrrRrrrR.','rrrrrRrrRR.','.rrrRrrRR..','..RRRRRR...'],f:'#ffffff'},
 {p:{r:'#ff9a26',R:'#d2660f',w:'#ffd996',s:'#6b8a3a',g:'#74c04a',G:'#3f8f3a'},r:['.....sggg..','.....sgG...','...rrrrr...','.rrwwrrrrr.','.rwwrrrRrr.','rrwrrrrrrrR','rrrrrRrrrrR','rrrrrrrrrRR','.rRrrrrRrR.','.rrrrrrRRR.','...RRRRR...'],f:'#fff6da'},
 {p:{r:'#e8382c',R:'#a81f1f',w:'#ffb3a0',s:'#6e4526',g:'#74c04a',G:'#3f8f3a',y:'#f2b04a'},r:['.....s.ggg.','.....sggG..','..rrrsrrr..','.rrrrsrrrr.','rrwwrrrrrrr','rwwrrrrrrrR','rrwrrrrrrRR','rrrrrrrrrRR','rryrrrrrRRR','.ryyrrrRRR.','..rrRrRRR..'],f:'#ffc6da'},
 {p:{r:'#d62a5c',R:'#94143c',w:'#ff9ab8',y:'#ffd23f',Y:'#d99a2b',g:'#74c04a'},r:['...y.y.y...','...yyyyy...','....YYY....','..rrrrrrr..','.rrwwrrrrr.','rrwwrrrrrrR','rrwrrrrrrrR','rrrrrrrrrRR','rrrrrrrrrRR','.rrrrrrRRR.','..rRRRRRR..'],f:'#ff8a5a'}];
const frutta=(i,r=0)=>{const q=FRUTTAP[i],o=new Px(13,13).map(q.r,q.p,1,1);return r?alone(tingi(o,r,1).outline(),r):o.outline()};
// ---------- mutazioni di stagno, pollaio e frutteto: dal posto 6 in poi, come quelle dell'orto
PESCE.push(
 {p:{k:'#ff5a2e',K:'#c9301a',h:'#ff9a5a',l:'#ffd08a',L:'#f0a050',f:'#ff8a4a',F:'#d9431f',w:'#ffffff',e:INK},r:['..........fFf.......','fff.....fFfFfK......','.fFff..KkkkkkkkK....','..fFffKkhkhkhkkkkk..','...fFfkkkhkhkhkwekk.','...fFfkhkhkhkkkkkkk.','..fFffkkhkhkhkkkkL..','.fFff..lkkhkkklll...','fff.....lllllll.....','.........fF.f.......']},
 {p:{k:'#a9b23c',K:'#6f7a26',s:'#3f4a1c',h:'#d6db74',l:'#f7f0c4',L:'#d2c88a',f:'#ef5a3a',F:'#b5361f',g:'#7f8a2c',w:'#ffd23f',e:INK},r:['......s.s.s.s.........','......sKsKsKs.........','ff...KKsKKsKKsKK......','fFf.KkkskkskkskkkKk...','.fFkhkhshkshkshkkgwek.','.fFkkkkskkskkskkkgkkkk','fFf.lllslLsllslllgllk.','ff....lllllllllllll...','........Ff....fF......','........f......f......']},
 {p:{k:'#f6f1ea',K:'#cfc6bc',o:'#ff7a2a',O:'#d2501a',b:'#38333f',l:'#ffffff',L:'#ddd5cc',f:'#ffe3cf',F:'#e0b296',g:'#d8cdc2',P:'#ffb27a',e:INK},r:['..........fF...........','f......KooooOKKK.......','fF...KKkoooookkKoO.....','fFf.kkbbkooookkkoooO...','.fFkkkbbbkookkkkoooeo..','.fFkkkkbkkkkkkkbgkokkP.','fFf.kkoookkkkkbbgkkkk..','fF...LlooolllllllllP...','f......LLLfFLLLfF......','..........F............']},
 {p:{k:'#ff8f7a',K:'#4f7f92',s:'#24444f',h:'#ffc0a8',l:'#ffe9de',L:'#f0bfae',f:'#6f9fb0',F:'#3f6a7a',g:'#d9604e',w:'#ffffff',e:INK},r:['...........fFf............','f.......KKKKFKKKK.........','fF...KKKKsKKsKKsKKKKK.....','fFfKKKsKKKsKKsKKsKKKKKK...','.FFkkkkkkkkkkkkkkkgkwekk..','.FFhkhkhkhkhkhkhkhgkkkkkkk','fFfkkhkkhkkhkkhkkkgkkkk...','fF..lllllllllllllllllkkkk.','f.....LLLfFLLLLfFLLL......','..........F......F........']},
 {p:{k:'#2fb8a6',K:'#157a78',h:'#8af0d8',l:'#d2fbe8',L:'#7fd2be',f:'#1f8f8c',F:'#0f5c5f',w:'#fff27a',e:INK},r:['....................KKKK..','...KKKKK..........KKkkkkK.','..KkkkkkKK......KKkkhkwekk','.Kkhkhkkkk KK..KKkkhkkkkkkk'.replace(' ','K').slice(0,26),'.Kkkl.lkhkkKKKKkhkkll.lll.','KkkL...lkkhkhkhkkkll......','Kkl.....llkkkkkkll........','Kk........lLLLLl..........','.K........................']},
 {p:{k:'#7f93e6',K:'#4a58b0',h:'#b8c6ff',l:'#eef1ff',L:'#c3cbf2',f:'#5f6fcf',F:'#36418c',y:'#ffe88a',w:'#ffffff',e:INK},r:['....F.........','....fF........','....ffF.......','..KKKffKKK....','.KkkkkkkkkKK..','fKkyhkkkkkkkK.','fFkkkkkhkkwekk','fFkhkkkkkkkkkK','fFkkkkyklklkk.','fKlklklklllL..','.LllllllllL...','..LLLffLLL....','....ffF.......','....fF........','....F.........']},
 {p:{k:'#ffdf6a',K:'#dba52a',s:'#2f4f96',l:'#fff8d8',L:'#e8d08a',f:'#5fc0f0',F:'#2f86c4',g:'#e0b84a',w:'#ffffff',e:INK},r:['......fff......','.....fFff......','....fFkk.......','...KkskkkK.....','..KkkskkkskK...','f.kkkskkkskkk..','fFkkkskkksgwek.','fFlkkskkksgekkk','fFkkkskkksgkkk.','f.kkkskkkskkk..','..LllslllslL...','...LlsllL......','....fFll.......','.....fFff......','......fff......']});
PIUME.push({w:'#fffdf6',s:'#c9713a',S:'#8a4522'},{w:'#c9a2f2',s:'#a077d6',S:'#7450ab'},{w:'#ff9a4a',s:'#ff5f6a',S:'#b03a86'},{w:'#34408f',s:'#232c6e',S:'#161c4c'},{w:'#ffc23a',s:'#e08f1a',S:'#3a2414'},{w:'#fffdf6',s:'#e0dacb',S:'#c4bba6'},{w:'#3fcf8e',s:'#1f9f6c',S:'#0f6a48'});
PIUMA_CHIARA.push('#ffffff','#e6d0ff','#ffd06a','#6474cf','#ffe48a','#ffffff','#a4f4cc');
uovoCol.push(['#fff6e6','#e6d2b4','#c0a27c'],['#dcc2fa','#b897e4','#8b69bd'],['#ffc25a','#ff8a5f','#c94f80'],['#4452ac','#2f3a86','#1e265e'],['#ffd45a','#e8a42c','#b07212'],['#ff8f8f','#ffd76a','#7fd08a'],['#7ff0bc','#3fc48c','#1f845c']);
// macchie, stelle, strisce e arcobaleno: x e y contano dal bordo del disegno, il contorno non si tocca
const COPERTE=new Set();const mantello=(o,i,uovo)=>{const W=PIUME[i],U=uovoCol[i],mio=c=>uovo?c&&c!=INK&&c!='#ffffff':[W.w,W.s,W.S,PIUMA_CHIARA[i]].includes(c);
 for(let y=0;y<o.h;y++)for(let x=0;x<o.w;x++){const c=o.get(x,y);if(!mio(c))continue;const scu=uovo?c==U[1]||c==U[2]:c==W.s||c==W.S;
  if(i==6&&(uovo?[[3,2],[2,3],[5,4],[6,4],[6,5],[3,6],[2,6],[5,8]]:[[4,9],[5,9],[5,10],[4,10],[8,13],[9,13],[9,14],[8,14],[13,9],[14,9],[13,10],[16,12],[16,13],[15,13],[14,4],[15,4],[14,5]]).some(q=>q[0]==x&&q[1]==y))o.set(x,y,uovo?'#a5562a':'#a5562a');
  if(i==9&&(uovo?[[3,3],[6,5],[3,7]]:[[4,10],[8,12],[12,10],[10,15],[15,13],[13,4]]).some(q=>q[0]==x&&q[1]==y))o.set(x,y,'#ffe66e');
  if(i==12&&(uovo?[[2,4],[5,3],[4,6]]:[[5,9],[4,11],[9,12],[12,14],[14,10],[14,4]]).some(q=>q[0]==x&&q[1]==y))o.set(x,y,'#effff7');
  if(i==10&&(uovo?y==3||y==6:y>7?(x+(y>12))%4==1&&y<16:y==3&&x>13))o.set(x,y,'#4a2d17');
  if(i==11){const t=uovo?(y-1)/9:(x-1)/21;o.set(x,y,arcobaleno(t*.85,uovo?(c==U[2]?.34:.62):scu?.46:.72))}}
 if(i==8&&!uovo)for(let y=8;y<o.h;y++)for(let x=0;x<o.w;x++)if(o.get(x,y)==W.w&&y>11)o.set(x,y,'#ff7a5a');return o};
FRUTTAP.push(
 {p:{r:'#ffab7a',R:'#e8705a',w:'#ffe2bf',p:'#ff8570',s:'#7a5230',g:'#74c04a',G:'#3f8f3a'},r:['....s.gggg.','....sggGG..','..rrrsrrr..','.rrrrprrpr.','rwwrrprrppr','rwrrrprrppR','rrrrrprrppR','rrrrprrrpRR','rrrrprrppRR','.rrrprrpRR.','..rrrppRR..'],f:'#ffb9cf'},
 {p:{r:'#ffb02e',R:'#d9761a',w:'#ffe6a0',s:'#7a5230',g:'#74c04a',G:'#3f8f3a'},r:['....gg.....','...gGGs....','....G.ss...','..rrr..s...','.rwwrR..s..','rwrrRrrrrr.','rrrrRrwwrRr','rrrRRwrrrRr','.rrRRrrrrRR','..RR.rrrRR.','......RRR..'],f:'#fff0dc'},
 {p:{r:'#ffd05a',R:'#e0962a',w:'#fff6dc',p:'#ff6f7c',P:'#d9455c',s:'#6b8a3a',g:'#74c04a',G:'#3f8f3a'},r:['...rrrrr...','.rrwwwwwrr.','.rwppwppwR.','rwpppwpppwR','rwpPpwpPpwR','rwwwwwwwwwR','rwpPpwpPpwR','rwpppwpppwR','.rwppwppwR.','.rRwwwwwRR.','...RRRRR...'],f:'#fffdf2'},
 {p:{r:'#c8dc4a',R:'#8fa82c',w:'#f2f8b0',p:'#e8b84a',s:'#6e4526',g:'#74c04a',G:'#3f8f3a'},r:['.....s.gg..','.....sgG...','....rrr....','....rrR....','...rwrrR...','...rwrrR...','..rwrrrrR..','.rwrrrrrpR.','.rwrrrrppR.','.rrrrrppRR.','..rrrRRRR..'],f:'#ffffff'},
 {p:{r:'#ffb42a',R:'#d98a1a',w:'#ffe89a',p:'#f0523a',P:'#c93a34',v:'#9ec23c',s:'#6e4526',g:'#74c04a',G:'#3f8f3a'},r:['.......s...','......vvv..','....vvvrrr.','...vvrrrrpp','..vrwwrrppp','.vrwwrrppPP','.rrwrrppPP.','rrrrrrpPPP.','rrrrrpPPP..','.RrrppPP...','..RRPPP....'],f:'#ffe0a0'},
 {p:{r:'#f2358a',R:'#b81a68',w:'#ff9ac8',v:'#8fd14a',V:'#4f9a3a'},r:['..v..V..v..','..vV.vV.vV.','...vvrvvV..','.v.rrrrrRv.','.vVrwwrvRV.','..rrwrrvVR.','v.rvrrrrrRv','vVrvVrrrRvV','..rrrrvrRR.','...rrrvVR..','....RRRR...'],f:'#fff2b0'},
 {p:{r:'#ffe04a',R:'#d9a51c',w:'#fffbc8',y:'#b8860e',s:'#6b8a3a',g:'#74c04a',G:'#3f8f3a'},r:['....sgg....','.....r.....','....rrR....','....rwR....','rrrrrwrrrrR','.rrwwrwwrR.','..rrryrrR..','..rwrrrwR..','.rrwrRrwrR.','.rrrR.RrrR.','.rR.....RR.'],f:'#e3b8ff'});
// l'icona delle mutazioni: un'elica con in cima un germoglio
function elica(o,x0,y0,h,amp,giro,fase,A=['#ff8a2a','#ffc07a'],B=['#2fb59b','#8fe8d2'],orizz=0){const P=(l,t,w,c)=>{for(let j=0;j<w;j++)orizz?o.set(x0+t,y0+l+j,c):o.set(x0+l+j,y0+t,c)};
 for(let t=0;t<h;t++){const a=Math.sin(t/giro*Math.PI*2+fase)*amp;if(((t+Math.round(fase*giro/6.283))%4+4)%4==1&&Math.abs(a)>1.6)for(let v=Math.ceil(-Math.abs(a))+1;v<Math.abs(a);v++)P(v,t,1,v*a<0?'#fff3c0':'#ffffff')}
 for(let t=0;t<h;t++){const q=t/giro*Math.PI*2+fase,a=Math.round(Math.sin(q)*amp),su=Math.cos(q)>0;for(const [v,C] of su?[[-a,B],[a,A]]:[[a,A],[-a,B]]){P(v-1,t,3,C[0]);P(v-1,t,1,C[1])}}return o}
const figI=()=>{const o=new Px(17,24);elica(o,8,6,17,4,17,.55);o.map(['.GG..GG.','GllGGllG','.gGGGGg.','...kk...'],{G:'#74c04a',l:'#b6ec7c',g:'#3f8f3a',k:'#2b6630'},4,2);return o.outline()};
// l'albero: st 0 in fiore, 1 frutti acerbi, 2 maturi; r: rarità dei frutti maturi
const RAMETTI=[[9,13],[19,8],[28,14],[14,20],[24,22],[7,22],[32,21]];
const FOGLIE_F={estate:['#3f8a34','#5fb044','#8ad85a'],primavera:['#559c3e','#7fcf55','#a4e574'],autunno:['#a8762e','#d29a3c','#efc460'],inverno:['#4f8a62','#6ea678','#94c49a']};
function alberoF(c,st,r=0,giov=0){const o=new Px(40,46),L=FOGLIE_F[STG];
 o.rect(17,30,6,14,'#8a5630').rect(17,30,2,14,'#a8743f').rect(22,31,1,13,'#6b4224').rect(15,42,3,2,'#8a5630').rect(22,42,3,2,'#6b4224');
 for(const [x,y,q] of [[11,21,8],[28,21,8],[20,14,10],[20,24,8]])o.disc(x,y,q,L[0]);for(const [x,y,q] of [[11,19,7],[28,19,7],[20,12,9],[20,21,7]])o.disc(x,y,q,L[1]);for(const [x,y,q] of [[9,16,3],[18,8,4],[27,16,3]])o.disc(x,y,q,L[2]);
 for(let y=0;y<34;y++)for(let x=0;x<40;x++)if(o.get(x,y)==L[1]&&rnd(x,y+3)<.09)o.set(x,y,L[rnd(y,x)<.5?0:2]);
 const n=innevata(o,3).outline(),q=FRUTTAP[c],P=q.p;
 RAMETTI.forEach(([x,y],i)=>{
  if(st==0){n.rect(x-1,y-2,3,5,q.f).rect(x-2,y-1,5,3,q.f).rect(x,y-1,1,3,'#ffc02e').rect(x-1,y,3,1,'#ffc02e');for(const [i2,j2] of [[-2,2],[2,2],[2,-2]])if(n.get(x+i2,y+j2)&&n.get(x+i2,y+j2)!=INK)n.set(x+i2,y+j2,L[0])}
  else if(st==1){const z=new Px(6,6);z.rect(1,1,4,4,'#cfe97a').rect(4,2,1,3,'#93b548').rect(2,4,3,1,'#93b548').set(1,1,null);z.set(1,2,'#f0fac0');n.put(z.outline('#33602a'),x-3,y-3)}
  else{const R=r?r==4?[arcobaleno(i/7,.55),arcobaleno(i/7,.2),'#ffffff']:[RAMPE[r][2],RAMPE[r][1],RAMPE[r][4]]:[P.r,P.R,P.w];const z=new Px(7,7);z.rect(2,1,3,5,R[0]).rect(1,2,5,3,R[0]).rect(4,4,1,2,R[1]).rect(5,3,1,2,R[1]).set(2,2,R[2]);if(c==0){z.a.fill(null);z.rect(1,3,2,2,R[0]).rect(4,3,2,2,R[0]).set(1,3,R[2]);z.set(4,3,R[2]);z.set(2,4,R[1]);z.set(5,4,R[1])}if(c==5)z.set(3,0,P.y);n.put(z.outline(r?ALONI[r]:'#4a1a1a'),x-3,y-3)}});
 return n}
// l'albero carico del frutticoltore: k frutti in più, piccoli, sparsi sulla chioma
const RAMI_F=[[7,14],[20,5],[33,14],[13,9],[27,9],[9,25],[31,25],[20,20],[15,28],[25,28],[4,20],[36,20],[20,31],[15,16],[26,17]];
function alberoCarico(c,k=15){const n=alberoF(c,2),P=FRUTTAP[c].p;RAMI_F.slice(0,k).forEach(([x,y])=>{const z=new Px(7,7);z.rect(2,1,3,5,P.r).rect(1,2,5,3,P.r).rect(4,4,1,2,P.R).rect(5,3,1,2,P.R).set(2,2,P.w);n.put(z.outline('#4a1a1a'),x-3,y-3)});return n}
// l'arnia di legno: q da 0 a 1, quanto miele c'è dietro al vetro
function arnia(q=0,col='#f2c14a',scu='#c98f26'){const o=new Px(24,28);o.rect(3,6,18,16,col).rect(18,6,3,16,scu).rect(3,13,18,1,scu).rect(2,3,20,3,'#b86a3a').rect(2,5,20,1,'#8a4a26').rect(4,2,16,1,'#d58a54').rect(5,22,2,4,'#7a4a28').rect(17,22,2,4,'#7a4a28').rect(6,7,11,6,'#5a341c');
 const h=Math.round(q*6);if(h){o.rect(6,13-h,11,h,'#ff9d1e').rect(6,13-h,11,1,'#ffd45a')}o.rect(8,17,7,2,'#3a2214').rect(6,19,11,1,'#8a5630');
 if(q>=1){o.rect(5,13,2,3,'#ffb52e').rect(12,13,2,5,'#ffb52e').set(5,13,'#ffe58a');o.set(12,13,'#ffe58a')}return innevata(o,2).outline()}
const MIELE=new Px(14,15).map(['...rrrrrr...','..rRRRRRRr..','...wwwwww...','..whhhhhhw..','.whyyyyyyhw.','.wyyyyyyyyw.','.wyyccccyyw.','.wyyckkcyyw.','.wyyccccyyw.','.wYyyyyyYYw.','.wYYYYYYYYw.','..wwwwwwww..'],{r:'#e8604a',R:'#b83a2c',w:'#fff6da',h:'#ffe58a',y:'#ffb52e',Y:'#dd8a14',c:'#fff0b8',k:'#c9731a'},1,1).outline();
function ape(ali,sin){const o=new Px(8,7);o.rect(1,3,5,2,'#ffc92e').rect(2,3,1,2,'#3a2214').rect(4,3,1,2,'#3a2214').set(6,3,'#3a2214');if(ali)o.rect(2,1,2,2,'#eaf7ff');else o.rect(2,2,3,1,'#cfe6f2');if(!sin)return o;const m=new Px(8,7);for(let y=0;y<7;y++)for(let x=0;x<8;x++)m.set(7-x,y,o.get(x,y));return m}
PELO.scoia={m:'#c9632c',M:'#9c4519',D:'#7a3312',h:'#e8884a',l:'#fff0d6',L:'#e6cba4',n:'#2a1510',e:'#1d1210',g:'#ffffff',q:'#f2a184',r:'#3fa05a',R:'#2a7440'};
PELO.orso={m:'#9a6236',M:'#74451f',D:'#5a3416',h:'#b97f4c',l:'#e6bf8c',L:'#c99a62',n:'#2a1510',e:'#1d1210',g:'#ffffff',q:'#e8946a',r:'#e8604a',R:'#b83a2c',y:'#ffb52e',Y:'#dd8a14',w:'#fff6da'};
const ANIMALI_FR={
 scoia:{fermo:['..hhh.........','.hmmmm..D...D.','hmmMmm..mD.Dm.','hmMmmm..mhhhm.','hmM.mm.mhmmmhm','hmm..m.mgemgem','.mmm...qeelee.','.mmmm..mllnllm','..mmmm..mlllm.','...mmmmrrrRr..','....mmmmlllm..','...Mmmmmlllmm.','...MmmmlllLm..','....DD.DDDD...'],
  a:['.hhh..........','hmmmm.......D.','hmMmmm.....mmD','hmMMmm....mhmg','.mmMmm....mmmn','..mmm.hhhmmrl.','...mmmmmmmmr..','....mmmmmlll..','...mM.mM.mM...','..DD..D...DD..'],
  b:['..hhh.........','.hmmmm......D.','hmMmmm.....mmD','hmMMmm....mhmg','.mmMmm....mmmn','..mmm.hhhmmrl.','...mmmmmmmmr..','....mmmmmlll..','....mMm.mMm...','.....DD..DD...'],
  lavoro:['..hhh.........','.hmmmm..D...D.','hmmMmm..mD.Dm.','hmMmmm..mhhhm.','hmM.mm.mhmmmhm','hmm..m.mgemgem','.mmm...qeelee.','.mmmm..mlnnnlm','m.mmmm..mlllmm','mm.mmmmrrrRrm.','.mmmmmmmlllm..','...Mmmmmlllm..','...MmmmlllLm..','....DD.DDDD...']},
 orso:{fermo:mez(['.MM....','MhhMmmm','MhmmhhM','.mmmmmm'.replace('hhM','hhh'),'.mgemmm','.meelll','.qmllnn','..mllln','..rrrRr','.mmmlll','mmmllll','mMmllll','.mmmlll','.DDD...'].map(r=>r.replace('hhM','hhh'))),
  a:['...........MM.MM','...hhhhhhhmhmmhm','.hhmmmmmmmmmmmm.','.mmmmmmmmmmmgemm','mmmmmmmmmmmmeell','mmmmmmmmmmrmmlln','.mmmmmmmmmrrmll.','.mMmmmmmmmMr....','.mMm.....mMm....','.DDD.....DDD....'],
  b:['...........MM.MM','...hhhhhhhmhmmhm','.hhmmmmmmmmmmmm.','.mmmmmmmmmmmgemm','mmmmmmmmmmmmeell','mmmmmmmmmmrmmlln','.mmmmmmmmmrrmll.','.mMmmmmmmmMr....','...mMm.mMm......','...DDD.DDD......'],
  lavoro:mez(['.MM....','MhhMmmm','Mhmmhhh','.mmmmmm','.mgemmm','.meelll','.qmllnn','..mlnnn','..wwwww','mmwyyyy','mmwyyyy','.mwYyyy','.mmwwww','.DDD...'])}};
// il terzo aiutante di ogni zona: talpa col casco, papera col fiocco, pecorella e procione
Object.assign(PELO,{talpa:{m:'#6f6488',M:'#544a6c',D:'#3a3250',h:'#8f84a8',l:'#b4a9c8',n:'#ff9aa6',e:'#1d1210',g:'#ffffff',q:'#ffb0b8',y:'#ffd23f',Y:'#d9962a',w:'#ffffff'},
 papera:{m:'#fffdf4',M:'#dcd6c6',D:'#a39c8c',o:'#ffb02e',O:'#d9801a',e:'#1d1210',g:'#8fd0f0',r:'#e8453a',R:'#a92a2a'},
 pecora:{m:'#f0cfae',M:'#d3a880',D:'#a9805a',w:'#ffffff',W:'#d6dbe8',n:'#c9706a',e:'#1d1210',g:'#ffffff',q:'#ffa99a',y:'#ffd23f',Y:'#d99a2b'},
 procione:{m:'#98a0ab',M:'#6f7783',D:'#3b3f4a',h:'#c6ccd4',l:'#f2f4f6',n:'#1d1210',e:'#1d1210',g:'#ffffff',r:'#4a8fe0',R:'#2c62ad'}});
Object.assign(ANIMALI,{talpa:{fermo:mez(['....yyy','...yyww','..yyyyy','..YYYYY','.mhmmmm','.mgemmm','.meemll','.mmllnn','..mllln','.qmmlll','.qqmlll','.mmmlll','..mmlll','..qq...']),
  a:['.........yyy..','........ywyyy.','..hhhhhhYYYYY.','.hmmmmmmmmgem.','mmmmmmmmmmeemn','mmmmmmmmmmmlln','MmmmmmmmmmmlL.'.replace('L','l'),'.MMmmmmmmll...','..qq.....qq...'],
  b:['.........yyy..','........ywyyy.','..hhhhhhYYYYY.','.hmmmmmmmmgem.','mmmmmmmmmmeemn','mmmmmmmmmmmlln','Mmmmmmmmmmmll.','.MMmmmmmmll...','....qq.qq.....'],
  lavoro:mez(['q...yyy','qq.yyww','.myyyyy','.mYYYYY','.mhmmmm','.mgemmm','.meemll','.mmllnn','..mlnnn','..mmlll','..mmlll','..mmlll','..mmlll','..qq...'])}});
Object.assign(ANIMALI_ST,{papera:{fermo:mez(['..mmmmm','.mmmmmm','.mgemmm','.meemmm','.mmmooo','.mmmoOO','..mmmmm','..rrrrr','.mmmmmm','mMmmmmm','mMMmmmm','.mMmmmm','..mmmmm']),
  a:['.........mmm...','........mmmgem.','........mmmeeoo','........mmmmoO.','M........rrr...','mM..mmmmmmmmm..','mmmmmMMMMmmmm..','.mmmmmMMMmmmm..','..mmmmmmmmmm...'],
  b:['.........mmm...','........mmmgem.','........mmmeeoo','........mmmmoO.','.M.......rrr...','mm..MMMmmmmmm..','mmmmmMMMMmmmm..','.mmmmmmmmmmmm..','..mmmmmmmmmm...'],
  lavoro:mez(['..mmmmm','.mmmmmm','.mgemmm','.meemmm','.mmmooo','.mmmOOO','M.mmmmm','mMrrrrr','mmMmmmm','.mMmmmm','..mmmmm','..mmmmm','..mmmmm'])}});
Object.assign(ANIMALI_PO,{pecora:{fermo:mez(['...wwww','..wwwww','.wwwwWw','DDmmmmm','.Dgemmm','..eemmm','..mmmnn','..qmmmn','.wwyyyy','wwwwwwy','wWwwwwW','wwwWwww','.wwwwww','..DD...']),
  a:['..........www...','...wwwwwwwwwww..','..wwwWwwwwDmmmm.','.wwwwwwwWwDmgem.','.wWwwwwwwwwmeemn','.wwwwWwwwwwmmmm.','.wwwwwwwWwwwy...','..wwWwwwwwww....','...DD....DD.....'],
  b:['..........www...','...wwwwwwwwwww..','..wwwWwwwwDmmmm.','.wwwwwwwWwDmgem.','.wWwwwwwwwwmeemn','.wwwwWwwwwwmmmm.','.wwwwwwwWwwwy...','..wwWwwwwwww....','.....DD.DD......'],
  lavoro:mez(['...wwww','..wwwww','.wwwwWw','DDmmmmm','.Dgemmm','..eemmm','..mmmnn','D.qmmnn','DDwyyyy','.wwwwwy','wWwwwwW','wwwWwww','.wwwwww','..DD...'])}});
Object.assign(ANIMALI_FR,{procione:{fermo:mez(['.DD....','DmmDmmm','Dmmmmmm','.mmmmhh','.DDDDml','DDgeDDl','.DeeDll','..lllnn','...llln','..rrrrr','.mmmlll','.mMmlll','..mmlll','..DDD..']),
  a:['............D.D.','............mmmm','MM.........hmmmm','DDhh.hhhhhhDDgeD','.MMmmmmmmmmDDeel','..DDmmmmmmmrllln','....mmmmmmmmrr..','....mMmmmmMm....','....DD....DD....'],
  b:['............D.D.','............mmmm','MM.........hmmmm','DDhh.hhhhhhDDgeD','.MMmmmmmmmmDDeel','..DDmmmmmmmrllln','....mmmmmmmmrr..','....mmMmmMmm....','.....DD..DD.....'],
  lavoro:mez(['.DD....','DmmDmmm','Dmmmmmm','.mmmmhh','.DDDDml','DDgeDDl','.DeeDll','D.lllnn','Dm.lnnn','mmrrrrr','.mmmlll','..mmlll','..mmlll','..DDD..'])}});
const animaleFr=(k,posa)=>bestia(k,ANIMALI_FR[k],posa);
const ALBERI=[[24,168],[72,168],[120,168],[24,114],[72,114],[120,114]],ARNIA=[108,190+PRATO];
function sfondoFrutteto(f,n){const o=new Px(144,ALTO_ST);o.put(sfondo(f,ALTO_ST+14,postoS('frutteto',n)),0,-14);
 const gr=tinta(['#a9a050','#86bd48','#6cc244'][f]),gs=tinta(['#989044','#74aa3d','#59ad39'][f]),gl=tinta(['#b9b161','#9ccd5c','#8ad85a'][f]),fiori=n>3&&STG!='inverno',W=n>5;
 for(let y=93;y<118;y++)for(let x=0;x<144;x++){const r=rnd(x,y+9);o.set(x,y,r<.04?gs:r>.965?gl:gr)}
 // pergolato in fondo: due pali storti, poi il glicine
 {const p=new Px(60,46);if(W){for(const x of [5,28,51])p.rect(x,14,3,30,'#b98248').rect(x+2,14,1,30,'#8a5630');p.rect(1,11,57,3,'#c98f52').rect(1,13,57,1,'#8a5630');for(let x=3;x<57;x+=6)p.rect(x,8,2,4,'#b98248');for(let x=2;x<58;x++){const h=3+rnd(x>>1,5)*4|0;p.rect(x,8-(h>>1),1,h,rnd(x,8)<.5?'#5fa544':'#7ccc58')}
   if(STG!='inverno')for(let x=4;x<56;x+=5){const h=7+rnd(x,3)*8|0;for(let j=0;j<h;j++){const w=j<h*.6?2:1;p.rect(x-(w>1),12+j,w+1,1,(j+x)%3?'#a67be0':'#d3b4f7')}}
   p.rect(18,34,20,2,'#a8743f').rect(18,30,20,1,'#a8743f').rect(20,36,2,7,'#7a4a28').rect(34,36,2,7,'#7a4a28')}
  else{for(const [x,i] of [[8,0],[46,n<2?5:1]])for(let j=0;j<28;j++)p.rect(x+j*i/28|0,16+j,3,1,j%7==3?'#7a5a3a':'#9a7348');if(n>1)p.rect(6,18,44,3,'#a8743f').rect(6,20,44,1,'#7a4a28');else p.rect(12,41,26,3,'#8a6a42')}
  p.outline();o.put(STG=='inverno'?innevata(p,4):p,4,54)}
 if(n>2)for(let y=92;y<102;y++)for(let x=0;x<144;x++){const r=y-92>>2,c=(x+r*5)%11;o.set(x,y,y==92||y==101?'#6f7a80':!c||(y-92)%4==3?'#8a959b':rnd((x+r*5)/11|0,r)<.4?'#b6c0c4':'#a4afb4')}
 else for(const x of n<2?[70,106,134]:[66,82,98,114,130]){o.rect(x,94,3,10,'#8c5a30').rect(x,94,1,10,'#b98248');if(n>1)o.rect(x,97,16,2,'#a8743f')}
 // terra smossa attorno agli alberi
 const terra=(x,y,q)=>{for(let j=-5;j<=5;j++)for(let i=-17;i<=17;i++){const v=i*i/289+j*j/25;if(v<=1)o.set(x+i,y+j,v>.8?'#8f6a3c':rnd(x+i,y+j)<.1?'#c49a5e':'#a87c48')}};
 ALBERI.forEach(([x,y],i)=>{if(i<n)terra(x,y-1);else if(n<2||i%2){o.rect(x-4,y-5,8,6,'#8a6a42').rect(x-4,y-6,8,2,'#c9a56c').rect(x-1,y-5,2,1,'#8a6a42')}});
 const ciuffo=(x,y,c)=>{o.rect(x,y-4,1,5,c).rect(x+2,y-7,1,8,c).rect(x+4,y-5,1,6,c).rect(x+6,y-3,1,4,c)};
 if(n<2){for(const [x,y] of [[52,122],[92,116],[136,150],[60,150],[96,150],[4,146],[42,184],[132,184],[110,110]])ciuffo(x,y,tinta(rnd(x,y)<.5?'#6d7a35':'#7f8f3f'));for(const [x,y] of [[56,138],[104,138],[134,122]]){for(let i=0;i<34;i++){const a=i*.7,q=2+i*.2;o.set(x+Math.cos(a)*q*1.3,y+Math.sin(a)*q*.6,i%5?tinta('#5a6b2f'):'#8a3a5a')}}}
 else for(const [x,y] of [[50,192],[4,150],[137,204]])ciuffo(x,y,gs);
 if(fiori)for(let i=0;i<64;i++){const x=3+rnd(i,21)*138|0,y=106+rnd(i,22)*(80+PRATO)|0;if(ALBERI.some(([a,b])=>((x-a)/20)**2+((y-b)/8)**2<1)||x>92&&x<124&&y>166+PRATO)continue;const p=['#ffffff','#ffd84a','#ff9fb8','#a67be0','#ff7a4a'][i%5];o.rect(x,y,1,3,'#3f8f3a').rect(x-1,y-1,3,1,p);o.set(x,y-2,p);o.set(x,y,p);o.set(x,y-1,'#ffc02e')}
 if(n>4){o.put(arnia(.5,'#7cb8e8','#4f8cc0'),37,81);o.put(arnia(.5,'#f29ab0','#c9687f'),85,81)}
 for(let j=-4;j<=2;j++)for(let i=-15;i<=15;i++)if(i*i/225+j*j/16<=1)o.set(ARNIA[0]+i,ARNIA[1]+j-1,gs);
 return o}

// ---------- guida iniziale: la freccia che indica dove toccare
const FRECCIA=new Px(15,17).map(['....yyyyo....','....yYyyo....','....yYyyo....','....yYyyo....','....yYyyo....','....yYyyo....','yyyyyYyyoyyyo','.yYyyyyyyyyo.','..yYyyyyyyo..','...yYyyyyo...','....yYyyo....','.....yyo.....','......o......'],{y:'#ffd23f',Y:'#fff3b8',o:'#e0922a'},1,1).outline();
// la mano che mostra di toccare
const MANINA=new Px(15,18).map(['...ww........','..wwww.......','..wwws.......','..wwws.......','..wwws.......','..wwwswws....','..wwwswwswws.','w.wwwswwswwss','wwwwwwwwwwwws','wwwwwwwwwwwws','.wwwwwwwwwwws','.wwwwwwwwwwss','..wwwwwwwwws.','...wwwwwwsss.','...rrrrrrrr..','...rrrrrrRR..'],{w:'#ffd9b0',s:'#dc9c70',r:'#e8392c',R:'#a82c22'},1,1).outline();
// ---------- animali speciali: uno per zona, si sbloccano con i diamanti
Object.assign(PELO,{
 riccio:{b:'#b39a86',B:'#7b6354',h:'#e2d0bd',f:'#f4dcb4',F:'#dcbb8c',n:'#2a1510',e:'#1d1210',g:'#ffffff',q:'#ee9f82',v:'#5a8fd0',V:'#3a66a0',w:'#a9dcf2'},
 tarta:{c:'#4f9a5a',C:'#2f6e42',h:'#8acb7a',y:'#e8d08a',Y:'#c4a75c',g:'#b6d56a',G:'#86a844',e:'#1d1210',w:'#ffffff',q:'#f0a088',o:'#fff6ff',O:'#cfc4e8'},
 gatto:{m:'#f0a24a',M:'#cf7a2a',h:'#ffc278',l:'#fff3dc',L:'#ecd2ac',n:'#e8788a',e:'#1d1210',g:'#c8f08a',q:'#ffb0a0',r:'#4a8fe0',R:'#2c62ad'},
 regina:{m:'#ffc92e',M:'#e09a1c',d:'#3a2214',w:'#eaf7ff',W:'#b9dcee',f:'#ffe2a8',e:'#1d1210',g:'#ffffff',q:'#ff9a8a',y:'#ffd23f',Y:'#d98414',r:'#e8392c'}});
const ANIMALI_G={
 riccio:{fermo:['....B..B..B....','..B.bBbbBbb.B..','.BbbhbbhbbhbbB.','..bbbbbbbbbbb..','BbhbfffffffbhbB','.bbfffffffffbb.','Bbbfgefffgefbbb','.bbfeefffeefbb.','BbhqffnnnffqhbB','.bbffffnffffbb.','..bbfffffffbb..','...bfFFFFFfb...','....ff...ff....'],
  a:['...B..B..B......','.B.bBbbBbbB.....','.BbhbbhbbhbbB...','BbbbbbbbbbbbfB..','.bhbbhbbhbbffff.','Bbbbbbbbbbffgeff','.bbhbbhbbffffeffn','..bbbbbbFfffqff.','...FFFFFFFFff...','...ff.....ff....'],
  b:['...B..B..B......','.B.bBbbBbbB.....','.BbhbbhbbhbbB...','BbbbbbbbbbbbfB..','.bhbbhbbhbbffff.','Bbbbbbbbbbffgeff','.bbhbbhbbffffeffn','..bbbbbbFfffqff.','...FFFFFFFFff...','.....ff.ff......'],
  lavoro:['...B..B..B............','.B.bBbbBbbB...........','.BbhbbhbbhbbB.........','BbbbbbbbbbbbfB...vv...','.bhbbhbbhbbffff.v..v.w','Bbbbbbbbbbffgeffvvvvvw','.bbhbbhbbffffeffnvvV..','..bbbbbbFfffqffffvvV..','...FFFFFFFFff...VVV...','...ff.....ff..........']},
 tarta:{fermo:['.....cccccc.......','...cchhcchhcc.....','..chccChhCcchc.ggg','.cchcChccCccccgwegg','.ccCCccccCCcccggegg','CcccccCCccccccgggqg','.yyyyyyyyyyyyyGgg..','..YgGYYYYYgGYYGG...','...gg.....gg......'],
  b:['.....cccccc.......','...cchhcchhcc.....','..chccChhCcchc.ggg','.cchcChccCccccgwegg','.ccCCccccCCcccggegg','CcccccCCccccccgggqg','.yyyyyyyyyyyyyGgg..','..YYgGYYYgGYYYGG...','..gg.......gg.....'],
  lavoro:['................oo.','...............owoO','.....cccccc....oooO','...cchhcchhcc...OO.','..chccChhCcchc.ggg.','.cchcChccCccccgwegg','.ccCCccccCCcccggegg','CcccccCCccccccgggqg','.yyyyyyyyyyyyyGgg..','..YgGYYYYYgGYYGG...','...gg.....gg.......']},
 gatto:{fermo:mez(['M.....','mM....','mqm...','mmmmMm','mhmmmM','.mgemm','.meemm','.qlllL','..mlln','..rrRr','..mlll','.mmlll','.mMlll','.mmlLl','.DD.D.'.replace(/D/g,'l')]),
  a:['..........M..M.','M.........mm.mM','mM........mmmmm','.m........mgemg','.mm......Mmeeme','..mhhMhhMhmlnl.','..mmmMmmMmrrr..','..mmmmmmmmll...','..mM.mM..mM.mM.','..l..l...l..l..'],
  b:['..........M..M.','.M........mm.mM','.mM.......mmmmm','..m.......mgemg','..mm.....Mmeeme','..mhhMhhMhmlnl.','..mmmMmmMmrrr..','..mmmmmmmmll...','...mMmM.mMmM...','....ll...ll....'],
  lavoro:mez(['M.....','mM....','mqm...','mmmmMm','mhmmmM','.mmmmm','.meemm','.qlllL','l.mlln','ml.rRr','mmmlll','.mmlll','.mMlll','.mmlLl','.ll.l.'])}};
{const testa=['...........y.y.y.','...........yyryy.'],c=['....dmdmdmffffff.','..mmdmdmdmfgeffge','.dmmdmdmdmfeeffee','..mmdmdmdmqfffffq','...mdMdMdM.ffff..','.....d..d........'];
 const su=['...wWw...........','..wwwWw..........','..wwwwWw.........'],giu=['.................','.................','..wwwwwww........'];ANIMALI_G.regina={fermo:[...[0,1].map(i=>testa[i].split('').map((x,j)=>x=='.'?su[i][j]:x).join('')),su[2].slice(0,10)+'.ffff..',...c],b:[...testa,giu[2].slice(0,10)+'.ffff..',...c]};ANIMALI_G.regina.a=ANIMALI_G.regina.lavoro=ANIMALI_G.regina.fermo}
ANIMALI_G.tarta.a=ANIMALI_G.tarta.fermo;
function animaleG(k,posa){const ch=posa=='chiude',P=PELO[k],r=ANIMALI_G[k][ch?'fermo':posa],pelle={riccio:['f','F'],tarta:['g','G'],gatto:['m','M'],regina:['f','q']}[k],o=new Px(Math.max(...r.map(x=>x.length))+2,r.length+2);
 o.map(ch?r.map(x=>(k=='gatto'?x.replace(/g/g,'m'):x.replace(/[gw](?=e)/g,pelle[0])).replace(/e/g,pelle[1])):r,P,1,1);return o.outline('#2b1c14')}
// ========== STAGIONI E METEO: la stagione cambia i colori di alberi, prato e colline; l'estate è la fattoria con i colori di sempre
let STG='estate';
const TINTE=(()=>{const f=(p,s,l,h1,h2,p1,s1,l1,h3,h4)=>({'#6cc244':p,'#59ad39':s,'#8ad85a':l,'#79cf8a':h1,'#4fa83c':h2,'#86bd48':p1||p,'#74aa3d':s1||s,'#9ccd5c':l1||l,'#8cc98c':h3||h1,'#63a443':h4||h2});return{estate:{},
 primavera:{...f('#7fcf55','#66b944','#a4e574','#9bdc9a','#66bb4e','#8fcb54','#7ab845','#aedb70','#9bd29a','#74b352')},
 autunno:{...f('#c9b050','#b0943e','#e2cc70','#d8bc78','#c08a3c'),'#a9a050':'#b59a52','#989044':'#a08544','#b9b161':'#c8ae66','#8fa08a':'#a89a80','#7f8a4c':'#927a44','#5f7a2a':'#8a6a2a','#6d7a35':'#8a6a2a','#7f8f3f':'#a07c34','#5a6b2f':'#7a5426'},
 inverno:{...f('#eaf2fa','#cfdfee','#ffffff','#c6d8ea','#dce8f4'),'#a9a050':'#dfe6ec','#989044':'#c8d4df','#b9b161':'#f4f8fb','#8fa08a':'#b8c4d0','#7f8a4c':'#ccd8e2','#5f7a2a':'#a0b4c6','#6d7a35':'#a0b4c6','#7f8f3f':'#b4c5d5','#5a6b2f':'#7d8ea0','#ecd08c':'#d9d3c8','#d2b16a':'#bfb8ae','#d8b775':'#d3cbbd','#bd9a5a':'#b9afa0','#b99b62':'#c3b8a6','#a08350':'#a89c88','#6b5a30':'#9aa4b0','#8a6d3c':'#a9b2bc','#4aa3d2':'#86c4e2','#3f95c6':'#74b4d6','#7cc6e6':'#d8f0fa','#2f78a8':'#4f94bc','#e2cb8c':'#eef4fa','#c4a564':'#c4d6e6'}}})();
const CHIOMA={primavera:{'#5fb044':'#8fd460','#3f8f3a':'#5cae48','#92d65c':'#c8f08a','#e8392c':'#ff9fc4','#ff9a80':'#ffe0ec'},estate:{},autunno:{'#3f8f3a':'#c4581e','#5fb044':'#ee8a2a','#92d65c':'#ffc44a','#e8392c':'#a82c1c','#ff9a80':'#d8502c'},inverno:{'#3f8f3a':'#bcd1e2','#5fb044':'#e2edf7','#92d65c':'#ffffff','#e8392c':'#d4e4f2','#ff9a80':'#ffffff'}};
const tinta=c=>TINTE[STG][c]||c,ricolora=(o,m)=>{for(let i=0;i<o.a.length;i++){const v=m[o.a[i]];if(v)o.a[i]=v}return o};
// un velo di neve sul bordo più alto di ogni colonna
const innevata=(o,n)=>{if(STG!='inverno')return o;for(let x=0;x<o.w;x++)for(let y=0;y<o.h-14;y++)if(o.get(x,y)){const k=n-(rnd(x>>1,3)>.5?1:0);for(let j=0;j<k;j++)if(o.get(x,y+j))o.set(x,y+j,j==n-1?'#d3e2f0':'#ffffff');break}return o};
const PUPAZZO=()=>{const o=new Px(20,27);o.disc(10,19,6,'#f4f9ff');o.disc(10,10,4,'#ffffff');o.rect(6,13,9,2,'#e0452f').rect(13,15,2,4,'#e0452f').rect(6,5,9,1,'#3a2a3a').rect(7,1,7,4,'#3a2a3a').rect(7,4,7,1,'#e0452f').set(8,9,'#1d1210');o.set(12,9,'#1d1210');o.rect(10,10,4,1,'#ff8c2e');o.set(10,18,'#1d1210');o.set(10,21,'#1d1210');o.rect(1,14,4,1,'#7a4a28').rect(16,13,3,1,'#7a4a28');return o.outline('#5a6a80')};
const GHIACCI=[[40,118,14],[84,128,18],[30,146,16],[104,150,13],[70,160,12]];
function terraS(o,H,largo){ // fiori, foglie, zucche o pupazzo, secondo la stagione. largo: dove metterli [x, y in più], o false se il posto è occupato
 if(STG=='primavera'||STG=='autunno')for(let i=0;i<46;i++){const x=2+rnd(i,41)*138|0,y=98+rnd(i,42)*(H-102)|0;if(y>106&&y<120)continue;if(STG=='primavera'){const c=['#ffffff','#ff9fc4','#ffd84a','#c9a0ff'][i%4];o.rect(x-1,y,3,1,c);o.rect(x,y-1,1,3,c);o.set(x,y,'#ffb02e')}else{o.rect(x,y,2,1,['#d8602a','#a8401c','#f0a030'][i%3]);o.set(x+1,y-1,'#c4581e')}}
 if(!largo||FST>=0)return o;const [a,b,uno]=largo;if(STG=='inverno')o.put(PUPAZZO(),a,86+b);if(STG=='autunno'){const z=crop(5,2);o.put(z,a+(uno?2:4),112+b-z.h);if(!uno)o.put(z,a+17,115+b-z.h)}return o}
let FST=-1; // festa in corso: i suoi oggetti prendono il posto di pupazzo e zucche
const COPERTO={pioggia:[.85,['#6f8aa2','#8aa2b4','#a9bcc6']],temporale:[1,['#3e4a66','#566480','#76849a']],neve:[.85,['#a4b8ce','#bccbdc','#d6e0ea']],nebbia:[.9,['#b4c2c8','#c6d1d4','#d8dfdf']]};
const CIELO_S={primavera:['#6cc6f4','#9adcf8','#d4f2f6'],autunno:['#6fb4dc','#a2cfe0','#f2dcb4'],inverno:['#7fbce6','#a8d4f0','#dceefa']};
const IC=(()=>{const nuv=(c,d)=>{const o=new Px(15,9);o.rect(1,5,13,3,c);o.disc(5,4,2,c);o.disc(9,3,3,c);o.rect(2,7,11,1,d);return o},N=(c,d)=>{const o=new Px(17,15);o.put(nuv(c,d),1,1);return o},O={};
 {const o=new Px(17,15);o.disc(8,7,3,'#ffd23f');o.disc(7,6,2,'#fff3b8');for(const [x,y] of [[8,1],[8,13],[2,7],[14,7],[4,3],[12,3],[4,11],[12,11]])o.set(x,y,'#ffb02e');O.sole=O.estate=o.outline()}
 {const o=N('#dce8f0','#a9bccb').outline();for(const x of[4,8,12])o.rect(x,11,1,3,'#4aa3f0');O.pioggia=o}
 {const o=N('#8a94ac','#5c667e').outline();o.rect(8,9,2,2,'#ffd23f').rect(7,11,3,1,'#ffd23f').rect(7,12,1,2,'#ffd23f');O.temporale=o}
 {const o=N('#ffffff','#c8d8e8').outline();for(const [x,y] of[[4,11],[8,13],[12,11]])o.rect(x,y,2,2,'#8cc8ff');O.neve=o}
 {const o=new Px(17,15);for(const [x,y,w] of[[2,3,11],[4,6,11],[1,9,12],[5,12,9]])o.rect(x,y,w,1,'#e4ecee');O.nebbia=o.outline('#7f8f9a')}
 {const o=new Px(17,15);for(const [x,y,w,z] of[[1,4,10,1],[11,2,2,1],[12,3,1,1],[2,7,12,1],[14,5,1,2],[4,10,8,1],[12,11,1,1]])o.rect(x,y,w,z,'#bfe3f2');O.vento=o.outline('#4a7a96')}
 {const o=new Px(17,15);['#f0504a','#ffb02e','#62c95a','#4a9cf0'].forEach((c,i)=>{for(let a=0;a<=60;a++){const t=Math.PI*a/60;o.set(8.5-Math.cos(t)*(7-i),11-Math.sin(t)*(8-i),c)}});O.arcobaleno=o.outline()}
 {const o=new Px(17,15);for(const [x,y] of[[8,4],[5,6],[11,6],[6,10],[10,10]])o.disc(x,y,2,'#ff9fc4');o.disc(8,7,1,'#ffd23f');O.primavera=o.outline()}
 {const o=new Px(17,15);o.map(['.....r.....','..r.rRr.r..','..rrrRrrr..','rrrRrRrRrrr','.rrrRRRrrr.','..rrrRrrr..','...rrRrr...','.....R.....','.....R.....'],{r:'#ee7a2a',R:'#b0481c'},3,3);O.autunno=o.outline()}
 {const o=new Px(17,15);for(let i=-5;i<6;i++){o.set(8,7+i,'#cfeaff');o.set(8+i,7,'#cfeaff');if(Math.abs(i)<4){o.set(8+i,7+i,'#8cc8ff');o.set(8+i,7-i,'#8cc8ff')}}O.inverno=o.outline('#3f6fa8')}return O})();

// ========== DECORAZIONI ==========
const DEC={
 // la gallina d'oro sul suo piedistallo, premio del quindicesimo prestigio
 statua(){const o=new Px(26,36),q=gallina(5);for(let y=0;y<q.h;y++)for(let x=0;x<q.w;x++){const c=q.get(x,y);if(!c||c==INK)continue;const v=rgb(c.length<5?'#ffffff':c),l=(v[0]*2+v[1]*3+v[2])/6;q.set(x,y,l>205?'#fff6b8':l>150?'#ffd23f':l>95?'#e8a82c':'#a86c12')}
  o.put(q,2,1);o.rect(5,20,16,2,'#e6ecef').rect(7,22,12,9,'#b9c4ca').rect(7,22,2,9,'#e6ecef').rect(17,22,2,9,'#8b979e').rect(4,31,18,3,'#b9c4ca').rect(4,31,18,1,'#e6ecef').rect(10,24,6,4,'#ffd23f').rect(10,27,6,1,'#c98a18');o.set(22,2,'#ffffff');return o.outline()},
 // premi delle sfide che cambiano le regole: la carriola d'oro, la zucca gigante e il pupazzo che non si scioglie
 carriola(){const o=new Px(30,22);o.rect(4,8,19,8,'#ffd23f').rect(4,8,19,1,'#fff6b8').rect(6,16,14,2,'#d9961e').rect(4,14,19,2,'#e8a82c').rect(20,10,9,1,'#e8a82c').rect(26,9,3,2,'#a86c12').rect(19,17,2,4,'#a86c12');o.disc(7,17,3,'#a86c12');o.disc(7,17,1,'#fff6b8');for(const [x,c] of [[8,'#e8463a'],[13,'#ff8c2e'],[18,'#8a56c8']]){o.disc(x,6,2,c);o.set(x-1,5,'#ffffff')}o.rect(4,8,19,2,'#fff0a0');return o.outline()},
 zuccona(){const o=new Px(30,25);for(const [x,r,c] of [[7,6,'#e0761e'],[22,6,'#d06616'],[11,8,'#f08a2c'],[19,8,'#e0761e'],[15,9,'#ff9f45']])for(let y=-r;y<=r;y++)for(let a=-r;a<=r;a++)if(a*a*1.5+y*y<=r*r+1)o.set(x+a,15+y,c);for(const x of [9,15,20])o.rect(x,9,1,11,'#c95c14');o.rect(12,8,2,4,'#ffc58a').rect(14,3,3,5,'#4f8a34').rect(16,2,3,2,'#6fb044').rect(9,6,5,2,'#6fb044').rect(18,6,4,1,'#6fb044');return o.outline()},
 pupazzo(){return ricolora(PUPAZZO(),{'#e0452f':'#3f7fd0'})},
 spavento(){const o=new Px(24,31);o.rect(11,8,2,22,'#8a5a30').rect(2,12,20,2,'#8a5a30');o.rect(6,11,12,9,'#c8402f');for(let y=12;y<20;y+=3)o.rect(6,y,12,1,'#8f2b20');o.rect(9,11,1,9,'#e8705a').rect(14,11,1,9,'#e8705a');o.rect(3,12,3,3,'#c8402f').rect(18,12,3,3,'#c8402f').rect(1,12,2,3,'#ffd95a').rect(21,12,2,3,'#ffd95a');o.rect(8,20,3,4,'#4a6fae').rect(13,20,3,4,'#4a6fae').rect(8,24,3,1,'#ffd95a').rect(13,24,3,1,'#ffd95a');o.disc(12,7,3,'#f0cf8a');o.set(11,7,INK);o.set(13,7,INK);o.rect(11,9,3,1,'#8a5a30');o.rect(6,4,13,1,'#b98248').rect(9,1,7,3,'#d9a24a').rect(9,3,7,1,'#c8402f');return o.outline()},
 fontana(f=0){const o=new Px(28,27);o.rect(3,19,22,5,'#a9b3b8').rect(2,18,24,2,'#d3dbdf').rect(4,19,20,1,'#4aa3d2').rect(3,23,22,1,'#7f8b92').rect(12,10,4,9,'#a9b3b8').rect(12,10,1,9,'#d3dbdf').rect(7,9,14,2,'#d3dbdf').rect(8,11,12,1,'#7f8b92');o.rect(13,4,2,5,'#a9def2').rect(11,3,2,1,'#e6f7ff').rect(15,3,2,1,'#e6f7ff');for(const x of [7,20])for(let y=11+f;y<18;y+=2)o.rect(x,y,1,1,'#7cc6e6');o.rect(8,18,3,1,'#7cc6e6').rect(17,18,3,1,'#7cc6e6');return o.outline()},
 pozzo(){const o=new Px(24,30);o.rect(4,18,16,10,'#a9b3b8');for(let y=20;y<28;y+=3)for(let x=4+(y%2)*2;x<20;x+=5)o.rect(x,y,1,3,'#7f8b92');for(let y=20;y<28;y+=3)o.rect(4,y,16,1,'#7f8b92');o.rect(3,17,18,2,'#d3dbdf').rect(5,8,2,9,'#8a5a30').rect(17,8,2,9,'#8a5a30').rect(5,11,14,1,'#b98248').rect(11,12,1,3,'#e9d3a2').rect(9,14,5,3,'#b98248');for(let j=0;j<7;j++)o.rect(11-j*1.4|0,2+j,2+j*2.8|0,1,j%3==2?'#a62d24':'#d9452f');return o.outline()},
 mulino(f=0){const o=new Px(36,48);for(let y=18;y<46;y++){const l=5+(y-18)*.13|0;o.rect(18-l,y,l*2,1,y%6==0?'#dcc48f':'#f7e6bd')}o.rect(15,38,6,8,'#7a4a28').rect(15,28,5,4,'#7fd4f0');for(let j=0;j<6;j++)o.rect(18-j-1,12+j,2+j*2,1,'#d9452f');const c=[18,18];for(let k=0;k<4;k++){const a=k*Math.PI/2+.5+f*.4,dx=Math.cos(a),dy=Math.sin(a);for(let r=1;r<15;r++){const x=c[0]+dx*r,y=c[1]+dy*r;o.set(Math.round(x),Math.round(y),'#8a5a30');if(r>4)for(const s of [1,2,3])o.set(Math.round(x-dy*s),Math.round(y+dx*s),r%3?'#ffffff':'#d9d3c8')}}o.disc(18,18,1,'#5a341c');return o.outline()},
 nano(){const o=new Px(13,20);o.map(['.....r.....','....rr.....','....rrr....','...rrRrr...','...rrRrr...','..rrrRrrr..','..sssssss..','..sksssks..','..sspppss..','..wwwwwww..','.bwwwwwwwb.','.bbwwwwwbb.','.sbbwwwbbs.','..kkkykkk..','..bbbbbbb..','..bbb.bbb..','.kkkk.kkkk.'],{r:'#e0452f',R:'#ff7a5c',s:'#f6c79a',k:'#3a2a3a',p:'#ef8f7a',w:'#ffffff',b:'#3f7fd0',y:'#ffd23f'},1,1);return o.outline()},
 lampione(){const o=new Px(13,36);o.rect(5,11,3,23,'#3d4a5c').rect(5,11,1,23,'#66778e').rect(3,32,7,2,'#3d4a5c').rect(3,3,7,8,'#ffe27a').rect(4,4,3,5,'#fff8d0').rect(2,2,9,1,'#3d4a5c').rect(4,1,5,1,'#3d4a5c').rect(3,11,7,1,'#3d4a5c');return o.outline()},
 aiuola(){const o=new Px(30,14);o.rect(2,8,26,4,'#b98248').rect(2,8,26,1,'#d9a665').rect(2,11,26,1,'#8a5a30').rect(3,6,24,2,'#3f8f3a');['#e8463a','#ffd84a','#ff9fb8','#c9a0ff','#ffffff','#e8463a'].forEach((c,i)=>{const x=5+i*4;o.rect(x,4,1,4,'#74c04a');o.rect(x-1,2+(i%2),3,3,c);o.set(x,3+(i%2),'#e8a82e')});return o.outline()},
 posta(){const o=new Px(14,22);o.rect(6,10,2,10,'#8a5a30').rect(2,4,10,7,'#d9452f').rect(3,3,8,1,'#f06a48').rect(2,10,10,1,'#a62d24').rect(4,6,4,1,'#5d1a14').rect(11,1,1,5,'#ffd23f').rect(9,1,2,2,'#ffd23f').rect(5,7,4,2,'#ffffff');return o.outline()},
 gallo(){const o=new Px(17,17);o.rect(8,8,1,8,INK).rect(3,11,11,1,INK);o.map(['....r..','.y..yy.','yy..yyo','yyyyyy.','.yyyy..','..yy...'],{y:'#ffd23f',r:'#e0392c',o:'#f5a62e'},5,2);return o},
 ombrellone(){const o=new Px(34,34);o.rect(16,5,2,27,'#b98248');for(let j=0;j<9;j++){const l=Math.round(Math.sqrt(j+1)*4.6);for(let x=17-l;x<17+l;x++)o.set(x,2+j,((x+40)/5|0)%2?'#ffffff':'#e8463a')}o.rect(20,25,11,2,'#3f7fd0').rect(20,23,3,2,'#3f7fd0').rect(27,20,2,6,'#3f7fd0').rect(29,17,2,5,'#6fa8f0').rect(21,27,1,4,'#8a5a30').rect(29,27,1,4,'#8a5a30');return o.outline()},
 fenicottero(){const o=new Px(17,27);o.map(['...ppp.....','..pkppp....','.kkp.pp....','.k...pp....','.....pp....','....pp.....','...pp......','...pp.ppp..','...ppppppPp','....ppPPppp','.....pppPP.','......s....','......s....','......s....','......s....','......s....','......s....','......s....','......s....'],{p:'#ff8fb8',P:'#e0608e',k:INK,s:'#c9ced2'},2,2);return o.outline()},
 faro(){const o=new Px(21,44);for(let y=13;y<42;y++){const l=4+(y-13)*.12|0;o.rect(10-l,y,l*2+1,1,((y-13)/6|0)%2?'#e8463a':'#ffffff')}o.rect(9,36,3,6,'#7a4a28').rect(5,11,11,2,'#3d4a5c').rect(7,5,7,6,'#ffe27a').rect(8,6,3,4,'#fff8d0').rect(6,4,9,1,'#3d4a5c').rect(7,3,7,1,'#e8463a').rect(9,2,3,1,'#e8463a');return o.outline()},
 // due balle una sull'altra, per quando lo spazio è poco
 fienoS(){const o=new Px(16,20);for(const y of [2,10]){o.rect(2,y,12,8,'#e8b84c').rect(2,y,12,1,'#ffe08a').rect(5,y,1,8,'#b98a2a').rect(10,y,1,8,'#b98a2a');for(let i=0;i<6;i++)o.set(3+rnd(i,y)*10,y+2+rnd(i,y+3)*5,'#c99a35')}return o.outline()},
 fieno(){const o=new Px(28,20);const b=(x,y)=>{o.rect(x,y,12,8,'#e8b84c').rect(x,y,12,1,'#ffe08a').rect(x+3,y,1,8,'#b98a2a').rect(x+8,y,1,8,'#b98a2a');for(let i=0;i<6;i++)o.set(x+1+rnd(i,x)*10,y+2+rnd(i,y)*5,'#c99a35')};b(2,10);b(14,10);b(8,2);return o.outline()},
 girandola(f=0){const o=new Px(19,28);o.rect(9,9,1,18,'#b98248');['#e8463a','#ffd23f','#4a9cf0','#62c95a'].forEach((c,k)=>{const a=k*Math.PI/2+f*.4;for(let r=1;r<7;r++)for(let s=0;s<r*.7;s++)o.set(Math.round(9+Math.cos(a)*r-Math.sin(a)*s),Math.round(9+Math.sin(a)*r+Math.cos(a)*s),c)});o.rect(9,9,1,1,'#ffffff');return o.outline()},
 casetta(){const o=new Px(19,34);o.rect(8,17,2,15,'#8a5a30').rect(3,8,12,9,'#6fb4dc').rect(3,16,12,1,'#4a86b0');o.disc(9,12,2,'#2b1c10');o.rect(8,15,3,1,'#ffd23f');for(let j=0;j<6;j++)o.rect(8-j,2+j,3+j*2,1,j%3==2?'#a62d24':'#d9452f');return o.outline()}
};
const TETTI={rosso:{},blu:{'#d9452f':'#3f7fd0','#a62d24':'#2a5596','#f06a48':'#6fa8f0'},verde:{'#d9452f':'#4f9a4a','#a62d24':'#2f6e38','#f06a48':'#86c86a'},viola:{'#d9452f':'#8a56c8','#a62d24':'#5e368f','#f06a48':'#b488ea'}};
let TET='rosso';const SGOMBRO={orto:[74,0],stagno:true,riva:true,pollaio:true,frutteto:true}; // c'è posto per pupazzo di neve, zucche e tulipani
// dove stanno il pupazzo di neve e le zucche in ogni zona, o false se il posto è occupato
const postoS=(z,n)=>SGOMBRO[z]&&(z=='orto'?SGOMBRO.orto:z=='stagno'?[70,n>3?-13:-9]:z=='pollaio'?n>4?[97,-8,1]:[72,-9]:n<4&&[72,-9]);
const GIRANO={mulino:4,girandola:16,fontana:2},figD=(k,f=0)=>TETTI[k]?ricolora(house0(9),TETTI[k]):/gallo|mulino|girandola|fenicottero/.test(k)?DEC[k](f):innevata(DEC[k](f),2);

// ---------- feste di stagione: fili di addobbi, un oggetto grande per festa (al posto di pupazzo e zucche) e le icone
const COLORI_F=[['#ff7fb0','#fff6da','#ffd23f','#b57af0'],['#ff9a3c','#ffd23f','#e8392c','#fff6da'],['#ff9a3c','#c8501e','#ffd23f','#a8401c'],['#e8392c','#ffd23f','#6fdc5a','#5ac8fa']],FILO_F=['#3f8f3a','#5a341c','#7a4a28','#2f5d3a'],PASSO_F=[5,6,5,4];
// un punto per colonna, con la pancia in mezzo
const filoF=(x0,y0,x1,y1,s)=>Array.from({length:x1-x0+1},(_,i)=>{const q=i/(x1-x0);return[x0+i,Math.round(y0+(y1-y0)*q+s*4*q*(1-q))]});
function filiF(z,s){const a=z=='orto'?0:-8,L=[filoF(95,63+a,118,62+a,4),filoF(121,66+a,143,67+a,3)];
 if(z=='orto'){const h=s.house,x=h<5?11:8,y=73;L.push(filoF(x,y,x+33,y,3));if(h>11)L.push(filoF(41,y,67,y,3),...(s.vis.r[1]?[]:[filoF(69,82,85,82,2)]));else L.push(filoF(x+33,y,x+66,y,3));if(!s.dec.posti['orto-casa'])L.push(filoF(x+66,y-1,95,63,3))}
 if(z=='pollaio')L.push(filoF(6,75,32,75,3),filoF(32,75,58,75,3));return L}
// un fiore, una lanterna, una foglia o una lucina
function pezzoF(q,k,x,y,c){if(k==0){q(x-1,y+1,3,1,c);q(x,y,1,3,c);q(x,y+1,1,1,c=='#ffd23f'?'#fff6da':'#ffd23f')}else if(k==1){q(x-1,y+1,3,5,'#2b1c10');q(x-1,y+2,3,3,c);q(x,y+3,1,1,'#fff6da')}else if(k==2){q(x-1,y+1,3,2,c);q(x,y+3,1,1,c)}else q(x,y+1,2,2,c)}
const faccia=(o,x,y,r)=>{o.disc(x,y,r,'#ff9a3c');for(let j=-1;j<2;j++)o.rect(x+j*(r-2),y-r+2,1,r*2-3,'#d96f1e');o.rect(x-1,y-r-1,2,2,'#3f8f3a');const l=r>5?2:1,d=r>5?3:2;for(const a of [-1,1])o.rect(x+a*d-(l>1&&a<0?1:0),y-2,l,l,'#5d2a10');o.rect(x-d+1,y+2,d*2-1,1,'#5d2a10');if(r>5)o.set(x-d,y+1,'#5d2a10'),o.set(x+d,y+1,'#5d2a10')};
const FUOCO_F=[[[-4,7,0],[-2,13,0],[1,17,0],[4,9,0],[-2,8,1],[1,12,1],[3,5,1],[-1,5,2],[1,8,2],[0,3,3]],[[-4,9,0],[-1,16,0],[2,14,0],[4,7,0],[-3,6,1],[0,12,1],[2,9,1],[0,8,2],[1,5,2],[0,3,3]],[[-4,6,0],[-2,15,0],[1,14,0],[4,11,0],[-1,10,1],[1,11,1],[3,7,1],[-1,6,2],[1,6,2],[0,4,3]]];
function oggettoF(k,f=0){const o=new Px(24,28);
 if(k==0){o.rect(3,20,18,7,'#b98248');o.rect(3,20,18,1,'#d9a665');o.rect(3,26,18,1,'#8a5630');for(const x of [8,14])o.rect(x,21,1,5,'#8a5630');[[4,12],[8,7],[12,3],[16,8],[20,13],[6,16],[12,10],[17,16],[10,15]].forEach(([x,y],i)=>{o.rect(x,y+1,1,19-y,'#3f8f3a')});[[4,12],[8,7],[12,3],[16,8],[20,13],[6,16],[12,10],[17,16],[11,15]].forEach(([x,y],i)=>{const c=COLORI_F[0][i%4];o.rect(x-1,y,3,1,c);o.rect(x,y-1,1,3,c);for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])if(i%2)o.set(x+a,y+b,c);o.set(x,y,c=='#ffd23f'?'#e8892c':'#ffd23f')});return o.outline()}
 if(k==1){const K=['#e8502c','#ff9a3c','#ffd23f','#fff6da'];for(const [a,h,c] of FUOCO_F[f%3])o.rect(11+a,23-h,3,h,K[c]);o.rect(4,22,16,3,'#7a4a28');o.rect(4,22,16,1,'#a56a38');for(const x of [3,8,13,18])o.rect(x,24,4,3,'#a9a09a').rect(x,26,4,1,'#6b625c');return o.outline()}
 if(k==2){faccia(o,8,19,6);faccia(o,18,22,4);return o.outline()}
 [[1,5],[2,7],[3,9],[2,11],[4,13],[5,15],[3,17],[5,19],[7,21]].forEach(([w,y])=>{o.rect(12-w,y,w*2+1,2,'#3f8f3a');o.rect(12+w-1,y,2,2,'#2f6e2c')});o.rect(11,23,3,4,'#7a4a28');o.rect(11,2,3,3,'#ffd23f');o.set(12,1,'#ffd23f');LUCI_A.forEach(([x,y],i)=>o.set(x,y,COLORI_F[3][i%4]));o.rect(1,22,6,5,'#e8392c').rect(3,22,1,5,'#ffd23f').rect(18,23,5,4,'#4aa3d2').rect(20,23,1,4,'#fff6da');return o.outline()}
const LUCI_A=[[12,7],[10,10],[14,11],[9,14],[13,15],[16,16],[10,18],[14,20],[7,21],[17,21]];
const ICONE_F=[0,1,2,3].map(k=>{const o=new Px(17,15);if(k==0){for(const [x,y] of [[8,4],[5,6],[11,6],[6,10],[10,10]])o.disc(x,y,2,'#ff7fb0');o.disc(8,7,1,'#ffd23f')}if(k==1){for(const [a,h,c] of [[-4,5,'#e8502c'],[-2,9,'#e8502c'],[1,11,'#e8502c'],[3,6,'#e8502c'],[-1,6,'#ff9a3c'],[1,7,'#ff9a3c'],[0,3,'#ffd23f']])o.rect(7+a,12-h,3,h,c);o.rect(3,12,11,2,'#8a5630')}if(k==2)faccia(o,8,8,5);if(k==3){for(const [w,y] of [[1,3],[2,5],[4,7],[3,9],[5,11]])o.rect(8-w,y,w*2+1,2,'#3f8f3a');o.rect(7,13,3,1,'#7a4a28').rect(7,1,3,2,'#ffd23f').set(8,6,'#e8392c');o.set(6,8,'#ffd23f');o.set(10,8,'#5ac8fa');o.set(5,12,'#e8392c');o.set(9,11,'#ffd23f')}return o.outline()});

// ---------- fiera del paese
const TENDA=new Px(17,16).map(['.......kfff....','.......kff.....','.......k.......','......rwr......','.....rrwrr.....','....wrrwrrw....','...wwrrwrrww...','..rwwrrwrrwwr..','.rrwwrrwrrwwrr.','rrrwwrrwrrwwrrr','.y.y.y.y.y.y.y.','.wrrwwkkkwwrrw.','.wrrwkkkkkwrrw.','.wrrwkkkkkwrrw.'],{k:'#5b2a22',f:'#ffd23f',r:'#d8402f',w:'#fff3dc',y:'#ffd23f'},1,1).outline();
const METALLI=[['#fff3b8','#ffd23f','#d99a2b'],['#ffffff','#cfd8de','#93a3ad'],['#ffd9b0','#d98a4b','#9c5526']];
const COPPA=i=>{const [a,b,c]=METALLI[i];return new Px(15,15).map(['.abbbbbbbbbc.','bbabbbbbbbcbb','b.abbbbbbbc.b','b.abbbbbbbc.b','bbabbbbbbbcbb','..abbbbbbbc..','...abbbbbc...','....abbbc....','.....abc.....','.....abc.....','....abbbc....','...kkkkkkk...','...KKKKKKK...'],{a,b,c,k:'#8a5630',K:'#5b3a1e'},1,1).outline()};
// il prato della fiera, di giorno: tendone, bancarelle e bandierine
function pratoF(){const o=new Px(140,64),R=(x,y,w,h,c)=>o.rect(x,y,w,h,c);R(0,0,140,64,'#a9dcf2');R(0,26,140,20,'#c9ebf6');for(let x=0;x<140;x++){const y=40+Math.round(Math.sin(x/19)*3);R(x,y,1,64-y,'#7cc060');const z=49+Math.round(Math.sin(x/30+2)*1.5);R(x,z,1,64-z,'#5fa544')}
 for(const [x,y] of [[12,15],[104,11]]){o.disc(x+6,y+4,4,'#ffffff');o.disc(x+13,y+3,5,'#ffffff');o.disc(x+20,y+5,3,'#ffffff')}
 const T=new Px(62,46);for(let y=0;y<22;y++){const w=3+Math.round(y*1.22);for(let x=-w;x<=w;x++)T.set(31+x,8+y,Math.floor((x/w+1)*3.5)%2?'#fff3dc':'#d8402f')}for(let x=4;x<58;x++){for(let y=30;y<45;y++)T.set(x,y,Math.floor((x-4)/6)%2?'#fff3dc':'#d8402f');T.set(x,30,'#a62d24')}for(let x=3;x<59;x+=5)T.rect(x,30,4,2,'#ffd23f').rect(x+1,32,2,1,'#d99a2b');T.rect(24,34,14,11,'#5b2a22');T.rect(30,34,2,2,'#7a3a2e');T.rect(31,0,1,8,'#5b3a1e').rect(32,0,8,2,'#ffd23f').rect(32,2,6,2,'#ffd23f');T.outline();o.put(T,39,14);
 for(const [x,c,p] of [[6,'#2f78a8','#e8892c'],[106,'#3f8f3a','#e8392c']]){const b=new Px(30,28);for(let i=0;i<26;i++)for(let j=0;j<7;j++)b.set(2+i,2+j,Math.floor(i/4)%2?'#fff3dc':c);b.rect(3,9,2,17,'#8a5630').rect(25,9,2,17,'#8a5630').rect(2,17,26,8,'#b98248').rect(2,17,26,1,'#d9a868');for(let i=0;i<5;i++)b.disc(6+i*4.5,15,1,p);b.outline();o.put(b,x,32)}
 for(const [a,b,h] of [[0,70,6],[70,140,6]])for(let x=a;x<b;x++){const t=(x-a)/(b-a),y=1+Math.round(Math.sin(t*Math.PI)*h);o.set(x,y,'#5b3a1e');if((x-a)%8==3){const c=['#e8392c','#ffd23f','#4aa3d2','#6fbf4e'][Math.floor(x/8)%4];R(x-2,y+1,5,2,c);R(x-1,y+3,3,1,c);o.set(x,y+4,c)}}
 return o}
// ---------- i colossi dello stagno: 66 x 30, la testa a destra. Il profilo dà il corpo, poi pinne, disegno della pelle e muso
const FORME_C=[
 {a:9,b:9,l:44,punta:2.1,k:['#8f2f14','#d9541e','#f6863a','#ffb765','#fff0cf'],pinna:['#a8341a','#f0703a'],d:[16,33,7],pelle:(x,y,v,q)=>q>.72?4:(x+(y%4<2?0:2))%4==0&&y%2==0?v-1:x>30&&x<37&&q<.5||x>14&&x<21&&q<.45?4:v},
 {a:6,b:6,l:50,punta:1.2,k:['#1f3d27','#35633a','#558f4a','#86b862','#eef2c8'],pinna:['#6b4a22','#a87a3a'],d:[8,18,6],pelle:(x,y,v,q)=>q>.74?4:(x*3+y*5)%11<2&&q<.62?3:x%7==0&&q<.5?0:v},
 {a:7,b:9,l:48,punta:3,k:['#23222f','#3b3a50','#565573','#77769a','#cfc9dc'],pinna:['#2a2938','#4c4b66'],d:[27,33,6],pelle:(x,y,v,q)=>q>.7?4:rnd(x>>1,(y>>1)+40)>.8?v-1:v},
 {a:6,b:7,l:50,punta:.9,k:['#7a4a0c','#c0801a','#eeb02c','#ffd95a','#fff6cc'],pinna:['#9a5a12','#d9921f'],d:[9,18,6],pelle:(x,y,v,q)=>q>.75?4:q>.42&&q<.56&&x%5<2?4:v}];
function colosso(i,coda=0){const F=FORME_C[i],o=new Px(66,30),cy=15,x0=11,fine=x0+F.l-1,K=F.k,P=F.pinna;
 const prof=t=>{const s=Math.min(1,t*1.9),e=Math.min(1,(1-t)*F.punta*1.55);return (.24+.76*Math.sin(s*Math.PI/2))*Math.sqrt(Math.max(0,1-(1-e)**2))};
 // coda a ventaglio, più grande quella della carpa
 const alta=i==2?6:9;for(let x=0;x<13;x++){const q=1-x/13,h=Math.round(2+alta*q),in_=Math.round(q*q*(i==2?2:7));for(let y=-h;y<=h;y++)if(Math.abs(y)>=in_-1)o.set(x+1,cy+y+Math.round(coda*q*3),(x+Math.abs(y))%3?P[1]:P[0])}
 // pinne sopra e sotto
 const [da,a,h]=F.d;for(let x=da;x<=a;x++){const q=(x-da)/(a-da),t=Math.round(h*Math.sin(Math.min(1,q*1.6)*Math.PI/2)*(1-q*.55))+(x%3==0?1:0),y=cy-Math.round(F.a*prof(x/F.l));for(let j=1;j<=t;j++)o.set(x+x0,y-j,x%3?P[1]:P[0])}
 for(const s of i==1||i==3?[8]:i==2?[6,11,16]:[13,29])for(let x=0;x<8;x++){const y=cy+Math.round(F.b*prof((s+x)/F.l));for(let j=0;j<=5-Math.abs(x-3)*.9;j++)o.set(s+x+x0-j,y+j,(x+j)%3?P[1]:P[0])}
 for(let x=0;x<F.l;x++){const p=prof(x/(F.l-1)),su=Math.round(F.a*p),giu=Math.round(F.b*p);for(let y=-su;y<=giu;y++){const q=(y+su)/(su+giu||1);let v=q<.14?1:q<.42?2:q<.6?3:q<.74?2:4;v=F.pelle(x,y+40,v,q);if(x<4)v=Math.min(v,2);o.set(x0+x,cy+y,K[Math.max(0,v)])}}
 // branchia, pinna del petto, occhio, bocca
 const br=fine-(i==1?15:i==3?14:12);for(let y=-3;y<=4;y++)o.set(br+(Math.abs(y)>2?-1:0),cy+y,K[0]);
 for(let j=0;j<6;j++)for(let x=0;x<=j*.7+1;x++)o.set(br-3-j+x-1,cy+3+Math.floor(j*.8),x%2?P[0]:P[1]);
 const ox=fine-(i==1?10:i==2?6:i==3?9:6),oy=cy-(i==2?3:2);o.rect(ox-1,oy-1,3,3,i==1||i==3?'#ffd23f':'#ffffff');o.rect(ox,oy-1,2,2,INK);o.set(ox,oy-1,'#ffffff');
 if(i==1){for(let x=0;x<9;x++)o.set(fine-x,cy+1,K[0]);for(let x=1;x<8;x+=2)o.set(fine-x,cy+2,'#ffffff');for(let s=0;s<4;s++)for(let j=0;j<3;j++)o.set(18+s*6+j,cy-3+(s%2),'#c9d6b0')}
 else if(i==3){for(let x=0;x<4;x++)o.set(fine-x,cy+2,K[0]);for(let x=2;x<42;x+=5){const y=cy-Math.round(F.a*prof(x/F.l));if(x<8||x>19){o.set(x0+x,y-1,K[4]);o.set(x0+x+1,y-1,K[1])}}o.map(['y.y.y','yyyyy','YrYrY'],{y:'#ffe66e',Y:'#d99a2b',r:'#e8392c'},ox-5,cy-9)}
 else for(let x=0;x<(i==2?7:4);x++)o.set(fine-x,cy+(i==2?2:3)-(x>2?1:0)*(i==2?0:1),K[0]);
 o.outline();
 // baffi
 const baffo=(x,y,dx,n)=>{y=29;while(y>cy&&!o.get(x,y))y--;for(let j=0;j<n;j++)o.set(x+Math.round(dx*Math.sin(j/n*2)),y+j,INK)};
 if(i==2){for(let j=0;j<11;j++)o.set(fine-1-j,cy+3+Math.round(Math.sin(j/3.5)*2+j*.55),'#e8e2f2');for(let j=0;j<8;j++)o.set(fine-1+(j>>2),cy-3-j,'#e8e2f2');baffo(fine-4,cy+7,2,4)}
 if(i==0){baffo(fine-1,cy+5,1,4);baffo(fine-4,cy+7,-1,3)}if(i==3){baffo(fine-4,cy+4,1,4);baffo(fine-7,cy+5,1,4)}
 return o}
const ombraC=(i,coda)=>{const o=colosso(i,coda);o.a=o.a.map(c=>c?'#123a5c':null);return o};
// l'ombra nello stagno: il pesce visto dall'alto, che nuota ondeggiando. 72 x 30, la testa a destra, 8 pose
const FORME_O=[{l:44,w:8,h:.56,e:.6,c:8},{l:52,w:5.4,h:.6,e:.75,c:6},{l:50,w:7.6,h:.8,e:.42,c:4},{l:53,w:6.2,h:.55,e:1.15,c:7}];
function ombraS(i,fr=0){const F=FORME_O[i],o=new Px(72,30),x0=68-F.l,cy=15,on=t=>Math.round(Math.sin(fr/8*2*Math.PI+t*4.2)*3.4*(1-t)**1.4),B='#0c3152',D='#1a4f78',L='#3f86b3';
 const w=t=>F.w*(t<F.h?.2+.8*Math.sin(t/F.h*Math.PI/2)**1.2:Math.max(0,Math.cos((t-F.h)/(1-F.h)*Math.PI/2))**F.e);
 for(let x=-11;x<1;x++){const q=-x/11,h=1+q*F.c,buco=q>.6?(q-.6)*F.c*1.5:0,y0=on(x/F.l);for(let y=-Math.round(h);y<=h;y++)if(Math.abs(y)>=buco)o.set(x0+x,cy+y0+y,B)}
 for(const t of [.68,.3]){const n=t>.5?8:5,X=Math.round(t*F.l);for(let j=0;j<n;j++)for(let k=0;k<n-j;k++)for(const s of [-1,1])o.set(x0+X-j-(k>>1),cy+on(t)+s*(Math.round(w(t))+(t>.5?j*.8|0:j>>1)),B)}
 for(let x=0;x<F.l;x++){const t=x/(F.l-1),h=Math.round(w(t)),y=cy+on(t);for(let j=-h;j<=h;j++)o.set(x0+x,y+j,Math.abs(j)<h*.45&&t>.08&&t<.93?D:B)}
 if(i==3)for(let x=5;x<F.l-10;x+=4)o.set(x0+x,cy+on(x/F.l),L);if(i==1)for(let x=6;x<F.l-10;x+=5){o.set(x0+x,cy+on(x/F.l)-1,B);o.set(x0+x,cy+on(x/F.l)+1,B)}
 for(const s of [-1,1])o.set(x0+Math.round(F.l*(i==2?.9:.86)),cy+s*Math.max(2,Math.round(w(.86)*.6)),L);
 if(i==2)for(const s of [-1,1])for(let j=0;j<9;j++)o.set(x0+F.l-3-Math.round(j*.5)+(fr>>1)%2*(j>5),cy+s*(4+j),B);
 o.outline(L);return o}
// ---------- il mercante di passaggio: faccia, carro in scena e carro grande per la sua finestra
const MERCANTE=new Px(15,16).map(['......f......','..vvvvfv.....','.vVVVVfVvvv..','vvvvvvvvvvvvv','.yyyyyyyyyyy.','..hssssssss..','..sesssses...','..sesssses...','..ssscssss...','..bbbssbbbb..','.bb.bbbb.bbb.','...ssmmsss...','....ssssss...','...rrryrrr...'],{f:'#ffd23f',v:'#6d3fa0',V:'#8d5cc4',y:'#ffd23f',h:'#6b3a22',s:'#f2b487',e:INK,c:'#ea8068',b:'#5b3320',m:'#a8432f',r:'#2f8f86'},1,1).outline();
const ruota=(o,x,y,r)=>{o.disc(x,y,r,'#7a4a26');o.disc(x,y,r-2,'#d9a868');for(let i=-r+1;i<r;i++){o.set(x+i,y,'#7a4a26');o.set(x,y+i,'#7a4a26')}o.set(x,y,'#ffd23f')};
// tetto curvo a strisce, uguale nei due carri
const tettoM=(o,x0,w,y0,h,s)=>{for(let x=0;x<w;x++){const q=(x/(w-1)*2-1),a=Math.round(h*Math.sqrt(1-q*q*.82));for(let y=y0-a;y<y0;y++)o.set(x0+x,y,y==y0-a||Math.floor(x/s)%2==0?(y>y0-3?'#5a3388':'#7d4cb4'):(y>y0-3?'#d9c9a0':'#fff3dc'))}};
const CARRO_M=(()=>{const o=new Px(38,32);tettoM(o,2,33,12,10,4);o.rect(4,12,29,12,'#2f8f86').rect(4,22,29,2,'#1f655f').rect(4,12,29,1,'#ffd23f').rect(9,14,18,7,'#3b2413').rect(8,21,20,2,'#d9a868');
 o.rect(15,15,6,5,'#f2b487').rect(14,14,8,2,'#6d3fa0').set(16,17,INK);o.set(19,17,INK);o.rect(16,19,4,1,'#5b3320');o.rect(10,19,2,2,'#e8392c').rect(24,18,2,3,'#5fd0f5');o.rect(32,24,5,1,'#7a4a26');ruota(o,10,26,4);ruota(o,27,26,4);return o.outline()})();
const ASINO=new Px(27,25).map(['.k..k....................','.kg.kg...................','.kgkkg...................','.kkkkkk..................','kkkkkkkm.................','kkekkkkmm................','kkkkkkkkmm...............','wwkkkkkkkmkkkkkkkkkkkk...','wnwkkkkkkkkkkkkkkkkkkkk..','.wwk.kkkkrrrrrrrkkkkkkkt.','.....kkkkryryryrkkkkkkkt.','......kkkrrrrrrrkkkkkkkt.','......kkkkkkkkkkkkkkkk.t.','......kkkwwwwwwwwkkkkk.m.','......kkk.wwwww..kkkkk.m.','......kk..kk....kk..kk...','......kk..kk....kk..kk...','......kk..kk....kk..kk...','......kk..kk....kk..kk...','......nn..nn....nn..nn...'],{k:'#8f8a94',g:'#e6b3a8',m:'#4a4550',e:INK,w:'#ded9d2',n:'#4a4550',r:'#c93a22',y:'#ffd23f',t:'#8f8a94'},1,1).outline();
function pratoM(){const o=new Px(140,64),R=(x,y,w,h,c)=>o.rect(x,y,w,h,c);['#f2a65a','#f7bd72','#fbd592','#fde8b8'].forEach((c,i)=>R(0,i*9,140,i>2?20:10,c));o.disc(24,25,8,'#fff3c4');
 for(let x=0;x<140;x++){const y=36+Math.round(Math.sin(x/15)*3+Math.sin(x/6));R(x,y,1,64-y,'#8a9a5a');const z=43+Math.round(Math.sin(x/28+1)*2);R(x,z,1,64-z,'#6f9a45');R(x,55+Math.round(Math.sin(x/21)),1,12,'#d3ab6d')}for(let i=0;i<26;i++)R(rnd(i,3)*138|0,57+rnd(i,4)*6|0,2,1,'#b98d50');
 const c=new Px(76,58);tettoM(c,3,68,19,16,6);c.rect(6,19,62,25,'#2f8f86').rect(6,19,62,2,'#ffd23f').rect(6,41,62,3,'#1f655f');for(let x=12;x<68;x+=8)c.rect(x,23,1,18,'#287a72');c.rect(15,23,44,14,'#3b2413').rect(15,23,44,1,'#24150a');
 c.rect(17,28,9,1,'#8a5630').rect(48,28,9,1,'#8a5630');[['#e8392c',18],['#ffd23f',22],['#6fbf4e',49],['#e88ad0',53]].forEach(([k,x])=>c.rect(x,25,3,3,k));c.put(MERCANTE,30,21);c.rect(12,37,50,4,'#d9a868').rect(12,37,50,1,'#f2cf92').rect(12,40,50,1,'#a87a3a');
 c.rect(17,33,4,4,'#5fd0f5').rect(18,31,2,2,'#e6f7ff');c.disc(26,35,2,'#ffd23f');c.rect(49,32,7,5,'#c99a5b').rect(51,30,3,2,'#a87a3a');ruota(c,20,48,7);ruota(c,54,48,7);c.outline();o.put(c,60,2);
 for(const x of [66,128]){o.rect(x,22,1,3,INK);o.rect(x-1,25,3,4,'#ffe27a')}o.rect(47,48,16,2,'#7a4a26');o.put(ASINO,24,34);
 const k=new Px(14,12);k.rect(1,3,12,8,'#b98248').rect(1,6,12,1,'#7a4a26').rect(3,1,3,3,'#e8892c').rect(7,1,4,3,'#74c04a');k.outline();o.put(k,6,49);return o}
// ---------- figure dell'albero d'oro: una diversa per ogni frutto
const PA={...PI,t:'#8a5630',T:'#5d3418',n:'#6b4226',a:'#7cc6e6',A:'#3f8fc4',W:'#e6f7ff',o:'#f0862a',O:'#c95f14',l:'#fff1c2',L:'#e8c77a',e:'#f29aa6'},FIG_A={
 mangime:['.....y..y.......','...yYyyYyyY.....','..yyYyyyyYyyy...','.yYyyyYyyyyYyY..','mmmmmmmmmmmmmmm.','.MmmmmmmmmmmmM..','.MmmmmmmmmmmmM..','..MMMMMMMMMMM...','..mM.......mM...','..MM.......MM...'],
 ampolla:['....tttt.....','....WWWW.....','....W..W.....','....W..W.....','...W....W....','..Waaaa..W...','.WaaWaaaa.W..','.WavvaaavaW..','WavVvaavvvaW.','WaavaaaavaaW.','.WAAAAAAAAW..','..WWWWWWWW...'],
 corona:['y....y....y','yy..yyy..yy','yyyyyyyyyyy','yYyyrYryyYy','YYYYYYYYYYY'],
 paglia:['.....LLLL.....','....LllllL....','...LlllLllL...','...LllllllL...','...rrrrrrrr...','..LRRRRRRRRL..','LLllLllllLllLL','.LLLLLLLLLLLL.'],
 memoria:['.....vv.vv....','....vVvvVv....','......vv......','......vv......','..tttttttttt..','..WWWWWWWWWW..','..WyWyyWyyyW..','.WyyyyyyyyyyW.','.WyYyyYyyYyyW.','.WyyyYyyyyYyW.','.WyyyyyYyyyyW.','..WWWWWWWWWW..'],
 quadri:['...vv..vv...','..vWvvvvWv..','..vvvvvvvv..','...vvVVvv...','.vv.vVVv.vv.','vWvvVVVVvvWv','vvvvVVVVvvvv','.vv.vVVv.vv.','...vvVVvv...','..vvvvvvvv..','..vvvvVvvv..','...vv.Vvv...','......VV....','.......VV...'],
 fiore:['....ee.ee...','...eeeeeee..','..eeewewee..','.eeewyyweee.','.eeyyYYyyee.','.eeewyyweee.','..eeewewee..','...eeeeeee..','....ee.ee...'],
 lucciola:['....kk....','...kkkk...','.WWkrrkWW.','WWWkkkkWWW','.WWyyyyWW.','...ywwy...','...ywwy...','....yy....'],
 argento:['.......GG','...gggwGG','..gwwgGg.','.gwwgGgg.','.gwgGggg.','gwgGgggg.','ggGgggg..','gGggg....','G........'],
 dubbio:['..wwww..','.wwwwww.','.ww..ww.','.....ww.','....ww..','...ww...','...ww...','........','...ww...','...ww...'],
 zolle:['......v..v......','.....vvvvvv.....','......vVVv......','.......VV.......','.tttttttttttttt.','.tTTtttTTttTTtt.','.TTTTTTTTTTTTTT.','................','.tttttttttttttt.','.ttTTtttTTtttTt.','.TTTTTTTTTTTTTT.'],
 onda:['......W.........','.....Wa.........','.....WaA...W....','....WaaA..Wa....','....WaaA..WaA...','....aaaA...A....','.....AA.........','................','..WW....WWW...W.','.WaaaaWWaaaaWWaa','aaaaaaaaaaaaaaaa','AaaAAaaaAAaaaAAa','.AA..AAA..AAA..A'],
 luna:['.....yyyy....w..','...yyyYY........','..yyyY.....w....','.yyyY...........','.yyyY.......w...','yyyyY..w........','yyyyY...........','yyyyyY.......y..','.yyyyyY....yyY..','.yyyyyyyyyyyyY..','..yyyyyyyyyYY...','....YYYYYYY.....'],
 zampa:['....yy..yy.....','...ywyyywyy....','...yyyyyyyy....','.yy.yy..yy.yy..','ywyy......ywyy.','yyyy.yyyy.yyyy.','.yy.ywyyyy.yy..','...ywyyyyyy....','..yyyyyyyyyY...','..yyyyyyyyYY...','..yyyYYYYyYY...','...YY....YY....']};
const figA=k=>new Px(FIG_A[k][0].length+2,FIG_A[k].length+2).map(FIG_A[k],PA,1,1).outline();
const coppia=(a,b,dx,dy)=>new Px(Math.max(a.w,b.w+dx),Math.max(a.h,b.h+dy)).put(a,0,0).put(b,dx,dy);
const nidoA=()=>{const o=new Px(20,17);o.put(UOVO(1),1,2);o.put(UOVO(2),10,2);o.put(UOVO(0),5,0);return o.put(new Px(20,9).map(['L.LL.LLL.LL.LLL.L.','SLLSLLSLLLSLLSLLSL','.SSLLSSLLSSLLSSLS.','..SLSSLSLSSLSLSS..','...SSSSSSSSSSSS...'],PA,1,1).outline(),0,8)};
const anelliI=()=>{const o=new Px(17,17);[[7,'#5d3418'],[6,'#c98a4a'],[4,'#8a5630'],[3,'#e0aa66'],[1,'#8a5630']].forEach(([r,q])=>o.disc(8,8,r,q));return o.outline()};
const regale=o=>{const c=figA('corona'),w=Math.max(o.w,c.w);return new Px(w,o.h+c.h-2).put(o,w-o.w>>1,c.h-2).put(c,w-c.w>>1,0)};
const FRUTTI={o:()=>[figA('zolle'),iconaPot('conc'),iconaPot('mano'),crop(5,2,3),gigante(0,2),iconaPot('rad')],s:()=>[pesce(1),iconaPot('muli'),figA('onda'),pesce(4,false,0,3),GEMMA,iconaPot('amo')],a:()=>[animale('racc','fermo'),animale('semi','fermo'),figA('luna'),figA('zampa'),iconaPot('tempo'),cuoreV()],p:()=>[nidoA(),gallina(1),UOVO(5),alone(tingi(gallina(0),3),3),figA('mangime'),pulcino()],f:()=>[frutta(2),coppia(frutta(3),frutta(3),7,3),MIELE,new Px(10,9).put(ape(1),1,1).outline(),figA('fiore'),coppia(new Px(10,9).put(ape(1),1,1).outline(),new Px(10,9).put(ape(0),1,1).outline(),6,5)],l:()=>[figI()],i:()=>[coppia(crop(0,2),pesce(1),6,4)],g:()=>[coppia(gallina(0),frutta(4),6,4)],c:()=>[STELLA],n:()=>[anelliI()],r1:()=>[COIN],r2:()=>[iconaPot('zappa')],r3:()=>[abitante(0)],r4:()=>[figA('quadri')],r5:()=>[iconaPot('carro')],r6:()=>[figA('memoria')],r7:()=>[figA('paglia')],to:()=>[regale(crop(0,2))],ts:()=>[regale(pesce(5))],tp:()=>[regale(gallina(0))],tf:()=>[regale(frutta(4))],wo:()=>[animale('talpa','fermo')],ws:()=>[animaleSt('papera','fermo')],wp:()=>[animalePo('pecora','fermo')],wf:()=>[animaleFr('procione','fermo')],u:()=>[figA('ampolla'),coppia(figuraP('o',8),iconaPot('mano'),5,3),coppia(figuraP('o',9),cuoreV(),6,5),coppia(figuraP('o',6),figuraP('o',6),6,3)],s1:()=>[figA('lucciola')],s2:()=>[figA('argento')],x:()=>[figA('dubbio')]};
// ---------- paesaggi dei poderi: un quadretto diverso per ognuno
const PW=60,PH=40;
function paesaggio(k){const o=new Px(PW,PH),R=(x,y,w,h,c)=>o.rect(x,y,w,h,c),notte=k=='quieto',sera=k=='oro',cielo=notte?['#1b2350','#232d66','#2d3a7e']:sera?['#ffd08a','#ffdf9f','#ffeebc']:['#8fd0f0','#a9dcf5','#c6eafa'];
 cielo.forEach((q,i)=>R(0,i*8,PW,8,q));R(0,24,PW,16,cielo[2]);
 const nuvola=(x,y)=>{R(x+2,y,6,2,'#fff');R(x,y+2,11,2,'#fff');R(x+1,y+4,9,1,'#dcefff')};
 const V=notte?['#24523f','#2f6a4c','#1d4336']:sera?['#c9a03a','#e8c04a','#b1832a']:['#4f9f48','#74c04a','#3f8f3a'];
 const colle=(f,q,l)=>{for(let x=0;x<PW;x++){const y=Math.round(f(x));R(x,y,1,PH-y,q);R(x,y,1,1,l)}};
 if(notte){o.disc(47,8,5,'#fff3c4');o.disc(50,6,5,'#1b2350');[[6,5],[15,10],[25,4],[33,9],[39,3],[56,16]].forEach(([x,y])=>o.set(x,y,'#fff3b8'))}else if(sera)o.disc(44,12,6,'#fff3b8');else{o.disc(51,7,4,'#ffd23f');nuvola(6,4);if(k!='collina')nuvola(29,8)}
 colle(x=>k=='collina'?30-17*Math.exp(-(((x-36)/15)**2)):22+3*Math.sin(x/11+1),V[2],V[0]);colle(x=>29+1.5*Math.sin(x/9),V[1],notte?'#3d7d5a':sera?'#f7da7a':'#a5dc6a');
 const casa=(x,y,t='#c8452f')=>{const q=new Px(15,14);q.rect(3,6,9,7,'#f6ddb0');for(let i=0;i<5;i++)q.rect(6-i,1+i,3+2*i,1,t);q.rect(6,9,3,4,'#7a4526');q.rect(4,8,1,2,notte?'#ffe27a':'#7cc6e6');q.rect(10,8,1,2,notte?'#ffe27a':'#7cc6e6');q.outline();o.put(q,x,y)};
 const pino=(x,y,h)=>{const q=new Px(11,h+4);for(let j=0;j<h;j++){const w=Math.min(4,Math.floor((j%5)*.8+j/h*2.4));q.rect(5-w,1+j,2*w+1,1,j%5==4?'#1f5a34':'#2f7a42')}q.rect(4,h+1,3,2,'#6b4226');q.outline();o.put(q,x,y)};
 const albero=(x,y,frutti)=>{const q=new Px(18,20);q.rect(8,12,3,7,'#7a4526');q.disc(9,7,5,'#3f8f3a');q.disc(5,8,3,'#3f8f3a');q.disc(13,8,3,'#3f8f3a');q.disc(8,5,3,'#74c04a');(frutti||[]).forEach(([a,b])=>q.rect(a,b,2,2,'#f0862a'));q.outline();o.put(q,x,y)};
 const an=(q,x,y)=>o.put(q,x,y-q.h);
 if(k=='fiume'){for(let y=25;y<PH;y++){const w=6+(y-25)*1.7,x=34-(y-25)*.7+2*Math.sin(y/3);R(Math.round(x-w/2)-1,y,Math.round(w)+2,1,'#e8d08a');R(Math.round(x-w/2),y,Math.round(w),1,y%4?'#4fa6dc':'#8fd4f4')}casa(4,15);an(pesce(1),21,39);R(49,24,1,9,'#3f8f3a');R(52,26,1,7,'#3f8f3a');R(49,22,1,4,'#7a4526');R(52,24,1,4,'#7a4526')}
 if(k=='campi'){casa(40,14);for(let i=0;i<3;i++){R(2,29+i*4,40+i*6,3,'#8a5630');R(2,31+i*4,40+i*6,1,'#5d3418')}an(crop(0,2),3,38);an(crop(2,2),17,38);an(crop(5,2),32,39)}
 if(k=='aia'){const q=new Px(26,20);q.rect(2,8,21,11,'#c8452f');for(let i=0;i<6;i++)q.rect(8-i,2+i,9+2*i,1,'#8e2c1e');q.rect(9,11,7,8,'#7a2418');q.rect(12,11,1,8,'#f6ddb0');q.rect(9,14,7,1,'#f6ddb0');q.outline();o.put(q,3,13);for(let x=30;x<60;x+=6)R(x,27,2,7,'#fff3d6');R(29,29,31,1,'#fff3d6');R(29,32,31,1,'#fff3d6');an(gallina(1),40,39);o.put(UOVO(0),27,30)}
 if(k=='fiore'){albero(2,14,[[5,6],[11,9],[8,3]]);albero(21,12,[[4,9],[10,5],[13,9]]);const q=new Px(13,13);['#ffc92e','#f09a14','#ffc92e','#f09a14'].forEach((z,i)=>q.rect(i==0?4:2,1+i*3,i==0?5:9,3,z));q.rect(5,8,3,3,'#3a2415');q.outline();o.put(q,43,20);[[4,36],[12,38],[20,35],[29,37],[38,38],[46,36],[55,38]].forEach(([x,y],i)=>{const z=['#ff8ab0','#fff','#ffd23f'][i%3];o.set(x-1,y,z);o.set(x+1,y,z);o.set(x,y-1,z);o.set(x,y+1,z);o.set(x,y,'#f0862a')});[[40,15],[48,14],[56,18]].forEach(([x,y])=>{R(x,y,2,1,'#ffc92e');o.set(x+2,y,INK);o.set(x,y-1,'#fff')})}
 if(k=='vento'){const q=new Px(15,24);for(let j=0;j<20;j++){const w=2+Math.floor(j/5);q.rect(7-w,2+j,2*w+1,1,j%6==5?'#d8b888':'#f6ddb0')}q.rect(6,17,3,5,'#7a4526');q.outline();o.put(q,28,12);for(let i=2;i<12;i++)for(const [a,b] of [[1,1],[-1,1],[1,-1],[-1,-1]]){o.set(35+a*i,16+b*i,'#7a4526');if(i>3){o.set(35+a*i-b*a,16+b*i,'#fff');o.set(35+a*i-2*a*b,16+b*i,'#fff')}}R(34,15,3,3,'#7a4526');for(const [x,y,w] of [[3,14,11],[7,19,13],[1,24,9],[50,20,8]]){R(x,y,w,1,'#fff');R(x+w,y-1,1,1,'#fff');R(x+w-1,y-2,1,1,'#fff')}casa(5,21,'#3f6fc4')}
 if(k=='quieto'){casa(23,17);albero(2,16);[[37,18],[34,12],[30,6]].forEach(([x,y],i)=>{const w=2+i;R(x,y,w,1,'#fff');for(let j=1;j<w;j++)o.set(x+w-j,y+j,'#fff');R(x,y+w,w,1,'#fff')});const b=animale('semi','fermo');an(b,43,39)}
 if(k=='bosco'){[[0,9,18],[11,13,15],[22,8,19],[34,12,16],[47,9,18]].forEach(a=>pino(...a));an(crop(3,2,2),8,40);an(crop(1,2,3),36,40)}
 if(k=='amici'){casa(2,14);an(animale('racc','fermo'),12,39);an(animale('semi','fermo'),27,39);an(animalePo('cane','fermo'),43,39)}
 if(k=='collina'){casa(29,3);for(const [x,y,w] of [[4,31,7],[49,30,8],[20,35,5]]){R(x+1,y-2,w-2,1,'#c9ced6');R(x,y-1,w,4,'#9aa3b0');R(x+1,y-1,2,1,'#e6eaf0');R(x,y+3,w,1,'#6b7482')}for(let i=0;i<9;i++)R(35-Math.round(Math.sin(i/2)*4),17+i*2,3,2,'#e8d08a')}
 if(k=='oro'){casa(3,14);for(let x=20;x<60;x+=4)for(const y of [27,32]){const X=x+(y>30?2:0);R(X,y,1,9,'#b1832a');R(X-1,y-4,3,5,'#ffd23f');o.set(X,y-5,'#fff3b8');o.set(X-1,y-2,'#d99a2b');o.set(X+1,y-3,'#d99a2b')}}
 return o}

// ---------- miglioramenti per fattorie esperte
const GALLO_P=[97,113];
// il gallo canterino: becco aperto quando canta
function galloP(canta){const o=new Px(20,21),p={r:'#e8453a',R:'#a92a2a',o:'#ffb52e',m:'#c8662a',M:'#94431a',h:'#e88f3f',v:'#2f7a5a',V:'#1d5440',b:'#3f6fb0',k:'#1d1210',g:'#ffffff'};
 o.map(['.vv.......r.r.....','vVvv.....rrrrr....','vVbvv.....hhhh....','vVbbv....hhgkhoo..','.vVbb....hhkkhoO..'.replace('O','o'),'.vVVb....hhhhrr...','..vVV...hhhhhrr...','..vVmmmmhhhhh.....','...mmmmmmmhhm.....','...mMmMmMmmmm.....','...mmMmMmmmm......','....mmmmmmm.......','.....MMMMM........','......o.o.........','......o.o.........','.....oo.oo........'],p,1,2);
 if(canta){o.rect(15,5,3,1,'#ffb52e').rect(15,6,2,1,'#7a1f1f').rect(15,7,3,1,'#ffb52e')}return o.outline()}
// l'albero in fiore: fiori rosa e bianchi su tutta la chioma
function inFiore(o){const L=FOGLIE_F[STG],C=['#e8749a','#ff9fc0','#ffc8dc'];for(let i=0;i<o.a.length;i++){const k=L.indexOf(o.a[i]);if(k>=0&&k<3)o.a[i]=C[k]}const FI=[[8,14],[19,6],[29,12],[14,19],[25,20],[6,22],[33,21],[20,13],[13,8],[26,7],[20,26]];FI.forEach(([x,y],i)=>{const c='#fffafc';for(const [a,b] of [[0,-1],[0,1],[-1,0],[1,0]])if(o.get(x+a,y+b))o.set(x+a,y+b,c);if(o.get(x,y))o.set(x,y,'#ffd23f')});return o}
const iconaNu=k=>{const due=(a,b,d,w)=>{const o=new Px(w,Math.max(a.h,b.h));o.put(a,0,o.h-a.h);o.put(b,d,o.h-b.h);return crop0(o)};
 return k=='rich'?pesceG():k=='amo'?duePesci():k=='nidi'?nidoP():k=='gem'?due(UOVO(0),UOVO(0),7,17):k=='gallo'?crop0(galloP(true)):k=='arnia'?arnia(1):k=='rif'?crop0(alberoF(4,2)):k=='fiore'?crop0(inFiore(alberoF(4,0))):iconaPot(k)};
const crop0=o=>o,pesceG=()=>pesce(4),duePesci=()=>{const a=pesce(0),o=new Px(a.w+7,a.h*2+3);o.rect(a.w+3,0,1,o.h-7,'#7f8f99');o.put(a,0,0);o.put(a,5,a.h+2);return o},nidoP=()=>{const o=new Px(32,22);o.put(NIDO,0,7);for(const [x,y] of [[4,3],[12,3],[20,3],[8,0],[16,0]])o.put(UOVO(0),x-1,y);return o};

// ---------- la macchina delle mutazioni: due capsule con i prodotti di partenza, le eliche che li uniscono e, al centro, quello che nasce
const stanzaM=(z,ok)=>{const o=new Px(192,72),R=(x,y,w,h,q)=>o.rect(x,y,w,h,q);R(0,0,192,72,'#6d4527');for(let y=0;y<62;y+=8){R(0,y,192,1,'#5a371d');for(let x=(y%16)*2+4;x<192;x+=38)R(x,y,1,8,'#5a371d')}
 R(0,62,192,10,'#a8703c');R(0,62,192,1,'#d39a58');R(0,69,192,3,'#5a371d');
 // mensola con le provette e finestra
 R(4,18,38,2,'#c98d52');R(4,20,38,1,'#4a2d17');[['#ff8a2a',7],['#2fb59b',16],['#ff6f91',25],['#ffd23f',33]].forEach(([q,x],i)=>{const a=i%2?9:7;R(x,18-a,5,a,'#e8f6fb');R(x+1,18-a+3,3,a-4,q);R(x+1,17-a,3,1,'#c9894c')});
 R(151,3,34,19,'#4a2d17');R(153,5,30,15,'#8fd6f5');R(153,15,30,5,'#79cf8a');R(167,5,2,15,'#4a2d17');R(156,8,7,2,'#fff');R(172,10,8,2,'#fff');
 // tubi delle eliche
 for(const x of [38,128]){R(x,36,26,18,'#1d3038');R(x,37,26,16,'#12464f');R(x,38,26,1,'#2b6f78')}
 const capsula=(x,y,w,centro)=>{const h=62-y,luce=!centro||ok;R(x-1,y+3,w+2,h-3,'#2b1c10');R(x+1,y-1,w-2,h+1,'#2b1c10');R(x+3,y-3,w-6,3,'#2b1c10');R(x+4,y-2,w-8,2,centro?'#ffd23f':'#c9894c');R(x+1,y,w-2,h-4,'#ffffff');R(x,y+2,w,h-6,'#ffffff');
  const X=x+1,Y=y+1,W=w-2,H=h-6;if(z=='o'){R(X,Y,W,H,luce?'#d9f5ee':'#7fb3ad');R(X,Y+H-4,W,4,'#7a4a28');R(X,Y+H-4,W,1,'#a06a3c')}
  else if(z=='s'){R(X,Y,W,H,luce?'#58b4e2':'#2f6f92');R(X,Y,W,3,luce?'#d9f3fd':'#9cc4d4');R(X,Y+H-4,W,4,luce?'#e0c283':'#a08a5e');for(const [a,b] of [[3,9],[W-5,7]]){R(X+a,Y+H-4-b,2,b,'#3f8f3a');R(X+a+1,Y+H-b-1,2,b-3,'#74c04a')}}
  else if(z=='p'){R(X,Y,W,H,luce?'#f2cf8e':'#a98a5a');for(let i=Y+4;i<Y+H;i+=6)R(X,i,W,1,luce?'#dfb56c':'#937549')}
  else{R(X,Y,W,H,luce?'#cdeefb':'#7ba6b0');R(X,Y+H-5,W,5,luce?'#8cc765':'#5f8a4c');R(X,Y+H-5,W,1,luce?'#b6e58a':'#79a862')}
  R(x-2,62-4,w+4,5,'#2b1c10');R(x-1,62-4,w+2,3,centro?'#ffd23f':'#c9894c');R(x-1,62-2,w+2,1,centro?'#d9931e':'#8a5a30')};
 capsula(4,27,34);capsula(154,27,34);capsula(64,7,64,1);return o};
const vetroM=o=>{for(const [x,y,h] of [[7,31,12],[157,31,12],[67,12,18]]){o.rect(x,y,1,h,'#ffffff');o.rect(x,y+h+2,1,3,'#ffffff')}return o};
const paglia=(o,x,w,y)=>{for(let i=0;i<w;i++){const v=rnd(x+i,4);o.rect(x+i,y+(v>.5?1:0),1,58-y-(v>.5?1:0),v>.6?'#fff0a8':v>.3?'#f2cf5b':'#d9ab3a')}};
// q: la figura; note: i due di partenza sono già sbloccati; T: tempo per l'animazione
function scenaM(z,figure,note,ok,T){const o=new Px(192,72);o.a=[...img2('stm'+z+(ok?1:0),()=>stanzaM(z,ok)).a];const f=T/420,su=(m,x,y)=>o.put(m,x-(m.w>>1),y-m.h);
 for(const [x,v] of [[39,-1],[129,1]]){const e=new Px(24,16);elica(e,0,7,24,5,16,v*f,undefined,undefined,1);o.put(e,x,37)}
 const posa=(m,x,cen)=>{const y=z=='s'?(cen?33:44)+(m.h>>1):z=='p'?56:z=='f'?56:57;su(m,x,y)},buio=z=='s'?'#174862':z=='p'?'#5d4526':'#2f625f';
 figure.slice(0,2).forEach((m,i)=>posa(note[i]?m:sagoma(m,buio),i?171:21));
 const M=doppia(figure[2]),d=ok?Math.round(Math.sin(T/520)):0;if(z=='s'){M.w>60?0:0;su(ok?M:sagoma(M,buio),96,32+(M.h>>1)+d)}else posa(ok?M:sagoma(M,buio),96,1);
 if(z=='p'){paglia(o,5,32,53);paglia(o,155,32,53);paglia(o,65,62,52)}
 if(!ok)o.map(['.www.','w...w','....w','...w.','..w..','.....','..w..'].flatMap(r=>{const q=[...r].map(c=>c+c).join('');return[q,q]}),{w:'#fff'},91,25);
 else if(T)for(let i=0;i<5;i++){const q=(T/1700+i/5)%1;o.rect(69+(rnd(i,3)*52|0),54-q*42|0,q<.7?2:1,q<.7?2:1,z=='s'?'#e6f8ff':'#fff6b0')}
 return vetroM(o)}
const FISSI_M={},img2=(k,f)=>FISSI_M[k]??=f();
// quante mutazioni della zona: un'elica di sei pezzi che si colora
function filoM(ok){const o=new Px(110,15),G=['#54717a','#6f8d96'];const L=108/ok.length;for(let i=0;i<ok.length;i++){const e=new Px(110,15);ok[i]?elica(e,1,7,108,4,18,0,undefined,undefined,1):elica(e,1,7,108,4,18,0,G,['#3f5b64','#54717a'],1);for(let y=0;y<15;y++)for(let x=Math.round(1+i*L);x<Math.round(1+(i+1)*L);x++)if(e.get(x,y))o.set(x,y,!ok[i]&&e.get(x,y)[1]=='f'?'#64808a':e.get(x,y))}return o.outline('#12262c')}
// la cellula dietro ogni mutazione
const cellula=(a,b,d)=>{const o=new Px(40,40);o.disc(20,20,18,b);o.disc(20,20,16,a);for(const [x,y,w] of [[9,14,3],[29,9,2],[31,27,3],[11,30,2],[19,5,2],[25,33,2]])o.rect(x,y,w,w,d);return o};

// ========== OSSERVATORIO: i sei pezzi, le costellazioni e la collina che si abbellisce ==========
const FIG_C=[
 [[[10,14],[26,14],[18,34],[10,14]],[[18,14],[11,5]],[[18,14],[18,2]],[[18,14],[26,5]]],
 [[[3,18],[13,10],[24,18],[13,26],[3,18]],[[24,18],[33,9],[33,27],[24,18]],[[11,16]]],
 [[[2,13],[8,7],[13,14],[19,19],[31,9],[29,24],[18,30],[9,24],[8,14],[2,13]],[[18,30],[18,36]]],
 [[[18,11],[27,9],[32,18],[26,30],[18,28],[10,30],[4,18],[9,9],[18,11]],[[18,11],[20,4],[28,2]]],
 [[[8,3],[27,13],[8,23],[27,33]],[[27,3],[8,13],[27,23],[8,33]],[[8,3],[27,3]],[[8,33],[27,33]]],
 [[[18,1],[22,13],[35,13],[25,21],[29,34],[18,26],[7,34],[11,21],[1,13],[14,13],[18,1]]]];
// st: 0 spenta, 1 accesa, 2 la prossima, 3 accesa ma di giorno; q: quanta parte è già disegnata
function costella(o,k,x,y,st,s=1,q=1){const G=FIG_C[k].map(g=>g.map(([a,b])=>[Math.round(x+a*s),Math.round(y+b*s)])),tot=G.reduce((t,g)=>t+g.length-1,0),fin=q*tot;let n=0;const punti=[];
 for(const g of G){if(g.length==1){if(q>=1)punti.push([g[0],1]);continue}g.forEach((p,i)=>{if(n+i<=fin+.01&&(q>0||!st))punti.push([p,i])});for(let i=1;i<g.length;i++,n++){const v=Math.min(1,fin-n);if(!st||v<=0)continue;const [a,b]=[g[i-1],g[i]],m=Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]));for(let j=0;j<=m*v;j++)if(st!=2||j%3<2)o.set(Math.round(a[0]+(b[0]-a[0])*j/m),Math.round(a[1]+(b[1]-a[1])*j/m),st==2?'#46548f':st==3?'#ffffff':'#8f9fe0')}}
 for(const [[a,b],i] of punti){if(!st){o.set(a,b,'#7583bd');continue}if(st==2){o.set(a,b,'#c3cdf5');continue}o.set(a,b,'#ffffff');for(const [u,w] of [[1,0],[-1,0],[0,1],[0,-1]])o.set(a+u,b+w,st==3?'#fff3b8':'#ffe27a');if(i%2==0&&s>.7&&st==1)for(const [u,w] of [[2,0],[-2,0],[0,2],[0,-2]])o.set(a+u,b+w,'#c9a03a')}return o}
const iconaC=(k,st=1)=>costella(new Px(40,40),k,2,2,st),miniC=(k,st)=>costella(new Px(26,26),k,1,1,st,.66);
// l'osservatorio con n pezzi, 64x70
function osserva(n){const o=new Px(64,70),R=(x,y,w,h,c)=>o.rect(x,y,w,h,c);
 if(n>0){R(8,61,48,8,'#9aa3b0');R(8,61,48,2,'#c9ced6');R(8,67,48,2,'#6b7482');for(let y=0;y<2;y++)for(let x=12+y*5;x<56;x+=10)R(x,63+y*2,1,2,'#6b7482');for(let y=62;y<69;y++){o.set(8,y,null);o.set(55,y,null)}}
 if(n>1){R(15,31,34,30,'#f1e2bd');for(let y=35;y<61;y+=5)R(15,y,34,1,'#d6bf8c');R(43,31,6,30,'#dcc592');R(15,31,2,30,'#fff3d2');R(27,46,10,15,'#2f8a56');R(27,46,10,1,'#47a96f');R(31,47,1,14,'#1f6b40');R(35,53,1,2,'#ffd23f');R(26,45,12,1,'#7a4526');for(const x of [19,41]){R(x,49,5,6,'#7a4526');R(x+1,50,3,4,'#7cc6e6');o.set(x+1,50,'#e6f7ff')}}
 if(n>2){R(9,36,46,3,'#a8703c');R(9,36,46,1,'#d39a58');R(9,29,46,1,'#d39a58');for(let x=9;x<56;x+=5)R(x,30,1,6,'#8a5a30');for(let i=0;i<3;i++){R(12+i,39+i,1,1,'#7a4526');R(51-i,39+i,1,1,'#7a4526')}for(let i=0;i<8;i++){R(49+i,39+i*3,3,1,'#d39a58');R(49+i,40+i*3,1,2,'#8a5a30')}}
 if(n>3){for(let y=0;y<19;y++){const w=Math.round(18*Math.sqrt(1-((18-y)/19)**2));for(let x=-w;x<=w;x++)o.set(32+x,12+y,y%5==4?'#a5301f':x<-w*.45?'#e2614a':x>w*.5?'#a5301f':'#c8452f')}R(13,30,38,2,n>5?'#d9931e':'#7a4526');R(13,30,38,1,n>5?'#ffd23f':'#a8703c');for(let y=12;y<30;y++)for(let x=31;x<38;x++)if(o.get(x,y))o.set(x,y,x==31||x==37?n>5?'#ffd23f':'#7a2417':'#2a3468')}
 if(n>4){const px=(t,w,c)=>{for(let i=-w;i<=w;i++){const X=Math.round(33+t*.72+i*.7),Y=Math.round(25-t*.72+i*.7);o.set(X,Y,c);o.set(X+1,Y,c)}};for(let t=0;t<30;t+=.5)px(t,t>20?4:t>9?3:2,t>18&&t<20?'#ffd23f':'#8a94a6');for(let t=0;t<29;t+=.5){const w=t>20?3:t>9?2:1;o.set(Math.round(33+t*.72-w*.7),Math.round(25-t*.72-w*.7),'#dfe6ef')}}
 if(n>0)o.outline();
 if(n>5){for(let i=-5;i<=5;i++)for(let j=0;j<3;j++)o.set(Math.round(53+i*.7+j),Math.round(3+i*.7-j*.6),['#ffe27a','#8fe3ff','#ffffff'][j]);for(const [x,y] of [[62,0],[63,8],[52,0]]){o.set(x,y,'#fff');o.set(x-1,y,'#ffe27a');o.set(x,y+1,'#ffe27a')}}
 return o}
// solo il pezzo n: per farlo scendere dall'alto, o in trasparenza finché non c'è
const pezzoO=(n,ombra)=>{const a=osserva(n),b=osserva(n-1),o=new Px(64,70);for(let y=0;y<70;y++)for(let x=0;x<64;x++){const c=a.get(x,y);if(!c||c==b.get(x,y)||ombra&&b.get(x,y))continue;if(!ombra)o.set(x,y,c);else if(c==INK||(x+y)%2==0)o.set(x,y,c==INK?'#eef3ff':'#a9c4ee')}return o};
const cieloN=(W,H,seme=1)=>{const o=new Px(W,H),C=['#101a48','#17235a','#202f6d','#2c3f82','#3b5296'];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=y/H*C.length,i=Math.min(C.length-1,v|0),f=v-i;o.set(x,y,C[f>.75&&(x+y)%2&&C[i+1]?i+1:i])}for(let i=0;i<W*H/260;i++)o.set(rnd(i,seme)*W|0,rnd(i,seme+4)*H*.8|0,rnd(i,9)>.8?'#dfe6ff':'#5f70b0');return o};
const pratoN=(o,W,H,f,A,B,C)=>{for(let x=0;x<W;x++){const y0=Math.round(f(x));for(let y=y0;y<H;y++){const r=rnd(x,y);o.set(x,y,y==y0||r>.965?B:r<.05?C:A)}}};
// la scena della finestra
const POSTI_CM=[[6,8],[50,4],[96,5],[142,8],[8,54],[140,54]];
function scenaO(n){const W=184,H=122,o=cieloN(W,H);POSTI_CM.forEach(([x,y],k)=>costella(o,k,x,y,k<n?1:k==n?2:0));pratoN(o,W,H,x=>H-6+3*Math.sin(x/16),'#1d4336','#2c6149','#1d4336');pratoN(o,W,H,x=>H-19*Math.exp(-(((x-92)/42)**2))-3,'#2f6a4c','#5da06a','#24523f');
 if(n<6){const g=pezzoO(n+1,1);g.a=g.a.map(c=>c&&(c=='#eef3ff'?'#8fa4e8':'#5468b0'));o.put(g,60,H-84)}o.put(osserva(n),60,H-84);return o}
// ---------- la collina: ogni costellazione aggiunge qualcosa al giardino. 144 x ALTO_ST, il cielo resta trasparente
const OSS_X=40,OSS_Y=80,collinaO=x=>146+14*(1-Math.exp(-(((x-72)/44)**2)));
function laghettoO(){const o=new Px(34,14),ell=(cx,cy,a,b,c)=>{for(let y=-b;y<=b;y++)for(let x=-a;x<=a;x++)if(x*x/(a*a)+y*y/(b*b)<=1.05)o.set(cx+x,cy+y,c)};ell(17,7,16,6,'#b6c0c8');ell(17,8,16,5,'#8a949e');ell(17,7,14,4,'#3f9fd0');ell(17,6,11,2,'#7ccbea');o.rect(9,5,5,1,'#d9f3fd').rect(20,8,4,1,'#d9f3fd').rect(24,5,4,2,'#4f9f48').rect(25,5,1,1,'#ff9fc4');return o}
function orticelloO(){const o=new Px(30,13);o.rect(1,5,28,7,'#8f6a3c').rect(0,6,30,5,'#8f6a3c').rect(1,6,28,5,'#a87c48');for(let x=3;x<27;x+=6)o.map(['g.G','.g.','OoO','.O.'],{g:'#3f8f3a',G:'#2f7a34',O:'#f0822a',o:'#ffb060'},x,3+(x/6|0)%2);return o}
function meletto(){const o=new Px(26,34),C=CHIOMA[STG],m=k=>C[k]||k;o.rect(12,20,3,12,'#8a5630').rect(12,20,1,12,'#b98248');o.disc(13,12,10,m('#3f8f3a'));o.disc(12,11,8,m('#5fb044'));o.disc(10,8,4,m('#8ad85a'));if(STG!='inverno')for(const [x,y] of [[7,14],[13,7],[18,12],[12,17]])o.rect(x,y,3,3,'#e2263a').rect(x,y,1,1,'#ff9aa6');o.outline();return innevata(o,3)}
function lampioneO(){const o=new Px(9,20);o.rect(4,7,1,12,'#4a5568').rect(3,18,3,1,'#4a5568').rect(3,2,3,5,'#fff0b0').rect(2,1,5,1,'#4a5568').rect(3,7,3,1,'#4a5568');return o.outline()}
const sentO=y=>[72+Math.sin((y-150)/17)*3*Math.min(1,(y-150)/12),5+(y-150)*.12];
// lampioncini a coppie, uno per lato del sentiero: [x al centro, y del piede]
const LAMPIONI=[172,197].flatMap(y=>{const [c,w]=sentO(y);return[[Math.round(c-w-6),y],[Math.round(c+w+6),y]]});
function steccato(o,x0,x1){for(let x=x0;x<x1;x+=6){const y=Math.round(collinaO(x))-3;o.rect(x,y,2,7,'#fffdf6').rect(x+1,y+1,1,6,'#d5d9d0');if(x+6<x1){const z=Math.round(collinaO(x+6))-3;for(let i=2;i<6;i++){const q=Math.round(y+(z-y)*i/6);o.rect(x+i,q+2,1,1,'#fffdf6').rect(x+i,q+5,1,1,'#e6e8df')}}}}
function sfondoO(f,n){const W=144,H=ALTO_ST+90,o=new Px(W,H),gr=[0,1,2].map(i=>tinta(['#a9a050','#86bd48','#6cc244'][i])),A=gr[f],B=tinta(['#b9b161','#9ccd5c','#8ad85a'][f]),C=tinta(['#989044','#74aa3d','#59ad39'][f]),h1=tinta(['#8fa08a','#8cc98c','#79cf8a'][f]),inverno=STG=='inverno';
 const h2=tinta(['#8296a0','#86bfc4','#7cc4c0'][f]),h3=mix(h2,'#ffffff',.3);for(let x=0;x<W;x++){const a=Math.round(92-Math.abs(((x+30)%76)-38)*.42-rnd(x>>2,3)*1.5),b=Math.round(108+7*Math.sin(x/15+2));for(let y=a;y<H;y++)o.set(x,y,y<b?y<a+2+rnd(x,1)*3&&a<84?h3:h2:mix(h1,h2,.45))}
 for(let x=0;x<W;x++)for(let y=128-Math.sin(x/21)*9|0;y<H;y++)o.set(x,y,h1);
 pratoN(o,W,H,collinaO,A,B,C);
 // il sentiero: terra, poi ghiaia, poi lastre, e alla fine lastre con le stelle
 for(let y=150;y<H;y++){const [cx,w]=sentO(y);for(let x=Math.round(cx-w);x<=cx+w;x++){const r=rnd(x,y),b=Math.abs(x-cx)>w-1.2;o.set(x,y,n<1?r<.55?tinta('#b99b62'):A:n<3?b?tinta('#b99b62'):r<.12?'#c9b28a':r>.9?'#f2e2bd':'#e2cf9f':b||y%7==0||(x+(y/7|0)*5)%9==0?'#8a94a0':'#c3cad2')}if(n>5&&y%14==4)for(const [a,b] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]])o.set(Math.round(cx)+a,y+b,'#ffd23f')}
 if(n<1){ // rovine: pietre in cerchio, rovi, un ceppo e un cartello storto
  for(const [x,y,w] of [[46,146,9],[60,150,7],[78,150,8],[90,146,9],[67,143,6]]){o.rect(x,y,w,5,'#9aa3b0').rect(x,y,w,1,'#c9ced6').rect(x,y+4,w,1,'#6b7482').rect(x+w,y+1,1,4,INK).rect(x-1,y+1,1,4,INK).rect(x,y+5,w,1,INK)}
  o.rect(108,178,14,8,'#8a6a42').rect(108,176,14,3,'#c9a56c').rect(112,177,5,1,'#8a6a42');const c=new Px(22,24);c.rect(9,8,3,15,'#8c5a30').map(['bbbbbbbbbbbbbbbb..','bBBBBBBBBBBBBBBBb.','bBkkBkBkkBkBkkBBbb','bBBBBBBBBBBBBBBBb.','.bbbbbbbbbbbbbbb..'],{b:'#a8743f',B:'#d3a066',k:'#7a4a28'},1,3);o.put(c.outline(),18,162)}
 const rovo=(x,y)=>{for(let i=0;i<14;i++){const a=rnd(i,x)*16|0,b=rnd(i,y)*8|0;o.rect(x+a,y+b,3,2,tinta(i%3?'#4a7a3a':'#345c2c'));if(i%5==0&&!inverno)o.set(x+a+1,y+b,'#a0406a')}};
 if(n<1)rovo(24,192);if(n<2){rovo(112,186);rovo(118,164)}if(n<3)rovo(4,166);
 if(n>2){steccato(o,1,38);steccato(o,109,146)}
 if(n>3)for(const x of [2,116])o.put(meletto(),x,129);
 if(n>0)o.put(orticelloO(),8,166);if(n>1)o.put(laghettoO(),102,164);
 if(n>4)for(const [x,y] of LAMPIONI)o.put(lampioneO(),x-4,y-19);
 if(!inverno)for(let i=0;i<4+n*5;i++){const x=rnd(i,41)*W|0,y=170+rnd(i,42)*38|0,c=n>5?['#ffd23f','#ffffff','#8fe3ff'][i%3]:['#ff9fc4','#ffffff','#ffd23f'][i%3],g=o.get(x,y);if(g!=A)continue;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if([A,B,C].includes(o.get(x+a,y+b)))o.set(x+a,y+b,c);o.set(x,y,c=='#ffd23f'?'#ffffff':'#ffd23f')}
 return o}
// lucine appese alla ringhiera del terrazzo
const LUCINE=Array.from({length:10},(_,i)=>[OSS_X+10+i*5,OSS_Y+37+(i%2)]);

// ========== VISITATORI: gli abitanti a figura intera, i cuori e i ricordi ==========
const CORPI_V=[['#8f6fc4','#6b4d9c','#5b4a86','#3b2a5a'],['#ffffff','#d5d9e2','#4a5a78','#2f3a50'],['#ffd23f','#e0a022','#3fb0a0','#2a7d72'],['#c8402f','#9c2c22','#4a5568','#2f3744'],['#e8628a','#b83e66','#7a2f55','#55203c']];
function abitante(i,bob=0){const bimba=i==2,[c,C,g,G]=CORPI_V[i],p=VOLTI[i].p,o=new Px(25,bimba?27:32),X=6,b=bimba?5:8,Y=1,y=Y+14;
 const l=bimba?4:6;if(i==0||i==2||i==4)o.rect(X-1,y+b,15,l-1,g).rect(X+10,y+b,4,l-1,G).rect(X+2,y+b+l-1,3,2,p.s).rect(X+8,y+b+l-1,3,2,p.S).rect(X+1,y+b+l+1,4,1,'#5a341c').rect(X+8,y+b+l+1,4,1,'#5a341c');
 else o.rect(X+1,y+b,5,l,g).rect(X+7,y+b,5,l,G).rect(X,y+b+l,6,2,'#5a341c').rect(X+7,y+b+l,6,2,'#5a341c');
 const v=y+bob;o.rect(X,v,13,b,c).rect(X+10,v,3,b,C).rect(X-2,v,2,b-1,C).rect(X+13,v,2,b-1,C).rect(X-2,v+b-1,2,2,p.s).rect(X+13,v+b-1,2,2,p.S);
 if(i==1)o.rect(X+3,v+1,7,b+1,'#f3ead6').rect(X+3,v+1,7,1,'#c9bfa4');if(i==0)o.rect(X+2,y+b,8,3,'#efe6fa');if(i==3)o.rect(X+4,v,1,b-bob,'#3b2a22').rect(X+8,v,1,b-bob,'#3b2a22');if(i==4)o.rect(X+3,y+b,6,4,'#fff6da');
 return o.map(VOLTI[i].r,VOLTI[i].p,X,Y+bob).outline()}
const cuoreV=(si=1)=>new Px(9,8).map(['.rr...rr.','rRrr.rrrr','rRrrrrrrr','rrrrrrrrd','.rrrrrrd.','..rrrrd..','...rrd...','....d....'],si?{r:'#e8453a',R:'#ffb0a0',d:'#a82c22'}:{r:'#d9ceb4',R:'#e8dfc8',d:'#c4b795'});
const fumettoV=k=>{const o=new Px(17,16);o.rect(1,2,15,9,'#fffdf6').rect(2,1,13,11,'#fffdf6').rect(6,12,4,2,'#fffdf6').outline();return k?o.put(cuoreV(),4,3):o.rect(7,3,3,5,'#e8392c').rect(7,9,3,2,'#e8392c')};
const PANE_V=()=>new Px(13,9).map(['...aaaaa...','..aAAaAAa..','.aAAaAAaAa.','.aAaAAaAAa.','kbbbbbbbbbk','.kBbBbBbBk.','..kkkkkkk..'],{a:'#c97b35',A:'#f0bd72',b:'#a8743f',B:'#d3a066',k:'#7a4a28'},1,1).outline();
const AQUILONE_V=()=>{const o=new Px(17,19);for(let y=0;y<8;y++)for(let x=-y;x<=y;x++)o.set(8+x,1+y,x<0?'#ffd23f':'#e8453a');for(let y=0;y<8;y++)for(let x=-(7-y);x<=7-y;x++)o.set(8+x,9+y,x<0?'#3fb0a0':'#4a8fe0');return o.outline()};
const LANTERNA_V=()=>new Px(15,17).map(['.....kkk.....','.....k.k.....','....rrrrr....','...rrrrrrr...','...koyyyok...','...kyYYYyk...','...kyYwYyk...','...kyYYYyk...','...koyyyok...','...rrrrrrr...','.bbbbbbbbbbb.','bBbBbBbBbBbBb','.bbbbbbbbbbb.','..mm.....mm..'],{k:'#5a341c',r:'#c8402f',o:'#f09a2c',y:'#ffc14a',Y:'#ffe58a',w:'#fffbe0',b:'#a8743f',B:'#d3a066',m:'#7a4a28'},1,1).outline();
// l'amaca va da un tronco all'altro; se il secondo albero non c'è ancora, la regge un palo
const AMACA_V=palo=>{const w=palo?34:42,o=new Px(w,24);if(palo)o.rect(w-4,3,3,20,'#8a5a30');for(let x=1;x<w-(palo?4:1);x++){const q=(x-1)/(w-3),y=3+Math.round(9*Math.sin(q*Math.PI)),r=q<.14||q>.86;o.rect(x,y,1,r?1:5,r?'#d9b98a':x%6<3?'#c8402f':'#fff6da');if(!r)o.set(x,y+4,x%6<3?'#9c2c22':'#d9cba4')}return o.outline()};
const SCIARPA_V=()=>new Px(8,10).map(['vVvvvvv.','vvvvvVvv','.....vV.','.....vv.','.....Vv.','.....w.w'],{v:'#8f6fc4',V:'#c9b2ee',w:'#c9b2ee'});
const RICORDO_V=[()=>{const o=gallina(0);return o.put(SCIARPA_V(),11,8)},PANE_V,()=>{const o=new Px(17,30);o.put(AQUILONE_V(),0,0);for(let i=0;i<10;i++)o.set(8-Math.round(Math.sin(i/2)*2),19+i,INK);return o.rect(5,22,3,2,'#ff9fc4').rect(8,26,3,2,'#ffd23f')},()=>AMACA_V(0),LANTERNA_V];
// la vignetta della visita, nel posto dove passa ogni abitante
function scenaV(i,f=2){const W=150,H=66,o=new Px(W,H),c=['#7cc4f0','#a5daf6','#d2effa'];for(let y=0;y<H;y++)o.rect(0,y,W,1,c[Math.min(2,y/17|0)]);
 for(let x=0;x<W;x++){const y0=36-Math.round(5*Math.sin(x/19+1));o.rect(x,y0,1,H-y0,'#a4d98a');for(let y=44;y<H;y++){const r=rnd(x,y);o.set(x,y,r<.05?'#59ad39':r>.96?'#8ad85a':'#6cc244')}for(let y=56;y<63;y++)o.set(x,y,rnd(x,y+3)<.08?'#d2b16a':'#ecd08c')}
 if(i==1){const h=house(9);o.put(h,-22,55-h.h);const t=tree(true);o.put(t,W-34,52-t.h)}
 else if(i==3)for(const [x,k] of [[-6,4],[112,0]]){const t=alberoF(k,2);o.put(t,x,55-t.h)}
 else if(i==2){const s=osserva(6);o.put(s,-8,56-s.h);const t=tree(true);o.put(t,W-32,52-t.h)}
 else if(i==4){for(let y=40;y<54;y++){const m=y<42||y>51?4:0;o.rect(m,y,W-m*2,1,y<42?'#2f78a8':y%4?'#4aa3d2':'#5fb4de')}for(let j=0;j<9;j++)o.rect(8+j*47%132,43+j*3%8,7,1,'#a9dcf2');const t=tree(true);o.put(t,W-32,40-t.h+3);const p=pesce(1);o.put(p,14,42)}
 else{o.rect(0,20,46,33,'#c8402f').rect(0,20,46,2,'#dd5a46').rect(44,20,2,33,'#fff6e6').rect(14,32,16,21,'#6b4224').rect(13,31,18,1,'#fff6e6').rect(13,31,1,22,'#fff6e6').rect(30,31,1,22,'#fff6e6');for(let y=0;y<13;y++)o.rect(0,7+y,38+y,1,y%4==3?'#3a5269':'#4f6d8c');const n=NIDO,g=gallina(0);o.put(g,112,53-g.h-6).put(n,107,55-n.h)}
 const m=man(f);o.put(m,86,61-m.h);const v=abitante(i);return o.put(v,54,62-v.h).put(cuoreV(),80,24)}

// ---------- la cena con tutti gli amici. Y: dove poggia il tavolo; dietro il cielo, i prati e la casa con le finestre accese
const sfondoCena=(W,H,Y)=>{const o=cieloN(W,H,3);pratoN(o,W,H,x=>Y-66+5*Math.sin(x/17),'#1d4336','#2c6149','#1d4336');for(const [x,y] of [[-12,Y-40],[W-19,Y-42]]){const t=ricolora(new Px(30,46).put(tree0(true),0,0),{});t.a=t.a.map(c=>c&&sfuma(c,-.42));o.put(t,x,y-46)}
 pratoN(o,W,H,x=>Y-46+2*Math.sin(x/23),'#2f6a4c','#5da06a','#24523f');const h=ricolora(house0(12),TETTI[TET]);h.a=h.a.map(c=>!c?c:c=='#7fd4f0'||c=='#bfefff'?'#ffdf7a':sfuma(c,-.3));o.put(h,(W-84)>>1,Y-41-76);
 for(const x of [4,W-7])o.rect(x,Y-86,3,60,'#5a3a22').rect(x,Y-86,1,60,'#7d5432');for(let y=Y-30;y<Y+9;y++)for(let x=6;x<W-6;x++){const q=((x-W/2)/(W/2-4))**2+((y-Y+9)/20)**2;if(q<1&&(q<.7||(x+y)%2))o.set(x,y,rnd(x,y)>.9?'#7cc07c':'#478a5a')}return o};
// la tavola imbandita, da mettere davanti a chi mangia: la tovaglia arriva fino a terra
const tavolaC=W=>{const L=W-14,o=new Px(L+2,38),k=20;o.rect(1,k,L,3,'#fffdf6').rect(1,k+2,L,1,'#e2d3c0');for(let y=k+3;y<k+15;y++)for(let x=1;x<=L;x++)o.set(x,y,((x+1)/4|0)%2==((y-k)/4|0)%2?'#e8564a':'#fff4ea');for(let x=1;x<=L;x++)if((x/4|0)%2)o.set(x,k+15,'#d9b9a4');for(const x of [5,L-6])o.rect(x,k+15,3,2,'#6b4224');o.outline();
 const su=(q,x)=>o.put(q,x,k+2-q.h),C=L/2|0,piatto=x=>o.rect(x,k,9,1,'#c9d6e2').rect(x+1,k+1,7,1,'#ffffff');for(const x of [4,L-13])piatto(x);su(crop(5,2),C-34);su(PANE_V(),C-17);su(LANTERNA_V(),C-5);su(MIELE,C+12);su(crop(1,2),C+27);
 for(const x of [C-48,C+42])o.rect(x,k-6,4,7,'#7a2f55').rect(x+1,k-9,2,3,'#a04a72').rect(x,k-6,1,7,'#a04a72');return o};

/*prova*/
{
const $=i=>document.getElementById(i),KEY='fattoria-v1',calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
let S=nuovo(),pronto=false;

// ---------- numeri e tempi
const SUF=['','K','M','B','T','aa','ab','ac'];
const ordE=n=>n+(n==1?'re':'e'),deN=s=>(/^[aeiouàâäéèêëîïôöùûüœæ]/i.test(s)?"d'":'de ')+s;
const num=n=>{if(n<1e3&&Math.abs(n*2-Math.round(n*2))>1e-6)return (Math.floor(n*100+1e-6)/100+'').replace('.',',');if(n<1e4)return (''+Math.floor(n*2+1e-6)/2).replace('.',',');n=Math.floor(n+1e-6);let i=0;if(n>=1e4)while(n>=1000&&i<SUF.length-1){n/=1000;i++}return i?(n>=100?Math.floor(n):Math.floor(n*10)/10).toString().replace('.',',')+SUF[i]:''+n};
const monT=(v,f=num)=>{const t=f(v);return t+(t=='1'?" pièce":" pièces")};
const soldi=n=>n<100?(Math.round(n*100)/100+'').replace('.',','):num(n);
const dur=s=>s<10?s.toFixed(0)+'s':s<60?Math.ceil(s)+'s':s<3600?Math.floor(s/60)+'m'+(s%60>=1?' '+Math.floor(s%60)+'s':''):Math.floor(s/3600)+'h '+Math.floor(s%3600/60)+'m';
// quanto ci mette ogni prodotto, scritto sempre allo stesso modo: 3,8s, 30s, 1m 30s, 4m
const quantoT=(t,fine)=>{if(t<(fine?59.95:9.95)){const q=Math.round(t*10)/10;return(''+q).replace('.',',')+'s'}const n=Math.round(t),m=n/60|0;return n<60?n+'s':m+'m'+(n%60?' '+n%60+'s':'')};
const tempoO=c=>durata(S,c)/(1+effetto(S,'cresce')),tempoP=c=>durataP(S,c)/(1+effetto(S,'abbocca')),tempoU=c=>durataU(S,c)/(1+effetto(S,'cova')),tempoFr=c=>durataFr(S,c)/(1+effetto(S,'cresce')),tempoI=k=>durataI(S,k)/(1+effetto(S,'cresce'));
const fascia=c=>quantoT(tempoO(c)),fasciaP=c=>quantoT(tempoP(c)),fasciaU=c=>quantoT(tempoU(c)),fasciaFr=c=>quantoT(tempoFr(c)),fasciaI=k=>quantoT(tempoI(k));
// nei miglioramenti che accorciano i tempi si legge l'effetto sul prodotto in uso
const IN_USO={o:()=>{const c=semeO();return c>5?[INCROCI[c-6].n,tempoI(c-6)]:[COLTURE[c].n,tempoO(c)]},s:()=>[prodM('s',S.st.sel).n,tempoP(S.st.sel)],p:()=>[prodM('p',S.po.sel).n,tempoU(S.po.sel)],f:()=>[prodM('f',S.fr.sel).n,tempoFr(S.fr.sel)]};
const daA=(z,q)=>{const [n,t]=IN_USO[z]();return q==1?`${n}: ${quantoT(t)}`:`${n} : de ${quantoT(t,1)} à ${quantoT(t*q,1)}`},piuV=(z,p,max)=>l=>daA(z,l<max?(1+p*l)/(1+p*(l+1)):1);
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
const pulisci=()=>{const a=S.alb,E=13;a.nu=a.nu.filter(k=>CHIAVI_P.includes(k));a.pre=Object.fromEntries(Object.entries(a.pre).filter(([k])=>CHIAVI_P.includes(k)));if(S.eco<E&&S.house<12&&costoCasa({...S,eco:E})<costoCasa(S))S.eco=E};
// le partite di prima avevano sei mutazioni per zona: si aggiunge il posto della settima
const allunga=D=>{for(const k of ['ok','n','lv','cnt'])if(D[k])D[k]=[0,0,0,0,0,0,0].map((_,i)=>D[k][i]||0)};
const carica=d=>{const n=nuovo();S={...n,...d,eco:d.eco||0,eq:d.eq||0,up:{...n.up,...d.up},st:{...n.st,...d.st,up:{...n.st.up,...d.st?.up}},po:{...n.po,...d.po,up:{...n.po.up,...d.po?.up}},fr:{...n.fr,...d.fr,up:{...n.fr.up,...d.fr?.up}}};S.perm={...n.perm,...d.perm};S.spi={...n.spi,...d.spi};if(d.spi?.b==null&&d.alb?.visto)S.spi.b=2;if(d.spi?.r==null&&d.mer?.visto)S.spi.r=2;S.inc={...n.inc,...d.inc};S.via={...n.via,...d.via};S.oss={...n.oss,...d.oss};S.vis={...n.vis,...d.vis};{const M=d.mut||{};S.mut={...n.mut,...M,pr:{...n.mut.pr,...M.pr}};for(const z of ['s','p','f']){S.mut[z]={...n.mut[z],...M[z]};const P=S[PARTE_M[z]];P.cnt=n.st.cnt.map((_,i)=>P.cnt[i]||0);allunga(S.mut[z]);if(P.sel>5&&!S.mut[z].ok[P.sel-6])P.sel=0}}S.pod={...n.pod,...d.pod};S.rec={...n.rec,...d.rec};if(S.sfi&&!SFIDE[S.sfi.k])S.sfi=null;if(!d.ini)S.ini={g:S.runs||S.house>11?null:0,c:0};if(!d.dia)S.dia=S.primo&&S.runs?[{r:0,k:null,c:0,t:S.primo*GIORNATA/(d.gg||480),l:0,s:0,f:0}]:[];if(!CARATTERI[S.pod.k])S.pod.k=null;S.mest={...n.mest,...d.mest,g:{...n.mest.g,...d.mest?.g}};if(!d.mest&&CARATTERI[S.pod.k]?.z){const z=CARATTERI[S.pod.k].z;S.mest.g[z]=S.pod.v;S.mest.nu=+(z=='o')}S.pod.n=d.pod?.n?Object.fromEntries(Object.entries(d.pod.n).filter(([k])=>CARATTERI[k])):contaP(S);delete S.pod.v;S.pod.p=S.pod.p.filter(k=>CARATTERI[k]);if(S.pod.p.length<3)S.pod.p=[];if(d.inc&&!d.inc.cnt)S.inc.cnt=[...S.inc.n];allunga(S.inc);S.ram=portaR(d.ram);dote(S);for(const k in TERZI)delete S.pau?.[k];if(S.ram.rifatto)S.spi.a=0;S.fie={...n.fie,...d.fie};S.fes={...n.fes,...d.fes};S.col={...n.col,...d.col};S.car={...n.car,...d.car};delete S.cuc;S.met={...n.met,...d.met};S.dec={...n.dec,...d.dec};S.alb=d.alb?{...n.alb,...d.alb}:{...n.alb,o:[...S.cnt],s:S.st.cnt.slice(0,6),p:S.po.cnt.slice(0,6)};S.alb.r={...n.alb.r,...S.alb.r};for(const k in n.alb.r)S.alb.r[k]=n.alb.r[k].map((v,i)=>S.alb.r[k][i]||v);
 // le zone si scoprono una volta sola: chi ci ha già giocato in un altro podere non rivede la presentazione
 for(const [z,l,q] of [['st','s',0],['po','p',PODERI_POLLAIO],['fr','f',PODERI_FRUTTETO]])if(S.runs>q||S.runs&&S.alb[l].some(v=>v))S[z].visto=true;
 S.arr={...n.arr,...d.arr};if(!d.arr)for(const [z,u] of [['o',S],['s',S.st],['p',S.po],['f',S.fr]])S.arr[z]=S.alb[z].reduce((m,v,i)=>v?Math.max(m,i+1):m,u.unl);
 pulisci();S.stelle=haAlbum(S)?totO(S)+totA(S):0;S.coins=Math.floor(S.coins*100+1e-6)/100;
 // se cambia la durata del giorno, chi sta già giocando ritrova lo stesso giorno e la stessa ora
 S.gioco=Math.max(0,S.gioco)*GIORNATA/(d.gg||480);S.gg=GIORNATA;if(S.up.carro&&!haCarretto(S))S.coins+=COSTO_VECCHIO_CARRETTO;delete S.up.carro;S.up.tempo=Math.min(S.up.tempo,MIGLIORIE.tempo.max)};
// sul sito il gioco può essere aperto due volte, dall'icona e nel browser, con la stessa partita: salva solo l'ultimo aperto, l'altro si ricarica quando ci si torna
const SITO=!!document.querySelector('link[rel=manifest]'),IO=Math.random()+'',CHI=KEY+'-chi';let ricarico=false,nuovaV=false;
const mia=()=>{if(!SITO)return true;try{const c=localStorage.getItem(CHI);return!c||c==IO}catch{return true}};
const ricarica=()=>{ricarico=true;sipario()};
// sipario: mentre il gioco si carica si vede solo il color legno (html senza la classe "pronto"), mai la fattoria vuota
function sipario(){document.documentElement.classList.remove('pronto');requestAnimationFrame(()=>requestAnimationFrame(()=>location.reload()))}
function alzaSipario(){const F=document.fonts,car=F?Promise.all(['400 20px "Jersey 10"','600 16px Nunito','800 16px Nunito'].map(f=>F.load(f))).catch(()=>{}):0;
 Promise.race([car,new Promise(r=>setTimeout(r,1200))]).then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{const h=document.documentElement.classList;h.add('pronto','entra');setTimeout(()=>h.remove('entra'),300);
  const d=[...document.querySelectorAll('dialog[open]')].pop();(d?.querySelector('[autofocus]')||d?.querySelector('button'))?.focus({preventScroll:true})})))}
function salva(cloud){if(!S.name||prova||ricarico||!mia())return;S.t=document.hidden?ultimo:Date.now(); // da nascosto il gioco è fermo: conta da quando è stato chiuso
 const j=JSON.stringify(S);try{localStorage.setItem(KEY,j)}catch{}
 if(doc&&!inCorso&&(cloud||Date.now()-ultimoCloud>30e3)){ultimoCloud=Date.now();inCorso=true;doc.set({j}).catch(()=>{}).finally(()=>inCorso=false)}}
async function cloud(t0){try{const db=await claude.use('db'),u=await claude.use('user');const id=db&&u&&await u.id();if(!id){ospite=true;return}const d=db.doc(`data/users/${id}/save`),s=await d.get();
 if(s.exists){const r=JSON.parse(s.data().j);if(valido(r)&&r.t>t0+2000){prova=null;carica(r);riprendi()}}else if(s.metadata?.fromCache)return;
 doc=d}catch{}}

// ---------- prodotti rari: si decide alla semina, così la pianta (o l'ombra del pesce) si riconosce già prima di raccogliere
const sorteR=c=>S.guida?0:S.car.sf>0&&S.car.sf--?Math.max(1,sorte1(c)):sorte1(c),sorte1=c=>rarita(c,Math.random(),((1+PERM.fortuna.passo*(S.perm.fortuna||0))*(1+effetto(S,'rari'))*pd(S,'rari')*(ram(S,'r4')?RAMO.trifoglio:1)-1)/PERM.fortuna.passo),figR=(z,c,r=0)=>ZONA_M[z]?figR(ZONA_M[z],6+c,r):img((z=='o'?`c${c}2`:z=='s'?'pe'+c:z=='f'?'fu'+c:'uo'+c)+(r?'r'+r:''),()=>figuraP(z,c,r));
const etichettaR=(r,x5)=>`${RARI[r].n} x${RARI[r].m}${x5?" · x5 !":''}`;
function scintille(x,y,r,n=6+r*4){for(let j=0;j<n;j++){const a=j/n*2*Math.PI;lancia1({x,y,vx:Math.cos(a)*(26+r*8),vy:Math.sin(a)*(22+r*6)-10,g:24,d:.7+r*.12,c:r==4?arcobaleno(j/n,.6):ALONI[r],s:j%2?2:1})}}
let codaR=[],mostraT=0;
function trovaR(z,c,r,v,mano){if(c>5&&LETTERA_M[z]){z=LETTERA_M[z];c-=6}if(!S.spR)raraPresa={z,c,r};const T=S.alb.r[z][c],nuovo=!T[r-1]++;let b=0;if(nuovo){b=Math.max(10,Math.round(resaR(S)*60*RARI[r].min));if(!S.runs&&S.house<12)b=Math.min(b,costoCasa(S));S.coins+=b;S.life+=b}
 if(mano||r>2||nuovo)suono(...[[784,1047],[659,880,1175],[659,880,1175,1568],[784,988,1319,1568,2093]][r-1]);
 if(nuovo||r>2){codaR.push({z,c,r,v,b,nuovo});if(codaR.length>3)codaR.splice(0,codaR.length-3);cartello()}if(nuovo){const k='r'+z+c+r;segnala(k);if(haAlbum(S)&&S.alb.visto)avvisoR(z,c,r);salva(true)}}
// la prima volta che nasce qualcosa di raro si spiega cos'è, una volta sola. Aspetta che il dito sia fermo; se nel frattempo è stato raccolto, si spiega lo stesso
const avvisoR=(z,c,r)=>messaggio(`Nouvelle rareté : ${nomeP(z,c)}. Touche ici : il y a un diamant !`,'r'+z+c+r); // coperto dalla finestra, si ripete alla chiusura
// nel primo podere le novità arrivano una alla volta e come avvisi da toccare: la finestra si vede solo se si vuole. pausa: da quando può arrivare la prossima
let pausaN=0;const calmaN=()=>prova||S.runs>0||Date.now()>=Math.max(pausaN,msgT),respiro=s=>{pausaN=Math.max(pausaN,Date.now()+(S.runs||s<30?s:120)*1e3)},svela=(t,o)=>{respiro(60);if(S.runs)return novita(o);messaggio(t,()=>novita(o));msgT=Date.now()+12e3};
let raraPresa=null;const NATO={o:["Plante rare !","Une plante spéciale a poussé !","il pousse une plante","Va la récolter !"],s:["Poisson rare !","Un poisson spécial a mordu !","il apparaît un poisson","Va le pêcher !"],p:["Œuf rare !","Il y a un œuf spécial !","il apparaît un œuf","Va le chercher !"],f:["Fruit rare !","Un fruit spécial a poussé !","il pousse un fruit","Va le chercher !"]};for(const z in LETTERA_M)NATO[LETTERA_M[z]]=NATO[z];
function passoRari(){const n=Date.now();if(S.spR||!calmaN()||S.guida||prova||!libero()||ev||lot||strisce.size||n-dito.t<700)return;
 const [L,z]={orto:[S.plots,'o'],stagno:[S.st.canne,'s'],pollaio:[S.po.nidi,'p'],frutteto:[S.fr.alberi,'f'],osservatorio:[[],'o']}[zona],p=L.find(q=>q&&q.r&&n>=q.e),q=p?p.c>5?{z:LETTERA_M[z],c:p.c-6,r:p.r}:{z,c:p.c,r:p.r}:raraPresa;if(!q)return;
 S.spR=1;raraPresa=null;salva(true);suono(523,659,784,1047);const [titolo,cosa,uno,vai]=NATO[q.z],g=el('div','rarita4');
 RARI.forEach((k,i)=>{if(!i)return;const e=el('div','r'+i+(i==q.r?' lei':''));e.append(icona(figuraP(q.z,q.c,i)),el('b','',k.n),el('span','',"vaut x"+k.m));g.append(e)});
 svela(`${cosa} Touche ici.`,{titolo,acqua:'st'.includes(q.z),foto:[[figuraP(q.z,q.c,0),3],[figuraP(q.z,q.c,q.r),5]],cosa,info:`De temps en temps, par hasard, ${uno} d'une autre couleur. La récolte se fait comme d'habitude, mais la vente rapporte bien plus :`,
  extra:[g,el('p','',"La première de chaque type t'offre des pièces et un diamant : elle est dans l'album, sous Raretés.")],poi:!p&&haAlbum(S)&&S.alb.visto?()=>avvisoR(q.z,q.c,q.r):null})}
// cartello che scende dall'alto: non si tocca e non ferma il gioco
function cartello(){if(mostraT||!codaR.length)return;const q=codaR.shift(),e=$('trovato'),t=el('div'),a=el('b','',RARI[q.r].n+'!'),d=q.nuovo?`Nouveau dans la collection : +${monT(q.b)}`:`Vaut x${RARI[q.r].m} : +${monT(q.v)}`;a.append(' ',el('span','',nomeP(q.z,q.c)));t.append(a,el('small','',d));
 e.replaceChildren(icona(figuraP(q.z,q.c,q.r)),t);e.className='r'+q.r;e.hidden=false;mostraT=setTimeout(()=>{e.hidden=true;mostraT=0;cartello()},q.r>2?3600:2800)}

// ---------- azioni
const semina=i=>{if(S.plots[i])return;const n=Date.now(),c=semeO();S.plots[i]={c,s:n,e:n+(c>5?durataI(S,c-6):durata(S,c))*(S.guida?.5:1)*1000/(1+effetto(S,'cresce')),r:sorteR(c%6)};if(zona=='orto'&&pronto){const [x,y]=centro(i);schizzo(x-7,y,['#8a5630','#ffe08a'],4,.5);schizzo(x+7,y,['#5d3418','#ffe08a'],4,.5)}};
const centro=i=>[21+i%4*34,Y0+(i/4|0)*23+13];
function suR(i,n,r,vr,x5){const e=su(i,r?'+'+num(vr):'+'+n,r?'cinque r'+r:x5?'cinque':'');if(e&&r){e.style.left=Math.max(r>2?24:15,Math.min(r>2?76:85,parseFloat(e.style.left)))+'%';e.dataset.t=etichettaR(r,x5);if(e.textContent.length>4)e.classList.add('lungo')}}
// miglioramenti nuovi dell'orto: u quanto vale un pezzo, q quanti ne sono usciti
let manoN=0,manoT=0,festaV=false;
function extraO(i,u,q,mano){const n=Date.now();let v=mano&&sceltoR(S,'o',1)?u*q*RAMO.mano:0;
 if(mano&&S.up.mano){const prima=manoN;manoN=n-manoT>PAUSA_MANO*1000?1:Math.min(SERIE_M,manoN+1);const piena=manoN==SERIE_M&&prima<manoN;manoT=n;v+=u*q*piuMano(S)*manoN/SERIE_M;if(zona=='orto'){const [x,y]=centro(i);if(piena)potere('mano','orto',x,y+9,32,20,`+${Math.round(100*piuMano(S))}%`,1)}}
 if(S.up.cas&&++S.cassa>=CASSA_N){S.cassa=0;const w=u*(multCas(S)-1);v+=w;if(zona=='orto'){const [x,y]=centro(i);potere('cas','orto',x,y+9,32,20,'+'+num(w),mano)}}
 S.st.cesto+=Math.round(v)}
// radici forti: la pianta rinasce già matura, ma solo se è la stessa che si sta coltivando
function ricresce(i,c,mano){if(!pRad(S)||c!=semeO()||S.plots[i]||Math.random()>=pRad(S))return;semina(i);const p=S.plots[i],m=p.e-Date.now();p.s-=m;p.e-=m;if(zona=='orto'){const [x,y]=centro(i);for(const q of [-6,0,6])lancia1({x:x+q,y,vx:q*2,vy:-34,g:40,d:.9,o:segno('foglia')});potere('rad','orto',x,y+9,32,20,'',mano)}}
function raccogli(i,mano){const p=S.plots[i];if(!p||p.g||Date.now()<p.e)return 0;if(p.c>5)return raccogliI(i,mano);const x5=Math.random()<PERM.cinque.passo*(S.perm.cinque||0),n=(Math.random()<doppioO(S)?2:1)*(x5?5:1),m=maestria(S,p.c),r=p.r||0,vr=r?Math.round(prezzo(S,p.c)*moltV('o',p.c)*n*RARI[r].m):0;if(r){S.st.cesto+=Math.max(0,Math.round(vr-prezzo(S,p.c)*moltV('o',p.c)*n));trovaR('o',p.c,r,vr,mano)}S.bag[p.c]+=n;S.cnt[p.c]+=n;segnaR('o',p.c,n);puntiF('o',p.c,n,mano);S.plots[i]=null;extraO(i,prezzo(S,p.c)*moltV('o',p.c),n,mano);ricresce(i,p.c,mano);suR(i,n,r,vr,x5);if(zona=='orto'){const [x,y]=centro(i),o=figR('o',p.c,r);if(r)scintille(x,y-4,r);schizzo(x,y,['#74c04a','#3f8f3a','#8a5630'],9);for(const v of x5?[-16,-8,0,8,16]:[-7,7])lancia1({x:x+v*(x5?.5:1),y:y-5,vx:v*(x5?2.2:1.5),vy:x5?-92+Math.abs(v):-66,g:120,d:x5?1.1:.75,o,giro:v>0?4:-4});
  if(x5)for(let j=0;j<10;j++){const a=j/5*Math.PI;lancia1({x,y:y-8,vx:Math.cos(a)*46,vy:Math.sin(a)*34-12,g:30,d:1,o:segno('stella')})}}if(maestria(S,p.c)>m){suono(523,659,784,1047);messaggio(`${COLTURE[p.c].n} : objectif atteint, ça vaut maintenant plus !`)}return n}
function vendi(auto){const v=valore();if(!quanti())return;if(S.guida&&!S.life){S.coins+=MANCIA;fluttua(50,centro(0)[1]*scala()-46,`Pourboire : +${MANCIA} pièces !`,'oro')}S.coins=Math.round((S.coins+v)*100)/100;S.life+=v;S.bag.fill(0);S.st.cesto=0;S.po.cesto=0;S.fr.cesto=0;if(!auto){monete();suono(880,1175);fluttua(50,$('campo').scrollTop+$('campo').clientHeight-60,'+'+monT(v),'oro')}}
function paga(c){if(S.coins<c)return false;S.coins-=c;return true}
function tocca(i){const p=S.plots[i];scossaZ[i]=Date.now();
 if(i>=S.plots.length){const c=costoZolla(S,S.plots.length);if(paga(c)){S.plots.push(null);manda(i,'z');{const [x,y]=centro(i);schizzo(x,y,['#8a5630','#b98248','#86bd48'],22,1.5)}suono(392,523,659);zolle();aggiorna();salva()}else{suono(160);messaggio(`Pièces manquantes pour la nouvelle parcelle : ${num(Math.ceil(c-S.coins))}.`)}return}
 if(p?.g){tiraG(i);return}
 // mani larghe, dall'albero d'oro: un tocco vale per tutta la fila
 const fila=sceltoR(S,'o',1)?[0,1,2,3].map(j=>i-i%4+j).filter(j=>j!=i&&j<S.plots.length):[];
 if(!p){semina(i);for(const j of fila)if(!S.plots[j])semina(j);manda(i,'z');suono(330);segnaDita(i,'s')}else if(Date.now()>=p.e){manda(i,'r',[p.c,p.r]);for(const j of fila)if(S.plots[j]&&!S.plots[j].g)raccogli(j,true);raccogli(i,true)>4?suono(587,784,988,1175,1568):suono(587,784);segnaDita(i,'r')}
 else if(!S.guida)messaggio(`${nomeO(p.c)} : à récolter dans ${dur((p.e-Date.now())/1000)}.`);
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
function apreG(mano){const G=S.mest.gi,k=G.c-6,n=pezziG(S,G.c),v=k<0?prezzo(S,G.c)*moltV('o',G.c)*n:Math.round(valoreI(S,k)*bonusM(S,'o',G.c,1))*n,m=k<0?maestria(S,G.c):maestriaI(S,k),[x,y]=centroG(G.i);S.mest.gi=null;for(const j of quattro(G.i))if(S.plots[j]?.g)S.plots[j]=null;
 if(k<0){S.bag[G.c]+=n;S.cnt[G.c]+=n;segnaR('o',G.c,n);puntiF('o',G.c,4,mano);S.mest.n[G.c]++}else{S.st.cesto+=v;S.inc.n[k]+=n;S.inc.cnt[k]+=n;puntiF('o',G.c,4,mano)}
 const dia=mano&&grado(S)>4&&Math.random()<DIA_G;if(dia)guadagnaGemme(1);else suono(392,523,659,784,1047);if(mano)vibra([20,40,30]);
 if(zona=='orto'){const o=figR('o',G.c,0);schizzo(x,y,['#74c04a','#3f8f3a','#8a5630','#ffd23f'],26,1.7);for(let j=0;j<12;j++)lancia1({x:x+caso(-14,14),y:y-6,vx:caso(-46,46),vy:caso(-105,-60),g:130,d:1.2,o,giro:caso(-6,6)});
  if(dia)lancia1({x,y:y-12,vy:-46,g:40,d:1.6,o:GEMMA.img()});const e=fluttua(x/1.44,(y-20)*scala(),'+'+num(n),'cinque');if(e)e.dataset.t="Géant !"}
 messaggio(`Légume géant (${(nomeO(G.c)).toLowerCase()}) : ${num(n)} d'un coup, pour ${monT(v)}`+(dia?", et il y avait un diamant dedans !":'!'));if((k<0?maestria(S,G.c):maestriaI(S,k))>m)suono(523,659,784,1047);salva(true);aggiorna()}
function passoMest(d){passoB(d);passoCov(d);passoCar(d);const M=S.mest,G=M.gi,n=Date.now();if(!grado(S)||S.guida)return;
 if(G){if(n>G.e+ASPETTA_G*1e3)apreG(false);return}
 if(zona!='orto'||!libero()||lot||col)return;
 if(M.nu){if(ev||nuK||colT||diaT||via_)return;M.nu=0;salva(true);suono(523,659,784,1047);novita(raccontaM());return}
 if(n-dito.t<45e3&&postiG().length)M.t+=Math.min(d,1);if(M.t>=ogniG(S)&&!strisce.size&&n-dito.t>500)nasceG()}
const MESTIERI={o:{n:"Maraîchage",g:ORTOLANO,pod:'campi',dei:"des champs",px:()=>crop(0,2)},s:{n:"Pêche",g:PESCATORE,pod:'fiume',dei:"de la rivière",px:()=>pesce(1)},p:{n:"Élevage",g:ALLEVATORE,pod:'aia',dei:'de la basse-cour',px:()=>pulcino()},f:{n:"Arboriculture",g:FRUTTICOLTORE,pod:'fiore',dei:"en fleurs",px:()=>frutta(4)}};
// colori e disegno grande di ogni mestiere
const CLM={o:'',s:' acq',p:' aia',f:' fio'},figM=(z,g)=>z=='o'?gigante(0,2):z=='s'?bancoP(g>2):z=='p'?pulcini3(g>2):alberoCarico(4);
const RACCONTI={p:{foto:g=>[[pulcino(0),5],[pulcino(g>2),6],[pulcino(0,1),5]],info:"De temps en temps, une poule se met à couver : touche-la et les poussins éclosent ! Ils courent de nid en nid en laissant des œufs : touche les nids pour les ramasser. Chaque ferme de la basse-cour augmente le grade, pour toujours."},f:{foto:()=>[[alberoCarico(4),2.6]],info:"De temps en temps, un arbre se remplit de fruits : secoue-le ! Touche-le plusieurs fois ou glisse le doigt de gauche à droite : plus tu vas vite, plus il en tombe. Chaque ferme en fleurs augmente le grade, pour toujours."}};
const raccontaZ=(z,prima)=>{const g=grado(S,z),K=MESTIERI[z],C=RACCONTI[z];return prima?{titolo:"Un nouveau métier !",foto:C.foto(g),cosa:K.n,info:C.info+(g>1?` Tu es déjà au grade ${g} !`:'')}:{titolo:`${K.n} : grade ${g} !`,foto:C.foto(g),cosa:K.g[g-1],info:"Le grade est à toi pour toujours, dans les autres fermes aussi."}};
const raccontaP=()=>{const g=grado(S,'s');return{titolo:g>1?`Pêche : grade ${g} !`:"Un nouveau métier !",acqua:true,foto:g>2?[[pesciolino(0),4],[pesciolino(1),6],[pesciolino(0),4]]:[[pesciolino(0),4],[pesciolino(0),6],[pesciolino(0),4]],cosa:g>1?PESCATORE[g-1]:"Pêche",info:g>1?"Le grade est à toi pour toujours, dans les autres fermes aussi.":"De temps en temps, un banc de poissons traverse l'étang et mord à toutes les cannes : touche le plus vite possible ! Chaque ferme de la rivière augmente le grade, pour toujours."}};
const raccontaM=()=>{const g=grado(S),px=gigante(g-1,2);return{titolo:g>1?`Maraîchage : grade ${g} !`:"Un nouveau métier !",foto:[[px,1.8]],cosa:g>1?ORTOLANO[g-1]:"Maraîchage",info:g>1?"Le grade est à toi pour toujours, dans les autres fermes aussi.":"De temps en temps, quatre parcelles se réunissent en un légume géant : touche-le plusieurs fois pour l'arracher. Chaque ferme des champs augmente le grade, pour toujours."}};
// il gigante in scena: riempie tutte e quattro le zolle, che diventano un'aiuola sola. Non sale oltre, così la fila sopra resta visibile
function figuraG(g,T){const G=S.mest.gi;if(!G)return;const [x,y]=centroG(G.i),q=Math.max(0,Math.min(1,(T-G.s)/(G.e-G.s))),s=q>=1?2:q>.7?3:q>.35?1:0,c=img(`gg${G.c}-${s}`,()=>gigante(G.c,s)),t=(T-colpoG)/260,B=y+15,su=calmo?0:G.q/COLPI_G*3,nata=(T-(G.s+(G.e-G.s)*[0,.35,1,.7][s]))/300,a=!calmo&&nata<1&&nata>=0?.7+.3*nata+Math.sin(nata*Math.PI)*.12:1;
 g.save();g.translate(x,B-su);if(!calmo)g.transform(1,0,t<1?Math.sin(t*14)*.22*(1-t):Math.sin(T/700)*.035,1,0,0);g.scale(a,a);g.drawImage(c,-(c.width>>1),-c.height);g.restore()}
function disegnaG(g,T){const G=S.mest.gi;if(!G)return;const [x,y]=centroG(G.i),q=(T-G.s)/(G.e-G.s);const secca=fase()==0;g.drawImage(img('aiuola'+secca,()=>aiuola(secca)),x-33,y-25);
 figuraG(g,T);if(q<1)barraTempo(g,x-31,y+13,62,q);else{barraTempo(g,x-31,y+13,62,G.q/COLPI_G,'pronto');if(!calmo)for(let j=0;j<5;j++){const l=(T/1000+j/5)%1,k=Math.floor(T/1000+j/5),X=Math.round(x-29+rnd(k,j+7)*58),Y=Math.round(y+10-l*33);g.globalAlpha=1-l;g.fillStyle='#fff3b8';g.fillRect(X-1,Y,3,1);g.fillRect(X,Y-1,1,3);g.globalAlpha=1}}}
// i mestieri si vedono tutti nella scheda in Prestigio; Casa e Stagno portano lì
const vaiMestieri=()=>{scelta.prest=1;prestigio()};
function vaiMest(x,z='o'){const g=grado(S,z),K=MESTIERI[z];if(!g)return;const b=el('button','vaidec vaimest'+CLM[z]),t=el('span');t.append(el('b','',K.n),el('small','',g<GRADI_MAX?`Métier, grade ${g} sur ${GRADI_MAX}`:"Métier, grade maximum"));b.append(icona(K.px()),t,el('i','',"Ouvrir"));b.onclick=()=>{suono(440,554);vaiMestieri()};x.append(b)}
const tacche=(g,nuova)=>{const b=el('div','mbarra');for(let i=0;i<GRADI_MAX;i++)b.append(el('i',i<g?i==g-1&&nuova?'si accesa':'si':''));return b};
// la scheda: i bonus presi con i poderi, tutti insieme, poi una carta per mestiere
const presiP=()=>Object.keys(CARATTERI).filter(k=>voltaP(S,k)),volteP=n=>n==1?"1 fois":n+" fois";
function schedaMest(x){x.append(pagina2("Bonus des fermes","pour toujours"));const L=presiP();
 if(!L.length)x.append(el('p','mvuoto',"Dès le deuxième prestige, chaque nouvelle ferme te donne un bonus au choix : il dure pour toujours et s'ajoute aux autres."));
 else{const c=el('div','mbon');for(const k of L){const e=el('div',k==S.pod.k?'qui':''),t=el('span');t.append(el('b','',suP(k,voltaP(S,k))),el('small','',k==S.pod.k?"Tu es ici, choisie "+volteP(voltaP(S,k)):"Choisie "+volteP(voltaP(S,k))));e.append(icona(paesaggio(k)),t);c.append(e)}x.append(c,el('p','mspiega',"Au prochain prestige, tu peux en ajouter un ou améliorer l'un d'eux."))}
 x.append(pagina2("Tes métiers","pour toujours"));
 for(const z in MESTIERI){const K=MESTIERI[z],g=grado(S,z);if(!g&&!cePod(S,K.pod))continue;const b=el('button','mcarta'+CLM[z]),h=el('div','mtesta'),d=el('div');d.append(el('b','',K.n),tacche(g));h.append(icona(g?figM(z,g):sagoma(figM(z,0),'#8f94bd')),d,el('span','mgrado',g?g<GRADI_MAX?`Grade ${g} sur ${GRADI_MAX}`:"Grade maximum":"À commencer"));b.append(h);
  const dl=el('div','mrighe');if(g)dl.append(el('small','',"Actuel"),el('span','',K.g[g-1]));if(g<GRADI_MAX)dl.append(el('small','poi',"Après"),el('span','',K.g[g]));b.append(dl);
  if(g<GRADI_MAX)b.append(el('p','',`Monte en grade en choisissant une ferme ${K.dei}.`));b.append(el('i','mvai',"Voir le parcours"));b.dataset.z=z;b.onclick=()=>{suono(440,554);mestiere(z)};x.append(b)}}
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
 const h=el('div','mhero'),d=el('div');d.append(el('b','',g?`Grade ${g}`:"À commencer"),el('small','',g<GRADI_MAX?`Un de plus à chaque ferme ${K.dei}`:"Tu sais tout !"),tacche(g));h.append(icona(z=='o'?gigante(S.unl-1,2):figM(z,g)),d);x.append(h);
 const p=el('p','mprox');x.append(p);if(g)righeF.push(()=>testo(p,z=='p'?haPollaio(S)?`Une couvée toutes les ${Math.round(ogniM(S,z)/60)} minutes environ, quand tu es au poulailler.`:"Les couvées arriveront quand tu auras le poulailler.":z=='f'?haFrutteto(S)?`Un arbre chargé toutes les ${Math.round(ogniM(S,z)/60)} minutes environ, quand tu es au verger.`:"Les arbres se rempliront quand tu auras le verger.":z=='s'?haStagno(S)?`Un banc toutes les ${ogniB(S)/60} minutes environ, quand tu pêches.`:"Les bancs passeront quand tu auras l'étang.":postiG().length||S.mest.gi?`Un géant toutes les ${Math.round(ogniG(S)/60)} minutes environ, quand tu travailles au potager.`:S.plots.length<6?"Il faut au moins 6 parcelles pour le premier géant.":"Le prochain géant attend quatre parcelles libres."));else p.textContent=`Au prestige, choisis une ferme ${K.dei} pour le premier grade.`;
 x.append(pagina2("Le parcours","pour toujours"));const l=el('ol','sentiero');l.append(disegnaSentiero(z,g));const T=TAPPE_M[z](S.unl-1);K.g.forEach((t,i)=>{const e=el('li',i<g?'si':i==g?'poi':''),n=el('div','tappa'),q=el('div','tcosa'),[px,et]=T[i];n.append(icona(px));if(et)n.append(el('i','',et));n.style.left=TAPPA_X(i)/1.6+'%';q.append(el('small','',i<g?`Grade ${i+1}, à toi`:i==g?`Grade ${i+1}, le prochain`:`Grade ${i+1}`),el('span','',t));e.append(n,q);l.append(e)});x.append(l);
 if(z!='o'){const B=S.mest[{s:'b',p:'bp',f:'bf'}[z]],[T,...N]={s:["Tes bancs","Passés","Poissons pris","Complets"],p:["Tes couvées","Écloses","Œufs pris","Complètes"],f:["Tes arbres chargés","Secoués","Fruits tombés","Vidés"]}[z];x.append(pagina2(T,"en tout"));const L=el('div','mban');for(const [t,n] of [[N[0],B.n],[N[1],B.p],[N[2],B.t]]){const e=el('div');e.append(el('b','',num(n)),el('small','',t));L.append(e)}x.append(L)}
 else{x.append(pagina2("Géants récoltés",num(S.mest.n.reduce((a,b)=>a+b,0))));const L=el('div','mgig');x.append(L);COLTURE.forEach((C,c)=>{const n=S.mest.n[c],e=el('div',n?'si':''),o=crop(c,2);e.append(icona(n?o:sagoma(o,'#b9a27c')),el('b','',n?num(n):'?'));e.setAttribute('aria-label',n?`${C.n}: ${n}`:"À récolter");L.append(e)})}
 bot(x,"Tous les métiers",vaiMestieri,'neutro largo mtutti')})}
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
 fluttua(x/1.44,(y-14)*scala(),(oro?"En or ! ":'')+'+'+num(v),oro?'oro':'');if(oro)suono(784,988,1319);else suono(420+B.presi*16);vibra(8);if(B.presi>=B.N)fineB();else aggiorna()}
function fineB(){const B=ban,M=S.mest,tutto=B.presi>=B.N;ban=null;M.ts=0;const n=Date.now();S.st.canne.forEach(p=>{if(p&&p.e<n&&p.e>B.nato)p.e=n}); // chi ha abboccato intanto si può ancora prendere al volo
 M.b.n++;M.b.p+=B.presi;if(tutto)M.b.t++;const dia=tutto&&grado(S,'s')>4&&Math.random()<DIA_G;if(dia)guadagnaGemme(1);else if(tutto)suono(523,659,784,1047,1319);
 if(tutto&&zona=='stagno')for(let j=0;j<14;j++)lancia1({x:72+caso(-40,40),y:135,vx:caso(-20,20),vy:caso(-70,-35),g:70,d:1.2,o:segno('stella')});
 if(B.presi)messaggio(`${tutto?"Banc complet attrapé":"Le banc est parti"}: ${B.presi} ${B.presi==1?'poisson':'poissons'}, ${monT(B.v)}${dia?" et un diamant":''}\u00a0!`);else if(zona=='stagno')messaggio("Le banc est parti. Il reviendra !");salva(true);aggiorna()}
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
 fluttua(x/1.44,(y-18)*scala(),(d?"En or ! ":'')+'+'+num(v),d?'oro':'');if(d)suono(784,988,1319);else suono(420+C.presi*14,520+C.presi*14);vibra(8);fattore.posa='r';fattore.fino=Date.now()+500;o.length=0;if(C.presi>=C.N)fineCov();else aggiorna()}
// fine comune ai due mestieri: conti, diamante del quinto grado, messaggio
function chiudiM(z,E,tutto,bene,male,pezzo){const B=S.mest['b'+z];B.n++;B.p+=E.presi;if(tutto)B.t++;const dia=tutto&&grado(S,z)>4&&Math.random()<DIA_G;if(dia)guadagnaGemme(1);else if(tutto)suono(523,659,784,1047,1319);
 if(tutto)for(let j=0;j<14;j++)lancia1({x:72+caso(-40,40),y:145,vx:caso(-20,20),vy:caso(-70,-35),g:70,d:1.2,o:segno('stella')});
 messaggio(E.presi?`${tutto?bene:male}: ${E.presi} ${pezzo[+(E.presi!=1)]}, ${monT(E.v)}${dia?" et un diamant":''}\u00a0!`:male+". À bientôt !");salva(true);aggiorna()}
function fineCov(){const C=covata;covata=null;S.mest.tp=0;for(const p of C.P){const [x,y]=doveP(p,Date.now());schizzo(x,y,['#ffef8a','#fff6c2'],4,.7)}chiudiM('p',C,C.presi>=C.N,"Tous les œufs ramassés","Les poussins retournent près de la poule",['œuf','œufs'])}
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
function fineCar(){const C=carico,tutto=C.presi>=C.N,api=tutto&&grado(S,'f')>2;carico=null;S.mest.tf=0;if(api)S.fr.volo=Math.max(S.fr.volo,voloApi(S));chiudiM('f',C,tutto,api?"Arbre vidé, et les abeilles s'envolent":"Arbre vidé","L'arbre se repose",['fruit','fruits'])}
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
setInterval(musica,300);suDoc('visibilitychange',musica);

// ---------- messaggi
let msg='',msgT=0,msgK=null;const messaggio=(t,k=null)=>{msg=t;msgK=k;msgT=Date.now()+(k?7000:3200);aiuto();const A=$('aiuto');if(!calmo&&!A.dataset.g){A.classList.remove('spunta');void A.offsetWidth;A.classList.add('spunta')}}; // k: la novità della bacheca di cui parla, si apre toccando il messaggio
$('aiuto').onclick=()=>{if(msgK&&Date.now()<msgT){msgT=0;suono(440,554);typeof msgK=='function'?msgK():apriAlbum(msgK)}};
// quanto manca al prossimo acquisto: la scritta e la barra dietro
let metaQ=null;const suDi=c=>{metaQ=Math.max(0,Math.min(1,S.coins/c));return`${num(S.coins)} / ${num(c)}`};
// nel primo podere: se l'obiettivo è lontano si consiglia prima una spesa piccola, e si ricorda di vendere quando basta
function consiglio(){const p=S.plots.length,z=p<bz.length?costoZolla(S,p):1/0,k=S.unl<3?sbloccoZ(S,COLTURE[S.unl]):!S.up.racc||!S.up.semi?costoMig(S,S.up.racc?'semi':'racc'):S.house<12?costoCasa(S):0,c=S.sel,m=c<S.unl?costoLiv(S,c):1/0,meta=p<3||z<=k/2?z:k;
 if(S.coins<meta&&quanti()&&S.coins+valore()>=meta)return"Vends la récolte : elle suffit pour ton prochain achat !";
 if(p<3||S.coins>=k)return'';
 if(z<=k/2)return S.coins>=z?"Tu peux acheter une parcelle : touche le panneau.":`Prochaine parcelle : ${suDi(z)} pièces`;
 return m<=k/4&&S.coins>=m?`Tu peux améliorer : ${COLTURE[c].n} ! Touche Améliorer.`:''}
function aiuto(){let t=msg;metaQ=null;if(Date.now()>msgT){if(S.guida)t=passoGuida().t;else if(ban)t=aiutoSt();else if(covata)t=aiutoPo();else if(carico)t=aiutoFr();else if(colT)t=colT;else if(nuT)t=nuT;else if(zona=='orto'&&S.mest.gi)t=Date.now()<S.mest.gi.e?`Un légume géant arrive : ${nomeO(S.mest.gi.c)} !`:`Un légume géant (${(nomeO(S.mest.gi.c)).toLowerCase()}) ! Touche plusieurs fois pour tirer.`;else if(diaT)t=diaT;else if(spinta)t=spinta.t;else if(zona=='stagno')t=aiutoSt();else if(zona=='pollaio')t=aiutoPo();else if(zona=='frutteto')t=aiutoFr();else if(zona=='osservatorio')t=aiutoOs();else{const p=S.plots,n=Date.now(),z=costoZolla(S,p.length),cs=S.life&&!S.runs&&S.house<12?consiglio():'';
 if(!S.life&&!quanti())t=p[0]?(n>=p[0].e?"C'est prêt ! Touche la parcelle pour récolter.":"La carotte pousse : encore quelques secondes..."):"Touche la parcelle pour semer.";
 else if(!S.life)t="Maintenant, vends ta récolte, en bas.";
 else if(cs)t=cs;
 else if(p.length<3)t=S.coins>=z?"Tu peux acheter une parcelle : touche le panneau.":`Prochaine parcelle : ${suDi(z)} pièces`;
 else if(S.unl<3){const c=COLTURE[S.unl];t=S.coins>=sbloccoZ(S,c)?`Tu peux débloquer : ${c.n} ! Touche la graine en bas.`:`Prochaine graine, ${c.n} : ${suDi(sbloccoZ(S,c))}`}
 else if(!S.runs&&S.house<7&&(!S.up.racc||!S.up.semi)){const [k,n]=S.up.racc?['semi',"Lapin qui sème tout seul"]:['racc',"Marmotte qui récolte toute seule"],c=costoMig(S,k);t=S.coins>=c?"Tu peux avoir une aide : touche Améliorer !":`${n}: ${suDi(c)}`}
 else if(S.house<12){const c=RIPARAZIONI[S.house],k=costoCasa(S);t=S.coins>=k?`Tu as de quoi : ${c[0].toLowerCase()} !`:`${c[0]}: ${suDi(k)}`}
 else t="La maison est terminée ! Touche Prestige pour repartir en plus fort."}}
 if($('aiuto').textContent!=t)$('aiuto').textContent=t;const A=$('aiuto'),vivo=Date.now()<msgT;A.classList.toggle('tocca',!!msgK&&vivo);A.classList.toggle('cartel',vivo);A.classList.toggle('meta',!vivo&&metaQ!=null);if(metaQ!=null)A.style.setProperty('--p',Math.floor(metaQ*100)+'%')}
function fluttua(x,y,t,c=''){const e=el('span','su '+c,t);const grande=c.startsWith('cinque');if(grande)e.dataset.t='x5!';e.style.left=x+'%';e.style.top=y+'px';$('scena').append(e);setTimeout(()=>e.remove(),c=='piccolo'?1400:grande?1600:900);return e}
// ---------- effetti speciali dei miglioramenti: il disegnino accanto alla solita scritta che sale, e quattro angolini sul punto giusto se lo fa chi gioca.
// k: miglioramento; z,x,y: dove (y: la base del punto); w,h: quanto è grande; t: quanto ha reso, anche vuoto; mano: niente angolini per gli aiutanti
const POTERI={rad:"Racines solides : la plante a repoussé déjà mûre !",cas:"Cageot de choix : cette récolte vaut bien plus !",mano:"Main experte : tant que tu continues, tout vaut plus !",amo:"Hameçon double : deux poissons d'un coup !",past:"Amorçage : ici, les poissons mordent plus tôt !",rich:"Appel du lac : un géant qui vaut encore plus !",nidi:"Nids douillets : plus d'œufs dans le même nid !",gem:"Œufs jumeaux : un œuf de plus !",gallo:"Le coq chante : un œuf de chaque poule !",arnia:"Grande ruche : plus de miel et des vols plus longs !",rif:"Seconde floraison : encore des fruits tout de suite !",fiore:"Arbre en fleurs : la prochaine récolte vaut x5 !"};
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
// la scena è fatta di piani: prima il fondo col suo velo e le sue luci, poi, sopra, chi sta davanti. Così finestre, lanterne e addobbi accesi restano sempre dietro a personaggi, animali e piante
let telaP=null;
function velo(g,L,H){const [r,v,b,a]=L.velo;if(!a)return;g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(${r|0},${v|0},${b|0},${a})`;g.fillRect(0,0,144,H);g.globalCompositeOperation='source-over'}
function strato(g,L,H,f,accendi){if(!L.velo[3]){f(g);return}const c=telaP??=el('canvas'),q=c.getContext('2d');if(c.width!=cv.width||c.height!=cv.height){c.width=cv.width;c.height=cv.height}
 const k=cv.width/144;q.setTransform(k,0,0,k,0,0);q.clearRect(0,0,144,H);q.imageSmoothingEnabled=false;f(q);velo(q,L,H);accendi?.(q);g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(c,0,0);g.restore()}
function finestre(g,L){const a=Math.max(0,(L.notte-.3)/.7);if(!a)return;
 const vx=(x,y,w,h)=>{g.fillStyle=`rgba(255,205,90,${.16*a})`;g.globalCompositeOperation='source-atop';g.fillRect(x-4,y-4,w+8,h+8);g.fillRect(x-2,y-2,w+4,h+4);g.globalCompositeOperation='source-over'};
 if(S.house>2){const s=S.house>4?0:1;for(const x of [16,47]){const X=4+x+s,Y=40-TAGLIO+49;vx(X+1,Y+1,9,9);g.fillStyle=`rgba(255,217,102,${.92*a})`;for(const i of [1,6])for(const j of [1,6])g.fillRect(X+i,Y+j,4,j==1?4:4)}}
 if(S.house>11){vx(72,89,6,6);g.fillStyle=`rgba(255,217,102,${.92*a})`;g.fillRect(72,89,6,6)}}
// le piante mature restano ben visibili al buio
function piante(g,T,L){const a=Math.max(0,(L.notte-.3)/.7);if(!a)return;
 g.globalAlpha=.7*a;S.plots.forEach((p,i)=>{if(!p||p.g||T<p.e)return;const x=5+i%4*34,y=Y0+(i/4|0)*23,c=figR('o',p.c,p.r),b=!calmo&&Math.floor(T/250+i)%3==0?1:0;
  for(const m of [8,24])g.drawImage(c,x+m-(c.width>>1),y+15-c.height-b)});if(S.mest.gi&&T>=S.mest.gi.e)figuraG(g,T);g.globalAlpha=1}
function lucciole(g,T,L,H){const a=Math.max(0,(L.notte-.3)/.7);if(a&&!calmo)for(let i=0;i<9;i++){const v=Math.sin(T/900+i*2.1);if(v<0)continue;const x=(rnd(i,5)*144+Math.sin(T/2300+i)*14+144)%144,y=98+rnd(i,6)*(H-104)+Math.cos(T/1700+i*3)*6;g.fillStyle=`rgba(230,255,120,${.2*v*a})`;g.fillRect(Math.round(x)-1,Math.round(y)-1,3,3);g.fillStyle=`rgba(244,255,170,${v*a})`;g.fillRect(Math.round(x),Math.round(y),1,1)}}
let scrOra='';function orologio(){const h=orario()*24+6,gg=Math.floor(h/24)+1,m=Math.floor(h%1*6)*10,t=`Jour ${gg}, ${String(Math.floor(h%24)).padStart(2,'0')}:${String(m).padStart(2,'0')}`;if(t!=scrOra)$('ora').textContent=scrOra=t}

// ---------- scena
const TAGLIO=6,Y0=122-TAGLIO,cv=$('cv');
const righe=()=>Math.min(6,Math.max(3,(S.plots.length/4|0)+2)),alt=()=>Y0+righe()*23+4,scala=()=>$('scena').clientWidth/144;
const cache={},img=(k,f)=>(cache[k]??=f().img());
// il contadino segue i tocchi: è solo scena, semina e raccolta restano immediate
const CASA={x:92,y:86-TAGLIO},om={...CASA,sin:false,coda:[],fa:null,da:0,ozio:0,ora:0};
// se accanto alla casa c'è una decorazione, si mette subito dopo
// dove aspetta chi coltiva: a lato della casa, mai sopra a decorazioni, carro, visitatori o oggetti di stagione. Fra due decorazioni sta nel mezzo, se c'è posto; altrimenti, o con carro e decorazione insieme, sta contro la parete accanto alla porta, senza coprire il pane sul davanzale
const casaOm=()=>{const P=S.dec.posti,k=P['orto-casa'],a=P['orto-alberi'],L=S.house>11,muro=L?44:ricV(1)?24:45;if(S.car.resta>0)return k||ricV(1)||!L&&SGOMBRO.orto&&(FST>=0||STG=='inverno'||STG=='autunno')?muro:72;const fine=k&&postoD(S,'orto',k)[0]+img('de'+k+0,()=>figD(k,0)).width;if(k&&a&&(L||a=='fieno'||S.house<5)){const da=postoD(S,'orto',a)[0];return da-fine<25?muro:Math.round((fine+da)/2)-15}if(a=='fieno'&&!L)return 82;if(SGOMBRO.orto&&(FST>=0||STG=='inverno'||STG=='autunno'))return L?87:S.house<2?103:95;return k?Math.max(CASA.x,Math.min(110,fine-2)):CASA.x};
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
const bordo=(k,i)=>({x:k=='racc'?Math.max(7,3+i%4*34):k=='talpa'?21+i%4*34:Math.min(136,39+i%4*34),y:Math.min(alt()-3,Y0+(i/4|0)*23+(k=='talpa'?24:20))}),bestie={racc:{r:0,...bordo('racc',0)},semi:{r:0,...bordo('semi',0)},talpa:{r:0,...bordo('talpa',0)}};
// mentre si tocca l'orto, chi non ha da fare aspetta sotto l'ultima fila
const scansati=k=>{const N=S.plots.length;return{x:k=='racc'?(N%4?10:46):k=='talpa'?(N%4?46:90):134,y:Math.min(alt()-3,Y0+Math.ceil(N/4)*23+19)}};
const pronta=(k,i,n)=>{const p=S.plots[i];return k=='racc'?!!p&&!p.g&&n>=p.e:!p||k=='talpa'&&!p.g&&n>=p.e};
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
const conta={racc:0,semi:0,talpa:0},gesto=(b,m)=>Math.min(m,(b.o||9)*350),corsa=b=>Math.max(1,1.4/(b.o||9)); // durata del gesto e velocità, secondo il passo dell'aiutante
// aiutanti a riposo: li ferma e li richiama chi gioca, uno alla volta, in Migliora. A gioco chiuso lavorano comunque
const SQUADRE={orto:['racc','semi','talpa'],stagno:['lontra','rana','papera'],pollaio:['cane','maiale','pecora'],frutteto:['scoia','orso','procione'],osservatorio:[]};
const squadra=z=>{const u={orto:S.up,stagno:S.st.up,pollaio:S.po.up,frutteto:S.fr.up}[z];return SQUADRE[z].filter(k=>u[k])};
// il terzo aiutante dà una mano agli altri: fa i loro gesti ma non raccoglie, e si ferma quando si fermano loro
const livA=(k,u)=>k in TERZI&&u[k]?Math.max(...TERZI[k].con.map(a=>u[a])):u[k];
function riposa(k,b,C){if(!(k in TERZI?TERZI[k].con.every(a=>S.pau[a]):S.pau[k])){b.pau=false;return false}b.pau=true;b.i=null;b.fatto=false;b.lav=0;C[k]=0;return true}
function turno(k,n,d){const l=livA(k,S.up);if(!l||riposa(k,bestie[k],conta))return;const o=passoAiuto(S,l,'o')/spintaA(S,zona=='orto'),b=bestie[k],N=S.plots.length;b.o=o;conta[k]+=d;
 const cerca=t=>piuVicino(b,N,i=>pronta(k,i,t),centro,'orto');
 if(conta[k]>=o){let q=Math.min(8,Math.floor(conta[k]/o));conta[k]=q>7?0:conta[k]%o;
  while(q--){const i=b.i!=null&&!b.fatto&&b.i<N&&pronta(k,b.i,n)?b.i:cerca(n);if(i<0){b.i=null;return}const c=S.plots[i]?.c;if(k=='racc')raccogli(i);else if(k=='semi')semina(i);compiuto(k,i,c);b.att=Date.now()}}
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
 if(posa=='lavoro'){if(k!='semi'&&b.c!=null){const c=img(`c${b.c}2`,()=>crop(b.c,2));g.drawImage(c,x-(c.width>>1),y-o.height+3-c.height)}
  else if(k!='racc'){g.fillStyle='#ffe08a';const e=(b.lav-T)/600;for(let j=0;j<3;j++)g.fillRect(x+6+j*2,y-1-Math.round(Math.abs(Math.sin((e+j*.2)*5))*4),1,1)}}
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
 talpa:k=>{for(const s of [0,.13,.26])fischio(420*k,560*k,s,.07,'triangle',.11)}, // tre squittii bassi
 papera:k=>{for(const s of [0,.2]){fischio(520*k,360*k,s,.12,'sawtooth',.05);fischio(1040*k,700*k,s,.1,'square',.02)}}, // qua qua
 pecora:k=>{for(let i=0;i<6;i++)fischio((430-i%2*45)*k,(415-i%2*45)*k,i*.07,.075,'sawtooth',.05)}, // beee
 procione:k=>{for(let i=0;i<6;i++)fischio((700+i%2*260)*k,(860+i%2*200)*k,i*.055,.045,'triangle',.1)}, // chiacchiericcio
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
const FRASI=["Belle journée !","Quelle belle terre !","Un pas après l'autre !","Au travail !","Jour de récolte !"],FRASI_ST=["Chut, ça mord !","Quel calme !","Jour de pêche !","Quelle belle eau !"];
let albero=0,astro=null,nubi=[],ultimaFrase=-1,scossaZ={},pioggia=null;
const fumetto=(x,y,t)=>fluttua(Math.max(16,Math.min(84,x/1.44)),Math.max(20,y*scala()-22),t,'piccolo');
function coccola(k,b){const T=Date.now();if(T-(b.gioia||0)<250)return;b.gioia=T;verso(k);S.alb.cocc++;b.segno=!b.segno;lancia1({x:b.x,y:b.y-(k=='semi'?25:21),vy:-7,d:.9,sempre:true,o:segno(b.segno?'cuore':'punto')})}
// quanto salta un animale appena coccolato
const gioia=(b,T)=>{const q=(T-(b.gioia||0))/750;return q<1&&!calmo?Math.round(Math.abs(Math.sin(q*Math.PI*2.5))*8*(1-q)):0};
function toccaScena(x,y,ferma,su){if(zona=='osservatorio'){toccaOs(x,y);return}const T=Date.now(),st=zona!='orto',po=zona=='pollaio',fr=zona=='frutteto',tra=(X,Y,w,h)=>Math.abs(x-X)<=w&&Math.abs(y-Y)<=h;
 // in movimento gli animali non si possono toccare: il tocco va a quello che c'è sotto. Da fermi reagiscono,
 // ma se la zolla è da seminare o raccogliere (o la canna da usare) quella viene prima, e chi lavora in fretta non li disturba
 const m=su?(fr?bal:po?bn:st?bc:bz).findIndex(q=>q[0]==su):-1,posto=(fr?S.fr.alberi:po?S.po.nidi:st?S.st.canne:S.plots)[m],utile=!!su&&!(posto&&T<posto.e),lavora=dito.z==zona&&T-dito.t<1200;
 for(const k of fr?['procione','orso','scoia','regina']:po?['pecora','maiale','cane','gatto']:st?['papera','rana','lontra','tarta']:['talpa','semi','racc','riccio']){const sp=k in SPECIALI,b=(sp?bestieG:fr?bestieFr:po?bestiePo:st?bestieSt:bestie)[k];if((sp?S.perm:fr?S.fr.up:po?S.po.up:st?S.st.up:S.up)[k]&&b&&tra(b.x,b.y-7,su?10:13,su?12:14)){if(T-(b.mosso||0)<150||lavora)continue;if(su&&!utile)ferma();coccola(k,b);if(!su)return;break}}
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
$('scena').addEventListener('click',e=>{if(!e.detail||e.target.closest('#vie,#evento,#bcolosso,#bmerc,#bvis,#besci,#menu,#bmet'))return;const r=cv.getBoundingClientRect(),su=e.target.closest('#zolle button,#canne button,#nidi button,#alberi button');const X=(e.clientX-r.left)/r.width*144,Y=(e.clientY-r.top)/r.width*144;if(e.target.id=='bcasa2'){if(S.guida||Math.abs(X-om.x-15)>10||Math.abs(Y-om.y-15)>17)return;e.stopPropagation()} // chi coltiva passa davanti alla casa: il tocco è suo
 toccaScena(X,Y,()=>{e.stopPropagation();e.preventDefault()},su)},true);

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
suDoc('visibilitychange',()=>{if(document.hidden&&fru){fru.l=-1;fru.u.gain.setTargetAtTime(0,ac.currentTime,.05)}});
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
 decora(g,'orto',T,'collina');g.drawImage(img('h'+S.house,()=>house(S.house)),4,40-TAGLIO);paneV(g,T);decora(g,'orto',T);festaS(g,T);velo(g,L,H);finestre(g,L);accese(g,L);
 strato(g,L,H,g=>{carroM(g,T);visitatore(g,T,'orto');
 for(let i=0;i<righe()*4;i++){const x=5+i%4*34,y=Y0+(i/4|0)*23;
  if(i>=S.plots.length){g.drawImage(img('wd',()=>ricolora(Object.assign(new Px(weed.w,weed.h),{a:[...weed.a]}),TINTE[STG])),x+3,y+7);if(i>S.plots.length)i%2?g.drawImage(img('rk',()=>rock),x+15,y+6):g.drawImage(img('st',()=>stump),x+16,y+4);continue}
  const p=S.plots[i];g.drawImage(img('t'+(f==0)+!!p,()=>tile(f==0,!!p)),x,y);if(!p||p.g)continue;
  const q=T>=p.e?1:Math.max(0,(T-p.s)/(p.e-p.s)),s=q>=1?2:q>.7?3:q>.35?1:0,rr=s==2?p.r||0:0,c=rr?figR('o',p.c,rr):img(`c${p.c}${s}`,()=>crop(p.c,s)),b=q>=1&&!calmo&&Math.floor(T/250+i)%3==0?1:0,nata=p.s+(p.e-p.s)*[0,.35,1,.7][s];
  pianta(g,c,x+8,y+15-b,i,T,nata);pianta(g,c,x+24,y+15-b,i,T,nata+70);
  if(q>=1&&!calmo){const l=(T/900+i*.37)%1;if(l<.3){const X=x+5+rnd(i,Math.floor(T/900+i*.37)%50)*22|0,Y=y+2+rnd(i+9,Math.floor(T/900+i*.37)%50)*9|0,z=l>.08&&l<.22;g.fillStyle='#fffbd0';g.fillRect(X,Y,1,1);if(z){g.fillRect(X-1,Y,3,1);g.fillRect(X,Y-1,1,3)}}}
  if(p.r&&q>.7&&!calmo)for(let j=0;j<1+p.r;j++){const l=(T/800+j/(1+p.r)+i*.2)%1,k=Math.floor(T/800+j/(1+p.r)+i*.2);g.fillStyle=p.r==4?arcobaleno(rnd(k,j),.7):ALONI[p.r];g.globalAlpha=1-l;g.fillRect(Math.round(x+3+rnd(k,j+20)*26),Math.round(y+13-l*15),l<.5?2:1,l<.5?2:1);g.globalAlpha=1} // qualcosa di speciale sta crescendo
  if(p.c>5&&!calmo)for(let j=0;j<4;j++){const l=(T/1100+j/4+i*.2)%1,k=Math.floor(T/1100+j/4+i*.2),X=Math.round(x+3+rnd(k,j+31)*26),Y=Math.round(y+12-l*17);g.globalAlpha=1-l;g.fillStyle=j%2?'#fff3b8':'#a4f08a';g.fillRect(X,Y,1,1);if(l<.55){g.fillRect(X-1,Y,3,1);g.fillRect(X,Y-1,1,3)}g.globalAlpha=1}
  if(q<1)barraTempo(g,x+1,y+15,30,q)}
 disegnaG(g,T)},g=>piante(g,T,L));
 strato(g,L,H,g=>{bestiola('racc',g,T);bestiola('semi',g,T);bestiola('talpa',g,T);animaleInScena(g,T);contadino(g,T,f,t)});
 lucciole(g,T,L,H);sfarfalla(g,T,L);disegnaSorpresa(g,T);particelle(g,T);if(!calmo)uccelli(g,T,L);dietro(g,T,L,f);meteoScena(g,T,L,H);orologio();
 const st=tinta(['#a9a050','#86bd48','#6cc244'][f]);$('campo').style.background=mix(st,'#'+L.velo.slice(0,3).map(v=>(v|0).toString(16).padStart(2,'0')).join(''),L.velo[3])}
// bottoni trasparenti sopra le zolle
let bz=[];
function zolle(){$('bcasa2').hidden=$('zolle').hidden=$('semi').hidden=zona!='orto';$('canne').hidden=$('pesci').hidden=zona!='stagno';$('nidi').hidden=$('galline').hidden=zona!='pollaio';$('alberi').hidden=$('frutti').hidden=zona!='frutteto';$('cieli').hidden=$('bcasa').hidden=zona=='osservatorio';$('cieli').hidden=zona!='osservatorio';classe($('azioni'),zona=='osservatorio'?'oss':'');testo($('bmig'),zona=='osservatorio'?S.oss.n<6?"Construire":"Observatoire":"Améliorer");if(zona=='osservatorio')return;if(zona=='stagno'){canne();return}if(zona=='pollaio'){nidi();return}if(zona=='frutteto'){alberi();return}
 const n=righe()*4,H=alt();$('zolle').textContent='';bz=[];
 Object.assign($('bcasa2').style,{top:36/H*100+'%',height:74/H*100+'%'});
 for(let i=0;i<Math.min(n,S.plots.length+1,MAXZOLLE);i++){const b=el('button');b.id='z'+i;Object.assign(b.style,{left:(4+i%4*34)/1.44+'%',width:34/1.44+'%',top:(Y0-1+(i/4|0)*23)/H*100+'%',height:23/H*100+'%'});const s=el('span');b.append(s);b.onclick=()=>tocca(i);$('zolle').append(b);bz.push([b,s])}}

// ---------- barra in basso
const icona=(px,h)=>{const o=px.img(),c=el('canvas');c.width=o.width;c.height=o.height;c.getContext('2d').drawImage(o,0,0);c.setAttribute('aria-hidden','true');return c};
// carta di un prodotto: figura, prezzo, tempo. Uguale per ortaggi, pesci e galline
function vesti(b,t){const f=el('div','fig'),v=el('span','val');f.append(b.querySelector('canvas'),el('i'));v.append(icona(COIN),el('b'));t.className='tmp';b.prepend(f,v)}
const tondoC=v=>v<1e3?Math.round(v*100)/100:Math.round(v); // sopra le mille monete niente mezzi: il prezzo deve stare nella carta
function carte(z,lista,L,unl,sel,tempo,prezzo,verbo,cosa){lista.forEach(([b,t],i)=>{const o=i<unl,pros=i==unl,m=o?moltM(S,z,i):1,k=sbloccoZ(S,L[i]),v=b.children[1].lastChild,r=S.mom?Math.max(0,S.mom.f-S.gioco):0;
 classe(b,o?m>1?'mom':'':pros?S.coins>=k?'pross ok':'pross':'chiuso');testo(v,o?num(tondoC(prezzo(i)*m*valeP(S,z,i))):pros?num(k):'?');testo(t,m>1?`${Math.floor(r/60)}:${String(Math.floor(r%60)).padStart(2,'0')}`:o?tempo(i):pros?S.coins>=k?"Ouvrir":Math.floor(S.coins/k*100)+'%':'');
 const w=m>1?r/MOMENTO:pros?Math.min(1,S.coins/k):0;b.firstChild.lastChild.style.width=Math.round(w*100)+'%';
 b.setAttribute('aria-pressed',sel==i);const a=o?`${L[i].n}, ${verbo} en ${tempo(i)}, vaut ${monT(tondoC(prezzo(i)*m*valeP(S,z,i)))}`+(m>1?`, produit du moment x${num(m)}`:''):pros?`Débloquer ${L[i].n} : ${monT(k)}`:cosa;if(b.ariaLabel!=a)b.ariaLabel=a;
 const e=b.querySelector('.momento');if(e){e.hidden=m==1;testo(e,'x'+num(m))}})}
let bs=[];COLTURE.forEach((c,i)=>{const b=el('button');b.id='s'+i;const t=el('span');b.append(icona(crop(i,2)),t);vesti(b,t);b.onclick=()=>{if(i<S.unl){S.sel=i;basta();suono(440)}else if(i==S.unl&&paga(sbloccoZ(S,c))){S.unl++;S.sel=i;basta();suono(392,523,659,784);salva();festeggia(i)}else{suono(160);messaggio(i==S.unl?`${c.n} : se débloque avec ${monT(sbloccoZ(S,c))}.`:"Débloque d'abord la graine précédente.")}aggiorna()};$('semi').append(b);bs.push([b,t])});
const testo=(e,t)=>{if(e.textContent!=t)e.textContent=t},classe=(e,c)=>{if(e.className!=c)e.className=c};
const FIGURE_Z={orto:()=>crop(0,2),stagno:()=>pesce(1),pollaio:()=>gallina(0),frutteto:()=>frutta(4),osservatorio:()=>teleI()};
function aggiorna(){if(zona=='stagno'&&!haStagno(S)||zona=='pollaio'&&!haPollaio(S)||zona=='frutteto'&&!haFrutteto(S)||zona=='osservatorio'&&!haOss(S))cambia('orto');
 testo($('coins'),num(S.coins));classe($('nome'),S.name.length>10?'lungo2':S.name.length>7?'lungo':'');testo($('gemme'),num(S.gemme));$('bgemme').ariaLabel=`Diamants : ${S.gemme}. Ouvrir`;$('bonus').hidden=!(S.doppio>0);testo($('bonus'),`Gains x2 : ${Math.floor(S.doppio/60)}:${String(Math.floor(S.doppio%60)).padStart(2,'0')}`);testo($('nome'),S.name);
 carte('o',bs,COLTURE,S.unl,sceltoI(S)==null?S.sel:-1,fascia,i=>prezzo(S,i),'pousse',"Graine verrouillée");carteM('o');
 const q=quanti(),auto=haCarretto(S);classe($('bvendi'),auto?'auto':'');if(auto){$('bvendi').disabled=true;if(!$('bvendi').firstElementChild)$('bvendi').replaceChildren(icona(iconaPot('carro')),el('span','',"Vente auto"))}else{$('bvendi').disabled=!q;testo($('bvendi'),q?`Vendre +${num(valore())}`:"Vendre")}
 const inOs=zona=='osservatorio',tre=!inOs&&haPollaio(S),qua=!inOs&&haFrutteto(S),altre=inOs?[primaZ]:['orto','stagno',...(tre?['pollaio']:[]),...(qua?['frutteto']:[])].filter(z=>z!=zona),NOMI={orto:"Potager",stagno:"Étang",pollaio:"Poulailler",frutteto:"Verger"};classe($('vie'),qua?'qua':tre?'tre':'');
 [$('bzona'),$('bzona2'),$('bzona3')].forEach((b,i)=>{const z=altre[i];b.hidden=!haStagno(S)&&!inOs||!z;if(!z)return;if(!qua&&b.dataset.f){delete b.dataset.f;b.textContent=''}b.dataset.z=z;b.toggleAttribute('data-ombra',!!col&&z=='stagno');b.toggleAttribute('data-stella',!!S.mom&&{o:'orto',s:'stagno',p:'pollaio',f:'frutteto'}[S.mom.z]==z);if(qua){if(b.dataset.f!=z){b.dataset.f=z;b.replaceChildren(icona(FIGURE_Z[z]()))}}else testo(b,inOs?"À la ferme":tre?NOMI[z]:z=='stagno'?"Aller à l'étang":"Retour au potager");b.ariaLabel="Aller à : "+NOMI[z];
  classe(b,(z=='stagno'?S.st.canne.some(p=>!p||Date.now()>=p.e)&&!(S.st.up.lontra&&S.st.up.rana):z=='frutteto'?S.fr.alberi.some(p=>p&&Date.now()>=p.e)&&!S.fr.up.scoia||S.fr.miele>=capArnia(S)&&!S.fr.up.orso:z=='pollaio'?S.po.nidi.some(p=>p&&quanteUova(p)>=maxUova(S))&&!S.po.up.cane||S.po.cibo<=0&&!S.po.up.maiale:S.house<12&&S.coins>=costoCasa(S))||vuoleV(z)?'nuovo':'')});$('besci').hidden=!prova;aggiornaR();
 testo($('bcasa'),{orto:"Maison",stagno:"Étang",pollaio:"Poulailler",frutteto:"Verger"}[zona]);$('bcasa').toggleAttribute('data-l',zona=='frutteto');$('bcasa').dataset.z=zona;
 if(zona=='stagno')aggiornaSt();else if(zona=='pollaio')aggiornaPo();else if(zona=='frutteto')aggiornaFr();else if(zona=='osservatorio')aggiornaOs();else classe($('bmig'),Object.keys(MIGLIORIE).some(k=>!offNo(k)&&!noAiuto(S,k)&&S.up[k]<MIGLIORIE[k].max&&S.coins>=costoMig(S,k))||COLTURE.some((c,i)=>i<S.unl&&S.coins>=costoLiv(S,i))?'nuovo':'');
 if(zona=='orto')classe($('bcasa'),S.house<12&&S.coins>=costoCasa(S)?'nuovo':'');
 classe($('bprest'),(S.house>11?'pronto':'')+(S.ram.v!=S.gold&&matureR()||S.sfi?.e==1||S.runs&&!S.rec.visto&&!S.sfi?' nuovo':''));testo($('pstato'),S.house>11?"Prêt !":`Maison ${S.house}/12`);
 if(zona=='orto')bz.forEach(([b,s],i)=>{const p=S.plots[i];let t='',c='',a;if(i>=S.plots.length){const z=costoZolla(S,i);t='+ '+num(z);c='cartello'+(S.coins<z?' no':'');a=`Acheter une parcelle pour ${monT(z)}`}else if(p?.g){const G=S.mest.gi;a=nomeO(p.c)+" en version géante"+(G&&Date.now()<G.e?", en croissance":" : touche plusieurs fois pour tirer")}else if(p){const r=(p.e-Date.now())/1000;if(r>0){t=dur(Math.ceil(r));c='tempo'}a=nomeO(p.c)+(r>0?", en croissance":", à récolter")}else a="Parcelle vide, semer : "+nomeO(semeO());testo(s,t);classe(s,c);if(b.ariaLabel!=a)b.ariaLabel=a});
 aiuto();if($('foglio').open)rinfresca()}

// ---------- fogli (Migliora, Casa, Contadino)
let righeF=[];
// ---------- il tocco nelle finestre: i tasti scendono, il telefono vibra appena, tenendo premuto si comprano più livelli
const vibra=q=>{if(S.vib!==false&&!document.hidden)try{navigator.vibrate?.(q)}catch{}};
function comprato(b){vibra(serie?6:[10,30,16]);if(calmo||!b.isConnected)return;const f=b.closest('dialog');if(!f||f.querySelectorAll('.scin').length>30)return;const r=b.getBoundingClientRect(),z=f.getBoundingClientRect(),oro=!b.classList.contains('gemma');
 for(let i=0;i<(serie?3:8);i++){const e=el('i','scin'),a=caso(-2.7,-.45),d=caso(22,46);e.style.cssText=`left:${r.left-z.left-f.clientLeft+r.width*caso(.15,.85)}px;top:${r.top-z.top-f.clientTop+8}px;background:${(oro?['#ffd23f','#fff3b0','#7ed957']:['#7fd4f0','#ffffff','#4aa3d2'])[i%3]};--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d}px`;f.append(e);setTimeout(()=>e.remove(),480)}}
let serie=0,tieni=0,premuto=null,scesoT=0,daSaltare=null,quasi=null;
// chi appoggia il dito appena fuori dal prezzo (entro 16 punti, nella stessa riga) preme comunque quel prezzo
const vicinoA=e=>{const b=e.target.closest?.('.riga')?.querySelector('.compra.ripeti:not(:disabled)');if(!b)return null;const r=b.getBoundingClientRect(),d=Math.max(r.left-e.clientX,e.clientX-r.right,r.top-e.clientY,e.clientY-r.bottom);return d<=16?b:null};
const lasciaT=()=>{clearTimeout(tieni);tieni=0;if(serie)daSaltare=premuto;serie=0;const b=premuto;premuto=null;if(b)setTimeout(()=>{if(b!=premuto)delete b.dataset.giu},Math.max(0,90-(performance.now()-scesoT)))};
suDoc('pointerdown',e=>{daSaltare=quasi=null;if(e.button||!e.isPrimary)return;const b=e.target.closest?.('button')||(quasi=vicinoA(e));if(!b||!b.closest('dialog,footer,header,#menu')||b.closest('#lotta'))return;lasciaT();daSaltare=null;
 if(b.disabled){if(b.classList.contains('max')||!b.closest('dialog'))return;delete b.dataset.no;void b.offsetWidth;b.dataset.no='';return}
 premuto=b;scesoT=performance.now();b.dataset.giu='';
 if(b.classList.contains('ripeti')&&!S.guida){const giro=()=>{if(premuto!=b||!b.isConnected||b.disabled||document.hidden){if(premuto==b)lasciaT();return}serie++;b.click();tieni=setTimeout(giro,Math.max(65,170-serie*9))};tieni=setTimeout(giro,420)}},true);
for(const t of ['pointerup','pointercancel','blur'])addEventListener(t,lasciaT,true);
// mentre si compra di fila il dito può scivolare un po': la finestra non scorre e gli acquisti continuano
suDoc('touchmove',e=>{if(serie&&premuto&&e.cancelable)e.preventDefault()},{passive:false});
// tenere premuto non evidenzia mai le scritte, tranne dove serve copiarle
suDoc('selectstart',e=>{const n=e.target,q=n.nodeType==1?n:n.parentElement;if(!q?.closest('input,textarea,.cfoto'))e.preventDefault()});
// dopo una serie, il tocco finale non compra un livello in più
suDoc('click',e=>{if(e.isTrusted&&quasi){const b=quasi;quasi=null;if(daSaltare!=b&&b.isConnected&&!b.disabled)b.click();daSaltare=null;return}
 if(e.isTrusted&&daSaltare&&daSaltare.contains(e.target)){daSaltare=null;e.stopPropagation();e.preventDefault()}},true);
// i tasti che non hanno un loro suono fanno un clic leggero
suDoc('click',e=>{if(!e.isTrusted||!e.detail||serie)return;const b=e.target.closest?.('button');if(!b||!b.closest('dialog,footer,header,#menu')||b.closest('#lotta'))return;const m=performance.now()-suonato>60;if(m){vibra(8);piano=.45;suono(b.id=='chiudi'?330:392);piano=1}else if(b.getAttribute('role')=='tab')vibra(8)});
function apri(t,f){$('foglio').className='';$('foglio').dataset.t=t;$('ftit').textContent=t;$('fcorpo').textContent='';righeF=[];f($('fcorpo'));rinfresca();if(!$('foglio').open){$('foglio').toggleAttribute('data-su',!S.guida&&!calmo);$('foglio').showModal()}$('fcorpo').scrollTop=0}
const rinfresca=()=>{testo($('fsoldi'),num(S.coins));testo($('fgemme'),num(S.gemme));righeF.forEach(f=>f())};
// una carta per potenziamento: icona, valori, avanzamento (da 0 a 1) e prezzo
// gem: si paga in diamanti, e allora niente acquisti di fila tenendo premuto
function riga(box,px,nome,desc,costo,fai,ora,quanto,liv,gem){const ho=()=>gem?S.gemme:S.coins,spendi=c=>gem?S.gemme>=c&&(S.gemme-=c,true):paga(c);const r=el('div','riga'),fo=el('div','foto'),d=el('div'),s=el('small'),v=el('strong','ora'),bb=el('div','avanza'),bi=el('i'),k=el('button','compra'),p=el('span','prezzo');
 const lv=el('span','liv');fo.append(icona(px),lv);bb.append(bi);d.append(el('b','',nome),v,bb,s);k.append(p);if(gem){k.append(icona(GEMMA));k.classList.add('gemma')}r.append(fo,d,k);box.append(r);
 k.onclick=()=>{const c=costo();if(c!=null&&spendi(c)){fai();if(serie)suono(Math.min(1047,523+serie*18));else suono(523,784);aggiorna();salva();comprato(k);if(!calmo){r.classList.remove('preso');void r.offsetWidth;r.classList.add('preso')}}};
 righeF.push(()=>{const c=costo();testo(s,desc());testo(v,ora());testo(lv,"Niv "+liv());const w=Math.round(quanto()*100)+'%';if(bi.style.width!=w)bi.style.width=w;testo(p,c==null?"Max":num(c));k.disabled=c==null||ho()<c;k.classList.toggle('max',c==null);k.setAttribute('aria-label',nome+', '+p.textContent+(gem&&c!=null?" diamants":''));const q=gem||c==null||ho()>=c?0:Math.floor(ho()/c*100);if(k.p!=q)k.style.setProperty('--p',(k.p=q)+'%')});if(!gem)k.classList.add('ripeti');return k}
const bot=(x,n,f,c='neutro')=>{const b=el('button',c,n);b.onclick=()=>f(b);x.append(b);return b};
// schede in alto: una sola sezione alla volta, si ricorda l'ultima aperta e il numero rosso dice quanti acquisti sono possibili
const scelta={prest:0,aiuto:0,album:0,orto:0,stagno:0,pollaio:0,frutteto:0,diamanti:0,mut:0,stat:0};
function schede(x,z,voci){$('foglio').className='schede';const barra=el('div','linguette'),corpi=[],bott=[];barra.setAttribute('role','tablist');barra.style.gridTemplateColumns=`repeat(${voci.length},minmax(0,1fr))`;x.append(barra);
 const mostra=i=>{scelta[z]=i;corpi.forEach((c,j)=>c.hidden=j!=i);bott.forEach((b,j)=>b.setAttribute('aria-selected',j==i));x.scrollTop=0;if(z=='album'&&$('foglio').open)portaA()};
 voci.forEach(([id,titolo,px,quanti],i)=>{const b=el('button'),n=el('span','quanti'),c=el('div','carte');b.id='l-'+id;c.id='t-'+id;b.setAttribute('role','tab');b.setAttribute('aria-controls',c.id);c.setAttribute('role','tabpanel');c.setAttribute('aria-labelledby',b.id);
  b.append(icona(px),el('span','',titolo),n);b.onclick=()=>{suono(440);mostra(i)};barra.append(b);x.append(c);corpi.push(c);bott.push(b);
  righeF.push(()=>{const q=quanti();testo(n,q?q+'':'');n.hidden=!q;n.title=n.ariaLabel=q+(z=='album'?" nouveautés":q==1?" achat possible":" achats possibles")})});
 mostra(Math.min(scelta[z],voci.length-1));return corpi}
// riga rossa delle colture e dei pesci: valore di adesso e del prossimo livello
// aumento vero del prossimo traguardo, provando il conto con la quantità richiesta
const premioT=(cnt,i,q,f)=>{const a=f(),v=cnt[i];cnt[i]=Math.max(v,q);const b=f();cnt[i]=v;return `+${Math.round((b/a-1)*100)}%`};
const dopo=(a,b)=>a+(b==null?'':` ➜\u00a0${b}`),valePoi=(lv,i,f,n=1)=>{const a=f();lv[i]+=n;const b=f();lv[i]-=n;return soldi(a)==soldi(b)?`${soldi(a)} +${Math.max(1,Math.round((b/a-1)*100))}%`:dopo(soldi(a),soldi(b))};
// ---------- finestra Migliora: tessere per i prodotti, righe per gli attrezzi, riquadri grandi per gli aiutanti
const pagina=(x,t,q)=>{const h=el('h3','pagina',t);if(q)h.append(el('small','',q));x.append(h)},gruppo=(x,cl)=>{const w=el('div','tessere '+cl);x.append(w);return w};
// z: la parte di salvataggio con lv e cnt; mae, sog, cos, pre sono le regole della zona
// i bonus dei poderi, scritti accanto al titolo di quello che fanno salire: valore di zona e valore di tutto in un'etichetta sola
const etPod=(x,q,...altri)=>{const h=x.querySelector(':scope>.pagina:last-of-type'),f=v=>v>=2?'x'+(''+Math.round(v*100)/100).replace('.',','):`+${Math.round((v-1)*100)}%`,v=q.reduce((t,a)=>t*pd(S,a),1),T=[];if(v>1)T.push("Fermes "+f(v));for(const [a,n] of altri)if(pd(S,a)>1)T.push(`${n} ${f(pd(S,a))}`);if(!T.length)return;h.classList.add(T.length>1?'conpiu':'conpod');for(const t of T)h.append(el('small','etpod',t))};
function prodottiM(x,t,L,z,dis,mae,sog,cos,pre,chiave){fattoreM(x);pagina(x,t);quantiM(x.lastElementChild);etPod(x,[z==S?'o':z==S.st?'s':z==S.po?'p':'f','val'],['vel',"Croissance"],['rari',"Rares"]);const w=gruppo(x,'t3');
 L.forEach((p,i)=>{if(i>=z.unl){const r=el('div','riga ignota'),f=el('div','foto'),d=el('div');f.append(icona(dis(i)));d.append(el('b','','???'),el('small','',"À débloquer"));r.append(f,d);w.append(r);return}
  let piano={n:1};const k=riga(w,dis(i),p.n,()=>{const m=mae(S,i);return m<TRAGUARDI.length?`${num(z.cnt[i])}/${num(sog(i,m))}: ${premioT(z.cnt,i,sog(i,m),()=>pre(S,i))}`:"Plus de récompenses"},()=>(piano=pianoL(z,i,cos)).c,()=>z.lv[i]+=piano.n,()=>valePoi(z.lv,i,()=>pre(S,i),piano.n),()=>{const m=mae(S,i);return m<TRAGUARDI.length?Math.min(1,z.cnt[i]/sog(i,m)):1},()=>z.lv[i]+(piano.n>1?' → '+(z.lv[i]+piano.n):''));if(chiave)k.dataset.k=chiave+i});x.append(el('p','sugg tienip',"Maintiens le doigt sur le prix pour acheter plusieurs niveaux de suite, ou choisis en haut combien en acheter à la fois."));
 x.append(el('p','sugg',"La barre verte indique la prochaine récompense : plus tu récoltes, plus chaque produit vaut cher."+(z.unl>3?" Les produits rapides rapportent plus si tu les récoltes toi-même ou avec des aides rapides.":'')))}
// a gioco chiuso serve una coppia di aiutanti: prima questi acquisti non darebbero niente
const offNo=k=>!!MIGLIORIE[k]?.off&&![[S.up.racc,S.up.semi],[S.st.up.lontra,S.st.up.rana],[S.po.up.cane,S.po.up.maiale],[S.fr.up.scoia,S.fr.up.orso]].some(([a,b])=>a&&b);
const riposaM=(x,px,n,k)=>{const r=el('div','riga carro riposa'),d=el('div'),fo=el('div','foto');fo.append(icona(px));d.append(el('b','',n),el('small','',"Au repos : c'est la règle du défi"));r.append(fo,d);r.dataset.k=k;x.append(r)};
function migliorM(x,m,k,px,up,cos,aiuto){if(noAiuto(S,k)){riposaM(x,px,m.n,k);return}const zu=up==S.up?'o':up==S.st.up?'s':up==S.po.up?'p':'f',b=riga(x,px,m.n,()=>offNo(k)?"Il faut la marmotte et le lapin":m.d.call?m.d(up[k],S):m.d,()=>up[k]<m.max?cos(S,k):null,()=>up[k]++,
  ()=>{const l=up[k];if(aiuto)return l?"Toutes les "+dopo(tempoAiuto(l,S,zu),l<m.max?tempoAiuto(l+1,S,zu):null):"Un toutes les "+tempoAiuto(1,S,zu);return(m.eti?m.eti+' ':'')+dopo(m.va(l,S),l<m.max?m.va(l+1,S):null)},()=>up[k]/m.max,()=>up[k]+'/'+m.max),r=b.parentNode;
 b.dataset.k=k;if(m.off)righeF.push(()=>{if(offNo(k))b.disabled=true});r.classList.add('gradi');r.style.setProperty('--n',m.max);if(aiuto){r.classList.add('aiuto');const q=el('button','turnoa');q.onclick=()=>{if(S.pau[k])delete S.pau[k];else S.pau[k]=1;S.pau[k]?suono(440,330):suono(440,554);aggiorna();salva()};r.querySelector('.foto').append(q);
  righeF.push(()=>{r.classList.toggle('assente',!up[k]);q.hidden=!up[k]||S.guida;const f=!!S.pau[k];testo(q,f?"En pause":"Actif");classe(q,'turnoa'+(f?' fermi':''));q.setAttribute('aria-pressed',!f);q.ariaLabel=`${m.n}: ${f?"en pause, touche pour le faire travailler":"au travail, touche pour le laisser se reposer"}`})}return b}
$('bmig').onclick=()=>zona=='stagno'?miglioraSt():zona=='pollaio'?miglioraPo():zona=='frutteto'?miglioraFr():zona=='osservatorio'?osservatorio():apri("Améliorer",x=>{
 const pagabili=ks=>ks.filter(k=>!offNo(k)&&!noAiuto(S,k)&&S.up[k]<MIGLIORIE[k].max&&S.coins>=costoMig(S,k)).length,chiavi=o=>Object.keys(MIGLIORIE).filter(k=>!MIGLIORIE[k].off==!o);
 const [xc,xa,xo]=schede(x,'orto',[['colture',"Légumes",crop(0,2),()=>COLTURE.filter((c,i)=>i<S.unl&&S.coins>=costoLiv(S,i)).length],['attrezzi',"Outils et aides",animale('racc','fermo'),()=>pagabili(chiavi(0))],['offline',"Gains hors ligne",iconaPot('tempo'),()=>pagabili(chiavi(1))]]);$('foglio').classList.add('mig');
 prodottiM(xc,"Légumes",COLTURE,S,i=>crop(i,2),maestria,soglia,costoLiv,prezzo,'c');
 pagina(xa,"Aides","travaillent tout seuls");etPod(xa,['aiuti']);const w=gruppo(xa,'t2');for(const k of ['racc','semi'])migliorM(w,MIGLIORIE[k],k,animale(k,'fermo'),S.up,costoMig,1);terzoM(xa,'talpa',animale('talpa','fermo'));carretto(xa);
 pagina(xa,"Outils");for(const k of chiavi(0))if(!w.querySelector(`[data-k=${k}]`))migliorM(xa,MIGLIORIE[k],k,iconaNu(k),S.up,costoMig);
 pagina(xo,"Quand le jeu est fermé","les aides travaillent");etPod(xo,['off']);const o=gruppo(xo,'t2');for(const k of ['tempo','guad'])migliorM(o,MIGLIORIE[k],k,iconaPot(k),S.up,costoMig);
 // quanto rende un'assenza intera, zona per zona, o chi manca
 pagina(xo,"Par absence","au maximum");const zone=(px,n,chi,f)=>{const r=el('div','assenza'),d=el('div'),v=el('strong','ora'),q=el('small');d.append(el('b','',n),q);r.append(icona(px),d,v);xo.append(r);
  righeF.push(()=>{const y=f()*3600;r.classList.toggle('ferma',!y||!oreS(S));testo(v,y&&oreS(S)?'+'+num(y*oreS(S)):'0');testo(q,!y?`Il te faut : ${chi}`:"Produit choisi : "+(z=>prodM(z,colViaZ(S,z)).n)({Potager:'o','Étang':'s',Poulailler:'p',Verger:'f'}[n]))})};
 zone(crop(0,2),"Potager","marmotte et lapin",()=>ritmoVia(S,'o')*valVia(S,'o'));if(haStagno(S))zone(pesce(1),"Étang","loutre et grenouille",()=>ritmoVia(S,'s')*valVia(S,'s'));if(haPollaio(S))zone(gallina(0),"Poulailler","chiot et cochonnet",()=>ritmoVia(S,'p')*valVia(S,'p'));if(haFrutteto(S))zone(frutta(4),"Verger","écureuil et ourson",()=>ritmoVia(S,'f')*valVia(S,'f'))});
// il terzo aiutante si pianta sull'albero: qui si dice che lavoro fa, o dove trovarlo
function terzoM(x,k,px){if(S.runs<PODERI_TERZO)return;if(regola(S)=='mani'){riposaM(x,px,TERZI[k].n,k);return}const T=TERZI[k],ha=ram(S,'w'+T.z)>0,r=el('div','riga carro'),d=el('div'),fo=el('div','foto');fo.append(icona(px));d.append(el('b','',T.n),el('small','',ALBERO['w'+T.z].f[0][1]),el('strong','ora',ha?"Temps divisé par deux":"À planter sur l'arbre d'or"));r.append(fo,d);x.append(r);
 if(ha)r.append(el('span','premio',"Actif"));else{const b=el('button','compra',"Arbre");b.onclick=()=>{suono(440);vaiAlbero('w'+T.z)};r.append(b)}}
function vaiAlbero(k){scelta.prest=2;prestigio();const q=document.querySelector(`[data-r=${k}0]`);q?.click();q?.scrollIntoView({block:'center'})}
// il Fattore di fiducia, in cima ai prodotti: si accende e si ferma quando si vuole
function fattoreM(x){if(!ram(S,'r7'))return;const r=el('div','riga carro fattm'),d=el('div'),fo=el('div','foto'),b=el('button','compra');fo.append(icona(FRUTTI.r7()[0]));d.append(el('b','',"Régisseur de confiance"),el('small','',"Achète les améliorations tout seul"));r.append(fo,d,b);x.append(r);
 b.onclick=()=>{S.fat=S.fat?0:1;suono(440,S.fat?554:330);salva(true);rinfresca()};righeF.push(()=>{testo(b,S.fat?"Actif":"En pause");b.classList.toggle('fermi',!S.fat);b.setAttribute('aria-pressed',!!S.fat);b.ariaLabel="Régisseur de confiance : "+(S.fat?"au travail, touche pour l'arrêter":"arrêté, touche pour le faire travailler")})}
// quanti livelli comprare alla volta: 1, 5, 10 o tutti quelli che si possono pagare (0)
const QUANTI=[1,5,10,0];
function quantiM(h){if(S.guida)return;const b=el('button','quantil');b.onclick=()=>{S.quanti=QUANTI[(QUANTI.indexOf(S.quanti)+1)%QUANTI.length];suono(440,554);salva();rinfresca()};h.classList.add('conq');h.append(b);righeF.push(()=>{testo(b,S.quanti?"Achat x"+S.quanti:"Achat max");b.ariaLabel=(S.quanti?`Tu achètes ${S.quanti} niveaux à la fois`:"Tu achètes tous les niveaux que tu peux payer")+", touche pour changer"})}
function pianoL(z,i,cos){const l=z.lv[i],q=S.guida?1:S.quanti;let n=0,c=0;for(;n<(q||999);n++){const p=cos(S,i);if(!q&&n&&c+p>S.coins)break;c+=p;z.lv[i]++}z.lv[i]=l;return{n,c}}
function carretto(x){if(!haCarretto(S))return;const r=el('div','riga'),d=el('div'),fo=el('div','foto');fo.append(icona(iconaPot('carro')));d.append(el('b','',"Charrette du marché"),el('small','',"Vend la récolte toute seule"),el('strong','ora',"État : active"));r.append(fo,d,el('span','premio',"Obtenu"));r.classList.add('carro');x.append(r)}
let conferma=0;
// casa: com'è e come diventa, il valore, le tacche, i prossimi premi; riparazione e pulsante sempre in vista in fondo
const rigaPremio=(x,px,nome,d,mancano,ombra,che=['réparation','réparations'])=>{const r=el('div','ppremio'),m=el('div'),v=el('span'),c=icona(px);if(ombra)c.className='ombra';m.append(el('b','',nome),el('small','',d));v.append(el('small','',mancano==1?'reste':'restent'),el('strong','',mancano+''),el('small','',che[mancano==1?0:1]));r.append(c,m,v);x.append(r)};
// la strada dei lavori: una tacca per ogni riparazione, con i premi appesi dove si sbloccano
function strada(x,titolo,n,max,premi=[]){x.append(pagina2(titolo,`${n}/${max}`));const s=el('div','strada');s.style.gridTemplateColumns=`repeat(${max},1fr)`;
 for(let i=0;i<max;i++){const t=el('div',i<n?'si':i==n?'ora':''),p=premi.find(p=>p[3]==i+1);if(premi.length){const f=el('span');if(p){const c=icona(p[0]);if(p[4]&&i>=n)c.className='ombra';f.append(c)}t.append(f)}t.append(el('i'));s.append(t)}
 s.setAttribute('role','img');s.ariaLabel=`${titolo} : ${n} sur ${max}`;x.append(s);for(const [px,nome,d,q,o] of premi.filter(p=>p[3]>n).slice(0,2))rigaPremio(x,px,nome,d,q-n,o)}
const pagina2=(t,q)=>{const e=el('h3','pagina',t);e.append(el('small','',q));return e};
// pezzi comuni alle finestre di casa, stagno e pollaio: com'è e come diventa, il guadagno, le tacche
function viste(x,px){const v=el('div','cviste');px.forEach((o,i)=>{const d=el('div');d.append(icona(o));if(px[1])d.append(el('small','',["Maintenant","Après","À la fin"][i]));v.append(d)});if(px[2])v.classList.add('tre');x.append(v);return v}
function confronto(x,voci){const cf=el('div','pconf'+(voci[1]?'':' uno'));voci.forEach(([t,n],i)=>{const d=el('div');d.append(el('small','',t),el('b','',n));if(i)cf.append(el('i','','➜'));cf.append(d)});x.append(cf)}
// pulsante dei lavori: mentre si risparmia si riempie
function lavoro(piede,nome,d,k,quanto,parola){const z=el('button','compra largo lavoro'),p=el('span','prezzo'),t=el('div','ctit');z.append(p);t.append(el('b','cnome',nome),el('span','',quanto));piede.append(t,el('small','',d),z);righeF.push(()=>{const si=S.coins>=k;testo(p,si?`${parola}: ${monT(k)}`:`${suDi(k)} pièces`);z.style.setProperty('--p',Math.min(100,S.coins/k*100|0)+'%');z.disabled=!si});return z}
// stagno e pollaio: stessa finestra, cambiano disegni e parole
const volteF=v=>'x'+(Math.round(v*100)/100+'').replace('.',',');
function schedaZona(o){const n=o.posti().length;apri(o.titolo,x=>{$('foglio').className='prest casa';const fine=n>=o.max;
 viste(x,(fine?[n]:[n,n+1]).map(k=>o.vista(k,n))).classList.add('zona');confronto(x,(fine?[n]:[n,n+1]).map((k,i)=>[i?"Après les travaux":o.cosa,String(k)]));
 for(const [px,t,f] of o.fama){const e=el('p','fama');e.append(icona(px),el('span','',t),el('b','',fine?volteF(f(n)):`${volteF(f(n))} ➜ ${volteF(f(n+1))}`));x.append(e)}
 strada(x,o.livelli[n-1].n,n,o.max);if(zona!='orto')vaiMest(x,{stagno:'s',pollaio:'p',frutteto:'f'}[zona]);vaiDec(x,zona);
 x.append(el('h3','pagina',o.come));const g=el('ol','cpassi');for(const t of o.passi())g.append(el('li','',t));x.append(g);
 const piede=el('div','ppiede');x.append(piede);if(fine){piede.append(el('p','cfatta',o.finito));return}
 const q=o.livelli[n],k=o.costi[n],z=lavoro(piede,q.fai,q.d,k,'+1 '+o.uno,"Agrandir");
 z.onclick=()=>{if(n==o.posti().length&&paga(k)){o.posti().push(null);o.nuovo?.(n);salva(true);zolle();aggiorna();schedaZona(o);o.festa(n)}}})}
function casa(){apri(`Chez ${S.name}`,x=>{$('foglio').className='prest casa';const h=S.house,fine=h>11,volte=n=>'x'+num(Math.round(1.2**n*10)/10);
 viste(x,(fine?[h]:!S.runs&&h<11?[h,h+1,12]:[h,h+1]).map(house));confronto(x,fine?[["Valeur des produits",volte(h)]]:[["Valeur produits",volte(h)],["Après la réparation",volte(h+1)]]);if(S.pod.k)x.append(cartaPodere(S.pod.k,'div'));
 // i premi legati alla casa, appesi alla strada dei lavori
 const pr=[],solo=regola(S)=='una';if(!solo)pr.push(S.runs||haStagno(S)?[pesce(1),"Étang",S.runs?"Rouvre la zone de pêche":"La zone de pêche",CASA_STAGNO]:[pesce(1),"Nouvelle zone","Un endroit à découvrir",CASA_STAGNO,1]);if(!S.runs)pr.push([VASO,"Décorations","Des objets pour embellir la ferme",CASA_DEC]);if(!solo&&S.runs>=PODERI_POLLAIO)pr.push([gallina(0),"Poulailler","La zone des poules",CASA_POLLAIO]);if(!solo&&S.runs>=PODERI_FRUTTETO)pr.push([frutta(4),"Verger","La zone des arbres et des abeilles",CASA_FRUTTETO]);pr.push(haCarretto(S)?[iconaPot('seme'),"Prestige","Nouvelle ferme et graines d'or",12]:[iconaPot('carro'),"Prestige et charrette","Vend la récolte toute seule",12]);
 if(!S.runs)pr.push([MERCANTE,"Marchand ambulant","Trois offres à chaque visite",CASA_MERC],[TENDA,"Foire du village","Tous les samedis et dimanches",CASA_FIERA]);rigaS(x);strada(x,"Travaux de la maison",h,12,pr.sort((a,b)=>a[3]-b[3]));vaiMest(x);vaiDec(x,'orto');
 const piede=el('div','ppiede');x.append(piede);
 if(fine){piede.append(el('p','cfatta',"La maison est terminée !"));bot(piede,"Aller au prestige",prestigio,'compra largo');return}
 const [n,d]=RIPARAZIONI[h],k=costoCasa(S),z=lavoro(piede,n,d,k,"+20% sur tout","Réparer");
 z.onclick=()=>{if(paga(k)){const v=fase();S.house++;salva(true);aggiorna();casa();ripara(n,v)}}})}
// ---------- prestigio: si vede sempre, si può usare a casa completata. Ordine fisso: quanto guadagni, i premi, cosa resta, il pulsante sempre in vista
const NOMI_SEMI=q=>q==1?"graine d'or":"graines d'or";
const cartaPodere=(k,tag='button')=>{const n=voltaP(S,k),d=dopoP(S,k);const C=CARATTERI[k],e=el(tag,'pcarta'),t=el('span','ptesto');t.append(el('b','',C.n));t.append(el('span','psu',tag!='button'?suP(k,n):n?`${suP(k,n)} ➜\u00a0${scritP(k,d)}`:suP(k)));if(MESTIERI[C.z]&&tag=='button'){const M=MESTIERI[C.z],q=grado(S,C.z),m=el('span','pmest');m.append(el('small','pquando',"Métier"),el('strong','',q<GRADI_MAX?`${M.n} grade ${q+1}`:M.n+" au maximum"),el('span','',q<GRADI_MAX?M.g[q]:"Tu as déjà tout appris"));t.append(m)}e.append(icona(paesaggio(k)),t);return e};
// la scelta: tutte le zone, sempre, anche quella di adesso, più due bonus per tutta la fattoria. Restano gli stessi finché non si parte
function scegliPodere(){if(!zoneP(S).every(k=>S.pod.p.includes(k))||S.pod.p.length!=zoneP(S).length+2){S.pod.p=proponiP(S);salva(true)}let sel=null;const q=semiOro(S);apri("Choisis ta ferme",x=>{$('foglio').className='prest stel scelta';x.append(el('p','psub',"Le bonus choisi dure pour toujours et s'ajoute aux autres. Si tu l'as déjà, il augmente."));
 const B=[],gr=(t,d,l)=>{x.append(pagina2(t,d));const L=el('div','pcarte');for(const k of l){const e=cartaPodere(k),n=voltaP(S,k);e.dataset.k=k;if(n)e.append(el('i','padesso',"Choisie "+volteP(n)));e.setAttribute('aria-pressed','false');e.onclick=()=>{sel=k;suono(440,554);B.forEach(b=>b.setAttribute('aria-pressed',b==e));v.disabled=false;v.textContent=`Choisir : ${CARATTERI[k].n.replace(/^P/,'p')}`};L.append(e);B.push(e)}x.append(L)};
 gr("Mise sur une zone","même plusieurs fois",S.pod.p.filter(k=>CARATTERI[k].z));gr("Ou sur tout","bonus surprise",S.pod.p.filter(k=>!CARATTERI[k].z));
 const piede=el('div','ppiede');x.append(piede);const v=bot(piede,"Touche une ferme",()=>{if(sel){suono(440,554);sceltaS(sel)}},'compra largo');v.disabled=true;piede.append(el('small','pnota',`Tu emportes ${q?'+'+num(q)+' '+NOMI_SEMI(q):"tes graines d'or"}`))})}
// ---------- la sfida del podere: si sceglie partendo, o anche dopo. Una riga in Casa e in Prestigio porta qui
const figS=k=>k=='mani'?iconaPot('mano'):k=='una'?crop(0,2):k=='inv'?IC.inverno:k=='rac'?crop(1,2):k=='ric'?BACHECA:k=='sor'?GEMMA:k=='rar'?figuraP('o',0,3):k=='gig'?gigante(0,2):k=='ban'?bancoP(false):k=='cov'?pulcini3(0):k=='alb'?alberoCarico(4):house(12);
const premioS=(d,c='sgem')=>{const e=el('span',c,'+'+d);e.append(icona(GEMMA));e.setAttribute('aria-label',d+" diamants");return e},ricS=()=>haRichieste(S)&&S.mer.visto;
// il premio delle sfide con una regola: diamanti e una decorazione che non si compra
const premiaS=o=>{const k=SFIDE[o.k].dec;if(k&&!S.dec.mie.includes(k)){S.dec.mie.push(k);S.dec.visto=true}},regS=o=>!!SFIDE[o.k].reg,premiS=o=>{const e=premioS(o.d);if(!regS(o))return e;const w=el('span','sdoppio');w.append(icona(figD(SFIDE[o.k].dec)),e);return w};
const attivaS=()=>S.sfi&&S.sfi.e<3?S.sfi:null,statoS=o=>regS(o)?`Maison ${S.house} sur 12`:o.k=='casa'?`Maison ${S.house} sur 12, reste ${dur(restaS(S,o))}`:`${num(fattoS(S,o))} sur ${num(o.q)}`,parteS=o=>o.k=='casa'?S.house/12:fattoS(S,o)/o.q;
// sel: la proposta toccata. Toccandola di nuovo si toglie: si può sempre partire senza
function sceltaS(k){const parti=!!k,q=k||S.pod.k;let sel=null;S.rec.visto=true;apri("Le défi de la ferme",x=>{$('foglio').className='sfida';
 const h=el('div','shero'),t=el('div');t.append(el('b','',q?CARATTERI[q].n:"Ta ferme"),el('span','',"Un défi te tente ? Si tu échoues, tu ne perds rien."));h.classList.add('basso');h.append(icona(paesaggio(q)),icona(BANDIERA),t);x.append(h);
 const L=el('div','slista'),B=[],carta=o=>{const F=SFIDE[o.k],e=el('button','scarta s'+o.i),m=el('span','stx');m.append(el('b','',F.n),el('small','sdiff',DIFF_S[o.i]),el('span','',F.d(o.q)));e.append(icona(figS(o.k)),m,premiS(o));e.dataset.k=o.k;e.setAttribute('aria-pressed','false');e.onclick=()=>{sel=sel==o?null:o;suono(sel?554:392,sel?660:330);B.forEach(([b,p])=>b.setAttribute('aria-pressed',p==sel));dico()};B.push([e,o]);L.append(e)};proponiS(S,q,parti).forEach(carta);const G=parti?proponiReg(S):[];if(G.length){L.append(pagina2("Change les règles","pour toute la ferme"),el('p','spieg',"Pour qui veut une ferme différente. En prime, une décoration qui ne s'achète pas."));G.forEach(carta)}x.append(L);
 const piede=el('div','ppiede'),nota=el('small','pnota');x.append(piede);const v=bot(piede,'',()=>{if(parti)riparti(k,sel);else if(sel){S.sfi=iniziaS(S,sel);salva(true);aggiorna();suono(523,659,784);sfida()}},'compra largo');if(parti){const d=el('div','sdue');piede.append(d);bot(d,"Retour",scegliPodere);d.append(v)}piede.append(nota);
 const dico=()=>{v.textContent=parti?sel?"Partir avec le défi":"Partir sans défi":sel?"Accepter le défi":"Touche un défi";v.disabled=!parti&&!sel;nota.textContent=sel?SFIDE[sel.k].c:parti?"Tu peux aussi le choisir plus tard, dans le menu Prestige.":"Le compte démarre quand tu l'acceptes."};dico()})}
// lasciare una sfida con una regola: si torna alla fattoria di sempre, ma la casa pagata a prezzo ridotto torna da riparare
function lasciaS(){S.sfi=null;S.house=0;dote(S);S.mer.r=S.mer.r.map(r=>r?.p?.some(p=>!ZONE[ZONA_M[p.z]||p.z].unl(S))?{q:S.gioco}:r);if(zona!='orto')cambia('orto');zolle();$('foglio').close();salva(true);aggiorna();messaggio("Défi abandonné : la ferme redevient comme avant.")}
function sfida(){const o=attivaS();if(!o){sceltaS();return}const F=SFIDE[o.k];apri("Le défi de la ferme",x=>{$('foglio').className='sfida';const vinta=o.e>0;
 const h=el('div','shero'+(vinta?' vinta':'')),t=el('div');t.append(el('b','',vinta?"Défi gagné !":F.n),el('span','',F.d(o.q)));h.append(icona(paesaggio(S.pod.k)),icona(vinta?STELLA:BANDIERA),t);x.append(h);
 if(!vinta){const p=el('div','sprog'),n=el('b'),b=el('div','barra'),i=el('i');b.append(i);p.append(icona(figS(o.k)),n,b);x.append(p,el('p','spieg',F.c+(F.reg?" La règle reste même après la victoire, jusqu'à la prochaine ferme.":'')));righeF.push(()=>{if(S.sfi!=o||o.e){if(attivaS())sfida();else $('foglio').close();return}testo(n,statoS(o));i.style.width=parteS(o)*100+'%'})}
 const pr=el('div','spremio'),pt=el('div');pt.append(el('b','',o.e==2?"Récompense récupérée":"Récompense"),el('small','',o.e==2?"Dans la prochaine ferme, tu en choisiras un autre.":vinta?"C'est à toi : récupère-la en bas.":F.reg?"Si tu abandonnes le défi, la maison est à réparer de nouveau.":"Si tu échoues, tu ne perds rien."));pr.append(pt,premiS(o));x.append(pr);if(F.reg&&o.e<2)x.append(el('p','spieg',`Avec les diamants, tu gagnes : ${DECORAZIONI[F.dec].n}.`));
 const piede=el('div','ppiede');x.append(piede);const va=(n,z)=>bot(piede,n,()=>{$('foglio').close();cambia(z)},'compra largo');
 if(o.e==1)bot(piede,`Récupérer ${o.d} diamants`,()=>{if(o.e!=1)return;o.e=2;premiaS(o);guadagnaGemme(o.d);sfida()},'compra largo');
 else if(o.e==2)bot(piede,"Ouvrir le journal",diario,'neutro largo');
 else if(o.k=='ric'&&ricS())bot(piede,"Aller aux demandes",()=>richieste(),'compra largo');
 else if(o.k=='casa'||F.reg){bot(piede,"Aller à la maison",casa,'compra largo');if(F.reg)bot(piede,"Quitter le défi",b=>{if(!b.dataset.si){b.dataset.si=1;b.textContent="Sûr ? La maison repart de zéro";setTimeout(()=>{b.textContent="Quitter le défi";delete b.dataset.si},4000);return}lasciaS()},'neutro largo').classList.add('slascia')}
 else if(F.z=='o')va("Aller au potager",'orto');else if(F.z=='s'&&haStagno(S))va("Aller à l'étang",'stagno');else if(F.z=='p'&&haPollaio(S))va("Aller au poulailler",'pollaio');else if(F.z=='f'&&haFrutteto(S))va("Aller au verger",'frutteto');
 else if(F.z)piede.append(el('p','cfatta',`Répare d'abord la maison : cela ouvre ${F.z=='s'?"l'étang":F.z=='p'?"le poulailler":"le verger"}.`));else piede.remove()})}
// la riga: cosa manca, sempre aggiornata
function rigaS(x,sempre){if(!S.runs)return;const o=attivaS();if(!sempre&&(!o||o.e>1))return;const b=el('button','vaidec vsfida'+(o?.e==1||!o&&!S.rec.visto?' nuovo':'')),t=el('span'),s=el('small');
 t.append(el('b','',o?o.e?"Défi gagné !":(SFIDE[o.k].r||SFIDE[o.k].d)(o.q):S.sfi?.e==3?"Temps écoulé":"Défi de la ferme"),s);b.append(icona(o?.e?STELLA:BANDIERA),t,el('i','',o?o.e==1?"Prendre":"Ouvrir":"Choisir"));
 if(o&&!o.e){const B=el('span','barra'),i=el('em');B.append(i);t.append(B);righeF.push(()=>{testo(s,statoS(o));i.style.width=parteS(o)*100+'%'})}else s.textContent=o?o.e==1?`${o.d} diamants t'attendent`:"Récompense récupérée":S.sfi?"Tu n'as rien perdu : essaies-en un autre":"Facultatif, tu gagnes des diamants";
 b.onclick=()=>{suono(440,554);sfida()};x.append(b)}
function passoS(){if(S.house>11&&S.ini.g!=null&&!S.ini.c)S.ini.c=Math.max(1,S.gioco-S.ini.g);const o=S.sfi;if(!o||prova||o.e>1)return;const pronto=Date.now()>msgT&&libero()&&!S.guida;
 if(o.e){if(!o.a&&pronto){o.a=1;suono(523,659,784,1047);messaggio("Défi gagné ! Touche ici pour la récompense.",sfida)}return}
 const v=fattoS(S,o),vinta=o.k=='casa'?S.house>11:v>=o.q;if(vinta){o.e=1;S.rec.v++;salva(true);aggiorna();return}
 if(o.k=='casa'){if(!restaS(S,o)){o.e=3;salva(true);messaggio("Le temps du défi est écoulé. Tu n'as rien perdu !")}return}
 if(regS(o))return;const g=o.q>12?Math.floor(v/o.q*2):v;if(g>o.u&&pronto){o.u=g;messaggio(o.q>12?`Moitié du défi : ${num(v)} sur ${num(o.q)} !`:`Défi : ${v} sur ${o.q} !`)}}
// ---------- il diario dei poderi: in alto i primati, poi una pagina per podere, dall'ultimo al primo
const nomeD=v=>v.k?CARATTERI[v.k].n:v.r?`Ferme numéro ${v.r+1}`:"La première ferme";
function diario(){apri("Journal des fermes",x=>{$('foglio').className='diario';const R=S.rec,ora=vociD(S),V=[...S.dia].reverse(),L=el('div','drec'),
 cr=(px,t,f)=>{const e=el('div'),b=el('b');e.append(icona(px),b,el('small','',t));L.append(e);righeF.push(()=>testo(b,f()))};
 const minC=()=>S.ini.c&&R.c?Math.min(R.c,S.ini.c):S.ini.c||R.c;cr(iconaPot('tempo'),"Maison la plus rapide",()=>minC()?dur(minC()):'?');cr(COIN,"Plus gros gains",()=>num(Math.max(R.l,S.life)));cr(BANDIERA,"Défis gagnés",()=>num(R.v));
 x.append(L);
 const pag=(v,qui)=>{const e=el('div','dpag'+(qui?' qui':'')),f=el('div','dfoto'),t=el('div','dtx'),l=el('ul');f.append(icona(v.r?paesaggio(v.k):house(S.runs?12:S.house)),el('i','',qui?"Tu es ici":"n° "+(v.r+1)));t.append(el('b','',nomeD(v)),l);
  const riga=(px,f,rec)=>{const i=el('li'),w=el('div'),s=el('span');w.append(s);if(rec)w.append(' ',el('em','',"Record"));i.append(icona(px),w);l.append(i);if(qui)righeF.push(()=>testo(s,f()));else s.textContent=f()};
  if(qui)riga(iconaPot('tempo'),()=>S.ini.c?`Maison en ${dur(S.ini.c)}`:S.ini.g==null?`Maison ${S.house} sur 12`:`Maison ${S.house} sur 12, en ${dur(S.gioco-S.ini.g)}`);
  else if(v.c||v.t)riga(iconaPot('tempo'),()=>v.c?`Maison en ${dur(v.c)}`:`A duré ${dur(v.t)}`,v.c&&v.c==minC());
  if(qui||v.l)riga(COIN,()=>num(qui?S.life:v.l)+" pièces",!qui&&v.l==R.l&&v.l>=S.life&&V.length>1);
  if(!qui&&v.s)riga(iconaPot('seme'),()=>`+${num(v.s)} ${NOMI_SEMI(v.s)}`);if(v.f)riga(BANDIERA,()=>`Défi gagné : ${SFIDE[v.f].n}`);e.append(f,t);x.append(e)};
 x.append(pagina2("Maintenant",`ferme ${S.runs+1}`));pag(ora,true);if(V.length)x.append(pagina2("Fermes précédentes",V.length==1?"1 page":V.length+" pages"));V.forEach(v=>pag(v));
 const m=S.runs-V.length;if(m>0)x.append(el('p','dnota',m==1?"Il manque la page d'une autre ferme : le journal a commencé plus tard.":`Il manque les pages de ${m} autres fermes : le journal ${S.dia.length<MAX_DIA?"a commencé plus tard":`garde les ${MAX_DIA} dernières`}.`))})}
function rigaDia(x){if(!S.runs)return;const b=el('button','vaidec vdia'),t=el('span');t.append(el('b','',"Journal des fermes"),el('small','',`Ferme ${S.runs+1}${S.rec.c?`, meilleure maison en ${dur(S.rec.c)}`:", temps et gains"}`));b.append(icona(DIARIO),t,el('i','',"Ouvrir"));b.onclick=()=>{suono(440,554);diario()};x.append(b)}
function riparti(k,sf){const o=S;S=nuovo(o.name);if(sf&&SFIDE[sf.k].reg)S.sfi={...sf,e:0};{const v=vociD(o),R=o.rec;v.s=semiOro(o);S.dia=[...o.dia,v].slice(-MAX_DIA);S.rec={...R,c:v.c&&R.c?Math.min(R.c,v.c):v.c||R.c,l:Math.max(R.l,v.l)};S.ini={g:o.gioco,c:0}}S.pod={k,p:[],n:{...o.pod.n}};if(k)S.pod.n[k]=dopoP(o,k);S.mest={...o.mest,g:{...o.mest.g},gi:null};{const z=CARATTERI[k]?.z;if(z){if(z=='o'&&!grado(o))S.mest.nu=1;S.mest.g[z]++;if('spf'.includes(z)&&o.mest['r'+z]&&o.mest['r'+z]==grado(o,z))S.mest['r'+z]=grado(S,z)}}for(const z of ['st','po','fr'])S[z].visto=o[z].visto;S.arr={...o.arr};S.gold=o.gold+semiOro(o);S.runs=o.runs+1;S.ram={...o.ram,m:{},m2:{}};dote(S);ricorda(S,o);S.coins+=eredita(S);S.mute=o.mute;S.vib=o.vib;S.musica=o.musica;S.gioco=o.gioco;S.pres=o.pres;S.don=o.don;S.met=o.met;S.fes=o.fes;S.dec=o.dec;S.fie=o.fie;S.stri=o.stri;S.spR=o.spR;S.spi=o.spi;S.oss=o.oss;S.vis=o.vis;S.mut=o.mut;S.via=o.via;S.inc={...o.inc,sel:null,lv:[...o.inc.lv],cnt:[0,0,0,0,0,0,0]};S.fat=o.fat;S.quanti=o.quanti;S.inst=o.inst;S.col=o.col;S.car={...o.car,resta:0,off:[],t:o.car.resta>0?Date.now()+36e5:o.car.t};S.gdia=o.gdia;S.primo=o.primo||(o.runs?0:o.gioco);S.gemme=o.gemme+(o.sfi?.e==1?o.sfi.d:0);S.perm=o.perm;S.doppio=o.doppio;S.evento=o.evento;S.pub=o.pub;S.mer={visto:o.mer.visto,fatte:o.mer.fatte,r:[]};S.alb=o.alb;S.alb.mon+=o.life;S.stelle=o.stelle;if(o.sfi?.e==1)premiaS(o.sfi);if(sf)S.sfi=iniziaS(S,sf);if(zona=='osservatorio')cambia('orto');zolle();$('foglio').close();salva(true);aggiorna();{const z=CARATTERI[k]?.z;viaggio(S.gold-o.gold,MESTIERI[z]&&grado(o,z)<grado(S,z))}}
function prestigio(){const pronto=S.house>11;apri("Prestige",x=>{let xa,xm;if(haAlbero(S)){const b=x;[x,xm,xa]=schede(b,'prest',[['podere',"Nouvelle ferme",house(1),()=>0],['mestieri',"Métiers",crop(0,2),()=>0],['albero',"Arbre d'or",iconaPot('seme'),matureR]]);$('l-albero').addEventListener('click',vistoR);$('foglio').classList.add('prest','stel');schedaMest(xm);alberoOro(xa);if(!$('t-albero').hidden)vistoR()}else $('foglio').className='prest stel';
 // quanto guadagni: il podere di adesso, i semi, il podere nuovo
 const t=el('div','pvale'),v=el('div','ppoderi'),su=el('div','psemi'),n=el('b'),ns=el('small'),cf=el('div','pconf'),lato=(e)=>{const d=el('div'),b=el('b');d.append(el('small','',e),b);cf.append(d);return b},ora=lato("Tout ici");cf.append(el('i','','➜'));const poi=lato("Nouvelle ferme");
 su.append(icona(iconaPot('seme')),n,ns);v.append(icona(house(S.house)),su,icona(house(0)));const bs=el('div','barra'),is=el('i'),ps=el('small');bs.append(is);t.append(el('p','psub',"Tu quittes cette ferme pour une nouvelle, plus riche."),v,cf,bs,ps);x.append(t);rigaS(x,true);rigaDia(x);
 const meglio=el('p','avviso',"Si tu recommences maintenant, tu n'auras aucune graine d'or : mieux vaut attendre la première.");x.append(meglio);
 righeF.push(()=>{const q=semiOro(S),da=q?monetePerSemi(q,S):0,a=monetePerSemi(q+1,S);testo(n,'+'+num(q));testo(ns,NOMI_SEMI(q));meglio.hidden=!pronto||q>0;const tanto=(S.gold+q)*10>=1e4,pv=o=>tanto?'x'+num(1+o/10):`+${num(o*10)}%`;testo(ora,pv(S.gold));testo(poi,pv(S.gold+q));is.style.width=Math.max(0,Math.min(1,(S.life-da)/(a-da)))*100+'%';testo(ps,num(S.life)==num(a)?`Pièces pour la prochaine graine : ${num(Math.max(1,Math.ceil(a-S.life)))}`:`Prochaine graine : ${num(S.life)} / ${monT(a)}`)});
 // premi dei prestigi: la strada si vede finché ne manca uno
 if(S.runs<PODERI_STATUA){x.append(pagina2("Récompenses de prestige",S.runs==1?"1 effectué":`${S.runs} effectués`));for(const [px,nome,d,q] of [[iconaPot('carro'),"Charrette","Vend la récolte toute seule",1],[iconaPot('seme'),"Arbre des graines d'or","Des bonus au choix, pour toujours",1],[gallina(0),"Poulailler",`Nouvelle zone, dès la réparation ${CASA_POLLAIO}`,PODERI_POLLAIO],[teleI(),"Observatoire","Se construit pièce par pièce, et reste pour toujours",PODERI_OSS],[frutta(4),"Verger",`Nouvelle zone, dès la réparation ${CASA_FRUTTETO}`,PODERI_FRUTTETO],[animale('talpa','fermo'),"Troisième aide","Un par zone, à planter sur l'arbre",PODERI_TERZO],[figI(),"Septième mutation","Une de plus dans chaque zone",PODERI_SETTE],[figD('statua'),"Statue dorée","Une décoration qui ne s'achète pas",PODERI_STATUA]])if(S.runs<q)rigaPremio(x,px,nome,d,q-S.runs,0,['prestige','prestiges'])}
 // cosa resta e cosa no
 const due=el('div','due'),caro=num(Math.round(costoCasa({...S,house:11,runs:S.runs+1,eco:nuovo().eco,pod:{n:{...S.pod.n,altro:+(S.runs+1>=PODERI_SCELTA)}}})/costoCasa({...S,house:11})*10)/10);
 for(const [tit,voci] of [["Tu gardes",[[iconaPot('seme'),S.runs?"Graines d'or et arbre":"Graines d'or"],[GEMMA,"Diamants et achats"],[ALBUM,"Album et étoiles"],...(presiP().length?[[paesaggio(presiP()[0]),"Bonus des fermes"]]:[]),...(L=>L.length?[[MESTIERI[L[0]].px(),L.length>1?"Métiers":"Métier"]]:[])(Object.keys(MESTIERI).filter(z=>grado(S,z))),...(S.dec.visto?[[VASO,"Décorations"]]:[]),...(haOss(S)?[[teleI(),"Observatoire"]]:[]),...(haCarretto(S)?[[iconaPot('carro'),"Charrette"]]:[])]],["Repart de zéro",[[COIN,"Pièces et parcelles"],[animale('racc','fermo'),"Niveaux et aides"],[house(1),`Maison (coût x${caro})`],...(S.house>=CASA_STAGNO||S.runs?[[pesce(1),S.runs>=PODERI_FRUTTETO?"Étang, poulailler et verger":haPollaio(S)||S.runs>=PODERI_POLLAIO?"Étang et poulailler":"Étang"]]:[])]]]){const d=el('div'),u=el('ul');d.append(el('h3','',tit),u);for(const [px,q] of voci){const l=el('li');l.append(icona(px),el('span','',q));u.append(l)}due.append(d)}x.append(due);x.append(el('p','sugg',"Dans la nouvelle ferme, les prix de toutes les zones augmentent et les produits valent plus, surtout au potager, à l'étang et au verger."));
 const piede=el('div','ppiede');x.append(piede);x=piede;
 if(pronto&&S.runs+1>=PODERI_SCELTA)bot(x,"Choisir la nouvelle ferme",scegliPodere,'compra largo');
 else if(pronto)bot(x,"Repartir dans une nouvelle ferme",b=>{if(Date.now()-conferma>4000){conferma=Date.now();b.textContent="Sûr ? Touche encore pour recommencer";setTimeout(()=>b.textContent="Repartir dans une nouvelle ferme",4000);return}
   conferma=0;riparti(null)},'compra largo');
 else{const r=el('div','pcasa'),s=el('div','ctacche');for(let i=0;i<12;i++)s.append(el('i',i<S.house?'si':''));r.append(el('span','',"Termine d'abord la maison"),el('b','',`${S.house}/12`));x.append(r,s);bot(x,"Aller à la maison",casa,'compra largo')}})}
$('bprest').onclick=()=>{if(S.house>11||S.sfi?.e==1||S.runs&&!S.rec.visto&&!S.sfi)scelta.prest=0;else if(matureR())scelta.prest=2;prestigio()};
// ---------- albero dei semi d'oro: cinque rami, uno per zona più gli aiutanti sul tronco, ognuno con un bivio. Cresce con quello che si pianta. Si tocca un frutto, sotto si legge cosa fa, il pulsante lo pianta
const matureR=()=>FRUTTI_R.filter(k=>maturaR(S,k)).length,vistoR=()=>{if(S.ram.v!=S.gold){S.ram.v=S.gold;aggiorna();salva()}}; // il pallino va via quando si apre l'albero
// per ogni ramo: partenza, i due lati del bivio, punta
const POSTI_R={o:[[55,184],[37,168],[35,199],[14,182],[14,210],[37,223]],s:[[56,128],[42,106],[36,136],[16,116],[14,88],[38,80]],a:[[80,154],[67,108],[93,108],[80,82],[66,54],[94,54]],p:[[104,128],[118,106],[124,136],[144,116],[146,88],[122,80]],f:[[105,184],[123,168],[125,199],[146,182],[146,210],[123,223]],l:[[80,200]],i:[[12,149]],g:[[148,149]],c:[[80,18]],n:[[80,227]],r1:[[22,262]],r2:[[52,276]],r3:[[80,262]],r4:[[108,276]],r5:[[138,262]],r6:[[28,340]],r7:[[132,340]],to:[[24,44]],ts:[[52,28]],tp:[[108,28]],tf:[[136,46]],wo:[[24,404]],ws:[[62,404]],wp:[[98,404]],wf:[[136,404]],u:[[80,308],[58,334],[102,334],[80,362]],s1:[[30,304]],s2:[[130,304]]};
const RAMO_G={o:{c:['#2f7a3a','#58b04a','#9be06a'],n:[60,216],da:[80,197],via:[70,189]},s:{c:['#1f6f8f','#3fa6c4','#8fe0ee'],n:[26,64],da:[80,164],via:[70,138]},a:{c:['#6a4a9c','#9a74cc','#cfb0f2'],n:[80,133]},p:{c:['#b8742a','#e8a83c','#ffdc7a'],n:[134,64],da:[80,164],via:[90,138]},f:{c:['#a83a5c','#e0688c','#ffb0c4'],n:[102,216],da:[80,197],via:[90,189]}}; // colori delle foglie, posto del nome, attacco al tronco
// quali frutti si vedono: ogni passo spunta quando si è piantato quello prima, i rami di pollaio e frutteto con la loro zona
const spuntaR=(k,i)=>k=='u'?ram(S,'l')>0&&gradinoR(i)<=ram(S,k):RAMI.includes(k)?apertoR(S,k)&&gradinoR(i)<=ram(S,k):k=='l'||RADICI.includes(k)||SEGRETI.includes(k)||TERZO_R.includes(k)&&apertoR(S,{wp:'p',wf:'f'}[k])||(CHIOMA_R.includes(k)?ram(S,'c')>0&&apertoR(S,k):k=='n'?ram(S,'c')>0:k=='c'?RAMI.some(r=>ram(S,r)>1):INNESTI[k].every(r=>ram(S,r)>1));
const nascostoR=k=>SEGRETI.includes(k)&&!ram(S,k)&&!fattaR(S,k),latoI=i=>gradinoR(i)==1?i-1:gradinoR(i)==3?i-4:-1; // lato del bivio di un frutto, -1 se non è un bivio
const statoR=(k,i)=>{const l=ram(S,k),q=k=='n'?l:gradinoR(i);if(l>q)return latoI(i)>=0&&(q>1?S.ram.b2[k]||0:latoR(S,k))!=latoI(i)?'altro':'fatto';return l<q||chiusoR(S,k)?'chiuso':maturaR(S,k)?'maturo':'prossimo'};
// cornici tonde dei frutti, una per stato
for(const [k,D] of Object.entries({chiuso:[[8,'#141a30'],[7,'#4a5480']],prossimo:[[9,'#141a30'],[8,'#7382bd']],altro:[[8,'#1c2333'],[7,'#4a5068']],maturo:[[11,'#ffffff'],[9,'#3f8f4a']],fatto:[[11,'#7a4a12'],[10,'#f0b429'],[8,'#fff3c0']]})){const o=new Px(23,23);for(const [r,q] of D)o.disc(11,11,r,q);const v=o.img(),e=el('canvas');e.width=e.height=23;e.getContext('2d').drawImage(v,0,0);document.documentElement.style.setProperty('--fr-'+k,`url(${e.toDataURL()})`)}
let frutto=null;
const AW=160,AH=424,SUOLO_R=238,CIELI_R=[['#161c48','#1a2154','#1f2862','#263071','#2e3a80'],['#2b2a66','#4a3a80','#8a4f8c','#d0708a','#f2a07a'],['#5fb4e8','#7cc6ee','#9ad6f2','#c4e8f0','#ffe9b0']]; // notte, alba, giorno: cambiano con quanto si è piantato
function disegnaAlbero(c){const g=c.getContext('2d'),R=(x,y,w,h,q)=>{g.fillStyle=q;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},disco=(x,y,r,q)=>{for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(r*r+r*.6-j*j));R(x-w,y+j,w*2+1,1,q)}};c.width=AW;c.height=AH;
 const ora=ram(S,'c')?2:RAMI.reduce((t,k)=>t+ram(S,k),0)>5?1:0,sole=ora>1,cielo=CIELI_R[ora];
 cielo.forEach((q,i)=>{R(0,i*48,AW,49,q);if(i)for(let x=i%2;x<AW;x+=2)R(x,i*48-1,1,1,q)});
 if(!sole)for(let i=0;i<90;i++){const x=rnd(i,3)*AW,y=rnd(i,8)*(ora?100:200);R(x,y,1,1,i%5?'#8fa0e8':'#fff3b8');if(!ora&&i%11==0){R(x-1,y,3,1,'#c9d2ff');R(x,y-1,1,3,'#c9d2ff')}}
 if(sole){disco(136,22,11,'#ffe27a');disco(136,22,8,'#fff3b8')}else{const o=new Px(17,17);o.disc(8,8,7,'#fff3c4');o.disc(11,6,6,null);g.drawImage(o.img(),134,8)}
 // prato, e sotto la terra con sassi e lombrichi
 for(let x=0;x<AW;x++){const y=SUOLO_R-Math.round(Math.sin(x/AW*Math.PI)*4);R(x,y,1,AH-y,'#5b3a26');R(x,y,1,7,'#3f8f4a');R(x,y,1,2,'#6fb858');R(x,y+7+rnd(x,4)*3,1,2,'#24583a');if(rnd(x,1)<.2)R(x,y-2,1,2,'#6fb858')}
 R(0,282,AW,AH-282,'#4a2e1f');for(let x=0;x<AW;x+=2)R(x,281,1,1,'#4a2e1f');for(let i=0;i<46;i++){const x=rnd(i,21)*AW,y=SUOLO_R+14+rnd(i,22)*68;R(x,y,2,1,i%3?'#6d4830':'#3d2519')}
 for(const [x,y,r] of [[8,284,4],[66,298,5],[94,310,4],[152,285,4],[80,284,3],[58,314,3],[104,294,3]]){disco(x,y,r,'#2e1c1a');disco(x,y,r-1,'#8d8a94');R(x-1,y-r+1,2,1,'#c3c1ca')}
 for(const [x,y] of [[34,286],[118,251],[64,250]])for(let i=0;i<9;i++)R(x+i,y+Math.sin(i*1.1)*1.6,1,2,i==4?'#ffc4c4':'#e58a94');
 const L=[],curva=(p,q,r,a,b)=>{const n=Math.ceil(Math.hypot(r[0]-p[0],r[1]-p[1])*1.6);for(let i=0;i<=n;i++){const t=i/n,u=1-t;L.push([u*u*p[0]+2*u*t*q[0]+t*t*r[0],u*u*p[1]+2*u*t*q[1]+t*t*r[1],a+(b-a)*t])}},ramo=(p,q,a,b)=>curva(p,[(p[0]+q[0])/2,(p[1]+q[1])/2],q,a,b);
 // chiome dietro ai rami, ogni zona del suo colore: grandi dove si è piantato
 const argento=ram(S,'s2'),chioma=(x,y,r,K)=>{const C=argento?[K[0],'#aebbd0','#ffffff']:K;const n=x*3+y,F=[[x,y,Math.round(r*.7)]];for(let i=0;i<9;i++){const a=i/9*2*Math.PI+rnd(n,2);F.push([x+Math.cos(a)*r*.75,y+Math.sin(a)*r*.6,Math.round(r*(.45+rnd(n,i)*.2))])}
  F.forEach(([a,b,q])=>disco(a,b,q+1,'#14202e'));F.forEach(([a,b,q])=>disco(a,b,q,C[0]));F.forEach(([a,b,q])=>disco(a-1,b-2,Math.max(1,q-3),C[1]));for(let i=0;i<r*2;i++){const a=rnd(n,i+20)*2*Math.PI,d=rnd(n,i+50)*r*.85;R(x+Math.cos(a)*d,y+Math.sin(a)*d*.8-1,2,1,C[2])}};
 const vivi=RAMI.filter(k=>apertoR(S,k));
 for(const k of vivi)POSTI_R[k].forEach(([x,y],i)=>{const st=spuntaR(k,i)&&statoR(k,i);if(st&&st!='altro')chioma(x,y,st=='fatto'?i>3?13:14:st=='maturo'?11:8,RAMO_G[k].c)});
 // seconda chioma: un ciuffo per zona attorno alla Cima, del colore del suo ramo
 const alta=CHIOMA_R.filter(k=>spuntaR(k,0));for(const k of alta){const [x,y]=POSTI_R[k][0],st=statoR(k,0);chioma(x,y,st=='fatto'?14:st=='maturo'?11:8,RAMO_G[k[1]].c);curva([80,36],[80+(x-80)*.4,y+14],[x,y],ram(S,k)?4:3,2)}
 // legno: prima il contorno, poi il colore, poi luce e ombra
 for(const v of [-1,1]){curva([80,224],[80+v*8,234],[80+v*24,238],9,2)}
  // radici: grosse e chiare quelle piantate, sottili le altre
 RADICI.forEach((k,i)=>{if(k=='r6'||k=='r7')return;const [x,y]=POSTI_R[k][0],si=ram(S,k)>0;curva([80+(i-2)*4,234],[80+(x-80)*.35,i%2?262:250],[x,y],si?7:4,si?3:2)});
 ['s1','s2'].forEach((k,i)=>{if(!nascostoR(k))curva(POSTI_R[i?'r4':'r2'][0],[POSTI_R[k][0][0],284],POSTI_R[k][0],3,2)});
 // sotto terra: la Memoria nasce dalla seconda radice, il Fattore dalla quarta, il ramo delle mutazioni da quella di mezzo
 {const P=POSTI_R,l=ram(S,'u'),m=ram(S,'r6')>0;const q=ram(S,'r7')>0;curva(P.r2[0],[52,310],P.r6[0],m?6:3,m?3:2);curva(P.r4[0],[108,310],P.r7[0],q?6:3,q?3:2);for(const k of TERZO_R)if(spuntaR(k,0)){const [x,y]=P[k][0],s=k=='wo'||k=='ws'?P.r6[0]:P.r7[0],si=ram(S,k)>0;curva(s,[s[0]+(x-s[0])*.3,y-30],[x,y],si?6:3,si?3:2)}if(ram(S,'l')){curva(P.r3[0],[80,285],P.u[0],l?7:4,l?5:2);if(l){ramo(P.u[0],P.u[1],4,3);ramo(P.u[0],P.u[2],4,3)}if(l>1)ramo(P.u[1+latoR(S,'u')],P.u[3],3,2)}}
 const la=ram(S,'a');curva([80,236],[79,176],[80,ram(S,'c')?24:la>2?70:la>1?84:la?116:148],15,3);
 for(const k of vivi){const P=POSTI_R[k],l=ram(S,k),G=RAMO_G[k],b=k=='a'?[80,138]:P[0];if(G.da)curva(G.da,G.via,P[0],7,5);if(l){ramo(b,P[1],4,3);ramo(b,P[2],4,3)}if(l>1&&k!='a')ramo(P[1+latoR(S,k)],P[3],3,2);if(l>2){const t=k=='a'?[80,78]:P[3];ramo(t,P[4],3,2);ramo(t,P[5],3,2)}}
 for(const k in INNESTI)if(spuntaR(k,0))for(const r of INNESTI[k]){const p=POSTI_R[r][3],q=POSTI_R[k][0];curva(p,[q[0]+(q[0]<80?-4:4),(p[1]+q[1])/2],q,2,2)}
 for(const [x,y,w] of L)R(x-w/2-1,y-w/2-1,w+2,w+2,INK);for(const [x,y,w] of L)R(x-w/2,y-w/2,Math.max(1,w),Math.max(1,w),sole?'#a8692c':'#84512c');
 for(const [x,y,w] of L)if(w>2){R(x-w/2,y,1,1,sole?'#ffd27a':'#b98248');if(w>5&&rnd(Math.round(x),Math.round(y))<.3)R(x+rnd(Math.round(y),2)*w/2-1,y,1,2,'#5d3418')}}
function alberoOro(x){const testa=el('div','atesta'),n=el('b'),t=el('span'),t1=el('strong'),box=el('div','albero'),c=el('canvas'),car=el('div','riga acarta'),fo=el('div','foto'),d=el('div'),no=el('b'),ef=el('strong','ora'),de=el('small'),b=el('button','compra'),pr=el('span','prezzo'),FF={};let B=[],sicuro=0;
 t.append(t1,el('small','',"Même plantées, elles donnent leur +10%"));testa.append(icona(iconaPot('seme')),n,t);c.setAttribute('aria-hidden','true');x.append(testa,box,car);d.append(no,ef,de);b.append(pr,icona(iconaPot('seme')));car.append(fo,d,b);
 for(const k of [...FRUTTI_R,'x'])FF[k]=FRUTTI[k]();
 // si rifà a ogni frutto piantato, perché spuntano rami nuovi
 const cresce=()=>{B=[];box.replaceChildren(c);disegnaAlbero(c);if(ram(S,'s1')&&!calmo)for(let i=0;i<14;i++){const e=el('i','lucciola');e.style.left=6+rnd(i,31)*88+'%';e.style.top=12+rnd(i,32)*58+'%';e.style.animationDelay=-rnd(i,33)*4+'s';box.append(e)}
  for(const k of RAMI)if(apertoR(S,k)){const e=el('span','anome',ALBERO[k].n),[X,Y]=POSTI_R[k][0],P=ram(S,k)?RAMO_G[k].n:[k=='s'?X-22:k=='p'?X+22:X,k=='o'||k=='f'?Y+17:Y-17];e.style.left=P[0]/AW*100+'%';e.style.top=P[1]/AH*100+'%';e.setAttribute('aria-hidden','true');box.append(e)}
  {const e=el('span','anome',"Racines");e.style.left='50%';e.style.top=284/AH*100+'%';e.setAttribute('aria-hidden','true');box.append(e)}
  {const e=el('span','anome',"Troisième aide");e.style.left='50%';e.style.top=386/AH*100+'%';e.setAttribute('aria-hidden','true');box.append(e)}
  for(const k of FRUTTI_R)POSTI_R[k].forEach(([X,Y],i)=>{if(!spuntaR(k,i))return;const q=el('button','frutto');q.style.left=X/AW*100+'%';q.style.top=Y/AH*100+'%';q.append(icona(nascostoR(k)?FF.x[0]:FF[k][i]));q.onclick=()=>{frutto=[k,i];sicuro=0;suono(440);mostra()};q.dataset.r=k+i;box.append(q);B.push([q,k,i])})};
 // si parte dal frutto più conveniente fra i prossimi
 const primo=()=>{const k=FRUTTI_R.filter(k=>!chiusoR(S,k)&&ram(S,k)<maxR(k)).sort((a,b)=>costoRamo(a,ram(S,a))-costoRamo(b,ram(S,b)))[0]||'l';return[k,k=='n'||!conBivio(k)?0:[0,1,3,4][ram(S,k)]]};
 const bivio=(k,i)=>conBivio(k)&&latoI(i)>=0;
 const mostra=()=>{const [k,i]=frutto,buio=nascostoR(k),[a,e,f]=buio?["Fruit secret",k=='s1'?"S'ouvre après 50 poissons géants. Ensuite, il se plante avec des graines":"S'ouvre avec une étoile sur chaque vignette d'une page de l'album. Ensuite, il se plante avec des graines","Exploit à accomplir"]:ALBERO[k].f[i];testo(no,a);testo(ef,f);testo(de,bivio(k,i)&&ram(S,k)<=gradinoR(i)?`Bifurcation : choisis un seul côté. ${e}`:e);fo.textContent='';fo.append(icona(buio?FF.x[0]:FF[k][i]),el('span','liv',ALBERO[k].n));rinfresca()};
 const salta=(k,i)=>{const q=box.querySelector(`[data-r=${k+i}]`);if(!calmo&&q)q.classList.add('salta')};
 b.onclick=()=>{const [k,i]=frutto,st=statoR(k,i);
  if(st=='altro'){if(!puoCambiareR(S,k,gradinoR(i)))return;if(Date.now()-sicuro>4000){sicuro=Date.now();rinfresca();setTimeout(()=>{if(b.isConnected)rinfresca()},4100);return}sicuro=0;cambiaR(S,k,gradinoR(i));suono(523,659,784)}
  else if(k=='r7'&&st=='fatto'){S.fat=S.fat?0:1;suono(440,S.fat?554:330);salva(true);rinfresca();return}
  else{if(st!='maturo'||!piantaR(S,k,latoI(i)))return;delete S.ram.rifatto;if(k=='l')messaggio("Les mutations sont prêtes : elles sont dans le tiroir en haut !");if(k=='r7')messaggio("Le régisseur est au travail : il achète les améliorations tout seul. Tu peux l'arrêter dans Améliorer.");suono(523,659,784,1047)}
  zolle();cresce();salta(k,i);if(st!='altro'&&k!='n'){if(conBivio(k)&&ram(S,k)<maxR(k)&&maturaR(S,k))frutto=[k,[0,1,3,4][ram(S,k)]];else if(matureR())frutto=primo()}salva(true);aggiorna();mostra();centra(true)};
 righeF.push(()=>{const [k,i]=frutto,st=statoR(k,i),v=liberiR(S),co=costoRamo(k,k=='n'?ram(S,k):gradinoR(i)),cambio=st=='altro'&&puoCambiareR(S,k,gradinoR(i)),ok=st=='maturo';testo(n,num(v));testo(t1,(v==1?"graine d'or":"graines d'or")+" à planter");
  if(k=='n'){const q=ram(S,k),v=OGNI_AN-q%OGNI_AN;testo(ef,(q?`Tout +${num(Math.round(anelliR(q)*100))}%. `:'')+(v==1?"Le prochain anneau est spécial : +50% !":`Anneaux avant le spécial : ${v}`))}
  const ft=k=='r7'&&st=='fatto';testo(pr,ft?S.fat?"Actif":"En pause":st=='fatto'?"Planté":st=='altro'?!cambio?"Dès la prochaine ferme":Date.now()-sicuro<4000?"Sûr ? Touche encore":"Changer de côté : gratuit":st=='chiuso'?SEGRETI.includes(k)?impresaR(S,k).join(' / '):TERZO_R.includes(k)?`Dès le prestige ${PODERI_TERZO}`:k=='c'?`D'abord ${CIMA_R} branches complètes`:INNESTI[k]?"D'abord les deux branches voisines":"D'abord celui du dessous":num(co));b.disabled=!ok&&!cambio&&!ft;b.classList.toggle('max',st=='fatto'&&!ft);b.classList.toggle('fermi',ft&&!S.fat);b.classList.toggle('scritta',st=='fatto'||st=='altro'||st=='chiuso');b.setAttribute('aria-label',`${no.textContent}: ${pr.textContent}${ok?" graines d'or, planter":''}`);
  for(const [q,r,j] of B){const st=statoR(r,j);classe(q,'frutto'+' '+st+(r==k&&j==i?' scelto':'')+(q.classList.contains('salta')?' salta':''));q.setAttribute('aria-label',`${ALBERO[r].n}, ${nascostoR(r)?"Fruit secret":ALBERO[r].f[j][0]}: ${{fatto:'planté',maturo:"peut être planté",prossimo:"il manque des graines",altro:"l'autre côté de la bifurcation",chiuso:'verrouillé'}[st]}`)}});
 if(!frutto||matureR()||!spuntaR(...frutto))frutto=primo();cresce();mostra();
 // l'albero è alto e si scorre: si parte dal frutto scelto, e dopo aver piantato si va al prossimo solo se non si vede
 function centra(dolce){const f=$('fcorpo'),q=box.querySelector('.scelto');if(!q||!q.offsetParent)return;const a=q.getBoundingClientRect(),z=f.getBoundingClientRect(),su=z.top+(testa.getBoundingClientRect().bottom-z.top),giu=z.bottom-car.offsetHeight;if(dolce===true&&a.top>su&&a.bottom<giu)return;f.scrollBy({top:(a.top+a.bottom)/2-(Math.max(su,z.top)+giu)/2,behavior:dolce===true&&!calmo?'smooth':'auto'})}requestAnimationFrame(centra);$('l-albero')?.addEventListener('click',()=>requestAnimationFrame(centra))}
$('bcasa').onclick=()=>zona=='stagno'?schedaStagno():zona=='pollaio'?schedaPollaio():zona=='frutteto'?schedaFrutteto():casa();$('bcasa2').onclick=casa;
// ---------- codice di salvataggio: tutta la partita in un testo da copiare e incollare altrove
const passa=async(dati,T)=>new Uint8Array(await new Response(new Blob([dati]).stream().pipeThrough(T)).arrayBuffer());
async function creaCodice(){S.t=Date.now();const b=new TextEncoder().encode(JSON.stringify(S));let q='z',d;try{d=await passa(b,new CompressionStream('deflate'))}catch{q='j';d=b}
 let s='';for(const x of d)s+=String.fromCharCode(x);return'FATT'+q+btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'')+'.'}
async function leggiCodice(testo){const m=testo.replace(/\s/g,'').match(/FATT([zj])([\w-]+)\./);if(!m)return null;
 try{let d=Uint8Array.from(atob(m[2].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));if(m[1]=='z')d=await passa(d,new DecompressionStream('deflate'));const r=JSON.parse(new TextDecoder().decode(d));return valido(r)&&typeof r.name=='string'?r:null}catch{return null}}
async function copia(area){try{await navigator.clipboard.writeText(area.value);return true}catch{}area.focus();area.select();area.setSelectionRange(0,area.value.length);try{return document.execCommand('copy')}catch{return false}}
function campoCodice(x){const l=el('label','',"Colle ton code ici"),a=el('textarea','codice'),e=el('p','esito');l.htmlFor=a.id='incolla';a.rows=3;a.autocapitalize='off';a.spellcheck=false;a.setAttribute('autocomplete','off');e.setAttribute('role','status');x.append(l,a);let sicuro=0;
 bot(x,"Reprendre la partie",async b=>{const r=await leggiCodice(a.value);if(!r){sicuro=0;b.textContent="Reprendre la partie";e.textContent=a.value.trim()?"Le code n'est pas complet : copie tout, de FATT jusqu'au point final.":"Colle d'abord le code ci-dessus.";suono(160);return}
  if(S.name&&Date.now()-sicuro>4000){sicuro=Date.now();b.textContent=`Sûr ? Touche encore : la partie ${deN(r.name.slice(0,14))} remplacera celle-ci`;return}
  r.name=r.name.slice(0,14);carica(r);cambia('orto');$('foglio').close();riprendi();salva(true);suono(523,659,784);messaggio(`Te revoilà à la ferme ${deN(S.name)} !`)},'compra largo');x.append(e)}
function codice(){apri("Ton code",X=>{$('foglio').className='prest opz';const x=el('div','ocarta'),y=el('div','ocarta');X.append(x,y);x.append(el('h3','pagina',"Sauvegarde ta partie"),el('p','',ospite?"Ici, le jeu ne peut pas retenir ta progression. Avant de partir, copie le code et garde-le, par exemple dans les notes du téléphone. À ton retour, colle-le et reprends où tu en étais.":"Le code contient toute ta partie : il sert à continuer sur un autre téléphone ou navigateur."));
  const a=el('textarea','codice');a.id='codice';a.readOnly=true;a.rows=3;a.setAttribute('aria-label',"Ton code");x.append(a);const b=bot(x,"Copier le code",async b=>{a.value=await creaCodice();const ok=await copia(a);b.textContent=ok?"Copié ! Colle-le en lieu sûr":"Maintiens le doigt sur le code et choisis Copier";if(ok)suono(660,880)},'compra largo');b.disabled=true;creaCodice().then(c=>{a.value=c;b.disabled=false});
  x.append(el('p','sugg',"Le code vaut pour l'instant présent : si tu continues, copies-en un nouveau."));y.append(el('h3','pagina',"Tu as déjà un code ?"));campoCodice(y)})}
// ---------- segnala un problema: il testo lo manda chi gioca, con l'app che vuole. Il gioco non spedisce niente da solo
let bozza='',guaio='',conPartita=true;addEventListener('error',e=>{if(e.message)guaio=`${e.message} (${e.lineno}:${e.colno})`});
const mandaT=navigator.share&&!window.claude?.use?t=>navigator.share({text:t}):null;
const versioneG=()=>{const d=new Date(document.lastModified);return[SITO?'sito':'claude',Date.now()-d>36e5?d.toLocaleString('it'):''].join(' ').trim()},telefonoG=()=>navigator.userAgent;
async function segnalazione(){return[bozza.trim(),'',`Jeu : ${versioneG()}`,`Téléphone : ${telefonoG()}`,`Écran : ${innerWidth} x ${innerHeight}, ${lingua}`,`Domaine ${S.runs+1}, maison ${S.house} sur 12, zone ${zona}, jour ${giornoDi(S.gioco)}`,...(guaio?[`Erreur : ${guaio}`]:[]),...(conPartita?['',await creaCodice()]:[])].join('\n')}
function apriSegnala(){apri("Signaler un problème",X=>{$('foglio').className='prest opz';const x=el('div','ocarta'),l=el('label','',"Que s'est-il passé ?"),a=el('textarea','codice racconto'),e=el('p','esito'),t=el('textarea','codice');X.append(x);l.htmlFor=a.id='racconto';a.rows=4;a.maxLength=1000;a.value=bozza;a.placeholder="Par exemple : je touche le poulailler et rien ne se passe";a.oninput=()=>bozza=a.value;e.setAttribute('role','status');
 x.append(l,a,el('p','',"Avec ton message partent le type de téléphone, la version du jeu et où tu en es."));
 const p=el('button','ovoce oleva'),w=el('span'),k=el('i');w.append(el('b','',"Ajouter ma partie"),el('small','',"Un code pour revoir le moment exact"));p.append(icona(DISCO_I),w,k);p.setAttribute('role','switch');const mostra=()=>{p.setAttribute('aria-checked',conPartita);k.textContent=conPartita?"Oui":"Non"};mostra();p.onclick=()=>{conPartita=!conPartita;mostra()};x.append(p);
 const pronta=()=>{if(bozza.trim())return true;e.textContent="Écris d'abord ce qui s'est passé.";a.focus();suono(160);return false};
 if(mandaT)bot(x,"Envoyer le signalement",async()=>{if(!pronta())return;const s=await segnalazione();try{await mandaT(s);e.textContent=''}catch(r){if(r?.name!='AbortError')e.textContent="Impossible ici : copie-le"}},'compra largo');
 t.readOnly=true;t.rows=3;t.hidden=true;t.setAttribute('aria-label',"Ton signalement");bot(x,"Copier le signalement",async()=>{if(!pronta())return;t.value=await segnalazione();t.hidden=false;const ok=await copia(t);e.textContent=ok?"Copié ! Colle-le maintenant dans un message.":"Appuie longuement sur le texte et choisis Copier";if(ok)suono(660,880)},mandaT?'neutro largo':'compra largo');
 x.append(e,t,el('p','sugg',"Tu choisis à qui l'envoyer : à la personne qui t'a invité à essayer le jeu, par exemple avec WhatsApp."))})}
// ---------- lingua: ogni lingua è un file con tutto il gioco. Si cambia senza ricaricare: il gioco nuovo si accende al posto del vecchio, nello stesso istante e con la stessa partita
let voluta=lingua;const segnaL=l=>{for(const b of document.querySelectorAll('[data-l]')){const si=b.dataset.l==l;b.setAttribute('aria-pressed',si);b.classList.toggle(b.classList.contains('ovoce')?'scelta':'si',si)}};
function cambiaLingua(l){if(l==voluta)return;voluta=l;segnaL(l);if(l==lingua)return;caricaLingua(l).then(()=>{if(voluta!=l||!vitaG.viva)return;
  try{localStorage.setItem('lingua',l)}catch{location.hash=l}salva(true);accendi(l,{S:prova?JSON.parse(prova):S,zona:prova?'orto':zona,om:{x:om.x,y:om.y},bestie,conta,scelta,ac,mus,fru,pausaN,donoT,invito,nuovaV,su:$('campo').scrollTop,nome:$('inome').value,finestra:$('foglio').open&&inLingua()})},()=>{if(voluta==l){voluta=lingua;segnaL(lingua)}})}
const inLingua=()=>!!document.querySelector('#fcorpo [data-l]'),altreLingue=async()=>{for(const l in LINGUE)await caricaLingua(l).catch(()=>{})}; // pronte prima che si tocchi il tasto
function riporta(c){invito=c.invito;nuovaV=c.nuovaV;ac=c.ac;Object.assign(mus,c.mus);fru=c.fru;Object.assign(scelta,c.scelta);pausaN=c.pausaN;donoT=c.donoT;$('inome').value=c.nome;if(!S.name)return;
 Object.assign(om,c.om);for(const k in bestie)bestie[k]={...c.bestie[k]};Object.assign(conta,c.conta);if(c.zona!=zona)cambia(c.zona);passo();$('campo').scrollTop=c.su;if(c.finestra)sceltaLingua()}
function sceltaLingua(){altreLingue();apri("Langue",x=>{$('foglio').className='prest opz';for(const l in LINGUE){const b=el('button','ovoce'+(l==lingua?' scelta':'')),w=el('span');b.dataset.l=w.lang=l;w.append(el('b','',LINGUE[l]));if(l==lingua)w.append(el('small','',"Utilisée"));b.append(icona(MONDO_I),w);b.setAttribute('aria-pressed',l==lingua);b.onclick=()=>cambiaLingua(l);x.append(b)}
 x.append(el('p','sugg righe2',"Ta partie ne change pas : seuls les mots changent."))})}
for(const l in LINGUE){const b=el('button',l==lingua?'si':'',LINGUE[l]);b.type='button';b.dataset.l=b.lang=l;b.autofocus=l==lingua;b.setAttribute('aria-pressed',l==lingua);b.onclick=()=>cambiaLingua(l);$('ilingue').append(b)}
$('bcodice').onclick=()=>apri("Reprendre",x=>{$('foglio').className='prest opz';const y=el('div','ocarta');x.append(y);y.append(el('h3','pagina',"Continue ta ferme"));campoCodice(y)});
// a chi gioca senza account lo si ricorda ogni tanto, senza finestre
let promemoria=300;function passoCodice(d){if(!ospite||prova||S.guida)return;promemoria-=d;if(promemoria<=0&&libero()&&Date.now()>msgT){promemoria=600;messaggio("Avant de partir, copie le code : touche ton nom en haut.")}}

// ---------- gioco installato: solo sul sito, la copia su Claude non ha il manifesto
const comeApp=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const MELA=/iphone|ipad|ipod/i.test(navigator.userAgent)||navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1;let invito=null;
function installa(){S.inst=Math.max(S.inst||0,1);apri("Installer le jeu",X=>{$('foglio').className='prest opz';const x=el('div','ocarta inst'),i=el('img');i.src='icona-192.png';i.alt='';X.append(x);
  x.append(i,el('p','',"Le jeu a sa propre icône sur le téléphone, s'ouvre sans la barre du navigateur et marche aussi sans connexion."));
  const passi=(t,L)=>{const y=el('div','ocarta'),o=el('ol');y.append(el('h3','pagina',t));for(const l of L)o.append(el('li','',l));y.append(o);X.append(y);return y};
  if(invito){bot(x,"Installer",async()=>{const v=invito;if(!v)return;invito=null;v.prompt();const {outcome}=await v.userChoice;$('foglio').close();if(outcome=='accepted'){S.inst=2;salva(true)}},'compra largo');x.append(el('p','sugg',"Ta partie continue où elle en est."))}
  else if(MELA){const y=passi("Copie d'abord ta partie",["Sur iPhone et iPad, le jeu installé repart de zéro : copie le code pour emporter ta ferme."]);y.querySelector('ol').className='uno';
   const a=el('textarea','codice');a.readOnly=true;a.rows=2;a.setAttribute('aria-label',"Ton code");y.append(a);const b=bot(y,"Copier le code",async b=>{a.value=await creaCodice();const ok=await copia(a);b.textContent=ok?"Copié !":"Maintiens le doigt sur le code et choisis Copier";if(ok)suono(660,880)},'compra largo');b.disabled=true;creaCodice().then(c=>{a.value=c;b.disabled=false});
   passi("Puis installe",["Touche Partager, le carré avec la flèche vers le haut. Si tu ne le vois pas, cherche dans le menu du navigateur.","Descends et choisis Sur l'écran d'accueil.","Ouvre le jeu depuis sa nouvelle icône, touche J'ai un code de sauvegarde et colle-le."])}
  else passi("Comment faire",["Ouvre le menu du navigateur : souvent trois points ou trois lignes.","Choisis Installer l'application ou Ajouter à l'écran d'accueil.","Si tu ne trouves pas l'option, ouvre cette page dans Chrome."])})}
// l'invito compare una volta sola, quando la fattoria è già avviata
function passoInst(){if(SITO&&!S.inst&&!S.guida&&!prova&&(S.house>2||S.runs)&&(invito||MELA)&&!comeApp()&&libero()&&Date.now()>msgT){S.inst=1;messaggio("Tu veux le jeu sur ton téléphone, avec son icône ? Touche ici.",installa)}}
if(SITO){addEventListener('beforeinstallprompt',e=>{e.preventDefault();invito=e});addEventListener('appinstalled',()=>{invito=null;S.inst=2;salva(true)});
 if(comeApp())navigator.storage?.persist?.().catch(()=>{});
 // versione nuova: si scarica da sola e parte alla prossima apertura, o subito toccando il messaggio
 const sw=navigator.serviceWorker;if(sw){const prima=!!sw.controller;let vista=Date.now();sw.register('sw.js',{updateViaCache:'none'}).then(r=>{suDoc('visibilitychange',()=>{if(!document.hidden&&Date.now()-vista>6e5){vista=Date.now();r.update().catch(()=>{})}})}).catch(()=>{});
  sw.addEventListener('controllerchange',()=>{if(prima)nuovaV=1})}
 const torna=()=>{if(document.hidden||ricarico)return;if(!mia()||nuovaV&&!prova&&libero())ricarica()};
 suDoc('visibilitychange',torna,true);addEventListener('focus',()=>{if(!mia())torna()})}
function passoVersione(){if(nuovaV==1&&!prova&&!S.guida&&libero()&&Date.now()>msgT){nuovaV=2;messaggio("Il y a une nouvelle version du jeu ! Touche ici pour mettre à jour.",()=>{salva(true);ricarica()})}}

// ---------- statistiche e aiuto
function statistiche(){apri("Statistiques",x=>{const [xn,xr]=schede(x,'stat',[['numeri',"Les chiffres",iconaPot('tempo'),()=>0],['resa',"Rendement",COIN,()=>0]]);$('foglio').className='schede prest stati';schedaResa(xr);x=xn;
 const testa=el('div','stesta'),td=el('div'),tg=el('strong');td.append(el('b','',`Ferme ${deN(S.name)}`),el('small','',"Temps de jeu"),tg);testa.append(icona(house(S.house)),td);x.append(testa);righeF.push(()=>testo(tg,dur(S.gioco)));let t;
 const parte=n=>{x.append(el('h3','pagina',n));t=el('dl','stat');x.append(t)};
 // f: il valore; se c'è anche max, sotto compare la barra
 const v=(px,n,f,max)=>{const r=el('div'),d=el('dd'),b=max&&el('div','avanza'),i=b&&el('i');r.append(icona(px),el('dt','',n),d);if(b){b.append(i);r.append(b)}t.append(r);righeF.push(()=>{const q=f();testo(d,max?`${num(q)} sur ${max}`:q+'');if(b){const w=Math.min(100,q/max*100)+'%';if(i.style.width!=w)i.style.width=w;r.classList.toggle('piena',q>=max)}})};
 parte("Ton histoire");v(COIN,"Pièces gagnées en tout",()=>num(S.alb.mon+S.life));v(DONO,"Jours joués",()=>S.pres.n+'');v(iconaPot('seme'),"Prestiges",()=>S.runs+'');if(S.primo)v(iconaPot('tempo'),"Premier prestige après",()=>dur(S.primo));v(GEMMA,"Diamants à dépenser",()=>num(S.gemme));if(haRichieste(S)||S.mer.fatte)v(BACHECA,"Demandes terminées",()=>S.mer.fatte+'');
 parte("Cette ferme");v(house(1),"Réparations de la maison",()=>S.house,12);v(crop(0,2),"Légumes débloqués",()=>S.unl,COLTURE.length);if(haStagno(S))v(pesce(1),"Poissons débloqués",()=>S.st.unl,PESCI.length);if(haPollaio(S))v(gallina(0),"Poules débloquées",()=>S.po.unl,GALLINE.length);if(haFrutteto(S))v(frutta(4),"Fruits débloqués",()=>S.fr.unl,FRUTTA.length);v(iconaPot('zappa'),"Parcelles",()=>S.plots.length+'');
 if(haAlbum(S)||S.dec.visto||trovatiR(S)){parte("Collections");if(haAlbum(S))v(STELLA,"Étoiles",()=>S.stelle,STELLE_MAX);if(S.dec.visto)v(VASO,"Décorations",()=>bellezza(S),TOT_DEC);if(quanteM())v(figI(),"Mutations débloquées",quanteM,totM());if(haOss(S))v(teleI(),"Constellations allumées",()=>S.oss.n,6);if(S.fes.tot)v(ICONE_F[0],"Fêtes terminées",()=>S.fes.tot+'');if(S.car.n)v(MERCANTE,"Affaires avec le marchand",()=>S.car.n+'');if(S.col.n.some(q=>q))v(colosso(0),"Titans pêchés",()=>S.col.n.reduce((a,b)=>a+b,0)+'');if(S.fie.visto)v(COPPA(0),"Coupes gagnées à la foire",()=>S.fie.n.reduce((a,b)=>a+b,0)+'');v(figuraP('o',0,4),"Produits rares trouvés",()=>num(LETTERE_R.reduce((t,z)=>t+S.alb.r[z].flat().reduce((a,b)=>a+b,0),0)))}})}
// solo le cose già sbloccate, così non rovina le sorprese
function aiutoGioco(){const voci=[[],[],[]],v=(k,...q)=>voci[k].push(q);
 v(0,crop(0,2),"Cultiver","Choisis un légume en bas, touche une parcelle pour semer, puis touche-la encore quand c'est prêt. Ensuite, vends.");
 if(S.plots.length>1||S.runs)v(0,MANINA,"Plusieurs doigts à la fois","Touche deux parcelles ou plus en même temps, un doigt sur chacune : tu sèmes et récoltes bien plus vite. Ça marche dans chaque zone.");
 if(S.plots.length>2||S.runs)v(0,MANINA,"Glisser le doigt","Pose le doigt sur une parcelle et glisse-le sur les autres sans le lever : les mûres sont récoltées, les vides sont semées. Pour monter ou descendre, laisse d'abord le doigt immobile un instant. Ça marche aussi avec les cannes, les nids et les arbres.");
 v(0,iconaPot('conc'),"Améliorer","Augmente la valeur de tes produits, achète des outils et appelle les aides, qui travaillent toutes seules. Maintiens le prix pour acheter plusieurs niveaux de suite.");if(['orto','stagno','pollaio','frutteto'].some(z=>squadra(z).length))v(0,animale('racc','fermo'),"Aides actives ou en pause","Dans Améliorer, sur l'image de chaque aide, touche Actif pour la mettre en pause : c'est toi qui récoltes et tu profites des bonus à la main. Touche En pause pour la rappeler. Quand le jeu est fermé, elles travaillent toujours.");v(0,iconaPot('cas'),"Effets spéciaux","Dans Améliorer, à la fin des outils, chaque zone a trois améliorations avec un effet qui se déclenche de temps en temps : des racines qui repoussent, deux poissons d'un coup, le coq qui réveille les poules... Quand cela arrive, leur image apparaît à cet endroit.");
 v(0,house(1),"Maison","Chaque réparation augmente la valeur de ce que tu vends. Après la douzième, tu peux faire le prestige.");
 if(S.up.racc||S.up.semi||S.runs)v(0,iconaPot('tempo'),"Quand le jeu est fermé","Les aides continuent de travailler un moment. Augmente la durée et les gains dans Améliorer. Les gros poissons, les œufs d'or et autres coups de chance n'arrivent que quand tu joues.");
 if(haStagno(S))v(1,pesce(0),"Étang","Lance la ligne et tire quand le poisson mord. Ouvre l'étang avec le bouton en haut à droite. Chaque agrandissement augmente la valeur des produits de toutes les zones.");
 if(haPollaio(S))v(1,UOVO(0),"Poulailler","Les poules pondent dans les nids. Garde la mangeoire pleine : vide, elles vont deux fois moins vite. Chaque agrandissement augmente la valeur des produits de toutes les zones.");
 if(haFrutteto(S))v(1,MIELE,"Verger","Les arbres refont des fruits tout seuls : cueille-les quand ils sont mûrs. Pendant ce temps, les abeilles remplissent la ruche : quand elle est pleine, prends le miel, et les abeilles en vol feront mûrir les fruits deux fois plus vite. Chaque agrandissement augmente la valeur des produits de toutes les zones.");
 if(haOss(S))v(1,teleI(),"Observatoire","Il est dans le tiroir, en haut à gauche. Il se construit en six pièces gratuites : chacune demande d'atteindre des objectifs. Chaque pièce allume une constellation, qui donne 10% de plus pour toujours, et embellit la colline. Il reste dans les fermes suivantes.");
 if(haRichieste(S))v(1,BACHECA,"Demandes","Sur le tableau, les habitants demandent des produits et offrent une récompense en plus. Tout ce que tu récoltes compte, sans limite de temps.");
 if(haMomento(S))v(1,STELLA,"Produit du moment","Pendant 10 minutes, un produit vaut 2 à 4 fois plus : il a un bord doré et un compte à rebours. Passe à celui-là !");
 if(S.met.visto)v(1,IC.pioggia,"Météo et saisons","La météo donne toujours un petit coup de main, et chaque saison augmente la valeur de certains produits. Touche le jour, en haut à gauche, pour voir les effets et les prévisions.");
 if(haAlbero(S))v(1,figI(),"Mutations","Elles se débloquent avec l'arbre d'or, dans Prestige. Ensuite, elles sont dans chaque zone, dans le tiroir du tableau : deux produits s'unissent et un nouveau naît, qui vaut autant que les deux réunis et prend la moitié du temps du plus rapide. Il y en a 6 par zone : les trois premières sont frénétiques et valent plus récoltées au doigt ; les trois autres sont calmes et valent plus récoltées par les aides, même quand le jeu est fermé. Dès le neuvième prestige, une septième rapporte des deux façons. Mutations et niveaux coûtent des diamants et durent pour toujours, dans les fermes suivantes aussi. Termine une zone pour recevoir 10 diamants.");
 if(haVis(S))v(1,cuoreV(),"Visites","Toutes les 40 à 60 minutes de jeu, un habitant passe et reste 10 minutes. Touche-le : il te raconte son histoire et te demande quelque chose. Chaque fois, tu gagnes un cœur et 2 diamants ; au cinquième cœur, il te laisse un souvenir. Ils sont tous dans Amis, en touchant ton nom.");
 if(haMerc(S))v(1,MERCANTE,"Marchand ambulant","La charrette du marchand passe toutes les 60 à 90 minutes, même si le jeu était fermé, et reste 5 minutes. Chaque fois, il y a trois offres différentes, à acheter une seule fois chacune.");
 if(haColossi(S)||S.col.sp)v(1,colosso(0),"Titans de l'étang","De temps en temps, une ombre énorme traverse l'étang. Touche-la, puis maintiens pour rapprocher le poisson et lève le doigt quand il se débat, sinon la ligne casse. Tu gagnes des pièces et, la première fois pour chaque titan, un diamant. Le poids record reste dans l'album, avec les poissons.");
 if(S.met.visto)v(1,ICONE_F[0],"Fêtes de saison",`Le dernier jour de chaque saison, la ferme se décore. Récolte les produits de la fête et gagne ${PREMIO_FES} diamants, plus ${PREMIO_ANNO} si tu réussis les quatre la même année. Touche le jour, en haut à gauche, pour les trouver.`);if(haFiera(S))v(1,TENDA,"Foire du village","Chaque samedi et dimanche, il y a un concours contre les habitants. Seules les récoltes faites jeu ouvert comptent, et les mutations rapportent le plus : plus un produit est lent, plus il donne de points. Tu peux gagner des coupes et des diamants. Il est dans le tiroir, en haut à gauche.");if(grado(S))v(1,crop(0,2),"Maraîchage","De temps en temps, quand tu travailles au potager, quatre parcelles se réunissent en un légume géant : touche-le plusieurs fois pour l'arracher. Sinon, il se récolte tout seul après une minute. Chaque ferme des champs augmente le grade ; les grades sont dans Prestige, sous Métiers.");if(grado(S,'s'))v(1,pesciolino(0),"Pêche","De temps en temps, quand tu pêches, un banc passe : pendant 15 secondes, ça mord sans arrêt à toutes les cannes. Touche les poissons le plus vite possible. Les lignes déjà à l'eau ne sont pas perdues. Chaque ferme de la rivière augmente le grade ; les grades sont dans Prestige, sous Métiers.");if(grado(S,'p'))v(1,pulcino(),"Élevage","De temps en temps, quand tu es au poulailler, une poule se met à couver : touche-la et les poussins éclosent. Pendant 18 secondes, ils courent de nid en nid en laissant des œufs : touche les nids pour les ramasser. Les œufs des poules ne sont pas perdus. Chaque ferme de la basse-cour augmente le grade.");if(grado(S,'f'))v(1,frutta(4),"Arboriculture","De temps en temps, quand tu es au verger, un arbre se remplit de fruits : touche-le plusieurs fois ou glisse le doigt de gauche à droite. Plus tu vas vite, plus il en tombe. Sinon, les fruits tombent tout seuls après une minute. Chaque ferme en fleurs augmente le grade.");if(S.runs){v(1,BANDIERA,"Défi de la ferme","En partant pour une nouvelle ferme, tu peux accepter un défi si tu veux. Si tu gagnes, tu reçois des diamants ; sinon, tu ne perds rien. Suis ta progression dans les fenêtres Maison et Prestige.");v(1,DIARIO,"Journal des fermes","Une page par ferme : le temps pour la maison, tes gains et les défis gagnés. Tes records sont en haut. Il s'ouvre depuis Prestige.")}if(S.dec.visto)v(1,VASO,"Décorations","Touche le pot de fleurs dans le tiroir du tableau : les décorations s'achètent avec des pièces et durent pour toujours. Chacune augmente la valeur de tout de 1%, même si tu ne l'exposes pas.");
 if(haDono(S))v(2,DONO,"Cadeau du jour","Un cadeau par jour, de plus en plus beau jusqu'au septième, puis ça recommence. Si tu sautes un jour, tu reprends où tu en étais. C'est le paquet dans le tiroir du tableau.");
 if(S.spR||trovatiR(S))v(2,figuraP('o',0,2),"Raretés",`De temps en temps, quelque chose naît d'une autre couleur et vaut plus : ${RARI.slice(1).map(k=>k.n+' x'+k.m).join(', ')}. Le premier de chaque sorte offre aussi des pièces et un diamant.`);
 if(haTrag())v(0,BERSAGLIO_I(),"Objectifs","Dans le tiroir en haut à gauche : les trois objectifs les plus proches, avec ce qui manque. Touches-en un pour aller au bon endroit.");v(0,COIN,"Ce que rapporte la ferme","Dans Statistiques, en touchant ton nom : les pièces par minute de chaque zone, au doigt et avec les aides.");if(tuttiV())v(1,PANE_V(),"Le dîner entre amis","Quand les cinq visiteurs ont cinq cœurs, ils viennent ensemble dîner. Revois la soirée quand tu veux dans Amis ; la photo souvenir est avec les cartes postales.");if(S.runs>=PODERI_REG)v(2,BANDIERA,"Des défis qui changent les règles","Après le sixième prestige, en choisissant une nouvelle ferme, tu peux la jouer sans aides, avec le seul potager ou toujours en hiver. Finis la maison pour gagner des diamants et une décoration qui ne s'achète pas.");
 if(haAlbum(S))v(2,ALBUM,"Album et objectifs","Ils te donnent des étoiles : chacune augmente de 1% tout ce que tu vends, pour toujours, et t'offre un diamant. Chaque page complète et chaque nouvelle rareté en donnent un aussi : touche la ligne pour le prendre.");
 v(2,GEMMA,"Diamants","Ils viennent des surprises à toucher en jouant, du tableau, de l'album et des pubs. Ils servent à des améliorations qui durent pour toujours.");
 v(2,animaleG('riccio','fermo'),"Animaux spéciaux","Un par zone : ils se débloquent et s'améliorent avec des diamants, et restent pour toujours.");
 if(S.house>5||S.runs)v(0,iconaPot('seme'),"Prestige","Repars dans une nouvelle ferme et reçois des graines d'or : chacune augmente la valeur de tout de 10%.");if(S.runs)v(2,iconaPot('seme'),"Arbre d'or","Dans Prestige, tu peux planter des graines d'or dans l'arbre : chaque fruit donne un bonus pour toujours. Aux bifurcations, tu choisis un seul côté, et tu peux en changer gratuitement une fois par ferme. Les graines plantées gardent leurs 10%.");if(S.runs)v(2,house(1),"Choisis ta ferme","Dès le deuxième prestige, chaque nouvelle ferme te donne un bonus au choix, qui dure pour toujours et s'ajoute aux autres. Ils sont tous dans Prestige, sous Métiers.");
 apri("Aide",x=>{const T=[['base',"Les bases",crop(0,2)],['mondo',"La ferme",house(9)],['premi',"Récompenses",GEMMA]].map((t,k)=>[...t,voci[k]]).filter(t=>t[3].length),B=schede(x,'aiuto',T.map(([k,n,px])=>['a'+k,n,px,()=>0]));$('foglio').classList.add('guida');
  T.forEach(([,,,L],k)=>{for(const [px,t,s] of L){const r=el('div','voce'),f=el('div','foto'),d=el('div');f.append(icona(px));d.append(el('b','',t),el('p','',s));r.append(f,d);B[k].append(r)}B[k].append(el('p','sugg',"Quand tu débloques une nouveauté, son explication apparaît ici."))})})}
$('bnome').onclick=()=>apri(S.name,x=>{$('foglio').className='prest opz';
 const testa=el('div','otesta'),d=el('div'),l=el('label','',"Ton nom"),n=el('input'),nu=el('div','onumeri');l.htmlFor='nuovonome';n.id='nuovonome';n.maxLength=14;n.value=S.name;n.autocomplete='off';n.oninput=()=>{const v=n.value.trim();if(v){S.name=v;$('ftit').textContent=v;aggiorna()}};n.onchange=()=>{n.value=S.name;salva(true)};d.append(l,n);testa.append(icona(man(fase())),d);x.append(testa,nu);
 for(const [px,f,t] of [[COIN,()=>num(S.life),"dans cette ferme"],[iconaPot('seme'),()=>num(S.gold),"graines d'or"],[house(9),()=>S.runs+'',S.runs==1?"ferme terminée":"fermes terminées"]]){const q=el('div'),b=el('b');q.append(icona(px),b,el('small','',t));nu.append(q);righeF.push(()=>testo(b,f()))}
 const riga=(px,t,s,f,cl='')=>{const b=el('button','ovoce '+cl),w=el('span');w.append(el('b','',t),el('small','',s));b.append(icona(px),w);b.onclick=()=>f(b);x.append(b);return b};
 // interruttori: si vede sempre se sono accesi o spenti
 const leva=(px,t,s,acceso,cambia)=>{const b=riga(px,t,s,()=>{cambia();mostra();salva()},'oleva'),k=el('i');b.append(k);b.setAttribute('role','switch');const mostra=()=>{b.setAttribute('aria-checked',acceso());k.textContent=acceso()?"Oui":"Non"};mostra();righeF.push(mostra)};
 x.append(el('h3','pagina',"Sons"));leva(NOTA_I,"Musique","Une flûte en fond",()=>!!S.musica,()=>{S.musica=!S.musica;musica()});leva(CASSA_I,"Effets sonores","Récoltes, animaux et achats",()=>!S.mute,()=>{S.mute=!S.mute;suono(660)});if(navigator.vibrate)leva(VIBRA_I,"Vibration","Légère, quand tu touches les boutons",()=>S.vib!==false,()=>{S.vib=S.vib===false;vibra([10,30,16])});
 if(prova){bot(x,"Quitter l'essai",()=>{$('foglio').close();esciProva()});return}
 riga(MONDO_I,"Langue",LINGUE[lingua],sceltaLingua,'vai');
 {x.append(el('h3','pagina',"Ta ferme"));if(haVis(S))riga(cuoreV(),"Amis",`${somma(S.vis.c)} cœurs sur 25`,()=>{suono(440,554);amiciV()},'vai');if(S.runs)riga(DIARIO,"Journal des fermes",`Ferme ${S.runs+1}`,()=>{suono(440,554);diario()},'vai');riga(ICONA_C(),"Carte postale","Une image à envoyer à tes amis",()=>{suono(440,554);cartolina()},'vai')}
 x.append(el('h3','pagina',"Ta partie"));if(SITO&&!comeApp())riga(FACCIA,"Installer le jeu","Avec sa propre icône, marche aussi sans connexion",installa,'vai');riga(DISCO_I,"Code de sauvegarde","Pour continuer sur un autre téléphone",codice,'vai');riga(BARRE_I,"Statistiques","Tous tes chiffres",()=>{scelta.stat=0;statistiche()},'vai');riga(LIBRO_I,"Aide","Comment tout fonctionne",aiutoGioco,'vai');riga(LETTERA_I,"Signaler un problème","Raconte ce qui ne marche pas",apriSegnala,'vai');
 bot(x,"Effacer la partie",b=>{if(Date.now()-conferma>4000){conferma=Date.now();b.textContent="Sûr ? Touche encore : tu perds tout";setTimeout(()=>b.textContent="Effacer la partie",4000);return}conferma=0;S=nuovo();try{localStorage.removeItem(KEY)}catch{}if(doc)doc.delete().catch(()=>{});$('foglio').close();riprendi()},'ocanc')});
// ---------- pop-up di riparazioni e ampliamenti: i pezzi nuovi volano al loro posto, ogni volta in modo diverso
// modo: lancio (li tira il contadino), pioggia (dall'alto), cade (un pezzo unico), vortice, pittura (una passata di colore), spinta (raddrizza)
const LW=134,LH=92,INIZIO=.3,FINE=1.25,SCENE=[
 ["Finie la pluie !",'lancio',['#e8b878','#b9854a']],["Adieu les courants d'air !",'lancio',['#a08463','#e8b878']],["Que de lumière !",'pioggia',['#7fd4f0','#ffffff']],["Toc toc !",'cade',['#8c5a30','#ffd860']],
 ["Droite comme un i !",'spinta',['#dccfb4','#efe6d2']],["Qu'il fait bon !",'cade',['#9c6a56','#ff8c2e']],["Ça sent le bois neuf !",'vortice',['#cfa56c','#b06038']],["Quel beau toit !",'pioggia',['#d9452f','#f06a48']],
 ["Comme neuve !",'pittura',['#f7e6bd','#ffffff']],["Quelle élégance !",'pittura',['#3f8a52','#fff6da']],["Quel parfum !",'pioggia',['#ff6f91','#ffd860','#58b044']],["La maison est terminée !",'cade',['#e8392c','#ffd23f','#74c04a','#4aa3d2']]],
 SCENE_ST=[null,["Eau claire !",'onda',['#7cc6e6','#ffffff']],["Que de fleurs !",'pittura',['#ff9fb8','#7ccc58']],["Que d'espace !",'vortice',['#5fa544','#7cc6e6']],["Solide comme un roc !",'pioggia',['#a9b3b8','#ffd966']],["Le lac est terminé !",'cascata',['#a9def2','#ffffff','#ffd23f']]];
let lav=null;
function scena(dati,nome,prima){lav={...dati,t0:performance.now()+(calmo?-9e3:120),colpo:-1,fatto:false,ord:ordina(dati)};
 $('ctit').textContent="Au travail !";$('cnome').textContent=nome;$('cinfo').textContent=prima;$('lavori').showModal();lavora()}
const ripara=(nome,f0)=>scena({L:S.house,f0,f1:fase(),s:SCENE[S.house-1],a:f=>['h'+(S.house-1),()=>house(S.house-1)],b:f=>['h'+S.house,()=>house(S.house)],x:2,y:12,lato:7},nome,"C'est parti !");
function amplia(n){const giu=n>4?56:n>2?74:91;scena({st:n,f0:fase(),f1:fase(),s:SCENE_ST[n],a:f=>['va'+f+n,()=>vista(n,f,giu)],b:f=>['vb'+f+n,()=>vista(n+1,f,giu)],x:0,y:0,lato:6},STAGNI[n].fai,"C'est parti !")}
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
  const z=calmo?1:Math.min(1,d*6),sy=calmo?0:Math.min(6,d*14);g.font=`${Math.round((sta?18:20)+(calmo?0:Math.max(0,1-d*5)*(sta?6:14)))}px "Jersey 10",sans-serif`;g.textAlign='center';g.lineWidth=3;g.lineJoin='round';g.strokeStyle=INK;g.fillStyle='#ffd23f';g.globalAlpha=z;const tx=lav.fr?"+1 arbre":lav.po?"+1 nid":sta?"+1 canne":'+20%';const ex=sta?96:104;g.strokeText(tx,ex,30-sy);g.fillText(tx,ex,30-sy);g.globalAlpha=1;
  if(!calmo&&d<.16){g.fillStyle=`rgba(255,255,255,${.75*(1-d/.16)})`;g.fillRect(0,0,LW,LH)}}
 if(dopo&&!lav.fatto){lav.fatto=true;suono(392,523,659,784,1047);$('ctit').textContent=titolo;if(!calmo){$('ctit').className='';void $('ctit').offsetWidth;$('ctit').className='salta'}
  if(lav.fr){$('cnome').textContent=FRUTTETI[sta].n;$('cinfo').textContent=`Niveau ${sta+1} sur ${MAXALBERI}. Tu as maintenant ${sta+1} arbres, et tous les autres produits valent plus !`}
  else if(lav.po){$('cnome').textContent=POLLAI[sta].n;$('cinfo').textContent=`Niveau ${sta+1} sur ${MAXNIDI}. Tu as maintenant ${sta+1} nids, et légumes et poissons valent plus !`}
  else if(sta){$('cnome').textContent=STAGNI[sta].n;$('cinfo').textContent=`Niveau ${sta+1} sur ${MAXCANNE}. Tu as maintenant ${sta+1} cannes à pêche, et les légumes valent plus !`}
  else $('cnome').textContent=RIPARAZIONI[lav.L-1][3],$('cinfo').textContent=`Réparations : ${lav.L} sur 12. Tout ce que tu vends vaut maintenant 20% de plus.`+(lav.L==CASA_STAGNO&&haStagno(S)?S.st.visto?" L'étang est de nouveau ouvert !":" Et tout près, tu as découvert quelque chose...":lav.L==CASA_POLLAIO&&haPollaio(S)?S.po.visto?" Le poulailler est de nouveau ouvert !":" Et tu as découvert un vieux poulailler !":lav.L==CASA_FRUTTETO&&haFrutteto(S)?S.fr.visto?" Le verger est de nouveau ouvert !":" Et derrière la maison, tu as découvert un verger !":'')+(lav.L>11?" Tu peux maintenant faire le prestige !":'')}
 requestAnimationFrame(lavora)}
// ---------- prestigio: i semi d'oro saltano sul carretto e si parte, passa una notte, si arriva al nuovo podere. La partita è già salvata prima di cominciare
const VH=118,PARTE=1.7,ARRIVA=5,STRADA=620;let via_=null;
const CARRO_V=ruota=>{const o=new Px(38,20);o.rect(1,5,28,7,'#a56a38').rect(1,5,28,2,'#c98a50').rect(1,11,28,1,'#7a4a28').rect(29,8,8,2,'#7a4a28');for(let x=6;x<28;x+=6)o.rect(x,5,1,7,'#7a4a28');for(const x of [8,22]){o.disc(x,14,4,'#5d3a1e');o.disc(x,14,2,'#c98a50');if(ruota)o.rect(x-3,14,7,1,'#5d3a1e').rect(x,11,1,7,'#5d3a1e');else for(let i=-2;i<3;i++){o.set(x+i,14+i,'#5d3a1e');o.set(x+i,14-i,'#5d3a1e')}}return o.outline()};
const SEME_V=new Px(7,8).map(['..yy.','.ywyy','.wyyY','yyyyY','.yYY.'],{y:'#ffd23f',w:'#fff6c2',Y:'#d99a2b'},1,1).outline();
function viaggio(semi,sale){$('vpod').hidden=true;via_={semi,sale,t0:performance.now()+(calmo?-9e3:150),nota:-1,passo:-1,fatto:false,amici:Object.keys(SPECIALI).filter(k=>S.perm[k])};
 $('vtit').textContent="En route !";$('vnome').textContent="Les graines d'or viennent avec toi";$('vinfo').textContent="Dis au revoir à la vieille maison...";$('vok').ariaLabel="Passer le voyage";$('viaggio').showModal();muovi()}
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
 if(cammina){const n=Math.floor(t*2);if(n!=w.passo){w.passo=n;suono([392,440,523,587,523,440,392,330][n%8])}if($('vtit').textContent!="En voyage..."){$('vtit').textContent="En voyage...";$('vnome').textContent="Vers la nouvelle ferme";$('vinfo').textContent="Derrière les collines, il y a une maison à réparer."}}
 if(arrivo&&!w.fatto){w.fatto=true;suono(523,659,784,1047);$('vtit').textContent="Nouvelle ferme !";if(!calmo){$('vtit').className='';void $('vtit').offsetWidth;$('vtit').className='salta'}
  $('vnome').textContent=`+${num(w.semi)} ${NOMI_SEMI(w.semi)}`;$('vinfo').textContent=(S.gold<1e3?`Tes produits valent maintenant ${num(S.gold*10)}% de plus.`:`Tes produits valent maintenant x${num(1+S.gold/10)}.`)+(S.runs==1?" Et tu as la charrette ! L'arbre est maintenant dans Prestige : plantes-y tes graines.":S.runs==PODERI_POLLAIO?` Et à la réparation ${CASA_POLLAIO}, le poulailler ouvrira !`:S.runs==PODERI_FRUTTETO?` Et à la réparation ${CASA_FRUTTETO}, le verger ouvrira !`:'');arrivoPod(w.sale);$('vok').ariaLabel="Fermer"}
 requestAnimationFrame(muovi)}
// all'arrivo: il bonus del podere scelto e, se c'è, il grado appena salito
function arrivoPod(sale){const k=S.pod.k,C=CARATTERI[k],v=$('vpod');v.replaceChildren();v.hidden=!C;if(!C)return;const r1=el('div'),t1=el('span');t1.append(el('b','',C.n),el('span','psu',suP(k,voltaP(S,k))));{const m=presiP().length;if(m>1)t1.append(el('small','',`Tu as maintenant ${m} bonus qui s'additionnent`))}r1.append(icona(paesaggio(k)),t1);v.append(r1);const K=MESTIERI[C.z];if(!K)return;const g=grado(S,C.z),r2=el('div'),t2=el('span');t2.append(el('b','',g<GRADI_MAX||sale?`${K.n}, grade ${g}`:K.n+", grade maximum"),tacche(g,sale));if(sale)t2.append(el('small','',K.g[g-1]));r2.append(icona(figM(C.z,g)),t2);v.append(r2)}
$('vok').onclick=()=>{if(via_&&!via_.fatto){via_.t0=performance.now()-ARRIVA*1000;return}$('viaggio').close();suono(587,784)};
$('cok').onclick=()=>{$('lavori').close();suono(587,784)};
let dopoNovita=null,poiNovita=null; // dopoNovita: cosa fa il pulsante; poiNovita: cosa succede quando si chiude
function novita({foto=[],arrivo=null,cosa,info,titolo="Félicitations !",tasto="Y aller",acqua=false,fai=null,poi=null,extra=null}){$('nextra').replaceChildren(...(extra||[]));$('nextra').hidden=!extra;$('nfoto').replaceChildren(...foto.map(([px,z])=>{const k=icona(px);k.style.width=k.width*z+'px';return k}));$('nfoto').className=acqua?'acqua':'';$('nfoto').hidden=!!arrivo;$('cnov').hidden=!arrivo;
 $('ntit').textContent=titolo;$('ncosa').textContent=cosa;$('ninfo').textContent=info.replace(/(\d)-(\d)/g,'$1-\u2060$2');$('nok').textContent=tasto;$('nok').hidden=!fai;dopoNovita=fai;poiNovita=poi;$('novita').scrollTop=0;$('novita').showModal();if(arrivo){nov={...arrivo,f:fase(),t0:performance.now()+(calmo?-9e3:120),fatto:false,colpo:-1};entrata()}}
// ---------- arrivo di un ortaggio o di un pesce nuovo: una scena diversa per ognuno
// [frase, modo di arrivare, colori, ingrandimento]
let nov=null;const ARRIVO=1; // secondi
const ARRIVI={orto:[["Croquante !",'spunta',['#ff8c2e','#74c04a'],4],["Rouge et juteuse !",'spunta',['#e8392c','#ff8a7a','#74c04a'],4],["Il arrive en roulant !",'rotola',['#74c04a','#b9e87a'],4.4],["Un vrai délice !",'girotondo',['#e8392c','#ff9fb8','#ffffff'],4],["Pop pop pop !",'razzo',['#ffd23f','#fff6da','#ffffff'],3.9],["Elle est énorme !",'tonfo',['#ff8c2e','#cf5c16','#ffd23f'],5]],
 stagno:[["Premier poisson !",'salto',['#b9cbd8','#ffffff'],3],["Quel saut !",'salto',['#c98a3a','#f0cf86'],3.2],["Quelle vivacité !",'saltelli',['#ef8f86','#7d9a5c'],3.2],["Rapide comme l'éclair !",'scatto',['#b5d46a','#4f8a4a'],2.8],["Quelles moustaches !",'bolle',['#b9b4cc','#d9f3fd'],3.2],["Un poisson légendaire !",'tiro',['#ffcf3f','#fff6c2','#ffffff'],3.1]],
 pollaio:[["Cot cot !",'spunta',['#fffdf6','#f2cf5b'],3],["Une beauté rousse !",'rotola',['#c9713a','#f0b99a'],3],["Des œufs bleus !",'razzo',['#8fa9c9','#a9dcea'],3],["Quelle élégance !",'girotondo',['#8a5236','#fff6da'],3],["Quelle huppe !",'spunta',['#ecd3a0','#8a6236'],3.1],["Une vraie reine !",'tonfo',['#ffd23f','#fff0a8','#ffffff'],3.4]],
 frutteto:[["Une cerise en appelle une autre !",'spunta',['#e2263a','#ff9aa6'],4],["Quel parfum !",'razzo',['#ffdf3a','#fffbd0'],4.2],["Quel délice !",'girotondo',['#8a4fc4','#d3aef2'],4.2],["Bien juteuses !",'rotola',['#ff9a26','#ffd996'],4.2],["Bien croquantes !",'spunta',['#e8382c','#ffb3a0','#74c04a'],4.2],["Le roi des fruits !",'tonfo',['#d62a5c','#ffd23f','#ffffff'],4.8]]};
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

const esteso=t=>t.replace(/([\d,]+)([ms])/g,(x,n,u)=>`${n} ${u=='m'?n=='1'?'minute':'minutes':n=='1'?'seconde':'secondes'}`).replace(/(minutes?)\s/,"$1 et ");
// un prodotto si presenta una volta sola, la prima in assoluto; quando si risblocca dopo un prestigio basta un avviso. S.arr: quanti ne sono già arrivati in ogni zona
const arriva=(z,o)=>{const {i}=o.arrivo,gia=S.arr[z]>i;S.arr[z]=Math.max(S.arr[z],i+1);salva();if(gia)messaggio(`${o.cosa} ${o.info.match(/Valeur\s: .*? pièces?\./)[0]}`);else{respiro(25);novita(o)}};
const festeggia=i=>arriva('o',{arrivo:{z:'orto',i},cosa:`Tu peux maintenant planter : ${COLTURE[i].art} !`,info:`Temps : ${esteso(fascia(i))}. Valeur : ${monT(prezzo(S,i),soldi)}.${i==4?" Sèmes-en une rangée puis reviens aux fraises : ainsi, tu auras toujours quelque chose à récolter !":S.unl>3?" Les légumes que tu avais déjà valent maintenant plus aussi !":''}`});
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
 const tg=taglia(S),amo=Math.random()<pAmo(S)?2:1,due=amo*gemelloM(S,p.c),volo=mano&&n-p.e<=finestra(S)*1000,x5=Math.random()<PERM.pesca5.passo*(S.perm.pesca5||0),r=p.r||0,v=Math.round(prezzoP(S,p.c)*bonusM(S,'s',p.c,mano)*moltV('s',p.c)*RARI[r].m*(tg==5?valG(S):tg)*due*(volo?bonusVolo(S):1)*(x5?5:1)),m=maestriaP(S,p.c);
 if(r)trovaR('s',p.c,r,v,mano);st.cesto+=v;if(S.perm.tarta)st.perla=(st.perla||0)+v*SPECIALI.tarta.passo*S.perm.tarta;if(volo&&S.st.up.past)pastura=Math.min(6,pastura+1);st.cnt[p.c]+=due;if(tg==5){S.alb.gig++;if(altoR(S,'s',0)&&S.gioco-(S.ram.dia||0)>=RAMO.diamante){S.ram.dia=S.gioco;guadagnaGemme(1);messaggio("Un poisson géant t'a apporté un diamant !")}}if(volo)S.alb.volo++;segnaR('s',p.c,due);puntiF('s',p.c,due,mano);st.canne[i]=null;let detto=false;
 if(zona=='stagno'){const [x,y]=POSTI[i];schizzo(x,y,['#e6f7ff','#a9dcf2','#7cc6e6'],tg==5?26:12,tg==5?1.6:1);if(tg==5&&S.st.up.rich)detto=potere('rich','stagno',x,y+6,34,26,'+'+num(v),mano);else if(amo>1)detto=potere('amo','stagno',x,y+6,34,26,'+'+num(v),mano);for(let j=0;j<2;j++)lancia1({x,y,t:n+j*140,d:.8,anello:13,c:'#d9f3fd'});if(tg>1)for(let j=0;j<6;j++)lancia1({x,y:y-8,vx:caso(-40,40),vy:caso(-50,-15),g:60,d:.9,o:segno('stella')});if(r)scintille(x,y-6,r);salti.push({c:p.c,r,t:n,x,y,tg,mano});if(due>1)salti.push({c:p.c,r:0,t:n+120,x:x+(x>72?-14:14),y,tg:1,mano});if(salti.length>8)salti.shift();if(x5||r){if(x5)for(const q of [-1.5,-.5,.5,1.5])lancia1({x:x+q*7,y:y-6,vx:q*26,vy:-88+Math.abs(q)*8,g:120,d:1.2,o:figR('s',p.c,r),giro:q>0?3:-3});if(x5)for(let j=0;j<10;j++){const a=j/5*Math.PI;lancia1({x,y:y-10,vx:Math.cos(a)*46,vy:Math.sin(a)*34-12,g:30,d:1,o:segno('stella')})}
   const e=fluttua(Math.max(17,Math.min(83,x/1.44)),(y-14)*scala(),'+'+num(v),r?'cinque r'+r:'cinque');e.dataset.t=r?etichettaR(r,x5):(tg==5?"Géant ":due>1?"Double ":tg==2?"Gros ":volo?"Au vol ":'')+'x5!';if(e.textContent.length>4)e.classList.add('lungo')}
  else if(!detto)fluttua(x/1.44,(y-14)*scala(),(tg==5?"Géant ! ":due>1?"Deux poissons ! ":tg==2?"Gros ! ":volo?"Au vol ! ":'')+'+'+num(v),tg>1||due>1||volo?'oro':'')}
 if(maestriaP(S,p.c)>m){suono(523,659,784,1047);messaggio(`${prodM('s',p.c).n} : objectif atteint, ça vaut maintenant plus !`)}
 return{tg,volo,x5}}
function toccaSt(i){const st=S.st,p=st.canne[i],n=Date.now();
 if(ban){vai(i);pescatore.posa='rf';pescatore.fino=n+300;prendiB(i);return}
 vai(i);if(!p){lancia(i);pescatore.posa='z1f';pescatore.fino=n+350;suono(300,240)}
 else if(n>=p.e){const q=tira(i,true);pescatore.posa='rf';pescatore.fino=n+900;q.x5?suono(587,784,988,1175,1568):q.tg==5?suono(523,659,784,1047,1319):q.volo||q.tg>1?suono(587,784,988):suono(587,784)}
 else messaggio(`${prodM('s',p.c).n} : ça ne mord pas encore, attends que le flotteur s'enfonce.`);
 aggiorna()}
const costoStagno=()=>S.st.canne.length<MAXCANNE?COSTI_CANNE[S.st.canne.length]*caroZ(S):1/0;
function aiutoSt(){if(ban)return ban.presi?`Banc de poissons : ${ban.presi} sur ${ban.N} !`:"Un banc de poissons ! Touche toutes les cannes, vite !";const st=S.st,n=Date.now(),tot=st.cnt.reduce((a,b)=>a+b,0),ab=st.canne.some(p=>p&&n>=p.e);
 if(tot<3)return !ab&&st.canne.some(p=>!p)?"Touche l'emplacement pour lancer la ligne.":ab?"Ça mord ! Tire tout de suite pour la prime !":"Attends que le flotteur s'enfonce...";
 const nc=costoStagno(),np=st.unl<PESCI.length?sbloccoZ(S,PESCI[st.unl]):1/0;
 if(np<=nc&&np<1/0)return S.coins>=np?`Tu peux débloquer : ${PESCI[st.unl].n} ! Touche le poisson en bas.`:`Prochain poisson, ${PESCI[st.unl].n} : ${suDi(np)}`;
 if(nc<1/0)return S.coins>=nc?"Tu peux agrandir l'étang et avoir une canne de plus !":`Étang plus grand : ${suDi(nc)} pièces`;
 return "Tire le poisson dès qu'il mord : il vaut plus !"}

// aiutanti: la lontra tira su, il ranocchio rilancia
const CUCCIA={lontra:{x:88,y:152},rana:{x:72,y:187+PRATO},papera:{x:106,y:172}},bestieSt={},contaSt={};
function azzeraSt(){for(const k in CUCCIA){bestieSt[k]={...CUCCIA[k],i:null};contaSt[k]=0}if(S.st.up.rana)contaSt.rana=-passoAiuto(S,S.st.up.rana,'s')/2;salti.length=0}
const metaSt=(k,i)=>k=='papera'?{x:POSTI[i][0]+(i%3==1?12:-12),y:POSTI[i][1]+9}:k=='lontra'?{x:POSTI[i][0]+(i%3==2?-12:12),y:POSTI[i][1]+6}:{x:POSTI[i][0]-7,y:POSTI[i][1]+17};
function turnoSt(k,n,d){const l=livA(k,S.st.up);if(!l||riposa(k,bestieSt[k],contaSt))return;const o=passoAiuto(S,l,'s')/spintaA(S,zona=='stagno'),b=bestieSt[k],C=S.st.canne;b.o=o;contaSt[k]+=d;
 const ok=(i,t)=>k=='lontra'?!!C[i]&&t>=C[i].e:!C[i]||k=='papera'&&t>=C[i].e,cerca=t=>piuVicino(b,C.length,i=>ok(i,t),i=>POSTI[i],'stagno');
 if(contaSt[k]>=o){let q=Math.min(6,Math.floor(contaSt[k]/o));contaSt[k]=q>5?0:contaSt[k]%o;
  while(q--){const i=b.i!=null&&!b.fatto&&b.i<C.length&&ok(b.i,n)?b.i:cerca(n);if(i<0){b.i=null;return}if(k=='lontra')tira(i,false);else if(k=='rana')lancia(i);b.att=Date.now();b.i=i;b.fatto=true;b.lav=Date.now()+gesto(b,650)}}
 else if(o-contaSt[k]<1.4&&(b.i==null||b.fatto)&&!(b.lav>Date.now())){const i=cerca(n+(o-contaSt[k])*1000);if(i>=0){b.i=i;b.fatto=false}}}
function bestiolaSt(k,g,T){if(!S.st.up[k])return;const b=bestieSt[k],dt=Math.min(.1,(T-(b.ora||T))/1000);b.ora=T;let posa='fermo',su=0;
 const libero=b.i==null||b.fatto&&T>b.lav,m=libero?CUCCIA[k]:metaSt(k,b.i),dx=m.x-b.x,dy=m.y-b.y,l=Math.hypot(dx,dy),v=(libero?28:Math.max(70,l*2.5)*corsa(b))*dt;
 if(calmo){b.x=CUCCIA[k].x;b.y=CUCCIA[k].y}
 else if(l>.01){if(l<=v){b.x=m.x;b.y=m.y}else{b.x+=dx/l*v;b.y+=dy/l*v}if(Math.abs(dx)>1)b.sin=dx<0;const q=T%360/360;posa=q<.5?'a':'b';if(k=='rana'){posa='b';su=Math.round(Math.sin(q*Math.PI)*7)}}
 else if(b.fatto&&!libero)posa='lavoro';
 const allegro=gioia(b,T),zz=dorme(b,T,!libero||posa!='fermo'||allegro);if(posa=='fermo'){if(allegro)posa='lavoro';else if(!zz&&k=='rana'&&T%5200<420)posa='lavoro';else if(T%3700<150||zz)posa='chiude'}su+=allegro;
 if(posa=='chiude'&&zz&&!calmo&&T-(b.zeta||0)>1100){b.zeta=T;lancia1({x:b.x+6,y:b.y-13,vx:5,vy:-9,d:1.4,onda:1.5,o:segno('zeta')})}
 const o=img('st'+k+posa,()=>animaleSt(k,posa)),x=Math.round(b.x),y=Math.round(b.y)-su+(k!='rana'&&!calmo&&Math.floor(T/500)%2?1:0);
 g.save();g.globalAlpha=velato(b,T);if(b.sin){g.translate(x*2,0);g.scale(-1,1)}g.drawImage(o,x-(o.width>>1),y-o.height);g.restore();
 if(k!='rana'){g.fillStyle='#bfe4f4';g.fillRect(x-8,y-1,16,1);g.fillRect(x-5,y+1,4,1);g.fillRect(x+3,y+1,3,1)}}

// ---------- animali speciali: nessuno occupa il posto degli altri (la tartaruga si sposta se c'è una visita) e il loro effetto è nei conti, qui c'è solo la scena
const CASA_G={riccio:()=>({x:72,y:Math.min(alt()-3,Y0+Math.ceil(S.plots.length/4)*23+19)}),tarta:()=>quiV('stagno')?{x:120,y:166+PRATO}:{x:89,y:189+PRATO},gatto:()=>({x:99,y:107}),regina:()=>({x:108,y:160})},bestieG={},ZONA_G={orto:'riccio',stagno:'tarta',pollaio:'gatto',frutteto:'regina'};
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
 const b=bestieG.tarta;if(zona=='stagno'&&b){b.lav=b.att=Date.now();b.lav+=1800;fluttua(Math.max(16,b.x/1.44),(b.y-30)*scala(),"Trésor ! +"+num(v),'oro')}}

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
 vitaAcqua(g,T,n,L);nuotaC(g,T);nuotaB(g,T);lanternaV(g,T);decora(g,'stagno',T);vitaRiva(g,T,n);scuoti(g,T,f);velo(g,L,H);
 const a=Math.max(0,(L.notte-.3)/.7);if(a){g.fillStyle=`rgba(230,236,255,${.5*a})`;const lx=8+128*Math.max(0,Math.min(1,(L.p-.6)/.37));if(n>2)for(let i=0;i<9;i++){const w=2+(i*7)%5+(calmo?0:Math.round(Math.sin(T/500+i)*1.5));g.fillRect(Math.round(lx-w/2),(n>4?98:134)+i*4,Math.max(1,w),1)}if(n>4)for(const x of LANTERNE){g.fillStyle=`rgba(255,205,90,${.2*a})`;g.fillRect(x-9,150,20,22);g.fillRect(x-6,153,14,16);g.fillStyle=`rgba(255,225,120,${a})`;g.fillRect(x-1,158,4,6)}}
 accese(g,L);
 strato(g,L,H,g=>{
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
 visitatore(g,T,'stagno');guizza(g,T);bestiolaSt('lontra',g,T);bestiolaSt('rana',g,T);bestiolaSt('papera',g,T);animaleInScena(g,T);
 const P=pescatore,dtp=Math.min(.1,(T-(P.ora||T))/1000);P.ora=T;const dxp=P.meta-P.x,corre=Math.abs(dxp)>.5&&!calmo;if(calmo)P.x=P.meta;else if(corre)P.x+=Math.sign(dxp)*Math.min(Math.abs(dxp),95*dtp);
 const pp=corre?(Math.floor(T/120)%2?'p1f':'p2f'):T<P.fino?P.posa:'f',bo=pp=='f'?Math.floor(T/600)%2:0;g.drawImage(img(`m${f}${pp}${bo}`,()=>man(f,bo,pp)),Math.round(P.x)-3,160+PRATO-gioia({gioia:P.salto},T));
 for(let j=salti.length-1;j>=0;j--){const a=salti[j],q=(T-a.t)/700;if(q>1){salti.splice(j,1);continue}const o=a.o||figR('s',a.c,a.r),z=a.tg==5?1.5:a.tg==2?1.25:1,w=o.width*z,x=a.x+((a.mano?P.x+12:a.x+8)-a.x)*q,y=a.y+((a.mano?168+PRATO:a.y)-a.y)*q-Math.sin(q*Math.PI)*26;
  g.save();g.translate(Math.round(x),Math.round(y));if(!calmo)g.rotate((q-.5)*1.6);g.drawImage(o,-w/2,-o.height*z/2,w,o.height*z);g.restore();if(q<.4){g.fillStyle='#e6f7ff';for(let i=0;i<6;i++)g.fillRect(Math.round(a.x+(i-2.5)*4*(q+.4)*2),Math.round(a.y-Math.sin(q/.4*Math.PI)*(5+i%3*3)),1,2)}}});
 lucciole(g,T,L,H);luciStagno(g,T,n,a,L.notte);sfarfalla(g,T,L);disegnaSorpresa(g,T);particelle(g,T);if(!calmo)uccelli(g,T,L);dietro(g,T,L,f);meteoScena(g,T,L,H);orologio();
 $('campo').style.background=mix(tinta(['#a9a050','#86bd48','#6cc244'][f]),'#'+L.velo.slice(0,3).map(v=>(v|0).toString(16).padStart(2,'0')).join(''),L.velo[3])}

// bottoni sopra ai galleggianti
let bc=[];
function canne(){$('canne').textContent='';bc=[];
 S.st.canne.forEach((p,i)=>{const [x,y]=POSTI[i],b=el('button'),s=el('span');b.id='c'+i;Object.assign(b.style,{left:(x-23)/1.44+'%',width:46/1.44+'%',top:(y-18)/ALTO_ST*100+'%',height:36/ALTO_ST*100+'%'});b.append(s);b.onclick=()=>toccaSt(i);$('canne').append(b);bc.push([b,s])})}
let bp=[];PESCI.forEach((c,i)=>{const b=el('button'),t=el('span');b.id='p'+i;b.append(icona(pesce(i)),t);b.onclick=()=>{const st=S.st;if(i<st.unl){st.sel=i;suono(440)}
  else if(i==st.unl&&paga(sbloccoZ(S,c))){st.unl++;st.sel=i;suono(392,523,659,784);arriva('s',{arrivo:{z:'stagno',i},cosa:`Tu peux maintenant pêcher : ${c.art} !`,info:`Temps : ${esteso(fasciaP(i))}. Valeur : ${monT(prezzoP(S,i))}.`})}
  else{suono(160);messaggio(i==st.unl?`${c.n} : se débloque avec ${monT(sbloccoZ(S,c))}.`:"Débloque d'abord le poisson précédent.")}aggiorna()};$('pesci').append(b);vesti(b,t);bp.push([b,t])});
const nomiSt=ks=>ks.filter(k=>!noAiuto(S,k)&&S.st.up[k]<MIGLIORIE_ST[k].max&&S.coins>=costoMigP(S,k)).length;
function aggiornaSt(){const st=S.st;
 carte('s',bp,PESCI,st.unl,st.sel,fasciaP,i=>prezzoP(S,i),'mord',"Poisson verrouillé");carteM('s');
 classe($('bmig'),nomiSt(Object.keys(MIGLIORIE_ST))||PESCI.some((c,i)=>i<st.unl&&S.coins>=costoLivP(S,i))?'nuovo':'');
 classe($('bcasa'),S.coins>=costoStagno()?'nuovo':'');
 bc.forEach(([b,s],i)=>{const p=st.canne[i],r=p?(p.e-Date.now())/1000:0;let t='',c='',a;
  if(ban){const ab=Date.now()>=ban.b[i];if(ab){t="Tire !";c='gesto tira oro'}a="Banc de poissons"+(ab?" : tire":'')}
  else if(!p){if(!st.up.rana){t="Lance";c='gesto'}a="Lance la ligne, "+prodM('s',st.sel).n}
  else if(r<=0){const oro=-r<finestra(S);if(!st.up.lontra||oro){t="Tire !";c='gesto tira'+(oro?' oro':'')}a=prodM('s',p.c).n+", ça mord : tire"}
  else{t=dur(Math.ceil(r));c='tempo';a=prodM('s',p.c).n+", en attente"}
  testo(s,t);classe(s,c);if(b.ariaLabel!=a)b.ariaLabel=a})}
// scheda dello stagno: come quella della casa
const vista=(n,f=fase(),giu=n>5?56:n>3?74:91)=>{const o=new Px(LW,LH);o.put(sfondoStagno(f,n),-5,-giu);return o};
const schedaStagno=()=>schedaZona({titolo:"Ton étang",posti:()=>S.st.canne,max:MAXCANNE,livelli:STAGNI,costi:COSTI_CANNE.map(q=>q*caroZ(S)),cosa:"Cannes à pêche",uno:'canna',fama:S.eq?[[COIN,"Dans chaque zone, tout vaut",n=>1+FAMA.canna*(n-1)]]:[[crop(2,2),"Tous les légumes valent",n=>1+FAMA_V.canna*(n-1)]],vista:(k,n)=>vista(k,fase(),n>4?56:n>2?74:91),festa:n=>amplia(n),finito:"L'étang est terminé !",come:"Comment pêcher",
 passi:()=>["Touche un emplacement pour lancer la ligne.","Attends que la barre se remplisse.",`« Tire ! » apparaît : touche. S'il est doré, le poisson vaut ${50+10*S.st.up.muli}% de plus.`]});
function miglioraSt(){apri("Améliorer",x=>{const att=[...['esca','lenza','muli'],...Object.keys(MIGLIORIE_ST).filter(k=>MIGLIORIE_ST[k].nu)],aiu=['lontra','rana'];
 const [xp,xt,xa]=schede(x,'stagno',[['pesci',"Poissons",pesce(1),()=>PESCI.filter((c,i)=>i<S.st.unl&&S.coins>=costoLivP(S,i)).length],['attrezzi-st',"Outils",iconaPot('lenza'),()=>nomiSt(att)],['aiutanti-st',"Aides",animaleSt('rana','fermo'),()=>nomiSt(aiu)]]);
 $('foglio').classList.add('mig');prodottiM(xp,"Poissons",PESCI,S.st,pesce,maestriaP,sogliaP,costoLivP,prezzoP);
 pagina(xt,"Matériel de pêche");for(const k of att)migliorM(xt,MIGLIORIE_ST[k],k,iconaNu(k),S.st.up,costoMigP);
 pagina(xa,"Aides","travaillent tout seuls");etPod(xa,['aiuti']);const w=gruppo(xa,'t2');for(const k of aiu)migliorM(w,MIGLIORIE_ST[k],k,animaleSt(k,k=='rana'?'fermo':'lavoro'),S.st.up,costoMigP,1);terzoM(xa,'papera',animaleSt('papera','fermo'));
 xa.append(el('p','sugg',"Avec la loutre et la grenouille, l'étang tourne tout seul et rapporte aussi quand le jeu est fermé."))})}
function cambia(z){if(z==zona)return;if(z=='osservatorio')primaZ=zona;else if(opera&&S.oss.n<6)opera=null;zona=z;$('bcolosso').hidden=!col||z!='stagno';$('bmerc').hidden=!(S.car.resta>0)||z!='orto';fx.length=0;if(ev){via(30)}guizzo=null;msgT=0;$('scena').querySelectorAll('.su,.pot').forEach(e=>e.remove());$('campo').scrollTop=0;cv.setAttribute('aria-label',{orto:"La ferme",stagno:"L'étang",pollaio:"Le poulailler",frutteto:"Le verger",osservatorio:"L'observatoire sur la colline"}[z]);zolle();aggiorna();disegna();$('campo').scrollTop=vistaZ(z)}
// all'apertura si vede più in basso possibile, ma con la fila alta libera dai pulsanti e dalla tendina, se è aperta
function vistaZ(z){if(z=='orto')return 0;const k=scala(),fondo=ALTO_ST*k-$('campo').clientHeight;if(z=='osservatorio')return Math.max(0,Math.min(fondo,58*k));return Math.max(0,Math.min(fondo,tenda?fondo-(z=='frutteto'?PRATO+7:PRATO)*k:(z=='pollaio'?105:z=='stagno'?92:88)*k-104))}
$('campo').onscroll=()=>{const y=$('campo').scrollTop;$('vie').style.top=8+y+'px';$('besci').style.top=122+y+'px';$('menu').style.top=40+y+'px';$('bonus').style.top=48+y+'px'};
for(const b of [$('bzona'),$('bzona2'),$('bzona3')])b.onclick=()=>{suono(330,440);cambia(b.dataset.z)};
function scopri(){respiro(60);S.st.visto=true;salva(true);suono(392,523,659,784,1047);novita({titolo:"Nouvelle zone !",acqua:true,foto:[[pesce(1),5],[animaleSt('rana','fermo'),4]],cosa:"Tu as découvert un étang !",info:"Pour l'instant, c'est juste une mare boueuse avec une canne. Pêche, gagne des pièces et transforme-la en lac !",tasto:"Aller à l'étang",fai:()=>cambia('stagno')})}

// ========== POLLAIO: le galline depongono da sole; tu raccogli le uova e tieni piena la mangiatoia ==========
const fattore={x:34,fino:0,posa:''},bestiePo={},contaPo={},TANA={cane:{x:66,y:189+PRATO},maiale:{x:94,y:189+PRATO},pecora:{x:80,y:193+PRATO}};
const quanteUova=(p,n=Date.now())=>n<p.e?0:Math.min(maxUova(S),1+Math.floor((n-p.e)/(p.e-p.s)));
const cova=i=>{const n=Date.now();S.po.nidi[i]={c:S.po.sel,s:n,e:n+durataU(S,S.po.sel)*1000/(1+effetto(S,'cova')),r:sorteR(S.po.sel)}};
function azzeraPo(){for(const k in TANA){bestiePo[k]={...TANA[k],i:null};contaPo[k]=0}}
// colpo fortunato, x5: altri pezzi saltano fuori insieme alle stelle
function festa5(x,y,o,mano){for(const q of [-1.5,-.5,.5,1.5])lancia1({x:x+q*7,y:y-6,vx:q*26,vy:-88+Math.abs(q)*8,g:120,d:1.2,o,giro:q>0?3:-3});for(let j=0;j<10;j++){const a=j/5*Math.PI;lancia1({x,y:y-10,vx:Math.cos(a)*46,vy:Math.sin(a)*34-12,g:30,d:1,o:segno('stella')})}if(mano)suono(587,784,988,1175,1568)}
function raccogliUova(i,mano){const po=S.po,p=po.nidi[i],n=Date.now();let q=p?quanteUova(p,n):0,gem=0,ge=0;if(!q)return 0;const pieni=q;let detto=false;for(let j=q;j--;){if(Math.random()<pGem(S))gem++;ge+=gemelloM(S,p.c)-1}q+=gem+ge;let oro=0,v=0;const r=p.r||0,x5=Math.random()<PERM.uova5.passo*(S.perm.uova5||0),u=Math.round(prezzoU(S,p.c)*bonusM(S,'p',p.c,mano)*moltV('p',p.c))*(x5?5:1),m=maestriaU(S,p.c);
 for(let j=0;j<q;j++){const o=Math.random()<pOro(S);if(o)oro++;v+=u*(o?valOro(S):1)*(j?1:RARI[r].m)}if(r)trovaR('p',p.c,r,u*RARI[r].m,mano);po.cesto+=v;po.cnt[p.c]+=q;S.alb.oro+=oro;if(oro&&zona=='pollaio'&&bestieG.gatto)bestieG.gatto.lav=Date.now()+1500;segnaR('p',p.c,q);puntiF('p',p.c,q,mano);cova(i);
 if(zona=='pollaio'){const [x,y]=NIDI[i];if(gem)detto=potere('gem','pollaio',x,y+13,36,28,'+'+num(v),mano);else if(pieni>MAXUOVA)detto=potere('nidi','pollaio',x,y+13,36,28,'+'+num(v),mano);schizzo(x,y,['#f2cf5b','#fff0a8','#d9ab3a'],8);for(let j=0;j<q;j++)lancia1({x:x+(j-(q-1)/2)*7,y:y-2,vx:(j-(q-1)/2)*14,vy:-62,g:120,d:.8,o:r&&!j?figR('p',p.c,r):figR('p',j<oro?5:p.c),giro:j%2?3:-3});if(oro)for(let j=0;j<6;j++)lancia1({x,y:y-8,vx:caso(-40,40),vy:caso(-50,-15),g:60,d:.9,o:segno('stella')});if(x5)festa5(x,y,figR('p',p.c,r),mano);if(r||x5){if(r)scintille(x,y-4,r);const e=fluttua(Math.max(17,Math.min(83,x/1.44)),(y-18)*scala(),'+'+num(v),r?'cinque r'+r:'cinque');e.dataset.t=r?etichettaR(r,x5):'x5!';if(e.textContent.length>4)e.classList.add('lungo')}else if(!detto)fluttua(x/1.44,(y-18)*scala(),(oro?"Œuf d'or ! ":gem||ge?"Jumeaux ! ":'')+'+'+num(v),oro||gem||ge?'oro':'')}
 if(maestriaU(S,p.c)>m){suono(523,659,784,1047);messaggio(`${prodM('p',p.c).n} : objectif atteint, les œufs valent maintenant plus !`)}return oro?2:1}
function toccaNido(i){if(covata?.f=='uova'&&i==covata.i){schiudi();return}if(covata?.f=='corsa'){prendiCov(i);return}const p=S.po.nidi[i];if(!p)return;const q=raccogliUova(i,true);if(q){fattore.posa='r';fattore.fino=Date.now()+700;q>1?suono(587,784,988,1175):suono(587,784)}else messaggio(`${prodM('p',p.c).n} : pond dans ${dur((p.e-Date.now())/1000)}.`);aggiorna()}
function versaMangime(sec){const po=S.po,m=ciboMax(S);po.cibo=Math.min(m,po.cibo+sec);if(zona=='pollaio')for(let j=0;j<(sec>9?14:4);j++)lancia1({x:TROGOLO[0]+caso(4,32),y:TROGOLO[1]-caso(8,16),vy:10,g:110,d:.4,c:j%2?'#f2cf5b':'#d99a2b',s:j%3?1:2})}
function riempi(){if(S.po.cibo>ciboMax(S)*.95){messaggio("La mangeoire est déjà pleine.");return}versaMangime(1e9);suono(262,330,392);messaggio("Mangeoire pleine : les poules pondent à toute vitesse !");aggiorna()}
// scorre il tempo del pollaio: il mangime cala e, quando finisce, le galline vanno a metà velocità
function passoPo(n,d){const po=S.po;for(let i=0;i<po.nidi.length;i++)if(!po.nidi[i])cova(i);
 if(po.cibo<=0)for(const p of po.nidi){p.s+=d*500;p.e+=d*500}po.cibo=Math.max(0,po.cibo-d*(altoR(S,'p',0)?RAMO.mangime:1));if(po.up.gallo&&(po.canto+=d)>=ogniGallo(S))cantaGallo(n);turnoPo('cane',n,d);turnoPo('maiale',n,d);turnoPo('pecora',n,d)}
// il gallo canta: ogni gallina fa subito l'uovo che stava preparando
let galloT=0;
function cantaGallo(n){const po=S.po;po.canto=0;for(const p of po.nidi)if(p&&quanteUova(p,n)<maxUova(S)){const L=p.e-p.s,m=n<p.e?p.e-n:L-(n-p.e)%L;p.s-=m;p.e-=m}galloT=n;
 if(zona=='pollaio'){suono(587,784,740,587);const [x,y]=GALLO_P;for(const q of [0,1,2])lancia1({x:x+11+q*3,y:y-20,t:n+q*180,vx:9+q*4,vy:-14,d:1.3,onda:2,o:segno('nota')});potere('gallo','pollaio',x,y,24,22,"Cocorico !")}}
function turnoPo(k,n,d){const l=livA(k,S.po.up);if(!l||riposa(k,bestiePo[k],contaPo))return;const o=passoAiuto(S,l,'p')/spintaA(S,zona=='pollaio'),b=bestiePo[k],N=S.po.nidi;b.o=o;contaPo[k]+=d;
 if(k=='maiale'){if(contaPo[k]>=o){const q=Math.min(6,Math.floor(contaPo[k]/o));contaPo[k]%=o;if(S.po.cibo<ciboMax(S)-VERSATA){versaMangime(VERSATA*q);b.lav=Date.now()+600}}return}
 const cerca=t=>piuVicino(b,N.length,i=>N[i]&&t>=N[i].e,i=>NIDI[i],'pollaio');
 if(contaPo[k]>=o){let q=Math.min(6,Math.floor(contaPo[k]/o));contaPo[k]=q>5?0:contaPo[k]%o;
  while(q--){const i=b.i!=null&&!b.fatto&&N[b.i]&&n>=N[b.i].e?b.i:cerca(n);if(i<0){b.i=null;return}if(k=='cane')raccogliUova(i);b.att=Date.now();b.i=i;b.fatto=true;b.lav=Date.now()+gesto(b,650)}}
 else if(o-contaPo[k]<1.4&&(b.i==null||b.fatto)&&!(b.lav>Date.now())){const i=cerca(n+(o-contaPo[k])*1000);if(i>=0){b.i=i;b.fatto=false}}}
function bestiolaPo(k,g,T){if(!S.po.up[k])return;const b=bestiePo[k],dt=Math.min(.1,(T-(b.ora||T))/1000);b.ora=T;let posa='fermo',su=0;
 const libero=k=='maiale'||b.i==null||!NIDI[b.i]||b.fatto&&T>b.lav,m=libero?TANA[k]:{x:NIDI[b.i][0]+((b.i%3==2)==(k!='pecora')?-19:19),y:NIDI[b.i][1]+9},dx=m.x-b.x,dy=m.y-b.y,l=Math.hypot(dx,dy),v=(libero?38:Math.max(75,l*2.5)*corsa(b))*dt;
 if(calmo){b.x=TANA[k].x;b.y=TANA[k].y}
 else if(l>.01){if(l<=v){b.x=m.x;b.y=m.y}else{b.x+=dx/l*v;b.y+=dy/l*v}if(Math.abs(dx)>1)b.sin=dx<0;posa=T%300<150?'a':'b'}
 else if(b.lav>T)posa='lavoro';
 const allegro=gioia(b,T),zz=dorme(b,T,!libero||posa!='fermo'||allegro);if(posa=='fermo'){if(allegro)posa='lavoro';else if(T%3900<150||zz)posa='chiude'}su+=allegro;
 if(posa=='chiude'&&zz&&!calmo&&T-(b.zeta||0)>1100){b.zeta=T;lancia1({x:b.x+6,y:b.y-14,vx:5,vy:-9,d:1.4,onda:1.5,o:segno('zeta')})}
 const o=img('po'+k+posa,()=>animalePo(k,posa)),x=Math.round(b.x),y=Math.round(b.y)-su;g.save();g.globalAlpha=velato(b,T);if(b.sin&&(posa=='a'||posa=='b')){g.translate(x*2,0);g.scale(-1,1)}g.drawImage(o,x-(o.width>>1),y-o.height);g.restore()}
function disegnaPollaio(){const T=Date.now(),f=fase(),H=ALTO_ST,k=scatto?7:Math.max(2,Math.ceil(scala()*(devicePixelRatio||1))),po=S.po,n=po.nidi.length;
 if(cv.width!=144*k||cv.height!=H*k){cv.width=144*k;cv.height=H*k}
 const g=cv.getContext('2d');g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,144,H);const L=luce(f);g.imageSmoothingEnabled=false;
 g.drawImage(img('bgpo'+f+n,()=>sfondoPollaio(f,n)),0,0);decora(g,'pollaio',T);scuoti(g,T,f);festaS(g,T);velo(g,L,H);
 const a=Math.max(0,(L.notte-.3)/.7);if(a&&n>1)for(const x of [16,48]){g.fillStyle=`rgba(255,205,90,${.2*a})`;g.fillRect(x-4,79,15,15);g.fillStyle=`rgba(255,217,102,${.92*a})`;for(const i of [0,4])for(const j of [83,87])g.fillRect(x+i,j,3,3)}
 accese(g,L);
 strato(g,L,H,g=>{visitatore(g,T,'pollaio');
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
 bestiolaPo('cane',g,T);bestiolaPo('maiale',g,T);bestiolaPo('pecora',g,T);
 {const F=fattore,posa=T<F.fino?F.posa:'',sal=gioia({gioia:F.salto},T),p=sal&&!posa?'r':posa,b=p||calmo?0:Math.floor(T/600)%2;g.drawImage(img(`m${f}${b}${p}`,()=>man(f,b,p)),F.x-3,160+PRATO-sal)}});
 lucciole(g,T,L,H);sfarfalla(g,T,L);disegnaSorpresa(g,T);particelle(g,T);if(!calmo)uccelli(g,T,L);dietro(g,T,L,f);meteoScena(g,T,L,H);orologio();
 $('campo').style.background=mix(tinta(['#a9a050','#86bd48','#6cc244'][f]),'#'+L.velo.slice(0,3).map(v=>(v|0).toString(16).padStart(2,'0')).join(''),L.velo[3])}
let bn=[],bg=[],bma=null;
function nidi(){$('nidi').textContent='';bn=[];S.po.nidi.forEach((p,i)=>{const [x,y]=NIDI[i],b=el('button'),s=el('span');b.id='n'+i;Object.assign(b.style,{left:(x-23)/1.44+'%',width:46/1.44+'%',top:(y-16)/ALTO_ST*100+'%',height:30/ALTO_ST*100+'%'});b.append(s);b.onclick=()=>toccaNido(i);$('nidi').append(b);bn.push([b,s])});
 const b=el('button'),s=el('span'),[x,y]=TROGOLO;b.id='mangia';Object.assign(b.style,{left:(x-2)/1.44+'%',width:40/1.44+'%',top:(y-8)/ALTO_ST*100+'%',height:23/ALTO_ST*100+'%'});b.append(s);b.onclick=riempi;$('nidi').append(b);bma=[b,s]}
GALLINE.forEach((c,i)=>{const b=el('button'),t=el('span');b.id='g'+i;b.append(icona(gallina(i)),t);b.onclick=()=>{const po=S.po;if(i<po.unl){po.sel=i;suono(440);messaggio(`${c.n} : ira au nid dès que tu auras pris les œufs.`)}
  else if(i==po.unl&&paga(sbloccoZ(S,c))){po.unl++;po.sel=i;suono(392,523,659,784);arriva('p',{arrivo:{z:'pollaio',i},cosa:`Nouvelle arrivée : ${c.n} !`,info:`${c.uovo}. Temps : ${esteso(fasciaU(i))}. Valeur : ${monT(prezzoU(S,i))}.`})}
  else{suono(160);messaggio(i==po.unl?`${c.n} : se débloque avec ${monT(sbloccoZ(S,c))}.`:"Débloque d'abord la poule précédente.")}aggiorna()};$('galline').append(b);vesti(b,t);bg.push([b,t])});
const costoPollaio=()=>S.po.nidi.length<MAXNIDI?COSTI_NIDI[S.po.nidi.length]*caroZ(S):1/0;
const nomiPo=ks=>ks.filter(k=>!noAiuto(S,k)&&S.po.up[k]<MIGLIORIE_PO[k].max&&S.coins>=costoMigU(S,k)).length;
function aiutoPo(){if(covata)return covata.f=='uova'?"Une poule couve : touche-la !":covata.presi?`Œufs des poussins : ${covata.presi} sur ${covata.N} !`:"Ils sont nés ! Touche les nids avec des œufs, vite !";const po=S.po,tot=po.cnt.reduce((a,b)=>a+b,0);
 if(po.cibo<=0)return "La mangeoire est vide : les poules vont deux fois moins vite ! Touche-la pour la remplir.";
 if(tot<3)return po.nidi.some(p=>p&&quanteUova(p))?"Un œuf ! Touche le nid pour le prendre.":"La poule va bientôt pondre : attends un instant...";
 const nc=costoPollaio(),np=po.unl<GALLINE.length?sbloccoZ(S,GALLINE[po.unl]):1/0;
 if(np<=nc&&np<1/0)return S.coins>=np?`Tu peux débloquer : ${GALLINE[po.unl].n} ! Touche-la en bas.`:`Prochaine poule, ${GALLINE[po.unl].n} : ${suDi(np)}`;
 if(nc<1/0)return S.coins>=nc?"Tu peux agrandir le poulailler et avoir un nid de plus !":`Poulailler plus grand : ${suDi(nc)} pièces`;
 return `Chaque nid garde jusqu'à ${maxUova(S)} œufs : ramasse-les !`}
function aggiornaPo(){const po=S.po;
 carte('p',bg,GALLINE,po.unl,po.sel,fasciaU,i=>prezzoU(S,i),'pond',"Poule verrouillée");carteM('p');
 classe($('bmig'),nomiPo(Object.keys(MIGLIORIE_PO))||GALLINE.some((c,i)=>i<po.unl&&S.coins>=costoLivU(S,i))?'nuovo':'');classe($('bcasa'),S.coins>=costoPollaio()?'nuovo':'');
 bn.forEach(([b,s],i)=>{const p=po.nidi[i];if(!p)return;const r=(p.e-Date.now())/1000,q=quanteUova(p);if(covata&&(covata.f=='corsa'||covata.i==i)){const uv=covata.f=='uova';testo(s,uv?"Touche !":'');classe(s,uv?'gesto oro':'');const a=uv?"Poule qui couve : touche":`Nid, œufs des poussins : ${covata.ov[i]?.length||0}`;if(b.ariaLabel!=a)b.ariaLabel=a;return}testo(s,r>0?dur(Math.ceil(r)):'');classe(s,r>0?'tempo':'');const a=prodM('p',p.c).n+(q?`, ${q==1?"un œuf prêt":q+" œufs prêts"}`:", en train de pondre");if(b.ariaLabel!=a)b.ariaLabel=a});
 if(bma){const v=po.cibo<=0;testo(bma[1],v?"Vide !":'');classe(bma[1],v?'gesto vuota':'');bma[0].ariaLabel=`Mangeoire, pleine à ${Math.round(po.cibo/ciboMax(S)*100)}%. Touche pour la remplir`}}
const vistaPo=(n,f=fase())=>{const o=new Px(LW,LH);o.put(sfondoPollaio(f,n),-5,-(n>5?14:44));return o};
const vistaPoG=(n,f,giu)=>{const o=new Px(LW,LH);o.put(sfondoPollaio(f,n),-5,-giu);return o};
const SCENE_PO=[null,["Comme neuf !",'pioggia',['#c08a50','#8a5a34']],["Quel beau rouge !",'pittura',['#c8402f','#fff6e6']],["Bien clôturé !",'vortice',['#fffaf0','#c8402f']],["Que d'espace !",'lancio',['#4f6d8c','#e8bf4a']],["Cocorico !",'cascata',['#ffd23f','#fff0a8','#c8402f']]];
function ampliaPo(n){const giu=n>4?14:36;scena({st:n,po:true,f0:fase(),f1:fase(),s:SCENE_PO[n],a:f=>['pa'+f+n,()=>vistaPoG(n,f,giu)],b:f=>['pb'+f+n,()=>vistaPoG(n+1,f,giu)],x:0,y:0,lato:6},POLLAI[n].fai,"C'est parti !")}
const schedaPollaio=()=>schedaZona({titolo:"Ton poulailler",posti:()=>S.po.nidi,max:MAXNIDI,livelli:POLLAI,costi:COSTI_NIDI.map(q=>q*caroZ(S)),cosa:"Nids",uno:'nido',fama:S.eq?[[COIN,"Dans chaque zone, tout vaut",n=>1+FAMA.nido*(n-1)]]:[[crop(2,2),"Tous les légumes valent",n=>1+FAMA_V.nido*(n-1)],[pesce(1),"Tous les poissons valent",n=>1+FAMA_V.nidoPesci*(n-1)]],vista:(k,n)=>vistaPoG(k,fase(),n>4?14:36),nuovo:n=>cova(n),festa:n=>ampliaPo(n),finito:"Le poulailler est terminé !",come:"Comment ça marche",
 passi:()=>[`Touche un nid pour ramasser : il garde jusqu'à ${maxUova(S)} œufs.`,"Touche la mangeoire pour la remplir : vide, les œufs ralentissent.","La poule choisie va au nid après le prochain ramassage."]});
function miglioraPo(){apri("Améliorer",x=>{const att=[...['grano','mangia','oro'],...Object.keys(MIGLIORIE_PO).filter(k=>MIGLIORIE_PO[k].nu)],aiu=['cane','maiale'];
 const [xg,xt,xa]=schede(x,'pollaio',[['galline-po',"Poules",gallina(0),()=>GALLINE.filter((c,i)=>i<S.po.unl&&S.coins>=costoLivU(S,i)).length],['cura-po',"Grain et nids",iconaPot('conc'),()=>nomiPo(att)],['aiutanti-po',"Aides",animalePo('cane','fermo'),()=>nomiPo(aiu)]]);
 $('foglio').classList.add('mig');prodottiM(xg,"Poules",GALLINE,S.po,i=>gallina(i),maestriaU,sogliaU,costoLivU,prezzoU);
 const IC={grano:iconaPot('conc'),mangia:iconaPot('tempo'),oro:UOVO(5)};
 pagina(xt,"Grain et nids");for(const k of att)migliorM(xt,MIGLIORIE_PO[k],k,IC[k]||iconaNu(k),S.po.up,costoMigU);
 pagina(xa,"Aides","travaillent tout seuls");etPod(xa,['aiuti']);const w=gruppo(xa,'t2');for(const k of aiu)migliorM(w,MIGLIORIE_PO[k],k,animalePo(k,'fermo'),S.po.up,costoMigU,1);terzoM(xa,'pecora',animalePo('pecora','fermo'));
 xa.append(el('p','sugg',"Avec le chiot et le cochonnet, le poulailler tourne tout seul et rapporte aussi quand le jeu est fermé."))})}
function scopriPo(){S.po.visto=true;salva(true);suono(392,523,659,784,1047);novita({titolo:"Nouvelle zone !",foto:[[gallina(0),5],[UOVO(0),4]],cosa:"Tu as découvert le poulailler !",info:"C'est une vieille ruine avec une seule poule. Ramasse les œufs, garde la mangeoire pleine et fais-en un poulailler royal !",tasto:"Aller au poulailler",fai:()=>cambia('pollaio')})}
// anteprima per chi crea il gioco: da togliere prima della versione per gli store. La partita vera resta ferma e intatta
// ========== FRUTTETO: gli alberi rifanno la frutta da soli; le api riempiono l'arnia e, quando si prende il miele, volano a far maturare tutto più in fretta ==========
const fruttaiolo={x:34,fino:0,posa:''},bestieFr={},contaFr={},TANA_FR={get scoia(){return{x:quiV('frutteto')?133:64,y:190+PRATO}},orso:{x:86,y:190+PRATO},procione:{x:123,y:193+PRATO}};
// foglie, petali o neve che cadono da un albero da frutto
function scuotiF(i){const [x,y]=ALBERI[i],C=FOGLIE_F[STG];if(STG=='inverno')nevica(x-15,y-38,30,14,8);else{schizzo(x,y-24,[C[1],C[2],C[0]],7,.8);if(STG=='primavera')petali(x-13,y-34,26,12,3)}}
const cresci=i=>{const n=Date.now();S.fr.alberi[i]={c:S.fr.sel,s:n,e:n+durataFr(S,S.fr.sel)*1000/(1+effetto(S,'cresce')),r:sorteR(S.fr.sel)}};
function azzeraFr(){for(const k in TANA_FR){bestieFr[k]={...TANA_FR[k],i:null};contaFr[k]=0}}
function prendiFrutta(i,mano){const fr=S.fr,p=fr.alberi[i];if(!p||Date.now()<p.e)return 0;const r=p.r||0,k=(Math.random()<doppiaF(S)?2:1)*gemelloM(S,p.c),fio=!!p.f,x5=Math.random()<PERM.frutta5.passo*(S.perm.frutta5||0),u=Math.round(prezzoFr(S,p.c)*bonusM(S,'f',p.c,mano)*moltV('f',p.c)),v=u*RARI[r].m*k*(fio?FIORE:1)*(x5?5:1),m=maestriaFr(S,p.c);
 if(r)trovaR('f',p.c,r,v,mano);fr.cesto+=v;fr.cnt[p.c]+=k;segnaR('f',p.c,k);puntiF('f',p.c,k,mano);cresci(i);const rif=Math.random()<pRif(S);if(rif){const q=fr.alberi[i],L=q.e-q.s;q.e=Date.now();q.s=q.e-L}
 if(zona=='frutteto'){const [x,y]=ALBERI[i];scuotiF(i);let detto=false;if(rif||fio)petali(x-13,y-34,26,12,8);if(fio)detto=potere('fiore','frutteto',x,y+2,38,44,'+'+num(v),mano);else if(rif)detto=potere('rif','frutteto',x,y+2,38,44,'+'+num(v),mano);if(fio)for(let j=0;j<8;j++)lancia1({x,y:y-24,vx:caso(-44,44),vy:caso(-50,-15),g:60,d:.9,o:segno('stella')});for(let j=0;j<3;j++)lancia1({x:x+(j-1)*9,y:y-22-(j%2)*7,vx:(j-1)*16,vy:-46,g:130,d:.8,o:figR('f',p.c,r),giro:j%2?3:-3});
  if(x5)festa5(x,y-18,figR('f',p.c,r),mano);if(r||x5){if(r)scintille(x,y-22,r);const e=fluttua(Math.max(17,Math.min(83,x/1.44)),(y-46)*scala(),'+'+num(v),r?'cinque r'+r:'cinque');e.dataset.t=r?etichettaR(r,fio||x5):'x5!';if(e.textContent.length>4)e.classList.add('lungo')}else if(!detto)fluttua(x/1.44,(y-46)*scala(),(fio?"En fleurs x5 ! ":k>1?"Double ! ":rif?"Encore des fruits ! ":'')+'+'+num(v),k>1||fio||rif?'oro':'')}
 if(maestriaFr(S,p.c)>m){suono(523,659,784,1047);messaggio(`${prodM('f',p.c).n} : objectif atteint, ça vaut maintenant plus !`)}return 1}
function toccaAlbero(i){if(carico?.i==i){scuotiCar();return}const p=S.fr.alberi[i];if(!p)return;if(prendiFrutta(i,true)){fruttaiolo.posa='r';fruttaiolo.fino=Date.now()+700;suono(494,659)}else{if(zona=='frutteto')scuotiF(i);messaggio(`${prodM('f',p.c).n}: pronta tra ${dur((p.e-Date.now())/1000)}.`.replace(/^(\S+): pronta/,(t,n)=>prodM('f',p.c).tante.endsWith('e')?t:n+" : prêt"))}aggiorna()}
function prendiMiele(mano){const fr=S.fr;if(fr.miele<capArnia(S)){if(mano){suono(196);messaggio(`Les abeilles travaillent : ruche pleine à ${Math.floor(fr.miele/capArnia(S)*100)}%.`)}return 0}
 if(mano&&S.spi.h==1)S.spi.h=2;const v=Math.round(fr.vm);fr.cesto+=v;fr.miele=0;fr.vm=0;fr.volo=voloApi(S);S.alb.miele++;
 if(zona=='frutteto'){const [x,y]=ARNIA;lancia1({x,y:y-26,vy:-40,g:60,d:1.1,o:MIELE.img()});schizzo(x,y-14,['#ffb52e','#ffe58a','#dd8a14'],10);if(!(fr.up.arnia&&potere('arnia','frutteto',x,y,30,28,'+'+num(v),mano)))fluttua(x/1.44,(y-44)*scala(),"Miel ! +"+num(v),'oro')}
 if(mano){fruttaiolo.posa='r';fruttaiolo.fino=Date.now()+700;suono(392,523,659);messaggio(`Les abeilles volent : pendant ${voloApi(S)} secondes, les fruits mûrissent deux fois plus vite !`);aggiorna()}return v}
// scorre il tempo del frutteto. Le api lavorano solo se c'è frutta che cresce: il miele vale una quota di quella frutta
function passoFr(n,d){const fr=S.fr,A=fr.alberi,q=quotaMiele(S),vola=Math.min(d,fr.volo);let cr=0,v=0;for(let i=0;i<A.length;i++)if(!A[i])cresci(i);
 for(const p of A)if(n<p.e){cr++;v+=prezzoFr(S,p.c)*moltV('f',p.c)*q*(d+vola)*1000/(p.e-p.s);if(vola){p.s-=vola*1000;p.e-=vola*1000}}
 if((fr.up.fiore||altoR(S,'f',0))&&(fr.fio+=d)>=ogniFiore(S))fiorisce();fr.volo=Math.max(0,fr.volo-d);if(cr&&fr.miele<capArnia(S)){fr.miele=Math.min(capArnia(S),fr.miele+d*cr/A.length);fr.vm+=v}turnoFr('scoia',n,d);turnoFr('orso',n,d);turnoFr('procione',n,d)}
// un albero fiorisce: il suo prossimo raccolto vale FIORE volte tanto
function fiorisce(){const fr=S.fr,L=fr.alberi.map((p,i)=>p&&!p.f?i:-1).filter(i=>i>=0);if(!L.length)return;fr.fio=0;const i=L[Math.floor(Math.random()*L.length)];fr.alberi[i].f=1;if(zona=='frutteto'){const [x,y]=ALBERI[i];petali(x-13,y-34,26,12,8);potere('fiore','frutteto',x,y+2,38,44,'x'+FIORE)}}
function turnoFr(k,n,d){const l=livA(k,S.fr.up);if(!l||riposa(k,bestieFr[k],contaFr))return;const o=passoAiuto(S,l,'f')/spintaA(S,zona=='frutteto'),b=bestieFr[k],A=S.fr.alberi;b.o=o;contaFr[k]+=d;
 if(k=='orso'){if(contaFr[k]>=o){contaFr[k]%=o;if(prendiMiele()){b.att=Date.now();b.lav=Date.now()+1600}}return}
 const cerca=t=>piuVicino(b,A.length,i=>A[i]&&t>=A[i].e,i=>ALBERI[i],'frutteto');
 if(contaFr[k]>=o){let q=Math.min(6,Math.floor(contaFr[k]/o));contaFr[k]=q>5?0:contaFr[k]%o;
  while(q--){const i=b.i!=null&&!b.fatto&&A[b.i]&&n>=A[b.i].e?b.i:cerca(n);if(i<0){b.i=null;return}if(k=='scoia')prendiFrutta(i);b.att=Date.now();b.i=i;b.fatto=true;b.lav=Date.now()+gesto(b,650)}}
 else if(o-contaFr[k]<1.4&&(b.i==null||b.fatto)&&!(b.lav>Date.now())){const i=cerca(n+(o-contaFr[k])*1000);if(i>=0){b.i=i;b.fatto=false}}}
function bestiolaFr(k,g,T){if(!S.fr.up[k])return;const b=bestieFr[k],dt=Math.min(.1,(T-(b.ora||T))/1000);b.ora=T;let posa='fermo',su=0;
 const libero=k=='orso'||b.i==null||!ALBERI[b.i]||b.fatto&&T>b.lav,m=libero?TANA_FR[k]:{x:ALBERI[b.i][0]+((b.i%3==2)==(k!='procione')?-15:15),y:ALBERI[b.i][1]+3},dx=m.x-b.x,dy=m.y-b.y,l=Math.hypot(dx,dy),v=(libero?38:Math.max(75,l*2.5)*corsa(b))*dt;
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
 g.drawImage(img('bgfr'+f+n,()=>sfondoFrutteto(f,n)),0,0);decora(g,'frutteto',T);scuoti(g,T,f);festaS(g,T);velo(g,L,H);accese(g,L);
 strato(g,L,H,g=>{
 // alberi, dal fondo in avanti: in fiore, con i frutti acerbi, maturi
 for(const i of [3,4,5,0,1,2]){const p=fr.alberi[i];if(!p)continue;const [x,y]=ALBERI[i],q=(T-p.s)/(p.e-p.s),st=q>=1?2:q>.45?1:0,r=st>1?p.r||0:0,o=img(`al${p.c}${st}${r}${p.f||''}`,()=>p.f?inFiore(alberoF(p.c,st,r)):alberoF(p.c,st,r)),an=calmo?0:st>1?Math.sin(T/260+i)*.035:fr.volo>0?Math.sin(T/60+i)*.02:0;
  if(carico?.i==i){const C=carico,k=Math.ceil(15*(1-C.presi/C.N)),u=img(`alc${C.c}${k}`,()=>alberoCarico(C.c,k)),t=(T-C.colpo)/300,a=calmo?0:t<1?Math.sin(t*16)*.2*(1-t):Math.sin(T/200)*.04;g.save();g.translate(x,y+1);if(a)g.transform(1,0,a,1,0,0);g.drawImage(u,-20,-u.height);g.restore();if(!calmo&&!C.via&&T%600<20)lancia1({x:x+caso(-16,16),y:y-caso(18,40),vy:-10,d:.9,o:segno('stella')});barraTempo(g,x-15,y+1,30,C.via?Math.max(0,1-C.eta/DURA_F):1,'pronto');continue}
  g.save();g.translate(x,y+1);if(an)g.transform(1,0,an,1,0,0);g.drawImage(o,-20,-o.height);g.restore();barraTempo(g,x-15,y+1,30,Math.min(1,q),q>=1?'pronto':'')}
 {const [x,y]=ARNIA,q=fr.miele/capArnia(S),h=Math.min(6,Math.floor(q*6)),pieno=q>=1,o=img('ar'+(pieno?7:h),()=>arnia(pieno?1:Math.min(.99,h/6))),b=pieno&&!calmo?Math.round(Math.abs(Math.sin(T/260))*2):0;g.drawImage(o,x-12,y-o.height-b);barraTempo(g,x-13,y-1,26,q,pieno?'pronto':'')}
 amacaV(g,T);visitatore(g,T,'frutteto');bestiolaFr('scoia',g,T);bestiolaFr('orso',g,T);bestiolaFr('procione',g,T);
 {const F=fruttaiolo,posa=T<F.fino?F.posa:'',sal=gioia({gioia:F.salto},T),p=sal&&!posa?'r':posa,b=p||calmo?0:Math.floor(T/600)%2;g.drawImage(img(`m${f}${b}${p}`,()=>man(f,b,p)),F.x-3,160+PRATO-sal)}
 sciame(g,T,L);animaleInScena(g,T)});
 lucciole(g,T,L,H);sfarfalla(g,T,L);disegnaSorpresa(g,T);particelle(g,T);if(!calmo)uccelli(g,T,L);dietro(g,T,L,f);meteoScena(g,T,L,H);orologio();
 $('campo').style.background=mix(tinta(['#a9a050','#86bd48','#6cc244'][f]),'#'+L.velo.slice(0,3).map(v=>(v|0).toString(16).padStart(2,'0')).join(''),L.velo[3])}
let bal=[],bfr=[],bar=null;
function alberi(){$('alberi').textContent='';bal=[];const posa=(b,x,y,w,h)=>Object.assign(b.style,{left:(x-w/2)/1.44+'%',width:w/1.44+'%',top:(y-h)/ALTO_ST*100+'%',height:h/ALTO_ST*100+'%'});
 S.fr.alberi.forEach((p,i)=>{const [x,y]=ALBERI[i],b=el('button'),s=el('span');b.id='a'+i;posa(b,x,y+5,46,i<3?48:46);b.append(s);b.onclick=()=>toccaAlbero(i);$('alberi').append(b);bal.push([b,s])});
 const b=el('button'),s=el('span');b.id='arnia';posa(b,ARNIA[0],ARNIA[1]+2,34,30);b.append(s);b.onclick=()=>prendiMiele(true);$('alberi').append(b);bar=[b,s]}
FRUTTA.forEach((c,i)=>{const b=el('button'),t=el('span');b.id='f'+i;b.append(icona(frutta(i)),t);b.onclick=()=>{const fr=S.fr;if(i<fr.unl){fr.sel=i;suono(440);messaggio(`${c.tante} : ils pousseront sur chaque arbre après la prochaine récolte.`)}
  else if(i==fr.unl&&paga(sbloccoZ(S,c))){fr.unl++;fr.sel=i;suono(392,523,659,784);arriva('f',{arrivo:{z:'frutteto',i},cosa:`Tu peux maintenant cultiver : ${c.art} !`,info:`Temps : ${esteso(fasciaFr(i))}. Valeur : ${monT(prezzoFr(S,i))}.`})}
  else{suono(160);messaggio(i==fr.unl?`${c.n} : se débloque avec ${monT(sbloccoZ(S,c))}.`:"Débloque d'abord le fruit précédent.")}aggiorna()};$('frutti').append(b);vesti(b,t);bfr.push([b,t])});
const costoFrutteto=()=>S.fr.alberi.length<MAXALBERI?COSTI_ALBERI[S.fr.alberi.length]*caroZ(S):1/0;
const nomiFr=ks=>ks.filter(k=>!noAiuto(S,k)&&S.fr.up[k]<MIGLIORIE_FR[k].max&&S.coins>=costoMigFr(S,k)).length;
function aiutoFr(){if(carico)return carico.via?`Secoue-le vite : ${carico.presi} fruits sur ${carico.N} !`:"Un arbre est chargé : touche-le plusieurs fois pour le secouer !";const fr=S.fr,tot=fr.cnt.reduce((a,b)=>a+b,0);
 if(fr.miele>=capArnia(S)&&!fr.up.orso)return "La ruche est pleine ! Touche-la pour prendre le miel.";
 if(tot<3)return fr.alberi.some(p=>p&&Date.now()>=p.e)?"Les fruits sont mûrs ! Touche l'arbre pour les cueillir.":"L'arbre est en fleurs : les fruits viennent tout seuls, attends un instant...";
 if(fr.volo>0)return `Abeilles en vol : les fruits mûrissent deux fois plus vite pendant ${Math.ceil(fr.volo)} s !`;
 const nc=costoFrutteto(),np=fr.unl<FRUTTA.length?sbloccoZ(S,FRUTTA[fr.unl]):1/0;
 if(np<=nc&&np<1/0)return S.coins>=np?`Tu peux débloquer : ${FRUTTA[fr.unl].n} ! Touche en bas.`:`Prochain fruit, ${FRUTTA[fr.unl].n} : ${suDi(np)}`;
 if(nc<1/0)return S.coins>=nc?"Tu peux agrandir le verger et avoir un arbre de plus !":`Verger plus grand : ${suDi(nc)} pièces`;
 return "Les abeilles font du miel pendant que les fruits poussent : cueille-les dès qu'ils sont mûrs !"}
function aggiornaFr(){const fr=S.fr,n=Date.now();
 carte('f',bfr,FRUTTA,fr.unl,fr.sel,fasciaFr,i=>prezzoFr(S,i),'mûrit',"Fruit verrouillé");carteM('f');
 classe($('bmig'),nomiFr(Object.keys(MIGLIORIE_FR))||FRUTTA.some((c,i)=>i<fr.unl&&S.coins>=costoLivFr(S,i))?'nuovo':'');classe($('bcasa'),S.coins>=costoFrutteto()?'nuovo':'');
 bal.forEach(([b,s],i)=>{const p=fr.alberi[i];if(!p)return;const r=(p.e-n)/1000;if(carico?.i==i){testo(s,carico.via?'':"Secoue !");classe(s,carico.via?'':'gesto oro');if(b.ariaLabel!="Arbre chargé : secoue-le")b.ariaLabel="Arbre chargé : secoue-le";return}testo(s,r>0?dur(Math.ceil(r)):'');classe(s,r>0?'tempo':'');const a=`Arbre, ${prodM('f',p.c).tante.toLowerCase()} : `+(r>0?"en croissance":"à cueillir");if(b.ariaLabel!=a)b.ariaLabel=a});
 if(bar){const q=Math.floor(fr.miele/capArnia(S)*100);testo(bar[1],q>99?"Miel !":'');classe(bar[1],q>99?'gesto miele':'');const a=q>99?"Ruche pleine : touche pour prendre le miel":`Ruche, pleine à ${Math.floor(q/10)*10}%`;if(bar[0].ariaLabel!=a)bar[0].ariaLabel=a}}
// il frutteto intero, con gli alberi carichi: per le finestre
const frutteto=(n,f)=>{const o=new Px(144,ALTO_ST);o.put(sfondoFrutteto(f,n),0,0);for(const i of [3,4,5,0,1,2])if(i<n){const a=alberoF(S.fr.sel,2);o.put(a,ALBERI[i][0]-20,ALBERI[i][1]+1-a.h)}const a=arnia(.7);return o.put(a,ARNIA[0]-12,ARNIA[1]-a.h)};
const GIU_FR=[0,86,86,68,50,36,36],vistaFr=(n,f,giu)=>{const o=new Px(LW,LH);return o.put(frutteto(n,f),-5,-giu)};
const SCENE_FR=[null,["Tout propre !",'lancio',['#6d7a35','#8a5630']],["Quel beau muret !",'pioggia',['#b6c0c4','#8a959b']],["Que de fleurs !",'pittura',['#ff9fb8','#ffd84a','#a67be0']],["Voilà les abeilles !",'vortice',['#ffc92e','#3a2214']],["Quelle merveille !",'cascata',['#a67be0','#d3b4f7','#ffd23f']]];
function ampliaFr(n){const giu=GIU_FR[n];scena({st:n,fr:true,f0:fase(),f1:fase(),s:SCENE_FR[n],a:f=>['fa'+f+n+S.fr.sel,()=>vistaFr(n,f,giu)],b:f=>['fb'+f+n+S.fr.sel,()=>vistaFr(n+1,f,giu)],x:0,y:0,lato:6},FRUTTETI[n].fai,"C'est parti !")}
const schedaFrutteto=()=>schedaZona({titolo:"Ton verger",posti:()=>S.fr.alberi,max:MAXALBERI,livelli:FRUTTETI,costi:COSTI_ALBERI.map(q=>q*caroZ(S)),cosa:"Arbres",uno:'albero',fama:S.eq?[[COIN,"Dans chaque zone, tout vaut",n=>1+FAMA.albero*(n-1)]]:[[crop(2,2),"Tous les autres produits valent",n=>1+FAMA_V.albero*(n-1)]],vista:(k,n)=>vistaFr(k,fase(),GIU_FR[n]),nuovo:n=>cresci(n),festa:n=>ampliaFr(n),finito:"Le verger est terminé !",come:"Comment ça marche",
 passi:()=>["Touche un arbre quand ses fruits sont mûrs : ils repoussent ensuite tout seuls.","Pendant que les fruits poussent, les abeilles remplissent la ruche.",`Touche la ruche pleine : tu prends le miel et les abeilles font mûrir les fruits deux fois plus vite pendant ${voloApi(S)} s.`]});
function miglioraFr(){apri("Améliorer",x=>{const att=[...['pota','fiori','api'],...Object.keys(MIGLIORIE_FR).filter(k=>MIGLIORIE_FR[k].nu)],aiu=['scoia','orso'];
 const [xg,xt,xa]=schede(x,'frutteto',[['frutta-fr',"Fruits",frutta(4),()=>FRUTTA.filter((c,i)=>i<S.fr.unl&&S.coins>=costoLivFr(S,i)).length],['cura-fr',"Arbres et abeilles",MIELE,()=>nomiFr(att)],['aiutanti-fr',"Aides",animaleFr('scoia','fermo'),()=>nomiFr(aiu)]]);
 $('foglio').classList.add('mig');prodottiM(xg,"Fruits",FRUTTA,S.fr,i=>frutta(i),maestriaFr,sogliaFr,costoLivFr,prezzoFr);
 const IC={pota:alberoF(4,2),fiori:MIELE,api:ape(1)};
 pagina(xt,"Arbres et abeilles");for(const k of att)migliorM(xt,MIGLIORIE_FR[k],k,IC[k]||iconaNu(k),S.fr.up,costoMigFr);
 pagina(xa,"Aides","travaillent tout seuls");etPod(xa,['aiuti']);const w=gruppo(xa,'t2');for(const k of aiu)migliorM(w,MIGLIORIE_FR[k],k,animaleFr(k,'fermo'),S.fr.up,costoMigFr,1);terzoM(xa,'procione',animaleFr('procione','fermo'));
 xa.append(el('p','sugg',"Avec l'écureuil et l'ourson, le verger tourne tout seul et rapporte aussi quand le jeu est fermé."))})}
function scopriFr(){S.fr.visto=true;salva(true);suono(392,523,659,784,1047);novita({titolo:"Nouvelle zone !",foto:[[alberoF(4,2),2],[MIELE,4]],cosa:"Tu as découvert un verger !",info:"Pour l'instant, il y a un arbre, une ruche et plein de ronces. Cueille les fruits, prends le miel et fais-en un verger royal !",tasto:"Aller au verger",fai:()=>cambia('frutteto')})}
// anteprima, come quella del pollaio: la partita vera resta ferma e intatta
function esciProva(){if(!prova)return;const d=JSON.parse(prova);prova=null;spostaF=0;if(col)viaC();carica(d);if(zona=='pollaio'||zona=='frutteto')cambia('orto');riprendi()}
$('besci').onclick=()=>{suono(440,330);esciProva()};

// ========== RICHIESTE DEL MERCATO: quello che raccogli conta da solo e si vende comunque ==========
$('brich').prepend(icona(BACHECA));$('balb').append(icona(ALBUM));
const chiede={};for(const [z,l] of [['o',bs],['s',bp],['p',bg]])l.forEach(([b],c)=>{const e=el('span','chiede');b.append(e);chiede[z+c]=e});
function segnaR(z,c,n){if(c>5){S.mut[z].n[c-6]+=n;return}S.alb[z][c]+=n;for(const r of S.mer.r){if(!r?.p||completa(r))continue;for(const p of r.p)if(p.z==z&&p.c==c)p.f=Math.min(p.n,p.f+n);if(completa(r)){suono(659,784,988);if(!S.mer.fatte&&!S.spi.c){S.spi.c=1;nuS=0}messaggio(`${ABITANTI[r.v].n} : demande prête ! Touche le tableau.`,()=>richieste())}}}
function passoR(){if(!haRichieste(S)||S.guida)return;const m=S.mer;
 if(!m.visto){if(!libero()||ev||nuK||!calmaN())return;m.visto=true;S.spi.r=1;nuS=0;visB=false;respiro(60);m.r[0]=nuovaRichiesta(S);salva(true);suono(392,523,659,784);const r=m.r[0],p=r.p[0];
  if(S.runs)novita({titolo:"Demandes du marché !",foto:[[volto(r.v),5],[BACHECA,4]],cosa:`${ABITANTI[r.v].n} a besoin de toi !`,info:`Il faut : ${nomeP(p.z,p.c)} x${p.n}. Chaque demande terminée te donne une récompense en plus, sans limite de temps. Elles sont sur le tableau en haut.`});return}
 for(let i=0;i<postiR(S);i++){const r=m.r[i];if(!r||r.q!=null&&S.gioco>=r.q){m.r[i]=null;m.r[i]=nuovaRichiesta(S);if(Date.now()>msgT)messaggio(`Nouvelle demande : ${ABITANTI[m.r[i].v].n}.`)}}}
function aggiornaR(){const b=$('brich'),su=haRichieste(S)&&S.mer.visto,R=su?S.mer.r.filter(r=>r?.p):[],pronte=R.filter(completa).length,A=$('balb'),nuove=S.alb.nu.length>0;b.hidden=!su;A.hidden=!haAlbum(S)||!S.alb.visto;A.toggleAttribute('data-stella',nuove);const al="Album et étoiles"+(nuove?". Nouvelles étoiles":'');if(A.ariaLabel!=al)A.ariaLabel=al;classe(b,pronte?'pronta':'');testo(b.lastElementChild,pronte?'!':R.length?R.length+'':'');
 const a=`Tableau. Demandes : ${R.length}${pronte?`, prêtes : ${pronte}`:''}`;if(b.ariaLabel!=a)b.ariaLabel=a;
 const manca={};for(const r of R)for(const p of r.p)if(p.f<p.n)manca[p.z+p.c]=Math.max(manca[p.z+p.c]||0,p.n-p.f);for(const k in chiede)testo(chiede[k],manca[k]?manca[k]+'':'')}
const pagaR=r=>premioR(S,r)*(S.doppio>0?2:1);
let festaR=0;const inBacheca=()=>$('foglio').open&&$('foglio').dataset.t=="Tableau";
function chiudiR(i){S.mer.r[i]={q:S.gioco+ATTESA_R*postiR(S)};salva(true);aggiorna()}
function richieste(){festaR=0;const firma=()=>JSON.stringify(S.mer.r.map(r=>r?.p?r.p.map(p=>[p.z,p.c,p.n,r.v]):0));
 apri("Tableau",x=>{$('foglio').className='sola bach';
  if(!S.mer.fatte){const c=el('ol','comeb');for(const t of ["Ici, les habitants accrochent leurs demandes.","Récolte les produits demandés : ils comptent tout seuls et tu les vends quand même.","Quand tout y est, reviens ici et touche Livrer : tu reçois une récompense en plus !"])c.append(el('li','',t));x.append(c)}
  const f0=firma();righeF.push(()=>{if(!festaR&&firma()!=f0){festaR=1;setTimeout(()=>{if(inBacheca())richieste()},0)}});
  S.mer.r.slice(0,postiR(S)).forEach((r,i)=>{if(!r?.p){const e=el('div','rattesa'),d=el('div'),s=el('span'),av=el('span','avanza'),bi=el('i');av.append(bi);d.append(el('b','',"Place libre"),s,av);e.append(icona(iconaPot('tempo')),d);righeF.push(()=>{const m=Math.max(1,(r?.q||0)-S.gioco);testo(s,`La prochaine demande arrive après ${dur(m)} de jeu.`);bi.style.width=Math.max(0,1-m/(ATTESA_R*postiR(S)))*100+'%'});x.append(e);return}
   const A=ABITANTI[r.v],box=el('div','richiesta'),t=el('div','rtesta'),d=el('div'),frase=el('small','',A.d),l=el('div','rprod');d.append(el('b','',A.n),frase);t.append(icona(volto(r.v)),d);
   for(const p of r.p){const w=el('div'),s=el('strong'),av=el('span','avanza'),bi=el('i');av.append(bi);w.append(icona(figuraP(p.z,p.c)),el('span','nomep',nomeP(p.z,p.c)),av,s);l.append(w);righeF.push(()=>{testo(s,p.f>=p.n?"Fait !":p.f+'/'+p.n);classe(w,p.f>=p.n?'ok':'');bi.style.width=p.f/p.n*100+'%'})}
   const fo=el('div','rfondo'),pr=el('div','rpremio'),v=el('span'),mo=el('b'),k=el('button','compra',"Livrer"),ca=el('button','rcambia neutro',"Changer"),bo=el('div','rtasti');ca.ariaLabel="Changer la demande";v.append(icona(COIN),mo);if(r.g)v.append(icona(GEMMA),el('b','dia1','1'));v.setAttribute('role','img');pr.append(el('small','',"Récompense"),v);bo.append(ca,k);fo.append(pr,bo);box.append(t,l,fo);x.append(box);
   righeF.push(()=>{if(festaR)return;testo(mo,num(pagaR(r)));const a=`${monT(pagaR(r))}${r.g?" et 1 diamant":''}`;if(v.ariaLabel!=a)v.ariaLabel=a;const c=completa(r);k.disabled=!c;ca.hidden=c;classe(box,c?'richiesta pronta':'richiesta')});
   k.onclick=()=>{if(festaR||!completa(r)||S.mer.r[i]!=r)return;const q=pagaR(r);festaR=1;S.coins+=q;S.life+=q;if(r.g)S.gemme++;S.mer.fatte++;chiudiR(i);suono(523,659,784,1047,1319);k.disabled=true;testo(mo,'+'+num(q));testo(frase,"Merci mille fois, tu es un trésor !");box.className='richiesta pronta grazie';setTimeout(()=>{if(festaR&&inBacheca())richieste();festaR=0},1500)};
   let sicuro=0;ca.onclick=()=>{if(Date.now()-sicuro>4000){sicuro=Date.now();ca.textContent="Sûr ?";ca.ariaLabel="Sûr ? Touche encore pour changer";testo(frase,"Si tu la changes, ce que tu as réuni pour cette demande ne compte plus.");setTimeout(()=>{if(!ca.isConnected||festaR)return;ca.textContent="Changer";ca.ariaLabel="Changer la demande";testo(frase,A.d)},4000);return}if(S.mer.r[i]==r){chiudiR(i);richieste()}}});
  x.append(el('p','nota',"Ce que tu récoltes en jouant compte tout seul, et tu le vends quand même : la récompense est en plus. Le nombre orange en bas, sur les produits, indique combien il en manque."))})}
// album a parte: obiettivi, figurine e rarità. k: la novità su cui aprirlo
function apriAlbum(k){if(k)scelta.album=schedaN(k)-1;apri("Album et étoiles",x=>{const [xo,xa,xq]=schede(x,'album',[['obiettivi',"Objectifs",STELLA,()=>nuoviIn(1)],['album',"Album",ALBUM,()=>nuoviIn(2)],['rari',"Raretés",figuraP('o',0,4),()=>nuoviIn(3)]]);$('foglio').classList.add('bach');obiettivi(xo);album(xa);collezione(xq)});if(k)portaA()}
$('brich').onclick=()=>{suono(440,554);richieste()};$('balb').onclick=()=>{suono(440,554);apriAlbum(S.alb.nu.at(-1))};

// ========== GUIDA INIZIALE: semina, raccogli, vendi, zolla, migliora la carota, altra zolla, tetto. Non si può saltare: ogni passo si ricava dallo stato, anche dopo una ricarica ==========
for(const [k,o] of [['freccia',FRECCIA],['mano',MANINA],['mano2',MANINA]]){const px=o.img(),c=$(k);c.width=px.width;c.height=px.height;c.getContext('2d').drawImage(px,0,0)}
const TAB={conc:'attrezzi',zappa:'attrezzi',racc:'attrezzi',semi:'attrezzi'},MANCIA=10,PREMIO_DITA=10; // regali che accorciano l'attesa
// trascinare: vale un gesto solo che passa su almeno due zolle. Se si toccano una alla volta, la guida lo fa notare; dopo un po' va avanti lo stesso
const TOCCO=navigator.maxTouchPoints>0,PROVE_TRA=5,traS=()=>S.tra||={s:0,r:0,e:0};let gestoS=null,toccate=0,chiesto=false;
const insieme=i=>{const n=Date.now(),e=S.plots[i].e;for(const q of S.plots)if(q&&q.e>n)q.e=e}; // maturano tutte insieme
function segnaTra(i,k){const D=traS(),n=Date.now();if(k=='s')insieme(i);
 if(gestoS){const g=gestoS.fatte||={s:0,r:0};if(++g[k]>1&&!D[k]){D[k]=1;D.e=0;suono(659,880)}toccate=0}else if(chiesto){D.e++;toccate++}
 const basta=D.e>=PROVE_TRA;if(basta)D.s=D.r=1;
 if(D.s&&D.r){S.stri=basta?S.stri:2;S.coins+=PREMIO_DITA;suono(659,784,988,1319);fluttua(50,centro(i)[1]*scala()-40,`+${PREMIO_DITA} pièces`,'oro');messaggio(basta?`Ça marche aussi ! En glissant le doigt, tu iras plus vite. Récompense : +${PREMIO_DITA} pièces !`:`Quelle vitesse ! Toutes d'un seul geste. Récompense : +${PREMIO_DITA} pièces !`);msgT=n+2000;salva(true)}}
function segnaDita(i,k){if(S.guida&&tappa()?.tra)segnaTra(i,k)}
// tappe della guida, in ordine: [fatto?, costo, per cosa, dove, invito, spiegazione dentro la finestra]
const zollaG=(n,vai)=>({fatto:()=>S.plots.length>n,costo:()=>costoZolla(S,n),per:"une nouvelle parcelle",dove:'z'+n,vai});
const TAPPE=[zollaG(1,"Achète une deuxième parcelle : touche le panneau !"),
 {fatto:()=>S.lv[0]>0,costo:()=>costoLiv(S,0),per:"améliorer les carottes",mig:'c0',vai:"Touche Améliorer : tes carottes vaudront plus.",dentro:"Dépense toujours tes pièces : chaque achat te fait gagner plus. Touche le prix vert !"},
 zollaG(2,"Achète une autre parcelle : plus de parcelles, plus de récoltes !"),
 ...(TOCCO?[{tra:true,fatto:()=>!!(S.tra&&S.tra.s&&S.tra.r),costo:()=>0}]:[]),
 {fatto:()=>S.house>0,costo:()=>costoCasa(S),per:"réparer le toit",casa:true,vai:"Touche Maison pour réparer le toit !",dentro:"Chaque réparation augmente la valeur de tout de 20%. Touche le bouton vert !"}];
const tappa=()=>TAPPE.find(t=>!t.fatto());
// t = cosa dire, dove = id del pulsante da indicare (o niente se bisogna solo aspettare)
function passoGuida(){const p=S.plots,n=Date.now(),pronte=[],vuote=[];p.forEach((q,i)=>!q?vuote.push(i):n>=q.e&&pronte.push(i));const [pronta=-1]=pronte,[vuota=-1]=vuote,cresce=p.length-pronte.length-vuote.length,sacca=quanti(),qui=pronta>=0?'z'+pronta:vuota>=0?'z'+vuota:null;
 if(!S.life){if(sacca)return{t:"Super ! Touche maintenant Vendre.",dove:'bvendi'};
  return pronta>=0?{t:"C'est prêt ! Touche-la pour la récolter.",dove:'z'+pronta}:vuota>=0?{t:"Touche la terre pour semer une carotte.",dove:'z'+vuota}:{t:"La carotte pousse..."}}
 const o=tappa();if(!o)return{t:''};
 if(o.tra){const D=traS(),fila=L=>L.filter(i=>(i/4|0)==(L[0]/4|0)),gesto=(L,t)=>{const f=fila(L);return{t:toccate?"Ne les touche pas une par une : garde le doigt posé et glisse !":t,dove:'z'+f[0],fino:'z'+f.at(-1)}};
  if(pronte.length==p.length)return D.r?{t:"Récolte les carottes.",dove:qui}:gesto(pronte,"Pose le doigt sur la première carotte et glisse jusqu'à la dernière !");
  if(vuote.length==p.length&&!D.s)return gesto(vuote,D.r?"Tout est récolté ! Glisse maintenant le doigt pareil pour semer.":"Pose le doigt sur la première parcelle et glisse jusqu'à la dernière !");
  if(D.r&&pronta>=0)return{t:"Récolte aussi celle-ci.",dove:'z'+pronta};
  if(vuota>=0)return vuote.length>1&&!D.s&&pronta<0?gesto(vuote,"Glisse le doigt sur les parcelles vides pour les semer !"):{t:"Sème aussi cette parcelle.",dove:'z'+vuota};
  return{t:"Attends qu'elles soient toutes prêtes : tu les récolteras d'un seul geste..."}}
 const costo=o.costo();
 if(S.coins>=costo)return{t:o.vai,o};
 if(sacca&&(S.coins+valore()>=costo||sacca>=p.length*4))return{t:"Vends ce que tu as récolté.",dove:'bvendi'};
 const sa=!!(S.tra&&S.tra.s&&S.tra.r); // imparato a trascinare, non si indica più una zolla sola
 return{t:`${sa?"Glisse le doigt sur les parcelles":"Sème et récolte"} : ${num(S.coins)} / ${num(costo)} pour ${o.per}.`,dove:!sa&&n-dito.t>2500?qui:null}} // la freccia torna se ci si ferma
// il pulsante giusto per un acquisto, dentro o fuori dalle finestre
const inMigliora=()=>$('foglio').open&&$('foglio').dataset.t=="Améliorer",inCasa=()=>$('foglio').open&&$('foglio').dataset.t.startsWith('Chez ');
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
function dilloDentro(t){const f=$('fguida');f.hidden=!t;testo(f,t||'');f.classList.toggle('esci',/le X\.$/.test(t||''))}
let tappaIn=null; // tappa in corso quando si è aperta la finestra: se cambia, è stata comprata
function passoG(d=0){const A=$('aiuto');
 if(!S.guida){if(A.dataset.g&&!colT&&!nuT)delete A.dataset.g;if(!guidaC()&&!guidaN(d)&&!passoDia(d))passoSpinta(d);return}
 $('scena').toggleAttribute('data-tra',!!(S.life&&tappa()?.tra));if(msgT>Date.now()&&!/^(Parfait|Quelle vitesse|Ça marche aussi)/.test(msg))msgT=0; // le istruzioni non si coprono
 const altra=document.querySelector('dialog[open]:not(#foglio)'),o=tappa(),f=$('foglio').open,g=`Guide : étape ${S.life?o?TAPPE.indexOf(o)+2:TAPPE.length+1:1} sur ${TAPPE.length+1}`;if(A.dataset.g!=g)A.dataset.g=g;
 if(altra){punta(null);dilloDentro('');return}if(zona!='orto')cambia('orto');
 if(!o){if(f)$('foglio').close();fineGuida();return}
 if(!f){tappaIn=null;dilloDentro('');const q=passoGuida();chiesto=!!q.fino;punta(q.o?bersaglio(q.o):q.dove?$(q.dove):null,null,q.fino?$(q.fino):null);return}
 const qui=inMigliora()?o.mig:inCasa()&&o.casa;
 if(qui&&S.coins>=o.costo()){tappaIn=o;dilloDentro(o.dentro);punta(bersaglio(o));return}
 if(tappaIn&&tappaIn.fatto()){dilloDentro(`Bien joué ! Chaque carotte vaut maintenant ${monT(prezzo(S,0),soldi)}. Touche le X.`);punta($('chiudi'));return}
 dilloDentro("Pour continuer le guide, touche le X.");punta($('chiudi'))}
function fineGuida(){punta(null);dilloDentro('');S.guida=false;delete S.due;delete S.tra;$('scena').removeAttribute('data-tra');delete $('aiuto').dataset.g;salva(true);
 novita({titolo:"Beau travail !",foto:[[animale('racc','fermo'),4],[animale('semi','fermo'),4]],cosa:"La ferme est maintenant toute à toi !",info:"Un petit carré rouge sur un bouton veut dire que tu peux acheter quelque chose. Dans Améliorer arriveront bientôt la marmotte et le lapin, qui travaillent tout seuls."+(ospite?" Avant de partir, touche ton nom en haut et copie ton code de sauvegarde.":'')})}
// ---------- novità spiegate la prima volta: una finestra, poi la freccia. S.spi: 0 mai vista, 1 freccia accesa, 2 fatta. Resta anche dopo il prestigio
const tastoZ=z=>[$('bzona'),$('bzona2'),$('bzona3')].find(b=>!b.hidden&&b.dataset.z==z)||null,ZONA_DI={o:'orto',s:'stagno',p:'pollaio',f:'frutteto'},SEL_Z={o:()=>sceltoI(S)==null?S.sel:-1,s:()=>S.st.sel,p:()=>S.po.sel,f:()=>S.fr.sel};
const piantato=()=>!S.ram.rifatto&&FRUTTI_R.some(k=>ram(S,k)>0);
// vivo: si può fare adesso; gia: chi l'ha già usata non ha bisogno di spiegazioni; fatto: la freccia ha finito; passo: cosa dire e dove
let albV=0; // novità dell'album quando lo si è aperto la prima volta, più uno: 0 se non ancora aperto
let visB=false; // bacheca già aperta durante la sua spiegazione
const inAlb=()=>$('foglio').open&&$('foglio').dataset.t=="Album et étoiles",iconaT=id=>$(id).offsetParent?$(id):$('bapri'); // icona della tendina, o la tendina se è chiusa
const NUOVE={
 r:{n:"Tableau",vivo:()=>S.mer.visto,fatto:()=>visB&&!inBacheca(),
  passo:f=>{if(!f){const r=S.mer.r.find(r=>r?.p);return{t:r?`Nouveau : le tableau ! ${ABITANTI[r.v].n} a une demande : touche ici.`:"Nouveau : le tableau ! Touche ici.",b:iconaT('brich')}}if(!inBacheca())return null;visB=true;return{t:"Voici ce qu'il faut : récolte-le, puis reviens ici.",b:document.querySelector('#fcorpo .rprod')}}},
 c:{n:"Première livraison",vivo:()=>S.mer.r.some(completa),fatto:()=>S.mer.fatte>0,
  passo:f=>!f?{t:"La demande est prête ! Touche le tableau pour la livrer.",b:iconaT('brich')}:inBacheca()?{t:"Touche Livrer et reçois ta récompense !",b:document.querySelector('#fcorpo .richiesta.pronta .compra')}:null},
 b:{n:"Album",vivo:()=>haAlbum(S)&&S.alb.visto,fatto:()=>albV>0&&(!inAlb()||S.alb.nu.length<albV-1),
  passo:f=>{if(!f)return{t:$('balb').offsetParent?"Nouveau : l'album des étoiles ! Touche ici.":"Nouveau : l'album des étoiles ! C'est là-dedans : touche.",b:iconaT('balb')};if(!inAlb())return null;
   if(!albV)albV=S.alb.nu.length+1;const b=[...document.querySelectorAll('#fcorpo .nuova')].find(q=>q.offsetParent);return{t:!b?"Chaque étoile augmente la valeur de ce que tu vends, pour toujours.":scelta.album==2?"Chaque rareté trouvée reste ici pour toujours. Touche-la : elle t'offre un diamant !":b.classList.contains('figurina')?"Chaque étoile augmente la valeur de ce que tu vends, pour toujours. Touche la vignette : elle t'offre un diamant !":"Chaque étoile augmente la valeur de ce que tu vends, pour toujours. Touche-la : elle t'offre un diamant !",b}}},
 a:{n:"Arbre d'or",vivo:()=>haAlbero(S)&&matureR()>0,gia:piantato,fatto:piantato,
  apre:()=>S.ram.rifatto?{titolo:"L'arbre d'or est tout neuf !",foto:[[iconaPot('seme'),6]],cosa:"Tes graines sont revenues : replante-les !",info:"Tu n'en as perdu aucune. Chaque branche a maintenant une bifurcation : choisis un côté et l'autre se ferme. Tu peux changer de côté gratuitement, une fois par ferme."}:({titolo:"L'arbre d'or !",foto:[[iconaPot('seme'),6]],cosa:"Plante tes graines d'or !",info:"Chaque fruit de l'arbre donne un bonus qui dure pour toujours, dans les fermes suivantes aussi. Les graines plantées ne sont pas perdues : elles gardent leurs 10%."}),
  passo:f=>{if(!f)return{t:"Touche Prestige : l'arbre d'or est là !",b:$('bprest')};if($('foglio').dataset.t!="Prestige")return null;const l=$('l-albero');if(!l)return null;if(l.getAttribute('aria-selected')!='true')return{t:"Touche Arbre d'or.",b:l};
   const c=document.querySelector('#fcorpo .acarta .compra');return c.disabled?{t:"Touche un fruit qui brille.",b:document.querySelector('#fcorpo .frutto.maturo')}:{t:"Les fruits qui brillent peuvent être plantés. Touche le bouton vert !",b:c}}},
 m:{n:"Marchand",vivo:()=>S.car.resta>0,fatto:()=>S.car.vi>0,quando:()=>!S.car.vi,
  apre:()=>{S.car.resta=Math.max(S.car.resta,SOSTA_M*2);return{titolo:"Un marchand ambulant !",foto:[[CARRO_M,4]],cosa:"Avec trois offres pour toi !",info:"Chaque visite apporte du nouveau : diamants, graines porte-bonheur, pièces... Ce premier arrêt dure 10 minutes. Ensuite, il passe toutes les 60 à 90 minutes et reste 5 minutes.",tasto:"Voyons voir !"}},
  passo:f=>f?null:zona=='orto'?{t:"Le marchand est là ! Touche sa charrette.",b:$('bmerc')}:{t:"Le marchand est au potager : touche ici !",b:tastoZ('orto')}},
 o:{n:"Produit du moment",vivo:()=>!!S.mom&&S.mom.f-S.gioco>5,quando:()=>S.mom.f-S.gioco>60,fatto:()=>!!S.mom&&zona==ZONA_DI[S.mom.z]&&SEL_Z[S.mom.z]()==S.mom.c,
  apre:()=>{const {z,c,m}=S.mom;return{titolo:"Produit du moment !",foto:[[figuraP(z,c),5],[STELLA,4]],cosa:`${nomeP(z,c)} : vaut x${num(m)} !`,info:"Toutes les 10 minutes, un produit différent vaut 2 à 4 fois plus. Il a un bord doré et un compte à rebours : profites-en tant que ça dure !",tasto:"Compris !"}},
  passo:f=>{if(f)return null;const {z,c}=S.mom,q=ZONA_DI[z];return zona==q?{t:S.runs?`Vaut plus en ce moment ! Touche : ${nomeP(z,c)}`:`${nomeP(z,c)} : touche, vaut x${num(S.mom.m)} pendant 10 minutes !`,b:barre[z][c][0]}:{t:`${nomeP(z,c)} : vaut plus en ce moment, touche ici !`,b:tastoZ(q)}}},
 i:{n:"Mutations",vivo:()=>haIncroci(S),quando:()=>zona=='orto',gia:()=>S.inc.v>0||quanteM()>0,fatto:()=>S.inc.v>0||quanteM()>0,
  apre:()=>({titolo:"Mutations !",foto:[[crop(0,2),4],[figI(),5],[crop(1,2),4]],cosa:"Réunis deux produits et un nouveau naît !",info:"Une mutation se débloque une seule fois, puis s'utilise quand tu veux. Certaines rapportent plus au doigt, d'autres avec les aides. Il y en a pour chaque zone, à débloquer avec des diamants."}),
  passo:f=>{if(!f)return $('bapri').hidden?{t:"Touche les mutations !",b:$('bincr')}:{t:"Les mutations sont là-dedans : touche !",b:$('bapri')};const b=[...document.querySelectorAll('#fcorpo .vaii:not(:disabled)')].find(q=>q.offsetParent);return $('foglio').dataset.t=="Mutations"&&b?{t:"Débloque ta première mutation !",b}:null}},
 h:{n:"Miel",vivo:()=>haFrutteto(S)&&zona=='frutteto'&&S.fr.miele>=capArnia(S),gia:()=>S.fr.up.orso>0,fatto:()=>false,
  apre:()=>({titolo:"La ruche est pleine !",foto:[[MIELE,5],[frutta(S.fr.sel),4]],cosa:"Prends le miel !",info:`Les abeilles le font pendant que les fruits poussent. Quand tu le prends, tu le vends, et les abeilles s'envolent : pendant ${voloApi(S)} secondes, les fruits mûrissent deux fois plus vite.`}),
  passo:f=>f?null:{t:"Touche la ruche pour prendre le miel !",b:$('arnia')}},
 // premi dei prestigi: si raccontano una volta sola, senza frecce
 w7:{n:"Troisième aide",vivo:()=>S.runs>=PODERI_TERZO,fatto:()=>true,passo:()=>null,
  apre:()=>({titolo:"Septième prestige !",foto:[[animale('talpa','fermo'),3],[animaleSt('papera','fermo'),3],[animalePo('pecora','fermo'),3],[animaleFr('procione','fermo'),3]],cosa:"La troisième aide arrive !",info:"Sur l'arbre d'or, sous les racines, il y en a un par zone : taupe, canard, brebis et raton. Chacun se plante avec des graines et fait aller les autres deux fois plus vite.",tasto:"Voir",fai:()=>vaiAlbero('wo')})},
 t9:{n:"Septième mutation",vivo:()=>haSette(S)&&haIncroci(S),fatto:()=>true,passo:()=>null,
  apre:()=>({titolo:"Neuvième prestige !",foto:[[crop(12,2),3],[pesce(12),3],[gallina(12),2],[frutta(12),4]],cosa:"Une septième mutation par zone !",info:"C'est la seule qui rapporte plus au doigt comme avec les aides. Elle naît du deuxième et du cinquième produit de chaque zone. Débloque-la avec des diamants, dans Mutations.",tasto:"Voir",fai:()=>mutazioni()})},
 t15:{n:"Statue dorée",vivo:()=>S.runs>=PODERI_STATUA&&S.dec.visto,fatto:()=>true,passo:()=>null,
  apre:()=>{if(!S.dec.mie.includes('statua'))S.dec.mie.push('statua');return{titolo:"Quinzième prestige !",foto:[[figD('statua'),5]],cosa:"La statue dorée est à toi !",info:"Elle ne s'achète pas : c'est le prix pour quinze fermes terminées. Expose-la où tu veux : tout vaut 1 % de plus, pour toujours.",tasto:"Choisis où la mettre",fai:()=>decorazioni(zona=='osservatorio'?'orto':zona)}}},
 tr:{n:"Objectifs",vivo:()=>haTrag(),fatto:()=>true,passo:()=>null,
  apre:()=>({titolo:"Que faire maintenant ?",foto:[[BERSAGLIO_I(),4]],cosa:"Tes trois objectifs les plus proches !",info:"Un nouveau bouton, dans le tiroir en haut à gauche : il montre ce qui est le plus proche et, si tu le touches, t'emmène au bon endroit.",tasto:"Voir",fai:traguardi})},
 ce:{n:"Dîner",vivo:()=>haVis(S)&&tuttiV()&&S.vis.r.every(r=>r),gia:()=>S.vis.cena>0,fatto:()=>true,passo:()=>null,
  apre:()=>({titolo:"Un dîner tous ensemble !",foto:[1,4,0,3,2].map(i=>[abitante(i),2]),cosa:"Tes cinq amis sont arrivés ensemble !",info:"Ils ont apporté du pain, de la soupe et de la confiture, et la nappe est déjà sur le pré. Il ne manque que toi. Si tu ne peux pas maintenant, le dîner t'attend dans la page Amis.",tasto:"À table !",fai:cena})}};
let nuT='',nuK='',nuD=0,nuS=0,nuV='';
// Fattore di fiducia: ogni due secondi compra il livello che si ripaga prima, un attrezzo o un aiutante, se c'è
let contaFt=0;function passoFt(d){if(!ram(S,'r7')||!S.fat||S.guida){contaFt=0;return}if((contaFt+=d)<OGNI_FT)return;contaFt=0;const m=fattoreC(S);if(!m||!paga(m.q))return;{const P=m.z=='o'?S:S[PARTE_M[m.z]];if(m.k)P.up[m.k]++;else P.lv[m.c]++}aggiorna()}
function passoSpiega(){const n=Date.now();if(S.guida||!calmaN()||nuK||colT||diaT||passoD||!libero()||ev||col||lot||strisce.size||n<nuD||n-dito.t<700)return;
 if(!S.runs&&!S.spi.q&&S.up.racc&&S.up.semi){S.spi.q=1;salva(true);respiro(60);if(!S.up.tempo){messaggio(`Elles travaillent maintenant aussi quand le jeu est fermé, jusqu'à ${oraT(oreS(S))} ! Touche ici.`,()=>{scelta.orto=2;$('bmig').click()});msgT=Date.now()+12e3}return}
 for(const k in NUOVE){const N=NUOVE[k];if(S.spi[k]||!N.apre)continue;if(N.gia&&N.gia()){S.spi[k]=2;continue}if(!N.vivo()||N.quando&&!N.quando())continue;S.spi[k]=1;nuS=0;const o=N.apre();salva(true);suono(523,659,784);respiro(60);if(S.runs||prova||!'mo'.includes(k))novita(o);return}}
function guidaN(d){const A=$('aiuto'),f=$('foglio').open;let k=null;for(const q in NUOVE)if(S.spi[q]==1){if(NUOVE[q].fatto()){S.spi[q]=2;salva(true)}else if(!k&&NUOVE[q].vivo())k=q}
 if(k&&libero()&&(nuS+=d)>90){S.spi[k]=2;k=null} // chi non è interessato non se la ritrova sempre davanti
 if(!k){if(nuK){nuK=nuT=nuV='';nuD=Date.now()+2e4;punta(null);dilloDentro('');delete A.dataset.g}return false}
 nuK=k;const altra=document.querySelector('dialog[open]:not(#foglio)'),q=altra?null:NUOVE[k].passo(f);
 if(f||altra){dilloDentro(q?q.t:'');punta(q?q.b:null);return true}
 dilloDentro('');nuT=q.t;msgT=0;if(A.dataset.g!=NUOVE[k].n)A.dataset.g=NUOVE[k].n;let b=q.b;
 if(b&&$('campo').contains(b)){const c=$('campo').getBoundingClientRect(),v=k+zona;let r=b.getBoundingClientRect();if(nuV!=v){nuV=v;if(r.bottom>c.bottom-6||r.top<c.top+40)$('campo').scrollTop+=r.bottom>c.bottom-6?r.bottom-c.bottom+20:r.top-c.top-60;r=b.getBoundingClientRect()}if(r.bottom>c.bottom+4||r.top<c.top-4)b=null}
 punta(b);aiuto();return true}
// ---------- frecce verso i diamanti: partono con 15 diamanti o alla quinta riparazione, e si vedono una volta sola in tutta la vita della fattoria (S.gdia)
let diaT='',passoD=0,diaS=0;
function passoDia(d=0){const f=$('foglio').open,qui=f&&$('foglio').dataset.t=="Diamants",zitto=()=>{diaT='';punta(null);dilloDentro('')};
 if(S.gdia&&!passoD||!passoD&&(!S.runs&&S.house<5&&S.gemme<15||!diaT&&!diaS&&!calmaN()))return false;
 if(document.querySelector('dialog[open]:not(#foglio)')){if(passoD==2&&$('pubblicita').open||passoD==1&&S.perm.riccio)passoD=0;zitto();return true}
 if(!qui){if(passoD){passoD=0;zitto();return false}if(f){zitto();return true}if(!diaS)respiro(60);if((diaS+=d)>60){S.gdia=true;diaS=0;zitto();salva(true);return false}diaT="Nouveau : des animaux spéciaux ! Touche les diamants en haut.";punta($('bgemme'));return true}
 if(!S.gdia){S.gdia=true;passoD=1;salva(true)}diaT='';
 const su=$('l-ottieni').getAttribute('aria-selected')=='true';if(su)passoD=2;
 if(passoD==2){if(!su||pubRimaste()<=0){passoD=0;zitto();return false}dilloDentro(`Regarde une pub et reçois ${PUBBLICITA.premio} diamants. Possible ${PUBBLICITA.alGiorno} fois par jour.`);punta(document.querySelector('#fcorpo [data-k="pub"]'));return true}
 const c=SPECIALI.riccio.costo(0);if(S.perm.riccio){passoD=0;zitto();return false}
 if(S.gemme>=c){dilloDentro("Tu as assez de diamants : appelle le hérisson !");punta($('l-gortaggi').getAttribute('aria-selected')=='true'?document.querySelector('#fcorpo [data-k="riccio"]'):$('l-gortaggi'))}
 else{dilloDentro(`Avec ${c} diamants, le hérisson vient arroser le potager. Touche Obtenir pour savoir comment en avoir.`);punta($('l-ottieni'))}return true}
// ---------- i due aiutanti: quando si può chiamare il primo, e poi il secondo, la freccia lo dice una volta sola. Nessun'altra freccia per chi non spende
const DURATA_S=20;let spinta=null,fermoS=0;
function passoSpinta(d){const via=()=>{spinta=null;punta(null);dilloDentro('')};
 if(S.runs||!S.life||zona!='orto'||document.querySelector('dialog[open]:not(#foglio)')){via();return}
 const k=['racc','semi'].find(k=>!S.up[k]&&!S.spi['v'+k]&&S.coins>=costoMig(S,k));if(!k){fermoS=0;via();return}
 if($('foglio').open){const b=spinta&&inMigliora()&&bersaglio(spinta);punta(b||null);dilloDentro(b?b.id?"Ouvre cet onglet.":"Touche ici pour acheter.":'');return}
 dilloDentro('');if(spinta?.mig!=k)fermoS=0;spinta={mig:k,t:k=='racc'?"Tu peux appeler la marmotte : elle récoltera toute seule !":"Tu peux appeler le lapin : il sèmera tout seul !"};
 if((fermoS+=d)>DURATA_S){S.spi['v'+k]=1;salva(true);fermoS=0;via();return}
 punta(bersaglio(spinta))}

// ========== OBIETTIVI E ALBUM: ogni stella dà +1% su tutte le vendite, per sempre ==========
const ICONE_OB=[()=>crop(2,2),()=>pesce(1),()=>UOVO(0),()=>COIN,()=>volto(0),()=>house(12),()=>iconaPot('zappa'),()=>pesce(3),()=>gallina(1),()=>pesce(4),()=>iconaPot('lenza'),()=>UOVO(5),()=>animale('semi','fermo'),()=>SORPRESE.pacco(),()=>iconaPot('tempo'),()=>frutta(4),()=>alberoF(4,2),()=>MIELE];
const PAGINE=[['o',"Légumes"],['s',"Poissons"],['p',"Œufs"],['f',"Fruits"]];
// nome e stelle di ogni voce, per dire quale è appena cresciuta
const vociA=()=>[...OBIETTIVI.map((o,i)=>[o.n,stelleO(S,i)]),...PAGINE.flatMap(([z,n])=>[...ZONE[z].lista.map((p,c)=>[nomeP(z,c),stelleA(S,z,c)]),["Page "+n,paginaPiena(S,z)?STELLE_PAGINA:0]])];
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
 if(!haAlbum(S))return;const v=vociA(),n=totO(S)+totA(S);
 if(!a.visto){if(!libero()||ev||nuK||!calmaN()&&!(S.spR&&trovatiR(S)&&!mostraT&&Date.now()>msgT))return; // con la prima rarità arriva subito: il suo diamante si ritira lì
  a.visto=true;S.spi.b=1;nuS=0;albV=0;v.forEach((q,j)=>{if(q[1])segnala(CHIAVI_A[j])});S.stelle=n;primaA=v;primaDi=a;salva(true);suono(523,659,784,1047);
  respiro(60);if(S.runs)novita({titolo:"Album et objectifs !",foto:[[ALBUM,5],[STELLA,5]],cosa:"Collectionne les étoiles !",info:`Chaque étoile augmente de 1% tout ce que tu vends, pour toujours, et t'offre un diamant.${n?` Tu en as déjà ${n} !`:''} Tout est dans l'album, en haut à gauche.`});return}
 // premi non ancora ritirati di una partita appena aperta: tornano fra le novità
 if(primaDi!=a){const L=CHIAVI_P.filter(k=>dovuti(S,k)&&!a.nu.includes(k));if(L.length){a.nu.unshift(...L);const t=L.reduce((q,k)=>q+dovuti(S,k),0);messaggio(`Diamants à prendre : ${t} ! Touche ici.`,a.nu.at(-1));salva(true)}}
 if(n>S.stelle&&primaDi==a){let i=-1;v.forEach((x,j)=>{if(x[1]>primaA[j][1]){i=j;segnala(CHIAVI_A[j])}});suono(659,784,988,1319);if(i>=0)messaggio(`Nouvelle étoile : ${v[i][0]} ! Touche ici : il y a un diamant.`,CHIAVI_A[i]);salva(true)}
 S.stelle=n;primaA=v;primaDi=a}
const stelline=(n,m=3)=>{const e=el('span','stelle');for(let i=0;i<m;i++)e.append(el('i',i<n?'':'no'));e.setAttribute('role','img');e.ariaLabel=`${n} étoiles sur ${m}`;return e};
// in cima a ogni scheda: quanto hai, a cosa serve e quanto manca
function totale(x,t,px,f,max,cosa){const r=el('div','rtotale'),d=el('div'),b=el('b'),bs=el('div','barra'),i=el('i'),s=el('small');bs.append(i);d.append(b,bs,s);r.append(icona(px),d);x.append(r);righeF.push(()=>{testo(b,`${f()} / ${max}`);testo(s,cosa());i.style.width=f()/max*100+'%'});
 const K=()=>S.alb.nu.filter(v=>schedaN(v)==t),k=bot(r,'',()=>{const n=leggi(...K());voloD(r,n)},'vistek'),w=el('span'),q=el('b');w.append(icona(GEMMA),q);const e=el('small');k.append(e,w);
 righeF.push(()=>{const L=K(),n=L.reduce((a,v)=>a+dovuti(S,v),0);k.hidden=!L.length;w.hidden=!n;testo(q,n+'');testo(e,n?"Prendre":"Tout vu");classe(k,(n?'compra':'neutro')+' vistek');const a=n?`Tout prendre, diamants : ${n}`:"Tout marquer comme vu";if(k.ariaLabel!=a)k.ariaLabel=a})}
// segnalibri dentro ad album e rarità: una pagina per zona. Si apre su quella con la novità più recente
const paginaDi=k=>k[0]=='r'&&ZONA_M[k[1]]||k[1];
function segnalibri(x,t,conta){const nav=el('div','segnalibri'),corpi=[],bott=[],id='pag'+t,ult=S.alb.nu.filter(k=>schedaN(k)==t).at(-1);nav.setAttribute('role','tablist');x.append(nav);if(ult)scelta[id]=PAGINE.findIndex(p=>p[0]==paginaDi(ult));
 const mostra=i=>{scelta[id]=i;corpi.forEach((c,j)=>c.hidden=j!=i);bott.forEach((b,j)=>b.setAttribute('aria-selected',j==i))};
 PAGINE.forEach(([z,n],i)=>{const b=el('button'),q=el('small'),c=el('div','foglioa');b.id=`p${t}-${z}`;c.id=`c${t}-${z}`;b.setAttribute('role','tab');b.setAttribute('aria-controls',c.id);c.setAttribute('role','tabpanel');c.setAttribute('aria-labelledby',b.id);b.append(icona(z=='o'?crop(1,2):z=='s'?pesce(1):z=='f'?frutta(4):UOVO(0)),el('span','',n),q);b.onclick=()=>{suono(440);mostra(i)};nav.append(b);x.append(c);corpi.push(c);bott.push(b);
  righeF.push(()=>{testo(q,conta(z));b.toggleAttribute('data-n',S.alb.nu.some(k=>schedaN(k)==t&&paginaDi(k)==z))})});mostra(scelta[id]||0);return corpi}
const bonusS=()=>`Objectifs ${totO(S)}/${OBIETTIVI.length*3}, album ${totA(S)}/${LETTERE.length*(18+STELLE_PAGINA)}. Ventes +${stelleT(S)}%`;
// barra con i numeri scritti dentro, come il tempo delle piante
function barraN(){const e=el('div','barran'),i=el('i'),s=el('span');e.append(i,s);return[e,(v,q)=>{i.style.width=Math.min(1,v/q)*100+'%';testo(s,`${num(Math.min(v,q))} / ${num(q)}`)},t=>{i.style.width='100%';testo(s,t);e.classList.add('fatta')}]}
// ogni voce si ridisegna solo quando guadagna una stella
function voceA(box,fai,n){let e=fai(n()),u=n();box.append(e);righeF.push(()=>{if(n()!=u){u=n();const f=fai(u);e.replaceWith(f);e=f}})}
function obiettivi(x){totale(x,1,STELLA,()=>stelleT(S),STELLE_MAX,bonusS);
 // prima le novità, poi quelli più vicini al traguardo, in fondo i completati
 const vicino=(o,i)=>{const n=stelleO(S,i);return S.alb.nu.includes('o'+i)?9+S.alb.nu.indexOf('o'+i)/99:n>2?-1:Math.min(1,o.v(S)/o.q[n])},L=OBIETTIVI.map((o,i)=>({o,i,k:vicino(o,i)})).sort((a,b)=>b.k-a.k);let gruppo='',box=x;
 for(const {o,i,k} of L){const t=k>2?"Tout juste atteints":k<0?"Terminés":"En cours";if(t!=gruppo){gruppo=t;const h=el('h3','pagina',t);h.append(el('small','',L.filter(q=>(q.k>2?2:q.k<0?0:1)==(k>2?2:k<0?0:1)).length+''));x.append(h);box=x;if(k<0){box=el('div','medaglie');x.append(box)}}
  if(k<0){const e=el('div','obiettivo medaglia'),q=el('small');e.append(icona(ICONE_OB[i]()),el('b','',o.n),stelline(3),q);righeF.push(()=>testo(q,num(o.v(S))));e.title=o.d;box.append(puntino(e,'o'+i));continue}
  voceA(x,n=>{const r=el('div','riga obiettivo'+(n>2?' piena':'')),d=el('div'),fo=el('div','foto'),[b,va,fine]=barraN();fo.append(icona(ICONE_OB[i]()));const lato=el('div','lato'),pr=el('span','premiod'),pn=el('b');pr.append(icona(GEMMA),pn,el('small','',"Prendre"));lato.append(stelline(n),pr);righeF.push(()=>testo(pn,dovuti(S,'o'+i)+''));d.append(el('b','',o.n),el('small','',o.d),b);r.append(fo,d,lato);
   righeF.push(()=>n>2?fine(`${num(o.v(S))}, terminé !`):va(o.v(S),o.q[n]));return puntino(r,'o'+i)},()=>stelleO(S,i))}}
function album(x){totale(x,2,ALBUM,()=>stelleT(S),STELLE_MAX,bonusS);segnalibri(x,2,z=>`${paginaS(S,z)}/${18+STELLE_PAGINA}`).forEach((box0,i)=>{const z=PAGINE[i][0],L=ZONE[z].lista,te=el('div','testap'),pr=el('div'),t=el('b'),pu=el('span','punti'),pm=el('span','premiop'),box=el('div','figurine z'+z);
  for(let j=0;j<6;j++)pu.append(el('i'));pr.append(t,pu);const ps=el('span');pm.append(ps,icona(GEMMA),el('b','dia1','+1'));te.append(pr,pm);box0.append(puntino(te,'g'+z),box);
  righeF.push(()=>{const p=paginaPiena(S,z);testo(t,p?"Page complète !":"Une étoile sur chaque vignette");if(ps.dataset.p!=p){ps.dataset.p=p;ps.replaceChildren(stelline(p?STELLE_PAGINA:0,STELLE_PAGINA))}[...pu.children].forEach((e,j)=>classe(e,stelleA(S,z,j)?'si':''));te.classList.toggle('piena',p)});
  L.forEach((p,c)=>voceA(box,k=>{const n=k-1,e=el('div','figurina'+(n<0?' ignota':n>2?' piena':'')),[b,va,fine]=barraN(),f=el('div','ffoto');f.append(icona(z=='p'?gallina(c):figuraP(z,c)));e.append(f,el('b','',n<0?'???':z=='p'?GALLINE[c].uovo:nomeP(z,c)),stelline(Math.max(0,n)),n<0?el('small','',"À découvrir"):b);
   if(n>=0)righeF.push(()=>n>2?fine(num(S.alb[z][c])):va(S.alb[z][c],sogliaA(z,c,n)));return puntino(e,'a'+z+c)},()=>S.alb[z][c]?stelleA(S,z,c)+1:0));if(z=='s'&&(haColossi(S)||S.col.n.some(q=>q)))scaffaleC(box0);if(haIncroci(S))scaffaleM(box0,z)});
 x.append(el('p','nota',"Récolte des produits pour améliorer les vignettes. Chaque étoile donne +1% sur les ventes et 1 diamant."))}

// collezione delle rarità: una riga per prodotto, una colonna per rarità
function collezione(x){totale(x,3,figuraP('o',0,4),()=>trovatiR(S),TOT_R(S),()=>"Le premier de chaque sorte donne des pièces et 1 diamant");
 const conI=TOT_R(S)>96;segnalibri(x,3,z=>conI?`${trovatiR(S,z)+trovatiR(S,LETTERA_M[z])}/${24+4*quanteZ(S)}`:`${trovatiR(S,z)}/24`).forEach((box,i)=>{const z=PAGINE[i][0],L=el('div','legenda');RARI.forEach((q,i)=>{const e=el('div','r'+i);e.append(el('b','',q.n),el('span','','x'+q.m),el('small','',i?"1 sur "+Math.round(1/q.p/(1+PERM.fortuna.passo*(S.perm.fortuna||0))):'toujours'));L.append(e)});box.append(L);
  const file=(z,L,quanti)=>L.forEach((q,c)=>voceA(box,()=>{const noto=quanti(c)>0,n=S.alb.r[z][c],m=n.filter(v=>v).length,w=el('div','filaR'+(m>3?' piena':'')),k=el('div'),h=el('b','',noto?nomeP(z,c):'???');h.append(el('small','',m+'/4'));w.append(h,k);
   for(let r=0;r<5;r++){const ok=r?n[r-1]>0:noto,e=el('div','r'+r+(ok?'':' ignota')),s=el('small');e.append(icona(figuraP(z,c,ok?r:0)),s);righeF.push(()=>testo(s,!ok?'?':r?num(S.alb.r[z][c][r-1]):num(quanti(c))));k.append(ok&&r?puntino(e,'r'+z+c+r):e)}return w},()=>(quanti(c)>0)+'|'+S.alb.r[z][c].map(v=>+(v>0))));
  file(z,ZONE[z].lista,c=>S.alb[z][c]);if(conI){const m=LETTERA_M[z],M=datiM(S,z);box.append(pagina2("Mutations",`${trovatiR(S,m)} sur ${4*quanteZ(S)}`));file(m,MUT[z].slice(0,quanteZ(S)),c=>M.ok[c]?M.n[c]:0)}});
 x.append(el('p','nota',"Ces chances valent pour les produits rapides : les lents ont jusqu'à deux fois plus de chance. La collection reste aussi après un prestige."))}

// ========== PRODOTTO DEL MOMENTO ==========
for(const [k,px] of [['--stella',segno('stella')],['--stellona',STELLA.img()],['--gemma',GEMMA.img()],['--moneta',COIN.img()]]){const c=el('canvas');c.width=px.width;c.height=px.height;c.getContext('2d').drawImage(px,0,0);document.documentElement.style.setProperty(k,`url(${c.toDataURL()})`)}
const barre={o:bs,s:bp,p:bg,f:bfr},DOVE={o:'',s:" (étang)",p:" (poulailler)",f:" (verger)"};
for(const z in barre)barre[z].forEach(([b],c)=>{b.append(el('span','momento'));b.addEventListener('click',()=>{if(S.mom&&S.mom.z==z&&S.mom.c==c)messaggio(`${nomeP(z,c)} : produit du moment, vaut x${num(moltM(S,z,c))} encore ${dur(S.mom.f-S.gioco)}.`)})});
function passoM(){if(S.mom&&S.gioco>=S.mom.f&&S.mom.z=='o'){const c=S.mom.c;S.st.cesto+=Math.round(S.bag[c]*prezzo(S,c)*(moltM(S,'o',c)-1)*valeP(S,'o',c))} // quello raccolto in tempo conserva il premio
 if(S.mom&&(S.gioco>=S.mom.f||S.mom.c>=ZONE[S.mom.z].unl(S))||!S.mom&&haMomento(S)&&Date.now()>msgT){const n=haMomento(S)?scegliMomento(S):null;S.mom=n;if(n&&S.spi.o)messaggio(`Produit du moment : ${nomeP(n.z,n.c)}${DOVE[n.z]} ! Vaut x${num(n.m)} pendant 10 minutes.`)}}

// ========== MUTAZIONI ==========
// nelle zolle un incrocio ha il numero 6 + il suo posto in INCROCI. semeO: cosa si pianta adesso
const nomeO=c=>c>5?INCROCI[c-6].n:COLTURE[c].n,semeO=()=>{const k=sceltoI(S);return k==null?S.sel:6+k},basta=()=>{S.inc.sel=null};
function raccogliI(i,mano){const k=S.plots[i].c-6,r=S.plots[i].r||0,x5=Math.random()<PERM.cinque.passo*(S.perm.cinque||0),n=(Math.random()<doppioO(S)?2:1)*gemelloM(S,6+k)*(x5?5:1),m=maestriaI(S,k),u=Math.round(valoreI(S,k)*bonusM(S,'o',6+k,mano)),v=u*n*RARI[r].m;S.plots[i]=null;extraO(i,u,n,mano);ricresce(i,6+k,mano);if(r)trovaR('i',k,r,v,mano);S.st.cesto+=v;S.inc.n[k]+=n;S.inc.cnt[k]+=n;puntiF('o',6+k,n,mano);if(maestriaI(S,k)>m){suono(523,659,784,1047);messaggio(`${INCROCI[k].n} : objectif atteint, ça vaut maintenant plus !`)}suR(i,n,r,v,x5);
 if(zona=='orto'){const [x,y]=centro(i);if(r)scintille(x,y-4,r);schizzo(x,y,['#74c04a','#3f8f3a','#8a5630'],9);for(const v of x5?[-16,-8,0,8,16]:[-7,7])lancia1({x:x+v,y:y-5,vx:v*2,vy:-62,g:120,d:.9,o:figR('o',6+k,r),giro:v/3})}return n}
// le carte delle mutazioni sbloccate, in fila dopo gli altri prodotti: la barra allora si scorre con il dito
const SEMI_M={o:'semi',s:'pesci',p:'galline',f:'frutti'},VERBO_M={o:["Planter",'pousse'],s:['Pêcher','mord'],p:['Élever','pond'],f:['Cultiver','mûrit']},figMu=(z,k)=>z=='p'?gallina(6+k):figuraP(z,6+k),fasciaM=(z,k)=>({o:fasciaI,s:k=>fasciaP(6+k),p:k=>fasciaU(6+k),f:k=>fasciaFr(6+k)})[z](k);
const totM=()=>quanteZ(S)*LETTERE.length,quanteM=()=>LETTERE.reduce((t,z)=>t+datiM(S,z).ok.filter(q=>q).length,0);
const DOPO_M={p:k=>`${MUT.p[k].n} : ira au nid dès que tu auras pris les œufs.`,f:k=>`${MUT.f[k].tante} : ils pousseront sur chaque arbre après la prochaine récolte.`};
const metteM=(z,k)=>{if(z=='o')S.inc.sel=k;else S[PARTE_M[z]].sel=6+k;if(DOPO_M[z])messaggio(DOPO_M[z](k))};
const bi={};for(const z of LETTERE)bi[z]=MUT[z].map((K,k)=>{const b=el('button','ibr'),t=el('span');b.id=(z=='o'?'i':'m'+z)+k;b.hidden=true;b.append(icona(figMu(z,k)),t);vesti(b,t);b.onclick=()=>{metteM(z,k);suono(440,554);aggiorna()};$(SEMI_M[z]).append(b);return[b,t]});
function carteM(z){let si=false;bi[z].forEach(([b,t],k)=>{const ok=prontaM(S,z,k);b.hidden=!ok;if(!ok)return;si=true;const v=num(tondoC(valoreM(S,z,k))),f=fasciaM(z,k);testo(b.children[1].lastChild,v);testo(t,f);b.setAttribute('aria-pressed',sceltaM(S,z)==k);const a=`${MUT[z][k].n}, ${VERBO_M[z][1]} en ${f}, vaut ${v} pièces`;if(b.ariaLabel!=a)b.ariaLabel=a});classe($(SEMI_M[z]),si?'scorre':'');if(zona!=ZONA_DI[z]||barraM==z||$(SEMI_M[z]).hidden)return;barraM=z;if(sceltaM(S,z)!=null)mostraM(z,sceltaM(S,z))}
let barraM=''; // entrando in una zona la barra va da sola alla mutazione in uso
// ---------- tendina in alto a sinistra: chiusa mostra solo la bacheca, aperta tutte le icone. Con una sola icona non serve
let tenda=false;const ICONE=['brich','btrag','balb','bdono','bdeco','bfiera','bincr','bosse'];
function passoTenda(){passoOs();$('btrag').hidden=!haTrag();const V=ICONE.map($).filter(b=>!b.hidden),n=V.length,su=tenda&&n>1||n==1,m=$('menu'),a=$('bapri');m.hidden=!n;if(!n)return;
 $('tenda').hidden=!su;a.hidden=su;$('bchiudi').hidden=n<2;classe(m,su&&n>1?'aperta':'');$('tenda').style.setProperty('--c',n<4?n:n==4?2:3);if(su)return;
 const k=V[0].id;if(a.dataset.k!=k){a.dataset.k=k;const v=V[0].querySelector('canvas'),o=el('canvas');o.width=v.width;o.height=v.height;o.getContext('2d').drawImage(v,0,0);o.setAttribute('aria-hidden','true');a.querySelector('canvas')?.remove();a.prepend(o)}
 const pr=V.some(b=>b.className=='pronta'),t=pr?'!':$('brich').lastElementChild.textContent;testo(a.querySelector('span'),t);classe(a,pr?'pronta':!t&&V.some(b=>b.classList.contains('nuovo'))?'nuovo':'');a.toggleAttribute('data-stella',$('balb').hasAttribute('data-stella')&&!$('balb').hidden);
 const l="Ouvrir le tiroir des icônes"+(pr?" : quelque chose t'attend":'');if(a.ariaLabel!=l)a.ariaLabel=l}
const apriTenda=v=>{tenda=v;suono(v?440:392,v?554:330);passoTenda();if(v&&!calmo){const t=$('tenda');t.classList.remove('cala');void t.offsetWidth;t.classList.add('cala')}if(document.activeElement?.matches(':focus-visible'))$(v?'bchiudi':'bapri').focus({preventScroll:true})};
$('bapri').onclick=()=>apriTenda(true);$('bchiudi').onclick=()=>{fissa=false;apriTenda(false)};
const mostraM=(z,k)=>{const s=$(SEMI_M[z]),b=bi[z][k][0];s.scrollLeft=b.offsetLeft-(s.clientWidth-b.offsetWidth)/2};
function passoI(){const b=$('bincr');b.hidden=!haIncroci(S)||S.guida;classe(b,!b.hidden&&(LETTERE.some(z=>premioM(S,z))||!S.mut.v&&haStagno(S)&&quanteM()>0)?'nuovo':'')}
function usaM(z,k){$('foglio').close();if(zona!=ZONA_DI[z])cambia(ZONA_DI[z]);metteM(z,k);salva();aggiorna();mostraM(z,k)}
function sbloccaM(z,k){const K=MUT[z][k],D=datiM(S,z),L=LISTE_M[z];if(D.ok[k]||!apertaM(S,z,k)||S.gemme<costoM(z,k))return;S.gemme-=costoM(z,k);D.ok[k]=1;usaM(z,k);salva(true);suono(523,659,784,1047,1319);
 const base=c=>z=='p'?gallina(c):figuraP(z,c),v=z=='s'||z=='p'?4:6;
 novita({titolo:"Nouvelle mutation !",acqua:z=='s',foto:[[base(K.a),z=='s'||z=='p'?2:3],[figMu(z,k),v],[base(K.b),z=='s'||z=='p'?2:3]],cosa:K.n+'!',info:`${{o:"À planter :",s:"À pêcher :",p:"À élever :",f:"À cultiver :"}[z]} ${K.art}, quand tu veux. C'est en bas, après les autres produits. Temps : ${esteso(fasciaM(z,k))}. Valeur : ${monT(valoreM(S,z,k))}. ${diceM(z,k)}.${premioM(S,z)?` Zone complète : prends ${PREMIO_Z} diamants dans Mutations !`:''}`})}
for(const [k,px] of [['--cel0',cellula('#5b7a83','#48646d','#6b8b94')],['--cel1',cellula('#c8f2e4','#4fc4a8','#a3e2cf')],['--cel2',cellula('#fff0b0','#f0b429','#ffdf7a')],['--cel3',cellula('#a9c7c9','#ff9c4a','#94b5b8')]]){const c=px.img();document.documentElement.style.setProperty(k,`url(${c.toDataURL()})`)}
// le due famiglie: la mano per le frenetiche, la luna per le tranquille
const LUNA_M=()=>img('lunam',()=>new Px(12,12).map(['...yyyy...','.yyYY.....','.yYY......','yyYY......','yyYY......','yyYYY....y','.yYYYYYYyy','.yyYYYYyy.','...yyyyy..'],{y:'#ffd23f',Y:'#fff3b8'},1,1).outline()),comePx=c=>({img:()=>c}),MANO_F=()=>iconaNu('mano'),frenetica=k=>k<3;
const diceM=(z,k)=>k>5?`Au doigt x${num(bonusM(S,z,6+k,1))}, avec les aides +${Math.round((bonusM(S,z,6+k)-1)*100)}%`:frenetica(k)?`Au doigt, vaut x${num(bonusM(S,z,6+k,1))}`:`Avec les aides, vaut +${Math.round((bonusM(S,z,6+k)-1)*100)}%`;
document.documentElement.style.setProperty('--lunam',`url(${LUNA_M().toDataURL()})`);
const provaM={o:0,s:0,p:0,f:0}; // la mutazione nella macchina, zona per zona
const DATE_M={o:["Potager",()=>crop(0,2),'du potager'],s:["Étang",()=>pesce(1),"de l'étang"],p:["Poulailler",()=>gallina(0),'du poulailler'],f:["Verger",()=>frutta(4),'du verger']},APRE_M={s:()=>`L'étang revient à la réparation ${CASA_STAGNO} de la maison.`,p:()=>S.runs<PODERI_POLLAIO?`Le poulailler arrive après ${PODERI_POLLAIO} prestiges.`:`Le poulailler revient à la réparation ${CASA_POLLAIO} de la maison.`,f:()=>S.runs<PODERI_FRUTTETO?`Le verger arrive après ${PODERI_FRUTTETO} prestiges.`:`Le verger revient à la réparation ${CASA_FRUTTETO} de la maison.`};
const zonaAperta=z=>ZONE[z].unl(S)>0,puoiM=(z,k)=>!datiM(S,z).ok[k]&&apertaM(S,z,k)&&S.gemme>=costoM(z,k),nuoveIn=z=>MUT[z].filter((K,k)=>puoiM(z,k)).length+(premioM(S,z)?1:0);
let giraM=0;
function mutazioni(z0){const Z=LETTERE;if(!quanteM()&&!Z.some(z=>MUT[z].some((K,k)=>puoiM(z,k))))S.inc.v=1;S.mut.v=1;scelta.mut=Math.max(0,Z.indexOf(z0||Z.find(z=>ZONA_DI[z]==zona)));
 for(const z of Z){const T=MUT[z].map((K,k)=>k).slice(0,quanteZ(S));provaM[z]=T.find(k=>puoiM(z,k))??sceltaM(S,z)??T.find(k=>!datiM(S,z).ok[k])??0}
 apri("Mutations",X=>{const corpi=schede(X,'mut',Z.map(z=>['mu-'+z,DATE_M[z][0],DATE_M[z][1](),()=>nuoveIn(z)]));$('foglio').classList.add('mut');const dis=Z.map((z,i)=>macchinaM(corpi[i],z));Z.forEach(z=>$('l-mu-'+z).classList.toggle('spenta',!zonaAperta(z)));
  clearInterval(giraM);if(!calmo)giraM=setInterval(()=>{if(!$('foglio').open||!$('foglio').classList.contains('mut')){clearInterval(giraM);return}if(!document.hidden)corpi.forEach((c,i)=>{if(!c.hidden)dis[i](Date.now()%1e7)})},110)})}
// una zona: in alto la macchina e la scheda della mutazione scelta, sotto l'elica dei progressi e le sei cellule
function macchinaM(x,z){const D=datiM(S,z),L=MUT[z],LB=LISTE_M[z],nb=c=>LB[c].n.replace("Poule ",'').replace(/^./,a=>a.toUpperCase()),su=el('div','mumtesta'),q=el('div','mumscena'),t=el('canvas'),c=el('div','mumcarta'),h=el('div','mumnome'),no=el('b'),ge=el('span','geni'),d=el('p'),v=el('strong','ora'),ri=el('small'),fa=el('p','mumfam'),[ba,vaB,fine]=barraN(),bv=el('button','compra mumvia'),bvt=el('span'),ta=el('div','mumtasti'),b=el('button','compra'),b2=el('button','compra vaii mumsu'),W=el('div','mumgiu'),G=el('div','ltess'),B=[];
 t.width=192;t.height=72;t.setAttribute('role','img');q.append(t);for(let i=0;i<MAX_I;i++)ge.append(el('i'));const gl=el('em');ge.append(gl);h.append(no,ge);d.append(v,ri);
 const bs=el('small'),bp=el('span','prezzo'),b2s=el('small','',`Valeur +${PIU_I*100}%`),b2p=el('span','prezzo dcosto');b.append(bs,bp);b2.append(b2s,b2p);{const q=el('span','prezzo');q.append(icona(comePx(LUNA_M())),bvt);bv.append(el('small','',"En partant"),q)}ta.append(b,b2,bv);c.append(h,d,fa,ba,ta);su.append(q,c);x.append(su,W);
 const fig=c=>z=='p'?gallina(c):figuraP(z,c);let F=[];const disegna=(T=0)=>{const k=provaM[z],U=ZONE[z].unl(S),g=t.getContext('2d');g.clearRect(0,0,192,72);const o=scenaM(z,F,[L[k].a<U,L[k].b<U],!!D.ok[k],T);g.drawImage(o.img(),0,0)};
 const mostra=()=>{const K=L[provaM[z]];F=[fig(K.a),fig(K.b),figMu(z,provaM[z])];disegna(calmo?0:Date.now()%1e7);t.setAttribute('aria-label',`${LB[K.a].n} plus ${LB[K.b].n} : ${K.n}`);testo(no,K.n);testo(ri,`${nb(K.a)} + ${nb(K.b)}`);{const k=provaM[z],t=el('span'),m=el('b','',diceM(z,k));t.append(m,el('small','',k>5?"Rapporte des deux façons":frenetica(k)?"Glisse : plus tu vas vite, plus ça rapporte":"Rapporte aussi quand le jeu est fermé"));fa.replaceChildren(icona(k>5?STELLA:frenetica(k)?MANO_F():comePx(LUNA_M())),t);fa.className='mumfam'+(k<3||k>5?'':' calma')}};
 const scegli=k=>{provaM[z]=k;mostra();rinfresca();if(!calmo){q.classList.remove('lampo');void q.offsetWidth;q.classList.add('lampo')}};
 const fi=el('div','mumfilo'),fc=el('canvas'),ft=el('div'),fb=el('b'),fs=el('small'),fr=el('button','compra vaii mumpr'),fq=el('span','mumdia');fc.width=110;fc.height=15;ft.append(fb,fc,fs);fr.append(el('small','',"Prendre"),el('span','prezzo dcosto','+'+PREMIO_Z));fq.append(icona(GEMMA),el('b','','+'+PREMIO_Z));fi.append(ft,fr,fq);W.append(fi,G);
 fr.onclick=()=>{if(!premioM(S,z))return;S.mut.pr[z]=1;guadagnaGemme(PREMIO_Z);voloD(fi,PREMIO_Z);salva(true);rinfresca()};
 L.slice(0,quanteZ(S)).forEach((K,k)=>{if(k%3==0){const t=el('div','lfam'+(k==3?' calma':''));t.append(icona(k>5?STELLA:k?comePx(LUNA_M()):MANO_F()),el('b','',k>5?"Complète":k?"Calmes":"Frénétiques"),el('small','',k>5?"au doigt et avec les aides":k?"pour les aides":"pour glisser le doigt"));G.append(t)}const e=el('button'),f=el('span','cella'),s=el('span','lstato');f.append(icona(figMu(z,k)));e.append(f,el('b','',K.n.replace("Poule ",'').replace(/^./,a=>a.toUpperCase())),s);e.onclick=()=>{suono(440);scegli(k)};e.dataset.k='l'+k;G.append(e);B.push([e,s])});
 let visto='';righeF.push(()=>{const n=D.ok.filter(q=>q).length,ap0=zonaAperta(z);B.forEach(([e,s],k)=>{const ok=D.ok[k],ap=apertaM(S,z,k),on=sceltaM(S,z)==k,st=on?'uso':ok?ap?'mio':'attesa':puoiM(z,k)?'pronto':'chiuso';classe(e,'lt '+st+(k==provaM[z]?' scelto':'')+(S.via[z]==k&&ok?' via':''));classe(s,'lstato'+(ok?'':' dcosto'));testo(s,on?"Utilisée":ok?ap?"Niv "+D.lv[k]:"En attente":num(costoM(z,k)));e.setAttribute('aria-pressed',k==provaM[z])});
  const j=D.ok.join('');if(j!=visto){visto=j;const g=fc.getContext('2d');g.clearRect(0,0,110,15);g.drawImage(filoM(D.ok.slice(0,quanteZ(S))).img(),0,0)}testo(fb,`${n} sur ${quanteZ(S)}`);testo(fs,premioM(S,z)?"Zone complète : prends la récompense !":n>=quanteZ(S)?"Zone complète !":`Termine les mutations ${DATE_M[z][2]}`);fr.hidden=!premioM(S,z);fq.hidden=!fr.hidden||!!S.mut.pr[z];
  const k=provaM[z],K=L[k],ap=apertaM(S,z,k),ok=!!D.ok[k],on=sceltaM(S,z)==k,co=costoM(z,k),li=D.lv[k],m=maeM(S,z,k);
  testo(v,ap?`Vaut ${num(valoreM(S,z,k))} en ${fasciaM(z,k)}`:!ap0?regola(S)=='una'?"Fermé dans cette ferme : c'est la règle du défi.":APRE_M[z]():ZONE[z].unl(S)<=K.a?`Débloque d'abord : ${nb(K.a)} et ${nb(K.b)}`:`Débloque d'abord : ${nb(K.b)}`);ri.hidden=!ap0;classe(v,'ora'+(ap?'':' ferma'));
  ge.hidden=!ok;[...ge.children].forEach((e,i)=>{if(i<MAX_I)classe(e,i<li?'si':'')});testo(gl,`Niv ${li}`);ba.hidden=!ok||!ap;if(!ba.hidden){ba.classList.remove('fatta');const cn=cntM(S,z,k);m<TRAGUARDI.length?(vaB(cn,sogM(z,k,m)),testo(ba.lastChild,`${num(cn)} / ${num(sogM(z,k,m))} récoltes : valeur +${Math.round((PREMIO_I-1)*100)}%`)):fine("Plus de récompenses de récolte")}
  testo(bs,ok?'':"Débloquer");bs.hidden=ok;testo(bp,ok?on?"Utilisée":ap?VERBO_M[z][0]:"En attente":num(co));classe(bp,'prezzo'+(ok?'':' dcosto'));b.disabled=!ap||on||!ok&&S.gemme<co;classe(b,'compra'+(ok?on?' inuso':'':' vaii'));b.setAttribute('aria-label',ok?`${K.n}: ${bp.textContent}`:`Débloquer ${K.n} : ${co} diamants`);
  bv.hidden=!ok||!ap;if(!bv.hidden){const q=S.via[z]==k;testo(bvt,q?"Active":"Utiliser");classe(bv,'compra mumvia'+(q?' si':''));bv.setAttribute('aria-pressed',q);bv.setAttribute('aria-label',`${K.n} en partant : ${q?'active':'inactive'}`)}
  b2.hidden=!ok||!ap;if(!b2.hidden){const mx=li>=MAX_I,cl=mx?0:costoLivM(S,z,k);testo(b2p,mx?"Au maximum":num(cl));classe(b2p,'prezzo'+(mx?'':' dcosto'));b2s.hidden=mx;b2.disabled=mx||S.gemme<cl;b2.setAttribute('aria-label',mx?"Niveau maximum":`Améliorer ${K.n}, valeur +5% : ${cl} diamants`)}});
 bv.onclick=()=>{const k=provaM[z];if(!D.ok[k])return;S.via[z]=S.via[z]==k?null:k;suono(...(S.via[z]==k?[392,523]:[392]));salva(true);aggiorna();rinfresca()};
 b.onclick=()=>{const k=provaM[z];if(D.ok[k]){suono(440,554,659);usaM(z,k)}else sbloccaM(z,k)};
 b2.onclick=()=>{const k=provaM[z],cl=costoLivM(S,z,k);if(D.lv[k]>=MAX_I||S.gemme<cl||!prontaM(S,z,k))return;S.gemme-=cl;D.lv[k]++;suono(523,659,784);salva(true);aggiorna();rinfresca();if(!calmo){c.classList.remove('salita');void c.offsetWidth;c.classList.add('salita')}};
 altriD(W);W.append(el('p','sugg',"Les mutations et leurs niveaux durent pour toujours. Dans chaque nouvelle ferme, il faut les deux produits d'origine pour les utiliser. Avec la lune, tu choisis ce que les aides cultivent quand le jeu est fermé."));mostra();return disegna}
$('bincr').append(icona(figI()));$('bincr').onclick=()=>{suono(440,554);mutazioni()};
// nell'album, sotto i prodotti di ogni zona
function scaffaleM(x,z){const t=el('div','testap'),d=el('div'),L=el('div','figurine'),D=datiM(S,z);d.append(el('b','',"Les mutations"));t.append(d);x.append(t,L);
 MUT[z].slice(0,quanteZ(S)).forEach((K,k)=>voceA(L,q=>{const e=el('div','figurina'+(q?'':' ignota')),f=el('div','ffoto');f.append(icona(figMu(z,k)));e.append(f,el('b','',q?K.n:'???'),el('small','',!q?"À débloquer":D.n[k]==1?"Récolté 1 fois":`Récolté ${num(D.n[k])} fois`));return e},()=>D.ok[k]?D.n[k]+1:0))}
const altriD=x=>bot(x,"Obtenir des diamants",()=>{suono(440);diamanti();$('l-ottieni')?.click()},'altrid');

// ========== COLOSSI DELLO STAGNO ==========
// col: l'ombra che passa. lot: la lotta in corso (regole in passoLotta)
let col=null,lot=null,colT='';const posC=T=>{const s=calmo?.6:(T-col.nato)/(S.col.sp<2?4200:3000);return{x:S.st.canne.length>2?72+Math.sin(s)*28:64+Math.sin(s)*18,y:147+Math.sin(s*2)*3,v:Math.cos(s)}};
function viaC(fra){col=null;$('bcolosso').hidden=true;S.col.t=fra??caso(...ATTESA_COL);aggiorna()}
function passoC(d){if(!haColossi(S)||S.guida||lot)return;if(!libero())return;
 if(col){col.eta+=S.col.sp<2?d*.25:d;$('bcolosso').hidden=zona!='stagno';if(col.eta>DURATA_COL){if(zona=='stagno')messaggio("L'ombre est repartie au fond. Elle reviendra !");viaC()}return}
 if(ev||ban)return;S.col.t-=d;if(S.col.t<=0&&Date.now()>msgT)ombra()}
function ombra(i=scegliColosso()){col={i,eta:0,nato:Date.now()};suono(131,110,98);$('bcolosso').hidden=zona!='stagno';aggiorna();
 if(!S.col.sp){S.col.sp=1;salva(true);novita({titolo:"Une ombre dans l'eau !",acqua:true,foto:[[ombraS(i,2),3]],cosa:"Il y a un poisson géant dans l'étang !",info:"De temps en temps, un titan traverse l'étang puis repart. Touche son ombre et essaie de le pêcher : il vaut beaucoup de pièces et, la première fois pour chacun, un diamant aussi.",tasto:zona=='stagno'?"Va le pêcher !":"À l'étang !"});return}
 if(zona=='stagno')messaggio("Une ombre énorme dans l'eau ! Touche-la.");else messaggio("Une ombre énorme dans l'étang ! Touche ici.",()=>cambia('stagno'))}
// la prima volta le frecce portano allo stagno e poi sull'ombra
function guidaC(){const A=$('aiuto');if(!col||S.col.sp!=1||lot){if(colT){colT='';delete A.dataset.g;punta(null)}return false}
 if(!libero()){punta(null);return true}
 colT=zona=='stagno'?"Touche l'ombre du poisson géant !":"Touche l'étang : le poisson géant est là !";msgT=0;if(A.dataset.g!="Poisson géant")A.dataset.g="Poisson géant";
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
 testo($('ltit'),"Ça mord !");testo($('lnome'),S.col.n[i]?COLOSSI[i].n:"Qu'est-ce que c'est ?");$('lpremi').textContent='';$('lotta').className='pop';$('lok').hidden=false;$('lx').hidden=true;statoL();$('lotta').showModal();requestAnimationFrame(giroL)};
// tenere premuto in qualunque punto della finestra tira la lenza, alzare il dito la allenta
const ditaL=new Set();
function tira1(){const l=lot;if(!l||l.fase!='attesa'&&l.fase!='lotta')return;const giu=ditaL.size>0;if(giu&&l.fase=='attesa')l.fase='lotta';l.giu=giu;statoL()}
$('lotta').addEventListener('pointerdown',e=>{if(e.button||!lot)return;lot.ul=performance.now();ditaL.add(e.pointerId);tira1()});
for(const k of ['pointerup','pointercancel'])suDoc(k,e=>{if(ditaL.delete(e.pointerId))tira1()});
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
 testo($('linfo'),l.fase=='attesa'?"Garde le doigt appuyé pour le tirer vers la rive.":cattivo?l.giu?"Il se débat ! Lève le doigt ou la ligne casse !":"Bien ! Attends qu'il se calme...":l.giu?"C'est ça ! Quand il se débat, lève tout de suite le doigt.":"Il s'est calmé : maintiens !");
 testo(b,cattivo?l.giu?"Lève le doigt !":"Attends...":"Maintiens !");classe(b,'compra largo '+(cattivo?l.giu?'molla':'pausa':l.giu?'giu':'tieni'));classe($('linfo'),l.scuola?'scuola':'');
 $('lvic').firstChild.style.width=Math.max(0,l.p)*100+'%';const t=$('lbarra');t.firstChild.style.width=l.te*100+'%';classe(t,l.te>.66?'poco':l.te>.36?'':'quasi')}
function fineL(preso){const l=lot,i=l.i,C=COLOSSI[i],K=S.col;l.fase=preso?'preso':'via';l.fine=performance.now();$('lotta').className='pop '+l.fase;$('lx').hidden=false;$('lx').focus();$('lok').hidden=true;classe($('linfo'),'');
 if(!preso){K.t=caso(240,360);testo($('ltit'),l.te>=1?"Ligne cassée !":"Il s'est échappé !");testo($('lnome'),K.n[i]?C.n:"Qui sait ce que c'était...");testo($('linfo'),(l.te>=1?"La prochaine fois, lève le doigt dès qu'il se débat. ":'')+"Il reviendra dans quelques minutes !");suono(294,220,165);salva();return}
 const kg=Math.round((C.kg[0]+(C.kg[1]-C.kg[0])*Math.random()**1.5)*10)/10,nuovo=!K.n[i],record=!nuovo&&kg>K.kg[i],m=premioColosso(S,i),dia=nuovo||Math.random()<.2?1:0;
 K.n[i]++;K.kg[i]=Math.max(K.kg[i],kg);S.coins+=m;S.life+=m;S.gemme+=dia;salva(true);aggiorna();
 testo($('ltit'),nuovo?"Nouveau titan !":"Attrapé !");testo($('lnome'),C.n);testo($('linfo'),`Il pèse ${pesoC(kg)}${record?" : ton nouveau record !":nuovo?". Il est dans l'album.":`. Ton record est ${pesoC(K.kg[i])}.`}`);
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
function scaffaleC(x){const t=el('div','testap'),d=el('div'),L=el('div','figurine colossi');d.append(el('b','',"Les titans de l'étang"));t.append(d);x.append(t,L);
 COLOSSI.forEach((C,i)=>voceA(L,q=>{const e=el('div','figurina'+(q?'':' ignota')),f=el('div','ffoto');f.append(icona(colosso(i)));e.append(f,el('b','',q?C.n:'???'),el('small','',q?`Record ${pesoC(S.col.kg[i])}`:"À découvrir"));if(q)e.append(el('small','',q==1?"Pêché 1 fois":`Pêché ${q} fois`));return e},()=>S.col.n[i]))}

// ========== MERCANTE DI PASSAGGIO ==========
const inMerc=()=>$('foglio').open&&$('foglio').classList.contains('merc');let viaggioM=0; // quando il carro è arrivato o ripartito, per farlo scorrere
const PRIMO_M=2500;
function passoMerc(d){const c=S.car,n=Date.now(),b=$('bmerc');if(!haMerc(S)||S.guida){b.hidden=true;return}
 if(!S.spi.m&&!prova&&!(c.resta>0)){if(!c.t||c.t>n+PRIMO_M)c.t=n+PRIMO_M; // la prima volta arriva subito, non aspetta il suo turno
  if(n>=c.t&&calmaN()&&libero()&&!ev&&!col&&!strisce.size){arrivaM();if(!S.runs){c.resta=SOSTA_M*2;S.spi.m=1;nuS=0;respiro(30);salva(true)}}} else if(c.resta>0){c.resta-=d; // scorre anche con la finestra aperta
  if(c.resta<=0){c.resta=0;c.off=[];c.t=n+caso(...PAUSA_M)*6e4*(ram(S,'r5')?RAMO.mercante:1);viaggioM=-n;const w=inMerc();if(w)$('foglio').close();if(w||zona=='orto'&&n>msgT)messaggio("Le marchand est reparti, mais il reviendra !")}}
 else{if(!c.t)c.t=n+9e4;c.t=Math.min(c.t,n+PAUSA_M[1]*6e4); // se l'orologio è tornato indietro
  if(n>=c.t&&S.vis.q<0&&libero()&&!col&&!ev&&n>msgT)arrivaM()}
 b.hidden=!(c.resta>0)||zona!='orto';classe(b,c.vi?'':'nuovo')}
function arrivaM(){const c=S.car;c.resta=SOSTA_M;c.off=nuoveOfferte(S);c.vi=0;viaggioM=Date.now();suono(392,523,659);if(S.spi.m)messaggio("Le marchand est là ! Touche ici.",mercante);salva()}
function carroM(g,T){const c=S.car,q=(T-Math.abs(viaggioM))/2200,qui=c.resta>0;if(!qui&&!(viaggioM<0&&q<1))return;const e=calmo?1:Math.min(1,q),x=106+Math.round(qui?(1-e)**2*42:e*e*42),muove=e<1&&!calmo,y=84-TAGLIO+(muove?Math.floor(T/120)%2:0);
 g.drawImage(img('carroM',()=>CARRO_M),x,y);if(qui){const s=scala();Object.assign($('bmerc').style,{left:110*s+'px',top:(84-TAGLIO)*s+'px',width:34*s+'px',height:32*s+'px'})}}
$('bmerc').onclick=()=>{suono(392,523);mercante()};
const TIPI_M={dia:{px:()=>GEMMA,n:"Diamant",d:()=>"Un vrai, et comme il brille"},
 doppio:{px:()=>DOPPIO,n:"Tonique du marchand",d:()=>"Pendant 5 minutes, chaque vente vaut le double"},
 rari:{px:()=>figuraP('o',0,2),n:"Graines chanceuses",d:()=>`Les ${OFFERTE.rari.q} prochains produits seront tous rares, ou mieux encore`},
 voce:{px:()=>figuraP('o',S.sel),n:"Rumeur du marché",d:()=>`${COLTURE[S.sel].n} : produit du moment, vaut x${OFFERTE.voce.m} pendant 10 minutes`},
 baratto:{px:()=>COIN,n:"Sac de pièces",d:o=>`Tu reçois ${monT(o.v)} pour un diamant`}};
function compraM(o){const c=S.car,O=OFFERTE[o.k];if(o.ok||!(c.resta>0)||(O.gem?S.gemme<O.gem:S.coins<o.v))return false;
 if(O.gem){S.gemme-=O.gem;S.coins+=o.v;S.life+=o.v}else S.coins-=o.v;
 if(o.k=='dia')S.gemme++;else if(o.k=='doppio')S.doppio+=O.sec;else if(o.k=='rari')c.sf+=O.q;
 else if(o.k=='voce'){if(S.mom)S.mom.f=S.gioco;passoM();S.mom={z:'o',c:S.sel,f:S.gioco+O.sec,m:O.m};messaggio(`Produit du moment : ${COLTURE[S.sel].n} ! Vaut x${O.m} pendant 10 minutes.`)}
 o.ok=1;c.n++;suono(523,659,784,1047);salva(true);aggiorna();return true}
function mercante(){const c=S.car;if(!(c.resta>0)){messaggio("Le marchand est déjà reparti, mais il reviendra !");return}c.vi=1;apri("Marchand",x=>{$('foglio').className='merc';
 const hero=el('div','fhero'),t=el('canvas'),fas=el('div','ffascia'),ch=el('span','ftempo');t.width=140;t.height=64;t.getContext('2d').drawImage(img('pratoM',pratoM),0,0);t.setAttribute('aria-hidden','true');fas.append(el('b','',"Bonnes affaires de passage !"),el('small','',"Un de chaque, puis je repars"));hero.append(t,ch,fas);x.append(hero);
 righeF.push(()=>testo(ch,c.off.every(o=>o.ok)?"Tout est vendu !":"Repart dans "+dur(Math.max(1,c.resta))));
 for(const o of c.off){const O=OFFERTE[o.k],T=TIPI_M[o.k],r=el('div','moff'),f=el('div','mfoto'),w=el('div'),ds=el('small'),k=el('button','compra'),p=el('b');w.append(el('b','',T.n),ds);k.append(icona(O.gem?GEMMA:COIN),p);r.append(w,k);r.prepend(f);x.append(r);let px='';
  k.onclick=()=>{if(!compraM(o))return;r.classList.add('scatto');rinfresca()};
  righeF.push(()=>{const q=o.k=='voce'?S.sel+'':'x';if(px!=q){px=q;f.replaceChildren(icona(T.px()))}testo(ds,T.d(o));const si=O.gem?S.gemme>=O.gem:S.coins>=o.v;testo(p,o.ok?"Pris":O.gem?O.gem+'':num(o.v));k.disabled=!!o.ok||!si;k.setAttribute('aria-label',`${T.n}: ${o.ok?"déjà pris":O.gem?O.gem+" diamant":monT(o.v)}`);classe(r,'moff'+(o.ok?' preso':si?'':' caro')+(r.classList.contains('scatto')?' scatto':''))})}
 const n=el('p','fnota');x.append(n);righeF.push(()=>testo(n,c.sf?`Graines chanceuses restantes : ${c.sf}.`:"Il revient toutes les 60 à 90 minutes, même quand le jeu est fermé."))})}

// ========== OSSERVATORIO: una zona che si costruisce per sempre, un pezzo alla volta ==========
const astronomo={x:74,salto:0},galO={x:32,y:172,vx:0,pross:0,sin:false},POSTI_C=[[27,24],[57,22],[87,24],[116,28],[8,50],[113,51]];let opera=null,luceC={};
const teleI=()=>img0('teleI',()=>{const o=new Px(24,24);for(let t=0;t<17;t+=.5){const w=t>12?3:t>5?2:1;for(let i=-w;i<=w;i++){const x=Math.round(4+t*.8+i*.6),y=Math.round(15-t*.62+i*.8),q=t>9.5&&t<11.5;o.set(x,y,q?'#ffd23f':i<0?'#e2614a':'#c8452f');o.set(x+1,y,q?'#ffd23f':i<0?'#e2614a':'#c8452f')}}for(let i=0;i<8;i++){o.rect(11-(i>>1),14+i,2,1,'#b98248');o.rect(12+(i>>1),14+i,2,1,'#8a5a30')}for(const [a,b] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]])o.set(4+a,4+b,a||b?'#ffe27a':'#ffffff');return o.outline()});
const FISSI_O={},img0=(k,f)=>FISSI_O[k]??=f();
const aiutoOs=()=>{const n=S.oss.n;if(opera)return `S'allume : ${PEZZI_O[n-1].art} !`;if(n>5)return "Le ciel est complet : touche une constellation !";if(prontoO(S))return `${PEZZI_O[n].n} : tout est prêt, tu peux construire !`;const v=vociO(S).filter(o=>o.v<o.q).sort((a,b)=>b.v/b.q-a.v/a.q)[0];return `${PEZZI_O[n].n} : ${v.n.toLowerCase()}, ${num(v.v)} sur ${num(v.q)}`};
function disegnaOs(){const T=Date.now(),f=fase(),H=Math.max(ALTO_ST,Math.min(ALTO_ST+90,Math.ceil($('campo').clientHeight/scala()))),k=scatto?7:Math.max(2,Math.ceil(scala()*(devicePixelRatio||1))),n=S.oss.n;if(cv.width!=144*k||cv.height!=H*k){cv.width=144*k;cv.height=H*k}
 const g=cv.getContext('2d');g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,144,H);const L=luce(f);g.imageSmoothingEnabled=false;const t=opera?(T-opera.t)/1000:9,cade=opera&&t<CADE_O,no=cade?n-1:n,buio=Math.max(0,(L.notte-.3)/.7);
 g.drawImage(img(`bgos${f}${no}`,()=>sfondoO(f,no)),0,0);
 aquiloneV(g,T);if(n<6&&!opera){g.globalAlpha=prontoO(S)?calmo?.9:.65+.3*Math.sin(T/260):.5;g.drawImage(img('peo'+(n+1),()=>pezzoO(n+1,1)),OSS_X,OSS_Y);g.globalAlpha=1}
 if(no)g.drawImage(img('oss'+no,()=>osserva(no)),OSS_X,OSS_Y);if(cade){const q=t/CADE_O;g.drawImage(img('pzo'+n,()=>pezzoO(n)),OSS_X,OSS_Y-Math.round(70*(1-q*q)))}
 velo(g,L,H);
 // luci: finestre, siepi, lucine e il raggio della lente
 if(buio&&no>1)for(const x of [20,42]){const X=OSS_X+x,Y=OSS_Y+50;g.fillStyle=`rgba(255,205,90,${.18*buio})`;g.fillRect(X-3,Y-3,9,10);g.fillStyle=`rgba(255,217,102,${.95*buio})`;g.fillRect(X,Y,3,4)}
 if(buio&&no>4)for(const [x,y] of LAMPIONI){for(const [r,q] of [[8,.1],[5,.16],[3,.25]]){g.fillStyle=`rgba(255,215,110,${q*buio})`;g.fillRect(x-r,y-15-r,r*2+1,r*2+1)}g.fillStyle=`rgba(255,240,176,${buio})`;g.fillRect(x-1,y-17,3,5)}
 if(no>5){LUCINE.forEach(([x,y],i)=>{const c=['#ffd23f','#ff8a5a','#8fe3ff','#ff9fc4'][i%4],v=calmo||Math.sin(T/420+i*2)>-.5;if(buio&&v){g.globalAlpha=.28*buio;g.fillStyle=c;g.fillRect(x-1,y-1,4,4);g.globalAlpha=1}g.fillStyle=v?c:'#a8763a';g.fillRect(x,y,2,2)});
  if(buio)for(let i=0;i<3;i++){g.fillStyle=`rgba(255,243,184,${.08*buio})`;g.beginPath();g.moveTo(OSS_X+54,OSS_Y+2);g.lineTo(144,14+i*7);g.lineTo(144,46-i*7);g.fill()}}
 strato(g,L,H,g=>{
 if(no>1&&STG!='inverno'){const q=calmo?2:(T/1000%7)/.9;if(q<1){const x=Math.round(110+q*17),y=Math.round(171-Math.sin(q*Math.PI)*13);g.drawImage(img('pesO'+(q<.5),()=>new Px(9,7).map(q<.5?['....oo.','o.oOOko','ooOOOO.','o..oo..']:['o..oo..','ooOOOO.','o.oOOko','....oo.'],{o:'#c9682a',O:'#f0a04a',k:INK},1,1)),x-4,y-3)}else if(q<1.6){g.fillStyle=`rgba(217,243,253,${1.6-q})`;const w=3+(q-1)*8|0;g.fillRect(127-w,171,w*2,1)}}
 if(no>2){const G=galO;if(!calmo){if(T>G.pross){G.vx=G.vx?0:Math.random()<.5?-6:6;G.pross=T+caso(1500,5e3);if(G.vx)G.sin=G.vx<0}const d=Math.min(.1,(T-(G.t||T))/1000);G.t=T;G.x+=G.vx*d;if(G.x<14||G.x>44){G.x=Math.max(14,Math.min(44,G.x));G.vx=-G.vx;G.sin=G.vx<0}}const o=img('ga0',()=>gallina(0)),b=G.vx&&Math.floor(T/160)%2;g.save();g.translate(Math.round(G.x),208-b);if(!G.sin)g.scale(-1,1);g.drawImage(o,-(o.width>>1),-o.height);g.restore()}
 visitatore(g,T,'osservatorio');{const F=astronomo,sal=gioia({gioia:F.salto},T),b=calmo||sal?0:Math.floor(T/600)%2;g.drawImage(img(`m${f}${b}${sal?'r':''}`,()=>man(f,b,sal?'r':'')),F.x+20,160+PRATO-sal)}});
 lucciole(g,T,L,H);
 // le costellazioni: di notte brillano, di giorno si intravedono
 POSTI_C.forEach(([x,y],i)=>{const acc=i<n-(opera?1:0),nu=opera&&i==n-1,notte=L.notte*(1-L.cop*.6),vela=astro&&Math.abs(astro.x-x-13)<22&&Math.abs(astro.y-y-13)<22?.25:1;if(nu){const q=Math.max(0,Math.min(1,(t-CADE_O)/1.5));if(q)g.drawImage(img(`cn${i}${Math.round(q*24)}`,()=>costella(new Px(28,28),i,1,1,1,.66,Math.round(q*24)/24)),x,y);return}
  const l=luceC[i]?1-(T-luceC[i])/900:0;if(acc){const a=calmo?1:.82+.18*Math.sin(T/800+i*1.9);if(notte<.98){g.globalAlpha=(1-notte)*.7*vela;g.drawImage(img('cg'+i,()=>miniC(i,3)),x,y)}g.globalAlpha=Math.max(notte*a*vela,l>0?l:0);g.drawImage(img('cz'+i,()=>miniC(i,1)),x,y)}else if(notte>.1){g.globalAlpha=notte*vela*(i==n?.9:.6);g.drawImage(img((i==n?'cp':'cs')+i,()=>miniC(i,i==n?2:0)),x,y)}g.globalAlpha=1});
 sfarfalla(g,T,L);disegnaSorpresa(g,T);particelle(g,T);if(!calmo)uccelli(g,T,L);dietro(g,T,L,f);meteoScena(g,T,L,H);orologio();
 $('campo').style.background=mix(tinta(['#a9a050','#86bd48','#6cc244'][f]),'#'+L.velo.slice(0,3).map(v=>(v|0).toString(16).padStart(2,'0')).join(''),L.velo[3]);passoOpera(t)}
// ---------- costruire: il pezzo scende, la costellazione si disegna, poi la finestra. L'ultimo pezzo apre il finale
const CADE_O=.7,FINE_O=2.9;
function costruisciO(){if(!prontoO(S))return;S.oss.n++;if(S.oss.n>5)S.oss.f=S.runs;salva(true);$('foglio').close();if(zona!='osservatorio')cambia('osservatorio');zolle();opera={t:Date.now()-(calmo?1e4:0),colpo:false,nota:-1};$('campo').scrollTop=0;suono(196,262);aggiorna()}
function passoOpera(t){if(!opera)return;const n=S.oss.n;if(t>=CADE_O&&!opera.colpo){opera.colpo=true;vibra(40);suono(131,196,262);for(const x of [-24,-8,8,24])schizzo(72+x,OSS_Y+64-Math.min(4,n-1)*11,['#d8c9a0','#ffffff','#b98248'],9,1.1);astronomo.salto=Date.now();for(let i=0;i<14;i++)lancia1({x:caso(8,136),y:caso(160,204),vy:-10,d:.9,t:Date.now()+i*50,o:segno('stella')})}
 const q=Math.floor((t-CADE_O)/1.5*6);if(q>opera.nota&&q<6&&t>CADE_O){opera.nota=q;suono([523,587,659,784,880,1047][q])}
 if(t<FINE_O||!libero())return;opera=null;aggiorna();$('campo').scrollTop=vistaZ('osservatorio');if(n>5){finaleO();return}const P=PEZZI_O[n-1],k=n-1;
 novita({titolo:"Nouvelle constellation !",foto:[[osserva(n),1.6],[iconaC(k),2.6]],cosa:`S'allume : ${P.art} !`,info:`${P.su} +10%, pour toujours. Nouveau sur la colline : ${P.g}.`});$('nfoto').className='notte'}
function toccaOs(x,y){const T=Date.now(),i=POSTI_C.findIndex(([a,b],k)=>x>=a&&x<=a+26&&y>=b&&y<=b+26);if(i>=0&&(i<=S.oss.n)){dettoC(i);return}
 if(Math.abs(x-105)<11&&y>176){astronomo.salto=T;verso('contadino');fumetto(105,176,S.oss.n>4?"Que d'étoiles !":"D'ici, on voit tout !");return}
 if(S.oss.n>2&&Math.abs(x-galO.x)<11&&y>188){suono(620,740,620);lancia1({x:galO.x,y:188,vy:-7,d:.9,sempre:true,o:segno('cuore')});return}
 if(x>OSS_X&&x<OSS_X+64&&y>(S.oss.n>3?90:S.oss.n>1?108:138)&&y<152){suono(440,554);osservatorio();return}
 if(S.oss.n>1&&x>101&&x<137&&y>162&&y<178){suono(392,294);schizzo(119,170,['#e6f7ff','#a9dcf2'],9,.8);return}
 if(y>150)toccoTerra(x,y);else if(!calmo&&luce(fase()).notte>.4){suono(1047,1319);lancia1({x,y,vx:-55,vy:26,d:.8,o:segno('stella')})}}
function dettoC(i){const P=PEZZI_O[i],n=S.oss.n;if(i<n){luceC[i]=Date.now();suono(784,988,1319);messaggio(`${P.art.replace(/^./,a=>a.toUpperCase())} : ${P.su.toLowerCase()} +10%, pour toujours.`)}else if(i==n)osservatorio();else{suono(196);messaggio(`${P.art.replace(/^./,a=>a.toUpperCase())} s'allume avec : ${P.n.toLowerCase()}.`)}}
// le sei carte in basso
const bcie=PEZZI_O.map((P,k)=>{const b=el('button'),f=el('div','fig'),v=el('span','val'),w=el('b'),t=el('span','tmp',P.c);b.id='k'+k;f.append(icona(iconaC(k)));v.append(w);b.append(f,v,t);b.onclick=()=>dettoC(k);$('cieli').append(b);return[b,w]});
function aggiornaOs(){const n=S.oss.n,V=vociO(S),p=prontoO(S);bcie.forEach(([b,w],k)=>{classe(b,k<n?'accesa':k==n?p?'pross ok':'pross':'chiuso');testo(w,k<=n&&k!=n?'+10%':k==n?p?"Prête !":`${V.filter(o=>o.v>=o.q).length}/${V.length}`:'?');const a=`${PEZZI_O[k].c}, ${PEZZI_O[k].su.toLowerCase()} plus 10%, ${k<n?'allumée':k==n?'la prochaine':'éteinte'}`;if(b.ariaLabel!=a)b.ariaLabel=a});classe($('bmig'),p?'nuovo':'');testo($('bmig'),n<6?"Construire":"Observatoire")}
const FIG_O={runs:()=>house(12),o:()=>crop(0,2),s:()=>pesce(1),p:()=>UOVO(0),f:()=>frutta(4),gig:()=>colosso(0),ric:()=>BACHECA,rar:()=>figuraP('o',0,2),mut:()=>figI(),sfi:()=>BANDIERA};
function osservatorio(){if(opera&&S.oss.n<6)opera=null;apri("Observatoire",x=>{$('foglio').className='oss';const n=S.oss.n,s=icona(scenaO(n)),c=el('div','oscarta');s.className='oscena';s.setAttribute('role','img');s.setAttribute('aria-label',`L'observatoire : ${n} pièces sur 6`);x.append(s,c);
 if(n<6){const P=PEZZI_O[n],h=el('h3','',P.n);h.append(el('small','',`Pièce ${n+1} sur 6`));c.append(h,el('p','ora',`Allume ${P.art} : ${P.su.toLowerCase()} +10%, pour toujours`));for(const o of vociO(S)){const g=el('div','osvoce'),b=el('span'),r=el('i'),z=el('b');r.append(z);g.append(icona(FIG_O[o.k]()),el('span','',o.n),b,r);c.append(g);righeF.push(()=>{const w=Math.min(o.q,COSE_O[o.k][1](S)),si=w>=o.q;classe(g,'osvoce'+(si?' si':''));testo(b,si?"Fait !":`${num(w)} / ${num(o.q)}`);z.style.width=w/o.q*100+'%'})}
  const b=bot(c,"Construire",costruisciO,'compra largo');righeF.push(()=>{b.disabled=!prontoO(S);testo(b,prontoO(S)?"Construire":"Il manque des objectifs")})}
 else{c.append(el('h3','',"L'observatoire est terminé !"),el('p','ora',"Toutes les constellations sont allumées"));bot(c,"Revoir la fin",()=>{$('foglio').close();finaleO()},'compra largo')}
 const G=el('div','ostelle');PEZZI_O.forEach((P,k)=>{const e=el('div',k<n?'si':k==n?'no':'');e.append(icona(iconaC(k,k<n?1:k==n?2:0)),el('b','',P.c),el('span','',`${P.su} +10%`));G.append(e)});x.append(G,el('p','sugg',"L'observatoire et les constellations durent pour toujours, dans les fermes suivantes aussi. Construire ne coûte rien."))})}
function scopriOs(){S.oss.visto=true;salva(true);suono(392,523,659,784,1047);novita({titolo:"Nouveau lieu !",foto:[[teleI(),4],[iconaC(5),2.6]],cosa:"Tu as découvert une colline !",info:"Construis un observatoire, pièce par pièce : chacune allume une constellation qui t'aide pour toujours. Il est dans le tiroir, en haut à gauche.",tasto:"Aller à la colline",fai:()=>cambia('osservatorio')});$('nfoto').className='notte'}
// ---------- la tendina: un pannello con nomi e icone. Si chiude da sola quando si sceglie o si tocca altrove
let primaZ='orto',fissa=false;
for(const [k,n] of [['brich',"Tableau"],['btrag',"Objectifs"],['balb',"Album"],['bdono',"Récompense"],['bdeco',"Décorer"],['bfiera',"Foire"],['bincr',"Mutations"],['bosse',"Observatoire"]])$(k).prepend(el('b','tnome',n));
$('bosse').append(icona(teleI()));$('bosse').onclick=()=>{suono(440,554);if(zona=='osservatorio')osservatorio();else cambia('osservatorio')};
function passoOs(){const b=$('bosse');b.hidden=!haOss(S)||!!prova||S.guida;if(b.hidden)return;const p=prontoO(S),a="Observatoire"+(p?" : tu peux construire une pièce":'');classe(b,p||vuoleV('osservatorio')&&zona!='osservatorio'?'nuovo':'');if(b.ariaLabel!=a)b.ariaLabel=a}
const chiudiTenda=()=>{if(tenda&&!fissa){tenda=false;passoTenda()}};
$('tenda').addEventListener('click',e=>{if(e.target.closest('button')&&!e.target.closest('#bchiudi'))chiudiTenda()});
suDoc('click',e=>{if(!e.target.closest?.('#menu'))chiudiTenda()},true);
// ---------- il finale: le costellazioni si accendono una alla volta sopra la fattoria
let fin=null;const LF=130,TIT_FIN=$('fintit').innerHTML,TAS_FIN=$('finok').textContent,ETI_FIN=$('cfin').ariaLabel;
function finaleO(){$('finsu').textContent=`${S.name} a réussi, après ${S.oss.f||S.runs} ${(S.oss.f||S.runs)==1?'ferme':'fermes'}`;$('finale').className='';$('finale').showModal();fin={t:performance.now()-(calmo?2e4:0),nota:-1};girF()}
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
$('finx').onclick=()=>$('finale').close();$('finok').onclick=()=>{const c=cen;$('finale').close();if(c){scelta.luogo='cena';scelta.cor='notte';cartolina()}};$('finale').addEventListener('close',()=>{if(cen){$('fintit').innerHTML=TIT_FIN;$('finok').textContent=TAS_FIN;$('cfin').ariaLabel=ETI_FIN}fin=cen=null;salva()});

// ========== DIAMANTI ==========
// sorprese: ogni tanto, solo mentre si gioca, compare qualcosa da toccare con dentro uno o più diamanti
let ev=null;
const libero=()=>!document.querySelector('dialog[open]');
function via(fra){ev=null;$('evento').hidden=true;S.evento=fra??caso(...EVENTO)}
function sorpresa(d){if(!libero()||S.guida||col||ban||covata||carico)return; // con una finestra aperta tutto aspetta
 if(ev){ev.eta+=d;if(ev.eta>DURATA_EVENTO)via();return}
 S.evento-=d;if(S.evento<=0&&(S.alb.sorp||calmaN())){if(!S.alb.sorp)respiro(60);appare()}} // la prima volta è una novità come le altre
function appare(tipo){const st=zona=='stagno';tipo??=Math.random()<.5?'pacco':st?'ostrica':'talpa';
 ev={tipo,eta:0,nato:Date.now(),x:tipo=='pacco'?caso(34,110):tipo=='talpa'?caso(20,78):caso(108,126),suolo:tipo=='pacco'?(st?106:112):tipo=='talpa'?(zona=='pollaio'?190+PRATO:115):188+(zona=='orto'?0:PRATO)};if(zona=='pollaio')ev.x=tipo=='pacco'?caso(78,100):caso(12,24);if(zona=='frutteto'){ev.x=tipo=='pacco'?caso(92,100):caso(10,20);ev.suolo=tipo=='pacco'?150:190+PRATO}if(zona=='osservatorio'){ev.x=tipo=='pacco'?caso(56,62):caso(118,130);ev.suolo=190+PRATO}
 $('evento').ariaLabel={talpa:"Une taupe avec un diamant : touche",pacco:"Un colis avec des diamants : touche",ostrica:"Une huître avec un diamant : touche"}[tipo];$('evento').hidden=false;suono(1047,1319);messaggio({talpa:"Une taupe a trouvé un diamant ! Touche-la.",pacco:"Un colis tombe du ciel ! Touche-le.",ostrica:"Une huître brille sur la rive ! Touche-la."}[tipo])}
function disegnaSorpresa(g,T){if(!ev||scatto)return;const o=img('so'+ev.tipo,SORPRESE[ev.tipo]),t=(T-ev.nato)/1000,sparisce=ev.eta>DURATA_EVENTO-4&&!calmo&&Math.floor(T/160)%2;let x=ev.x,y=ev.suolo,gira=0;
 if(ev.tipo=='pacco'){const q=calmo?1:Math.min(1,ev.eta/10);y=8+(ev.suolo-8)*q;if(q<1){x+=Math.sin(t*1.3)*7;gira=Math.sin(t*1.3+.6)*.12}}
 const su=ev.tipo=='pacco'||calmo?1:Math.min(1,t*4),h=Math.round(o.height*su);
 if(!sparisce){g.save();g.translate(Math.round(x),Math.round(y));if(gira)g.rotate(gira);g.drawImage(o,0,0,o.width,h,-(o.width>>1),-h,o.width,h);
  if(ev.tipo!='pacco'){const G=img('gemma',()=>GEMMA),b=calmo?0:Math.round(Math.sin(t*4)*1.5);g.drawImage(G,-6,ev.tipo=='talpa'?-h-9+b:-h+1+b)}g.restore();
  const l=(T/700)%1;if(l<.4&&!calmo){const j=Math.floor(T/700),X=Math.round(x+(rnd(j,61)-.5)*20),Y=Math.round(y-h*rnd(j,62)-3);g.fillStyle='#ffffff';g.fillRect(X-1,Y,3,1);g.fillRect(X,Y-1,1,3)}}
 ev.X=x;ev.Y=y-h/2;const s=scala();Object.assign($('evento').style,{left:x*s-28+'px',top:Math.max(0,ev.Y*s-32)+'px'})}
function guadagnaGemme(n){S.gemme+=n;salva(true);aggiorna();suono(1047,1319,1568,2093);$('bgemme').classList.remove('incassa');void $('bgemme').offsetWidth;$('bgemme').classList.add('incassa')}
$('evento').onclick=()=>{if(!ev)return;S.alb.sorp++;const n=premioEvento(),{X,Y}=ev;for(let i=0;i<n+2;i++)lancia1({x:X,y:Y,vx:caso(-24,24),vy:caso(-75,-45),g:110,d:.9,o:GEMMA.img()});schizzo(X,Y,['#c9f4ff','#5fd0f5','#ffffff'],14);fluttua(X/1.44,Y*scala()-10,`+${n}`,'gemma');messaggio(n==1?"Tu as trouvé un diamant !":`Tu as trouvé ${n} diamants !`);via();guadagnaGemme(n)};

// finestra dei diamanti
const oggi=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()},pubRimaste=()=>PUBBLICITA.alGiorno-(S.pub.g==oggi()?S.pub.n:0);
function cartaG(box,px,nome,rosso,desc,tasto,attivo,fai,gemma){const r=el('div','riga'),fo=el('div','foto'),t=el('div'),v=el('strong','ora'),s=el('small'),k=el('button','compra'),p=el('span','prezzo');fo.append(icona(px));t.append(el('b','',nome),v,s);k.append(p);if(gemma)k.append(icona(GEMMA));k.classList.toggle('gemma',!!gemma);r.append(fo,t,k);box.append(r);k.onclick=()=>{if(attivo())fai(r)};
 righeF.push(()=>{testo(v,rosso());testo(s,desc());testo(p,tasto());k.disabled=!attivo();k.setAttribute('aria-label',`${nome}: ${p.textContent}${gemma&&p.textContent!="Max"?" diamants":''}`)});return r}
// potenziamento permanente: o è l'oggetto che contiene il livello, k la sua chiave
function cartaP(box,px,nome,P,o,k,rosso,desc){const max=()=>o[k]>=P.max,r=cartaG(box,px,nome,rosso,desc,()=>max()?"Max":P.costo(o[k])+'',()=>!max()&&S.gemme>=P.costo(o[k]),r=>{S.gemme-=P.costo(o[k]);o[k]++;suono(784,1047,1319);salva(true);aggiorna();if(P.primo&&o[k]==1)P.primo();if(!calmo){r.classList.remove('preso');void r.offsetWidth;r.classList.add('preso')}},true);
 const lv=el('span','liv'),bb=el('div','avanza'),bi=el('i');bb.append(bi);r.querySelector('.foto').append(lv);r.querySelector('small').before(bb);
 righeF.push(()=>{testo(lv,o[k]+'/'+P.max);bi.style.width=o[k]/P.max*100+'%';r.querySelector('.compra').classList.toggle('max',max())});return r}
const poi=(l,max,f)=>f(l)+(l<max?` ➜ ${f(l+1)}`:'');
const inCrescita=()=>[...S.plots,...(haStagno(S)?S.st.canne:[]),...(haPollaio(S)?S.po.nidi:[]),...(haFrutteto(S)?S.fr.alberi:[])].filter(p=>p&&Date.now()<p.e);
const usa=(k,f)=>()=>{if(S.gemme<USI[k].c)return;S.gemme-=USI[k].c;f();suono(784,1047,1319);salva(true);aggiorna()};
// carta di un animale speciale, in cima alla scheda della sua zona
const TESTI_G={riccio:["Le hérisson est avec toi !","Il arrose les plantes : elles poussent plus vite même quand tu ne regardes pas.",l=>`+${5*l}%`,"Croissance","Les plantes poussent plus vite"],
 tarta:["La tortue est avec toi !","Elle nage au fond et ramène parfois un trésor sur la rive : il vaut une partie de ta pêche.",l=>`+${5*l}%`,"Trésors","Pièces en plus sur ta pêche"],
 gatto:["Le chaton est avec toi !","Il porte bonheur aux poules : elles pondent plus souvent des œufs d'or.",l=>`+${2*l}%`,"Œufs d'or","Plus de chances d'œufs d'or"],
 regina:["La reine des abeilles est avec toi !","Avec elle, les abeilles font un miel plus précieux.",l=>`+${3*l}%`,"Miel","Le miel vaut plus"]};
function cartaG2(b,k){const [t,i,v,e,d]=TESTI_G[k];const r=cartaP(b,animaleG(k,'fermo'),SPECIALI[k].n,{...SPECIALI[k],primo:()=>novita({titolo:"Une nouvelle amitié !",acqua:k=='tarta',foto:[[animaleG(k,'fermo'),6]],cosa:t,info:i+" Reste avec toi même après le prestige."})},S.perm,k,()=>e+' '+(S.perm[k]?poi(S.perm[k],SPECIALI[k].max,v):v(1)),()=>d);const z=r.querySelector('.compra'),q=el('span','cosa');z.dataset.k=k;z.prepend(q);r.classList.add('speciale',k);righeF.push(()=>{testo(q,S.perm[k]>=SPECIALI[k].max?'':S.perm[k]?"Améliorer":"Débloquer");r.classList.toggle('nuovo',!S.perm[k])})}
function diamanti(){if(!S.gdia)scelta.diamanti=0;apri("Diamants",x=>{const st=haStagno(S),PP=PERM.prod,[co,...resto]=schede(x,'diamanti',[['gortaggi',"Légumes",crop(1,2),()=>0],...(st?[['gpesci',"Poissons",pesce(1),()=>0]]:[]),...(haPollaio(S)?[['guova',"Œufs",UOVO(5),()=>0]]:[]),...(haFrutteto(S)?[['gfrutta',"Fruits",frutta(4),()=>0]]:[]),['usa',"Ferme",iconaPot('tempo'),()=>0],['ottieni',"Obtenir",GEMMA,()=>0]]),pe=st&&resto.shift(),uo=haPollaio(S)&&resto.shift(),fu=haFrutteto(S)&&resto.shift(),[u,o]=resto;
 $('foglio').classList.add('gem');const extra=l=>`+${l*5}%`,PERS="pour toujours";
 const titolo=(b,t,q)=>{const h=el('h3','pagina',t);h.append(el('small','',q));b.append(h)},griglia=(b,n)=>{const w=el('div','tessere t'+n);b.append(w);return w},chiave=(r,k)=>{r.querySelector('.compra').dataset.k=k;return r};
 const fortuna=(b,k,px,f,desc)=>chiave(cartaP(b,px,PERM[k].n,PERM[k],S.perm,k,()=>poi(S.perm[k]||0,PERM[k].max,f),desc),k);
 // un prodotto per tessera, tutti insieme in una schermata; quelli da sbloccare restano in ombra
 const prodotti=(b,t,L,liv,unl,dis,val)=>{titolo(b,t,PERS);const w=griglia(b,3);L.forEach((p,i)=>{if(i<unl||liv[i])cartaP(w,dis(i),p.n,PP,liv,i,()=>poi(liv[i],PP.max,extra),()=>`Vaut ${soldi(val(S,i))}`);else{const r=el('div','riga ignota'),f=el('div','foto'),q=el('div');f.append(icona(dis(i)));q.append(el('b','','???'),el('small','',"À débloquer"));r.append(f,q);w.append(r)}})};
 // tempo: una carta per zona, con il prodotto in uso come esempio
 const svelti=(b,k,z,px)=>{titolo(b,"Temps",PERS);const o=new Px(px.w+7,Math.max(px.h,17)+2).put(px,0,0),c=iconaPot('tempo');o.put(c,o.w-c.w,o.h-c.h);chiave(cartaP(b,o,PERM[k].n,PERM[k],S.perm,k,()=>{const l=S.perm[k]||0;return poi(l,PERM[k].max,l=>l?`-${l*3}%`:'0%')},()=>{const l=S.perm[k]||0,p=PERM[k];return daA(z,l<p.max?(1-p.passo*(l+1))/(1-p.passo*l):1)}),k)};
 cartaG2(co,'riccio');svelti(co,'svO','o',crop(1,2));titolo(co,"Chance",PERS);const fo=griglia(co,2);fortuna(fo,'cinque',iconaPot('trif'),l=>`${l}%`,()=>"Chance qu'une plante vaille 5 fois plus");fortuna(fo,'fortuna',figuraP('o',0,4),l=>`+${l*10}%`,()=>st?"Plus de produits rares dans chaque zone":"Plus de produits rares");
 prodotti(co,"Valeur des légumes",COLTURE,S.perm.col,S.unl,i=>crop(i,2),prezzo);
 if(pe){cartaG2(pe,'tarta');svelti(pe,'svS','s',pesce(1));titolo(pe,"Chance",PERS);fortuna(pe,'pesca5',iconaPot('ferro'),l=>`${l}%`,()=>"Chance qu'un poisson vaille 5 fois plus");prodotti(pe,"Valeur des poissons",PESCI,S.perm.pes,S.st.unl,pesce,prezzoP)}
 if(uo){cartaG2(uo,'gatto');svelti(uo,'svP','p',UOVO(0));titolo(uo,"Chance",PERS);fortuna(uo,'uova5',iconaPot('trif'),l=>`${l}%`,()=>"Chance que les œufs vaillent 5 fois plus");prodotti(uo,"Valeur des œufs",GALLINE,S.perm.uov,S.po.unl,i=>gallina(i),prezzoU)}
 if(fu){cartaG2(fu,'regina');svelti(fu,'svF','f',frutta(4));titolo(fu,"Chance",PERS);fortuna(fu,'frutta5',iconaPot('trif'),l=>`${l}%`,()=>"Chance qu'un fruit vaille 5 fois plus");prodotti(fu,"Valeur des fruits",FRUTTA,S.perm.fru,S.fr.unl,i=>frutta(i),prezzoFr)}
 titolo(u,"Pendant ton absence",PERS);const of=griglia(u,2);
 cartaP(of,iconaPot('guad'),PERM.guad.n,PERM.guad,S.perm,'guad',()=>poi(S.perm.guad,10,l=>`+${l*2}%`),()=>`Actuel ${quotaT(quotaS({...S,pod:null}))}, maximum 100%`);
 cartaP(of,iconaPot('tempo'),PERM.tempo.n,PERM.tempo,S.perm,'tempo',()=>S.perm.tempo?poi(S.perm.tempo,10,l=>'+'+oraT(l*.1)):"+0 min ➜ +6 min",()=>`Actuel ${oraT(oreS(S))}, maximum ${sceltoR(S,'a',1)?4:3} h`);
 titolo(u,"Aides immédiates","usage unique");const saldo=()=>S.gemme,subito=(...a)=>{const r=cartaG(...a);r.classList.add('subito');return r};
 subito(u,iconaPot('lampo'),USI.lampo.n,()=>{const n=inCrescita().length;return n?`Prêts tout de suite : ${n}`:"Rien en croissance"},()=>haFrutteto(S)?"Tout ce qui pousse, immédiatement":haPollaio(S)?"Plantes, poissons et œufs, immédiatement":st?"Plantes et poissons prêts immédiatement":"Toutes les plantes prêtes immédiatement",()=>USI.lampo.c+'',()=>saldo()>=USI.lampo.c&&inCrescita().length>0,usa('lampo',()=>{const n=Date.now();for(const p of inCrescita()){const l=p.e-p.s;p.s=n-l;p.e=n}}),true);
 const dp=subito(u,DOPPIO,USI.doppio.n,()=>S.doppio>0?`Actif : encore ${dur(S.doppio)}`:"10 minutes de jeu",()=>"Chaque vente vaut le double",()=>USI.doppio.c+'',()=>saldo()>=USI.doppio.c,usa('doppio',()=>{S.doppio+=USI.doppio.sec}),true);righeF.push(()=>dp.classList.toggle('attiva',S.doppio>0));
 subito(u,SALTO,USI.salto.n,()=>{const v=resaAiutanti(S,USI.salto.sec);return v?`+${monT(v)}`:"Il faut des aides"},()=>"30 minutes de travail des aides, tout de suite",()=>USI.salto.c+'',()=>saldo()>=USI.salto.c&&resaAiutanti(S,USI.salto.sec)>0,usa('salto',()=>{const v=resaAiutanti(S,USI.salto.sec);S.coins+=v;S.life+=v}),true);
 // come si ottengono: pubblicità con le caselle di oggi, sorprese e bacheca
 titolo(o,"Chaque jour",`jusqu'à ${PUBBLICITA.premio*PUBBLICITA.alGiorno}`);const pu=chiave(cartaG(o,iconaPot('muli'),"Regarde une pub",()=>`+${PUBBLICITA.premio} diamants`,()=>{const n=pubRimaste();return n>0?`Encore ${n} sur ${PUBBLICITA.alGiorno} aujourd'hui`:"Fini pour aujourd'hui, retour demain"},()=>pubRimaste()>0?"Voir":"Demain",()=>pubRimaste()>0,pubblicita),'pub');
 pu.classList.add('pubc');const ca=el('div','caselle');for(let i=0;i<PUBBLICITA.alGiorno;i++)ca.append(icona(GEMMA));pu.append(ca);righeF.push(()=>{const n=PUBBLICITA.alGiorno-pubRimaste();[...ca.children].forEach((e,i)=>classe(e,i<n?'fatta':''))});
 const modo=(px,t,q,desc)=>{const r=el('div','modo'),f=el('div','modof'),w=el('div');f.append(...px.map(p=>icona(p)));w.append(el('b','',t),el('strong','ora',q),el('small','',desc));r.append(f,w);o.append(r);return r};
 titolo(o,"En jouant",'gratuit');modo([SORPRESE.talpa(),SORPRESE.pacco(),SORPRESE.ostrica()],"Surprises","Toutes les 5 à 10 minutes","Elles apparaissent quand tu joues : touche-les avant qu'elles disparaissent !");
 if(haAlbum(S)){const TOT=OBIETTIVI.length*3+LETTERE.length*(18+1)+TOT_R(S),r=modo([STELLA,ALBUM,figuraP('o',0,4)],"Album et étoiles",'',"Un diamant par étoile, page complète et nouvelle rareté."),q=r.querySelector('.ora'),k=bot(r,'',()=>{suono(440,554);apriAlbum(S.alb.nu.at(-1)||'o0')});k.className='neutro vaib';righeF.push(()=>{let a=0,b=0;for(const v of CHIAVI_P){const n=dovuti(S,v);b+=n;a+=guadagnati(S,v)-n}testo(q,`${a} sur ${TOT} récupérés`);testo(k,b?`Prendre ${b}`:"Ouvrir");classe(k,(b&&S.alb.visto?'verde':'neutro')+' vaib')})}
 if(haRichieste(S))modo([BACHECA],"Demandes du marché","Parfois 1 diamant","Certains habitants l'ajoutent à la récompense en pièces.");
 if(NEGOZIO)for(const n of PACCHETTI)cartaG(o,GEMMA,`${n} diamants`,()=>"Pas encore disponible",()=>"Tu pourras l'acheter dans l'appli mobile",()=>"Bientôt",()=>false,()=>{})})}
$('bgemme').onclick=diamanti;
// pubblicità di prova: nell'app vera qui partirà il video del circuito pubblicitario
let conto=0;
function pubblicita(){if(pubRimaste()<=0)return;clearInterval(conto);const fine=Date.now()+PUBBLICITA.secondi*1000;let pronta=false;const b=$('pubok');b.disabled=true;$('pubblicita').showModal();
 const giro=()=>{const r=Math.ceil((fine-Date.now())/1000);if(r>0)testo(b,`Encore ${r} s`);else if(!pronta){pronta=true;b.disabled=false;testo(b,`Récupérer ${PUBBLICITA.premio} diamants`);clearInterval(conto)}};giro();conto=setInterval(giro,200);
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
  if(!calmaN())return;respiro(60);m.visto=true;m.g0=giornoDi(S.gioco);m.q=[];m.u='sole';previsioni(S);salva(true);suono(392,523,659,784);novita({titolo:"Météo et saisons !",foto:[[IC.primavera,4],[IC.pioggia,4]],cosa:"Le temps change !",info:"Soleil, pluie, vent : la météo donne toujours un coup de main. Et chaque saison augmente la valeur de certains produits. Touche le jour, en haut à gauche, pour tout voir.",tasto:"Voir la météo",fai:()=>meteo(0)});return}
 const prima=m.q[0]?.m;previsioni(S);const ora=tempoOra(S),s=STAGIONI[stagione(S)];b.disabled=false;
 if(m.s!=null&&m.s!=s.k){suono(523,659,784);messaggio(`${s.arriva} Touche ici pour voir ce qui vaut plus.`,()=>meteo(0));dissolvi()}else if(prima&&prima!=ora&&ora=='arcobaleno'){suono(659,784,988,1319);messaggio("Un arc-en-ciel ! Tant qu'il dure, tout vaut 20% de plus.",()=>meteo(0))}
 m.s=s.k;cambiaStagione(s.k);cambiaTempo(ora);
 if(icM!=ora){icM=ora;$('bmi').replaceChildren(icona(IC[ora]))}const a=`Météo et saisons : ${s.n.toLowerCase()}, ${METEO[ora].n.toLowerCase()}`;if(b.ariaLabel!=a)b.ariaLabel=a;
 // se un aiuto finisce, il raccolto già nel carretto conserva il suo valore
 const w=S.bag.map((n,c)=>valeP(S,'o',c));if(ultS==S&&ultV)S.bag.forEach((n,c)=>{if(n&&w[c]<ultV[c]-1e-9)S.st.cesto+=Math.round(n*prezzo(S,c)*moltM(S,'o',c)*(ultV[c]-w[c]))});ultV=w;ultS=S}
function meteo(t=null){if(t!=null)scelta.meteo=t;apri("Météo",x=>{const [a,b]=schede(x,'meteo',[['adesso',"Maintenant",IC.estate,()=>0],['effetti',"Effets",IC.arcobaleno,()=>0]]),m=S.met;$('foglio').classList.add('meteo');
 voceA(a,()=>{const e=el('div'),s=STAGIONI[stagione(S)],an=el('div','anno'),o=m.q[0],ad=el('div','adesso'),d=el('div'),r=el('span'),fs=el('small'),ti=(t,x)=>{const h=el('h3','pagina',t);if(x)h.append(typeof x=='string'?el('small','',x):x);return h};
  STAGIONI.forEach(q=>{const c=el('div',q==s?'ora1':'');c.append(icona(IC[q.k]),el('b','',q.n));an.append(c)});
  d.append(el('b','',METEO[o.m].n),el('small','',effettoMT(S,o.m)),r);{const q=el('div','cielo');q.append(icona(IC[o.m]));ad.append(q,d)}
  const w=el('div','disp');for(const [z,c] of s.p){if(!ZONE[z].unl(S))continue;const si=c<ZONE[z].unl(S),q=el('div',si?'':'ignoto');q.append(icona(figuraP(z,c)),el('b','',si?nomeP(z,c):'?'));w.append(q)}
  const p=el('div','prev');m.q.slice(1,4).forEach((q,i)=>{const c=el('div'),t=el('small');c.append(t,icona(IC[q.m]),el('b','',METEO[q.m].n));p.append(c);righeF.push(()=>testo(t,`dans ${Math.max(1,Math.round((m.q[i]?.f-S.gioco)/60)||1)} min`))});
  righeF.push(()=>{testo(r,"encore "+mmss(Math.max(0,o.f-S.gioco)));const v=fineStagione(S)-S.gioco;testo(fs,regola(S)=='inv'?`+${PIU_STAGIONE*100}% pour toute la ferme`:`+${PIU_STAGIONE*100}% : ${v>90?`encore ${Math.ceil(v/60)} minutes`:"encore une minute"}`)});
  w.classList.add(s.k);w.classList.toggle('d4',w.children.length>3);const F=el('button','rfesta'),fk=festaDi(S)?S.fes.k:stagioneC(S),ft=el('small'),fd=el('div');fd.append(el('b','',FESTE[fk].n),ft);F.append(icona(ICONE_F[fk]),fd,freccia());F.onclick=()=>{suono(440);festa()};righeF.push(()=>{const f=S.fes,in1=festaDi(S);testo(ft,!in1?`Après ${dur(Math.max(1,prossimaFes(S)-S.gioco))} de jeu`:f.r?"Réussi !":f.f>=f.q?"Récompense à prendre !":`${num(f.f)} / ${num(f.q)} produits`);classe(F,'rfesta'+(in1&&!f.r?' ora1':''))});e.append(an,F,ti("La météo actuelle"),ad,ti("De saison",fs),w,ti("Prévisions","minutes de jeu"),p);return e},()=>m.q[0].f+STG+!!festaDi(S)+S.unl+S.st.unl+S.po.unl+S.fr.unl);
 b.append(el('p','nota',"La météo aide toujours, ne nuit jamais, et ne compte que quand tu joues."));
 for(const k in METEO){const r=el('div','rigam');righeF.push(()=>classe(r,'rigam'+(m.q[0].m==k?' ora1':'')));r.append(icona(IC[k]),el('b','',METEO[k].n),...(()=>{const t=effettoMT(S,k),i=t.lastIndexOf(': ');return i<0?[el('span','',t)]:[el('span','',t.slice(0,i)),el('strong','',t.slice(i+2))]})());b.append(r)}})}

// ========== FESTE DI STAGIONE ==========
const freccia=()=>{const e=el('i','frec');e.setAttribute('aria-hidden','true');return e},contaA=()=>S.fes.ok.reduce((a,b)=>a+b,0);
function premiaF(){const f=S.fes;if(f.w<0||f.r||f.f<f.q)return 0;f.r=1;f.ok[f.k]=1;f.tot++;const n=PREMIO_FES+(contaA()>3?PREMIO_ANNO:0);S.gemme+=n;salva(true);return n}
const vediFesta=()=>$('foglio').open&&$('foglio').classList.contains('festaq');
let avF=0,provF=0,dopoF=0;function passoFes(){if(prova)return;const f=S.fes,o=S.guida?null:festaDi(S),b=$('bmet');
 if(f.w>=0&&f.w!=o?.w){const n=premiaF();if(n)messaggio(`La fête est finie : voici tes ${n} diamants !`);f.w=-1;if(vediFesta())$('foglio').close()}
 if(o&&f.w!=o.w){if(f.a!=o.a){f.a=o.a;f.ok=[0,0,0,0]}Object.assign(f,{w:o.w,k:o.k,f:0,r:0,n:+tuttiFesta(S,o.k),q:quantiFes(S,o.k)});salva()}
 // fattoria appena ricominciata: se i prodotti di stagione non ci sono più, vale tutto e il traguardo si abbassa
 if(f.w>=0&&!f.n&&!f.r&&f.f<f.q&&tuttiFesta(S,f.k)){f.n=1;f.q=Math.max(f.f+1,Math.min(f.q,f.f+quantiFes(S,f.k)))}
 const k=o?o.k:-1;if(k!=FST){FST=k;svuota()}
 // l'avviso vale come visto se resta almeno 5 secondi: se un altro messaggio lo copre, riprova più tardi, tre volte al massimo
 if(avF){if(msgK!=festa||f.w<0||Date.now()>msgT&&Date.now()<avF+5e3){avF=0;dopoF=Date.now()+15e3;if(++provF>3){provF=0;f.vi=f.w}}else if(Date.now()>avF+5e3){avF=provF=0;f.vi=f.w;salva()}}
 else if(f.w>=0&&f.vi!=f.w&&libero()&&!ev&&calmaN()&&!$('aiuto').dataset.g&&Date.now()>Math.max(msgT,dopoF)){avF=Date.now();respiro(30);if(!provF)suono(523,659,784,1047);messaggio(FESTE[f.k].m,festa);msgT=Date.now()+8e3}
 classe(b,f.w>=0&&!f.r&&f.f>=f.q?'nuovo':'')}
function contaFes(z,c,n){const f=S.fes;if(prova||f.w<0||f.r||f.f>=f.q)return;const v=valeFes(S,z,c)*n;if(!v)return;f.f=Math.min(f.q,f.f+v);if(f.f>=f.q){suono(523,659,784,1047,1319);messaggio("Fête terminée ! Touche ici pour la récompense.",festa);msgT=Date.now()+8e3;salva()}}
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
function festa(){const o=festaDi(S),f=S.fes,k=o?o.k:stagioneC(S);if(o&&f.w==o.w){f.vi=f.w}apri(FESTE[k].n,x=>{$('foglio').className='fiera festaq';const fatta=()=>f.r||f.f>=f.q,viva=o&&f.w==o.w;
 const hero=el('div','fhero'),c=el('canvas'),fas=el('div','ffascia'),n=el('b'),d=el('small'),ch=el('span','ftempo');c.width=140;c.height=64;c.getContext('2d').drawImage(img('fesq'+k,()=>quadroF(k)),0,0);c.setAttribute('aria-hidden','true');fas.append(n,d);hero.append(c,fas,ch);x.append(hero);
 righeF.push(()=>{testo(ch,!viva?`Commence dans ${dur(Math.max(1,prossimaFes(S)-S.gioco))}`:f.r?"Réussi !":`Se termine dans ${dur(Math.max(1,fineStagione(S)-S.gioco))}`);testo(n,!viva?"Prépare-toi !":fatta()?"Fête terminée !":"Récolte pour la fête");testo(d,!viva?"C'est le dernier jour de la saison":f.r?"Les décorations restent jusqu'à minuit":fatta()?"Ta récompense est prête":f.n?"Aujourd'hui, tous les produits comptent":"Les produits de saison comptent")});
 if(viva){const b=el('div','fprog'),i=el('i'),s=el('span');b.append(i,s);x.append(b);righeF.push(()=>{i.style.width=f.f/f.q*100+'%';testo(s,`${num(f.f)} / ${num(f.q)}`)})}
 const L=(viva?f.n:tuttiFesta(S,k))?tuttoZ(S):diFesta(S,k),M=mutFesta(S,k,viva?f.n:tuttiFesta(S,k)),w=el('div','fpunti');for(const [z,c] of L){const e=el('div');e.append(icona(figuraP(z,c)));e.title=nomeP(z,c);w.append(e)}for(const [z,c] of M){const e=el('div','fm2');e.append(icona(figuraP(z,c)),el('b','','x'+FES_MUT));e.title=nomeP(z,c);w.append(e)}x.append(el('h3','pagina',"Ceux-ci comptent"),w);
 const tutte=()=>contaA()+(f.ok[k]?0:1)>3,t=bot(x,'',()=>{const q=premiaF();if(!q)return;suono(523,659,784,1047,1319);vibra([20,40,30]);aggiorna();festa()},'compra largo'),ts=el('span'),tb=el('b');t.append(ts,tb,icona(GEMMA));
 righeF.push(()=>{t.hidden=!!(viva&&f.r);t.disabled=!viva||!fatta();testo(ts,viva&&fatta()?"Prendre la récompense":"Récompense");testo(tb,'+'+(PREMIO_FES+(tutte()?PREMIO_ANNO:0)))});
 const a=el('h3','pagina',"Les quatre fêtes"),as=el('small','',`toutes : +${PREMIO_ANNO}`);as.append(icona(GEMMA));a.append(as);x.append(a);const m=el('div','fanno');FESTE.forEach((q,j)=>{const e=el('div',f.ok[j]&&(!o||f.a==o.a)?'ok':j==k?'ora1':'');e.append(icona(ICONE_F[j]),el('small','',q.b));m.append(e)});x.append(m,el('p','fnota',"Si tu en rates une, tu ne perds rien : elle revient l'année suivante."))})}
// il quadretto in cima: la casa addobbata, uguale per tutti
function quadroF(k){const s=STG,t=TET,q0=FST;STG=STAGIONI[k].k;FST=k;TET='rosso';const o=new Px(140,64),R=(x,y,w,h,c)=>o.rect(x,y,w,h,c),notte=k==1||k==3,C=notte?['#2b2f66','#4a3f7a','#7a5a86']:k?['#6fb4dc','#a2cfe0','#f2dcb4']:['#6cc6f4','#9adcf8','#d4f2f6'];C.forEach((c,i)=>R(0,i*16,140,20,c));if(notte)for(let i=0;i<22;i++)o.set(rnd(i,3)*140|0,rnd(i,4)*30|0,'#fff6da');
 const G=[['#8ed46a','#6cc244'],['#4f8f4a','#3c7a3c'],['#d8a848','#c08a34'],['#c9d4ee','#e6ecfa']][k];for(let x=0;x<140;x++){const y=36+Math.round(Math.sin(x/22+k)*4);R(x,y,1,64-y,G[0])}R(0,52,140,12,G[1]);
 const h=house(12),A=[[102,24],[122,28]];o.put(h,-1,-22);for(const [x,y] of A){R(x-2,y+10,5,16,'#6e4424');const F=[['#5fb04a','#8ad06a','#ff9fc4'],['#2f6e38','#4f9a4a','#ffd23f'],['#b8541e','#e07a2c','#ffb84a'],['#a9bcd8','#e6f0ff','#ffffff']][k];o.disc(x,y,11,INK);o.disc(x,y,10,F[0]);o.disc(x-3,y-3,6,F[1]);for(let i=0;i<6;i++)o.set(x-7+rnd(i,x)*14|0,y-6+rnd(i,y)*12|0,F[2])}
 const L=[filoF(8,17,35,17,3),filoF(35,17,62,17,3),filoF(91,21,112,24,4),filoF(112,24,133,28,3)];for(const l of L){for(const [x,y] of l)o.set(x,y,FILO_F[k]);for(let j=2,i=0;j<l.length-1;j+=PASSO_F[k],i++)pezzoF(R,k,l[j][0],l[j][1],COLORI_F[k][i%4])}
 o.put(oggettoF(k),84,34);STG=s;TET=t;FST=q0;return o}

// ========== VISITATORI ==========
const POSTO_V=[[36,113],null,[60,206],[57,208],[80,208]],DOVE_V={orto:'au potager',stagno:"à l'étang",pollaio:"au poulailler",frutteto:"au verger",osservatorio:"à l'observatoire"},PASSA_V={orto:'le potager',stagno:"l'étang",pollaio:"le poulailler",frutteto:"le verger",osservatorio:"l'observatoire"};
// Gino sta accanto alla casa; se lì c'è una decorazione o la casa è al completo, aspetta davanti alla porta
const postoV=i=>i==1?[1,110]:POSTO_V[i],quiV=z=>!prova&&!S.guida&&S.vis.q>=0&&ZONA_V[S.vis.q]==z,inVis=()=>$('foglio').open&&$('foglio').classList.contains('visita');let natoV=0;
const vuoleV=z=>quiV(z)&&(!S.vis.vi||prontaV(S,S.vis.q));
function passoVis(d){const V=S.vis,b=$('bvis'),n=Date.now();if(prova||S.guida||!haVis(S)){b.hidden=true;return}
 if(V.q>=0&&!ciV(S,V.q)){if(inVis())$('foglio').close();V.q=-1;V.t=300}
 for(let i=0;i<5;i++)if(!V.ok[i]&&prontaV(S,i)){if(n<=msgT||!libero()&&!inVis())break;V.ok[i]=1;if(V.q==i){V.resta=Math.max(V.resta,180);if(!inVis())messaggio(`${ABITANTI[i].n} t'attend pour te remercier !`,()=>vaiVis())}else{V.t=Math.min(V.t,300);messaggio(`C'est fait ! ${ABITANTI[i].n} reviendra te remercier.`,()=>amiciV())}suono(523,659,784);salva();break}
 if(V.q>=0){if(!inVis()){V.resta-=d;if(V.resta<=0)parteV(!V.vi&&libero()&&n>msgT)}}
 else{V.t-=d;if(V.t<=0&&libero()&&!ev&&!col&&!ban&&!covata&&!carico&&!(S.car.resta>0)&&n>msgT){const q=prossimaV(S);if(q<0)V.t=300;else{Object.assign(V,{q,resta:SOSTA_V,vi:0});natoV=n;suono(523,659,587);messaggio(prontaV(S,q)?`${ABITANTI[q].n} revient te remercier !`:`${ABITANTI[q].n} t'attend ${DOVE_V[ZONA_V[q]]} !`,()=>vaiVis());salva()}}}
 const qui=quiV(zona);b.hidden=!qui;if(qui){const [x,y]=postoV(V.q),s=scala(),h=V.q==2?27:32;Object.assign(b.style,{left:(x+2)*s+'px',top:(y-h-(vuoleV(zona)?13:0))*s+'px',width:21*s+'px',height:(h+(vuoleV(zona)?13:0))*s+'px'});const a=ABITANTI[V.q].n+" est là : touche pour parler";if(b.ariaLabel!=a)b.ariaLabel=a}}
function parteV(dillo){const V=S.vis,i=V.q;if(i<0)return;V.u=i;V.q=-1;V.resta=0;V.t=caso(...PAUSA_V);if(dillo)messaggio(`${ABITANTI[i].n} doit partir, mais reviendra !`);salva()}
function vaiVis(){const V=S.vis;if(V.q<0){amiciV();return}const z=ZONA_V[V.q];if(zona!=z)cambia(z);visita()}
$('bvis').onclick=()=>{suono(523,659);visita()};
function visitatore(g,T,z){if(!quiV(z))return;const i=S.vis.q,[x,y]=postoV(i),q=calmo?1:Math.min(1,(T-natoV)/600),b=calmo?0:Math.floor(T/650)%2,o=img('abi'+i+b,()=>abitante(i,b)),su=calmo?0:Math.round(Math.sin(q*Math.PI)*5);
 g.fillStyle='rgba(43,28,16,.22)';g.fillRect(x+4,y-1,17,2);g.globalAlpha=q;g.drawImage(o,x,y-o.height-su);if(vuoleV(z)&&!scatto){const k=prontaV(S,i)?0:1;g.drawImage(img('fuV'+k,()=>fumettoV(k)),x+(i==3?18:5),y-o.height-(i==3?-2:14)+(calmo?0:Math.round(Math.sin(T/320))))}g.globalAlpha=1}
// ---------- la finestra della visita
const cuoriV=n=>{const e=el('div','vcuori');for(let i=0;i<CUORI_V;i++)e.append(icona(cuoreV(i<n)));e.setAttribute('role','img');e.ariaLabel=`${n} cœurs sur ${CUORI_V}`;return e};
const testaV=(x,i,n)=>{const s=icona(scenaV(i,fase())),t=el('div','vchi');s.className='vscena';t.append(el('b','',ABITANTI[i].n),cuoriV(n));x.append(s,t)};
const figuraV=k=>({o:()=>crop(0,2),s:()=>pesce(0),p:()=>UOVO(0),f:()=>frutta(4),ro:()=>figuraP('o',1,2),rs:()=>figuraP('s',1,2),rp:()=>figuraP('p',0,2),rf:()=>figuraP('f',4,2),rar:()=>figuraP('o',2,3),volo:()=>pesce(1),gig:()=>pesce(4),oro:()=>UOVO(5),miele:()=>MIELE_V(),cocc:()=>cuoreV(),sorp:()=>GEMMA})[k]();
const MIELE_V=()=>new Px(12,13).map(['.kkkkkkkk.','.kKKKKKKk.','..wwwwww..','.yYyyyyyo.','yYyyyyyyoo','yYywwwwyoo','yyywoowyoo','yyywwwwyoo','yyyyyyyyoo','.yyyyyyoo.'],{k:'#a56a38',K:'#c98a50',w:'#fff6da',y:'#ffb52e',Y:'#ffe08a',o:'#d98414'},1,1).outline();
function visita(){const V=S.vis,i=V.q;if(i<0)return;const A=ABITANTI[i],Q=chiestaV(S,i),fatta=prontaV(S,i);if(Q&&V.b[i]==null)V.b[i]=CONTI_V[Q[0]](S);V.vi=1;if(fatta)V.ok[i]=1;salva();
 apri(fatta?"Merci !":Q?"Une visite !":"Quel plaisir de te voir !",x=>{$('foglio').className='visita';testaV(x,i,V.c[i]);x.append(el('p','vdice',Q?Q[fatta?4:3]:SALUTI_V[i]));
  if(Q){const r=el('div','vfare'+(fatta?' fatto':'')),n=el('b'),bi=el('i'),ba=el('div','barra');ba.append(bi);r.append(icona(figuraV(Q[0])),el('span','',Q[2]),n,ba);x.append(r);righeF.push(()=>{if(V.q!=i||V.b[i]==null)return;const v=fattiV(S,i);testo(n,`${v} / ${Q[1]}`);bi.style.width=v/Q[1]*100+'%';if(!fatta&&v>=Q[1]&&!r.dataset.via){r.dataset.via=1;setTimeout(()=>{if(inVis()&&V.q==i)visita()},0)}})}
  const p=el('div','vpremio'),w=el('span');p.append(el('small','',Q?"Pour te remercier":"Un petit cadeau"),w);if(Q)w.append(icona(cuoreV()),el('b','','+1'));w.append(icona(GEMMA),el('b','',Q?GEMME_V+'':'1'));x.append(p);
  if(Q&&!fatta){bot(x,"Je m'en occupe !",()=>$('foglio').close(),'compra largo');x.append(el('p','vnota',"Rien ne presse : ce que tu fais compte même après son départ, et tu continues à son retour."))}
  else bot(x,Q?"Avec plaisir !":"Merci !",b=>{if(b.disabled||V.q!=i)return;b.disabled=true;graziaV(i,!!Q)},'compra largo')})}
function graziaV(i,Q){const V=S.vis;if(Q){V.c[i]++;V.b[i]=null;V.ok[i]=0;S.gemme+=GEMME_V}else S.gemme++;const fine=Q&&V.c[i]>=CUORI_V;if(fine)V.r[i]=1;parteV(false);salva(true);aggiorna();suono(523,659,784,1047,1319);
 if(fine){ricordoV(i);return}$('foglio').close();messaggio(Q?V.c[i]==CUORI_V-1?`${ABITANTI[i].n} : plus qu'un cœur !`:`Un cœur de plus avec ${ABITANTI[i].n} !`:`À bientôt, ${ABITANTI[i].n} !`,()=>amiciV());fluttua(40,scala()*70,'+'+(Q?GEMME_V:1),'gemma')}
function ricordoV(i){const [n,d]=RICORDI_V[i];apri("Amis pour toujours !",x=>{$('foglio').className='visita';testaV(x,i,CUORI_V);x.append(el('p','vdice',STORIE_V[i][4][4]));const r=el('div','vfare vric'),t=el('span');t.append(el('b','',n),el('small','',d));r.append(icona(RICORDO_V[i]()),t);x.append(r);
 bot(x,"Voir dans la ferme",()=>{$('foglio').close();cambia(ZONA_V[i]);luceV={i,t:Date.now()}},'compra largo');x.append(el('p','vnota',"Les souvenirs durent pour toujours, dans les fermes suivantes aussi. Tu peux les mettre ou les retirer depuis Décorer et la page Amis."))})}
// ---------- la cena con tutti gli amici: quando i cinque hanno cinque cuori. Ognuno dice una cosa, poi la foto ricordo. Si può rivedere da Amici
const CENA_V=[[1,"Le pain, c'est celui de papi, les légumes sont à toi : bon appétit !"],[0,"Mes onze petits-enfants réunis ne font pas une telle fête !"],[2,"Regardez toutes ces étoiles ! J'en garde une pour demain."],[3,"Vous avez vu ? Je me suis assis. Et cette fois, je ne me relève plus !"],[4,"Ce soir, l'auberge est fermée : on mange ici, tous ensemble."]],DETTO_V=3.6,INIZIO_V=2.2;
const tuttiV=()=>S.vis.c.every(q=>q>=CUORI_V),POSTI_CENA=[1,4,-1,0,2,3];
// la stessa scena serve per la finestra e per la foto. chi: l'amico che parla, -2 se fanno festa tutti
function disegnaCena(g,W,H,Y,t,chi){g.drawImage(img(`ce${W}.${H}.${Y}`,()=>sfondoCena(W,H,Y)),0,0);for(let i=0;i<22;i++){const v=calmo?.7:.5+.5*Math.sin(t*2+i*1.7);g.fillStyle=`rgba(255,250,225,${v})`;g.fillRect(rnd(i,51)*W|0,rnd(i,52)*(Y-90)|0,1,1)}
 for(const [a,b,y0,s] of [[5,W/2,Y-84,16],[W/2,W-6,Y-84,16]])for(let i=0;i<=40;i++){const q=i/40,x=Math.round(a+(b-a)*q),y=Math.round(y0+s*4*q*(1-q)*.8+(a==5?q:1-q)*-6);g.fillStyle='#1d1530';g.fillRect(x,y,1,1);if(i%5==2){const on=calmo||Math.sin(t*3+i+a)>-.6;g.fillStyle=on?'rgba(255,220,130,.22)':'rgba(0,0,0,0)';g.fillRect(x-2,y,5,5);g.fillStyle=on?['#ffd23f','#ff8a5c','#8fe3ff','#9be07a'][(i/5|0)%4]:'#6b5a4a';g.fillRect(x-1,y+1,3,3)}}
 const passo=(W-22)/6,su=k=>calmo||chi!=-2?0:Math.round(Math.abs(Math.sin(t*4+k))*3);POSTI_CENA.forEach((i,j)=>{const x=Math.round(11+passo*(j+.5)),o=i<0?img('cem',()=>man(2,0,'')):img('abi'+i+0,()=>abitante(i,0)),b=chi==i&&!calmo?Math.round(Math.abs(Math.sin(t*7))*2):su(j);g.drawImage(o,x-(i<0?14:12),Y-13-o.height-b);if(i>=0&&(chi==i||chi==-2))g.drawImage(img('fuV1',()=>fumettoV(1)),x-3,Y-13-o.height-b-14)});
 const T=img('cet'+W,()=>tavolaC(W));g.drawImage(T,6,Y-35);const lu=calmo?.16:.14+.03*Math.sin(t*5);for(const r of [20,13,7]){g.fillStyle=`rgba(255,205,100,${lu*.6})`;g.fillRect(W/2-r-2|0,Y-26-r*.7|0,r*2+1,r*1.4|0)}
 [['f3',()=>animale('racc','fermo'),.13,1],['f0',()=>animale('semi','fermo'),.31,4],['f2',()=>gallina(0),.52,2],['f4',()=>animaleSt('rana','fermo'),.72,3],['f5',()=>animaleFr('scoia','fermo'),.88,5]].forEach(([n,f,q,d])=>{const o=img('fi'+n,f);g.drawImage(o,Math.round(W*q-o.width/2),Y+10-o.height-su(d))})}
let cen=null;
function cena(){S.vis.cena=1;S.spi.ce=2;salva(true);const F=$('finale');$('fintit').textContent="Un dîner tous ensemble";$('finsu').textContent='';$('finok').textContent="Prends la photo souvenir";$('cfin').ariaLabel="Le dîner à la ferme avec tous les amis autour de la table";F.className='cena';if($('foglio').open)$('foglio').close();F.showModal();cen={t:performance.now(),n:-1};girC()}
function girC(){const F=cen;if(!F||!$('finale').open){cen=null;return}const c=$('cfin'),t=(performance.now()-F.t)/1000,k=Math.max(2,Math.ceil(c.clientWidth*(devicePixelRatio||1)/LF)),H=Math.round(LF*c.clientHeight/c.clientWidth);if(c.width!=LF*k||c.height!=H*k){c.width=LF*k;c.height=H*k}
 const g=c.getContext('2d');g.setTransform(k,0,0,k,0,0);g.imageSmoothingEnabled=false;const n=Math.floor((t-INIZIO_V)/DETTO_V),fine=n>=CENA_V.length,chi=fine?-2:n>=0?CENA_V[n][0]:-1;disegnaCena(g,LF,H,H-Math.ceil(84*LF/c.clientWidth)-12,t,chi);
 if(n!=F.n&&n<=CENA_V.length){F.n=n;const s=$('finsu');if(n>=0&&!fine){s.replaceChildren(el('b','',ABITANTI[chi].n),el('span','',CENA_V[n][1]));suono([392,440,494,523,587][n],[523,554,659,698,784][n])}else if(fine){s.replaceChildren(el('span','',`Tout le monde à ta table, ${S.name}. Cette soirée restera toujours.`));suono(523,659,784,1047,1319)}}
 if(t<.8){g.fillStyle=`rgba(8,12,36,${1-t/.8})`;g.fillRect(0,0,LF,H)}classe($('finale'),'cena'+(fine?' fatto':''));calmo?setTimeout(girC,300):requestAnimationFrame(girC)}
// la foto: la stessa tavola, con tutti in festa
function fotoCena(){const c=el('canvas'),g=c.getContext('2d');c.width=144*7;c.height=135*7;g.setTransform(7,0,0,7,0,0);g.imageSmoothingEnabled=false;disegnaCena(g,144,135,122,1.2,-2);return c}
// ---------- la pagina degli amici
const levaV=i=>{S.vis.r[i]=S.vis.r[i]==1?2:1;suono(440,554);salva(true)};
function amiciV(){apri("Amis",x=>{$('foglio').className='visita';const V=S.vis,ord=[1,4,0,3,2];
 for(const i of ord){const e=el('div','vamico'),d=el('div'),s=el('small'),noto=V.c[i]||V.b[i]!=null,z=ZONA_V[i],r=el(V.r[i]?'button':'div','vtile'+(V.r[i]?' si':'')),st=el('small');d.append(el('b','',noto?ABITANTI[i].n:"Qui est-ce ?"),cuoriV(V.c[i]),s);r.append(icona(RICORDO_V[i]()));if(V.r[i])r.append(st);e.append(icona(abitante(i)),d,r);x.append(e);
  if(V.r[i])r.onclick=()=>{levaV(i);rinfresca()};else r.setAttribute('aria-hidden','true');
  righeF.push(()=>{const Q=chiestaV(S,i),qui=V.q==i;classe(e,'vamico'+(qui?' ora':'')+(noto?'':' no'));
   testo(s,prontaV(S,i)?qui?"T'attend pour te remercier !":"Reviendra te remercier":noto&&Q&&V.b[i]!=null?`${Q[2]} : ${fattiV(S,i)} sur ${Q[1]}`:qui?`Maintenant ${DOVE_V[z]}`:!ciV(S,i)?`Visite ${PASSA_V[z]}, quand tu l'auras`:`Visite ${PASSA_V[z]}`);
   if(V.r[i]){testo(st,V.r[i]==1?"Exposé":"Rangé");classe(r,'vtile si'+(V.r[i]==1?'':' via'));r.ariaLabel=`${RICORDI_V[i][0]}: ${V.r[i]==1?"exposé, touche pour ranger":"rangé, touche pour exposer"}`}})}
 if(tuttiV()){const b=el('button','vaidec'+(V.cena?'':' nuovo')),t=el('span');t.append(el('b','',"Un dîner tous ensemble"),el('small','',V.cena?"Revoir la soirée et la photo":"On t'attend à table !"));b.append(icona(PANE_V()),t,el('i','',V.cena?"Revoir":"Y aller"));b.onclick=cena;x.append(b)}
 x.append(el('p','vnota',"À chaque cœur, ils te racontent un bout de leur histoire. Au cinquième, ils te laissent un souvenir pour la ferme."))})}
// nelle decorazioni di ogni zona, il ricordo che le appartiene
function decoV(W,z){const i=ZONA_V.indexOf(z);if(i<0||!S.vis.r[i])return;const h=pagina2("Le souvenir",ABITANTI[i].n),b=el('button','vleva'),t=el('span'),k=el('i');t.append(el('b','',RICORDI_V[i][0]),el('small','',RICORDI_V[i][1]));b.append(icona(RICORDO_V[i]()),t,k);b.onclick=()=>{levaV(i);rinfresca()};righeF.push(()=>{testo(k,S.vis.r[i]==1?"Exposé":"Mettre ici");classe(b,'vleva'+(S.vis.r[i]==1?' si':''))});{const e=el('div');e.append(b);W.append(h,e)}}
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
const COLORI_C={carta:{n:"Crème",f:'#fff8e8',b:'#e2cfa3',t:'#5b3a1e',v:'#b52c16',s:'#9a7b4e'},legno:{n:"Bois",f:'#6b4224',b:'#8f5e35',t:'#fff3d2',v:'#ffd23f',s:'#d9b98a'},notte:{n:"Nuit",f:'#17235a',b:'#33458f',t:'#fff6e0',v:'#ffd23f',s:'#9fb0ea'}};
const LUOGHI_C={orto:["Le potager",0],stagno:["L'étang",36],pollaio:["Le poulailler",32],frutteto:["Le verger",42],osservatorio:["L'observatoire",16],cena:["Le dîner",0]}; // da che altezza della scena parte la foto
const zoneC=()=>Object.keys(LUOGHI_C).filter(z=>z=='orto'||(z=='cena'?S.vis.cena:{stagno:haStagno,pollaio:haPollaio,frutteto:haFrutteto,osservatorio:haOss}[z](S)&&S[{stagno:'st',pollaio:'po',frutteto:'fr',osservatorio:'oss'}[z]].visto));
// la scena si disegna una volta in più, senza tempi, fumetti e sorprese; un attimo dopo la tela torna quella di prima
function scatta(z){if(z=='cena')return fotoCena();const qui=zona,c=el('canvas');zona=z;scatto=qui==z?1:2;try{disegna();c.width=144*7;c.height=135*7;c.getContext('2d').drawImage(cv,0,LUOGHI_C[z][1]*7,144*7,135*7,0,0,144*7,135*7)}finally{zona=qui;scatto=0;disegna()}return c}
function componi(foto,cor){const U=7,c=el('canvas');c.width=160*U;c.height=200*U;const g=c.getContext('2d'),C=COLORI_C[cor],q=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x*U,y*U,w*U,h*U)},F=s=>g.font=s+'px "Jersey 10",sans-serif';g.imageSmoothingEnabled=false;q(0,0,160,200,C.f);q(7,8,146,137,C.b);g.drawImage(foto,8*U,9*U);
 const V=[[house(12),S.runs],[STELLA,S.oss.n],[cuoreV(),somma(S.vis.c)]].filter(v=>v[1]>0),t=`Ferme ${deN(S.name)}`,y=V.length?160:166;g.textBaseline='middle';g.textAlign='center';let s=118;F(s);while(g.measureText(t).width>142*U)F(s-=4);g.fillStyle=C.t;g.fillText(t,80*U,y*U);
 F(66);g.fillStyle=C.v;const L=V.map(([o,n])=>{const z=11/Math.max(o.w,o.h);return{o,n:num(n),z,w:o.w*z+3+g.measureText(num(n)).width/U}});let x=80-(L.reduce((a,v)=>a+v.w,0)+13*(L.length-1))/2;g.textAlign='left';for(const v of L){const i=v.o.img();g.drawImage(i,x*U,(175-i.height*v.z/2)*U,i.width*v.z*U,i.height*v.z*U);g.fillText(v.n,(x+v.o.w*v.z+3)*U,175.6*U);x+=v.w+13}
 g.textAlign='center';F(50);g.fillStyle=C.s;g.fillText("De l'étable aux étoiles",80*U,(V.length?190:182)*U);return c}
const ICONA_C=()=>new Px(15,14).map(['wwwwwwwwwwwww','wbbbbbbbbbyyw','wbbbbbbbbbyyw','wbbrrrbbbbbbw','wbrrrrrbbbggw','wgwwkwwgggggw','wgwwkwwgggggw','wgggggggggggw','wwwwwwwwwwwww','wwkkkkkkkkkww','wwwwwwwwwwwww'],{w:'#fffdf6',b:'#7cc4f0',y:'#ffd23f',g:'#6cc244',r:'#d9452f',k:'#8a5a30'},1,1).outline();
let urlC=null;
function cartolina(){let blob=null,giro=0;const Z=zoneC();if(!Z.includes(scelta.luogo))scelta.luogo=Z.includes(zona)?zona:'orto';scelta.cor??='carta';let foto=scatta(scelta.luogo);
 apri("Carte postale",x=>{$('foglio').className='carto';const im=el('img','cfoto'),lu=el('div','criga'),co=el('div','criga'),ta=el('div','ctasti'),no=el('p','cnota');im.width=1120;im.height=1400;x.append(im);
  const fai=()=>{const q=++giro;const c=componi(foto,scelta.cor);im.alt=`Carte postale : la ferme ${deN(S.name)}, ${LUOGHI_C[scelta.luogo][0].toLowerCase()}`;blob=null;c.toBlob(b=>{if(q!=giro||!b)return;blob=b;if(urlC)URL.revokeObjectURL(urlC);im.src=urlC=URL.createObjectURL(b)},'image/png')};
  const gruppo=(w,nome,L,k,crea,dopo)=>{const d=el('div');d.setAttribute('role','group');d.ariaLabel=nome;w.append(el('b','',nome),d);for(const v of L){const b=el('button');crea(b,v);b.onclick=()=>{if(scelta[k]==v)return;scelta[k]=v;suono(440);dopo?.();fai();rinfresca()};righeF.push(()=>{const si=scelta[k]==v;classe(b,si?'si':'');b.setAttribute('aria-pressed',si)});d.append(b)}x.append(w)};
  if(Z.length>1)gruppo(lu,"Lieu",Z,'luogo',(b,z)=>{b.append(icona(z=='cena'?PANE_V():FIGURE_Z[z]()));b.ariaLabel=LUOGHI_C[z][0]},()=>{foto=scatta(scelta.luogo)});
  gruppo(co,"Cadre",Object.keys(COLORI_C),'cor',(b,c)=>{b.style.background=COLORI_C[c].f;b.ariaLabel=COLORI_C[c].n});co.classList.add('colori');
  const detto=(b,t)=>{const p=b.dataset.t??=b.textContent;b.textContent=t;clearTimeout(b.tm);b.tm=setTimeout(()=>b.textContent=p,2200)},file=()=>new File([blob],'ma-ferme.png',{type:'image/png'});
  const salvaB=el('button','neutro',"Enregistrer"),manda=el('button','compra',"Envoyer aux amis");ta.append(salvaB);x.append(ta,no);let scarica=null;
  const mostra=()=>{const m=manda.isConnected;salvaB.hidden=!scarica;salvaB.className=m?'neutro':'compra';classe(ta,'ctasti'+(m?' doppi':''));ta.hidden=!scarica&&!m;no.hidden=!!scarica||m;testo(no,"Maintiens le doigt sur l'image pour l'enregistrer ou l'envoyer.")};
  if(window.claude?.use)claude.use('downloads').then(d=>{if(d){scarica=b=>d.save({filename:'ma-ferme.png',data:b});if(salvaB.isConnected)mostra()}}).catch(()=>{});
  else scarica=async b=>{const a=el('a');a.href=URL.createObjectURL(b);a.download='ma-ferme.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3e4)};
  if(!window.claude?.use)try{if(navigator.canShare?.({files:[new File([new Blob(['x'],{type:'image/png'})],'a.png',{type:'image/png'})]}))ta.append(manda)}catch{}
  mostra();
  salvaB.onclick=async()=>{if(!blob||!scarica)return;try{await scarica(blob);suono(659,880);detto(salvaB,"Enregistrée !")}catch{detto(salvaB,"Non enregistrée")}};
  manda.onclick=async()=>{if(!blob)return;try{await navigator.share({files:[file()]});suono(659,880)}catch(e){if(e?.name!='AbortError')detto(manda,"Impossible ici : enregistre-la")}};
  fai();document.fonts?.load('66px "Jersey 10"').then(()=>{if(im.isConnected)fai()}).catch(()=>{})})}

// ========== DECORAZIONI: si aprono dal vaso di fiori sul campo e dalle finestre Casa, Stagno e Pollaio ==========
const tettiD=['blu','verde','viola'],chiaviD=z=>[...POSTI_D[z].flatMap(p=>Object.keys(p[2])),...(z=='orto'?tettiD:[])];
// novità: quelle che ora puoi comprare e non hai ancora visto nella loro scheda
const nuoveD=z=>{const D=S.dec;D.viste||=[];return chiaviD(z).filter(k=>!D.mie.includes(k)&&!D.viste.includes(k)&&S.coins>=DECORAZIONI[k].c)};
const zoneD=()=>['orto',...(haStagno(S)?['stagno']:[]),...(haPollaio(S)?['pollaio']:[]),...(haFrutteto(S)?['frutteto']:[])],tutteD=()=>zoneD().some(z=>nuoveD(z).length);
$('bdeco').append(icona(VASO));$('bdeco').onclick=()=>{suono(440,554);decorazioni(zona)};
function passoDec(){const D=S.dec,P=D.posti,largo=S.house>11,carro=largo&&(S.car.resta>0||viaggioM<0&&Date.now()+viaggioM<2300),k=JSON.stringify([P,D.tetto,largo,carro,S.house<2]),bd=$('bdeco');bd.hidden=!D.visto||!!prova||S.guida;if(!bd.hidden){const n=tutteD();classe(bd,n?'nuovo':'');const a="Décorations"+(n?" : tu peux en acheter une nouvelle":'');if(bd.ariaLabel!=a)bd.ariaLabel=a}
 if(k!=decF){decF=k;TET=D.tetto;SGOMBRO.orto=carro?false:largo?!P['orto-alberi']&&!P['orto-casa']&&[121,0,1]:!P['orto-casa']&&P['orto-alberi']!='fieno'&&(S.house>1||!P['orto-alberi'])&&[S.house<2?82:74,0,1];SGOMBRO.riva=!P['stagno-riva'];SGOMBRO.stagno=!P['stagno-dietro'];SGOMBRO.pollaio=!P['pollaio-recinto'];SGOMBRO.frutteto=!P['frutteto-muretto'];svuota()}
 if(D.visto||prova||S.guida||!haDec(S)||!S.met.visto&&!fermoMet||!libero()||ev||!calmaN())return;
 respiro(60);D.visto=true;salva(true);suono(392,523,659,784);novita({titolo:"Décorations !",foto:[[figD('fontana'),3],[VASO,3],[figD('nano'),3]],cosa:"Embellis ta ferme !",info:"Achète des objets à exposer : ils sont à toi pour toujours et chacun augmente la valeur de tout de 1%. Touche le pot de fleurs, dans le tiroir du tableau.",tasto:"Voir les décorations",fai:()=>decorazioni('orto')})}
// il pulsante dentro alle finestre Casa, Stagno e Pollaio
function vaiDec(x,z){if(!S.dec.visto)return;const b=el('button','vaidec'+(nuoveD(z).length?' nuovo':'')),t=el('span');t.append(el('b','',"Décorations"),el('small','',`${bellezza(S)} sur ${TOT_DEC}, tout vaut +${bellezza(S)}%`));b.append(icona(VASO),t,el('i','',"Ouvrir"));b.onclick=()=>{suono(440,554);decorazioni(z)};x.append(b)}
// la zona in piccolo, con quello che è in mostra
function quadroD(c,z){const g=c.getContext('2d'),f=fase(),y0=z=='orto'?22:44,T=Date.now();c.width=144;c.height=z=='orto'?86:148+PRATO;g.drawImage(cieloD(f),0,0);g.translate(0,-y0);
 if(z=='orto'){g.drawImage(img(`bg${f}`,()=>sfondo(f,122+6*23+4)),0,-TAGLIO);decora(g,z,T,'collina');g.drawImage(img('h'+S.house,()=>house(S.house)),4,40-TAGLIO)}
 else if(z=='frutteto')g.drawImage(img('vf'+f+S.fr.alberi.length+S.fr.sel,()=>frutteto(S.fr.alberi.length,f)),0,0);else{const n=(z=='stagno'?S.st.canne:S.po.nidi).length;g.drawImage(z=='stagno'?img('bgst'+f+n,()=>sfondoStagno(f,n)):img('bgpo'+f+n,()=>sfondoPollaio(f,n)),0,0)}decora(g,z,T)}
const cieloD=f=>img('cid'+f,()=>cielo(CIELO_S[STG]||CIELO[f]));
const NOMI_P={casa:"Maison",alberi:"Arbres",collina:"Colline",cima:"Toit",tetto:"Couleur",riva:"Rive",dietro:"Derrière",aia:"Cour",recinto:"Clôture",prato:"Pré",muretto:"Muret"};
function decorazioni(z){const Z=[['orto',"Potager",crop(1,2)],...(haStagno(S)?[['stagno',"Étang",pesce(1)]]:[]),...(haPollaio(S)?[['pollaio',"Poulailler",gallina(0)]]:[]),...(haFrutteto(S)?[['frutteto',"Verger",frutta(4)]]:[])],D=S.dec;scelta.deco=Math.max(0,Z.findIndex(q=>q[0]==z));
 apri("Décorations",x=>{const B=schede(x,'deco',Z.map(([k,n,p])=>['d'+k,n,p,()=>nuoveD(k).length]));$('foglio').classList.add('deco');Z.forEach(([z],i)=>{const b=B[i],q=el('div','dvista'),t=el('div','dtot'),n=el('b'),pc=el('strong'),c=el('canvas','quadrod'),W=el('div','dgruppi'),te=el('div','dtesta'),po=el('div','dposti'),ba=el('div','barra'),bi=el('i');c.width=144;c.height=z=='orto'?86:148+PRATO;ba.append(bi);t.append(icona(VASO),n,el('small','','décorations'),ba,pc,el('small','',"sur tout"));c.setAttribute('role','img');c.ariaLabel="La zone avec les décorations exposées";q.append(c,t);te.append(q,po);b.append(te,W);
  righeF.push(()=>{testo(n,`${bellezza(S)} / ${TOT_DEC}`);testo(pc,`+${bellezza(S)}%`);bi.style.width=bellezza(S)/TOT_DEC*100+'%';if(!b.hidden){quadroD(c,z);const v=nuoveD(z);if(v.length){for(const k of v)b.querySelector(`[data-k="${k}"]`)?.classList.add('fresca');D.viste.push(...v)}}});
  const sezione=(posto,titolo,chiavi,messa,metti)=>{const se=el('section','q'+chiavi.length),h=pagina2(titolo,''),w=el('div','dg');se.append(h,w);W.append(se);
   // un riquadro per posto, sotto alla scena: dice cosa c'è e porta alla sua sezione
   const pb=el('button','dposto'),pi=el('span','dico');pb.append(pi,el('span','',NOMI_P[posto]));po.append(pb);pb.onclick=()=>{suono(440);W.scrollTo({top:se.offsetTop-W.offsetTop,behavior:calmo?'auto':'smooth'})};
   righeF.push(()=>{const m=messa()||'',q=chiavi.filter(k=>!DECORAZIONI[k]||D.mie.includes(k)).length;testo(h.lastChild,`${q} / ${chiavi.length}`);if(pb.dataset.m!=m||!pb.ariaLabel){pb.dataset.m=m;pi.replaceChildren(...(m?[icona(figD(m))]:[]));classe(pb,'dposto'+(m?' piena':''));pb.ariaLabel=`${titolo}: ${m?DECORAZIONI[m]?.n||"Rouge":'vide'}`}});for(const k of chiavi){const o=DECORAZIONI[k],e=el('button'),s=el('span','dp');e.dataset.k=k;e.append(icona(figD(k)),el('b','',o?o.n:"Rouge"),s);w.append(e);
   const mia=()=>!o||D.mie.includes(k);righeF.push(()=>{const m=mia(),su=messa()==k;classe(e,(su?'messa':m?'mia':S.coins>=o.c?'':'caro')+(!m&&e.classList.contains('fresca')?' fresca':''));const pre=!m&&(o.da||o.sf);testo(s,su?"Exposé":m?"Mettre ici":pre?o.sf?`Défi : ${SFIDE[o.sf].n}`:`Dès le prestige ${o.da}`:num(o.c));classe(s,'dp'+(m?'':pre?' dda':' dcosto'));const a=(o?o.n:"Rouge")+(su?", exposé":m?", mettre ici":pre?o.sf?` : se gagne avec le défi ${SFIDE[o.sf].n}`:` : dès le prestige ${o.da}`:`, coûte ${monT(o.c)}`);if(e.ariaLabel!=a)e.ariaLabel=a});
   e.onclick=()=>{if(!mia()){if(!paga(o.c)){suono(160);e.classList.remove('no');void e.offsetWidth;e.classList.add('no');return}D.mie.push(k);metti(k);suono(523,659,784,1047)}else{metti(messa()==k?null:k);suono(440,554)}passoDec();salva(true);aggiorna()}}};
  for(const [p,titolo,L] of POSTI_D[z])sezione(p,titolo,Object.keys(L).sort((a,b)=>DECORAZIONI[a].c-DECORAZIONI[b].c),()=>D.posti[z+'-'+p],k=>{if(k)D.posti[z+'-'+p]=k;else delete D.posti[z+'-'+p]});
  if(z=='orto'){sezione('tetto',"Couleur du toit",['rosso','blu','verde','viola'],()=>D.tetto,k=>{D.tetto=k||'rosso'});if(S.house<8)W.append(el('p','sugg',"La couleur se voit dès la réparation 8, quand le toit est neuf."))}
  decoV(W,z);W.append(el('p','sugg',"Chaque décoration achetée augmente la valeur de tout de 1%, pour toujours, même rangée. Touche les tiennes pour les mettre ou les retirer."))
 })})}

// ========== PREMIO GIORNALIERO: si apre da solo quando si torna; il pacchetto accanto alla bacheca lo riapre quando si vuole ==========
// ---------- fiera del paese
let spostaF=0,attesaF=0,dettoF=0;
const oraF=()=>Date.now()+spostaF,parteF=(w,q=sabato(oraF()))=>q.w==w?Math.max(0,Math.min(1,(oraF()-q.da)/(q.a-q.da))):1;
const mancaF=ms=>{const m=Math.max(1,Math.ceil(ms/6e4)),g=Math.floor(m/1440),h=Math.floor(m%1440/60);return g?`${g} ${g==1?'jour':'jours'}${h?` et ${h} ${h==1?'heure':'heures'}`:''}`:h?`${h} h ${m%60} min`:`${m} min`};
function puntiF(z,c,n,mano){contaFes(z,c,n);const f=S.fie;if(!f.w||!GARE[f.t].z.includes(z)||f.t=='mani'&&!mano)return;adattaF(S);f.p+=f.t=='mani'?c>5?MANI_MUT:1:puntiM(z,c)*n;
 const o=postoF(f.w,f.r,f.p,parteF(f.w));if(o<f.b){const chi=avversari(f.w,f.r,parteF(f.w)).filter(a=>a.p<f.p).sort((a,b)=>b.p-a.p)[0];f.b=o;if(chi&&Math.abs(Date.now()-dettoF)>4e4){dettoF=Date.now();messaggio(`Foire : tu dépasses ${ABITANTI[chi.v].n} ! Tu es maintenant n° ${o}.`,fiera)}}}
function finisciF(){const f=S.fie;if(f.pre)ritiraF();if(f.p>0){f.pre={w:f.w,t:f.t,r:f.r,p:f.p,posto:postoF(f.w,f.r,f.p)};messaggio("La foire est finie : regarde le classement !",fiera)}f.u=f.w;f.w=0;f.p=0;f.b=5;salva(true)}
function ritiraF(){const f=S.fie,q=f.pre;if(!q)return;f.pre=null;S.gemme+=PREMI_F[q.posto-1];if(q.posto<4){f.n[q.posto-1]++;f.coppe[q.t]=Math.min(f.coppe[q.t]||9,q.posto)}salva(true)}
function passoFiera(){adattaF(S);const f=S.fie,b=$('bfiera'),q=sabato(oraF()),aperta=oraF()>=q.da;
 if(haFiera(S)&&!S.guida){if(f.u>q.w)f.u=q.w;if(f.w&&(f.w!=q.w||!aperta))finisciF();
  if(aperta&&!f.w&&q.w>f.u){if(!f.visto&&(!libero()||ev||!calmaN()))return;if(!f.visto)respiro(60);f.w=q.w;f.t=garaDi(S,q.w);f.r=ritmoF(S,f.t);f.p=0;f.b=5;
   if(!f.visto){f.visto=true;suono(392,523,659,784);novita({titolo:"C'est la foire !",foto:[[COPPA(1),3],[TENDA,5],[COPPA(0),3]],cosa:GARE[f.t].n,info:`${GARE[f.t].d}. Tu as jusqu'à dimanche soir pour battre les autres habitants et gagner des coupes et des diamants.`,tasto:"Voir le concours",fai:fiera})}else messaggio(`La foire est de retour : ${GARE[f.t].n} !`,fiera);salva(true)}
  if(f.w)f.b=Math.max(f.b,postoF(f.w,f.r,f.p,parteF(f.w)))}
 const vedi=!S.guida&&haFiera(S),nuova=f.w?f.vi!=f.w:!f.ap,po=f.w&&!nuova?postoF(f.w,f.r,f.p,parteF(f.w)):0,k=[vedi,f.pre?1:0,nuova,po]+'';if(b.dataset.k==k)return;b.dataset.k=k;b.hidden=!vedi;
 classe(b,f.pre?'pronta':nuova?'nuovo':'');testo(b.lastElementChild,f.pre?'!':po?ordE(po):'');b.ariaLabel="Foire du village, le concours de la semaine"+(f.pre?" : il y a une récompense à prendre":po?` : tu es n° ${po}`:'')}
$('bfiera').append(icona(TENDA),el('span'));$('bfiera').onclick=()=>{suono(440,554);fiera()};
const FACCIA=(()=>{const m=man(1),o=new Px(18,14);for(let y=0;y<14;y++)for(let x=0;x<18;x++)o.set(x,y,m.get(x+5,y+1));return o})();
const ICONE_G={orto:()=>crop(2,2),pesca:()=>pesce(1),tutto:()=>house(12),uova:()=>UOVO(0),mani:()=>iconaPot('zappa')};
function fiera(){const f=S.fie;if(f.w)f.vi=f.w;f.ap=1;salva();const fi=f.pre,g=fi||(f.w?f:null);apri("Foire du village",x=>{$('foglio').className='fiera';
 const hero=el('div','fhero'),c=el('canvas'),fas=el('div','ffascia'),n=el('b'),d=el('small'),ch=el('span','ftempo');c.width=140;c.height=64;const G=c.getContext('2d');G.drawImage(img('fiera',pratoF),0,0);c.setAttribute('aria-hidden','true');hero.append(c);fas.append(n,d);hero.append(fas);x.append(hero);
 let q=sabato(oraF());if(!g&&oraF()>=q.da)q=sabato(q.a+864e5); // la gara di questa settimana è già finita
 if(fi){testo(n,fi.posto==1?"Tu as gagné la foire !":`N° ${fi.posto} à la foire !`);testo(d,GARE[fi.t].n);if(fi.posto<4){const k=icona(COPPA(fi.posto-1));k.className='fcoppa';hero.append(k)}}
 else if(g){testo(n,GARE[g.t].n);testo(d,GARE[g.t].d);hero.append(ch);righeF.push(()=>testo(ch,"Se termine dans "+mancaF(sabato(oraF()).a-oraF())))}
 else{const t=garaDi(S,q.w);testo(n,"Samedi : "+GARE[t].n);testo(d,GARE[t].d);hero.append(ch);righeF.push(()=>testo(ch,"Ouvre dans "+mancaF(q.da-oraF())))}
 // classifica: ogni riga ha il suo posto e il premio di quel posto
 const premio=(e,i)=>{e.textContent='';if(i<3)e.append(icona(COPPA(i)));e.append(el('b','',PREMI_F[i]+''),icona(GEMMA))};
 x.append(el('h3','pagina',fi?"Classement final":g?"Classement":"À gagner"));const box=el('div','fclass');x.append(box);
 if(g){const riga=(px,nome,io)=>{const r=el('div','friga'+(io?' io':'')),p=el('span','fposto'),m=el('div'),b=el('div','avanza'),i=el('i'),v=el('strong'),pr=el('span','fpremio');b.append(i);m.append(el('b','',nome),b);r.append(p,icona(px),m,v,pr);box.append(r);return{r,p,i,v,pr,io}};
  const A=avversari(g.w,g.r,1),R=[...A.map(a=>riga(volto(a.v),ABITANTI[a.v].n.replace(" de l'auberge",''))),riga(FACCIA,S.name,true)];
  righeF.push(()=>{const P=avversari(g.w,g.r,fi?1:parteF(g.w)).map(a=>a.p).concat(g.p),M=Math.max(1,...P),O=P.map((p,i)=>[p,i]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]);O.forEach(([p,i],o)=>{const e=R[i];testo(e.v,num(Math.floor(p)));const w=Math.round(p/M*100)+'%';if(e.i.style.width!=w)e.i.style.width=w;if(e.o!=o){e.o=o;e.r.style.order=o;e.p.textContent=ordE(o+1);premio(e.pr,o)}})})}
 else ["Première place","Deuxième place","Troisième place","Dès la quatrième"].forEach((t,i)=>{const r=el('div','friga vuota'),pr=el('span','fpremio');premio(pr,i);r.append(el('span','fposto',ordE(i+1)),el('b','',t),pr);box.append(r)});
 if(fi){const k=bot(x,"Prendre la récompense",()=>{ritiraF();suono(523,659,784,1047,1319);aggiorna();fiera()},'compra largo');k.append(el('b','',' +'+PREMI_F[fi.posto-1]),icona(GEMMA))}
 else if(g){x.append(el('h3','pagina',"Points par récolte"));if(g.t=='mani')x.append(el('p','fnota',`1 point par récolte${haIncroci(S)?`, ${MANI_MUT} si c'est une mutation`:''}. Seules tes propres récoltes comptent.`));else{const casella=(w,z,c)=>{const e=el('div');e.append(icona(figuraP(z,c)),el('b','',num(puntiM(z,c))));e.title=nomeP(z,c);w.append(e)},w=el('div','fpunti');for(const z of GARE[g.t].z)for(let c=0;c<ZONE[z].unl(S);c++)casella(w,z,c);x.append(w);
   if(haIncroci(S)){const m=el('div','fpunti fmut');for(const z of GARE[g.t].z)for(const k of mieM(S,z))if(apertaM(S,z,k))casella(m,z,6+k);x.append(el('h3','pagina',"Mutations : le plus de points"),m.children.length?m:el('p','fnota',"Débloque une mutation et cultive-la : elle vaut plus que tout autre produit."))}}
  x.append(el('p','fnota',"Les récoltes faites jeu ouvert comptent. Les autres marquent des points jusqu'à dimanche soir."))}
 const tot=f.n.reduce((a,b)=>a+b,0),h=el('h3','pagina',"Tes coupes");h.append(el('small','',tot?`${tot} ${tot==1?'gagnée':'gagnées'}`:"une par concours"));x.append(h);const M=el('div','fmensola');for(const t in GARE){const e=el('div'),o=f.coppe[t],k=icona(COPPA(o?o-1:1));if(!o)k.className='ombra';e.append(k,icona(ICONE_G[t]()),el('small','',GARE[t].c));e.title=GARE[t].n+(o?` : meilleure place ${o}`:" : à gagner");M.append(e)}x.append(M);
 // la gara comincia o finisce mentre la finestra è aperta
 const era=[f.w,!!f.pre]+'';righeF.push(()=>{if([f.w,!!f.pre]+''!=era&&!attesaF)attesaF=setTimeout(()=>{attesaF=0;if($('foglio').open&&$('foglio').classList.contains('fiera'))fiera()},0)})})}
$('bdono').append(icona(DONO),el('span'));$('bdono').onclick=()=>{suono(440,554);premioG()};
const giornoN=()=>{const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};
const donoPronto=()=>!prova&&!S.guida&&haDono(S)&&giornoN()>S.don.g;
let donoT=8; // secondi, dopo il ritorno, in cui la finestra può aprirsi da sola: poi non interrompe più
function passoDono(d){const o=giornoN();if(S.don.g>o)S.don.g=o; // orologio del telefono rimesso indietro: il prossimo regalo è domani
 const p=donoPronto(),b=$('bdono'),a="Cadeau du jour"+(p?" : il y a un cadeau à prendre":'');b.hidden=!!prova||S.guida||!haDono(S);classe(b,p?'pronta':'');testo(b.lastElementChild,p?'!':'');if(b.ariaLabel!=a)b.ariaLabel=a;if(!libero()||S.guida||prova)return;const prima=!S.don.n&&!S.don.v;donoT-=d;
 if(p&&!ev&&(prima?calmaN():donoT>0&&donoT<7.3)){donoT=0;S.don.v=1;if(S.runs||!prima)premioG();else{respiro(60);messaggio("Il y a un cadeau pour toi ! Touche ici.",premioG);msgT=Date.now()+12e3}}}
const fraDono=()=>{const d=new Date(),m=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1);return Math.max(1,(m-d)/1000)};
const FIG_DONI=['mucchio','tempo','mucchio','tempo','sacco','tempo','scrigno'];
function premioG(){apri("Cadeau du jour",x=>{$('foglio').className='dono';const preso=!donoPronto(),n=S.don.n,fatti=preso?n&&(n-1)%7+1:n%7,oggiI=preso?-1:fatti,carte=[],grande=preso?n%7:oggiI;
 const testoP=i=>[moneteDono(S,i)&&'+'+num(moneteDono(S,i)),DONI[i].x2&&`x2 pendant ${DONI[i].x2/60} min`].filter(Boolean);
 const eroe=el('div','dhero'+(preso?' domani':'')),et=el('b','dquando',preso?"Demain":"Aujourd'hui"),ed=el('div','dcosa');for(const s of testoP(grande))ed.append(el('b','',s));eroe.append(icona(figuraDono(FIG_DONI[grande])),et,ed);
 x.append(eroe,pagina2(preso?"Tu as déjà le cadeau du jour !":n?"Quel plaisir de te revoir !":"Un cadeau chaque jour",`${fatti}/7`));const gr=el('div','dgriglia');x.append(gr);
 DONI.forEach((q,i)=>{const c=el('div','dcarta'+(i<fatti?' preso':i==oggiI?' oggi':'')+(i==6?' grande':'')),t=el('div','dtesto');c.append(el('small','',i==oggiI?"Aujourd'hui":"Jour "+(i+1)),icona(figuraDono(FIG_DONI[i])),t);
  if(i<fatti)t.append(el('b','',"Pris"));else{const v=moneteDono(S,i);if(v)t.append(el('b','','+'+num(v)));if(q.x2)t.append(el('b','',`x2, ${q.x2/60} min`))}gr.append(c);carte.push(c)});
 const nota=el('p','nota'),pie=el('div','ppiede');x.append(pie);pie.append(nota);const k=bot(pie,preso?"Retour à la ferme":"Prendre le cadeau",()=>{if(preso||k.dataset.ok){$('foglio').close();return}if(!donoPronto())return;
  const q=DONI[oggiI],v=moneteDono(S,oggiI),c=eroe,mia=carte[oggiI];S.don={g:giornoN(),n:n+1,v:1};S.coins+=v;S.life+=v;S.doppio+=q.x2||0;k.dataset.ok=1;salva(true);aggiorna();if(v)monete();oggiI==6?suono(523,659,784,1047,1319,1568):suono(523,659,784,1047);
  c.className+=' aperta';testo(et,"C'est à toi !");mia.classList.replace('oggi','preso');mia.firstChild.textContent="Jour "+(oggiI+1);mia.lastChild.replaceChildren(el('b','',"Pris"));testo(x.querySelector('.pagina small'),`${oggiI+1}/7`);for(let j=0;j<(oggiI==6?18:10);j++){const m=icona(v?COIN:STELLA),a=j/(oggiI==6?18:10)*2*Math.PI;m.className='dvola';m.style.setProperty('--x',Math.cos(a)*(70+j%3*22)+'px');m.style.setProperty('--y',Math.sin(a)*(38+j%3*12)-22+'px');c.append(m)}
  testo(nota,v&&q.x2?`Tu as reçu ${monT(v)} et ${q.x2/60} minutes de gains doublés !`:v?`Tu as reçu ${monT(v)} !`:`Pendant ${q.x2/60} minutes, chaque vente vaut le double !`);nota.className='nota festa';k.textContent="Super !"},'compra largo');
 righeF.push(()=>{if(!k.dataset.ok)testo(nota,preso?`Le prochain arrive dans ${dur(fraDono())}.`:"Les récompenses grandissent avec ta ferme. Si tu sautes un jour, tu ne perds rien.")})})}

// ---------- quanto rende ogni zona: si conta quello che entra mentre si gioca, a fette di trenta secondi. Sta solo in memoria, il salvataggio non cambia
const FETTA=30,FETTE=20,CESTO_Z={o:'st',s:'st',p:'po',f:'fr'};let resa={s:null,da:0,f:[]},misurando=false;
const resaS=()=>{if(resa.s!=S)resa={s:S,da:S.gioco,f:[]};return resa};
const segnaV=(z,dito,v)=>{const R=resaS(),n=Math.floor(S.gioco/FETTA);let q=R.f.at(-1);if(q?.n!=n){R.f=R.f.filter(a=>a.n>n-FETTE);R.f.push(q={n,o:[0,0],s:[0,0],p:[0,0],f:[0,0]})}q[z][dito?0:1]+=v*(S.doppio>0?2:1)};
// una raccolta può farne partire altre: vale il conto della prima
const misura=(z,dito,f)=>(...a)=>{if(misurando)return f(...a);const s=S,k=CESTO_Z[z],c0=S[k].cesto,b=z=='o'?[...S.bag]:null;misurando=true;try{return f(...a)}finally{misurando=false;if(S==s){let v=S[k].cesto-c0;b?.forEach((n,c)=>{if(S.bag[c]!=n)v+=(S.bag[c]-n)*prezzo(S,c)*moltV('o',c)});if(v>0)segnaV(z,dito(a),v)}}};
{const m=a=>!!a[1],m0=a=>!!a[0],si=()=>true;raccogli=misura('o',m,raccogli);apreG=misura('o',m0,apreG);tira=misura('s',m,tira);prendiB=misura('s',si,prendiB);raccogliUova=misura('p',m,raccogliUova);prendiCov=misura('p',si,prendiCov);prendiFrutta=misura('f',m,prendiFrutta);prendiMiele=misura('f',m0,prendiMiele);scuotiCar=misura('f',si,scuotiCar)}
// monete al minuto: [dito, aiutanti] di una zona, e da quanti secondi si misura
const tempoM=()=>{const R=resaS(),n=Math.floor(S.gioco/FETTA);return S.gioco-Math.max(R.da,(n-FETTE+1)*FETTA)},alMin=z=>{const R=resaS(),n=Math.floor(S.gioco/FETTA),t=Math.max(FETTA,tempoM());return[0,1].map(i=>R.f.reduce((a,q)=>a+(q.n>n-FETTE?q[z][i]:0),0)/t*60)};
const zoneR=()=>LETTERE.filter(z=>ZONE[z].unl(S)>0),resaT=()=>zoneR().reduce((a,z)=>{const [d,h]=alMin(z);return a+d+h},0);
function schedaResa(x){const h=el('div','resat'),t=el('div'),n=el('b'),s=el('small');t.append(el('span','',"Pièces par minute"),n,s);h.append(icona(COIN),t);x.append(h);const L=el('div','resal'),l1=el('span','',"Au doigt"),l2=el('span','aiu',"Avec les aides");L.append(l1,l2);x.append(L);
 const C=zoneR().map(z=>{const e=el('div','resaz'),d=el('div'),b=el('b','',DATE_M[z][0]),v=el('strong'),ba=el('div','resab'),a=el('i'),i=el('i','aiu'),q=el('small'),o=el('small'),m=el('em','',"Rapporte plus");ba.append(a,i);b.append(m);d.append(b,v,ba,q,o);e.append(icona(DATE_M[z][1]()),d);x.append(e);return{z,e,v,a,i,q,o,m}});
 const f=el('p','resaf');x.append(f,el('p','sugg',"Compte les récoltes faites pendant que tu joues, raretés et coups de chance compris. Sans récompenses, cadeaux ni demandes."));
 righeF.push(()=>{const T=tempoM(),pronto=T>=FETTA,V=C.map(c=>alMin(c.z)),S1=V.map(([a,b])=>a+b),tot=S1.reduce((a,b)=>a+b,0),mx=Math.max(...S1);testo(n,pronto?num(Math.round(tot)):'...');testo(s,pronto?`Moyenne des dernières ${dur(Math.floor(T/60)*60||30)} de jeu`:"Mesure en cours : joue encore un peu");
  C.forEach((c,j)=>{const [d,h]=V[j],q=S1[j];testo(c.v,pronto?num(Math.round(q)):'...');c.a.style.width=mx?d/mx*100+'%':0;c.i.style.width=mx?h/mx*100+'%':0;c.m.hidden=C.length<2||!pronto||!q||q<mx;const pd=q?Math.round(d/q*100):0;testo(c.q,!pronto?'':!q?"Aucune récolte pendant ce temps":`Doigt ${pd}%, aides ${100-pd}%`);const via=ritmoVia(S,c.z)*valVia(S,c.z)*60;testo(c.o,via>0?`Jeu fermé : ${num(Math.round(via))} par minute`:"Jeu fermé : rien")});
  const k=S.house<12?costoCasa(S)-S.coins:0;testo(f,S.house>11?"La maison est complète : tu peux passer au prestige.":k<=0?"Tu peux déjà payer la prochaine réparation !":pronto&&tot>0?`Prochaine réparation : à ce rythme, dans ${dur(Math.max(1,k/tot*60))}`:`Prochaine réparation : il manque ${monT(k)}`)})}
// ---------- cosa fare adesso: i tre traguardi più vicini. Prima quelli già pronti, poi quelli a cui manca meno
const BERSAGLIO_I=()=>img0('bersa',()=>{const o=new Px(22,20);o.disc(9,11,8,'#e8463a');o.disc(9,11,6,'#fffaf0');o.disc(9,11,4,'#e8463a');o.disc(9,11,1,'#ffd23f');for(let i=0;i<9;i++)o.rect(10+i,10-i,2,1,'#8a5a30');o.rect(17,1,2,3,'#4aa3f0').rect(18,3,3,2,'#4aa3f0').rect(19,1,2,2,'#8cc8ff');return o.outline()});
const POSTO_OB=['o','s','p','','r','','o','s','p','s','s','p','','','','f','f','f'],vaiZ=z=>{$('foglio').close();cambia(ZONA_DI[z])},mostraP=(z,c)=>{const b=barre[z][c][0],s=b.parentElement;s.scrollLeft=b.offsetLeft-(s.clientWidth-b.offsetWidth)/2;if(!calmo){b.classList.remove('guardami');void b.offsetWidth;b.classList.add('guardami')}};
const COSTO_AMP={o:()=>S.plots.length<MAXZOLLE?costoZolla(S,S.plots.length):1/0,s:costoStagno,p:costoPollaio,f:()=>costoFrutteto()};
// ogni voce: px disegno, t titolo, v e q a che punto è e dove arriva, d cosa manca, fai dove porta
const ZONA_Q={s:'s',rs:'s',volo:'s',gig:'s',p:'p',rp:'p',oro:'p',f:'f',rf:'f',miele:'f'}; // richieste dei visitatori legate a una zona: se è chiusa non si propongono
function traguardiV(){const L=[],mon=(q,ok)=>()=>S.coins>=q?ok:`Il te manque ${monT(q-S.coins)}`,meglio=A=>{let m=null,k=-1;for(const a of A){const p=Math.min(1,a.v()/a.q);if(p>k){m=a;k=p}}if(m)L.push(m)};
 if(S.house<12){const q=costoCasa(S);L.push({px:house(S.house+1),t:RIPARAZIONI[S.house][0],v:()=>S.coins,q,d:mon(q,"Tu peux déjà payer cette réparation !"),fai:casa})}else L.push({px:iconaPot('seme'),t:"Prestige",v:()=>1,q:1,d:()=>"La maison est complète : on repart plus riche !",fai:()=>{scelta.prest=0;prestigio()}});
 meglio(zoneR().flatMap(z=>{const Z=ZONE[z],u=Z.unl(S),A=[];if(u<Z.lista.length){const q=sbloccoZ(S,Z.lista[u]);A.push({px:z=='p'?gallina(u):figuraP(z,u),t:`Débloque : ${Z.lista[u].n}`,v:()=>S.coins,q,d:mon(q,"Tu as déjà les pièces qu'il faut !"),fai:()=>{vaiZ(z);mostraP(z,u)}})}
  const q=COSTO_AMP[z]();if(q<1/0)A.push(z=='o'?{px:iconaPot('zappa'),t:"Une parcelle de plus",v:()=>S.coins,q,d:mon(q,"Tu peux déjà l'acheter !"),fai:()=>vaiZ(z)}:{px:DATE_M[z][1](),t:{s:"Agrandis l'étang",p:"Agrandis le poulailler",f:"Agrandis le verger"}[z],v:()=>S.coins,q,d:mon(q,"Tu peux déjà payer les travaux !"),fai:()=>{vaiZ(z);$('bcasa').click()}});return A}));
 if(haAlbum(S)&&S.alb.visto){const n=S.alb.nu.reduce((a,k)=>a+dovuti(S,k),0);if(n)L.push({px:GEMMA,t:"Diamants à récupérer",v:()=>1,q:1,d:()=>`Dans l'album, les nouveautés : ${n}`,fai:()=>apriAlbum(S.alb.nu.at(-1))});
  const zo=zoneR();meglio([...OBIETTIVI.flatMap((o,i)=>{const n=stelleO(S,i),z=POSTO_OB[i];if(n>2||z=='r'&&!haRichieste(S)||z&&z!='r'&&!zo.includes(z))return[];const q=o.q[n];return[{px:ICONE_OB[i](),t:`Étoile : ${o.n}`,v:()=>o.v(S),q,d:()=>`${o.d} : encore ${num(q-o.v(S))}`,ok:"Étoile gagnée !",fai:()=>{scelta.album=0;apriAlbum()}}]}),
   ...zo.flatMap(z=>ZONE[z].lista.flatMap((p,c)=>{const n=stelleA(S,z,c);if(c>=ZONE[z].unl(S)||n>2)return[];const q=sogliaA(z,c,n);return[{px:figuraP(z,c),t:`Étoile : ${nomeP(z,c)}`,v:()=>S.alb[z][c],q,d:()=>`À récolter : encore ${num(q-S.alb[z][c])}`,ok:"Étoile gagnée !",fai:()=>{vaiZ(z);mostraP(z,c)}}]}))])}
 if(haRichieste(S)&&S.mer.visto)meglio(S.mer.r.filter(r=>r?.p).map(r=>{const q=r.p.reduce((a,p)=>a+p.n,0),v=()=>r.p.reduce((a,p)=>a+Math.min(p.n,p.f),0);return{px:volto(r.v),t:`Demande de ${ABITANTI[r.v].n}`,v,q,d:()=>`À récolter : encore ${q-v()}`,ok:"C'est prêt : livre-la !",fai:richieste}}));
 {const o=attivaS();if(o&&o.e<2)L.push({px:o.e?STELLA:BANDIERA,t:o.e?"Défi gagné !":SFIDE[o.k].n,v:()=>o.e?1:parteS(o),q:1,d:()=>o.e?`${o.d} diamants t'attendent`:statoS(o),fai:sfida})}
 if(S.ram.v!=S.gold&&matureR())L.push({px:iconaPot('seme'),t:"Arbre d'or",v:()=>1,q:1,d:()=>"Tu as des graines à planter !",fai:()=>{scelta.prest=2;prestigio()}});
 if(haOss(S)&&S.oss.visto&&S.oss.n<6){const V=vociO(S),q=V.length;if(q)L.push({px:teleI(),t:"Observatoire : une nouvelle pièce",v:()=>vociO(S).reduce((a,o)=>a+Math.min(1,o.v/o.q),0),q,d:()=>{const o=vociO(S).sort((a,b)=>a.v/a.q-b.v/b.q)[0];return o?`${o.n} : ${num(o.v)} sur ${num(o.q)}`:''},ok:"Tu peux la construire !",fai:()=>{$('foglio').close();cambia('osservatorio')}})}
 if(haVis(S))meglio([0,1,2,3,4].flatMap(i=>{const Q=chiestaV(S,i),qui=S.vis.q==i;if(!Q||S.vis.b[i]==null||prontaV(S,i)&&!qui||!prontaV(S,i)&&ZONA_Q[Q[0]]&&!ZONE[ZONA_Q[Q[0]]].unl(S))return[];return[{px:abitante(i),t:`Pour ${ABITANTI[i].n}`,v:()=>fattiV(S,i),q:Q[1],d:()=>`${Q[2]} : ${fattiV(S,i)} sur ${Q[1]}`,ok:"T'attend pour te remercier !",fai:()=>qui?($('foglio').close(),vaiVis()):amiciV()}]}));
 const k=a=>{const p=a.v()/a.q;return p>=1?2:p};return L.sort((a,b)=>k(b)-k(a)).slice(0,3)}
function traguardi(){const L=traguardiV();apri("Que faire maintenant",x=>{$('foglio').className='trag';x.append(el('p','psub',"Tes objectifs les plus proches. Touches-en un pour y aller."));
 for(const o of L){const b=el('button','tragv'),d=el('span'),t=el('b','',o.t),s=el('small'),ba=el('span','barra'),i=el('em'),k=el('i','',"Y aller");ba.append(i);d.append(t,s,ba);b.append(icona(o.px),d,k);b.onclick=()=>{suono(440,554);o.fai()};x.append(b);
  righeF.push(()=>{const p=Math.max(0,Math.min(1,o.v()/o.q)),f=p>=1;testo(s,f&&o.ok||o.d());i.style.width=p*100+'%';classe(b,'tragv'+(f?' fatto':''))})}
 const r=el('button','vaidec'),t=el('span'),s=el('small');t.append(el('b','',"Ce que rapporte la ferme"),s);r.append(icona(COIN),t,el('i','',"Ouvrir"));r.onclick=()=>{suono(440,554);scelta.stat=1;statistiche()};righeF.push(()=>testo(s,tempoM()>=FETTA?`${num(Math.round(resaT()))} pièces par minute`:"Zone par zone, par minute"));x.append(r)})}
$('btrag').append(icona(BERSAGLIO_I()));$('btrag').onclick=()=>{suono(440,554);traguardi()};
// nel primo podere arriva dopo il mercante, così le due novità non si accavallano
const haTrag=()=>!S.guida&&!prova&&(S.runs>0||S.house>2&&S.car.vi>0);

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
function apriInizio(){$('inizio').showModal();setTimeout(altreLingue,800);$('inome').blur();fondoI=null;primaI=0;requestAnimationFrame(giroI)}
addEventListener('resize',()=>{if($('inizio').open){fondoI=null;if(calmo)scenaI(0)}});
$('finizio').onsubmit=e=>{e.preventDefault();const n=$('inome').value.trim();if(!n)return;S.name=n;S.guida=true;$('inizio').close();suono(523,659,784);salva(true);zolle();aggiorna()};
let ultimo=Date.now();
function assenza(sec){
 if(!(sec>=20))return;const n=Date.now(),max=oreS(S)*3600,q=Math.min(sec,max),co=colViaZ(S,'o'),cp=colViaZ(S,'s'),cu=colViaZ(S,'p'),cf=colViaZ(S,'f'),vo=valVia(S,'o'),vp=valVia(S,'s'),vu=valVia(S,'p'),vf=valVia(S,'f');if(haPollaio(S))S.po.cibo=Math.max(0,S.po.cibo-sec);
 if(!S.up.racc||!S.up.semi){ // da solo, un aiutante fa un giro dell'orto e poi si ferma
  let f=Math.floor(q/passoAiuto(S,S.up.racc||S.up.semi||1,'o')*quotaS(S));if(S.up.racc)S.plots.forEach((p,i)=>{if(f>0&&p&&!p.g&&!p.r&&n>=p.e){f--;if(p.c>5){S.st.cesto+=Math.round(valoreI(S,p.c-6)*bonusM(S,'o',p.c));S.inc.n[p.c-6]++;S.inc.cnt[p.c-6]++}else{S.bag[p.c]++;S.cnt[p.c]++}S.plots[i]=null}});
  if(S.up.semi)S.plots.forEach((p,i)=>{if(f>0&&!p){f--;semina(i)}})}
 // non conta per i traguardi: quelli si raggiungono giocando
 const k=Math.floor(ritmoVia(S,'o')*q),kp=Math.floor(ritmoVia(S,'s')*q),ku=Math.floor(ritmoVia(S,'p')*q),kf=Math.floor(ritmoVia(S,'f')*q),v=k*vo+kp*vp+ku*vu+kf*vf;if(!v)return;S.coins+=v;S.life+=v;
 if(sec<120){messaggio(`Pendant ton absence : +${monT(v)}.`);return}
 $('rtempo').textContent=`Jeu fermé pendant ${dur(sec)}.`+(sec>max?` Les aides ont travaillé ${oraT(oreS(S))}, leur maximum.`:'');
 // una riga per zona: chi ha lavorato, cosa ha venduto e quanto ha reso
 const riga=(chi,nome,q,cosa,m)=>{const r=el('div','rriga'),a=el('div','rchi'),d=el('div');a.append(...chi.map(o=>icona(o)));d.append(el('b','',nome),el('small','',`${num(q)} ${cosa}`));r.append(a,d,el('strong','','+'+num(m)));return r},chiT=z=>SQUADRE[z].filter((a,i)=>i<2||squadra(z).includes(a)),righe=[];
 if(k)righe.push(riga(chiT('orto').map(a=>animale(a,'fermo')),nomeO(co),k,k==1?"récolte vendue":"récoltes vendues",k*vo));
 if(kp)righe.push(riga(chiT('stagno').map(a=>animaleSt(a,a=='lontra'?'lavoro':'fermo')),prodM('s',cp).n,kp,kp==1?"poisson vendu":"poissons vendus",kp*vp));
 if(ku)righe.push(riga(chiT('pollaio').map(a=>animalePo(a,'fermo')),prodM('p',cu).uovo,ku,ku==1?'vendu':'vendus',ku*vu));
 if(kf)righe.push(riga(chiT('frutteto').map(a=>animaleFr(a,'fermo')),prodM('f',cf).tante,kf,!/^(Citr|Abr|Pamp|Fr)/i.test(prodM('f',cf).tante)?(kf==1?'vendue':'vendues'):kf==1?'vendu':'vendus',kf*vf));
 const mira=S.house<12&&S.coins<costoCasa(S)?el('p','rmira',`Prochain objectif : ${RIPARAZIONI[S.house][0].toLowerCase()}. `):S.house<12?el('p','rmira',"Tu as de quoi : "):null;if(mira)mira.append(el('b','',S.coins<costoCasa(S)?`Pièces manquantes : ${num(costoCasa(S)-S.coins)}`:RIPARAZIONI[S.house][0].toLowerCase()+'\u00a0!'));
 $('rani').replaceChildren(icona(house(S.house)));
 $('rsoldi').textContent='+'+num(v);$('rcosa').replaceChildren(...righe,...(mira?[mira]:[]),el('p','sugg',`Les aides ont rapporté ${quotaT(quotaS(S))} du rythme normal. ${kp||ku?(kp&&ku?"Les gros poissons et les œufs d'or n'arrivent":kp?"Les gros poissons n'arrivent":"Les œufs d'or n'arrivent")+" que quand tu joues.":''}${kf?" Le miel ne se fait que quand tu joues.":''}`+(sec>max&&S.up.tempo<MIGLIORIE.tempo.max?" Avec Temps hors ligne, dans Améliorer, elles travaillent plus longtemps.":'')));
 if(!$('ritorno').open)$('ritorno').showModal()}
function riprendi(){donoT=8;pausaN=0;ban=covata=carico=null;if(S.name){if($('inizio').open)$('inizio').close();if(S.t)assenza((Date.now()-S.t)/1000)}else if(!$('inizio').open)apriInizio();ultimo=Date.now();Object.assign(om,CASA,{coda:[],fa:null});for(const k in bestie)bestie[k]={r:0,...bordo(k,0)};azzeraSt();azzeraPo();azzeraFr();conta.racc=conta.talpa=0;conta.semi=S.up.semi?-ogni(S.up.semi)/2:0; // sfalsati: prima si raccoglie, poi si semina
 zolle();aggiorna();salva()}
function passo(){if(!pronto||!S.name||document.hidden)return;const n=Date.now(),d=Math.max(0,n-ultimo)/1000;ultimo=n;if(d>20){assenza(d);salva();donoT=8}S.gioco+=Math.min(d,1);if(S.pres.g!=oggi())S.pres={g:oggi(),n:S.pres.n+1};S.doppio=Math.max(0,S.doppio-Math.min(d,1));sorpresa(Math.min(d,1));
 turno('racc',n,d);turno('semi',n,d);turno('talpa',n,d);if(haStagno(S)){turnoSt('lontra',n,d);turnoSt('rana',n,d);turnoSt('papera',n,d);if(!S.st.visto&&!document.querySelector('dialog[open]'))scopri()}
 if(haPollaio(S)){passoPo(n,d);if(!S.po.visto&&!document.querySelector('dialog[open]'))scopriPo()}
 if(haFrutteto(S)){passoFr(n,d);if(!S.fr.visto&&!document.querySelector('dialog[open]'))scopriFr()}
 if(haOss(S)&&!S.oss.visto&&libero())scopriOs();
 passoTarta(Math.min(d,1));passoG(Math.min(d,1));passoCodice(Math.min(d,1));passoM();passoR();passoA();passoDono(Math.min(d,1));passoMet();passoDec();passoFes();passoFiera();passoC(Math.min(d,1));passoMerc(Math.min(d,1));passoVis(Math.min(d,1));passoVersione();passoInst();passoRari();passoSpiega();passoMest(d);passoS();passoI();passoFt(Math.min(d,1));passoTenda();if(!S.stri&&!S.guida&&S.plots.length>5&&zona=='orto'&&Date.now()>msgT&&libero()){S.stri=1;messaggio("Glisse le doigt de côté sur les parcelles sans le lever : récolte et sème toute la rangée !");msgT=Date.now()+8e3}if(inFesta(S)!=festaV){festaV=!festaV;if(festaV&&S.up.racc&&!S.guida&&libero())messaggio("Fête à la ferme ! Pendant une minute, les aides courent deux fois plus vite.")}if(haCarretto(S)&&quanti())vendi(true);aggiorna()}
// ---------- più dita insieme: il browser crea il clic solo quando lo schermo lo tocca un dito alla volta. Con due o più lo creiamo noi, uno per dito
const dita=new Map();
function ditoSu(e){for(const t of e.changedTouches){const d=dita.get(t.identifier);if(!d||d.t!=e.currentTarget)continue;dita.delete(t.identifier);if(!d.piu)continue;
 if(e.cancelable)e.preventDefault(); // così non arriva anche il clic del browser
 if(d.via||Date.now()-d.da>(S.guida?2500:700)||!d.t.isConnected)continue; // ha trascinato, oppure era solo appoggiato
 const su=document.elementFromPoint(t.clientX,t.clientY),b=d.t.closest('button,a,label,input,textarea')||d.t;if(!su||!b.contains(su)||b.disabled)continue;
 if(b.matches('input,textarea'))b.focus();d.t.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window,detail:1,clientX:t.clientX,clientY:t.clientY}))}}
function ditoVia(e){for(const t of e.changedTouches)dita.delete(t.identifier)}
suDoc('touchstart',e=>{const vive=new Set([...e.touches].map(t=>t.identifier));for(const k of dita.keys())if(!vive.has(k))dita.delete(k);
 for(const t of e.changedTouches){dita.set(t.identifier,{t:t.target,x:t.clientX,y:t.clientY,da:Date.now(),qu:e.timeStamp});
  // si ascolta sull'elemento toccato: se nel frattempo sparisce dalla pagina, il dito che si alza si sente lo stesso
  t.target.addEventListener('touchend',ditoSu,{passive:false});t.target.addEventListener('touchcancel',ditoVia)}
 if(e.touches.length>1){for(const d of dita.values())d.piu=true}},{capture:true,passive:true});
suDoc('touchmove',e=>{for(const t of e.changedTouches){const d=dita.get(t.identifier);if(d&&Math.hypot(t.clientX-d.x,t.clientY-d.y)>14)d.via=true}},{capture:true,passive:true});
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
suDoc('contextmenu',e=>{if(!e.target.closest('input,textarea'))e.preventDefault()}); // tenere premuto non apre menu
function giro(){if(!document.hidden)disegna();requestAnimationFrame(giro)}
suDoc('visibilitychange',()=>{if(document.hidden)salva(true)});addEventListener('pagehide',()=>salva(true));
for(const k of ['gemmac','gemmaf'])$(k).getContext('2d').drawImage(GEMMA.img(),0,0);
document.querySelectorAll('.coin').forEach(c=>c.getContext('2d').drawImage(COIN.img(),0,0));
$('faccia').getContext('2d').drawImage(man(1).img(),-5,-1);
function avvia(h){if(SITO)try{localStorage.setItem(CHI,IO)}catch{}if(cambioL){if(cambioL.S.name)carica(cambioL.S)}else try{const d=JSON.parse(localStorage.getItem(KEY));if(valido(d))carica(d)}catch{}
 if(valido(h?.S)&&h.S.t>=S.t)carica(h.S);const t0=S.t;pronto=true;riprendi();if(cambioL)riporta(cambioL);setInterval(passo,100);setInterval(()=>salva(),5000);giro();if(!cambioL)alzaSipario();if(window.claude?.use)cloud(t0)}
window.claude?.hot?.snapshot(()=>({S:prova?JSON.parse(prova):{...S,t:document.hidden?ultimo:Date.now()}}));
!cambioL&&window.claude?.hot?.ready?window.claude.hot.ready(avvia):avvia(window.claude?.hot?.data);
window.__gioco={traguardi,traguardiV,statistiche,cena,alMin,passoFt,NUOVE,cartolina,scatta,visita,amici:amiciV,passoVis,parteV,ricordoV,vaiVis,postoV,osservatorio,costruisciO,finaleO,mutazioni,usaM,sbloccaM,sfida,sceltaS,diario,passoS,riparti,nasceCov,schiudi,prendiCov,fineCov,get covata(){return covata},nasceCar,scuotiCar,fineCar,get carico(){return carico},moltV,potere,cantaGallo,fiorisce,lancia,get pastura(){return pastura},nasceB,prendiB,fineB,get ban(){return ban},nasceG,postiG,mestiere,prendiFrutta,prendiMiele,bestieFr,fruttaiolo,mv,passoMet,meteo,set fermoMet(v){fermoMet=v},trovaR,raccogli,tira,raccogliUova,cartello,premioG,passoDono,donoPronto,set donoT(v){donoT=v},bestieG,passoTarta,get dito(){return dito},tappa,get spinta(){return spinta},set fermoS(v){fermoS=v},creaCodice,leggiCodice,set ospite(v){ospite=v;promemoria=.5},get ospite(){return ospite},mus,suonaBattuta,nuovaParte,preparaMusica,LIVELLO_MUSICA,bestiePo,fattore,get prova(){return prova},set tenda(v){tenda=v;fissa=!!v;passoTenda()},appare,get ev(){return ev},fx,acquaIn,pescatore,get astro(){return astro},get nubi(){return nubi},get farfalle(){return farfalle},bestieSt,VERSI,toccaScena,get volo(){return volo},get nov(){return nov},cambia,get zona(){return zona},get lav(){return lav},disegna,chiamaSera:dt=>chiamaSera(Date.now()-dt),om,bestie,chiama:(i,dt=0)=>{chiama(Date.now()-dt,i)},get volo(){return volo},get S(){return S},carica(d){carica(d);riprendi()}}; // per le prove
}

};
nato('fr');
