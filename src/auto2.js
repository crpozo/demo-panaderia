
/* =====================================================================
   AUTOMATIZACIÓN: UN proceso que se sigue paso a paso, en pestañas.
   La persona da los clics de decisión. El resto lo hace un agente de IA
   que se ve trabajando en la pantalla del ERP (simulación con aspecto
   de Odoo): mueve el cursor, escribe y pulsa botones. Cada paso del
   agente termina en pausa, con un botón «Siguiente».
   ===================================================================== */
const H={caso:'venta',paso:0,est:'espera',o:null,f:null,tm:[],navAbierto:false,run:0,logs:{},pausa:false,s:1};
const hEsp=(ms,id)=>new Promise(res=>{const f=()=>{if(H.run!==id)return;if(H.pausa){H.tm.push(setTimeout(f,160));return;}res();};H.tm.push(setTimeout(f,ms*.7));});
const FHOY=new Date().toLocaleDateString('es-EC',{day:'2-digit',month:'2-digit',year:'numeric'});

/* ---------- pantallas del ERP (recreación densa del aspecto de Odoo, simuladas) ---------- */
const OD=o=>{const lista=o.tipo==='lista',plano=o.tema==='sri';
 const nav=`<div class="od-nav"><span class="od-grid"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><b>${o.app}</b>${o.menu.map(m=>`<span>${m}</span>`).join('')}${plano?'<em>RUC 179•••••••001</em>':`<em class="od-sys"><u>3</u><u>5</u></em><em>Panadería Arenas S.A.</em><span class="od-av">A</span>`}</div>`;
 const crumb=`<div class="od-crumb">${plano?'':'<span class="od-btn nuevo">Nuevo</span>'}<div>${o.crumb.slice(0,-1).map(c=>`<span>${c}</span>`).join(' / ')}<b>${o.crumb[o.crumb.length-1]} <i>⚙</i></b></div></div>`;
 const cp=lista?`<div class="od-cp fila">${crumb}<div class="od-bus"><span class="od-fac">${o.faceta||'Todos'} ×</span><span>Buscar…</span><div><span>▾ Filtros</span><span>≡ Agrupar por</span><span>★ Favoritos</span></div></div><div class="od-pag"><span>1-${o.n||4} / ${o.n||4}</span><span class="od-fl">‹ ›</span><span class="od-vs"><i class="on"></i><i></i><i></i></span></div></div>${o.btns?`<div class="od-acc"><div>${o.btns.map(b=>`<span class="od-btn ${b[2]?'pri':''}"${b[0]?` id="${b[0]}"`:''}>${b[1]}</span>`).join('')}</div></div>`:''}`
  :`<div class="od-cp fila">${crumb}<div class="od-pag"><span>1 / 1</span><span class="od-fl">‹ ›</span></div></div><div class="od-acc"><div>${(o.btns||[]).map(b=>`<span class="od-btn ${b[2]?'pri':''}"${b[0]?` id="${b[0]}"`:''}>${b[1]}</span>`).join('')}</div>${o.est?`<div class="od-est" id="odEst">${o.est.map((e,i)=>`<span class="${i===0?'on':''}">${e}</span>`).join('')}</div>`:''}</div>`;
 const chat=lista||plano||o.sinChat?'':`<aside class="od-chat"><div class="od-chb"><span class="od-btn pri">Enviar mensaje</span><span class="od-btn">Registrar nota</span><span class="od-btn">Actividades</span></div><div class="od-hoy">Hoy</div><div id="odLog"><div class="od-nota"><span class="od-av ia">IA</span><div><b>Agente de IA</b> <small>ahora</small><p>Creando un nuevo registro…</p></div></div></div>${(o.notas||[]).map(n=>`<div class="od-nota"><span class="od-av">${n[0][0]}</span><div><b>${n[0]}</b> <small>${n[1]}</small><p>${n[2]}</p></div></div>`).join('')}</aside>`;
 return `<div class="od ${o.tema||''}${lista?' lst':''}">${nav}${cp}<div class="od-cont"><div class="od-sheet">${o.stats?`<div class="od-stats">${o.stats.map(x=>`<span><b>${x[0]}</b>${x[1]}</span>`).join('')}</div>`:''}${o.body}</div>${chat}</div><div class="pc-ok" id="pcOk" hidden></div></div>`;};
const odC=cs=>`<div class="od-campos">${cs.map(c=>`<label><span>${c[0]}</span><span class="pc-in"${c[1]?` id="${c[1]}"`:''}>${c[2]||''}</span></label>`).join('')}</div>`;
const odTabs=t=>`<div class="od-tabs">${t.map((x,i)=>`<span class="${i?'':'on'}">${x}</span>`).join('')}</div>`;
const odT=(cols,id,filas,chk)=>`<table class="pc-t"><thead><tr>${chk?'<th class="ck"><i></i></th>':''}${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody id="${id}">${filas||''}</tbody></table>`;
const odLin=(p,c2,cant,udm,precio,imp)=>`<td>${p}</td><td>${c2}</td><td>${cant}</td><td>${udm}</td><td>${precio}</td><td><span class="od-tag">IVA 0%</span></td><td>${imp}</td>`;
const odTot=(id,idS)=>`<div class="od-pie"><span class="od-add">Agregar línea · Agregar sección · Agregar nota</span><dl class="od-tot"><dt>Base imponible 0%</dt><dd id="${idS}">$ 0,00</dd><dt>IVA 15%</dt><dd>$ 0,00</dd><dt class="t">Total</dt><dd class="t" id="${id}">$ 0,00</dd></dl></div>`;
const odInv=(lugar,filas,chips)=>OD({tipo:'lista',app:'Inventario',menu:['Información general','Operaciones','Productos','Informes','Configuración'],crumb:['Inventario','Existencias'],faceta:'Ubicación: '+lugar,n:filas.length,btns:[['iBtn','Aplicar todo',1],['','Historial'],['','Solicitar un conteo']],
  body:odT(['Producto','Ubicación','Lote','A mano','Reservada','UdM','Último conteo'],'iRows',`<tr class="od-grp"><td colspan="8">▾ ${lugar} (${filas.length})</td></tr>`+filas.map((f,i)=>`<tr id="iF${i}"><td class="ck"><i></i></td><td>[${f[3]||'PT'}-${String(101+i*7)}] ${f[0]}</td><td>${f[2]}</td><td>${f[3]?'L-2612':''}</td><td><span class="pc-in pc-num" id="iR${i}">${f[1]}</span></td><td>0,00</td><td>${(f[0].match(/\((\w+)\)/)||[])[1]||'Unidades'}</td><td>${FHOY}</td></tr>`).join(''),1)+(chips?'<div class="pc-chips" id="bDet"></div>':'')});
const odAsiento=()=>OD({app:'Contabilidad',menu:['Tablero','Clientes','Proveedores','Contabilidad','Informes','Configuración'],crumb:['Contabilidad','Asientos contables','Nuevo'],btns:[['eBtn','Publicar',1],['','Descartar'],['','Revertir asiento']],est:['Borrador','Publicado'],
  body:`<h4>Asiento contable <small>MISC/2026/12/0031</small></h4>`+odC([['Referencia','eDes'],['Fecha contable','',FHOY],['Diario','','Operaciones varias'],['Compañía','','Panadería Arenas S.A.']])+odTabs(['Apuntes contables','Otra información'])+odT(['Cuenta','Contacto','Etiqueta','Debe','Haber'],'eRows')+`<div class="od-pie"><span class="od-add">Agregar línea</span></div>`});

