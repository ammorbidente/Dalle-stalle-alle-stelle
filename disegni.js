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
const CROPS=[['Carota',['...G.G...','.G.gGg.G.','..gGgGg..','G..gkg..G','.gg.k.gg.','...gkg...'],['...G...G...','.G.gG.Gg.G.','.gG.gGg.Gg.','..gGgGgGg..','G..gGgGg..G','gGg.gkg.gGg','..ggkgkgg..','...qooOO...','..qwoooOO..','..qoooOoO..','..oOooooO..','...oooOO...','...ooOoO...','....oOO....'],['..G...G..','G.gG.Gg.G','.gG.g.Gg.','..gGgGg..','G..gkg..G','.ggkgkgg.','..ggkgg..','..qooOO..','..ooooO..']],
['Pomodoro',['....b....','..G.b.G..','.gGgbGGg.','..ggbgg..','.GGgbgGG.','gGg.b.gGg','....b....'],['......b......','...gG.b.Gg...','..gGGgbgGGg..','.gGGprrgGGGg.','..ggrwrRggg..','...gRrRbgG...','.prrgggbgprr.','.rwrRgGbgrwrR','.rrrRGGbgrrrR','..RRggbprrRR.','...gGgbrwrRg.','..gGGgbrrrRgG','...ggkbgRRgg.','......b......'],null],
['Cavolo',['...G.G...','.GGlGlGG.','gGllGllGg','gGGlGlGGg','.kgGGGgk.','..kkgkk..'],['....ggGGgg....','..ggGllllGgg..','.gGGlGllGllGg.','.gGlGllllGlGg.','gGlGllGGllGlGg','gGlGlGllGlGlGg','gGGlGGllGGlGGg','kgGGlGGGGlGGgk','kggGGGggGGGggk','.kkggGGGGggkk.','..kkkggggkkk..'],['....gGGg....','..gGllllGg..','.gGllGGllGg.','gGlGlllGllGg','gGGlGGlGlGGg','.kgGGllGGgk.','..kkgggkkk..']],
['Fragola',['....w....','...wyw...','.GG.w.GG.','GGgGgGgGG','gg.GgG.gg','..g.k.g..'],['....w..ww.....','...wyww.wGG...','..GGwGGgGGG...','.GGgGGgGGgGGg.','GGgGGkGGkGGgGG','.gGGgg.kg.GGg.','.prrg.gg.prrg.','pwryrR..pwryrR','rryrrR..rryrrR','rrrryR..rrrryR','.ryRR....ryRR.','..RR......RR..'],null],
['Mais',['....G....','G...G...G','.G.gG..G.','.gG.gGg..','..gGgg...','...gkg...','....g....'],['......y......','.....yyy.....','....ywyyY....','....yyYyY....','...ywyyyYY...','...yyYyYyY...','G..ywyyyYY..G','GG.yyYyYyY.GG','gGGywyyyYYGGg','.gGGyYyYyGGg.','.gGlGyyYGlGg.','..gGlGYGlGg..','...gGlGlGg...','....ggGgg....','.....gkg.....'],['.....bYb.....','....b.b.b....','.....yyY.....','....GywYG....','....GlyGg....','...GlGlGgg...','...GlGlGgg...','G..GlGlGgg..G','GG.GlGlGgg.GG','gGgGlGlGgggGg','.gGgGlGggkGg.','..gGgGGgkGg..','...ggGggkg...','.....gkg.....']],
['Zucca',['....y....','...yYy...','GG..g..GG','gGGgGgGGg','.gg.k.gg.','..k...k..'],['......gkk.....','.GGg..kg......','.gGGgkgoo.....','..gqqooOooOO..','.qwoqqOooOooO.','.qwOqooOoOooOO','qqoOqooOooOoOO','qooOoooOooOoOO','qooOoooOooOoOR','.ooOoooOoOOoR.','.OoOOooOoOORO.','..OROOOOOROO..'],null]];
// incroci: dal posto 6 in poi, con i loro colori
const INCR=[
 [{o:'#ffd22e',O:'#e09a12',q:'#fff2a0',g:'#3f8f3a',G:'#74c04a',k:'#2b6630'},['.....kk...','....kg....','..gGggGg..','.ogGoggOo.','oqoooOoooO','oqoooOooOO','oqoooOooOO','oqoooOooOO','oooooOooOO','.oooOOoOO.','.oooOoooO.','.ooOOooOO.','..oO..oO..']],
 [{m:'#ee4480',n:'#ffa8c6',M:'#b3245e',w:'#fff6f0',G:'#74c04a',g:'#3f8f3a',k:'#2b6630'},['..G.....G..','.GgG.G.GgG.','.GgGgGgGgG.','..gGgGgGg..','...ggkgg...','....gkg....','...mmmmm...','..mnmmmmM..','.mnnmmmmMM.','.mnmmmmmMM.','..mmmmmMM..','...wwwMM...','....www....','.....w.....']],
 [{r:'#f0382c',R:'#a81f1c',p:'#ff9a80',G:'#74c04a',g:'#3f8f3a',b:'#8a5a2c'},['......b.......','..gGg.b.gGg...','.gGGGgbgGGGg..','gGGgGGbGGgGGg.','.gGgGgbgGgGg..','..gg.gbg.gg...','..rr..b..rr...','.prr.rb..prr..','.prR.rrb.prR..','.rrR.prR.rrR..','..rR.prR..rR..','...R.rrR...R..','......rR......','.......R......']],
 [{l:'#a6e39a',G:'#54b465',g:'#33894a',k:'#1f5c36',t:'#c4e69a',T:'#8abb5c'},['....gGGGg.....','..gGlGGlGGg...','.gGlGGgGlGGGg.','gGGgGlGGgGlGGg','gGlGGgGlGGgGgg','kgGGgGGGgGGggk','.kggkggkggkkk.','..kkttttTkk...','....tttTT.....','...ttttTTT....','....tttTT.....','....tttTT.....']],
 [{k:'#1f5a30',G:'#3f9a45',l:'#a4dc6c',w:'#f4fbe0',r:'#ff4a4a',R:'#d42c38',x:'#2b1c10',b:'#8a5a2c'},['.....bb.......','...kGGkGGk....','.kGlkGlkGlkG..','kGlkGGlkGGlkGk','kGlkGlkGlkGlkk','kGlkGlrrrrrrrr','kGlkGlrxrrxrrR','kGlkGlwrrrrrRw','kGlkGGkwrxrRwk','.kGlkGlkwwwwk.','..kGGkGGkkkk..']],
 [{y:'#ffc93a',Y:'#d98f1a',z:'#ffe88a',G:'#6cc25a',g:'#3a8a44',k:'#256034'},['.....G..g.....','..G..gG.G..G..','...G.GgGg.G...','..g.GgGgGg.g..','...gGgGkgGg...','....gGkGkg....','....zyYyyY....','...zyYyyYyY...','...yYyyYyyY...','..zYyyYyyYyY..','..yyyYyyYyyY..','..yyYyyYyyYY..','...YyyYyyYY...','....YYyYYY....']]];
