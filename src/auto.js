
/* =====================================================================
   AUTOMATIZACIÓN · el proceso simple que es el centro de esta demo:
   venta → factura (SRI) → inventario → ERP, sin digitación.
   Tres recorridos: Ventas, Compras (factura de proveedor) y Cierre del día.
   ===================================================================== */
const AU={tab:'ventas',manual:true,cola:[],run:false,iv:0,tm:[],log:[],res:19,reloj:13*60+21,vivo:true,cmp:{paso:-1,mal:false,n:0,espera:false},cie:{paso:-1,ok:false},
 exc:[
  {id:'sri',mod:'Facturación',t:'El SRI devolvió una factura de $90,00',d:'Unidad Educativa Los Arupos: el RUC del receptor tiene 12 dígitos y deben ser 13.',prop:'Usar el RUC del pedido anterior del mismo cliente y reenviar.',btn:'Corregir y reenviar',ok:'Factura corregida y autorizada por el SRI'},
  {id:'stk',mod:'Inventario',t:'Stock negativo: −6 cachos en Marina',d:'Se vendieron más cachos de los que el sistema tenía. Falta registrar una hornada.',prop:'Registrar la hornada de 48 cachos de las 10:00 que consta en el plan de producción.',btn:'Registrar hornada',ok:'Hornada registrada: stock de cachos en Marina corregido a 42'},
  {id:'caja',mod:'ERP',t:'Cumbayá no cuadra por $12,50',d:'El efectivo contado es menor que lo facturado en el turno de la tarde.',prop:'Contabilizar el faltante en la cuenta de diferencias de caja y avisar a la supervisora.',btn:'Contabilizar faltante',ok:'Faltante de $12,50 contabilizado y supervisora notificada'}
 ]};
const REC={Panes:[['Harina de trigo','kg',.045],['Mantequilla','kg',.004]],'Pastelería':[['Harina de trigo','kg',.05],['Mantequilla','kg',.02]],'Masa madre':[['Harina de trigo','kg',.32],['Masa madre','kg',.08]],Picaditas:[['Almidón de yuca','kg',.18],['Queso fresco','kg',.12]]};
const kg=v=>v<1?Math.round(v*1000)+' g':v.toFixed(2).replace('.',',')+' kg';
const CTA={Efectivo:'1.1.01 Caja',Tarjeta:'1.1.02 Tarjetas por cobrar',DeUna:'1.1.03 Bancos',Transferencia:'1.1.03 Bancos',App:'1.1.04 Por cobrar a apps de delivery'};

