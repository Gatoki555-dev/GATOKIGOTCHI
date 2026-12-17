const KEY='tumogotchi_partidas_v1',$=i=>document.getElementById(i),on=(i,e,f)=>$(i)?.addEventListener(e,f),V=(i,s)=>$(i)?.classList.toggle('oculto',!s),C=(v,a=0,b=100)=>Math.max(a,Math.min(b,v));
const P=[['alien','Alien','👾','😎','👾','🥺','😵'],['michi','Michi','🐱','😸','🐱','😿','💀'],['perrito','Perrito','🐶','🐶','🐕','🥺','👻'],['dino','Dino','🦖','🦖','🦕','🥚','🦴'],['robot','Robot','🤖','🤖','🦾','🪫','💥'],['ninja','Ninja','🥷','🥷','🧘','🤕','💨']].map(([id,n,b,f,m,t,d])=>({id,n,b,f,m,t,d}));
let jug='Jugador 1',pet='alien',com=100,ene=100,ale=100,suc=0,tClk,enMg=0,enMn=0,okJug=0,tSav,tTst,acx,mg=null,raf,i1,i2,to,vistaFull=null;

const esMovil=()=>window.matchMedia('(pointer: coarse)').matches||/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||window.innerWidth<=768;
const pads=document.querySelectorAll('.pad-simon');
const syncDispositivo=()=>{
    const mv=esMovil();
    document.body.classList.toggle('es-celular',mv);
    document.body.classList.toggle('es-compu',!mv);
    pads.forEach(p=>{if(!p.dataset.pcHtml)p.dataset.pcHtml=p.innerHTML;p.innerHTML=mv?'':p.dataset.pcHtml;});
};
window.addEventListener('resize',syncDispositivo);

const getP=()=>P.find(x=>x.id===pet)||P[0],dead=(c=com,e=ene,a=ale)=>c===0||e===0||a===0;
const toast=t=>{const e=$('toast-lcd');if(!e)return;e.textContent=t;V('toast-lcd',1);clearTimeout(tTst);tTst=setTimeout(()=>V('toast-lcd',0),2200);};
const tono=(f,d=.11,tp='square',v=.06)=>{try{acx=acx||new(window.AudioContext||window.webkitAudioContext)();if(acx.state==='suspended')acx.resume();const o=acx.createOscillator(),g=acx.createGain();o.type=tp;o.frequency.value=f;g.gain.setValueAtTime(v,acx.currentTime);g.gain.exponentialRampToValueAtTime(.001,acx.currentTime+d);o.connect(g);g.connect(acx.destination);o.start();o.stop(acx.currentTime+d);}catch{}};
const dis=off=>['alimentar','jugar','dormir','limpiar','minijuegos','cambiar-mascota','guardar','jugador'].forEach(k=>{if($('btn-'+k))$('btn-'+k).disabled=off;});
const ui=()=>{$('barra-comida').value=com;$('barra-energia').value=ene;$('barra-alegria').value=ale;const m=getP();$('info-mascota-lcd').textContent=`${m.b} ${m.n}`;$('btn-jugador').textContent=`👤 ${jug}`;$('mascota').textContent=dead()?m.d:(com<30||ene<30||ale<30)?m.t:(com>80&&ene>80&&ale>80)?m.f:m.m;$('caca').style.display=suc>0?'block':'none';};

const getDB=()=>{try{const d=JSON.parse(localStorage.getItem(KEY)||'{}');return{u:d.ultimoJugador||null,j:d.jugadores||{}};}catch{return{u:null,j:{}};}};
const save=(noti=1)=>{
    if(!okJug&&!noti)return;
    try{const d=getDB();localStorage.setItem(KEY,JSON.stringify({ultimoJugador:jug,jugadores:{...d.j,[jug]:{nombre:jug,mascotaId:pet,comida:com,energia:ene,alegria:ale,suciedad:suc,muerto:dead()}}}));}catch{}
    if(noti){const b=$('btn-guardar');b.textContent='Guardado ✓';b.classList.add('guardado');toast(`Guardado (${jug})`);clearTimeout(tSav);tSav=setTimeout(()=>{b.textContent='Guardar';b.classList.remove('guardado');},2400);}
};
const load=nom=>{
    const db=getDB(),d=db.j[nom];jug=nom;if(!d)return 0;
    okJug=1;pet=d.mascotaId||'alien';com=typeof d.comida==='number'?d.comida:100;ene=typeof d.energia==='number'?d.energia:100;ale=typeof d.alegria==='number'?d.alegria:100;suc=typeof d.suciedad==='number'?d.suciedad:0;
    try{localStorage.setItem(KEY,JSON.stringify({ultimoJugador:nom,jugadores:db.j}));}catch{}
    ui();
    if(d.muerto||dead()){clearInterval(tClk);dis(1);$('btn-cambiar-mascota').disabled=$('btn-jugador').disabled=0;V('menu-muerte',1);}
    else{V('menu-muerte',0);dis(0);clk();}
    toast(`Cargado: ${nom}`);return 1;
};