INCR.forEach(([C,m],i)=>CROPS.push(['',CROPS[[0,0,1,2,3,4][i]][1],m,null,C]));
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
function bestia(k,righe,posa){const chiude=posa=='chiude',r=righe[chiude?'fermo':posa],corpo={racc:'m',semi:'w',lontra:'m',rana:'g',cane:'m',maiale:'m',scoia:'m',orso:'m'}[k],scuro={racc:'D',semi:'S',lontra:'M',rana:'D',cane:'D',maiale:'M',scoia:'D',orso:'M'}[k],o=new Px(r[0].length+2,r.length+2);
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
 LIBRO_I=IMP(['..rrrrrrrr..','.rrrrrrrrrr.','.rrryyyyrrr.','.rryyrryyrr.','.rrrrrryyrr.','.rrrrryyrrr.','.rrrryyrrrr.','.rrrrrrrrrr.','.rrrryyrrrr.','.rrrrrrrrrr.','..rrrrrrrr..'],{r:'#c9472f',y:'#ffe58a'}),
 BARRE_I=IMP(['.........gg.','.........gg.','.........gg.','.....yy..gg.','.....yy..gg.','.....yy..gg.','.rr..yy..gg.','.rr..yy..gg.','.rr..yy..gg.','.rr..yy..gg.'],{g:'#5fa544',y:'#ffc02e',r:'#e8604a'});
const BACHECA=new Px(17,12).map(['.mmmmmmmmmmmmm.','mMMMMMMMMMMMMMm','mMwwwwwMwwwwwMm','mMwrwwwMwwbwwMm','mMwkkkwMwkkkwMm','mMwwwwwMwwwwwMm','mMwkkwwMwkkwwMm','mMwwwwwMwwwwwMm','mMMMMMMMMMMMMMm','.mmmmmmmmmmmmm.'],{m:'#b98248',M:'#8a5630',D:'#6b4224',w:'#fff6da',k:'#a08a66',r:'#e8392c',b:'#3f8fd0'},1,1).outline();
const VOLTI=[
 {p:{h:'#e4e2ea',H:'#bdb9c9',s:'#f6c9a0',S:'#d99a74',k:'#7a5fb0',e:'#1d1210',q:'#f09a86',m:'#b0483a',c:'#8f6fc4',C:'#6b4d9c'},r:mez(['....hhh','...hhHH','..hhhhh','.hhhhhh','.hhssss','.hsssss','.hsssss','.ssesss','.ssessS','.sqssSS','..ssmmm','...ssss','..ccCss','.cccccC'])},
 {p:{w:'#ffffff',W:'#d5d9e2',h:'#7a4a28',s:'#f2b487',S:'#d08a62',e:'#1d1210',q:'#ea8068',m:'#7a4a28',r:'#e0452f'},r:mez(['..wwwww','.wwwwww','.wwwWww','..wwwWw','..WWWWW','..hssss','.hsssss','.ssesss','.ssessS','.sqssSS','..smmmm','...ssss','..wwwrr','.wwwwww'])},
 {p:{h:'#d9702c',H:'#b0521a',s:'#f8cba6',S:'#dd9c78',e:'#1d1210',q:'#f58f7c',m:'#b0483a',r:'#3fb0a0',c:'#ffd23f',C:'#e0a022'},r:mez(['...hhhh','..hhhHH','.hhhhhh','.hhhhhh','rhhssss','hhsssss','hhsesss','HhsessS','hhqssss','.h.ssmm','...ssss','...cccc','..ccccC','..ccccc'])},
 {p:{h:'#4b3a30',H:'#342720',s:'#d99a68',S:'#b5774a',e:'#1d1210',g:'#4f8a4a',G:'#35652f',m:'#8a3a2a',c:'#c8402f',C:'#9c2c22'},r:mez(['...gggg','..ggggg','.gggggg','GGGGGGG','.hsssss','.hsssss','.ssesss','.ssessS','.hsssSS','.hhhhhh','.hhhhmm','..hhhhh','..chhhh','.ccccCC'])},
 {p:{h:'#2b2233',H:'#4a3c58',s:'#b87a52',S:'#935a38',e:'#1d1210',q:'#d0705a',m:'#a02f3a',c:'#e8628a',C:'#b83e66',y:'#ffd23f'},r:mez(['...hhhh','..hhHHh','.hhHhhh','.hhhhss','.hhssss','hhsssss','hhsesss','hhsessS','hysqsSS','hh.ssmm','.h.ssss','...ssss','..cccss','.cccccC'])}];
const ABITANTI=[{n:'Nonna Pina',d:'Ho i nipoti a pranzo!'},{n:'Gino il fornaio',d:'Mi servono per il forno di domani.'},{n:'Bea',d:'La mamma mi ha dato la lista!'},{n:'Zio Berto',d:'Stasera si cucina per tutti.'},{n:'Rosa della locanda',d:'La locanda è piena di ospiti!'}];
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
 {p:{k:'#7f93e6',K:'#4a58b0',h:'#b8c6ff',l:'#eef1ff',L:'#c3cbf2',f:'#5f6fcf',F:'#36418c',y:'#ffe88a',w:'#ffffff',e:INK},r:['....F.........','....fF........','....ffF.......','..KKKffKKK....','.KkkkkkkkkKK..','fKkyhkkkkkkkK.','fFkkkkkhkkwekk','fFkhkkkkkkkkkK','fFkkkkyklklkk.','fKlklklklllL..','.LllllllllL...','..LLLffLLL....','....ffF.......','....fF........','....F.........']});
