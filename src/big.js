
/* =====================================================================
   DATOS MASIVOS SIMULADOS · 8 locales, ~20.000 pedidos del día,
   una factura por pedido, conversaciones, stock por local y cámaras.
   Generador con semilla fija: siempre produce los mismos datos.
   ===================================================================== */
const rng=(s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;})(20261122);
const rint=(a,b)=>a+Math.floor(rng()*(b-a+1)), pick=a=>a[Math.floor(rng()*a.length)], pad=(n,l)=>String(n).padStart(l,'0');
const pesoPick=(arr,w)=>{let r=rng()*w.reduce((a,b)=>a+b,0);for(let i=0;i<arr.length;i++){r-=w[i];if(r<=0)return arr[i];}return arr[arr.length-1];};
const mil=n=>n.toLocaleString('es-EC');

const L45N=['Brasil','Gaspar','Cumbayá','Puembo','Madrid','Primavera','Marina','Coruña'];
const ZONA=n=>['Cumbayá','Puembo','Primavera'].includes(n)?'Valles':['Brasil','Marina'].includes(n)?'Norte':'Centro-norte';
const SECT={Brasil:['Quito Tenis','El Bosque','Iñaquito'],Gaspar:['El Batán','La Carolina','Bellavista'],'Cumbayá':['Cumbayá','Miravalle'],Puembo:['Puembo','Tumbaco'],Madrid:['La Floresta','La Vicentina'],Primavera:['La Primavera','Tumbaco'],Marina:['Monteserrín','El Inca'],'Coruña':['González Suárez','La Paz']};
const L45=L45N.map((n,i)=>({i,n,zona:ZONA(n),peso:i===0?1.55:.62+rng()*.85,cam:2,v:0,p:0,pos:0,pers:rint(2,13),fila:rint(0,3),nv:+(2.9+rng()*2.4).toFixed(1),camOff:0}));
[0,1,2].forEach(i=>L45[i].cam=3);L45[3].camOff=1;   // 19 cámaras, 18 en línea
L45[1].pers=14;L45[1].fila=6;L45[1].nv=4.1;L45[0].pers=9;L45[0].fila=1;L45[0].nv=3.8;L45[2].pers=6;L45[2].fila=2;L45[2].nv=7.8;L45[3].pers=4;L45[3].fila=0;L45[3].nv=4.4;L45[6].nv=5.6;
const locEst=l=>l.fila>=5?['al','Fila larga']:l.nv>6?['av','Mucho sobrante']:l.camOff?['av','Cámara sin señal']:['ok','Normal'];

const NOM=['Andrea','Carlos','María José','Luis','Gabriela','Diego','Daniela','Jorge','Paola','Santiago','Verónica','Esteban','Karla','Fernando','Lorena','Mateo','Valeria','Andrés','Camila','Juan Pablo','Sofía','Ricardo','Estefanía','Pablo','Mónica','Xavier','Cristina','Francisco','Natalia','Sebastián','Belén','Marco','Diana','Iván','Alejandra','Byron','Tatiana','Patricio','Silvia','Edison','Rocío','Wilson','Fernanda','Darío','Lucía','Hernán','Ximena','Óscar'];
const APE=['Paredes','Mena','Cárdenas','Vela','Torres','Jiménez','Andrade','Morales','Chávez','Tituaña','Guamán','Quishpe','Salazar','Proaño','Vásconez','Espinosa','Naranjo','Villacís','Cevallos','Almeida','Jaramillo','Montalvo','Carrera','Benítez','Tapia','Yánez','Herrera','Rosero','Pazmiño','Sánchez','Zambrano','Flores','Molina','Vinueza','Aguirre','Cabrera','Enríquez','Lema','Chiluisa','Suárez','Bravo','Acosta','Játiva','Recalde','Dávila'];
const nombre=()=>pick(NOM)+' '+pick(APE);
const DRV=Array.from({length:14},()=>nombre());