const closeMn=()=>{V('menu-jugador',0);V('menu-mascotas',0);enMn=0;};
const menuJug=(ob=0)=>{enMn=1;$('input-nombre-jugador').value='';V('cerrar-menu-jugador',!ob);const j=getDB().j,l=$('lista-jugadores-guardados');l.innerHTML='';Object.keys(j).forEach(n=>{const f=j[n],m=P.find(x=>x.id===f.mascotaId)||P[0],b=document.createElement('button');b.className='btn-rect btn-perfil';b.textContent=`👤 ${n} — ${(f.muerto||dead(f.comida,f.energia,f.alegria))?m.d:m.b} ${m.n}`;b.onclick=()=>{load(n);closeMn();};l.appendChild(b);});V('menu-jugador',1);};
const menuPet=(can=1)=>{enMn=1;V('cerrar-menu-mascotas',can);const g=$('grid-mascotas');g.innerHTML='';P.forEach(m=>{const c=document.createElement('button');c.className='card-mascota'+(m.id===pet?' activa':'');c.innerHTML=`<span class="emoji-opt">${m.b}</span><span>${m.n}</span>`;c.onclick=()=>{okJug=1;pet=m.id;com=ene=ale=100;suc=0;V('menu-muerte',0);closeMn();dis(0);ui();save(0);clk();toast(`¡Nuevo ${getP().n} listo!`);};g.appendChild(c);});V('menu-mascotas',1);};
const clk=()=>{clearInterval(tClk);tClk=setInterval(()=>{if(enMg||enMn||!okJug)return;com=C(com-3);ene=C(ene-1);ale=C(ale-(suc>0?5:2));ui();save(0);if(dead()){clearInterval(tClk);dis(1);$('btn-cambiar-mascota').disabled=$('btn-jugador').disabled=0;V('menu-muerte',1);save(0);}},1000);};

// === GESTIÓN DE PANTALLA COMPLETA MÓVIL EN MINIJUEGOS ===
const salirFullMovil=()=>{
    document.body.classList.remove('juego-movil-activo');
    $('btn-volver-movil')?.remove();
    if(vistaFull){
        const el=$(vistaFull),ph=document.querySelector(`[data-ph="${vistaFull}"]`);
        el?.classList.remove('vista-movil-full');
        if(el&&ph)ph.replaceWith(el);
        vistaFull=null;
    }
};
const entrarVistaJuego=(idVista,fnVolver)=>{
    V(idVista,1);
    if(!esMovil())return;
    salirFullMovil();
    const el=$(idVista);if(!el)return;
    const ph=document.createElement('span');ph.dataset.ph=idVista;ph.style.display='none';
    el.replaceWith(ph);document.body.appendChild(el);
    el.classList.add('vista-movil-full');
    document.body.classList.add('juego-movil-activo');
    vistaFull=idVista;
    const btn=document.createElement('button');btn.id='btn-volver-movil';btn.textContent='← Volver';
    btn.onclick=fnVolver;document.body.appendChild(btn);
};

const stopMg=()=>{mg=null;cancelAnimationFrame(raf);clearInterval(i1);clearInterval(i2);clearTimeout(to);pads.forEach(p=>p.classList.remove('encendido'));salirFullMovil();};
const openArc=()=>{if(ene<10)return alert('¡Tu mascota tiene muy poca energía para jugar en el Arcade!');enMg=1;dis(1);V('menu-minijuegos',1);};
const closeArc=()=>{stopMg();['menu-minijuegos','vista-avion','menu-fnf','vista-fnf','vista-atrapa','vista-simon','vista-topos'].forEach(x=>V(x,0));enMg=0;dis(0);ui();};
const winMg=b=>{ene=C(ene-8,5,100);ale=C(ale+b);ui();save(0);};