/* ---------- acciones del agente ---------- */
function hLog(fin){const l=$('#agLog'),L=H.logs[H.paso]||[];if(l)l.innerHTML=L.map((x,i)=>{const on=!fin&&i===L.length-1;return `<li class="${on?'on':''}"><b>${x[0]}</b>${on&&x[1]?`<small>${x[1]}</small>`:''}</li>`;}).join('');}
function agHerr(id){
  const cur=()=>$('#pcCur');
  const T={
   log:async(t,w)=>{(H.logs[H.paso]=H.logs[H.paso]||[]).push([t,w||'']);hLog();await hEsp(w?2000:1200,id);},
   ir:async sel=>{const e=$(sel),p=$('#pcEsc'),c=cur();if(!e||!p||!c)return;const r=e.getBoundingClientRect(),b=p.getBoundingClientRect(),s=H.s||1;c.style.transform=`translate(${(r.left-b.left+Math.min(r.width*.5,60*s))/s}px,${(r.top-b.top+r.height*.55)/s}px)`;await hEsp(900,id);},
   clic:async sel=>{await T.ir(sel);const c=cur(),e=$(sel);if(!c||!e)return;c.classList.add('pulso');e.classList.add('hit');await hEsp(420,id);c.classList.remove('pulso');await hEsp(380,id);},
   escribe:async(sel,txt)=>{await T.ir(sel);const e=$(sel);if(!e)return;e.classList.add('foco');e.textContent='';await hEsp(250,id);for(const ch of txt){e.textContent+=ch;await hEsp(62,id);}e.classList.remove('foco');e.classList.add('lleno');await hEsp(450,id);},
   fila:async(sel,html)=>{const e=$(sel);if(!e)return;e.insertAdjacentHTML('beforeend',`<tr class="nuevo">${html}</tr>`);await hEsp(750,id);},
   pon:async(sel,html)=>{const e=$(sel);if(e)e.innerHTML=html;await hEsp(600,id);},
   marca:async(sel,txt)=>{const e=$(sel);if(e){e.textContent=txt;e.classList.add('si');}await hEsp(600,id);},
   estado:async i=>{$$('#odEst span').forEach((x,j)=>x.classList.toggle('on',j===i));await hEsp(500,id);},
   ok:async t=>{const e=$('#pcOk');if(e){e.hidden=false;e.textContent=t;}await hEsp(1300,id);},
   nota:async t=>{const e=$('#odLog');if(e)e.insertAdjacentHTML('afterbegin',`<div class="od-nota nuevo"><span class="od-av ia">IA</span><div><b>Agente de IA</b> <small>ahora</small><p>${t}</p></div></div>`);await hEsp(500,id);},
   espera:ms=>hEsp(ms,id)
  };return T;
}
const docu=o=>`<div class="docu" aria-label="${o.tipo}"><div class="docu-h"><div><b>${o.emisor}</b><span>${o.sub}</span></div><div class="docu-n"><b>${o.tipo}</b><span>${o.num}</span></div></div>
  <dl>${o.meta.map(m=>`<dt>${m[0]}</dt><dd>${m[1]}</dd>`).join('')}</dl>
  <table><thead><tr>${o.cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${o.rows.map(x=>`<tr>${x.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>
  <div class="docu-t">${o.tot.map((t,i,a)=>`<span class="${i===a.length-1?'t':''}">${t[0]}<b>${t[1]}</b></span>`).join('')}</div><span class="docu-p">${o.pie}</span></div>`;
const tkL=a=>`<ul>${a.map(x=>`<li><span>${x[0]}</span><span>${x[1]}</span></li>`).join('')}</ul>`;
const mini=a=>`<div class="mini-fac">${a.map(x=>`<div><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}</div>`;

const H_VENTA={
  nom:'Una venta',titulo:'Sigue una venta de principio a fin',
  sub:'María compra pan en el local Gaspar. Tú solo confirmas el cobro; la factura, el inventario y la contabilidad los hacen agentes de IA en el ERP.',
  ticket:()=>`<span class="tk-l">Local Gaspar · Caja 1</span><h3>María Salazar</h3>`+tkL([['6 × Rosa de agua','$2,70'],['2 × Empanada de queso','$1,32']])+`<div class="tk-t"><span>Total</span><b>$4,02</b></div><span class="tk-l">Paga con Deuna</span>`,
  pasos:[
   {ic:'card',nom:'Pago',corto:'Cobrado $4,02',espera:{t:'María acaba de pagar $4,02 con Deuna',p:'La transferencia ya llegó a la cuenta de Banco Pichincha. Confirma el cobro y la factura sale sola: los agentes se encargan del resto.',btn:'Confirmar el cobro',
     vis:()=>`<div class="tel" aria-label="Teléfono de caja: transferencia recibida por Deuna"><div class="tel-b"><span>${hhmm()}</span><i></i></div><div class="tel-c"><span class="tel-app">Deuna · Negocios</span><span class="dat-ok">${ic('check')}</span><b>Pago recibido</b><strong>$4,02</strong>
       <dl><dt>De</dt><dd>María Salazar</dd><dt>Cuenta</dt><dd>Banco Pichincha</dd><dt>Comprobante</dt><dd>N.º 48213907</dd></dl></div><span class="tel-n">Pantalla simulada</span></div>`},haciendo:'Registrando el cobro…',
    hecho:()=>'Cobrado: $4,02 por Deuna.',det:()=>'Transferencia de Deuna acreditada al instante en la cuenta de Banco Pichincha. Comprobante N.º 48213907.'},
   {ic:'list',nom:'Factura',corto:'Autorizada por el SRI',
    agente:{nom:'Agente de facturación',sis:'Odoo',url:'arenas.odoo.com/odoo/facturacion/nueva',
     pc:()=>OD({app:'Facturación',menu:['Clientes','Proveedores','Informes','Configuración'],crumb:['Facturación','Facturas de cliente','Nueva'],btns:[['fBtn','Confirmar',1],['','Vista previa'],['','Descartar']],est:['Borrador','Publicado'],
      body:`<h4>Factura de cliente <small id="fNum">Borrador</small></h4>`+odC([['Cliente','fCli'],['Fecha de factura','',FHOY],['Cédula / RUC','fCed'],['Vencimiento','','Pago inmediato'],['Dirección de entrega','','Local Gaspar'],['Diario','','Facturas de cliente · GAS'],['Forma de pago SRI','','20 · Otros con sistema financiero'],['Referencia','','POS/GAS/'+(H.o?H.o.id:'')]])+odTabs(['Líneas de factura','Apuntes contables','Otra información','SRI'])+odT(['Producto','Cuenta','Cantidad','UdM','Precio','Impuestos','Importe'],'fRows')+odTot('fTot','fSub')}),
     guion:async T=>{await T.log('Abre Facturación en Odoo','Entra con su propio usuario, como un empleado más. No hace falta cambiar de sistema.');
      await T.log('Escribe los datos de la clienta','Los toma de la venta que acabas de cobrar en caja.');await T.escribe('#fCli','María Salazar');await T.escribe('#fCed','1700000042');
      await T.log('Copia los productos de la venta','Las mismas cantidades y precios del ticket: nadie los digita dos veces.');await T.ir('#fRows');await T.fila('#fRows',odLin('[PT-101] Rosa de agua','4.1.01 Ventas','6,00','Unidades','0,45','$ 2,70'));await T.fila('#fRows',odLin('[PT-115] Empanada de queso','4.1.01 Ventas','2,00','Unidades','0,66','$ 1,32'));await T.pon('#fSub','$ 4,02');await T.pon('#fTot','$ 4,02');
      await T.log('Pulsa «Confirmar»','Odoo publica la factura y la envía al SRI para que la autorice.');await T.clic('#fBtn');await T.estado(1);await T.pon('#fNum',H.f?H.f.n:'Publicado');await T.nota('Factura validada. Enviada al SRI para autorización.');
      await T.log('Espera la respuesta del SRI','Si el SRI la rechazara, el agente se detiene y te avisa.');await T.nota('Autorización del SRI recibida. RIDE enviado a la clienta.');await T.ok('Factura '+(H.f?H.f.n:'')+' autorizada por el SRI');}},
    hecho:()=>`Factura ${H.f?H.f.n:''} autorizada por el SRI.`,det:()=>'Se envió a María por WhatsApp y correo.'},
   {ic:'box',nom:'Inventario',corto:'120 → 114 · 40 → 38',
    agente:{nom:'Agente de inventario',sis:'Odoo',url:'arenas.odoo.com/odoo/inventario/existencias',pc:()=>odInv('GAS/Vitrina',[['Rosa de agua','120','GAS/Vitrina'],['Pan reventado','86','GAS/Vitrina'],['Empanada de queso','40','GAS/Vitrina'],['Cacho','52','GAS/Vitrina'],['Enrollado','64','GAS/Vitrina'],['Croissant','38','GAS/Vitrina'],['Pan de yuca','22','GAS/Vitrina']]),
     guion:async T=>{await T.log('Abre Inventario en Odoo','Va a las existencias del local donde se hizo la venta.');
      await T.log('Descuenta 6 rosas de agua','Había 120. Quedan 114.');await T.escribe('#iR0','114');
      await T.log('Descuenta 2 empanadas de queso','Había 40. Quedan 38.');await T.escribe('#iR2','38');
      await T.log('Pulsa «Aplicar todo»','El stock queda al día en el momento, no al cierre.');await T.clic('#iBtn');await T.ok('Existencias actualizadas');}},
    hecho:()=>'Inventario del local actualizado.',cuerpo:()=>`<div class="inv2"><div><span>Rosa de agua</span><b>120 <i>→</i> 114</b></div><div><span>Empanada de queso</span><b>40 <i>→</i> 38</b></div></div>`,
    det:()=>'También descontó los insumos según la receta: 360 g de harina, 40 g de queso y 32 g de mantequilla.'},
   {ic:'home',nom:'Contabilidad',corto:'Venta registrada',
    agente:{nom:'Agente contable',sis:'Odoo',url:'arenas.odoo.com/odoo/contabilidad/asientos/nuevo',pc:odAsiento,
     guion:async T=>{await T.log('Abre Contabilidad en Odoo','Es el mismo ERP: el agente solo cambia de módulo.');
      await T.log('Crea el asiento de la venta','Lo enlaza con el número de pedido para poder rastrearlo.');await T.escribe('#eDes','Venta #'+(H.o?H.o.id:'')+' · Gaspar');
      await T.log('Escribe el cobro y la venta','$4,02 a bancos, porque la transferencia ya está en la cuenta, y $4,02 a ventas.');await T.ir('#eRows');await T.fila('#eRows','<td>1.1.02.01 Bancos · Pichincha</td><td></td><td>'+($('#eDes')?$('#eDes').textContent:'')+'</td><td>$ 4,02</td><td></td>');await T.fila('#eRows','<td>4.1.01 Ventas</td><td></td><td>'+($('#eDes')?$('#eDes').textContent:'')+'</td><td></td><td>$ 4,02</td>');
      await T.log('Pulsa «Publicar»','El asiento queda en los libros.');await T.clic('#eBtn');await T.estado(1);await T.nota('Asiento publicado. Debe y haber cuadran.');await T.ok('Asiento publicado');}},
    hecho:()=>'La venta ya está en la contabilidad.',det:()=>'Registró también el costo de lo vendido ($1,53) contra el inventario.'}
  ],
  fin:'María ya se fue con su pan. Tú solo confirmaste el cobro; tres agentes hicieron el trabajo en el ERP.',
  ir:[['facturacion','Ver la factura en Facturación'],['pedidos','Verla en Pedidos']],
  inicio(){H.o={id:nPedido++,cliente:'María Salazar',items:{pinllo:6,empanada:2},txt:'6 × Rosa de agua, 2 × Empanada de queso',total:4.02,canal:'Local',modo:'En local',dest:'Local Gaspar',pago:'DeUna',estado:3,hora:hhmm(),loc:1,t:AU.reloj++};},
  antes(i){if(i===1){auRegistra(H.o);H.f=facturas[0];H.f.cli='María Salazar';H.f.idf='171•••••42';}}
};
const H_COMPRA={
  nom:'Una compra',titulo:'Sigue una compra de principio a fin',
  sub:'Llega la factura del proveedor de harina. Tú decides; los agentes la leen y la registran sin que nadie la digite.',
  ticket:()=>`<span class="tk-l">Factura del proveedor</span><h3>Molinos Sierra Alta</h3>`+tkL([['120 quintales de harina','$4.800,00']])+`<div class="tk-t"><span>Total</span><b>$4.800,00</b></div><span class="tk-l">Proveedor de ejemplo</span>`,
  pasos:[
   {ic:'inbox',nom:'Llega',corto:'Factura leída',espera:{t:'Llega la factura del proveedor',p:'Antes alguien la digitaba línea por línea. Ahora la busca y la lee un agente.',btn:'Recibir la factura',
     vis:()=>docu({tipo:'FACTURA',num:'N.º 001-010-000018734',emisor:'Molinos Sierra Alta S.A.',sub:'RUC 1790000000001 · Obligado a llevar contabilidad',
      meta:[['Cliente','Panadería Arenas S.A.'],['Fecha de emisión',FHOY],['Autorización SRI','1512202601179•••••••••'],['Guía de remisión','001-003-000007712']],
      cols:['Cód.','Descripción','Cant.','P. unit.','Total'],rows:[['HT-50','Harina de trigo panadera, saco 50 kg','120','40,00','4.800,00']],
      tot:[['Subtotal 0 %','$ 4.800,00'],['IVA 15 %','$ 0,00'],['Valor total','$ 4.800,00']],pie:'Documento de ejemplo · proveedor ficticio'})},
    agente:{nom:'Agente lector',sis:'SRI en línea',url:'srienlinea.sri.gob.ec/comprobantes/recibidos',
     pc:()=>OD({tema:'sri',tipo:'lista',n:3,faceta:'Diciembre 2026',app:'SRI en línea',menu:['Facturación electrónica','Declaraciones'],crumb:['Comprobantes electrónicos','Recibidos'],btns:[['','Descargar XML']],
      body:`<h4>Comprobantes recibidos</h4>`+odT(['Emisor','Número','Total'],'bRows','<tr><td>Lácteos del Norte</td><td>001-002-000004410</td><td>$ 612,00</td></tr><tr id="bR"><td>Molinos Sierra Alta</td><td>001-010-000018734</td><td>$ 4.800,00</td></tr><tr><td>Empaques Quito</td><td>002-001-000009127</td><td>$ 240,50</td></tr>')+'<div class="pc-chips" id="bDet"></div>'}),
     guion:async T=>{await T.log('Entra a los comprobantes recibidos del SRI','Ahí llegan todas las facturas electrónicas que te emiten.');
      await T.log('Abre la factura de Molinos Sierra Alta','Es la única nueva desde la última revisión.');await T.clic('#bR');
      await T.log('Lee proveedor, productos y total','Lee el comprobante autorizado, no una foto: no hay errores de tipeo.');await T.pon('#bDet','<i>Molinos Sierra Alta</i>');await T.pon('#bDet','<i>Molinos Sierra Alta</i><i>120 qq de harina</i>');await T.pon('#bDet','<i>Molinos Sierra Alta</i><i>120 qq de harina</i><i>$40,00 el quintal</i><i>Total $4.800,00</i>');
      await T.log('Compara con el pedido y con lo que llegó a bodega','Si algo no coincide, se detiene antes de tocar el inventario.');await T.ok('Coincide con la orden de compra y con la recepción');}},
    hecho:()=>'Factura leída: 120 quintales de harina, $4.800.',det:()=>'Leyó el comprobante autorizado por el SRI y lo comparó con la orden de compra y la recepción en bodega.'},
   {ic:'check',nom:'Revisión',corto:'Aprobado por ti',espera:{t:'Todo coincide. ¿Apruebas el pago?',p:'El agente comparó lo pedido, lo recibido y lo cobrado.',btn:'Sí, aprobar',extra:()=>mini([['Se pidió','120 qq a $40'],['Llegó a bodega','120 qq'],['Se cobra','120 qq a $40']])},haciendo:'Aprobando…',
    hecho:()=>'Pago aprobado por ti.',det:()=>'Si el precio o la cantidad no coincidieran, el agente se detiene y te avisa antes de tocar el inventario.'},
   {ic:'box',nom:'Inventario',corto:'Harina: 84 → 204 qq',
    agente:{nom:'Agente de inventario',sis:'Odoo',url:'arenas.odoo.com/odoo/inventario/existencias',pc:()=>odInv('BOD/Existencias',[['Harina de trigo (qq)','84','BOD/Insumos','MP'],['Mantequilla (kg)','360','BOD/Frío','MP'],['Azúcar (qq)','36','BOD/Insumos','MP'],['Queso fresco (kg)','128','BOD/Frío','MP'],['Huevos (cubetas)','170','BOD/Frío','MP'],['Chocolate (kg)','44','BOD/Insumos','MP'],['Levadura (kg)','28','BOD/Frío','MP']]),
     guion:async T=>{await T.log('Abre Inventario en Odoo','Va a la bodega central, donde se recibió la harina.');
      await T.log('Suma 120 quintales de harina','Había 84. Quedan 204.');await T.escribe('#iR0','204');
      await T.log('Pulsa «Aplicar todo»','La harina ya se puede usar en el plan de producción.');await T.clic('#iBtn');await T.ok('Existencias actualizadas');}},
    hecho:()=>'La harina ya está en el inventario.',cuerpo:()=>`<div class="inv2"><div><span>Harina de trigo</span><b>84 <i>→</i> 204 qq</b></div></div>`,det:()=>'El costo promedio de la harina se actualiza con el precio de esta compra.'},
   {ic:'home',nom:'Contabilidad',corto:'Deuda registrada',
    agente:{nom:'Agente contable',sis:'Odoo',url:'arenas.odoo.com/odoo/contabilidad/proveedores/nueva',
     pc:()=>OD({app:'Contabilidad',menu:['Tablero','Clientes','Proveedores','Contabilidad','Informes','Configuración'],crumb:['Contabilidad','Facturas de proveedor','Nueva'],btns:[['vBtn','Confirmar',1],['','Descartar']],est:['Borrador','Publicado'],
      body:`<h4>Factura de proveedor <small>Borrador</small></h4>`+odC([['Proveedor','vPro'],['Fecha de factura','',FHOY],['N.º de factura','vNum'],['Fecha contable','',FHOY],['Autorización SRI','','1512202601179•••'],['Vencimiento','','30 días'],['Orden de compra','','P00081'],['Diario','','Facturas de proveedor']])+odTabs(['Líneas de factura','Apuntes contables','Retenciones','Otra información'])+odT(['Producto','Cuenta','Cantidad','UdM','Precio','Impuestos','Importe'],'vRows')+odTot('vTot','vSub')}),
     guion:async T=>{await T.log('Abre Contabilidad en Odoo','Va a facturas de proveedor.');
      await T.log('Escribe el proveedor y el número','Los mismos datos que leyó del SRI.');await T.escribe('#vPro','Molinos Sierra Alta');await T.escribe('#vNum','001-010-000018734');
      await T.log('Registra la harina','120 quintales a $40,00.');await T.ir('#vRows');await T.fila('#vRows',odLin('[MP-101] Harina de trigo','1.1.05.01 Inventario de insumos','120,00','qq','40,00','$ 4.800,00'));await T.pon('#vSub','$ 4.800,00');await T.pon('#vTot','$ 4.800,00');
      await T.log('Pulsa «Confirmar» y emite la retención','Queda la deuda con su vencimiento y el comprobante de retención.');await T.clic('#vBtn');await T.estado(1);await T.nota('Factura publicada. Retención emitida y enlazada a la orden P00081.');await T.ok('Cuenta por pagar registrada');}},
    hecho:()=>'La deuda con el proveedor ya está en la contabilidad.',det:()=>'Quedó la cuenta por pagar con su vencimiento y el comprobante de retención emitido.'}
  ],
  fin:'La harina está en bodega y en los libros. Tú diste dos clics de decisión; tres agentes hicieron el resto.',
  ir:[['inventario','Ver la harina en Inventario']],
  inicio(){},
  antes(i){if(i===2&&insumos[0][2]<200){insumos[0][2]+=120;insumos[0][3]=Math.max(insumos[0][3],insumos[0][2]+20);insumos[0][4]=10;insumos[0][5]='ok';}}
};
const H_CIERRE={
  nom:'Cierre de caja',titulo:'Sigue el cierre de caja de un local',
  sub:'Termina el día en el local Gaspar. La cajera cuenta el efectivo; los agentes cuadran la caja, el banco y la contabilidad.',
  ticket:()=>`<span class="tk-l">Local Gaspar · Caja 1</span><h3>Ventas de hoy</h3>`+tkL([['Efectivo','$412,50'],['Tarjetas','$1.286,40'],['Transferencias','$164,00']])+`<div class="tk-t"><span>Total</span><b>$1.862,90</b></div><span class="tk-l">Según el sistema</span>`,
  pasos:[
   {ic:'clock',nom:'Cierre',corto:'Faltan $2,00',espera:{t:'La cajera contó $410,50 en efectivo',p:'Es lo único que hace a mano: contar los billetes. El agente compara todo lo demás.',btn:'Cerrar la caja',
     vis:()=>`<figure class="foto"><img src="img/cajera.jpg" alt="Cajera contando el efectivo al cierre"><figcaption><b>Efectivo contado: $410,50</b><span>Local Gaspar · Caja 1 · imagen ilustrativa</span></figcaption></figure>`},
    agente:{nom:'Agente de cierre',sis:'Odoo',url:'arenas.odoo.com/odoo/punto-de-venta/sesion/418',
     pc:()=>OD({app:'Punto de venta',menu:['Tablero','Órdenes','Productos','Informes','Configuración'],crumb:['Punto de venta','Sesiones','POS/00418'],stats:[['214','Órdenes'],['$ 1.862,90','Ventas'],['3','Formas de pago']],btns:[['cBtn','Cerrar sesión',1],['','Ver órdenes']],est:['En curso','Control de cierre','Cerrada'],
      body:`<h4>Sesión POS/00418 <small>Local Gaspar · Caja 1</small></h4>`+odC([['Punto de venta','','Gaspar · Caja 1'],['Apertura','',FHOY+' 06:30'],['Responsable','','Cajera · turno tarde'],['Saldo inicial','','$ 50,00']])+odTabs(['Control de cierre','Órdenes','Movimientos de efectivo'])+odT(['Forma de pago','Sistema','Contado','Diferencia'],'cRows',`<tr><td>Efectivo</td><td>$ 412,50</td><td><span class="pc-in pc-num" id="cEf"></span></td><td id="cD0"></td></tr><tr><td>Tarjetas</td><td>$ 1.286,40</td><td><span class="pc-in pc-num" id="cTa"></span></td><td id="cD1"></td></tr><tr><td>Transferencias</td><td>$ 164,00</td><td><span class="pc-in pc-num" id="cTr"></span></td><td id="cD2"></td></tr>`)}),
     guion:async T=>{await T.log('Abre la sesión de caja en Odoo','Es la caja 1 del local Gaspar, la de hoy.');await T.estado(1);
      await T.log('Escribe el efectivo que contó la cajera','El sistema esperaba $412,50.');await T.escribe('#cEf','410,50');await T.marca('#cD0','− $ 2,00');
      await T.log('Revisa las tarjetas contra los vouchers','Suma los cobros del datáfono del día.');await T.escribe('#cTa','1.286,40');await T.marca('#cD1','$ 0,00');
      await T.log('Revisa las transferencias','Dos transferencias: $96,00 y $68,00.');await T.escribe('#cTr','164,00');await T.marca('#cD2','$ 0,00');
      await T.nota('Diferencia de − $ 2,00 en efectivo. En espera de aprobación.');await T.log('Encuentra una diferencia de $2,00','No cierra la sesión por su cuenta: te pregunta qué hacer.');await T.ok('Diferencia de − $ 2,00 en efectivo');}},
    hecho:()=>'Caja contada: faltan $2,00 en efectivo.',det:()=>'Tarjetas y transferencias cuadran al centavo. Solo el efectivo tiene diferencia.'},
   {ic:'check',nom:'Revisión',corto:'Aprobado por ti',espera:{t:'Faltan $2,00 en efectivo. ¿Lo registramos como faltante?',p:'Es un monto pequeño. Tú decides; el agente no ajusta dinero por su cuenta.',btn:'Sí, registrar el faltante',extra:()=>mini([['Esperado','$412,50'],['Contado','$410,50'],['Diferencia','− $2,00']])},haciendo:'Registrando tu decisión…',
    hecho:()=>'Faltante de $2,00 aprobado por ti.',det:()=>'La regla se puede ajustar: por ejemplo, que sobre $5,00 el aviso le llegue también al supervisor.'},
   {ic:'search',nom:'Banco',corto:'Banco conciliado',
    agente:{nom:'Agente de conciliación',sis:'Odoo',url:'arenas.odoo.com/odoo/contabilidad/conciliacion',
     pc:()=>OD({tipo:'lista',n:3,faceta:'Sin conciliar',app:'Contabilidad',menu:['Tablero','Clientes','Proveedores','Contabilidad','Informes','Configuración'],crumb:['Contabilidad','Bancos','Conciliación bancaria'],btns:[['kBtn','Validar',1],['','Importar extracto'],['','Reconciliación automática']],
      body:odT(['Fecha','Movimiento del banco','Importe','Coincide con','Estado'],'kRows',`<tr class="od-grp"><td colspan="5">▾ Banco Pichincha · Cta. Cte. 21000•••• (3)</td></tr>`+`<tr id="k0"><td>${FHOY}</td><td>Lote tarjetas · Gaspar</td><td>$ 1.286,40</td><td>POS/00418 · Tarjetas</td><td id="kE0">Pendiente</td></tr><tr id="k1"><td>${FHOY}</td><td>Transferencia recibida</td><td>$ 96,00</td><td>POS/00418 · Orden 0231</td><td id="kE1">Pendiente</td></tr><tr id="k2"><td>${FHOY}</td><td>Transferencia recibida</td><td>$ 68,00</td><td>POS/00418 · Orden 0247</td><td id="kE2">Pendiente</td></tr>`)}),
     guion:async T=>{await T.log('Abre la conciliación bancaria en Odoo','Compara lo que dice el banco con lo que dice la caja.');
      await T.log('Empareja el lote de tarjetas','$1.286,40 en el banco y $1.286,40 en la caja.');await T.clic('#k0');await T.marca('#kE0','Conciliado');
      await T.log('Empareja las dos transferencias','Cada una con su orden de venta.');await T.clic('#k1');await T.marca('#kE1','Conciliado');await T.clic('#k2');await T.marca('#kE2','Conciliado');
      await T.log('Pulsa «Validar»','Nada quedó pendiente en el banco.');await T.clic('#kBtn');await T.ok('3 movimientos conciliados');}},
    hecho:()=>'El banco coincide con la caja.',det:()=>'Si un depósito no aparece o llega con otro valor, el agente lo deja marcado y te avisa.'},
   {ic:'home',nom:'Contabilidad',corto:'Día cerrado',
    agente:{nom:'Agente contable',sis:'Odoo',url:'arenas.odoo.com/odoo/contabilidad/asientos/nuevo',pc:odAsiento,
     guion:async T=>{await T.log('Abre Contabilidad en Odoo','Va a crear el asiento de cierre del día.');await T.escribe('#eDes','Cierre POS/00418 · Gaspar');
      await T.log('Escribe lo que entró por cada forma de pago','Efectivo, tarjetas y transferencias.');await T.ir('#eRows');await T.fila('#eRows','<td>1.1.01.01 Caja</td><td></td><td>'+($('#eDes')?$('#eDes').textContent:'')+'</td><td>$ 410,50</td><td></td>');await T.fila('#eRows','<td>1.1.03.02 Tarjetas por cobrar</td><td></td><td>'+($('#eDes')?$('#eDes').textContent:'')+'</td><td>$ 1.286,40</td><td></td>');await T.fila('#eRows','<td>1.1.02.01 Bancos</td><td></td><td>'+($('#eDes')?$('#eDes').textContent:'')+'</td><td>$ 164,00</td><td></td>');
      await T.log('Registra el faltante que aprobaste','$2,00 a faltantes de caja.');await T.fila('#eRows','<td>5.2.09 Faltantes de caja</td><td></td><td>'+($('#eDes')?$('#eDes').textContent:'')+'</td><td>$ 2,00</td><td></td>');await T.fila('#eRows','<td>4.1.01 Ventas del día</td><td></td><td>'+($('#eDes')?$('#eDes').textContent:'')+'</td><td></td><td>$ 1.862,90</td>');
      await T.log('Pulsa «Publicar»','Debe y haber suman $1.862,90.');await T.clic('#eBtn');await T.estado(1);await T.nota('Asiento publicado. Debe y haber cuadran.');await T.ok('Cierre del día publicado');}},
    hecho:()=>'El día quedó cerrado en la contabilidad.',det:()=>'El reporte de cierre llega al gerente por correo, con el faltante explicado.'}
  ],
  fin:'La caja quedó cerrada y cuadrada con el banco. Tú diste dos clics de decisión; tres agentes hicieron el resto.',
  ir:[],inicio(){},antes(){}
};
const H_PEDIDO={
  nom:'Pedido a proveedor',titulo:'Sigue un pedido a proveedor',
  sub:'El chocolate está por acabarse en la bodega. Un agente lo detecta, tú apruebas el pedido y otro agente lo hace y lo envía.',
  ticket:()=>`<span class="tk-l">Bodega central</span><h3>Chocolate</h3>`+tkL([['En bodega','44 kg'],['Se usan al día','22 kg'],['Alcanza para','2 días']])+`<div class="tk-t"><span>Pedir</span><b>100 kg</b></div><span class="tk-l">Sugerido por el agente</span>`,
  pasos:[
   {ic:'bell',nom:'Alerta',corto:'Chocolate para 2 días',espera:{t:'Un agente revisa la bodega cada hora',p:'Nadie tiene que acordarse de mirar el stock. Mira cómo lo revisa.',btn:'Revisar la bodega',
     vis:()=>docu({tipo:'ALERTA DE STOCK',num:'Bodega central',emisor:'Chocolate · cobertura 55 %',sub:'MP-115 · BOD/Insumos',
      meta:[['En bodega','44 kg'],['Mínimo','60 kg'],['Uso diario','22 kg'],['Entrega del proveedor','2 días']],
      cols:['Últimas compras','Proveedor','Cant.','P. unit.'],rows:[['28/11','Cacao Andino','100 kg','7,80'],['07/11','Cacao Andino','100 kg','7,95']],
      tot:[['Alcanza para','2 días']],pie:'Datos de ejemplo'})},
    agente:{nom:'Agente de inventario',sis:'Odoo',url:'arenas.odoo.com/odoo/inventario/existencias',pc:()=>odInv('BOD/Existencias',[['Harina de trigo (qq)','204','BOD/Insumos','MP'],['Mantequilla (kg)','360','BOD/Frío','MP'],['Chocolate (kg)','44','BOD/Insumos','MP'],['Queso fresco (kg)','128','BOD/Frío','MP'],['Huevos (cubetas)','170','BOD/Frío','MP'],['Azúcar (qq)','36','BOD/Insumos','MP']],1),
     guion:async T=>{await T.log('Abre Inventario en Odoo','Revisa las existencias de la bodega central.');
      await T.log('Compara cada insumo con lo que se usa al día','Harina y mantequilla alcanzan para más de una semana.');await T.ir('#iF0');await T.ir('#iF1');
      await T.log('Encuentra el chocolate en 44 kg','Se usan 22 kg al día: alcanza para 2 días.');await T.clic('#iF2');await T.pon('#bDet','<i>Chocolate: 44 kg</i><i>Uso: 22 kg al día</i><i>Alcanza 2 días</i>');
      await T.log('Calcula cuánto pedir','El proveedor entrega en 2 días. Sugiere 100 kg.');await T.pon('#bDet','<i>Chocolate: 44 kg</i><i>Uso: 22 kg al día</i><i>Alcanza 2 días</i><i>Sugerido: 100 kg</i>');await T.ok('Chocolate bajo el mínimo: sugiere pedir 100 kg');}},
    hecho:()=>'Chocolate bajo el mínimo: alcanza para 2 días.',det:()=>'El agente calculó el pedido con el consumo real de las últimas semanas y el tiempo de entrega del proveedor.'},
   {ic:'check',nom:'Aprobación',corto:'Aprobado por ti',espera:{t:'¿Pedimos 100 kg de chocolate?',p:'El agente propone; tú decides la compra.',btn:'Sí, hacer el pedido',
     vis:()=>docu({tipo:'ORDEN DE COMPRA',num:'Borrador',emisor:'Panadería Arenas S.A.',sub:'Para: Cacao Andino Cía. Ltda.',
      meta:[['Fecha',FHOY],['Entrega','en 2 días · Bodega central'],['Pago','30 días'],['Solicita','Agente de inventario']],
      cols:['Cód.','Descripción','Cant.','P. unit.','Total'],rows:[['MP-115','Chocolate cobertura 55 %','100 kg','7,80','780,00']],
      tot:[['Subtotal 0 %','$ 780,00'],['Valor total','$ 780,00']],pie:'Documento de ejemplo · proveedor ficticio'})},haciendo:'Registrando tu aprobación…',
    hecho:()=>'Pedido de $780,00 aprobado por ti.',det:()=>'Cacao Andino es un proveedor de ejemplo. El agente elige el último proveedor con mejor precio.'},
   {ic:'cart',nom:'Orden',corto:'Orden P00087',
    agente:{nom:'Agente de compras',sis:'Odoo',url:'arenas.odoo.com/odoo/compras/nueva',
     pc:()=>OD({app:'Compras',menu:['Órdenes','Productos','Informes','Configuración'],crumb:['Compras','Solicitudes de presupuesto','Nueva'],btns:[['oBtn','Confirmar pedido',1],['oEnv','Enviar por correo'],['','Imprimir'],['','Cancelar']],est:['Solicitud','Orden de compra'],
      body:`<h4>Orden de compra <small id="oNum">Nueva</small></h4>`+odC([['Proveedor','oPro'],['Fecha límite','',FHOY],['Entrega prevista','oEnt'],['Recibir en','','BOD: Recepciones'],['Referencia de proveedor','',''],['Comprador','','Agente de compras'],['Moneda','','USD'],['Plazo de pago','','30 días']])+odTabs(['Productos','Otra información','Alternativas'])+odT(['Producto','Descripción','Cantidad','UdM','Precio','Impuestos','Importe'],'oRows')+odTot('oTot','oSub')}),
     guion:async T=>{await T.log('Abre Compras en Odoo','Crea una orden de compra nueva.');
      await T.log('Escribe el proveedor y la entrega','Cacao Andino entrega en 2 días.');await T.escribe('#oPro','Cacao Andino');await T.escribe('#oEnt','en 2 días');
      await T.log('Agrega 100 kg de chocolate','A $7,80 el kilo, el precio de la última compra.');await T.ir('#oRows');await T.fila('#oRows',odLin('[MP-115] Chocolate','Cobertura 55 %','100,00','kg','7,80','$ 780,00'));await T.pon('#oSub','$ 780,00');await T.pon('#oTot','$ 780,00');
      await T.log('Pulsa «Confirmar pedido»','La solicitud pasa a ser una orden de compra.');await T.clic('#oBtn');await T.estado(1);await T.pon('#oNum','P00087');await T.nota('Solicitud confirmada: ahora es la orden P00087.');await T.ok('Orden de compra P00087 confirmada');}},
    hecho:()=>'Orden de compra P00087 creada.',det:()=>'Cuando llegue el chocolate, la recepción y la factura se cruzan contra esta orden.'},
   {ic:'send',nom:'Envío',corto:'Enviada al proveedor',
    agente:{nom:'Agente de compras',sis:'Odoo',url:'arenas.odoo.com/odoo/compras/P00087',
     pc:()=>OD({app:'Compras',menu:['Órdenes','Productos','Informes','Configuración'],crumb:['Compras','Órdenes de compra','P00087'],stats:[['1','Recepción'],['0','Facturas']],notas:[['Agente de IA','hace 1 min','Solicitud confirmada: ahora es la orden P00087.']],btns:[['mBtn','Enviar',1],['','Cancelar']],est:['Solicitud','Orden de compra'],
      body:`<h4>Enviar orden <small>P00087</small></h4>`+odC([['Destinatarios','mPara'],['Plantilla','','Compras: enviar orden'],['Asunto','mAsu'],['Adjunto','','P00087.pdf (48 KB)']])+odTabs(['Redactar correo'])+`<div class="od-msg" id="mTxt"></div>`}),
     guion:async T=>{await T.estado(1);await T.log('Abre la orden P00087','Es la que acaba de confirmar.');
      await T.log('Escribe a quién va el correo','Toma el contacto de compras del proveedor.');await T.escribe('#mPara','Cacao Andino · Pedidos');await T.escribe('#mAsu','Orden de compra P00087');
      await T.log('Redacta el mensaje','Corto y con lo necesario: qué, cuánto y cuándo.');await T.escribe('#mTxt','Buenos días. Adjuntamos la orden P00087 por 100 kg de chocolate, para entrega en 2 días en la bodega central. Gracias.');
      await T.log('Pulsa «Enviar»','El proveedor recibe la orden en PDF.');await T.clic('#mBtn');await T.nota('Correo enviado a Cacao Andino con la orden en PDF.');await T.ok('Orden enviada a Cacao Andino');}},
    hecho:()=>'La orden ya está en el correo del proveedor.',det:()=>'El agente avisará si el proveedor no confirma la entrega.'}
  ],
  fin:'El chocolate está pedido antes de que falte. Tú diste dos clics de decisión; dos agentes hicieron el resto.',
  ir:[['inventario','Ver el Inventario']],inicio(){},antes(){}
};
const H_CASOS={venta:H_VENTA,compra:H_COMPRA,cierre:H_CIERRE,pedido:H_PEDIDO};
function hLimpia(){H.run++;H.tm.forEach(clearTimeout);H.tm=[];H.pausa=false;}
function hReinicia(caso){hLimpia();if(caso)H.caso=caso;H.paso=0;H.est='espera';H.o=null;H.f=null;H.logs={};H_CASOS[H.caso].inicio();}
function pcEscala(){
  const b=$('#pcBody'),e=$('#pcEsc');if(!b||!e)return;const mov=innerWidth<=900,cw=b.clientWidth;let s,W,A;
  if(mov){W=600;A=530;s=cw/W;b.style.height=A*s+'px';}else{b.style.height='';const ch=b.clientHeight;s=Math.min(cw/800,ch/505,1.5);W=cw/s;A=ch/s;}
  H.s=s;e.style.width=W+'px';e.style.height=A+'px';e.style.transform=`scale(${s})`;e.classList.toggle('mov',mov);
}
addEventListener('resize',pcEscala);
function hViaHTML(){
  const C=H_CASOS[H.caso],fin=H.paso>=C.pasos.length;
  return C.pasos.map((q,i)=>{const ok=i<H.paso||(i===H.paso&&H.est==='listo'),act=i===H.paso&&!fin&&!ok;return `<${ok?'button data-hver="'+i+'"':'div'} class="h-nodo ${ok?'ok':act?(H.est==='haciendo'?'act gira':'act'):''}"><span>${ok?ic('check'):ic(q.ic)}</span><b>${q.nom}</b><small>${ok?q.corto:act?(H.est==='haciendo'?'En curso…':'Tu turno'):q.espera?'Tú decides':'Agente de IA'}</small></${ok?'button':'div'}>`;}).join('<i class="h-lin"></i>');
}
function hSigHTML(){
  const C=H_CASOS[H.caso],p=C.pasos[H.paso],sig=C.pasos[H.paso+1];
  return `<div class="ag-fin"><span class="tk-l">Paso terminado</span><b>${p.hecho()}</b><p>${p.det()}</p><button class="btn h-sig" data-hsig>${sig?'Siguiente: '+sig.nom:'Ver el resultado'}</button></div>`;
}
function hPinta(){
  const C=H_CASOS[H.caso],fin=H.paso>=C.pasos.length,box=$('#hist');if(!box)return;const p=C.pasos[H.paso];
  let esc,ag=false;
  if(fin)esc=`<div class="h-esc fin"><span class="h-okg">${ic('check')}</span><b class="h-q">Listo.</b><p>${C.fin}</p><div class="ctl">${C.ir.map((x,i)=>`<button class="btn${i?' sec':''}" data-hgo="${x[0]}">${x[1]}</button>`).join('')}<button class="btn sec" data-hrep>Repetir</button></div><span class="h-pista">Toca cualquier círculo verde para ver qué hizo cada agente.</span></div>`;
  else if(H.est==='haciendo'&&p.agente){ag=true;esc=`<div class="h-esc ag"><div class="ag-b"><div class="pc" id="pc"><div class="pc-bar"><i></i><i></i><i></i><span class="pc-url">${p.agente.url}</span></div><div class="pc-body" id="pcBody"><div class="pc-esc" id="pcEsc">${p.agente.pc()}
        <svg class="pc-cur" id="pcCur" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2l15 9-6.500 1.600L16 20l-3 1.400-3.400-7.300L4 18z" fill="#fff" stroke="#111" stroke-width="1.500" stroke-linejoin="round"/></svg></div></div></div>
      <div class="ag-lado" id="agLado"><div class="ag-h"><span class="ag-av">${ic('bolt')}</span><div><b>${p.agente.nom}</b><small>Paso ${H.paso+1} de ${C.pasos.length} · ${p.nom}</small></div></div>
        <ol class="ag-log" id="agLog"><li class="on"><b>Toma el control de la computadora</b><small>Trabaja en la misma pantalla que usaría una persona.</small></li></ol>
        <div class="ag-pie" id="agPie"><button class="btn chico sec" data-hpausa>Pausar</button><span class="ag-sim">Pantalla simulada de ${p.agente.sis}</span></div></div></div></div>`;}
  else if(H.est==='haciendo')esc=`<div class="h-esc simple"><span class="h-n gira">${ic(p.ic)}</span><b class="h-q">${p.haciendo||'Preparando…'}</b></div>`;
  else if(!p.espera)esc=`<div class="h-esc tuyo"><span class="h-tu">Sigue un agente</span><b class="h-q">${p.agente.nom}</b><p>Ahora trabaja en ${p.agente.sis}. Míralo paso a paso.</p><button class="btn h-btn" data-hok>Continuar</button></div>`;
  else esc=`<div class="h-esc tuyo"><div class="h-tx"><span class="h-tu">Tu turno</span><b class="h-q">${p.espera.t}</b><p>${p.espera.p}</p>${p.espera.extra?p.espera.extra():''}<button class="btn h-btn" data-hok>${p.espera.btn}</button></div>${p.espera.vis?p.espera.vis():''}</div>`;
  box.innerHTML=`<div class="h-via" id="hVia">${hViaHTML()}</div><div class="h-g${ag?' solo':''}">${ag?'':`<div class="h-tk">${C.ticket()}</div>`}${esc}</div>`;
  if(ag)pcEscala();
}
function hVer(i){
  const C=H_CASOS[H.caso],p=C.pasos[i];
  $('#modal').innerHTML=`<div class="velo" data-cm></div><div class="caja det" role="dialog" aria-label="${p.nom}" style="z-index:56;max-width:560px">
   <header><div><span class="kicker">Paso ${i+1} · ${p.nom}</span><h3 style="font-size:1.5rem;line-height:1.15">${p.hecho()}</h3></div><button class="icbtn" data-cm aria-label="Cerrar">${ic('x')}</button></header>
   <div class="det-g" style="grid-template-columns:1fr">${p.cuerpo?`<section>${p.cuerpo()}</section>`:''}
    ${p.agente&&H.logs[i]?`<section><h4>${p.agente.nom} hizo esto en ${p.agente.sis}</h4><ol class="ag-log hecho">${H.logs[i].map(x=>`<li><b>${x[0]}</b>${x[1]?`<small>${x[1]}</small>`:''}</li>`).join('')}</ol></section>`:''}
    <section><h4>Detalle</h4><div>${p.det()}</div></section></div>
   <footer><button class="btn chico sec" data-cm>Cerrar</button></footer></div>`;
  $('#modal').hidden=false;
}
function hSig(){
  const C=H_CASOS[H.caso];H.paso++;H.est='espera';const sig=C.pasos[H.paso];
  if(sig&&!sig.espera){hAvanza();return;}
  hPinta();if(innerWidth<=900)window.scrollTo({top:0,behavior:'smooth'});
  if(!sig&&typeof pnavBadges==='function')pnavBadges();
}
async function hAvanza(){
  const C=H_CASOS[H.caso],p=C.pasos[H.paso];if(!p||H.est!=='espera')return;
  const id=H.run;H.est='haciendo';H.pausa=false;H.logs[H.paso]=[];C.antes(H.paso);hPinta();
  if(!p.agente){await hEsp(1200,id);if(H.run===id)hSig();return;}
  const act=$('.h-esc.ag');if(act&&innerWidth<=900){const r=act.getBoundingClientRect();window.scrollTo({top:scrollY+r.top-64,behavior:'smooth'});}
  await hEsp(1700,id);await p.agente.guion(agHerr(id));
  if(H.run!==id)return;
  H.est='listo';hLog(true);const v=$('#hVia');if(v)v.innerHTML=hViaHTML();const pie=$('#agPie');if(pie)pie.outerHTML=hSigHTML();const c=$('#pcCur');if(c)c.style.opacity=0;
  const b=$('[data-hsig]');if(b&&innerWidth<=900)b.scrollIntoView({behavior:'smooth',block:'center'});
}
VISTAS.auto=()=>{const C=H_CASOS[H.caso];return `
  <div class="tarj c12 h-card"><div class="h-tabs" id="hTabs" role="tablist">${Object.entries(H_CASOS).map(([k,c])=>`<button role="tab" aria-selected="${H.caso===k}" data-hcaso="${k}">${c.nom}</button>`).join('')}</div>
   <div class="h-top"><h2 class="h-tit">${C.titulo}</h2><p class="h-sub">${C.sub}</p></div>
   <div id="hist"></div></div>`;};
AFTER.auto=()=>{if(!H.o&&H.caso==='venta'&&H.paso===0)H_VENTA.inicio();hPinta();};
$('#vista').addEventListener('click',e=>{let b;
  if(e.target.closest('[data-hok]')){hAvanza();return;}
  if(e.target.closest('[data-hsig]')){if(H.est==='listo')hSig();return;}
  if(b=e.target.closest('[data-hpausa]')){H.pausa=!H.pausa;b.textContent=H.pausa?'Continuar':'Pausar';b.classList.toggle('sec',!H.pausa);return;}
  if(b=e.target.closest('[data-hver]')){hVer(+b.dataset.hver);return;}
  if(b=e.target.closest('[data-hcaso]')){hReinicia(b.dataset.hcaso);pintarPanel();return;}
  if(e.target.closest('[data-hrep]')){hReinicia();hPinta();window.scrollTo({top:0,behavior:'smooth'});return;}
  if(b=e.target.closest('[data-hgo]')){pv=b.dataset.hgo;pintarPanel();return;}
});
const _pp5=pintarPanel;pintarPanel=function(){if(H.est==='haciendo'){hLimpia();H.est='espera';}else if(H.est==='listo'){hLimpia();H.paso++;H.est='espera';}_pp5();};

/* Menú lateral recogido: primero el proceso; el resto de la plataforma, a un clic */
const _pb5=pnavBadges;pnavBadges=function(){
  _pb5();const nav=$('#pnav'),hijos=[...nav.children];if(hijos.length<3)return;
  const mas=document.createElement('div');mas.className='nav-mas';mas.hidden=!H.navAbierto&&pv==='auto';hijos.slice(2).forEach(h=>mas.append(h));
  const t=document.createElement('button');t.id='navMas';t.className='nav-t';t.innerHTML=`${ic('list')}${mas.hidden?'Ver toda la plataforma':'Ocultar el resto'}`;
  nav.append(t,mas);
};
$('#pnav').addEventListener('click',e=>{if(e.target.closest('#navMas')){e.stopPropagation();H.navAbierto=$('.nav-mas').hidden;if(!H.navAbierto&&pv!=='auto'){pv='auto';pintarPanel();}else pnavBadges();}},true);

hReinicia('venta');
if(!$('#panel').hidden)pintarPanel();