/* --- pedidos del día --- */
const P_ID=P.map(p=>p.id),P_W=[30,26,14,9,5,4,10,7,6,3,3,3,3,2,5,2];
const HORA_W=[.9,1.6,1.5,1.0,1.1,.9,1.1,.45];           // 06h … 13h
(function(){
  const N=7180,ts=new Uint16Array(N);
  for(let i=0;i<N;i++){const h=pesoPick([6,7,8,9,10,11,12,13],HORA_W);ts[i]=h*60+(h===13?rint(0,19):rint(0,59));}
  ts.sort();
  const locW=L45.map(l=>l.peso),locI=L45.map(l=>l.i),gen=new Array(N);
  for(let i=0;i<N;i++){
    const t=ts[i],li=pesoPick(locI,locW),L=L45[li],rc=rng();
    const canal=rc<.58?'Local':rc<.80?'WhatsApp':rc<.82?'Instagram':rc<.92?'Web':rc<.955?'Uber Eats':rc<.985?'PedidosYa':'Rappi';
    const app=canal==='Uber Eats'||canal==='PedidosYa'||canal==='Rappi';
    const modo=canal==='Local'?'En local':app?'Domicilio':rng()<.68?'Domicilio':'Retiro';
    const k=1+(rng()<.55)+(rng()<.2)+(rng()<.06),items={};let sub=0;
    for(let j=0;j<k;j++){const id=pesoPick(P_ID,P_W),p=byId(id);const q=p.c==='Panes'&&p.p<1?pick([1,2,2,3,4,4,6,6,8,10,12]):pick([1,1,1,2]);items[id]=(items[id]||0)+q;}
    let txt='';for(const id in items){const p=byId(id);sub+=p.p*items[id];txt+=(txt?', ':'')+items[id]+' × '+p.n;}
    const total=+(sub+(modo==='Domicilio'&&sub<15?2:0)).toFixed(2),rp=rng();
    const pago=app?'App':canal==='Local'?(rp<.5?'Efectivo':rp<.8?'Tarjeta':'DeUna'):(rp<.4?'Tarjeta':rp<.75?'DeUna':rp<.8?'Transferencia':'Efectivo');
    const cliente=canal==='Local'&&rng()<.82?'Consumidor final':nombre();
    let estado=3;if(canal!=='Local'){if(t>=795)estado=rng()<.45?0:1;else if(t>=780)estado=rng()<.5?1:2;else if(t>=750)estado=rng()<.2?2:3;}
    const o={id:0,cliente,items,txt,total,canal,modo,dest:modo==='Domicilio'?pick(SECT[L.n]):'Local '+L.n,pago,estado,hora:pad(Math.floor(t/60),2)+':'+pad(t%60,2),loc:li,t};
    if(modo==='Domicilio'){o.drv=rint(0,13);o.min=rint(17,44)+(rng()<.07?rint(6,18):0);}
    gen[i]=o;L.v+=total;L.p++;if(canal==='Local')L.pos+=total;
  }
  for(let i=0;i<N;i++)gen[i].id=281034-(N-1-i);
  const sedeLoc={281041:1,281040:1,281039:1,281038:1,281037:0,281036:6,281035:4};
  pedidos.forEach(o=>{o.loc=sedeLoc[o.id]??0;o.t=+o.hora.slice(0,2)*60+ +o.hora.slice(3);L45[o.loc].v+=o.total;L45[o.loc].p++;});
  for(let i=N-1;i>=0;i--)pedidos.push(gen[i]);
})();
RED.p=pedidos.length;RED.v=pedidos.reduce((s,o)=>s+o.total,0);RED.pers=L45.reduce((s,l)=>s+l.pers,0);RED.cam=L45.reduce((s,l)=>s+l.cam,0);
LOCS.forEach(l=>{const x=L45.find(y=>y.n===l.n);l.v=x.v;l.p=x.p;});
const DEL={n:0,apps:0,prop:0,ok:0,sum:0};
pedidos.forEach(o=>{if(o.modo!=='Domicilio')return;DEL.n++;const a=o.pago==='App';a?DEL.apps++:DEL.prop++;if(o.min){DEL.sum+=o.min;if(o.min<=45)DEL.ok++;}});
APPS[0][1]=pedidos.filter(o=>o.canal==='Uber Eats').length;APPS[1][1]=pedidos.filter(o=>o.canal==='PedidosYa').length;APPS[2][1]=pedidos.filter(o=>o.canal==='Rappi').length;APPS[3][1]=DEL.prop;

/* --- una factura por pedido --- */
(function(){
  const seq={},out=[];
  for(let i=pedidos.length-1;i>=0;i--){
    const o=pedidos[i];if(facturas.some(f=>f.ped===o.id))continue;
    const pe=o.canal==='Local'?'001':'002',key=o.loc+pe;seq[key]=(seq[key]||40000+rint(0,90000))+1;
    let b15=0;for(const id in o.items){const p=byId(id);if(p.c==='Pastelería'||p.c==='Bebidas')b15+=p.p*o.items[id];}
    const base=b15/1.15;
    out.push({n:pad(o.loc+1,3)+'-'+pe+'-'+pad(seq[key],9),cli:o.cliente,idf:o.cliente==='Consumidor final'?'9999999999999':'17'+rint(0,2)+'•••••'+pad(rint(0,99),2),tipo:'Factura',b0:o.total-b15,b15:base,iva:b15-base,total:o.total,
      est:o.t>=798&&rng()<.5?'En proceso':'Autorizado',ped:o.id,hora:o.hora,canal:o.canal==='Local'?'Caja '+L45[o.loc].n:o.canal,loc:o.loc,t:o.t});
  }
  facturas.forEach(f=>{const o=pedidos.find(p=>p.id===f.ped);f.loc=o?o.loc:1;f.t=+f.hora.slice(0,2)*60+ +f.hora.slice(3);});
  for(let i=out.length-1;i>=0;i--)facturas.push(out[i]);
})();