function auNueva(){
  const li=pesoPick(L45.map(l=>l.i),L45.map(l=>l.peso)),L=L45[li],rc=Math.random();
  const canal=rc<.6?'Local':rc<.8?'WhatsApp':rc<.92?'Web':'Uber Eats',app=canal==='Uber Eats',modo=canal==='Local'?'En local':app||Math.random()<.65?'Domicilio':'Retiro';
  const k=1+(Math.random()<.6)+(Math.random()<.25),items={};let sub=0,txt='';
  for(let j=0;j<k;j++){const id=pesoPick(P_ID,P_W),p=byId(id);items[id]=(items[id]||0)+(p.p<1?[2,3,4,6,6,8,12][Math.floor(Math.random()*7)]:1);}
  for(const id in items){const p=byId(id);sub+=p.p*items[id];txt+=(txt?', ':'')+items[id]+' × '+p.n;}
  const total=+(sub+(modo==='Domicilio'&&sub<15?2:0)).toFixed(2),rp=Math.random(),t=AU.reloj++;
  const o={id:nPedido++,cliente:canal==='Local'&&Math.random()<.8?'Consumidor final':nombre(),items,txt,total,canal,modo,dest:modo==='Domicilio'?SECT[L.n][0]:'Local '+L.n,
    pago:app?'App':canal==='Local'?(rp<.5?'Efectivo':rp<.8?'Tarjeta':'DeUna'):(rp<.45?'Tarjeta':rp<.8?'DeUna':'Efectivo'),estado:canal==='Local'?3:1,hora:pad(Math.floor(t/60)%24,2)+':'+pad(t%60,2),loc:li,t,nuevo:false};
  if(modo==='Domicilio'){o.drv=rint(0,DRV.length-1);o.min=rint(18,40);}
  return o;
}
function auRegistra(o){
  const L=L45[o.loc];pedidos.unshift(o);L.v+=o.total;L.p++;RED.v+=o.total;RED.p++;if(o.canal==='Local')L.pos+=o.total;
  facturar(o);const f=facturas[0];f.n=pad(o.loc+1,3)+'-'+(o.canal==='Local'?'001':'002')+'-'+pad(48000+(o.id%9000),9);f.loc=o.loc;f.t=o.t;f.canal=o.canal==='Local'?'Caja '+L.n:o.canal;f.nuevo=false;
  return o;
}
const auVenta=()=>auRegistra(auNueva());
function auCola(){
  if(!$('#auCola'))return;
  $('#auCola').innerHTML=AU.cola.map(o=>`<div class="pend"><div class="pend-h"><b>#${o.id}</b><span class="num">${usd(o.total)}</span></div><span>${L45[o.loc].n} · ${o.canal==='Local'?'Caja':o.canal} · ${o.pago}</span><span class="pend-t">${esc(o.txt)}</span>
     <div class="ctl"><button class="btn chico" data-auap="${o.id}">Aprobar venta</button><button class="mini" data-aurej="${o.id}">Rechazar</button></div></div>`).join('')
   ||'<p class="muted" style="padding:6px 0">No hay ventas esperando. En unos segundos entra otra.</p>';
}
function auCalc(o){
  const f=facturas.find(x=>x.ped===o.id)||{n:'—',b0:o.total,b15:0,iva:0},ids=Object.keys(o.items||{}),p0=byId(ids[0]),q0=o.items[ids[0]],antes=60+(o.id*13%180),ins={};
  ids.forEach(id=>{const p=byId(id);(REC[p.c]||REC.Panes).forEach(r=>{ins[r[0]]=(ins[r[0]]||0)+r[2]*o.items[id];});});
  const costo=o.total*.38;
  return {f,p0,q0,antes,ins:Object.entries(ins).slice(0,3),costo,as:'AS-'+pad(o.id%1000000,6),ms:[rint(140,260),rint(1500,2400),rint(90,180),rint(220,420)]};
}
const auPasos=[['Venta','Caja, tienda en línea o WhatsApp','cart'],['Factura','SRI · comprobante electrónico','card'],['Inventario','Vitrina del local y bodega','box'],['ERP','Contabilidad','list']];
function auCuerpo(i,o,c){
  if(i===0)return `<b>#${o.id} · ${usd(o.total)}</b><span>${L45[o.loc].n} · ${o.canal==='Local'?'Caja':o.canal} · ${o.pago}</span><span>${esc(o.txt)}</span>${o.aprob?`<span class="aprob">Aprobada por ti a las ${o.aprob}</span>`:''}`;
  if(i===1)return `<b>${c.f.n}</b><span>Autorizada por el SRI en ${(c.ms[1]/1000).toFixed(1).replace('.',',')} s</span><span>Base 0 %: ${usd(c.f.b0)} · Base 15 %: ${usd(c.f.b15)} · IVA: ${usd(c.f.iva)}</span><span>${o.cliente==='Consumidor final'?'Consumidor final':'Enviada al cliente por WhatsApp y correo'}</span>`;
  if(i===2)return `<b>${c.p0.n}: ${c.antes} → ${c.antes-c.q0}</b><span>Vitrina de ${L45[o.loc].n}, descontado al instante</span>${c.ins.map(x=>`<span>${x[0]}: −${kg(x[1])} por receta</span>`).join('')}`;
  return `<b>Asiento ${c.as}</b><table class="asi"><tr><td>${CTA[o.pago]||CTA.Efectivo}${o.pago==='Efectivo'?' '+L45[o.loc].n:''}</td><td>${usd(o.total)}</td><td></td></tr>${c.f.b0>0.004?`<tr><td>4.1.01 Ventas tarifa 0 %</td><td></td><td>${usd(c.f.b0)}</td></tr>`:''}${c.f.b15>0.004?`<tr><td>4.1.02 Ventas tarifa 15 %</td><td></td><td>${usd(c.f.b15)}</td></tr><tr><td>2.1.07 IVA cobrado</td><td></td><td>${usd(c.f.iva)}</td></tr>`:''}<tr><td>5.1.01 Costo de ventas</td><td>${usd(c.costo)}</td><td></td></tr><tr><td>1.1.05 Inventario de producto terminado</td><td></td><td>${usd(c.costo)}</td></tr></table>`;
}
function auLimpia(){AU.tm.forEach(clearTimeout);AU.tm=[];clearInterval(AU.iv);AU.run=false;}
function auCorre(o){
  if(AU.run||!$('#auS0'))return;AU.run=true;const c=auCalc(o);
  for(let i=0;i<4;i++){const s=$('#auS'+i);s.className='st';s.querySelector('.st-c').innerHTML='<span class="muted">En espera</span>';s.querySelector('.st-t').textContent='';}
  $('#auRes').innerHTML='<span class="muted">Procesando la venta #'+o.id+'…</span>';
  let t=0;[0,1,2,3].forEach(i=>{
    AU.tm.push(setTimeout(()=>{const s=$('#auS'+i);if(!s)return;s.className='st doing';s.querySelector('.st-c').innerHTML='<span class="muted">'+[o.aprob?'Venta aprobada, registrando…':'Registrando la venta…','Enviando al SRI…','Descontando por receta…','Generando el asiento…'][i]+'</span>';},t));
    t+=i===1?950:620;
    AU.tm.push(setTimeout(()=>{const s=$('#auS'+i);if(!s)return;s.className='st done';s.querySelector('.st-c').innerHTML=auCuerpo(i,o,c);s.querySelector('.st-t').textContent=c.ms[i]<1000?c.ms[i]+' ms':(c.ms[i]/1000).toFixed(1).replace('.',',')+' s';},t));
  });
  AU.tm.push(setTimeout(()=>{const tot=c.ms.reduce((a,b)=>a+b,0);AU.log.unshift({o,tot});AU.log=AU.log.slice(0,7);AU.run=false;
    if($('#auRes'))$('#auRes').innerHTML=`<b>Listo en ${(tot/1000).toFixed(1).replace('.',',')} s.</b> ${o.aprob?'Aprobaste la venta':'La venta'} #${o.id} ${o.aprob?'y':''} quedó facturada, descontada del inventario y contabilizada. Nadie digitó nada.`;auLateral();},t+150));
}
function auLateral(){
  if($('#auLog'))$('#auLog').innerHTML=AU.log.map(l=>`<tr data-ped="${l.o.id}"><td><b>#${l.o.id}</b><small>${l.o.hora} · ${L45[l.o.loc].n}</small></td><td class="n">${usd(l.o.total)}</td><td><span class="tk">Factura</span><span class="tk">Inventario</span><span class="tk">ERP</span></td><td class="n">${(l.tot/1000).toFixed(1).replace('.',',')} s</td></tr>`).join('')||'<tr><td colspan="4" class="muted">Las ventas aparecen aquí a medida que se procesan.</td></tr>';
  if($('#auExc'))$('#auExc').innerHTML=AU.exc.map(x=>`<div class="exc"><div class="exc-h">${mod(x.id==='sri'||x.id==='prov'?'fac':x.id==='stk'?'inv':'cli',x.mod)}<b>${x.t}</b></div><p>${x.d}</p><p class="prop"><span class="sello-ia">IA</span> ${x.prop}</p><div class="ctl"><button class="btn chico" data-auok="${x.id}">${x.btn}</button><button class="mini" data-aurev="${x.id}">Revisar yo</button></div></div>`).join('')||'<p class="okmsg">No hay excepciones abiertas. Todo lo de hoy está facturado, descontado y contabilizado.</p>';
  const n=pedidos.length,e=AU.res+AU.exc.length;
  if($('#auK1'))$('#auK1').textContent=mil(n);if($('#auK2'))$('#auK2').textContent=((1-e/n)*100).toFixed(1).replace('.',',')+' %';if($('#auK4'))$('#auK4').textContent=AU.exc.length;
  if(typeof tablasMovil==='function')tablasMovil();if(typeof pnavBadges==='function')pnavBadges();
}
const FPROV={prov:'Molinos Sierra Alta S.A.',ruc:'179•••••••001',n:'001-010-000018734',oc:'OC-2291',rec:'REC-1187',lin:[['Harina de trigo panadera','120 qq',40.00,4800.00,'0 %'],['Mantequilla sin sal','200 kg',2.10,420.00,'15 %']]};
function auCompras(){
  const c=AU.cmp,mal=c.mal,pu=mal?41.50:40.00,tot0=120*pu,iva=63,base=tot0+420,total=base+iva,rr=+(base*.0175).toFixed(2),ri=+(iva*.3).toFixed(2),neto=total-rr-ri,h=insumos[0][2];
  const paso=(i,t,d)=>`<li class="${c.paso>i?'ok':c.paso===i?'act':''}${mal&&i===1&&c.paso>1?' mal':''}"><div><b>${t}</b>${c.espera&&i===2?'<span class="aprob">Esperando tu aprobación</span>':c.paso>=i?d:'<span class="muted">En espera</span>'}</div></li>`;
  return `<div class="cmp"><div class="doc"><div class="doc-h"><div><b>${FPROV.prov}</b><span>RUC ${FPROV.ruc}</span></div><div style="text-align:right"><b>FACTURA</b><span>${FPROV.n}</span></div></div>
    <p class="doc-m">Cliente: Panadería Arenas · Fecha: 11/12/2026 · Autorizada por el SRI</p>
    <table><thead><tr><th>Descripción</th><th class="n">Cantidad</th><th class="n">P. unit.</th><th class="n">Total</th></tr></thead><tbody>
     <tr><td>${FPROV.lin[0][0]}</td><td class="n">120 qq</td><td class="n"><span class="${mal?'bajo':''}">${usd(pu)}</span></td><td class="n">${usd(tot0)}</td></tr>
     <tr><td>${FPROV.lin[1][0]}</td><td class="n">200 kg</td><td class="n">${usd(2.10)}</td><td class="n">${usd(420)}</td></tr></tbody></table>
    <div class="doc-t"><span>Subtotal 0 %</span><span>${usd(tot0)}</span><span>Subtotal 15 %</span><span>${usd(420)}</span><span>IVA 15 %</span><span>${usd(iva)}</span><b>Total</b><b>${usd(total)}</b></div>
    <p class="doc-m" style="margin-top:10px">Proveedor y valores de ejemplo.</p></div>
   <div><ol class="pasosx">
    ${paso(0,'La IA lee la factura','<span>Toma el XML autorizado por el SRI y extrae proveedor, RUC, ítems, cantidades, precios e impuestos.</span><span class="chipsx"><i>'+FPROV.prov+'</i><i>'+FPROV.n+'</i><i>2 ítems</i><i>'+usd(total)+'</i></span>')}
    ${paso(1,'La cruza con la orden de compra y la recepción',mal?`<span class="bajo">No coincide: la orden ${FPROV.oc} dice harina a $40,00 el quintal y la factura cobra $41,50. Diferencia: $180,00.</span><span>La recepción ${FPROV.rec} sí coincide en cantidad.</span>`:`<span>Orden ${FPROV.oc}: cantidades y precios coinciden.</span><span>Recepción en bodega ${FPROV.rec}: llegaron 120 qq y 200 kg.</span>`)}
    ${mal?paso(2,'Detiene el pago y avisa','<span>No toca el inventario ni el ERP. La factura pasa a excepciones con la diferencia calculada y un borrador de reclamo al proveedor.</span>')
        :paso(2,'Ingresa el inventario',`<span>Harina de trigo: ${h-(c.paso>2?120:0)} → ${h+(c.paso>2?0:120)} qq. Mantequilla: +200 kg.</span><span>Costo promedio de la harina actualizado: $39,62 → $39,84 el quintal.</span>`)}
    ${mal?'':paso(3,'Registra en el ERP',`<span>Cuenta por pagar a ${FPROV.prov}: ${usd(neto)}, vence el 10/01/2027.</span><span>Retención en la fuente 1,75 %: ${usd(rr)} · Retención de IVA 30 %: ${usd(ri)}.</span><span>Comprobante de retención 001-001-000003312 emitido y autorizado.</span>`)}
   </ol>
   ${c.espera?`<div class="aprobar"><div><b>${mal?'La factura no coincide con la orden':'Todo coincide. ¿Apruebas el ingreso y el pago?'}</b><span>${mal?'Tú decides: detener el pago o aceptarla así.':'Al aprobar, el inventario y el ERP se actualizan solos.'}</span></div><div class="ctl"><button class="btn" data-aucmpok>${mal?'Detener el pago':'Aprobar ingreso y pago'}</button>${mal?'':'<button class="mini" data-aucmpno>Rechazar</button>'}</div></div>`
    :`<div class="ctl" style="margin-top:14px"><button class="btn" data-aucmp ${c.paso>=0&&c.paso<(mal?3:4)?'disabled':''}>${c.n?'Simular otra factura':'Simular la llegada de una factura'}</button>
    <span class="muted" style="font-size:.86rem">${c.paso>=(mal?3:4)?(mal?'Quedó en excepciones con el reclamo redactado.':'Listo. Aprobaste una vez; no digitaste la factura ni la retención.'):c.n?'':'La segunda vez llega con un precio distinto al de la orden.'}</span></div>`}</div></div></div>`;
}
function auCierre(){
  const c=AU.cie,tot=L45.reduce((s,l)=>s+l.v,0);
  return `<div class="ctl"><button class="btn" data-aucie ${c.paso>=0&&c.paso<9?'disabled':''}>${c.ok?'Repetir el cierre':'Conciliar los 8 locales'}</button><span class="muted" style="font-size:.86rem">Compara lo que vendió la caja, lo que se facturó y lo que entró en efectivo, tarjetas y bancos.</span></div>
   <div class="tabla-x" style="margin-top:14px"><table><thead><tr><th>Local</th><th class="n">Vendido en caja</th><th class="n">Facturado</th><th class="n">Cobrado</th><th class="n">Diferencia</th><th>Estado</th></tr></thead><tbody>
   ${L45.map((l,i)=>{const d=i===2&&AU.exc.some(x=>x.id==='caja')?12.5:0,ok=c.paso>i;return `<tr><td><b>${l.n}</b></td><td class="n">${usd(l.v)}</td><td class="n">${ok?usd(l.v):'—'}</td><td class="n">${ok?usd(l.v-d):'—'}</td><td class="n">${ok?(d?`<span class="bajo">−${usd(d)}</span>`:usd(0)):'—'}</td><td>${ok?`<span class="pill ${d?'al':'ok'}">${d?'Con diferencia':'Cuadrado'}</span>`:c.paso===i?'<span class="pill av">Conciliando…</span>':'<span class="pill ne">Abierto</span>'}</td></tr>`;}).join('')}</tbody></table></div>
   ${c.paso>=9&&!c.ok?`<div class="aprobar"><div><b>Conciliación lista: ${AU.exc.some(x=>x.id==='caja')?'7 de 8 locales cuadran':'los 8 locales cuadran'}. ¿Apruebas el cierre?</b><span>Al aprobar, el asiento de cierre se envía al ERP${AU.exc.some(x=>x.id==='caja')?' y Cumbayá queda en excepciones':''}.</span></div><div class="ctl"><button class="btn" data-aucieok>Aprobar cierre y enviar al ERP</button></div></div>`:''}
   ${c.ok?`<p class="okmsg" style="margin-top:14px"><b>Día cerrado por ti a las ${c.ok}.</b> ${usd(tot)} en ventas, ${mil(facturas.length)} comprobantes y ${mil(pedidos.length)} asientos enviados al ERP. ${AU.exc.some(x=>x.id==='caja')?'7 de 8 locales cuadran; Cumbayá quedó en excepciones con $12,50 de diferencia.':'Los 8 locales cuadran.'} El balance del día está disponible esta misma noche.</p>`:''}`;
}
VISTAS.auto=()=>{
  const n=pedidos.length,e=AU.res+AU.exc.length;
  return `
  <div class="tarj ia c12 au-hero"><div><span class="plat-tag" style="margin:0;padding:0">El proceso</span><h2>Tú apruebas. La factura, el inventario y el ERP se cargan solos.</h2>
    <p>Un solo flujo conecta las cajas de los 8 locales, la tienda en línea, el SRI, la bodega y la contabilidad. La persona decide en los puntos que importan; nadie digita.</p></div>
   <div class="kp3 au-k"><div><b class="num" id="auK1">${mil(n)}</b><span>ventas procesadas hoy</span></div><div><b class="num" id="auK2">${((1-e/n)*100).toFixed(1).replace('.',',')} %</b><span>sin digitar nada</span></div><div><b class="num">2,4 s</b><span>de la venta al asiento contable</span></div><div><b class="num" id="auK4">${AU.exc.length}</b><span>excepciones por revisar</span></div></div></div>
  <div class="tarj c12"><div class="au-top"><div class="tabsp" id="auTabs">${[['ventas','1 · Ventas'],['compras','2 · Compras'],['cierre','3 · Cierre del día']].map(t=>`<button aria-pressed="${AU.tab===t[0]}" data-autab="${t[0]}">${t[1]}</button>`).join('')}</div>
    ${AU.tab==='ventas'?`<div class="ctl"><label class="vivo"><span class="sw"><input type="checkbox" id="auManual" ${AU.manual?'checked':''}><span></span></span>Aprobar yo cada venta</label>${AU.manual?'':'<button class="btn chico" data-auv>Simular una venta</button>'}</div>`:''}</div>
   ${AU.tab==='ventas'?`${AU.manual?`<div class="cola-w"><h3>Ventas esperando tu aprobación <small>Aprueba una y mira cómo se carga todo lo demás</small></h3><div class="cola" id="auCola"></div></div>`:''}<div class="pipe">${auPasos.map((p,i)=>`<div class="st" id="auS${i}"><div class="st-h"><span class="st-n">${ic(p[2])}</span><div><b>${p[0]}</b><small>${p[1]}</small></div><span class="st-t"></span></div><div class="st-c"><span class="muted">En espera</span></div></div>`).join('')}</div><p class="au-res" id="auRes"><span class="muted">${AU.manual?'Aprueba una venta de la lista: la factura, el inventario y el asiento contable se generan solos.':'Modo automático: entra una venta cada pocos segundos y se procesa sin aprobación.'}</span></p>`
    :AU.tab==='compras'?`<p class="sub" style="margin:4px 0 14px">El otro lado del inventario: la factura de un proveedor entra sola, se cruza con la orden de compra y la recepción en bodega, y queda en el ERP con su retención.</p><div id="auCmp">${auCompras()}</div>`
    :`<p class="sub" style="margin:4px 0 14px">Al final del día no hay que exportar ni digitar nada: el cierre es una comprobación.</p><div id="auCie">${auCierre()}</div>`}</div>
  ${AU.tab==='ventas'?`<div class="tarj c7"><h3>Últimas ventas procesadas <small>Haz clic para ver el detalle</small></h3><div class="tabla-x"><table><thead><tr><th>Venta</th><th class="n">Total</th><th>Pasos automáticos</th><th class="n">Tiempo</th></tr></thead><tbody id="auLog"></tbody></table></div></div>
  <div class="tarj c5"><h3>Excepciones <small>Lo único que revisa una persona</small></h3><div id="auExc"></div></div>`:`<div class="tarj c12"><h3>Excepciones <small>Lo único que revisa una persona</small></h3><div id="auExc" class="exc-g"></div></div>`}
  <div class="tarj c6"><h3>Sin la plataforma <small>Proceso manual típico</small></h3><ol class="ad">
    <li>La caja factura, pero la venta se queda en el punto de venta.</li><li>Al cierre alguien exporta las ventas de cada local.</li><li>Al día siguiente se cargan o digitan en el ERP.</li>
    <li>El inventario se corrige con un conteo físico cada semana.</li><li>Las facturas de proveedores se digitan una por una, con su retención.</li><li>Las diferencias aparecen a fin de mes, cuando ya es tarde para explicarlas.</li></ol></div>
  <div class="tarj c6 ad-si"><h3>Con la plataforma <small>Lo mismo, sin digitar</small></h3><ol class="ad">
    <li>La venta genera la factura y el SRI la autoriza en segundos.</li><li>El inventario baja en ese momento: el producto y sus insumos por receta.</li><li>El asiento entra al ERP con su cuenta contable.</li>
    <li>Las facturas de proveedores se leen, se cruzan con la orden y se registran solas.</li><li>Lo que no cuadra sale el mismo día como excepción, con una propuesta.</li><li>Una persona aprueba; nadie transcribe.</li></ol></div>
  <div class="tarj c12"><h3>Qué se conecta <small>Sobre los sistemas que Arenas ya usa</small></h3><div class="con">
    ${[['Cajas de los 8 locales','Cada venta, en el momento'],['Tienda en línea','Pedidos de tienda.arenas.com.ec'],['SRI','Facturas, notas de crédito y retenciones'],['Bodega y producción','Recetas, hornadas y recepciones'],['ERP y contabilidad','Asientos, cuentas por pagar y por cobrar'],['Bancos','Conciliación de depósitos y tarjetas']].map(x=>`<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div>
    <p class="sub" style="margin-top:6px">Los nombres son genéricos: en el diagnóstico inicial se identifica qué ERP, punto de venta y plan de cuentas usa la empresa, y el flujo se ajusta a ellos.</p></div>`;
};
AFTER.auto=()=>{
  auLateral();if(AU.tab!=='ventas')return;
  if(!AU.log.length){AU.log=pedidos.filter(p=>p.items&&p.t!=null).slice(0,5).map(o=>({o,tot:rint(2100,2900)}));auLateral();}
  if(AU.manual){while(AU.cola.length<3)AU.cola.push(auNueva());auCola();}
  AU.iv=setInterval(()=>{if(pv!=='auto'||AU.tab!=='ventas'||document.visibilityState==='hidden'||!$('#modal').hidden)return;
    if(AU.manual){if(AU.cola.length<4){AU.cola.push(auNueva());auCola();}}else if(!AU.run)auCorre(auVenta());},AU.manual?7000:5200);
};
const _pp4=pintarPanel;pintarPanel=function(){auLimpia();_pp4();};
$('#vista').addEventListener('click',e=>{let b;
  if(b=e.target.closest('[data-autab]')){AU.tab=b.dataset.autab;pintarPanel();return;}
  if(b=e.target.closest('[data-auap]')){if(AU.run){toast('Espera a que termine la venta en curso');return;}const i=AU.cola.findIndex(o=>o.id===+b.dataset.auap),o=AU.cola.splice(i,1)[0];o.aprob=hhmm();auRegistra(o);auCola();auCorre(o);return;}
  if(b=e.target.closest('[data-aurej]')){const i=AU.cola.findIndex(o=>o.id===+b.dataset.aurej),o=AU.cola.splice(i,1)[0];auCola();toast('Venta #'+o.id+' rechazada: no se facturó ni tocó el inventario');return;}
  if(e.target.closest('[data-aucmpok]')){const c=AU.cmp,fin=c.mal?3:4;c.espera=false;
    for(let i=3;i<=fin;i++)AU.tm.push(setTimeout(()=>{c.paso=i;
      if(i===fin){if(c.mal){if(!AU.exc.some(x=>x.id==='prov'))AU.exc.unshift({id:'prov',mod:'Compras',t:'Factura de proveedor con precio distinto a la orden',d:'Molinos Sierra Alta cobra la harina a $41,50 el quintal; la orden OC-2291 dice $40,00. Diferencia de $180,00.',prop:'Enviar al proveedor el reclamo ya redactado para que emita una nota de crédito.',btn:'Enviar reclamo',ok:'Reclamo enviado al proveedor. El pago sigue retenido'});toast('Pago detenido. La factura quedó en excepciones');}
        else{insumos[0][2]+=120;insumos[0][3]=Math.max(insumos[0][3],insumos[0][2]+20);insumos[0][4]=10;insumos[0][5]='ok';insumos[1][2]+=200;insumos[1][3]=Math.max(insumos[1][3],insumos[1][2]+40);toast('Inventario y ERP actualizados con la factura del proveedor');}
        auLateral();}
      if($('#auCmp'))$('#auCmp').innerHTML=auCompras();},(i-2)*1300));
    $('#auCmp').innerHTML=auCompras();return;}
  if(e.target.closest('[data-aucmpno]')){AU.cmp.espera=false;AU.cmp.paso=-1;$('#auCmp').innerHTML=auCompras();toast('Factura rechazada: no se ingresó inventario ni se registró el pago');return;}
  if(e.target.closest('[data-aucieok]')){AU.cie.ok=hhmm();$('#auCie').innerHTML=auCierre();toast('Cierre aprobado y enviado al ERP');return;}
  if(e.target.closest('[data-auv]')){if(AU.run){toast('Espera a que termine la venta en curso');return;}auCorre(auVenta());return;}
  if(b=e.target.closest('[data-auok]')){const i=AU.exc.findIndex(x=>x.id===b.dataset.auok),x=AU.exc[i];AU.exc.splice(i,1);AU.res++;
    if(x.id==='sri'){const f=facturas.find(y=>y.est==='Devuelta');if(f){f.est='Autorizado';f.idf='1791•••••8001';}const k=ALERTAS.findIndex(a=>a[0]==='fac');if(k>=0)ALERTAS.splice(k,1);}
    toast(x.ok);auLateral();if(AU.tab==='cierre'&&$('#auCie'))$('#auCie').innerHTML=auCierre();return;}
  if(b=e.target.closest('[data-aurev]')){toast('Asignada a ti. La propuesta de la IA queda como borrador');return;}
  if(e.target.closest('[data-aucmp]')){const c=AU.cmp;c.mal=c.n%2===1;c.n++;c.paso=0;c.espera=false;$('#auCmp').innerHTML=auCompras();
    AU.tm.push(setTimeout(()=>{c.paso=1;if($('#auCmp'))$('#auCmp').innerHTML=auCompras();},1300));
    AU.tm.push(setTimeout(()=>{c.paso=2;c.espera=true;if($('#auCmp'))$('#auCmp').innerHTML=auCompras();},2700));return;}
  if(e.target.closest('[data-aucie]')){const c=AU.cie;c.paso=0;c.ok=false;$('#auCie').innerHTML=auCierre();for(let i=1;i<=9;i++)AU.tm.push(setTimeout(()=>{c.paso=i;if($('#auCie'))$('#auCie').innerHTML=auCierre();if(typeof tablasMovil==='function')tablasMovil();},i*520));return;}
});
$('#vista').addEventListener('input',e=>{if(e.target.id==='auManual'){AU.manual=e.target.checked;pintarPanel();}});

NAV.unshift(['','El proceso'],['auto','Automatización','bolt']);
NAV.find(n=>n[0]==='autos')[1]='Reglas automáticas';
pv='auto';
if(!$('#panel').hidden)pintarPanel();