PIUME.push({w:'#fffdf6',s:'#c9713a',S:'#8a4522'},{w:'#c9a2f2',s:'#a077d6',S:'#7450ab'},{w:'#ff9a4a',s:'#ff5f6a',S:'#b03a86'},{w:'#34408f',s:'#232c6e',S:'#161c4c'},{w:'#ffc23a',s:'#e08f1a',S:'#3a2414'},{w:'#fffdf6',s:'#e0dacb',S:'#c4bba6'});
PIUMA_CHIARA.push('#ffffff','#e6d0ff','#ffd06a','#6474cf','#ffe48a','#ffffff');
uovoCol.push(['#fff6e6','#e6d2b4','#c0a27c'],['#dcc2fa','#b897e4','#8b69bd'],['#ffc25a','#ff8a5f','#c94f80'],['#4452ac','#2f3a86','#1e265e'],['#ffd45a','#e8a42c','#b07212'],['#ff8f8f','#ffd76a','#7fd08a']);
// macchie, stelle, strisce e arcobaleno: x e y contano dal bordo del disegno, il contorno non si tocca
const COPERTE=new Set();const mantello=(o,i,uovo)=>{const W=PIUME[i],U=uovoCol[i],mio=c=>uovo?c&&c!=INK&&c!='#ffffff':[W.w,W.s,W.S,PIUMA_CHIARA[i]].includes(c);
 for(let y=0;y<o.h;y++)for(let x=0;x<o.w;x++){const c=o.get(x,y);if(!mio(c))continue;const scu=uovo?c==U[1]||c==U[2]:c==W.s||c==W.S;
  if(i==6&&(uovo?[[3,2],[2,3],[5,4],[6,4],[6,5],[3,6],[2,6],[5,8]]:[[4,9],[5,9],[5,10],[4,10],[8,13],[9,13],[9,14],[8,14],[13,9],[14,9],[13,10],[16,12],[16,13],[15,13],[14,4],[15,4],[14,5]]).some(q=>q[0]==x&&q[1]==y))o.set(x,y,uovo?'#a5562a':'#a5562a');
  if(i==9&&(uovo?[[3,3],[6,5],[3,7]]:[[4,10],[8,12],[12,10],[10,15],[15,13],[13,4]]).some(q=>q[0]==x&&q[1]==y))o.set(x,y,'#ffe66e');
  if(i==10&&(uovo?y==3||y==6:y>7?(x+(y>12))%4==1&&y<16:y==3&&x>13))o.set(x,y,'#4a2d17');
  if(i==11){const t=uovo?(y-1)/9:(x-1)/21;o.set(x,y,arcobaleno(t*.85,uovo?(c==U[2]?.34:.62):scu?.46:.72))}}
 if(i==8&&!uovo)for(let y=8;y<o.h;y++)for(let x=0;x<o.w;x++)if(o.get(x,y)==W.w&&y>11)o.set(x,y,'#ff7a5a');return o};