/* --- conversaciones --- */
const CONV_T=[
 ['Resuelto por IA','ok',o=>`Listo, pedido #${o} confirmado`,(n,o)=>[['yo','Buenas, quiero hacer un pedido para hoy'],['bot',`¡Hola, ${n}! Claro. ¿Qué te preparo?`],['yo','Media docena de rosa de agua y 4 enrollados'],['bot','Anotado: 6 × Rosa de agua y 4 × Enrollado, $3,30. ¿Retiras o te lo enviamos?'],['yo','Envío porfa'],['bot',`Listo, pedido #${o} confirmado. Llega en unos 40 minutos.`]],'Pedido tomado y cobrado por la IA, sin intervención humana.'],
 ['Resuelto por IA','ok',()=>'Abrimos todos los días de 06:30 a 20:30',n=>[['yo','Hasta qué hora atienden hoy?'],['bot',`¡Hola, ${n}! Abrimos todos los días de 06:30 a 20:30. Si quieres, te tomo el pedido por aquí.`],['yo','Gracias']],'Consulta de horario respondida al instante.'],
 ['Resuelto por IA','ok',()=>'Tu pedido va en camino, llega en 8 min',n=>[['yo','Dónde está mi pedido?'],['bot',`${n}, tu pedido va en camino y llega en unos 8 minutos.`],['yo','Ok gracias']],'Seguimiento de entrega. La IA informó la ubicación del repartidor.'],
 ['Resuelto por IA','ok',()=>'Sí, acaba de salir una hornada',n=>[['yo','Tienen croissant de chocolate?'],['bot','Sí, acaba de salir una hornada de croissant de chocolate, a $1,00. ¿Te separo algunos?'],['yo','Mañana paso']],'Consulta de producto de temporada.'],
 ['En curso','az',()=>'¿Retiras en local o te lo enviamos?',n=>[['yo','Quiero una torta de chocolate entera para mañana'],['bot',`Con gusto, ${n}. La torta entera de 12 porciones cuesta $26,00 y necesita 24 horas. ¿Retiras en local o te la enviamos?`]],'Pedido en curso. Falta que el cliente confirme la entrega.'],
 ['Cotización','av',()=>'Te envío la cotización para 60 personas',n=>[['yo','Necesito cotización de desayunos para 60 personas el jueves'],['bot',`Claro, ${n}. Desayuno de oficina para 60 personas: $171,00 con entrega incluida. Te envío la cotización formal.`],['yo','Perfecto, la reviso']],'Lead corporativo. Cotización enviada, espera aprobación.'],
 ['Derivado a persona','al',()=>'Mi pedido llegó incompleto',n=>[['yo','Mi pedido llegó incompleto, faltaron 2 cachos'],['bot',`Lamento el inconveniente, ${n}. Ya pasé tu caso a una persona del equipo con el detalle del pedido.`]],'Reclamo por pedido incompleto. Derivado con el historial completo.']
];
(function(){
  const W=[30,20,18,12,7,4,3],idx=[0,1,2,3,4,5,6];
  for(let i=0;i<428;i++){
    const k=pesoPick(idx,W),T=CONV_T[k],t=805-Math.floor(i*.9)-rint(0,2),n=nombre(),canal=pesoPick(['WhatsApp','Instagram','Facebook','Web'],[74,13,8,5]);
    convs.push({id:'g'+i,q:canal==='Instagram'&&rng()<.5?'@'+norm(n.split(' ')[0])+'.'+norm(n.split(' ').pop()).slice(0,3):n,canal,t:pad(Math.floor(t/60),2)+':'+pad(t%60,2),tag:T[0],k:T[1],prev:T[2](281034-rint(0,900)),gen:k});
  }
})();
function convCarga(c){if(c.ms)return;const T=CONV_T[c.gen],n=c.q.replace('@','').split(/[ .]/)[0];c.ms=T[3](n.charAt(0).toUpperCase()+n.slice(1),281034-rint(0,900));c.res=T[4];}

/* --- stock por local y cámaras --- */
const STK_P=['pinllo','agua','enrollado','cachito','guagua','torta'];
const STOCK=L45.map(l=>[rint(90,360),rint(80,260),rint(30,160),rint(10,95),rint(20,150),rint(6,34)]);
STOCK[4][0]=41;STOCK[6][3]=7;
const stockDe=i=>{const k=LOCS.findIndex(l=>l.n===L45[i].n);return k>=0?stockLoc.map(r=>r[1][k]):STOCK[i];};
const CAMS=[];L45.forEach(l=>{for(let c=0;c<l.cam;c++){const off=l.camOff&&c===l.cam-1;CAMS.push({loc:l.i,n:['Salón','Vitrina','Caja'][c],off,pers:off?0:c===0?l.pers:rint(0,4),fila:c===0?l.fila:0,up:off?rint(12,95)+' min sin señal':'En línea'});}});

/* =====================================================================
   Tabla de datos genérica: búsqueda, filtros, orden y paginación
   ===================================================================== */
