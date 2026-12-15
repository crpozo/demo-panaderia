
/* =====================================================================
   TABLEROS A PEDIDO · se escribe una pregunta en el Centro de mando y
   se arma un tablero nuevo calculado sobre los datos de la plataforma.
   ===================================================================== */
const TB={items:[],n:0,busy:false};
const TB_SUG=['Ventas por zona','Top 5 productos en los valles','Pedidos por hora en Gaspar','Locales con más pan no vendido','Ticket promedio por canal','Vendedores bajo la meta','Entregas más lentas por local','Ventas de los últimos 30 días'];
const TB_M={ventas:['Ventas',v=>usd(v).replace(/,\d\d$/,'')],pedidos:['Pedidos',v=>mil(Math.round(v))],ticket:['Ticket promedio',v=>usd(v)],nv:['Pan no vendido',v=>v.toFixed(1).replace('.',',')+' %'],pers:['Personas en el local',v=>mil(Math.round(v))],fila:['Personas en fila',v=>mil(Math.round(v))],
  min:['Tiempo de entrega',v=>Math.round(v)+' min'],tarde:['Entregas tarde',v=>v.toFixed(1).replace('.',',')+' %'],unid:['Unidades vendidas',v=>mil(Math.round(v))]};
const TB_D={local:'local',zona:'zona',canal:'canal',hora:'hora',producto:'producto',pago:'forma de pago',dia:'día',vend:'vendedor'};
function tbParse(q){
  const t=norm(q),s={q,f:{},asc:/menos|peor|baj[oa]s?\b|menor|lent/.test(t)&&!/mas lent/.test(t)?true:false,ok:false};
  if(/mas lent|mas tard|mas demor/.test(t))s.asc=false;
  const m=t.match(/top\s*(\d+)|(\d+)\s*(mejores|primer|peores|que mas|que menos|locales|productos)/);s.top=m?Math.min(20,+(m[1]||m[2])):0;
  // filtros
  const li=L45N.findIndex(n=>t.includes(norm(n)));if(li>=0)s.f.loc=li;
  const z=['Centro-norte','Norte','Centro','Sur','Valles'].find(z=>new RegExp('\\b'+norm(z).replace('-','[- ]')+'\\b').test(t));if(z&&li<0)s.f.zona=z;
  const c=[['whatsapp','WhatsApp'],['web','Web'],['rappi','Rappi'],['uber','Uber Eats'],['pedidosya','PedidosYa'],['instagram','Instagram'],['caja','Local']].find(c=>t.includes(c[0]));if(c)s.f.canal=c[1];
  if(/\bapps?\b/.test(t)&&!c)s.f.apps=true;
  const pr=P.find(p=>p.k.some(k=>new RegExp('\\b'+k).test(t)));if(pr&&!/producto/.test(t))s.f.prod=pr.id;
  // especiales
  if(/vendedor|cumplim|\bmeta\b/.test(t)){s.tipo='vend';s.ok=true;return s;}
  if(/riesgo|enfri|dejaron de (pedir|comprar)|cuentas? (inactiv|perdid)/.test(t)){s.tipo='riesgo';s.ok=true;return s;}
  if(/stock|inventario|agot|queda/.test(t)){s.tipo='stock';s.ok=true;return s;}
  // métrica
  s.m=/ticket/.test(t)?'ticket':/no vendido|sobrante|desperdic|merma/.test(t)?'nv':/fila|espera|cola/.test(t)?'fila':/persona|afluencia|gente|visitas/.test(t)?'pers':/tarde|retras|a tiempo/.test(t)?'tarde':/entrega|delivery|reparto|lent/.test(t)?'min':/pedido|orden|transacc/.test(t)?'pedidos':/unidad/.test(t)?'unid':'ventas';
  const hayM=/ticket|no vendido|sobrante|desperdic|merma|fila|espera|cola|persona|afluencia|gente|tarde|retras|entrega|delivery|reparto|pedido|orden|venta|vend[ei]|factur|ingreso|unidad|lent/.test(t);
  // dimensión
  s.d=/zona/.test(t)?'zona':/canal/.test(t)?'canal':/\bhora/.test(t)?'hora':/producto|que se vende|mas vendid/.test(t)?'producto':/pago/.test(t)?'pago':/ultimos|dias|tendencia|evoluc|semana|mes\b|historic/.test(t)?'dia':/local|tienda|sucursal/.test(t)?'local':'';
  const hayD=!!s.d;
  if(!s.d)s.d=s.f.loc!=null?'hora':s.f.prod?'local':(s.m==='nv'||s.m==='pers'||s.m==='fila')?'local':s.f.zona?'local':'local';
  if((s.m==='nv'||s.m==='pers'||s.m==='fila')&&!['local','zona','dia'].includes(s.d))s.d='local';
  if(s.d==='producto'&&s.m==='pedidos')s.m='unid';
  s.ok=hayM||hayD||Object.keys(s.f).length>0;
  return s;
}
function tbRun(s){
  const chips=[],filtros=[];let titulo,grafico,frase,kpis=[],n=0;
  if(s.f.loc!=null)filtros.push(L45N[s.f.loc]);if(s.f.zona)filtros.push('Zona '+s.f.zona);if(s.f.canal)filtros.push(s.f.canal==='Local'?'Caja':s.f.canal);if(s.f.apps)filtros.push('Apps de delivery');if(s.f.prod&&s.d!=='producto')filtros.push(byId(s.f.prod).n);
  if(s.tipo==='vend'){
    let r=VEND.map(v=>[v.n,v.mes/v.meta*100,v]);const bajo=/baj|debajo|no cumpl|falt/.test(norm(s.q));if(bajo)r=r.filter(x=>x[1]<100);r.sort((a,b)=>bajo?a[1]-b[1]:b[1]-a[1]);
    titulo=bajo?'Vendedores bajo la meta':'Cumplimiento de meta por vendedor';n=VEND.length;
    grafico=gRank(r.slice(0,s.top||6).map(x=>[x[0],x[1]]),v=>Math.round(v)+' %',bajo?'#B93A2B':'');
    kpis=[['Vendedores',VEND.length],['Bajo la meta',VEND.filter(v=>v.mes<v.meta).length],['Venta del mes',usd(VEND.reduce((a,v)=>a+v.mes,0)).replace(/,\d\d$/,'')]];
    frase=r.length?`${r[0][0]} va en ${Math.round(r[0][1])} % de su meta de ${usd(r[0][2].meta).replace(/,\d\d$/,'')}. ${bajo?`En total ${r.length} de ${VEND.length} vendedores están por debajo.`:`${VEND.filter(v=>v.mes>=v.meta).length} de ${VEND.length} ya la cumplieron.`}`:'Todos los vendedores cumplieron su meta.';
    chips.push('Fuente: CRM','Agrupado por vendedor');
  }else if(s.tipo==='riesgo'){
    const r=CUENTAS.filter(c=>c.estado==='En riesgo'&&(!s.f.zona||c.zona===s.f.zona)).sort((a,b)=>b.mensual-a.mensual);n=CUENTAS.length;
    titulo='Cuentas en riesgo'+(s.f.zona?' · '+s.f.zona:'');grafico=gRank(r.slice(0,s.top||8).map(c=>[c.n,c.mensual]),v=>usd(v).replace(/,\d\d$/,''),'#B93A2B');
    kpis=[['Cuentas en riesgo',r.length],['Venta mensual en juego',usd(r.reduce((a,c)=>a+c.mensual,0)).replace(/,\d\d$/,'')]];
    frase=r.length?`${r[0].n} es la más grande: compraba ${usd(r[0].mensual).replace(/,\d\d$/,'')} al mes y lleva ${r[0].ult} días sin pedir. La atiende ${VEND[r[0].vend].n}.`:'No hay cuentas en riesgo con ese filtro.';
    chips.push('Fuente: CRM','Ordenado por compra mensual');
  }else if(s.tipo==='stock'){
    const j=Math.max(0,STK_P.indexOf(s.f.prod||'pinllo')),pn=byId(STK_P[j]).n;let r=L45.filter(l=>!s.f.zona||l.zona===s.f.zona).map(l=>[l.n,stockDe(l.i)[j]]).sort((a,b)=>a[1]-b[1]);n=L45.length;
    titulo=`Stock de ${pn.toLowerCase()} por local`+(s.f.zona?' · '+s.f.zona:'');grafico=gRank(r.slice(0,s.top||8),v=>mil(v)+' u.','#B93A2B');
    kpis=[['Unidades en la red',mil(L45.reduce((a,l)=>a+stockDe(l.i)[j],0))],['Local más bajo',r[0][0]]];
    frase=`${r[0][0]} tiene solo ${r[0][1]} unidades de ${pn.toLowerCase()}; el promedio por local es ${Math.round(r.reduce((a,x)=>a+x[1],0)/r.length)}.`;
    chips.push('Fuente: Inventario + cámaras','Primero los más bajos');
  }else if(s.d==='dia'){
    const k={ventas:'v',pedidos:'p',nv:'nv',tarde:'ot',min:'ot'}[s.m]||'v',esc=s.f.loc!=null?L45[s.f.loc].v/RED.v:s.f.zona?L45.filter(l=>l.zona===s.f.zona).reduce((a,l)=>a+l.v,0)/RED.v:1,d=DIAS.slice(-30),pct=k==='nv'||k==='ot';
    const vals=d.map(x=>pct?x[k]:x[k]*esc),nom=k==='v'?'Ventas':k==='p'?'Pedidos':k==='nv'?'Pan no vendido':'Entregas a tiempo',fm=k==='v'?v=>'$'+k1(v):k==='p'?k1:v=>v.toFixed(1).replace('.',',')+' %';
    titulo=`${nom} de los últimos 30 días`+(filtros.length?' · '+filtros.join(' · '):'');n=30;
    grafico=gLinea([{n:nom,c:k==='nv'?'#B93A2B':k==='ot'?'#1F5FA8':'#E3211B',v:vals,f:fm}],d.map(x=>fd(x.d)),{h:210,fmt:fm,meta:k==='nv'?5:k==='ot'?92:0});
    const mx=vals.indexOf(Math.max(...vals)),tot=vals.reduce((a,b)=>a+b,0);
    kpis=pct?[['Promedio',fm(tot/30)],['Mejor día',fd(d[k==='nv'?vals.indexOf(Math.min(...vals)):mx].d)]]:[['Total 30 días',k==='v'?usd(tot).replace(/,\d\d$/,''):mil(Math.round(tot))],['Promedio diario',k==='v'?usd(tot/30).replace(/,\d\d$/,''):mil(Math.round(tot/30))],['Día más alto',fd(d[mx].d)]];
    frase=pct?`El promedio del periodo es ${fm(tot/30)} frente a una meta de ${k==='nv'?'5':'92'} %.`:`El día más alto fue el ${fd(d[mx].d)} con ${k==='v'?usd(vals[mx]).replace(/,\d\d$/,''):mil(Math.round(vals[mx]))}. Los fines de semana venden cerca de 25 % más que los lunes.`;
    chips.push('Serie diaria','30 días');
  }else if(s.m==='nv'||s.m==='pers'||s.m==='fila'){
    const base=L45.filter(l=>(!s.f.zona||l.zona===s.f.zona)),M=TB_M[s.m];let r;n=base.length;
    if(s.d==='zona'){const g={};base.forEach(l=>{(g[l.zona]=g[l.zona]||[]).push(l[s.m]);});r=Object.entries(g).map(([k,a])=>[k,s.m==='nv'?a.reduce((x,y)=>x+y,0)/a.length:a.reduce((x,y)=>x+y,0)]);}else r=base.map(l=>[l.n,l[s.m]]);
    r.sort((a,b)=>s.asc?a[1]-b[1]:b[1]-a[1]);
    titulo=`${M[0]} por ${TB_D[s.d]}`+(filtros.length?' · '+filtros.join(' · '):'');grafico=gRank(r.slice(0,s.top||(s.d==='zona'?5:8)),M[1],s.m==='nv'?'#B93A2B':s.m==='fila'?'#1F5FA8':'');
    const prom=base.reduce((a,l)=>a+l[s.m],0)/base.length;
    kpis=s.m==='nv'?[['Promedio de la red',M[1](prom)],['Sobre la meta de 5 %',base.filter(l=>l.nv>5).length+' locales']]:[['Total ahora',mil(base.reduce((a,l)=>a+l[s.m],0))],['Promedio por local',prom.toFixed(1).replace('.',',')]];
    frase=`${r[0][0]} ${s.asc?'tiene el valor más bajo':'encabeza la lista'} con ${M[1](r[0][1])}; el promedio es ${M[1](prom)}.`;
    chips.push(s.m==='nv'?'Fuente: Producción + POS':'Fuente: Cámaras',`Agrupado por ${TB_D[s.d]}`);
  }else{
    const apps=['Uber Eats','PedidosYa','Rappi'],ent=s.m==='min'||s.m==='tarde';
    let rows=pedidos.filter(o=>o.t!=null&&(s.f.loc==null||o.loc===s.f.loc)&&(!s.f.zona||L45[o.loc].zona===s.f.zona)&&(!s.f.canal||o.canal===s.f.canal)&&(!s.f.apps||apps.includes(o.canal))&&(!s.f.prod||s.d==='producto'||o.items&&o.items[s.f.prod])&&(!ent||o.modo==='Domicilio'&&o.min));
    n=rows.length;const g={},add=(k,v,c)=>{const x=g[k]=g[k]||[0,0,0];x[0]+=v;x[1]+=c;};
    rows.forEach(o=>{
      if(s.d==='producto'){for(const id in o.items){const p=byId(id);add(p.n,p.p*o.items[id],o.items[id]);}return;}
      const k=s.d==='zona'?L45[o.loc].zona:s.d==='canal'?(o.canal==='Local'?'Caja del local':o.canal):s.d==='hora'?pad(Math.floor(o.t/60),2)+' h':s.d==='pago'?o.pago:L45[o.loc].n;
      const val=s.f.prod&&o.items?byId(s.f.prod).p*o.items[s.f.prod]:o.total;
      if(ent){const x=g[k]=g[k]||[0,0,0];x[0]+=o.min;x[1]++;if(o.min>45)x[2]++;}else add(k,val,1);});
    const M=TB_M[s.m]||TB_M.ventas,val=x=>s.m==='ventas'?x[0]:s.m==='pedidos'||s.m==='unid'?x[1]:s.m==='ticket'?x[0]/x[1]:s.m==='min'?x[0]/x[1]:x[2]/x[1]*100;
    let r=Object.entries(g).map(([k,x])=>[k,val(x)]);
    if(s.d==='hora')r.sort((a,b)=>a[0]<b[0]?-1:1);else r.sort((a,b)=>s.asc?a[1]-b[1]:b[1]-a[1]);
    titulo=`${M[0]} por ${TB_D[s.d]}`+(filtros.length?' · '+filtros.join(' · '):'');
    if(!r.length){grafico='<p class="muted">No hay registros con esos filtros.</p>';frase='Prueba con otro local, zona o canal.';}
    else{
      const tot=s.f.prod&&s.d!=='producto'?Object.values(g).reduce((a,x)=>a+x[0],0):rows.reduce((a,o)=>a+o.total,0),top=s.top||(s.d==='local'?10:8),rr=s.d==='hora'?r:r.slice(0,top);
      grafico=s.d==='hora'?gBarras(rr.map(x=>x[1]),rr.map(x=>x[0]),{h:210,fmt:s.m==='ventas'?v=>'$'+k1(v):s.m==='ticket'?v=>usd(v):k1}):gRank(rr,M[1],s.asc?'#9A8472':'');
      kpis=ent?[['Entregas analizadas',mil(n)],['Tiempo promedio',Math.round(rows.reduce((a,o)=>a+o.min,0)/n)+' min'],['Tarde',(rows.filter(o=>o.min>45).length/n*100).toFixed(1).replace('.',',')+' %']]:s.f.prod&&s.d!=='producto'?[['Ventas del producto',usd(tot).replace(/,\d\d$/,'')],['Pedidos que lo incluyen',mil(n)]]:[['Ventas',usd(tot).replace(/,\d\d$/,'')],['Pedidos',mil(n)],['Ticket promedio',usd(tot/n)]];
      const mx=[...r].sort((a,b)=>b[1]-a[1])[0],sum=r.reduce((a,x)=>a+x[1],0),lid=s.d==='hora'?mx:r[0];
      frase=s.d==='hora'?`El pico es a las ${mx[0].replace(' h',':00')} con ${M[1](mx[1])}${s.m==='ventas'||s.m==='pedidos'?`, el ${Math.round(mx[1]/sum*100)} % del día`:''}.`
        :s.m==='ventas'||s.m==='pedidos'||s.m==='unid'?`${lid[0]} ${s.asc?'es el más bajo':'lidera'} con ${M[1](lid[1])}, el ${Math.round(lid[1]/sum*100)} % del total. ${r.length>top?`Se muestran ${top} de ${r.length}.`:''}`
        :`${lid[0]} ${s.asc?'tiene el valor más bajo':'tiene el valor más alto'}: ${M[1](lid[1])}. El promedio general es ${M[1](s.m==='ticket'?tot/n:s.m==='min'?rows.reduce((a,o)=>a+o.min,0)/n:rows.filter(o=>o.min>45).length/n*100)}.`;
    }
    chips.push(`${mil(n)} ${ent?'entregas':'pedidos'} analizados`,`Agrupado por ${TB_D[s.d]}`);
  }
  filtros.forEach(f=>chips.push('Filtro: '+f));
  return {titulo,grafico,frase,kpis,chips};
}
const tbGuardar=()=>{try{localStorage.setItem('arenas-tableros',JSON.stringify(TB.items.filter(i=>i.fijo).map(i=>i.q)));}catch(e){}};
function tbCard(it){
  if(it.carga)return `<div class="tarj c6 tb-card carga"><h3>${esc(it.q)}</h3><p class="pensando" id="tbPaso${it.id}">Entendiendo la pregunta…</p><div class="esq"><i></i><i></i><i></i><i></i><i></i></div></div>`;
  if(!it.r)return `<div class="tarj c6 tb-card"><h3>${esc(it.q)} <button class="mini" data-tbx="${it.id}">Quitar</button></h3><p class="muted">No encontré datos para armar ese tablero. Prueba con una métrica (ventas, pedidos, ticket, pan no vendido, entregas, stock) y cómo agruparla (por local, zona, canal, hora o producto).</p></div>`;
  const r=it.r;return `<div class="tarj c6 tb-card"><div class="tb-h"><div><span class="kicker">«${esc(it.q)}»</span><h3>${r.titulo}</h3></div><div class="ctl"><button class="mini ${it.fijo?'p':''}" data-tbpin="${it.id}">${it.fijo?'Fijado':'Fijar'}</button><button class="mini" data-tbx="${it.id}">Quitar</button></div></div>
   <div class="tb-k">${r.kpis.map(k=>`<div><b class="num">${k[1]}</b><span>${k[0]}</span></div>`).join('')}</div>
   ${r.grafico}
   <p class="tb-f"><span class="sello-ia">IA</span> ${esc(r.frase)}</p>
   <div class="fuentes">${r.chips.map(c=>`<span>${c}</span>`).join('')}</div></div>`;
}
function tbPedir(q){
  q=q.trim();if(!q||TB.busy)return;TB.busy=true;const it={id:++TB.n,q,carga:true};TB.items.unshift(it);pintarPanel();
  const pasos=['Entendiendo la pregunta…',`Consultando ${mil(pedidos.length)} pedidos, 8 locales y el CRM…`,'Armando el tablero…'];let i=0;
  const iv=setInterval(()=>{i++;const el=document.getElementById('tbPaso'+it.id);if(el&&pasos[i])el.textContent=pasos[i];},520);
  setTimeout(()=>{clearInterval(iv);const s=tbParse(q);it.carga=false;it.r=s.ok?tbRun(s):null;TB.busy=false;if(pv==='resumen')pintarPanel();},1700);
}
const _res3=VISTAS.resumen;
VISTAS.resumen=()=>`<div class="tarj c12 tb-bar"><div><h3>Pide un tablero <span class="sello-ia">IA</span></h3><p class="sub" style="margin-top:4px">Escribe lo que quieres saber y se arma un tablero nuevo con los datos de toda la plataforma.</p></div>
   <form id="tbForm" autocomplete="off"><input id="tbIn" type="text" placeholder="Ej.: ventas por zona, top 5 productos en los valles, pedidos por hora en Gaspar" aria-label="Pide un tablero"><button class="btn" type="submit" ${TB.busy?'disabled':''}>Generar</button></form>
   <div class="asis-sug tb-sug">${TB_SUG.map(s=>`<button type="button" data-tbq="${s}">${s}</button>`).join('')}</div></div>
  ${TB.items.map(tbCard).join('')}${TB.items.length%2?'<div class="c6 tb-hueco"></div>':''}`+_res3();
$('#vista').addEventListener('submit',e=>{if(e.target.id!=='tbForm')return;e.preventDefault();tbPedir($('#tbIn').value);});
$('#vista').addEventListener('click',e=>{let b;
  if(b=e.target.closest('[data-tbq]'))tbPedir(b.dataset.tbq);
  if(b=e.target.closest('[data-tbx]')){TB.items=TB.items.filter(i=>i.id!==+b.dataset.tbx);tbGuardar();pintarPanel();}
  if(b=e.target.closest('[data-tbpin]')){const it=TB.items.find(i=>i.id===+b.dataset.tbpin);it.fijo=!it.fijo;tbGuardar();pintarPanel();toast(it.fijo?'Tablero fijado en tu Centro de mando':'Tablero sin fijar');}});
try{JSON.parse(localStorage.getItem('arenas-tableros')||'[]').slice(0,8).forEach(q=>{const s=tbParse(q);TB.items.push({id:++TB.n,q,fijo:true,r:s.ok?tbRun(s):null});});}catch(e){}

if(!$('#panel').hidden)pintarPanel();