FRUTTAP.push(
 {p:{r:'#ffab7a',R:'#e8705a',w:'#ffe2bf',p:'#ff8570',s:'#7a5230',g:'#74c04a',G:'#3f8f3a'},r:['....s.gggg.','....sggGG..','..rrrsrrr..','.rrrrprrpr.','rwwrrprrppr','rwrrrprrppR','rrrrrprrppR','rrrrprrrpRR','rrrrprrppRR','.rrrprrpRR.','..rrrppRR..'],f:'#ffb9cf'},
 {p:{r:'#ffb02e',R:'#d9761a',w:'#ffe6a0',s:'#7a5230',g:'#74c04a',G:'#3f8f3a'},r:['....gg.....','...gGGs....','....G.ss...','..rrr..s...','.rwwrR..s..','rwrrRrrrrr.','rrrrRrwwrRr','rrrRRwrrrRr','.rrRRrrrrRR','..RR.rrrRR.','......RRR..'],f:'#fff0dc'},
 {p:{r:'#ffd05a',R:'#e0962a',w:'#fff6dc',p:'#ff6f7c',P:'#d9455c',s:'#6b8a3a',g:'#74c04a',G:'#3f8f3a'},r:['...rrrrr...','.rrwwwwwrr.','.rwppwppwR.','rwpppwpppwR','rwpPpwpPpwR','rwwwwwwwwwR','rwpPpwpPpwR','rwpppwpppwR','.rwppwppwR.','.rRwwwwwRR.','...RRRRR...'],f:'#fffdf2'},
 {p:{r:'#c8dc4a',R:'#8fa82c',w:'#f2f8b0',p:'#e8b84a',s:'#6e4526',g:'#74c04a',G:'#3f8f3a'},r:['.....s.gg..','.....sgG...','....rrr....','....rrR....','...rwrrR...','...rwrrR...','..rwrrrrR..','.rwrrrrrpR.','.rwrrrrppR.','.rrrrrppRR.','..rrrRRRR..'],f:'#ffffff'},
 {p:{r:'#ffb42a',R:'#d98a1a',w:'#ffe89a',p:'#f0523a',P:'#c93a34',v:'#9ec23c',s:'#6e4526',g:'#74c04a',G:'#3f8f3a'},r:['.......s...','......vvv..','....vvvrrr.','...vvrrrrpp','..vrwwrrppp','.vrwwrrppPP','.rrwrrppPP.','rrrrrrpPPP.','rrrrrpPPP..','.RrrppPP...','..RRPPP....'],f:'#ffe0a0'},
 {p:{r:'#f2358a',R:'#b81a68',w:'#ff9ac8',v:'#8fd14a',V:'#4f9a3a'},r:['..v..V..v..','..vV.vV.vV.','...vvrvvV..','.v.rrrrrRv.','.vVrwwrvRV.','..rrwrrvVR.','v.rvrrrrrRv','vVrvVrrrRvV','..rrrrvrRR.','...rrrvVR..','....RRRR...'],f:'#fff2b0'});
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
 zolle:['......v..v......','.....vvvvvv.....','......vVVv......','.......VV.......','.tttttttttttttt.','.tTTtttTTttTTtt.','.TTTTTTTTTTTTTT.','................','.tttttttttttttt.','.ttTTtttTTtttTt.','.TTTTTTTTTTTTTT.'],
 cassa:['..v..v....vv....','.vVv.vv..vVVv...','..oo..rr..vvvv..','.oooorrrrvvVVvv.','.oOoorwrrvVvvVv.','mmmmmmmmmmmmmmmm','MmmmmmmmmmmmmmmM','MMMMMMMMMMMMMMMM','mmmmmmmmmmmmmmmm','MmmmmmmmmmmmmmmM','MMMMMMMMMMMMMMMM'],
 onda:['......W.........','.....Wa.........','.....WaA...W....','....WaaA..Wa....','....WaaA..WaA...','....aaaA...A....','.....AA.........','................','..WW....WWW...W.','.WaaaaWWaaaaWWaa','aaaaaaaaaaaaaaaa','AaaAAaaaAAaaaAAa','.AA..AAA..AAA..A'],
 canna:['...........MMMM.','..........MM...w','.........mM....w','........mM.....w','.......mM......w','......mM.......w','.....mM.......rr','....gM........ww','...gGm..........','..mM............','.mM.............','mM..............'],
 mangime:['.....y..y.......','...yYyyYyyY.....','..yyYyyyyYyyy...','.yYyyyYyyyyYyY..','mmmmmmmmmmmmmmm.','.MmmmmmmmmmmmM..','.MmmmmmmmmmmmM..','..MMMMMMMMMMM...','..mM.......mM...','..MM.......MM...'],
 luna:['.....yyyy....w..','...yyyYY........','..yyyY.....w....','.yyyY...........','.yyyY.......w...','yyyyY..w........','yyyyY...........','yyyyyY.......y..','.yyyyyY....yyY..','.yyyyyyyyyyyyY..','..yyyyyyyyyYY...','....YYYYYYY.....'],
 brocca:['.....ggggg......','....g.....g.....','...ggggggg.g....','gg.bbbbbbb.g...','.ggbwbbbbB.g...','..gbwbbbbBg....','a..bbbbbbB.....','.a.bbbbbbB.....','a..bbbbbbB.....','.a.BBBBBBB.....'],
 zampa:['....yy..yy.....','...ywyyywyy....','...yyyyyyyy....','.yy.yy..yy.yy..','ywyy......ywyy.','yyyy.yyyy.yyyy.','.yy.ywyyyy.yy..','...ywyyyyyy....','..yyyyyyyyyY...','..yyyyyyyyYY...','..yyyYYYYyYY...','...YY....YY....']};
