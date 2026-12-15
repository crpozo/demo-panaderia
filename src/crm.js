
/* =====================================================================
   ÁREA COMERCIAL (CRM) y REPORTES
   ===================================================================== */
const VEND=['Paola Villacís','Andrés Proaño','Gabriela Naranjo','Luis Cevallos','Mónica Almeida','Diego Jaramillo']
 .map((n,i)=>({i,n,zona:['Norte','Centro-norte','Centro-norte','Valles','Cuentas clave','Cuentas clave'][i],meta:[18000,22000,20000,17000,42000,38000][i],mes:0,vis:rint(2,7)}));
const C_TIPO=['Colegio','Unidad Educativa','Hotel','Clínica','Cafetería','Restaurante','Catering','Constructora','Consultora','Centro Médico','Hostal','Academia','Cooperativa','Guardería','Gimnasio','Coworking'];
const C_NOM=['Los Arupos','Altavista','El Bosque','Cumbres','Vida Plena','Mirasierra','La Colina','Río Blanco','Los Olivos','Monteverde','El Prado','Bellavista','Los Cedros','Valle Alto','Nueva Era','Horizonte','El Rosal','Las Orquídeas','Andes Sur','Los Pinos','La Pradera','San Gabriel','El Jardín','Las Palmas','El Portal','Nuevo Amanecer','Sierra Azul','El Molino','La Estación','Puerta del Sol','Los Sauces','El Roble','Tierra Alta','La Fuente'];
const FREQ=[['Diario',1],['Semanal',7],['Quincenal',15],['Mensual',30]];
const CUENTAS=[];(function(){const usados=new Set();
  while(CUENTAS.length<164){const tipo=pick(C_TIPO),n=tipo+' '+pick(C_NOM);if(usados.has(n))continue;usados.add(n);
    const f=pesoPick(FREQ,[22,40,20,18]),mensual=Math.round((tipo==='Hotel'||tipo==='Catering'?rint(900,6800):tipo.includes('Colegio')||tipo.includes('Educativa')?rint(600,4200):rint(120,2400))/10)*10;
    const r=rng(),ult=r<.74?rint(0,f[1]):r<.9?rint(f[1]*2,f[1]*3+6):rint(61,140),alta=rint(4,1400);
    const estado=ult>60?'Inactiva':ult>f[1]*1.8?'En riesgo':alta<30?'Nueva':'Activa',clave=mensual>3600;
    CUENTAS.push({id:CUENTAS.length,n,tipo,zona:pick(['Norte','Centro-norte','Centro-norte','Valles']),vend:0,mensual,ult,freq:f[0],estado,alta,saldo:rng()<.3?Math.round(mensual*rng()*1.2):0,venc:rng()<.07,contacto:nombre(),clave});}
  CUENTAS.forEach(c=>{const cand=VEND.filter(v=>c.clave?v.zona==='Cuentas clave':v.zona===c.zona);c.vend=pick(cand).i;if(c.estado!=='Inactiva')VEND[c.vend].mes+=c.mensual*(.55+rng()*.5);});
  VEND.forEach(v=>v.mes=Math.round(v.meta*(.6+rng()*.62)));
  ['Constructora Andes Sur','Unidad Educativa Los Arupos','Clínica Vida Plena','Hotel Cumbres'].forEach((n,i)=>{const c=CUENTAS.find(x=>x.n===n)||CUENTAS[i];c.n=n;c.estado=i===2?'En riesgo':'Activa';c.saldo=cxc[i][2];c.venc=i===2;});
})();
const ETAPAS=['Prospecto','Contactado','Cotización enviada','Negociación','Ganada'];
const OP_PROX=[['Hacer la primera llamada','Enviar el catálogo corporativo','Agendar visita con muestras'],['Enviar la cotización','Confirmar número de personas','Llevar degustación a la oficina'],['Dar seguimiento a la cotización','Resolver dudas de facturación','Ajustar el menú al presupuesto'],['Cerrar condiciones de crédito','Definir ruta y hora de entrega','Enviar el contrato'],['Programar la primera entrega','Presentar al equipo de reparto','Activar facturación mensual']];
const OPS=[];let nOp=5200;(function(){
  for(let i=0;i<76;i++){const nueva=rng()<.45,c=nueva?null:pick(CUENTAS),tipo=nueva?pick(C_TIPO):c.tipo,n=nueva?tipo+' '+pick(C_NOM):c.n,e=pesoPick([0,1,2,3,4,5],[30,24,20,12,10,4]);
    OPS.push({id:nOp++,n,tipo,cta:c?c.id:-1,vend:c?c.vend:rint(0,5),etapa:e,monto:Math.round(rint(180,5200)/10)*10,dias:rint(0,e===4?20:26),prob:e===5?0:e===4?100:Math.min(95,[12,28,46,68][e]+rint(-8,18)),
      origen:pesoPick(['WhatsApp','Cotizador web','Referido','Visita del vendedor','Llamada','Instagram'],[30,22,14,18,10,6]),contacto:c?c.contacto:nombre(),prox:pick(OP_PROX[Math.min(e,4)])});}
})();
function nuevaOp(emp,monto,tipo){OPS.unshift({id:nOp++,n:emp,tipo:'Empresa',cta:-1,vend:rint(0,3),etapa:0,monto:Math.round(monto*4/10)*10,dias:0,prob:22,origen:'Cotizador web',contacto:'Contacto web',prox:'Llamar hoy: pidió '+tipo.toLowerCase(),nuevo:true});}
const opAbiertas=()=>OPS.filter(o=>o.etapa<4);