// 1. AVIÓN
const cElAv=$('canvas-avion'),cAv=cElAv?.getContext('2d');let avY,avV,obs,pAv,fAv;
const goAv=()=>{
    stopMg();V('menu-minijuegos',0);V('fin-avion',0);entrarVistaJuego('vista-avion',()=>{stopMg();V('vista-avion',0);V('menu-minijuegos',1);});
    avY=125;avV=pAv=fAv=0;obs=[];mg='avion';
    const lp=()=>{
        if(mg!=='avion')return;fAv++;avV=(K.arrowup||K.w)?-4.2:(K.arrowdown||K.s)?4.2:avV*.8;avY=C(avY+avV,24,226);
        const v=3.2+Math.min(5.5,pAv*.14);if(fAv%Math.max(24,58-Math.floor(pAv*.8))===0)obs.push({x:325,y:24+Math.random()*202,i:['🪨','☄️','⚡','🛸'][Math.random()*4|0],k:0});
        cAv.fillStyle='#8ecae6';cAv.fillRect(0,0,310,250);cAv.fillStyle='rgba(255,255,255,.55)';const nx=310-((fAv*1.5)%380);cAv.fillRect(nx,35,45,14);cAv.fillRect((nx+160)%340,185,55,16);
        cAv.font='26px Arial';cAv.textAlign='center';cAv.textBaseline='middle';cAv.fillText('✈️',45,avY);
        for(let i=obs.length-1;i>=0;i--){const o=obs[i];o.x-=v;cAv.fillText(o.i,o.x,o.y);if(!o.k&&o.x<30){o.k=1;pAv++;}if(Math.abs(o.x-45)<20&&Math.abs(o.y-avY)<18){mg=null;const b=Math.min(35,5+pAv*2);winMg(b);$('puntos-avion').textContent=`Esquivados: ${pAv} (+${b}😊)`;return V('fin-avion',1);}if(o.x<-30)obs.splice(i,1);}
        cAv.fillStyle='#023047';cAv.font='bold 11px "Press Start 2P",monospace';cAv.textAlign='left';cAv.fillText(`PTS: ${pAv}`,esMovil()?125:10,22);raf=requestAnimationFrame(lp);
    };raf=requestAnimationFrame(lp);
};