let LOCSEL=-1;
const DT={};
function dtable(key,cfg){
  const st=DT[key]=Object.assign(DT[key]||{q:'',pg:0,f:{},s:-1,dir:1},{cfg});
  return `<div class="dt" data-dt="${key}"><div class="dt-bar"><label class="dt-q">${ic('search')}<input type="search" data-dtq placeholder="${cfg.ph}" value="${esc(st.q)}" aria-label="${cfg.ph}"></label>
   ${(cfg.filtros||[]).map((f,i)=>`<select data-dtf="${i}" aria-label="${f.ops[0][1]}">${f.ops.map(o=>`<option value="${o[0]}" ${st.f[i]===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select>`).join('')}
   <span class="dt-n" data-dtn></span></div><div class="tabla-x" data-dtb></div><div class="dt-pie" data-dtp></div></div>`;
}
function dtPinta(key){
  const st=DT[key],c=st.cfg,box=document.querySelector(`[data-dt="${key}"]`);if(!box)return;
  const q=norm(st.q.trim());let rows=c.rows();
  if(c.loc&&LOCSEL>=0)rows=rows.filter(o=>c.loc(o)===LOCSEL);
  (c.filtros||[]).forEach((f,i)=>{const v=st.f[i];if(v)rows=rows.filter(o=>f.fn(o,v));});
  if(q)rows=rows.filter(o=>norm(c.busca(o)).includes(q));
  if(st.s>=0&&c.cols[st.s].s){const s=c.cols[st.s].s;rows=[...rows].sort((a,b)=>{const x=s(a),y=s(b);return (x<y?-1:x>y?1:0)*st.dir;});}
  const pp=innerWidth<=820?10:c.pp||25,tot=rows.length,pgs=Math.max(1,Math.ceil(tot/pp));st.pg=Math.min(st.pg,pgs-1);
  const pag=rows.slice(st.pg*pp,st.pg*pp+pp);
  box.querySelector('[data-dtb]').innerHTML=`<table><thead><tr>${c.cols.map((k,i)=>`<th class="${k.c||''} ${k.s?'ord':''}" ${k.s?`data-dts="${i}"`:''}>${k.h}${st.s===i?(st.dir>0?' ↑':' ↓'):''}</th>`).join('')}</tr></thead><tbody>${pag.map(o=>`<tr ${c.attr?c.attr(o):''}>${c.cols.map(k=>`<td class="${k.c||''}">${k.r(o)}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${c.cols.length}" class="muted">Sin resultados con esos filtros.</td></tr>`}</tbody></table>`;
  box.querySelector('[data-dtn]').textContent=`${mil(tot)} ${tot===1?c.uno:c.plural}${LOCSEL>=0&&c.loc?' · '+L45[LOCSEL].n:''}`;
  box.querySelector('[data-dtp]').innerHTML=tot>pp?`<span>${mil(st.pg*pp+1)}–${mil(Math.min(tot,st.pg*pp+pp))} de ${mil(tot)}</span><span class="dt-nav"><button class="mini" data-dtg="0" ${st.pg?'':'disabled'}>« Inicio</button><button class="mini" data-dtg="${st.pg-1}" ${st.pg?'':'disabled'}>‹ Anterior</button><b>Página ${mil(st.pg+1)} de ${mil(pgs)}</b><button class="mini" data-dtg="${st.pg+1}" ${st.pg<pgs-1?'':'disabled'}>Siguiente ›</button></span>`:'';
  tablasMovil();
}
const dtAll=()=>$$('#vista .dt').forEach(d=>dtPinta(d.dataset.dt));
$('#vista').addEventListener('input',e=>{const d=e.target.closest('.dt');if(!d)return;const st=DT[d.dataset.dt];
  if(e.target.matches('[data-dtq]')){st.q=e.target.value;st.pg=0;dtPinta(d.dataset.dt);}
  if(e.target.matches('[data-dtf]')){st.f[+e.target.dataset.dtf]=e.target.value;st.pg=0;dtPinta(d.dataset.dt);}});
$('#vista').addEventListener('click',e=>{const d=e.target.closest('.dt');if(!d)return;const st=DT[d.dataset.dt];let b;
  if(b=e.target.closest('[data-dtg]')){st.pg=+b.dataset.dtg;dtPinta(d.dataset.dt);d.scrollIntoView({block:'nearest'});}
  if(b=e.target.closest('[data-dts]')){const i=+b.dataset.dts;if(st.s===i)st.dir=-st.dir;else{st.s=i;st.dir=-1;}dtPinta(d.dataset.dt);}
  if(b=e.target.closest('[data-loc45]')){selLocal45(+b.dataset.loc45);}});
const _pp=pintarPanel;pintarPanel=function(){_pp();dtAll();};

function selLocal45(i){LOCSEL=i;$('#plocal').value=String(i);if(i>=0&&(pv==='resumen'||pv==='locales'))pv='locales';pintarPanel();toast(i<0?'Mostrando los 8 locales':'Mostrando: '+L45[i].n);}
$('#plocal').innerHTML=`<option value="-1">Los 8 locales</option>`+L45.map(l=>`<option value="${l.i}">${l.n}</option>`).join('');
$('#plocal').oninput=e=>selLocal45(+e.target.value);
const estOps=[['','Todos los estados'],['0','Recibido'],['1','En preparación'],['2','En camino / listo'],['3','Entregado']];
const canOps=[['','Todos los canales'],...['Local','WhatsApp','Web','Instagram','Uber Eats','PedidosYa','Rappi'].map(c=>[c,c])];
const btnAv=o=>o.estado<3?`<button class="mini p" data-av="${o.id}">${['Aceptar','Despachar','Entregado'][o.estado]}</button>`:'';

/* ---------------- Pedidos ---------------- */
VISTAS.pedidos=()=>{
  const l=LOCSEL>=0?pedidos.filter(o=>o.loc===LOCSEL):pedidos,cur=l.filter(o=>o.estado<3).length,v=l.reduce((s,o)=>s+o.total,0),dig=l.filter(o=>o.canal!=='Local').length;
  return `
  <div class="tarj kpi c3"><span class="l">Pedidos de hoy</span><span class="v num">${mil(l.length)}</span><span class="d">${LOCSEL>=0?L45[LOCSEL].n:'8 locales y tienda en línea'}</span></div>
  <div class="tarj kpi c3"><span class="l">En curso ahora</span><span class="v num">${mil(cur)}</span><span class="d">${mil(l.filter(o=>o.estado===0).length)} por aceptar</span></div>
  <div class="tarj kpi c3"><span class="l">Ticket promedio</span><span class="v num">${usd(v/Math.max(1,l.length))}</span><span class="d">${usd(v)} vendidos</span></div>
  <div class="tarj kpi c3"><span class="l">Pedidos digitales</span><span class="v num">${Math.round(dig/Math.max(1,l.length)*100)} %</span><span class="d">${mil(dig)} por WhatsApp, web y apps</span></div>
  <div class="tarj c12"><h3>Todos los pedidos <small>Haz clic en una fila para ver el detalle</small></h3>
  ${dtable('ped',{rows:()=>pedidos,loc:o=>o.loc,ph:'Buscar por número, cliente o producto',uno:'pedido',plural:'pedidos',busca:o=>o.id+' '+o.cliente+' '+o.txt+' '+o.dest,attr:o=>`data-ped="${o.id}"`,
    filtros:[{ops:estOps,fn:(o,v)=>o.estado===+v},{ops:canOps,fn:(o,v)=>o.canal===v}],
    cols:[{h:'Pedido',s:o=>o.id,r:o=>`<b>#${o.id}</b><small>${o.hora}</small>`},{h:'Cliente y detalle',r:o=>`${esc(o.cliente)}<small>${esc(o.txt)}</small>`},{h:'Local',r:o=>L45[o.loc].n},{h:'Canal',r:o=>o.canal},{h:'Entrega',r:o=>o.modo},{h:'Pago',r:o=>o.pago},
          {h:'Total',c:'n',s:o=>o.total,r:o=>usd(o.total)},{h:'Estado',r:o=>`<span class="pill ${estPill[o.estado]}">${estTxt(o)}</span>`},{h:'',r:btnAv}]})}</div>`;
};

/* ---------------- Facturación ---------------- */
const _fac=VISTAS.facturacion;
VISTAS.facturacion=()=>{
  const l=LOCSEL>=0?facturas.filter(f=>f.loc===LOCSEL):facturas,tot=l.reduce((s,f)=>s+f.total,0),aut=l.filter(f=>f.est==='Autorizado').length,iva=l.reduce((s,f)=>s+f.iva,0),dev=facturas.filter(f=>f.est==='Devuelta');
  const cier=L45.map(x=>({loc:x.i,pos:x.pos,dif:x.i===2?12.5:0}));
  return `
  <div class="tarj kpi c3"><span class="l">Facturado hoy</span><span class="v num">${usd(tot)}</span><span class="d">${mil(l.length)} comprobantes</span></div>
  <div class="tarj kpi c3"><span class="l">Autorizados por el SRI</span><span class="v num">${(aut/l.length*100).toFixed(1).replace('.',',')} %</span><span class="d">respuesta promedio: 2,1 s</span></div>
  <div class="tarj kpi c3"><span class="l">Por cobrar a empresas</span><span class="v num">${usd(cxc.reduce((s,c)=>s+c[2],0))}</span><span class="d" style="color:var(--rojo)">${usd(7300)} vencido</span></div>
  <div class="tarj kpi c3"><span class="l">IVA generado hoy</span><span class="v num">${usd(iva)}</span><span class="d">pan con tarifa 0 %; pastelería 15 %</span></div>
  ${dev.length?`<div class="tarj ia c12" style="flex-direction:row;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:240px"><h3>Comprobante devuelto por el SRI <span class="sello-ia">IA</span></h3><p style="margin-top:8px;font-size:.92rem">Factura ${dev[0].n} de <b style="color:#fff">${dev[0].cli}</b>. ${dev[0].motivo} Encontré el RUC correcto en el pedido anterior del cliente y dejé la corrección lista.</p></div><button class="btn chico" data-fixfac>Corregir y reenviar</button></div>`:''}
  <div class="tarj c12"><h3>Comprobantes electrónicos <small>Uno por cada venta, en caja o en línea</small></h3>
  ${dtable('fac',{rows:()=>facturas,loc:f=>f.loc,ph:'Buscar por número, cliente o pedido',uno:'comprobante',plural:'comprobantes',busca:f=>f.n+' '+f.cli+' '+(f.ped||'')+' '+f.canal,attr:f=>f.ped?`data-ped="${f.ped}"`:'',
    filtros:[{ops:[['','Todos los estados'],['Autorizado','Autorizado'],['En proceso','En proceso'],['Devuelta','Devuelta']],fn:(f,v)=>f.est===v},{ops:[['','Todos los tipos'],['Factura','Factura'],['Nota de crédito','Nota de crédito']],fn:(f,v)=>f.tipo===v}],
    cols:[{h:'Comprobante',r:f=>`<b>${f.n}</b><small>${f.tipo} · ${f.hora}</small>`},{h:'Cliente',r:f=>`${esc(f.cli)}<small>${f.idf}</small>`},{h:'Origen',r:f=>`${f.canal}${f.ped?`<small>Pedido #${f.ped}</small>`:''}`},
          {h:'Base 0 %',c:'n',r:f=>usd(f.b0)},{h:'Base 15 %',c:'n',r:f=>usd(f.b15)},{h:'IVA',c:'n',r:f=>usd(f.iva)},{h:'Total',c:'n',s:f=>f.total,r:f=>(f.total<0?'−':'')+usd(Math.abs(f.total))},
          {h:'SRI',r:f=>`<span class="pill ${f.est==='Autorizado'?'ok':f.est==='Devuelta'?'al':'av'}">${f.est}</span>`},{h:'',r:f=>`<button class="mini" data-ride="${f.n}">RIDE</button>`}]})}</div>
  <div class="tarj c6"><h3>Cuentas por cobrar <small>4 de 23 clientes corporativos</small></h3><div class="tabla-x"><table><thead><tr><th>Cliente</th><th class="n">Saldo</th><th>Estado</th><th></th></tr></thead><tbody>
   ${cxc.map(c=>`<tr><td><b>${c[0]}</b><small>${c[1]}</small></td><td class="n">${usd(c[2])}</td><td><span class="pill ${c[4]}">${c[3]}</span></td><td>${c[4]!=='ok'?`<button class="mini p" data-cobro="${c[0]}">Recordar</button>`:''}</td></tr>`).join('')}</tbody></table></div></div>
  <div class="tarj c6"><h3>Cierre de caja <small>7 de 8 locales cuadrados</small></h3>
  ${dtable('cie',{rows:()=>cier,loc:c=>c.loc,ph:'Buscar local',uno:'local',plural:'locales',pp:6,busca:c=>L45[c.loc].n,
    cols:[{h:'Local',r:c=>`<b>${L45[c.loc].n}</b>`},{h:'POS',c:'n',s:c=>c.pos,r:c=>usd(c.pos)},{h:'Conciliado',c:'n',r:c=>usd(c.pos-c.dif)},{h:'Estado',s:c=>-c.dif,r:c=>`<span class="pill ${c.dif?'al':'ok'}">${c.dif?'Faltan '+usd(c.dif):'Cuadrado'}</span>`}]})}</div>`;
};

/* ---------------- Inventario ---------------- */
VISTAS.inventario=()=>`
  <div class="tarj ia c12" style="flex-direction:row;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:240px"><h3>Traslado sugerido <span class="sello-ia">IA</span></h3><p style="margin-top:8px;font-size:.92rem"><b style="color:#fff">Gaspar</b> se queda sin rosa de agua en 35 minutos (${stockLoc[0][1][1]} unidades y la cámara ve la bandeja al 24 %). <b style="color:#fff">Brasil</b> tiene ${stockLoc[0][1][0]}. Sugiero enviar 120 con el repartidor que sale a las 14:20 hacia el norte.</p></div><button class="btn chico" data-traslado>Aprobar traslado</button></div>
  <div class="tarj c12"><h3>Producto terminado por local <small>POS + conteo por cámara, actualizado hace 2 min</small></h3>
  ${dtable('stk',{rows:()=>L45,loc:l=>l.i,ph:'Buscar local o zona',uno:'local',plural:'locales',pp:15,busca:l=>l.n+' '+l.zona,attr:l=>`data-loc45="${l.i}"`,
    filtros:[{ops:[['','Todas las zonas'],...['Norte','Centro-norte','Valles'].map(z=>[z,z])],fn:(l,v)=>l.zona===v},{ops:[['','Todo el stock'],['b','Con producto por agotarse']],fn:l=>stockDe(l.i).some((q,j)=>q<[60,50,25,10,20,6][j])}],
    cols:[{h:'Local',r:l=>`<b>${l.n}</b><small>${l.zona}</small>`},...STK_P.map((id,j)=>({h:byId(id).n.split(' ').slice(0,2).join(' '),c:'n',s:l=>stockDe(l.i)[j],r:l=>{const q=stockDe(l.i)[j];return `<span class="${q<[60,50,25,10,20,6][j]?'bajo':''}">${q}</span>`;}})),
          {h:'Total',c:'n',s:l=>stockDe(l.i).reduce((a,b)=>a+b,0),r:l=>mil(stockDe(l.i).reduce((a,b)=>a+b,0))}]})}</div>
  ${_inv()}`;

/* ---------------- Delivery ---------------- */
const _del=VISTAS.delivery;
VISTAS.delivery=()=>_del().replace(/<div class="tarj c12"><h3>Por despachar[\s\S]*$/,`<div class="tarj c12"><h3>Entregas de hoy <small>Propias y de apps, con repartidor y tiempo real de entrega</small></h3>
  ${dtable('del',{rows:()=>pedidos.filter(o=>o.modo==='Domicilio'),loc:o=>o.loc,ph:'Buscar por pedido, cliente o repartidor',uno:'entrega',plural:'entregas',busca:o=>o.id+' '+o.cliente+' '+o.dest+' '+(o.drv!=null?DRV[o.drv]:''),attr:o=>`data-ped="${o.id}"`,
    filtros:[{ops:estOps,fn:(o,v)=>o.estado===+v},{ops:[['','A tiempo y tarde'],['t','Solo tarde'],['a','Solo apps']],fn:(o,v)=>v==='t'?o.min>45:o.pago==='App'}],
    cols:[{h:'Pedido',s:o=>o.id,r:o=>`<b>#${o.id}</b><small>${o.hora}</small>`},{h:'Cliente',r:o=>`${esc(o.cliente)}<small>${esc(o.txt)}</small>`},{h:'Sale de',r:o=>L45[o.loc].n},{h:'Canal',r:o=>o.canal},
          {h:'Repartidor',r:o=>o.pago==='App'?'<span class="muted">Flota de la app</span>':o.drv!=null?DRV[o.drv]:'Por asignar'},{h:'Tiempo',c:'n',s:o=>o.min||0,r:o=>o.estado===3&&o.min?`<span class="${o.min>45?'bajo':''}">${o.min} min</span>`:'—'},
          {h:'Total',c:'n',s:o=>o.total,r:o=>usd(o.total)},{h:'Estado',r:o=>`<span class="pill ${estPill[o.estado]}">${estTxt(o)}</span>`},{h:'',r:btnAv}]})}</div>`);

/* ---------------- Locales (los 45) ---------------- */
NAV.splice(3,0,['locales','Locales','store']);
VISTAS.locales=()=>{
  const av=L45.filter(l=>locEst(l)[0]!=='ok').length,s=LOCSEL>=0?L45[LOCSEL]:null;
  return `
  <div class="tarj kpi c3"><span class="l">Locales abiertos</span><span class="v num">8 de 8</span><span class="d">Quito y los valles</span></div>
  <div class="tarj kpi c3"><span class="l">Con avisos</span><span class="v num">${av}</span><span class="d">filas, sobrante o cámaras</span></div>
  <div class="tarj kpi c3"><span class="l">Venta promedio por local</span><span class="v num">${usd(RED.v/8)}</span><span class="d">${mil(Math.round(RED.p/8))} pedidos cada uno</span></div>
  <div class="tarj kpi c3"><span class="l">Cámaras en línea</span><span class="v num">${CAMS.filter(c=>!c.off).length} de ${CAMS.length}</span><span class="d">${RED.pers} personas en los locales</span></div>
  ${s?`<div class="tarj ia c12"><h3>${s.n} <small style="color:#E3CFB6">${s.zona} · ${s.cam} cámaras</small></h3><div class="kp3" style="grid-template-columns:repeat(6,1fr);border:0;padding:0;margin:0">
    <div><b class="num">${usd(s.v)}</b><span>ventas de hoy</span></div><div><b class="num">${mil(s.p)}</b><span>pedidos</span></div><div><b class="num">${usd(s.v/s.p)}</b><span>ticket promedio</span></div>
    <div><b class="num">${String(s.nv).replace('.',',')} %</b><span>pan no vendido</span></div><div><b class="num">${s.pers}</b><span>personas ahora</span></div><div><b class="num">${s.fila}</b><span>en fila</span></div></div>
    <div class="ctl"><button class="btn chico" data-pv="pedidos">Ver sus pedidos</button><button class="btn chico claro" data-pv="facturacion">Ver su facturación</button><button class="btn chico claro" data-pv="inventario">Ver su stock</button><button class="mini" data-todos>Volver a los 8</button></div></div>`:''}
  <div class="tarj c12"><h3>Los 8 locales <small>Haz clic en un local para filtrar toda la plataforma</small></h3>
  ${dtable('loc',{rows:()=>L45,ph:'Buscar local o zona',uno:'local',plural:'locales',pp:15,busca:l=>l.n+' '+l.zona,attr:l=>`data-loc45="${l.i}"`,
    filtros:[{ops:[['','Todas las zonas'],...['Norte','Centro-norte','Valles'].map(z=>[z,z])],fn:(l,v)=>l.zona===v},{ops:[['','Todos los estados'],['a','Solo con avisos']],fn:l=>locEst(l)[0]!=='ok'}],
    cols:[{h:'Local',s:l=>l.n,r:l=>`<b>${l.n}</b><small>${l.zona}</small>`},{h:'Ventas',c:'n',s:l=>l.v,r:l=>usd(l.v)},{h:'Pedidos',c:'n',s:l=>l.p,r:l=>mil(l.p)},{h:'Ticket',c:'n',s:l=>l.v/l.p,r:l=>usd(l.v/l.p)},
          {h:'No vendido',c:'n',s:l=>l.nv,r:l=>`<span class="${l.nv>6?'bajo':''}">${String(l.nv).replace('.',',')} %</span>`},{h:'Personas',c:'n',s:l=>l.pers,r:l=>l.pers},{h:'Fila',c:'n',s:l=>l.fila,r:l=>l.fila},
          {h:'Cámaras',c:'n',r:l=>`${l.cam-l.camOff} de ${l.cam}`},{h:'Estado',s:l=>locEst(l)[0],r:l=>`<span class="pill ${locEst(l)[0]}">${locEst(l)[1]}</span>`}]})}</div>`;
};
DT.loc={q:'',pg:0,f:{},s:1,dir:-1};

/* ---------------- Centro de mando: tarjeta de locales con datos reales ---------------- */
const _res=VISTAS.resumen;
VISTAS.resumen=()=>_res().replace(/<div class="tarj c8"><h3>Locales[\s\S]*?<\/table><\/div><\/div>/,()=>{
  const top=[...L45].sort((a,b)=>(locEst(b)[0]!=='ok')-(locEst(a)[0]!=='ok')||b.v-a.v).slice(0,6);
  return `<div class="tarj c8"><h3>Locales <small>8 en total · primero los que tienen avisos</small></h3><div class="tabla-x"><table><thead><tr><th>Local</th><th class="n">Ventas</th><th class="n">Pedidos</th><th class="n">No vendido</th><th class="n">Personas</th><th class="n">Fila</th><th>Estado</th></tr></thead><tbody>
   ${top.map(l=>`<tr data-loc45="${l.i}" style="cursor:pointer"><td><b>${l.n}</b></td><td class="n">${usd(l.v)}</td><td class="n">${mil(l.p)}</td><td class="n"><span class="${l.nv>6?'bajo':''}">${String(l.nv).replace('.',',')} %</span></td><td class="n">${l.pers}</td><td class="n">${l.fila}</td><td><span class="pill ${locEst(l)[0]}">${locEst(l)[1]}</span></td></tr>`).join('')}</tbody></table></div>
   <button class="mini" data-pv="locales" style="align-self:flex-start">Ver los 8 locales</button></div>`;});
$('#vista').addEventListener('click',e=>{if(e.target.closest('button,.dt'))return;const r=e.target.closest('tr[data-loc45]');if(r)selLocal45(+r.dataset.loc45);});
$('#vista').addEventListener('click',e=>{if(e.target.closest('[data-todos]'))selLocal45(-1);});

/* ---------------- Visión: las 97 cámaras ---------------- */
const _vis=VISTAS.vision;
VISTAS.vision=()=>_vis()+`<div class="tarj c12"><h3>Todas las cámaras <small>${CAMS.length} en 8 locales</small></h3>
  ${dtable('cam',{rows:()=>CAMS,loc:c=>c.loc,ph:'Buscar local o cámara',uno:'cámara',plural:'cámaras',pp:12,busca:c=>L45[c.loc].n+' '+c.n,
    filtros:[{ops:[['','Todas'],['f','Con fila de 4 o más'],['o','Sin señal']],fn:(c,v)=>v==='f'?c.fila>=4:c.off}],
    cols:[{h:'Local',s:c=>L45[c.loc].n,r:c=>`<b>${L45[c.loc].n}</b><small>${L45[c.loc].zona}</small>`},{h:'Cámara',r:c=>c.n},{h:'Personas',c:'n',s:c=>c.pers,r:c=>c.off?'—':c.pers},{h:'En fila',c:'n',s:c=>c.fila,r:c=>c.off?'—':`<span class="${c.fila>=5?'bajo':''}">${c.fila}</span>`},
          {h:'Estado',s:c=>c.off?1:0,r:c=>`<span class="pill ${c.off?'av':'ok'}">${c.up}</span>`}]})}</div>`;

/* ---------------- Conversaciones: más de mil ---------------- */
const CV={q:'',f:'',n:40};
VISTAS.conversaciones=()=>{
  const q=norm(CV.q);let l=convs;if(CV.f)l=l.filter(c=>c.k===CV.f);if(q)l=l.filter(c=>norm(c.q+' '+c.prev+' '+c.canal).includes(q));
  const c=convs.find(x=>x.id===convSel)||convs[0];if(c.gen!=null)convCarga(c);
  const cnt=k=>convs.filter(x=>x.k===k).length;
  return `<div class="tarj kpi c3"><span class="l">Conversaciones de hoy</span><span class="v num">${mil(convs.length)}</span><span class="d">WhatsApp, Instagram, Facebook y web</span></div>
  <div class="tarj kpi c3"><span class="l">Resueltas por la IA</span><span class="v num">${Math.round(cnt('ok')/convs.length*100)} %</span><span class="d">${mil(cnt('ok'))} sin intervención</span></div>
  <div class="tarj kpi c3"><span class="l">Necesitan a una persona</span><span class="v num">${cnt('al')}</span><span class="d">reclamos y casos especiales</span></div>
  <div class="tarj kpi c3"><span class="l">Cotizaciones abiertas</span><span class="v num">${cnt('av')}</span><span class="d">leads corporativos</span></div>
  <div class="tarj c12 inbox"><div class="lista"><div class="cv-bar"><label class="dt-q">${ic('search')}<input type="search" id="cvQ" placeholder="Buscar conversación" value="${esc(CV.q)}" aria-label="Buscar conversación"></label>
     <select id="cvF" aria-label="Filtrar"><option value="">Todas · ${mil(convs.length)}</option><option value="al" ${CV.f==='al'?'selected':''}>Necesitan persona · ${cnt('al')}</option><option value="av" ${CV.f==='av'?'selected':''}>Cotizaciones · ${cnt('av')}</option><option value="az" ${CV.f==='az'?'selected':''}>En curso · ${cnt('az')}</option></select></div>
   <div id="cvL">${l.slice(0,CV.n).map(x=>`<button class="conv" aria-pressed="${x.id===c.id}" data-conv="${x.id}"><span class="avatar">${x.q.replace('@','').slice(0,2).toUpperCase()}</span><span style="min-width:0"><b>${esc(x.q)}<time>${x.t}</time></b><span>${esc(x.prev)}</span><span class="pill ${x.k}" style="margin-top:5px">${x.tag}</span></span></button>`).join('')||'<p class="muted" style="padding:16px">Sin resultados.</p>'}
   ${l.length>CV.n?`<button class="mini" id="cvMas" style="margin:12px 16px">Cargar más · quedan ${mil(l.length-CV.n)}</button>`:''}</div></div>
   <div class="hilo"><div class="cabh"><div><b>${esc(c.q)}</b><br><span class="muted" style="font-size:.84rem">${c.canal} · ${c.t}</span></div><div class="ctl"><span class="pill ${c.k}">${c.tag}</span><button class="mini" data-tomar>Tomar conversación</button></div></div>
   <div class="resum"><span class="sello-ia">IA</span> ${esc(c.res)}</div>
   <div class="ms">${c.ms.map(m=>`<div class="m ${m[0]}">${esc(m[1])}</div>`).join('')}</div>
   <form class="resp" id="respForm"><input id="respIn" type="text" placeholder="Responder como agente…" aria-label="Responder"><button class="mini p" type="submit">Enviar</button></form></div></div>`;
};
$('#vista').addEventListener('input',e=>{
  if(e.target.id==='cvQ'){CV.q=e.target.value;CV.n=40;pintarPanel();const i=$('#cvQ');i.focus();i.setSelectionRange(i.value.length,i.value.length);}
  if(e.target.id==='cvF'){CV.f=e.target.value;CV.n=40;pintarPanel();}});
$('#vista').addEventListener('click',e=>{if(e.target.closest('#cvMas')){const y=$('.inbox .lista').scrollTop;CV.n+=40;pintarPanel();$('.inbox .lista').scrollTop=y;}});

if(!$('#panel').hidden)pintarPanel();