NAV.splice(NAV.findIndex(n=>n[1]==='Clientes'),0,['','Comercial'],['crm','Área comercial','user']);
NAV.splice(NAV.findIndex(n=>n[0]==='locales')+1,0,['reportes','Reportes','card']);

const CRM={tab:'embudo'};
VISTAS.crm=()=>{
  const ab=opAbiertas(),pipe=ab.reduce((s,o)=>s+o.monto,0),gan=OPS.filter(o=>o.etapa===4),per=OPS.filter(o=>o.etapa===5).length,riesgo=CUENTAS.filter(c=>c.estado==='En riesgo').sort((a,b)=>b.mensual-a.mensual);
  const tabs=`<div class="tabsp" id="crmTabs">${[['embudo','Embudo'],['ops','Oportunidades'],['cuentas','Cuentas'],['vend','Vendedores']].map(t=>`<button aria-pressed="${CRM.tab===t[0]}" data-crm="${t[0]}">${t[1]}</button>`).join('')}</div>`;
  let cuerpo='';
  if(CRM.tab==='embudo')cuerpo=`<div class="tarj c12" style="padding-bottom:10px">${tabs}<div class="kan">${ETAPAS.map((e,i)=>{const l=OPS.filter(o=>o.etapa===i).sort((a,b)=>b.monto-a.monto);
     return `<div class="kcol"><div class="kh"><b>${e}</b><span class="num">${l.length} · ${usd(l.reduce((s,o)=>s+o.monto,0)).replace(',00','')}</span></div>
      ${l.slice(0,5).map(o=>`<button class="kcard" data-op="${o.id}"><b>${esc(o.n)}</b><span>${VEND[o.vend].n} · ${o.origen}</span><span class="kf"><strong class="num">${usd(o.monto).replace(',00','')}/mes</strong>${i<4?`<i class="${o.prob>=60?'alto':o.prob>=35?'med':''}">${o.prob} %</i>`:''}</span>${o.dias>14&&i<4?`<em>${o.dias} días sin avanzar</em>`:''}</button>`).join('')}
      ${l.length>5?`<button class="mini" data-crm="ops" data-et="${i}">Ver las ${l.length}</button>`:''}</div>`}).join('')}</div></div>`;
  if(CRM.tab==='ops')cuerpo=`<div class="tarj c12">${tabs}${dtable('ops',{rows:()=>OPS,ph:'Buscar empresa, vendedor u origen',uno:'oportunidad',plural:'oportunidades',pp:15,busca:o=>o.n+' '+VEND[o.vend].n+' '+o.origen,attr:o=>`data-op="${o.id}"`,
     filtros:[{ops:[['','Todas las etapas'],...ETAPAS.map((e,i)=>[String(i),e]),['5','Perdida']],fn:(o,v)=>o.etapa===+v},{ops:[['','Todos los vendedores'],...VEND.map(v=>[String(v.i),v.n])],fn:(o,v)=>o.vend===+v}],
     cols:[{h:'Oportunidad',r:o=>`<b>${esc(o.n)}</b><small>#${o.id} · ${o.origen}</small>`},{h:'Vendedor',r:o=>VEND[o.vend].n},{h:'Etapa',s:o=>o.etapa,r:o=>`<span class="pill ${o.etapa===4?'ok':o.etapa===5?'al':o.etapa>=2?'az':'ne'}">${ETAPAS[o.etapa]||'Perdida'}</span>`},
           {h:'Valor mensual',c:'n',s:o=>o.monto,r:o=>usd(o.monto)},{h:'Probabilidad',c:'n',s:o=>o.prob,r:o=>o.prob+' %'},{h:'En etapa',c:'n',s:o=>o.dias,r:o=>`<span class="${o.dias>14&&o.etapa<4?'bajo':''}">${o.dias} días</span>`},{h:'Siguiente paso',r:o=>esc(o.prox)}]})}</div>`;
  if(CRM.tab==='cuentas')cuerpo=`<div class="tarj c12">${tabs}${dtable('cta',{rows:()=>CUENTAS,ph:'Buscar cuenta, contacto o vendedor',uno:'cuenta',plural:'cuentas',pp:15,busca:c=>c.n+' '+c.contacto+' '+VEND[c.vend].n+' '+c.zona,attr:c=>`data-cta="${c.id}"`,
     filtros:[{ops:[['','Todos los estados'],['Activa','Activa'],['En riesgo','En riesgo'],['Nueva','Nueva'],['Inactiva','Inactiva']],fn:(c,v)=>c.estado===v},{ops:[['','Todos los tipos'],...C_TIPO.map(t=>[t,t])],fn:(c,v)=>c.tipo===v},{ops:[['','Todos los vendedores'],...VEND.map(v=>[String(v.i),v.n])],fn:(c,v)=>c.vend===+v}],
     cols:[{h:'Cuenta',s:c=>c.n,r:c=>`<b>${esc(c.n)}</b><small>${c.zona} · ${esc(c.contacto)}</small>`},{h:'Vendedor',r:c=>VEND[c.vend].n},{h:'Compra mensual',c:'n',s:c=>c.mensual,r:c=>usd(c.mensual)},{h:'Frecuencia',r:c=>c.freq},
           {h:'Último pedido',c:'n',s:c=>c.ult,r:c=>`<span class="${c.estado==='En riesgo'?'bajo':''}">${c.ult===0?'hoy':'hace '+c.ult+' d'}</span>`},{h:'Saldo',c:'n',s:c=>c.saldo,r:c=>c.saldo?`<span class="${c.venc?'bajo':''}">${usd(c.saldo)}</span>`:'—'},
           {h:'Estado',s:c=>c.estado,r:c=>`<span class="pill ${c.estado==='Activa'?'ok':c.estado==='En riesgo'?'al':c.estado==='Nueva'?'az':'ne'}">${c.estado}</span>`}]})}</div>`;
  if(CRM.tab==='vend')cuerpo=`<div class="tarj c12">${tabs}${dtable('ven',{rows:()=>VEND,ph:'Buscar vendedor o zona',uno:'vendedor',plural:'vendedores',pp:12,busca:v=>v.n+' '+v.zona,
     cols:[{h:'Vendedor',r:v=>`<b>${v.n}</b><small>${v.zona}</small>`},{h:'Cuentas',c:'n',s:v=>CUENTAS.filter(c=>c.vend===v.i).length,r:v=>CUENTAS.filter(c=>c.vend===v.i).length},{h:'Oportunidades',c:'n',s:v=>ab.filter(o=>o.vend===v.i).length,r:v=>ab.filter(o=>o.vend===v.i).length},
           {h:'Embudo',c:'n',s:v=>ab.filter(o=>o.vend===v.i).reduce((s,o)=>s+o.monto,0),r:v=>usd(ab.filter(o=>o.vend===v.i).reduce((s,o)=>s+o.monto,0))},{h:'Ventas del mes',c:'n',s:v=>v.mes,r:v=>usd(v.mes)},{h:'Meta',c:'n',r:v=>usd(v.meta)},
           {h:'Cumplimiento',s:v=>v.mes/v.meta,r:v=>{const p=v.mes/v.meta;return `<div class="cump"><div><i class="${p>=1?'g':p<.7?'r':''}" style="width:${Math.min(100,p*100)}%"></i></div><b class="num">${Math.round(p*100)} %</b></div>`;}},{h:'Visitas hoy',c:'n',s:v=>v.vis,r:v=>v.vis}]})}</div>`;
  return `
  <div class="tarj kpi c3"><span class="l">Embudo abierto</span><span class="v num">${usd(pipe).replace(',00','')}</span><span class="d">${ab.length} oportunidades · valor mensual</span></div>
  <div class="tarj kpi c3"><span class="l">Ganado este mes</span><span class="v num">${usd(gan.reduce((s,o)=>s+o.monto,0)).replace(',00','')}</span><span class="d">${gan.length} cuentas nuevas</span></div>
  <div class="tarj kpi c3"><span class="l">Tasa de cierre</span><span class="v num">${Math.round(gan.length/(gan.length+per)*100)} %</span><span class="d">${per} perdidas en el mes</span></div>
  <div class="tarj kpi c3"><span class="l">Cuentas activas</span><span class="v num">${CUENTAS.filter(c=>c.estado==='Activa'||c.estado==='Nueva').length}</span><span class="d" style="color:var(--rojo)">${riesgo.length} en riesgo</span></div>
  <div class="tarj ia c12"><h3>Cuentas que se están enfriando <span class="sello-ia">IA</span></h3><p class="sub" style="color:#E3CFB6;margin:0">Compraban con frecuencia y dejaron de pedir. Estas tres suman ${usd(riesgo.slice(0,3).reduce((s,c)=>s+c.mensual,0)).replace(',00','')} al mes.</p>
   ${riesgo.slice(0,3).map(c=>`<div class="fila" style="border-color:rgba(255,255,255,.14)"><div class="cu"><b style="color:#fff">${esc(c.n)}</b><span style="color:#E3CFB6">Pedía ${c.freq.toLowerCase()} · ${usd(c.mensual).replace(',00','')}/mes · último pedido hace ${c.ult} días · ${VEND[c.vend].n}</span></div><button class="btn chico" data-tarea="${c.id}">Crear tarea al vendedor</button></div>`).join('')}</div>
  ${cuerpo}`;
};
function abrirOp(id){
  const o=OPS.find(x=>x.id===id);if(!o)return;const c=o.cta>=0?CUENTAS[o.cta]:null,v=VEND[o.vend];
  const hist=[['Hoy',o.prox+' (pendiente)'],[`Hace ${Math.max(1,o.dias)} días`,`Pasó a «${ETAPAS[o.etapa]||'Perdida'}»`],[`Hace ${o.dias+3} días`,o.origen==='Cotizador web'?'Pidió cotización desde el sitio web':'Primer contacto por '+o.origen.toLowerCase()],...(c?[[`Hace ${c.alta} días`,'Cuenta creada']]:[])];
  $('#modal').innerHTML=`<div class="velo" data-cm></div><div class="caja det" role="dialog" aria-label="${esc(o.n)}" style="z-index:56">
   <header><div><span class="kicker">Oportunidad #${o.id} · ${o.origen}</span><h3 style="font-size:1.9rem">${esc(o.n)}</h3></div><span class="pill ${o.etapa===4?'ok':o.etapa===5?'al':'az'}">${ETAPAS[o.etapa]||'Perdida'}</span><button class="icbtn" data-cm aria-label="Cerrar">${ic('x')}</button></header>
   <div class="det-g">
    <section><h4>Cuenta</h4><b>${esc(o.contacto)}</b><span>${o.tipo}${c?' · cliente desde hace '+Math.round(c.alta/30)+' meses':' · prospecto nuevo'}</span><span>Vendedor: ${v.n} (${v.zona})</span></section>
    <section><h4>Valor</h4><b style="font-family:var(--display);font-size:1.8rem">${usd(o.monto)} / mes</b><span>${usd(o.monto*12)} al año · probabilidad ${o.prob} %</span><span>${o.dias} días en esta etapa</span></section>
    <section class="an"><h4>Siguiente paso sugerido <span class="sello-ia" style="margin-left:6px">IA</span></h4><p>${esc(o.prox)}. ${o.dias>14&&o.etapa<4?'Lleva más de dos semanas sin moverse: conviene llamar hoy antes de que se enfríe.':o.prob>=60?'Tiene alta probabilidad de cierre: priorízala esta semana.':'Las cuentas de este tipo cierran más rápido después de una degustación.'}</p></section>
    <section class="an"><h4>Historial</h4><ul class="det-l">${hist.map(h=>`<li><span>${h[1]}</span><span class="muted">${h[0]}</span></li>`).join('')}</ul></section>
   </div>
   <footer>${o.etapa<4?`<button class="btn chico" data-opav="${o.id}">Pasar a «${ETAPAS[o.etapa+1]}»</button><button class="btn chico sec" data-opcot="${o.id}">Generar cotización</button><button class="btn chico sec" data-opwa="${o.id}">Escribir por WhatsApp</button><button class="btn chico sec" data-opper="${o.id}">Marcar perdida</button>`:`<button class="btn chico sec" data-cm>Cerrar</button>`}</footer></div>`;
  $('#modal').hidden=false;
}
function abrirCta(id){
  const c=CUENTAS[id],v=VEND[c.vend],ops=OPS.filter(o=>o.cta===id),mes=Array.from({length:6},(_,i)=>Math.round(c.mensual*(.7+((id*7+i*13)%60)/100)*(c.estado==='En riesgo'&&i>3?.35:1)));
  $('#modal').innerHTML=`<div class="velo" data-cm></div><div class="caja det" role="dialog" aria-label="${esc(c.n)}" style="z-index:56">
   <header><div><span class="kicker">Cuenta · ${c.tipo} · ${c.zona}</span><h3 style="font-size:1.9rem">${esc(c.n)}</h3></div><span class="pill ${c.estado==='Activa'?'ok':c.estado==='En riesgo'?'al':c.estado==='Nueva'?'az':'ne'}">${c.estado}</span><button class="icbtn" data-cm aria-label="Cerrar">${ic('x')}</button></header>
   <div class="det-g">
    <section><h4>Contacto</h4><b>${esc(c.contacto)}</b><span>Vendedor: ${v.n}</span><span>Cliente desde hace ${Math.max(1,Math.round(c.alta/30))} meses</span></section>
    <section><h4>Compra</h4><b style="font-family:var(--display);font-size:1.8rem">${usd(c.mensual)} / mes</b><span>Pide ${c.freq.toLowerCase()} · último pedido ${c.ult===0?'hoy':'hace '+c.ult+' días'}</span><span>Saldo: ${c.saldo?usd(c.saldo)+(c.venc?' (vencido)':''):'al día'}</span></section>
    <section class="an"><h4>Compras de los últimos 6 meses</h4><div class="mbars">${mes.map((m,i)=>`<div data-tip="${['Jun','Jul','Ago','Sep','Oct','Nov'][i]}: ${usd(m)}"><i style="height:${m/Math.max(...mes)*100}%"></i><span>${['Jun','Jul','Ago','Sep','Oct','Nov'][i]}</span></div>`).join('')}</div></section>
    <section class="an"><h4>Oportunidades</h4><ul class="det-l">${ops.map(o=>`<li><span>#${o.id} · ${ETAPAS[o.etapa]||'Perdida'}</span><span>${usd(o.monto)}/mes</span></li>`).join('')||'<li><span class="muted">Sin oportunidades abiertas</span><span></span></li>'}</ul></section>
   </div>
   <footer><button class="btn chico" data-tarea="${c.id}">Crear tarea al vendedor</button><button class="btn chico sec" data-opwa="0">Escribir por WhatsApp</button><button class="btn chico sec" data-dgo="facturacion">Ver facturación</button></footer></div>`;
  $('#modal').hidden=false;
}
$('#vista').addEventListener('click',e=>{let b;
  if(b=e.target.closest('[data-crm]')){CRM.tab=b.dataset.crm;if(b.dataset.et){DT.ops=Object.assign(DT.ops||{q:'',pg:0,s:-1,dir:1},{f:{0:b.dataset.et},pg:0});}pintarPanel();return;}
  if(b=e.target.closest('[data-tarea]')){toast('Tarea creada para '+VEND[CUENTAS[+b.dataset.tarea].vend].n+' con el historial de la cuenta');b.disabled=true;b.textContent='Tarea creada';return;}
  if(e.target.closest('button,a,input,select'))return;
  if(b=e.target.closest('[data-op]'))abrirOp(+b.dataset.op);else if(b=e.target.closest('[data-cta]'))abrirCta(+b.dataset.cta);});
$('#vista').addEventListener('click',e=>{const b=e.target.closest('.kcard');if(b)abrirOp(+b.dataset.op);});
$('#modal').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.opav){const o=OPS.find(x=>x.id===+b.dataset.opav);o.etapa++;o.dias=0;o.prob=o.etapa===4?100:Math.min(95,o.prob+18);o.prox=pick(OP_PROX[Math.min(o.etapa,4)]);pintarPanel();abrirOp(o.id);toast(o.etapa===4?'¡Oportunidad ganada! Se creó la cuenta y su facturación':'Movida a «'+ETAPAS[o.etapa]+'»');}
  if(b.dataset.opper){const o=OPS.find(x=>x.id===+b.dataset.opper);o.etapa=5;o.prob=0;$('#modal').hidden=true;pintarPanel();toast('Oportunidad marcada como perdida');}
  if(b.dataset.opcot)toast('Cotización generada y enviada al contacto');
  if(b.dataset.opwa)toast('Conversación abierta en WhatsApp con el historial de la cuenta');
  if(b.dataset.tarea){toast('Tarea creada para '+VEND[CUENTAS[+b.dataset.tarea].vend].n);b.disabled=true;}});

/* ---------------- Reportes ---------------- */
const tip=document.createElement('div');tip.className='tt tip';tip.hidden=true;document.body.append(tip);
document.addEventListener('pointermove',e=>{const t=e.target.closest&&e.target.closest('[data-tip]');if(!t){tip.hidden=true;return;}tip.hidden=false;tip.textContent=t.dataset.tip;tip.style.left=Math.max(90,Math.min(innerWidth-90,e.clientX))+'px';tip.style.top=(e.clientY-12)+'px';});
const REP={per:30};
const DIAS=(()=>{const base=RED.v/.62,w=[.92,.9,.93,.97,1.08,1.22,1.18],out=[];let d=new Date(2026,10,22);   // domingo 22 nov
  for(let i=0;i<60;i++){const dd=new Date(d);dd.setDate(d.getDate()-i);const tend=1-i*.0016,r=.94+rng()*.12,fin=dd.getDate()<=3||(dd.getDate()>=14&&dd.getDate()<=17)?1.07:1;
    const v=base*w[(dd.getDay()+6)%7]*tend*r*fin;out.unshift({d:dd,v,p:Math.round(v/6.95),nv:+(4.2+rng()*1.3+(i>30?.9:0)).toFixed(1),ot:+(90+rng()*6-(i>30?2:0)).toFixed(1)});}
  return out;})();
const fd=d=>d.toLocaleDateString('es-EC',{day:'numeric',month:'short'}).replace('.','');
const k1=n=>n>=1e6?(n/1e6).toFixed(2).replace('.',',')+' M':n>=1e3?Math.round(n/1e3)+' k':String(Math.round(n));
function gLinea(series,labels,{h=230,fmt=k1,meta}={}){
  const W=760,m={l:48,r:14,t:12,b:26},iw=W-m.l-m.r,ih=h-m.t-m.b,all=series.flatMap(s=>s.v).concat(meta?[meta]:[]),mn=Math.min(...all)*.94,mx=Math.max(...all)*1.04,n=labels.length;
  const x=i=>m.l+i*iw/(n-1),y=v=>m.t+ih-(v-mn)/(mx-mn)*ih;let g='';
  for(let i=0;i<=4;i++){const v=mn+(mx-mn)*i/4;g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${y(v)}" y2="${y(v)}" stroke="#F0E6D5"/><text x="${m.l-8}" y="${y(v)+4}" text-anchor="end" font-size="11" fill="#75513E">${fmt(v)}</text>`;}
  const paso=Math.ceil(n/8);labels.forEach((l,i)=>{if(i%paso===0)g+=`<text x="${x(i)}" y="${h-6}" text-anchor="middle" font-size="11" fill="#75513E">${l}</text>`;});
  if(meta)g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${y(meta)}" y2="${y(meta)}" stroke="#178A4B" stroke-dasharray="4 4"/><text x="${W-m.r}" y="${y(meta)-6}" text-anchor="end" font-size="10.500" fill="#178A4B">Meta ${fmt(meta)}</text>`;
  series.forEach(s=>{g+=`<path d="${s.v.map((v,i)=>`${i?'L':'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('')}" fill="none" stroke="${s.c}" stroke-width="${s.dash?1.8:2.4}" ${s.dash?'stroke-dasharray="5 5"':''} stroke-linejoin="round"/>`;});
  labels.forEach((l,i)=>{g+=`<rect x="${x(i)-iw/(n-1)/2}" y="${m.t}" width="${iw/(n-1)}" height="${ih}" fill="transparent" data-tip="${l} · ${series.map(s=>s.n+': '+s.f(s.v[i])).join(' · ')}"/>`;});
  return `<div class="leyenda">${series.map(s=>`<span><i style="border-top-color:${s.c};${s.dash?'border-top-style:dashed':''}"></i>${s.n}</span>`).join('')}</div><svg viewBox="0 0 ${W} ${h}" class="gr" role="img">${g}</svg>`;
}
function gBarras(vals,labels,{h=200,fmt=k1,pico=true,color='#E3211B'}={}){
  const W=760,m={l:44,r:8,t:10,b:24},iw=W-m.l-m.r,ih=h-m.t-m.b,mx=Math.max(...vals)*1.06,bw=iw/vals.length,pk=vals.indexOf(Math.max(...vals));let g='';
  for(let i=0;i<=3;i++){const v=mx*i/3,yy=m.t+ih-ih*i/3;g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${yy}" y2="${yy}" stroke="#F0E6D5"/><text x="${m.l-8}" y="${yy+4}" text-anchor="end" font-size="11" fill="#75513E">${fmt(v)}</text>`;}
  vals.forEach((v,i)=>{const bh=v/mx*ih;g+=`<rect x="${m.l+i*bw+2}" y="${m.t+ih-bh}" width="${bw-4}" height="${bh}" rx="4" fill="${color}" opacity="${pico&&i!==pk?.45:1}" data-tip="${labels[i]} · ${fmt(v)}"/><text x="${m.l+i*bw+bw/2}" y="${h-6}" text-anchor="middle" font-size="10.500" fill="#75513E">${labels[i]}</text>`;});
  return `<svg viewBox="0 0 ${W} ${h}" class="gr" role="img">${g}</svg>`;
}
const gRank=(rows,fmt,color)=>{const mx=Math.max(...rows.map(r=>r[1]));return rows.map(r=>`<div class="hbar rk" data-tip="${r[0]} · ${fmt(r[1])}"><span>${r[0]}</span><div class="barra" style="width:${r[1]/mx*100}%;${color?'background:'+color:''}"></div><b class="num">${fmt(r[1])}</b></div>`).join('');};
function gCalor(){
  const dias=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'],hs=[6,7,8,9,10,11,12,13,14,15,16,17,18,19],base=[.28,.72,1,.78,.5,.42,.55,.7,.6,.4,.48,.66,.58,.3],wd=[.86,.84,.88,.92,1.02,1.2,1.12];
  return `<div class="calor" style="grid-template-columns:44px repeat(${hs.length},1fr)"><span></span>${hs.map(h=>`<span class="ch">${pad(h,2)}</span>`).join('')}${dias.map((d,i)=>`<span class="cd">${d}</span>`+hs.map((h,j)=>{const v=Math.min(1,base[j]*wd[i]*(.9+((i*7+j*3)%10)/50)),n=Math.round(v*210);return `<i style="background:rgba(240,99,28,${(.08+v*.9).toFixed(2)})" data-tip="${d} ${pad(h,2)}:00 · ${mil(n)} personas en los 8 locales"></i>`;}).join('')).join('')}</div>`;
}
VISTAS.reportes=()=>{
  const n=REP.per,act=DIAS.slice(-n),ant=DIAS.slice(-2*n,-n),sum=(a,k)=>a.reduce((s,d)=>s+d[k],0),dl=(a,b)=>{const p=(a-b)/b*100;return `<span class="pill ${p>=0?'ok':'al'}">${p>=0?'+':'−'}${Math.abs(p).toFixed(1).replace('.',',')} %</span>`;};
  const va=sum(act,'v'),vb=sum(ant,'v'),pa=sum(act,'p'),pb=sum(ant,'p'),nva=sum(act,'nv')/n,nvb=sum(ant,'nv')/n,ota=sum(act,'ot')/n,otb=sum(ant,'ot')/n;
  const l=LOCSEL>=0?pedidos.filter(o=>o.loc===LOCSEL):pedidos,porH=Array(8).fill(0),porC={},porP={},uP={};
  l.forEach(o=>{const h=Math.floor(o.t/60)-6;if(h>=0&&h<8)porH[h]+=o.total;const c=o.canal==='Local'?'Locales':['Uber Eats','PedidosYa','Rappi'].includes(o.canal)?'Apps de delivery':o.canal==='Instagram'?'WhatsApp':o.canal;porC[c]=porC[c]||{v:0,p:0};porC[c].v+=o.total;porC[c].p++;
    for(const id in o.items){const p=byId(id);porP[p.n]=(porP[p.n]||0)+p.p*o.items[id];uP[p.n]=(uP[p.n]||0)+o.items[id];}});
  const esc45=LOCSEL>=0?L45[LOCSEL].v/RED.v:1,rkL=[...L45].sort((a,b)=>b.v-a.v),zonas={};L45.forEach(x=>{zonas[x.zona]=zonas[x.zona]||{v:0,nv:0,n:0};zonas[x.zona].v+=x.v;zonas[x.zona].nv+=x.nv;zonas[x.zona].n++;});
  const tp=Object.entries(porP).sort((a,b)=>b[1]-a[1]).slice(0,8),cn=['Locales','WhatsApp','Web','Apps de delivery'].filter(c=>porC[c]);
  return `
  <div class="tarj c12 rep-bar"><div class="tabsp" id="repPer">${[[7,'7 días'],[30,'30 días']].map(p=>`<button aria-pressed="${REP.per===p[0]}" data-rep="${p[0]}">${p[1]}</button>`).join('')}</div>
    <span class="muted" style="font-size:.86rem">${fd(act[0].d)} – ${fd(act[n-1].d)} · comparado con los ${n} días anteriores · ${LOCSEL>=0?L45[LOCSEL].n:'los 8 locales'}</span><button class="mini" data-exp style="margin-left:auto">Enviar reporte por correo</button></div>
  <div class="tarj kpi c3"><span class="l">Ventas ${dl(va,vb)}</span><span class="v num">${usd(va*esc45).replace(/,\d\d$/,'')}</span><span class="d">antes ${usd(vb*esc45).replace(/,\d\d$/,'')}</span></div>
  <div class="tarj kpi c3"><span class="l">Pedidos ${dl(pa,pb)}</span><span class="v num">${mil(Math.round(pa*esc45))}</span><span class="d">ticket promedio ${usd(va/pa)}</span></div>
  <div class="tarj kpi c3"><span class="l">Pan no vendido ${dl(nvb,nva)}</span><span class="v num">${nva.toFixed(1).replace('.',',')} %</span><span class="d">antes ${nvb.toFixed(1).replace('.',',')} %</span></div>
  <div class="tarj kpi c3"><span class="l">Entregas a tiempo ${dl(ota,otb)}</span><span class="v num">${ota.toFixed(1).replace('.',',')} %</span><span class="d">meta 92 %</span></div>
  <div class="tarj c8"><h3>Ventas por día <small>Este periodo contra el anterior</small></h3>${gLinea([{n:'Este periodo',c:'#E3211B',v:act.map(d=>d.v*esc45),f:v=>usd(v).replace(/,\d\d$/,'')},{n:'Periodo anterior',c:'#9A8472',dash:1,v:ant.map(d=>d.v*esc45),f:v=>usd(v).replace(/,\d\d$/,'')}],act.map(d=>fd(d.d)),{fmt:v=>'$'+k1(v)})}</div>
  <div class="tarj c4"><h3>Ventas por canal <small>Hoy</small></h3>${gRank(cn.map(c=>[c,porC[c].v]),v=>usd(v).replace(/,\d\d$/,''))}
    <h3 style="margin-top:10px">Ticket promedio por canal</h3>${gRank(cn.map(c=>[c,porC[c].v/porC[c].p]),usd,'#3A302B')}</div>
  <div class="tarj c6"><h3>Ventas por hora <small>Hoy, hasta las 13:20</small></h3>${gBarras(porH,['06','07','08','09','10','11','12','13'].map(h=>h+' h'),{fmt:v=>'$'+k1(v)})}</div>
  <div class="tarj c6"><h3>Productos más vendidos <small>Hoy, por ingreso</small></h3>${gRank(tp,v=>usd(v).replace(/,\d\d$/,''))}<p class="sub" style="margin-top:4px">${tp[0][0]} lidera con ${mil(uP[tp[0][0]])} unidades.</p></div>
  <div class="tarj c6"><h3>Ventas por local <small>Hoy</small></h3>${gRank(rkL.slice(0,10).map(x=>[x.n,x.v]),v=>usd(v).replace(/,\d\d$/,''))}</div>
  <div class="tarj c6"><h3>Ticket promedio por local <small>Hoy</small></h3>${gRank([...L45].sort((a,b)=>b.v/b.p-a.v/a.p).map(x=>[x.n,x.v/x.p]),usd,'#9A8472')}
    <p class="sub" style="margin-top:4px">La diferencia entre el primero y el último es de ${(rkL[0].v/rkL[rkL.length-1].v).toFixed(1).replace('.',',')} veces.</p></div>
  <div class="tarj c8"><h3>Afluencia por día y hora <small>Promedio de personas detectadas por las cámaras</small></h3>${gCalor()}<p class="sub">Más oscuro es más gente. El sábado a las 08:00 es el pico de la semana.</p></div>
  <div class="tarj c4"><h3>Por zona <small>Ventas de hoy</small></h3>${gRank(Object.entries(zonas).sort((a,b)=>b[1].v-a[1].v).map(z=>[z[0],z[1].v]),v=>usd(v).replace(/,\d\d$/,''))}
    <h3 style="margin-top:10px">Pan no vendido por zona</h3>${gRank(Object.entries(zonas).map(z=>[z[0],z[1].nv/z[1].n]).sort((a,b)=>b[1]-a[1]),v=>v.toFixed(1).replace('.',',')+' %','#B93A2B')}</div>
  <div class="tarj c6"><h3>Pan no vendido <small>% de lo horneado, por día</small></h3>${gLinea([{n:'Pan no vendido',c:'#B93A2B',v:act.map(d=>d.nv),f:v=>v.toFixed(1).replace('.',',')+' %'}],act.map(d=>fd(d.d)),{h:200,fmt:v=>v.toFixed(1).replace('.',',')+' %',meta:5})}</div>
  <div class="tarj c6"><h3>Entregas a tiempo <small>% por día</small></h3>${gLinea([{n:'A tiempo',c:'#1F5FA8',v:act.map(d=>d.ot),f:v=>v.toFixed(1).replace('.',',')+' %'}],act.map(d=>fd(d.d)),{h:200,fmt:v=>Math.round(v)+' %',meta:92})}</div>
  <div class="tarj c12"><h3>Embudo comercial <small>Oportunidades por etapa, valor mensual</small></h3>${gBarras(ETAPAS.map((e,i)=>OPS.filter(o=>o.etapa===i).reduce((s,o)=>s+o.monto,0)),ETAPAS,{h:180,fmt:v=>'$'+k1(v),pico:false,color:'#3A302B'})}</div>`;
};
$('#vista').addEventListener('click',e=>{let b;if(b=e.target.closest('[data-rep]')){REP.per=+b.dataset.rep;pintarPanel();}if(e.target.closest('[data-exp]'))toast('Reporte en PDF enviado a gerencia@…');});

if(!$('#panel').hidden)pintarPanel();