// 2. RITMO (TECLAS EN PC / ENCUADRES TÁCTILES EN CELULAR)
const cElFn=$('canvas-fnf'),cFn=cElFn?.getContext('2d');
const MD={4:{t:['d','f','j','k'],l:['D','F','J','K'],mv:['◀','▼','▲','▶'],c:['#c24b99','#00ffff','#12fa05','#f9393f'],s:280},6:{t:['s','d','f','j','k','l'],l:['S','D','F','J','K','L'],mv:['↙','◀','▼','▲','▶','↗'],c:['#ff9f1c','#c24b99','#00ffff','#12fa05','#f9393f','#9b5de5'],s:165}};
const SG=[{b:140,d:24,e:[261.63,293.66,329.63,392,440,523.25]},{b:168,d:26,e:[293.66,349.23,392,440,523.25,587.33]},{b:186,d:28,e:[329.63,392,440,493.88,587.33,659.25]}];
let mk=4,sIdx=0,ch=[],t0F=0,cmb=0,hitF=0,jTxt='',jCl='#fff',jTm=0;
const goFnf=idx=>{
    stopMg();sIdx=idx;const c=SG[idx],bt=60/c.b,ps=mk===4?[[0,1,2,3],[3,2,1,0],[0,1,2,3,2,1],[3,2,1,0,1,2],[0,2,1,3],[3,1,2,0],[0,1,2,1,2,3],[3,2,1,2,1,0]]:[[0,1,2,3,4,5],[5,4,3,2,1,0],[0,2,4,5,3,1],[1,3,5,4,2,0]];
    const st=mk===4?bt/(idx===2?2.45:idx===1?2.25:2.05):bt*1.05;let t=1.4,u=-1,bk=0;ch=[];
    while(t<c.d-1.2){let p=Math.random()*ps.length|0;if(p===u)p=(p+1)%ps.length;u=p;ps[p].forEach((ln,i)=>{if(t>=c.d-1)return;ch.push({t,ln,h:0,m:0});if(mk===4&&i===ps[p].length-1&&idx>=1&&bk%2)ch.push({t,ln:(ln+2)%4,h:0,m:0});t+=st;});t+=mk===4?(bk%3===0?st*.55:st*1.1):st*.4;bk++;}
    V('menu-fnf',0);V('fin-fnf',0);entrarVistaJuego('vista-fnf',()=>{stopMg();V('vista-fnf',0);V('menu-fnf',1);});
    hitF=cmb=jTm=0;jTxt='';t0F=performance.now();mg='fnf';let tk=0;
    i1=setInterval(()=>{if(mg==='fnf')tono(c.e[[0,2,3,1,4,2,5,3][tk++%8]%c.e.length]/2,.14,'triangle',.05);},bt*1000);
    const lp=()=>{
        if(mg!=='fnf')return;const g=MD[mk],mv=esMovil(),tA=(performance.now()-t0F)/1000;
        cFn.fillStyle='#141625';cFn.fillRect(0,0,310,250);
        const barX=mv?125:15,barW=mv?170:240;
        cFn.fillStyle='#2b2d42';cFn.fillRect(barX,14,barW,8);cFn.fillStyle=mk===4?'#f9393f':'#2ec4b6';cFn.fillRect(barX,14,barW*Math.min(1,tA/c.d),8);
        const colW=310/mk,w=mv?colW-6:(mk===4?54:39),gp=mv?6:(mk===4?10:6),x0=mv?3:(310-(mk*w+(mk-1)*gp))/2,rY=205;
        for(let i=0;i<mk;i++){
            const x=x0+i*(w+gp),onK=K[g.t[i]];
            if(mv){cFn.strokeStyle='rgba(255,255,255,.12)';cFn.lineWidth=1;cFn.strokeRect(i*colW,0,colW,250);}
            cFn.fillStyle=onK?'rgba(255,255,255,.12)':'rgba(255,255,255,.04)';cFn.fillRect(x,28,w,195);
            cFn.fillStyle=onK?g.c[i]:'rgba(255,255,255,.14)';cFn.strokeStyle=g.c[i];cFn.lineWidth=2.5;
            cFn.beginPath();cFn.roundRect(x,rY-14,w,28,7);cFn.fill();cFn.stroke();
            cFn.fillStyle=onK?'#141625':'#fff';cFn.font='bold 11px "Press Start 2P",monospace';cFn.textAlign='center';cFn.textBaseline='middle';
            cFn.fillText(mv?g.mv[i]:g.l[i],x+w/2,rY+1);
        }
        for(const n of ch){if(n.h)continue;const y=rY-(n.t-tA)*g.s;if(!n.m&&tA-n.t>.22){n.m=1;cmb=0;jTx='MISS';jCl='#ff4d6d';jTm=18;}if(y>-20&&y<260){const x=x0+n.ln*(w+gp);cFn.fillStyle=g.c[n.ln];cFn.beginPath();cFn.roundRect(x+2,y-11,w-4,22,6);cFn.fill();cFn.fillStyle='rgba(255,255,255,.45)';cFn.fillRect(x+6,y-7,w-12,4);}}
        cFn.textAlign='center';if(cmb>1){cFn.fillStyle='#fff';cFn.font='bold 10px "Press Start 2P",monospace';cFn.fillText(`${cmb}x`,155,44);}if(jTm>0){cFn.fillStyle=jCl;cFn.font='bold 13px "Press Start 2P",monospace';cFn.fillText(jTx,155,115);jTm--;}
        if(tA>=c.d){stopMg();const pr=ch.length?Math.round(hitF/ch.length*100):100,b=Math.max(8,Math.round(pr*.35));winMg(b);$('resultado-fnf').textContent=`${mk}K: ${pr}% (+${b}😊)`;return V('fin-fnf',1);}
        raf=requestAnimationFrame(lp);
    };raf=requestAnimationFrame(lp);
};
const hitFn=ln=>{const c=SG[sIdx],tA=(performance.now()-t0F)/1000,wn=mk===4?.165:.21;let mj=null,md=1e9;for(const n of ch)if(!n.h&&!n.m&&n.ln===ln){const d=Math.abs(n.t-tA);if(d<md){md=d;mj=n;}}if(mj&&md<=wn){mj.h=1;hitF++;cmb++;tono(c.e[ln%c.e.length],.12,'square',.07);jTx=md<=.075?'SICK!!':'GOOD!';jCl=md<=.075?'#00f5d4':'#fee440';jTm=22;}else{cmb=0;jTx='MISS';jCl='#ff4d6d';jTm=18;}};