const figA=k=>new Px(FIG_A[k][0].length+2,FIG_A[k].length+2).map(FIG_A[k],PA,1,1).outline();
const coppia=(a,b,dx,dy)=>new Px(Math.max(a.w,b.w+dx),Math.max(a.h,b.h+dy)).put(a,0,0).put(b,dx,dy);
const nidoA=()=>{const o=new Px(20,17);o.put(UOVO(1),1,2);o.put(UOVO(2),10,2);o.put(UOVO(0),5,0);return o.put(new Px(20,9).map(['L.LL.LLL.LL.LLL.L.','SLLSLLSLLLSLLSLLSL','.SSLLSSLLSSLLSSLS.','..SLSSLSLSSLSLSS..','...SSSSSSSSSSSS...'],PA,1,1).outline(),0,8)};
const FRUTTI={o:()=>[figA('zolle'),figA('cassa'),iconaPot('conc'),coppia(crop(0,2),crop(0,2),8,2),crop(5,2,3)],s:()=>[pesce(1),iconaPot('muli'),figA('onda'),figA('canna'),pesce(4,false,0,3)],a:()=>[animale('racc','fermo'),figA('luna'),animale('semi','fermo'),coppia(animaleSt('rana','fermo'),animalePo('cane','fermo'),11,1),figA('zampa')],p:()=>[nidoA(),figA('mangime'),gallina(1),UOVO(5),alone(tingi(gallina(0),3),3)],f:()=>[frutta(2),MIELE,figA('brocca'),coppia(frutta(3),frutta(3),7,3),frutta(4,3)],l:()=>[figI()],c:()=>[STELLA]};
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
function filoM(ok){const o=new Px(110,15),G=['#54717a','#6f8d96'];for(let i=0;i<6;i++){const e=new Px(110,15);ok[i]?elica(e,1,7,108,4,18,0,undefined,undefined,1):elica(e,1,7,108,4,18,0,G,['#3f5b64','#54717a'],1);for(let y=0;y<15;y++)for(let x=1+i*18;x<1+(i+1)*18;x++)if(e.get(x,y))o.set(x,y,!ok[i]&&e.get(x,y)[1]=='f'?'#64808a':e.get(x,y))}return o.outline('#12262c')}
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