// 3. ATRAPA COMIDA
const cElAt=$('canvas-atrapa'),cAt=cElAt?.getContext('2d');let cX,oAt,pAt,fAt,t0A;
const goAt=()=>{
    stopMg();V('menu-minijuegos',0);V('fin-atrapa',0);entrarVistaJuego('vista-atrapa',()=>{stopMg();V('vista-atrapa',0);V('menu-minijuegos',1);});
    cX=155;oAt=[];pAt=fAt=0;t0A=performance.now();mg='atrapa';
    const end=bm=>{mg=null;const b=Math.min(35,5+pAt*2);winMg(b);$('titulo-fin-atrapa').textContent=bm?'¡BOMBA! 💥':'¡TIEMPO!';$('puntos-atrapa').textContent=`Atrapados: ${pAt} (+${b}😊)`;V('fin-atrapa',1);};
    const lp=()=>{
        if(mg!=='atrapa')return;fAt++;const rs=Math.max(0,20-(performance.now()-t0A)/1000);if(rs<=0)return end(0);
        if(K.arrowleft||K.a)cX-=5.2;if(K.arrowright||K.d)cX+=5.2;cX=C(cX,24,286);
        if(fAt%26===0){const bm=Math.random()<.24;oAt.push({x:22+Math.random()*266,y:-15,v:2.8+Math.random()*2.2,bm,i:bm?'💣':['🍔','🍎','🍰','🍕','🍩'][Math.random()*5|0]});}
        cAt.fillStyle='#fefae0';cAt.fillRect(0,0,310,250);cAt.fillStyle='#dda15e';cAt.fillRect(0,232,310,18);cAt.font='28px Arial';cAt.textAlign='center';cAt.textBaseline='middle';cAt.fillText(getP().b,cX,214);cAt.font='22px Arial';
        for(let i=oAt.length-1;i>=0;i--){const o=oAt[i];o.y+=o.v;cAt.fillText(o.i,o.x,o.y);if(Math.abs(o.x-cX)<24&&Math.abs(o.y-214)<20){if(o.bm){tono(110,.28,'sawtooth',.08);return end(1);}pAt++;tono(587.33,.08,'square',.05);oAt.splice(i,1);continue;}if(o.y>265)oAt.splice(i,1);}
        cAt.fillStyle='#283618';cAt.font='bold 10px "Press Start 2P",monospace';cAt.textAlign='left';cAt.fillText(`PTS:${pAt}`,esMovil()?125:10,22);cAt.textAlign='right';cAt.fillText(`${Math.ceil(rs)}s`,300,22);raf=requestAnimationFrame(lp);
    };raf=requestAnimationFrame(lp);
};

// 4. SIMÓN Y 5. TOPOS
let sqS=[],ixS=0,lkS=1,pTp=0,sTp=20,hy=Array(9).fill(null);
const flS=(i,ms=320)=>{pads[i]?.classList.add('encendido');tono([261.63,329.63,392,523.25][i],ms/1000,'triangle',.08);setTimeout(()=>pads[i]?.classList.remove('encendido'),ms);};
const rndS=()=>{if(mg!=='simon')return;lkS=1;ixS=0;sqS.push(Math.random()*4|0);$('ronda-simon').textContent=`RONDA: ${sqS.length}`;$('estado-simon').textContent='OBSERVA';let p=0;const pl=()=>{if(mg==='simon'){if(p<sqS.length){flS(sqS[p++]);to=setTimeout(pl,520);}else{lkS=0;$('estado-simon').textContent='¡TU TURNO!';}}};to=setTimeout(pl,550);};
const hitS=i=>{if(mg!=='simon'||lkS)return;flS(i,200);if(i===sqS[ixS]){if(++ixS>=sqS.length){lkS=1;$('estado-simon').textContent='¡BIEN!';to=setTimeout(rndS,650);}}else{mg=null;lkS=1;tono(130,.3,'sawtooth',.08);const r=Math.max(0,sqS.length-1),b=Math.min(35,5+r*4);winMg(b);$('resultado-simon').textContent=`Rondas: ${r} (+${b}😊)`;V('fin-simon',1);}};
const goSi=()=>{stopMg();V('menu-minijuegos',0);V('fin-simon',0);entrarVistaJuego('vista-simon',()=>{stopMg();V('vista-simon',0);V('menu-minijuegos',1);});sqS=[];mg='simon';rndS();};
const rndH=()=>Array.from($('grid-topos').children).forEach((b,i)=>{b.classList.remove('activo-bueno','activo-bomba');b.textContent=hy[i]==='bueno'?'👾':hy[i]==='bomba'?'💣':'🕳️';if(hy[i])b.classList.add('activo-'+hy[i]);});
const goTp=()=>{
    stopMg();V('menu-minijuegos',0);V('fin-topos',0);entrarVistaJuego('vista-topos',()=>{stopMg();V('vista-topos',0);V('menu-minijuegos',1);});
    pTp=0;sTp=20;hy.fill(null);mg='topos';$('pts-topos').textContent='PTS: 0';$('tiempo-topos').textContent='20s';
    const g=$('grid-topos');g.innerHTML='';for(let i=0;i<9;i++){const b=document.createElement('button');b.className='hoyo-topo';b.textContent='🕳️';b.onpointerdown=e=>{e.preventDefault();if(mg!=='topos'||!hy[i])return;hy[i]==='bueno'?(pTp++,tono(659.25,.08,'square',.06)):(pTp=Math.max(0,pTp-3),tono(120,.2,'sawtooth',.07));hy[i]=null;$('pts-topos').textContent=`PTS: ${pTp}`;rndH();};g.appendChild(b);}
    i1=setInterval(()=>{if(mg!=='topos')return;hy.fill(null);const a=Math.random()*9|0;hy[a]=Math.random()<.25?'bomba':'bueno';if(Math.random()<.45)hy[(a+1+(Math.random()*8|0))%9]='bueno';rndH();},780);
    i2=setInterval(()=>{if(mg!=='topos')return;$('tiempo-topos').textContent=`${--sTp}s`;if(sTp<=0){stopMg();const b=Math.min(35,5+Math.max(0,pTp)*2);winMg(b);$('resultado-topos').textContent=`Puntos: ${pTp} (+${b}😊)`;V('fin-topos',1);}},1000);
};

// === CONTROLES TÁCTILES Y TECLADO ===
const K={};window.onbeforeunload=()=>save(0);
const limpiarKeys=()=>['arrowup','w','arrowdown','s','arrowleft','a','arrowright','d'].forEach(k=>K[k]=0);
window.onpointerup=limpiarKeys;

// Táctil Avión (arriba/abajo)
cElAv?.addEventListener('pointerdown',e=>{if(mg!=='avion')return;e.preventDefault();const r=cElAv.getBoundingClientRect();K[(e.clientY-r.top)<r.height/2?'arrowup':'arrowdown']=1;});
cElAv?.addEventListener('pointermove',e=>{if(mg!=='avion'||!e.buttons)return;const r=cElAv.getBoundingClientRect(),top=(e.clientY-r.top)<r.height/2;K.arrowup=top?1:0;K.arrowdown=top?0:1;});

// Táctil Atrapa Comida (mitad izq/der o arrastrar dedo)
cElAt?.addEventListener('pointerdown',e=>{if(mg!=='atrapa')return;e.preventDefault();const r=cElAt.getBoundingClientRect();if(esMovil())cX=C(((e.clientX-r.left)/r.width)*310,24,286);else K[(e.clientX-r.left)<r.width/2?'arrowleft':'arrowright']=1;});
cElAt?.addEventListener('pointermove',e=>{if(mg!=='atrapa'||(!e.buttons&&e.pointerType!=='touch'))return;const r=cElAt.getBoundingClientRect();cX=C(((e.clientX-r.left)/r.width)*310,24,286);});

// Multitáctil Ritmo FNF (tocar cada encuadre/columna)
const syncToquesFnf=e=>{
    if(mg!=='fnf')return;e.preventDefault();
    const r=cElFn.getBoundingClientRect(),g=MD[mk];
    g.t.forEach(k=>K[k]=0);
    for(const t of e.touches){const ln=C(Math.floor(((t.clientX-r.left)/r.width)*mk),0,mk-1);K[g.t[ln]]=1;}
    if(e.type==='touchstart')for(const t of e.changedTouches){const ln=C(Math.floor(((t.clientX-r.left)/r.width)*mk),0,mk-1);hitFn(ln);}
};
['touchstart','touchend','touchcancel'].forEach(ev=>cElFn?.addEventListener(ev,syncToquesFnf,{passive:false}));
cElFn?.addEventListener('pointerdown',e=>{if(mg!=='fnf'||e.pointerType==='touch')return;const r=cElFn.getBoundingClientRect(),ln=C(Math.floor(((e.clientX-r.left)/r.width)*mk),0,mk-1);K[MD[mk].t[ln]]=1;hitFn(ln);});

// Teclado PC
window.onkeydown=e=>{const k=e.key.toLowerCase();if((mg==='avion'&&['arrowup','w','arrowdown','s'].includes(k))||(mg==='atrapa'&&['arrowleft','a','arrowright','d'].includes(k)))e.preventDefault();if(!e.repeat){if(mg==='simon'&&['d','f','j','k'].includes(k))hitS(['d','f','j','k'].indexOf(k));if(mg==='fnf'){const l=MD[mk].t.indexOf(k);if(l!==-1)hitFn(l);}}K[k]=1;};
window.onkeyup=e=>{K[e.key.toLowerCase()]=0;};
on('input-nombre-jugador','keydown',e=>{if(e.key==='Enter')$('btn-confirmar-jugador').click();});
on('toggle-modo-fnf','click',()=>{mk=mk===4?6:4;const b=$('toggle-modo-fnf');b.textContent=mk===4?'4K - DIFÍCIL 🔥':'6K - NORMAL ⭐';b.classList.toggle('modo-normal',mk===6);});
document.querySelectorAll('.btn-cancion').forEach(b=>b.onclick=()=>goFnf(+b.dataset.song));
pads.forEach(p=>p.onpointerdown=e=>{e.preventDefault();hitS(+p.dataset.pad);});

[['btn-guardar',()=>{okJug=1;save(1);}],['btn-jugador',()=>menuJug(0)],['cerrar-menu-jugador',closeMn],['btn-confirmar-jugador',()=>{const n=$('input-nombre-jugador').value.trim();if(!n)return;const ok=load(n);V('menu-jugador',0);if(ok)enMn=0;else{okJug=1;save(0);menuPet(0);}}],['btn-cambiar-mascota',()=>menuPet(1)],['btn-elegir-otra-muerte',()=>menuPet(0)],['cerrar-menu-mascotas',closeMn],['btn-jugar',()=>{if(ene<15||com<10)return alert('¡Tu mascota está muy cansada o tiene hambre para jugar!');ene-=15;com-=10;ale=C(ale+20);ui();save(0);}],['btn-alimentar',()=>{com=C(com+25);ene=C(ene+5);if(com===100)suc++;ui();save(0);}],['btn-dormir',()=>{ene=C(ene+40);com=C(com-10);ui();save(0);}],['btn-limpiar',()=>{const a=$('agua');a.classList.remove('animar-agua');void a.offsetWidth;a.classList.add('animar-agua');suc=0;save(0);setTimeout(ui,350);}],['btn-reintentar',()=>{com=ene=ale=100;suc=0;V('menu-muerte',0);dis(0);ui();save(0);clk();}],['btn-minijuegos',openArc],['cerrar-minijuegos',closeArc],['elegir-avion',goAv],['reintentar-avion',goAv],['salir-avion',closeArc],['elegir-fnf',()=>{V('menu-minijuegos',0);V('menu-fnf',1);}],['volver-desde-fnf',()=>{V('menu-fnf',0);V('menu-minijuegos',1);}],['abortar-fnf',()=>{stopMg();V('vista-fnf',0);V('menu-fnf',1);}],['reintentar-fnf',()=>goFnf(sIdx)],['salir-fnf',closeArc],['elegir-atrapa',goAt],['reintentar-atrapa',goAt],['salir-atrapa',closeArc],['elegir-simon',goSi],['reintentar-simon',goSi],['salir-simon',closeArc],['abortar-simon',()=>{stopMg();V('vista-simon',0);V('menu-minijuegos',1);}],['elegir-topos',goTp],['reintentar-topos',goTp],['salir-topos',closeArc],['abortar-topos',()=>{stopMg();V('vista-topos',0);V('menu-minijuegos',1);}]].forEach(([i,f])=>on(i,'click',f));

(()=>{syncDispositivo();const d=getDB();if(d.u&&d.j[d.u])load(d.u);else{ui();menuJug(1);}})();