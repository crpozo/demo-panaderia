
/* =====================================================================
   PLATAFORMA INTEGRAL: módulos nuevos (visión, delivery, facturación,
   integraciones, asistente) sobre el panel existente
   ===================================================================== */
NAV.length=0;
NAV.push(['','Centro'],['resumen','Centro de mando','home'],['asistente','Asistente IA','chat'],
 ['','Operación'],['pedidos','Pedidos','list'],['delivery','Delivery','truck'],['produccion','Producción','flame'],['inventario','Inventario','box'],['vision','Visión por cámaras','search'],
 ['','Finanzas'],['facturacion','Facturación','card'],
 ['','Clientes'],['conversaciones','Conversaciones','inbox'],['marketing','Marketing','mega'],['resenas','Reseñas','star'],
 ['','Sistema'],['autos','Automatizaciones','bolt'],['integraciones','Integraciones','shield']);

const LOCS=[
 {n:'Brasil',v:4212.40,p:612,nv:3.8,fila:1,pers:9,est:'ok'},
 {n:'Gaspar',v:3184.10,p:471,nv:4.1,fila:6,pers:14,est:'al'},
 {n:'Cumbayá',v:2890.75,p:388,nv:7.8,fila:2,pers:6,est:'av'},
 {n:'Puembo',v:2105.30,p:302,nv:4.4,fila:0,pers:4,est:'ok'}
];
const RED={n:8,v:138420.60,p:19862,pers:412,cam:97};
const mod=(k,t)=>`<span class="mod m-${k}">${t}</span>`;

/* ---------------- Facturación ---------------- */
let nFac=48221;
const facturas=[
 {n:'001-002-000048220',cli:'Andrés Paredes',idf:'171•••••42',tipo:'Factura',b0:7.70,b15:0,iva:0,total:7.70,est:'Autorizado',ped:281041,hora:'14:03',canal:'WhatsApp'},
 {n:'001-002-000048219',cli:'Gabriela Mena',idf:'172•••••08',tipo:'Factura',b0:6.90,b15:2.17,iva:.33,total:9.40,est:'Autorizado',ped:281040,hora:'13:49',canal:'Web'},
 {n:'001-002-000048218',cli:'Unidad Educativa Los Arupos',idf:'179•••••8001',tipo:'Factura',b0:90,b15:0,iva:0,total:90,est:'Devuelta',ped:281039,hora:'13:31',canal:'WhatsApp',motivo:'El RUC del receptor tiene 12 dígitos; el SRI exige 13.'},
 {n:'001-001-000112904',cli:'Consumidor final',idf:'9999999999999',tipo:'Factura',b0:3.15,b15:0,iva:0,total:3.15,est:'Autorizado',ped:null,hora:'13:27',canal:'Caja Gaspar'},
 {n:'001-002-000048217',cli:'Daniela Ruiz',idf:'171•••••77',tipo:'Factura',b0:10.50,b15:0,iva:0,total:10.50,est:'Autorizado',ped:281038,hora:'13:22',canal:'Instagram'},
 {n:'001-002-000000311',cli:'Luis Torres',idf:'170•••••19',tipo:'Nota de crédito',b0:12.30,b15:0,iva:0,total:-12.30,est:'En proceso',ped:281022,hora:'12:58',canal:'Reclamo'},
 {n:'001-002-000048216',cli:'Constructora Andes Sur',idf:'179•••••4001',tipo:'Factura',b0:40.40,b15:27.83,iva:4.17,total:72.40,est:'Autorizado',ped:281035,hora:'12:33',canal:'Web'}
];
function facturar(o){
  let b15=0;Object.entries(o.items||{}).forEach(([id,q])=>{const p=byId(id);if(p.c==='Pastelería'||p.c==='Bebidas')b15+=p.p*q;});
  const base15=b15/1.15;
  facturas.unshift({n:'001-002-0000'+(nFac++),cli:o.cliente,idf:'Consumidor final',tipo:'Factura',b0:o.total-b15,b15:base15,iva:b15-base15,total:o.total,est:'Autorizado',ped:o.id,hora:o.hora,canal:o.canal,nuevo:true});
}
const cxc=[['Constructora Andes Sur','Coffee breaks semanales',11584.00,'Al día','ok'],['Unidad Educativa Los Arupos','Refrigerios',4320.00,'Vence en 3 días','av'],['Clínica Vida Plena','Desayunos de personal',7300.00,'Vencida hace 12 días','al'],['Hotel Cumbres','Pan diario',18086.40,'Al día','ok']];
const cierres=[['Brasil',4212.40,4212.40,'ok'],['Gaspar',3184.10,3184.10,'ok'],['Cumbayá',2890.75,2878.25,'al'],['Puembo',2105.30,2105.30,'ok']];

VISTAS.facturacion=()=>{
  const aut=facturas.filter(f=>f.est==='Autorizado').length,dev=facturas.filter(f=>f.est==='Devuelta');
  return `
  <div class="tarj kpi c3"><span class="l">Facturado hoy</span><span class="v num">${usd(RED.v+facturas.filter(f=>f.nuevo).reduce((s,f)=>s+f.total,0))}</span><span class="d">19.912 comprobantes</span></div>
  <div class="tarj kpi c3"><span class="l">Autorizados por el SRI</span><span class="v num">99,7 %</span><span class="d">respuesta promedio: 2,1 s</span></div>
  <div class="tarj kpi c3"><span class="l">Por cobrar a empresas</span><span class="v num">${usd(cxc.reduce((s,c)=>s+c[2],0))}</span><span class="d" style="color:var(--rojo)">${usd(7300)} vencido</span></div>
  <div class="tarj kpi c3"><span class="l">IVA generado hoy</span><span class="v num">${usd(4612.40)}</span><span class="d">pan con tarifa 0 %; pastelería 15 %</span></div>
  ${dev.length?`<div class="tarj ia c12" style="flex-direction:row;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:240px"><h3>Comprobante devuelto por el SRI <span class="sello-ia">IA</span></h3><p style="margin-top:8px;font-size:.92rem">Factura ${dev[0].n} de <b style="color:#fff">${dev[0].cli}</b>. ${dev[0].motivo} Encontré el RUC correcto en el pedido anterior del cliente y dejé la corrección lista.</p></div><button class="btn chico" data-fixfac>Corregir y reenviar</button></div>`:''}
  <div class="tarj c12"><h3>Comprobantes electrónicos <small>Se emiten solos al confirmar cada pedido, en cualquier canal</small></h3>
   <div class="tabla-x"><table><thead><tr><th>Comprobante</th><th>Cliente</th><th>Origen</th><th class="n">Base 0 %</th><th class="n">Base 15 %</th><th class="n">IVA</th><th class="n">Total</th><th>SRI</th><th></th></tr></thead><tbody>
   ${facturas.map(f=>`<tr><td><b>${f.n}</b><small>${f.tipo} · ${f.hora}</small></td><td>${esc(f.cli)}<small>${f.idf}</small></td><td>${f.canal}${f.ped?`<small>Pedido #${f.ped}</small>`:''}</td><td class="n">${usd(f.b0)}</td><td class="n">${usd(f.b15)}</td><td class="n">${usd(f.iva)}</td><td class="n">${f.total<0?'−':''}${usd(Math.abs(f.total))}</td><td><span class="pill ${f.est==='Autorizado'?'ok':f.est==='Devuelta'?'al':'av'}">${f.est}</span></td><td><button class="mini" data-ride="${f.n}">RIDE</button></td></tr>`).join('')}</tbody></table></div></div>
  <div class="tarj c7"><h3>Cuentas por cobrar <small>4 de 23 clientes corporativos</small></h3><div class="tabla-x"><table><thead><tr><th>Cliente</th><th class="n">Saldo</th><th>Estado</th><th></th></tr></thead><tbody>
   ${cxc.map(c=>`<tr><td><b>${c[0]}</b><small>${c[1]}</small></td><td class="n">${usd(c[2])}</td><td><span class="pill ${c[4]}">${c[3]}</span></td><td>${c[4]!=='ok'?`<button class="mini p" data-cobro="${c[0]}">Enviar recordatorio</button>`:''}</td></tr>`).join('')}</tbody></table></div>
   <p class="sub">La IA envía el recordatorio por WhatsApp con el enlace de pago y concilia el depósito cuando llega al banco.</p></div>
  <div class="tarj c5"><h3>Cierre de caja <small>44 de 8 locales cuadrados</small></h3>
   ${cierres.map(c=>`<div class="fila"><div class="cu"><b>${c[0]}</b><span>POS ${usd(c[1])} · Conciliado ${usd(c[2])}</span></div><span class="pill ${c[3]}">${c[3]==='ok'?'Cuadrado':'Faltan '+usd(c[1]-c[2])}</span></div>`).join('')}
   <p class="sub">Cumbayá: diferencia en efectivo del turno de la tarde. Ya notifiqué a la supervisora.</p></div>`;
};

/* ---------------- Inventario ampliado ---------------- */
const stockLoc=[['Rosa de agua',[320,58,210,180]],['Pan reventado',[240,190,160,150]],['Enrollado',[150,96,40,88]],['Cacho',[84,60,72,12]],['Croissant',[120,140,60,44]],['Pastel de pollo',[22,18,30,9]]];
const _inv=VISTAS.inventario;
VISTAS.inventario=()=>`
  <div class="tarj ia c12" style="flex-direction:row;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:240px"><h3>Traslado sugerido <span class="sello-ia">IA</span></h3><p style="margin-top:8px;font-size:.92rem"><b style="color:#fff">Gaspar</b> se queda sin rosa de agua en 35 minutos (58 unidades y la cámara ve la bandeja al 24 %). <b style="color:#fff">Brasil</b> tiene 320. Sugiero enviar 120 con el repartidor que sale a las 14:20 hacia el norte.</p></div><button class="btn chico" data-traslado>Aprobar traslado</button></div>
  <div class="tarj c12"><h3>Producto terminado por local <small>4 de 8 locales · POS + conteo por cámara, hace 2 min</small></h3><div class="tabla-x"><table><thead><tr><th>Producto</th>${LOCS.map(l=>`<th class="n">${l.n}</th>`).join('')}<th class="n">Total</th></tr></thead><tbody>
   ${stockLoc.map(r=>`<tr><td><b>${r[0]}</b></td>${r[1].map(q=>`<td class="n"><span class="${q<60?'bajo':''}">${q}</span></td>`).join('')}<td class="n">${r[1].reduce((a,b)=>a+b,0)}</td></tr>`).join('')}</tbody></table></div></div>
  ${_inv()}`;

/* ---------------- Integraciones ---------------- */
const INTEG=[
 ['Ventas','Puntos de venta de los locales','Ventas y cierres de caja en tiempo real','ok','hace 1 min'],
 ['Ventas','WhatsApp Business','Pedidos, consultas y avisos al cliente','ok','en vivo'],
 ['Ventas','Tienda en línea (Justo)','Pedidos de tienda.arenas.com.ec','ok','en vivo'],
 ['Ventas','Apps de delivery','Pedidos de plataformas externas en una sola cola','ok','hace 2 min'],
 ['Finanzas','SRI · facturación electrónica','Emisión y autorización de comprobantes','ok','hace 1 min'],
 ['Finanzas','ERP y contabilidad','Asientos, costos y cuentas por cobrar','ok','hace 5 min'],
 ['Finanzas','Bancos y pasarela de pagos','Conciliación de depósitos, tarjetas y DeUna','ok','hace 10 min'],
 ['Operación','Cámaras de los locales','Conteo de personas, filas y vitrinas','ok','en vivo'],
 ['Operación','Sensores de horno','Temperatura y ciclos de cada hornada','av','pendiente en 2 locales'],
 ['Operación','Flota de reparto','Ubicación y estado de cada entrega','ok','en vivo'],
 ['Personas','Nómina y turnos','Horarios del personal contra la demanda','av','por conectar'],
 ['Clientes','Redes sociales y reseñas','Mensajes de Instagram y Facebook, reseñas de Google','ok','hace 3 min']
];
const TRAZA=[['WhatsApp','El cliente escribe «una docena de rosas de agua»','14:02:05'],['Asistente IA','Arma el pedido y cobra por DeUna','14:02:41'],['Inventario','Reserva 12 unidades en Gaspar','14:02:42'],['SRI','Emite y autoriza la factura','14:02:44'],['Producción','Suma el pedido a la cola del local','14:02:45'],['Delivery','Asigna repartidor y ruta','14:03:10'],['Contabilidad','Registra la venta y el cobro','14:03:11']];
const traza=()=>`<ol class="traza">${TRAZA.map((t,i)=>`<li style="animation-delay:${i*.25}s"><b>${t[0]}</b><span>${t[1]}</span><time>${t[2]}</time></li>`).join('')}</ol>`;
VISTAS.integraciones=()=>{
  const g={};INTEG.forEach(i=>(g[i[0]]=g[i[0]]||[]).push(i));
  return `<div class="tarj ia c12"><h3>12 sistemas conectados, una sola cola de pedidos</h3><p style="font-size:.95rem;max-width:60em">No reemplaza su ERP, su punto de venta ni sus cámaras. Se conecta a ellos, junta los datos y deja que la IA actúe entre sistemas: lo que hoy alguien digita dos veces, pasa solo.</p>
   <div class="kp3"><div><b>12</b><span>sistemas conectados o en curso</span></div><div><b>66 s</b><span>de WhatsApp a factura y ruta asignada</span></div><div><b>0</b><span>veces que alguien digitó el pedido</span></div></div></div>
  <div class="tarj c5"><h3>El recorrido de un pedido <small>#281041</small></h3>${traza()}</div>
  <div class="tarj c7"><h3>Conectores</h3>${Object.entries(g).map(([k,v])=>`<small class="grp">${k}</small>${v.map(i=>`<div class="fila"><div class="cu"><b>${i[1]}</b><span>${i[2]}</span></div><span class="muted" style="font-size:.8rem;white-space:nowrap">${i[4]}</span><span class="pill ${i[3]}">${i[3]==='ok'?'Conectado':'En curso'}</span></div>`).join('')}`).join('')}
   <p class="sub">Los nombres son genéricos: en el diagnóstico inicial se mapean los sistemas reales de la empresa.</p></div>`;
};

/* ---------------- Centro de mando ---------------- */
const ALERTAS=[
 ['vis','Visión','Fila de 6 personas en Gaspar desde hace 3 min','La cámara 1 detecta espera estimada de 5 min. Sugerí abrir la caja 2.','vision','Ver cámara'],
 ['inv','Inventario','Rosa de agua por agotarse en Gaspar','Quedan 58 unidades; la vitrina está al 24 %. Hay traslado sugerido.','inventario','Ver traslado'],
 ['fac','Facturación','El SRI devolvió una factura de $90,00','RUC con un dígito menos. Corrección lista para reenviar.','facturacion','Corregir'],
 ['del','Delivery','Pedido #281040 va 8 min tarde','Tráfico en Av. Naciones Unidas. Ya avisé a la clienta con la nueva hora.','delivery','Ver ruta'],
 ['cli','Clientes','Reclamo de cobro duplicado','Luis Torres, $12,30. Nota de crédito en proceso.','conversaciones','Abrir']
];
VISTAS.resumen=()=>{
  const nuevos=pedidos.filter(p=>p.nuevo),tv=RED.v+nuevos.reduce((s,p)=>s+p.total,0),tp=RED.p+nuevos.length,sv=LOCS.reduce((s,l)=>s+l.v,0),spd=LOCS.reduce((s,l)=>s+l.p,0),spe=LOCS.reduce((s,l)=>s+l.pers,0);
  return `
  <div class="tarj kpi c3"><span class="l">Ventas de hoy <span class="pill ok">+12 %</span></span><span class="v num">${usd(tv)}</span><span class="d">8 locales + tienda en línea</span>${spark([62,70,58,81,90,84,96,104,99,118])}</div>
  <div class="tarj kpi c3"><span class="l">Pedidos <span class="pill ok">+9 %</span></span><span class="v num">${tp.toLocaleString('es-EC')}</span><span class="d">62 % de los digitales los cerró la IA</span>${spark([20,24,22,30,28,35,33,40,38,44])}</div>
  <div class="tarj kpi c3"><span class="l">Personas en locales ahora</span><span class="v num">${RED.pers}</span><span class="d">conteo por cámara, sin identificar a nadie</span>${spark([8,12,19,26,22,18,24,31,35,33],'#1F5FA8')}</div>
  <div class="tarj kpi c3"><span class="l">Pan no vendido</span><span class="v num">4,7 %</span><span class="d">meta: bajo 5 %</span>${spark([9.2,8.8,8.1,7,6.4,5.8,5.1,4.9,4.8,4.7],'#178A4B')}</div>
  <div class="tarj c7"><h3>Lo que necesita atención <small>${ALERTAS.length} avisos entre todos los sistemas</small></h3>
   ${ALERTAS.map(a=>`<div class="fila">${mod(a[0],a[1])}<div class="cu"><b>${a[2]}</b><span>${a[3]}</span></div><button class="mini p" data-pv="${a[4]}">${a[5]}</button></div>`).join('')}</div>
  <div class="tarj ia c5"><h3>Resumen del día <span class="sello-ia">IA</span></h3><ul>
    <li>${ic('flame')}<span><b>Adelanta la hornada de las 14:00 en Gaspar.</b> Ventas, vitrina y fila apuntan a lo mismo: la rosa de agua se agota antes.</span></li>
    <li>${ic('truck')}<span><b>Agrupa 3 entregas al norte.</b> Salen del mismo local con 6 min de diferencia; una sola ruta ahorra 18 min.</span></li>
    <li>${ic('box')}<span><b>Harina para 4 días.</b> Orden de compra de 120 qq lista para aprobar.</span></li>
    <li>${ic('card')}<span><b>Cumbayá no cuadra por $12,50; los otros 7 locales sí.</b> Diferencia en efectivo del turno de la tarde.</span></li></ul>
    <button class="btn chico" data-pv="asistente" style="align-self:flex-start;margin-top:auto">Preguntarle al asistente</button></div>
  <div class="tarj c8"><h3>Locales <small>45 en total · se muestran los 4 con más avisos o ventas</small></h3><div class="tabla-x"><table><thead><tr><th>Local</th><th class="n">Ventas</th><th class="n">Pedidos</th><th class="n">No vendido</th><th class="n">Personas</th><th class="n">Fila</th><th>Estado</th></tr></thead><tbody>
   ${LOCS.map(l=>`<tr><td><b>${l.n}</b></td><td class="n">${usd(l.v)}</td><td class="n">${l.p}</td><td class="n"><span class="${l.nv>5?'bajo':''}">${String(l.nv).replace('.',',')} %</span></td><td class="n">${l.pers}</td><td class="n">${l.fila} en fila</td><td><span class="pill ${l.est}">${l.est==='ok'?'Normal':l.est==='av'?'Mucho sobrante':'Fila larga'}</span></td></tr>`).join('')}<tr><td><b>41 locales más</b></td><td class="n">${usd(RED.v-sv)}</td><td class="n">${(RED.p-spd).toLocaleString('es-EC')}</td><td class="n">4,5 %</td><td class="n">${RED.pers-spe}</td><td class="n">menos de 3</td><td><span class="pill ok">Normal</span></td></tr></tbody></table></div></div>
  <div class="tarj c4"><h3>Ventas por canal <small>Hoy</small></h3>${[['Locales',58,'a'],['WhatsApp',24,''],['Web',10,'g'],['Apps delivery',8,'r']].map(c=>`<div class="hbar"><span>${c[0]}</span><div class="barra ${c[2]}" style="width:${c[1]/58*100}%"></div><b class="num">${c[1]} %</b></div>`).join('')}
    <p class="sub" style="margin-top:6px">Todos los canales entran a la misma cola de pedidos, inventario y facturación.</p></div>
  <div class="tarj c8"><h3>Demanda de pan <small>Unidades por día · todos los locales</small></h3><div class="leyenda"><span><i></i>Ventas reales</span><span><i class="p"></i>Pronóstico</span></div><div class="chart" id="chart"></div></div>
  <div class="tarj c4"><h3>Un pedido, siete sistemas <small>#281041</small></h3>${traza()}<button class="mini" data-pv="integraciones" style="align-self:flex-start">Ver integraciones</button></div>`;
};

/* ---------------- Asistente IA ---------------- */
const asisLog=[];
const ASIS=[
 [/hoy|vamos|ventas|vendi/, ()=>({t:`Hoy van ${usd(RED.v)} en ${RED.p.toLocaleString('es-EC')} pedidos entre los 8 locales, un 12 % más que el domingo pasado.\n\nBrasil lidera con ${usd(LOCS[0].v)}. El canal que más crece es WhatsApp (+31 %), donde la IA cerró sin ayuda el 62 % de los pedidos.`,f:['Puntos de venta','WhatsApp','Tienda en línea'],go:['resumen','Ver centro de mando']})],
 [/local|atencion|problema|revisar/, ()=>({t:`De los 8 locales, Gaspar. Tres señales coinciden:\n\n• La cámara ve 6 personas en fila desde hace 3 minutos.\n• Quedan 58 rosas de agua y la vitrina está al 24 %.\n• Un envío salió 8 minutos tarde.\n\nSugiero abrir la caja 2 y aprobar el traslado de 120 unidades desde Brasil.`,f:['Cámaras','Inventario','Delivery'],go:['vision','Ver la cámara de Gaspar']})],
 [/horne|produc|manana/, ()=>({t:`Para mañana lunes sugiero:\n\n${plan.slice(0,4).map(r=>`• ${r[0]}: ${r[1].toLocaleString('es-EC')} (${r[2]}, ${r[3].toLowerCase()})`).join('\n')}\n\nBaja el croissant por el feriado; sube el enrollado por el pedido del colegio.`,f:['Ventas históricas','Clima','Pedidos agendados'],go:['produccion','Ver plan completo']})],
 [/deben|cobrar|cartera|empresas/, ()=>({t:`Las empresas deben ${usd(cxc.reduce((s,c)=>s+c[2],0))} en total.\n\nLo urgente es Clínica Vida Plena: ${usd(7300)} vencidos hace 12 días. Unidad Educativa Los Arupos vence en 3 días.\n\n¿Envío los recordatorios con enlace de pago?`,f:['ERP','SRI','Bancos'],go:['facturacion','Ver cuentas por cobrar']})],
 [/no vendid|sobra|margen|cumbaya|desperdic/, ()=>({t:`En Cumbayá el 7,8 % del pan horneado no se vende, casi el doble que en los otros locales.\n\nLa causa: hornea lo mismo de lunes a domingo, pero entre semana vende 30 % menos. La cámara confirma que la vitrina sigue llena a las 19:00.\n\nSi aplica el plan de horneado por día, el pan no vendido baja a cerca de 4,5 %, unos $640 al mes.`,f:['Producción','Puntos de venta','Cámaras'],go:['produccion','Ajustar el plan']})],
 [/fila|espera|camara|gente|personas/, ()=>({t:`Ahora mismo hay ${RED.pers} personas en los 8 locales.\n\nLa fila más larga está en Gaspar: 6 personas, espera estimada de 5 minutos. En el resto, menos de 2 minutos.\n\nLa hora pico de hoy fue 07:40, con 38 personas en simultáneo.`,f:['Cámaras'],go:['vision','Ver cámaras']})],
 [/entrega|delivery|repart|tarde|retras/, ()=>({t:`Hay 11 entregas en camino y 6 por despachar. El ${Math.round(DEL.ok/DEL.n*100)} % de las ${mil(DEL.n)} entregas de hoy llegó a tiempo.\n\nEl pedido #281040 va 8 minutos tarde por tráfico; la clienta ya fue avisada. Si agrupo las 3 entregas al norte en una sola ruta, se ahorran 18 minutos.`,f:['Flota de reparto','Pedidos'],go:['delivery','Ver mapa de entregas']})],
 [/factura|sri|comprobante|iva/, ()=>({t:`Hoy se emitieron ${mil(facturas.length)} comprobantes; el 99,7 % fue autorizado por el SRI en 2 segundos promedio.\n\nHay 1 factura devuelta (RUC con un dígito menos) con la corrección lista, y 1 nota de crédito en proceso por el reclamo de Luis Torres.`,f:['SRI','ERP'],go:['facturacion','Ver comprobantes']})]
];
function asisResp(q){const t=norm(q);const m=ASIS.find(a=>a[0].test(t));return m?m[1]():{t:'Puedo cruzar ventas, inventario, producción, entregas, facturación y cámaras. Prueba con una de las preguntas sugeridas o pregúntame por un local, un producto o un cliente.',f:[],go:null};}
const asisSug=['¿Cómo vamos hoy?','¿Qué local necesita atención?','¿Qué horneo mañana?','¿Cuánto nos deben las empresas?','¿Por qué Cumbayá desperdicia tanto pan?','¿Cómo van las entregas?'];
VISTAS.asistente=()=>`<div class="tarj c12 asis"><div class="asis-ms" id="asisMs">${asisLog.length?'':`<div class="asis-vacio"><span class="sello-ia" style="font-size:.8rem;padding:4px 10px">IA</span><h3 style="font-size:1.5rem;margin-top:14px">Pregúntale a tu empresa</h3><p class="muted" style="max-width:36em;margin:8px auto 0">El asistente responde con los datos de todos los sistemas conectados y te dice de dónde salió cada respuesta.</p></div>`}
  ${asisLog.map(m=>m.q?`<div class="am q">${esc(m.q)}</div>`:`<div class="am r"><div style="white-space:pre-line">${esc(m.t)}</div>${m.f.length?`<div class="fuentes">Fuentes: ${m.f.map(f=>`<span>${f}</span>`).join('')}</div>`:''}${m.go?`<button class="mini p" data-pv="${m.go[0]}" style="margin-top:10px">${m.go[1]}</button>`:''}</div>`).join('')}</div>
  <div class="asis-sug">${asisSug.map(s=>`<button data-asis="${s}">${s}</button>`).join('')}</div>
  <form class="resp" id="asisForm"><input id="asisIn" type="text" placeholder="Escribe tu pregunta…" aria-label="Pregunta al asistente" autocomplete="off"><button class="mini p" type="submit">Preguntar</button></form></div>`;
let asisBusy=false;
function asisAsk(q){
  if(!q.trim()||asisBusy)return;asisBusy=true;asisLog.push({q});pintarPanel();
  const ms=$('#asisMs'),r=asisResp(q),bajar=()=>{ms.scrollTop=ms.scrollHeight;if(innerWidth<=820)window.scrollTo(0,document.body.scrollHeight);};
  const ty=document.createElement('div');ty.className='am r';ty.innerHTML=`<span class="escribe"><span></span><span></span><span></span></span><small class="pensando">${r.f.length?'Consultando '+r.f.join(', ').toLowerCase()+'…':'Pensando…'}</small>`;ms.append(ty);bajar();
  setTimeout(()=>{
    ty.innerHTML='<div style="white-space:pre-line"><span></span><i class="cursor"></i></div>';const d=ty.firstChild.firstChild,w=r.t.split(/(\s+)/);let i=0;
    const iv=setInterval(()=>{d.textContent+=w.slice(i,i+2).join('');i+=2;bajar();
      if(i>=w.length){clearInterval(iv);asisLog.push(r);asisBusy=false;if(pv==='asistente')pintarPanel();}},34);
  },1300);
}
AFTER.asistente=()=>{const m=$('#asisMs');m.scrollTop=m.scrollHeight;if(asisLog.length&&innerWidth<=820)window.scrollTo(0,document.body.scrollHeight);};

/* ---------------- Delivery ---------------- */
const REPART=[
 {n:'Luis Morales',ped:281040,dest:'La Carolina',ruta:'M249 318V322H310V345',t:0.35,v:.010,eta:9,est:'Tarde 8 min',k:'al',c:'#EA4335'},
 {n:'Jéssica Andrade',ped:281041,dest:'El Inca',ruta:'M360 230V180H400',t:0.1,v:.016,eta:12,est:'A tiempo',k:'ok',c:'#1A73E8'},
 {n:'Marco Tituaña',ped:281039,dest:'El Batán',ruta:'M249 318V285H345V330H380',t:0.6,v:.012,eta:6,est:'A tiempo',k:'ok',c:'#178A4B'},
 {n:'Diego Chávez',ped:281044,dest:'Tumbaco',ruta:'M612 292L680 285L735 252',t:0.2,v:.011,eta:15,est:'A tiempo',k:'ok',c:'#8E24AA'}
];
const APPS=[['Uber Eats',412,'ok'],['PedidosYa',298,'ok'],['Rappi',160,'ok'],['Reparto propio',1070,'ok']];
VISTAS.delivery=()=>`
  <div class="tarj kpi c3"><span class="l">Entregas hoy</span><span class="v num">${mil(DEL.n)}</span><span class="d">${mil(DEL.prop)} propias · ${mil(DEL.apps)} por apps</span></div>
  <div class="tarj kpi c3"><span class="l">A tiempo</span><span class="v num">${Math.round(DEL.ok/DEL.n*100)} %</span><span class="d">meta: 92 %</span></div>
  <div class="tarj kpi c3"><span class="l">Tiempo promedio</span><span class="v num">${Math.round(DEL.sum/DEL.n)} min</span><span class="d">desde la confirmación</span></div>
  <div class="tarj kpi c3"><span class="l">Costo por entrega</span><span class="v num">$1,62</span><span class="d">−14 % con rutas agrupadas</span></div>
  <div class="tarj c8" style="padding:0;overflow:hidden"><div class="dmap" id="dmap"></div></div>
  <div class="tarj c4"><h3>En camino <small>14 repartidores · 4 en este mapa</small></h3><div id="drvs">${REPART.map((r,i)=>`<div class="fila"><span class="avatar" style="background:${r.c};color:#fff">${r.n.split(' ').map(x=>x[0]).join('')}</span><div class="cu"><b>${r.n}</b><span>#${r.ped} · ${r.dest}</span><div class="prog"><i id="dp${i}" style="background:${r.c}"></i></div></div><span class="pill ${r.k}" id="de${i}">${r.est}</span></div>`).join('')}</div></div>
  <div class="tarj ia c7" style="flex-direction:row;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:240px"><h3>Ruta agrupada sugerida <span class="sello-ia">IA</span></h3><p style="margin-top:8px;font-size:.92rem">Los pedidos <b style="color:#fff">#281045, #281046 y #281047</b> salen de Gaspar hacia El Inca con 6 minutos de diferencia. En una sola ruta se ahorran 18 minutos y $2,90 de reparto.</p></div><button class="btn chico" data-ruta>Agrupar y asignar</button></div>
  <div class="tarj c5"><h3>Por canal de entrega <small>Hoy</small></h3>${APPS.map(a=>`<div class="hbar"><span>${a[0]}</span><div class="barra" style="width:${a[1]/Math.max(...APPS.map(x=>x[1]))*100}%"></div><b class="num">${mil(a[1])}</b></div>`).join('')}<p class="sub" style="margin-top:6px">Los pedidos de las apps entran a la misma cola de producción y se facturan igual que los propios.</p></div>
  <div class="tarj c12"><h3>Por despachar</h3><div class="tabla-x"><table><thead><tr><th>Pedido</th><th>Cliente y detalle</th><th>Canal</th><th>Entrega</th><th>Pago</th><th class="n">Total</th><th>Estado</th><th></th></tr></thead><tbody>${pedidos.filter(o=>o.modo==='Domicilio'&&o.estado<2).map(filaPed).join('')||'<tr><td colspan="8" class="muted">No hay pedidos a domicilio por despachar.</td></tr>'}</tbody></table></div></div>`;
let rafD=0,rafV=0;
AFTER.delivery=()=>{
  const html=baseMapa().replaceAll('mapSvg','dSvg').replaceAll('mapG','dG').replaceAll('"urb"','"durb"').replaceAll('#urb','#durb').replaceAll('"vll"','"dvll"').replaceAll('#vll','#dvll').replaceAll('id="pines"','id="dpines"');
  $('#dmap').innerHTML=html+'<span class="mcred">Mapa ilustrativo · posiciones simuladas</span>';
  const G=$('#dG'),k=1.55;G.setAttribute('transform',`translate(${400-400*k} ${262-262*k}) scale(${k})`);G.style.setProperty('--f',1/Math.pow(k,.72));
  const NS='http://www.w3.org/2000/svg',paths=REPART.map(r=>{const p=document.createElementNS(NS,'path');p.setAttribute('d',r.ruta);p.setAttribute('fill','none');p.setAttribute('stroke',r.c);p.setAttribute('stroke-width',3.2);p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');p.setAttribute('opacity',.85);G.append(p);return p;});
  const tiendas=LOCALES.map(l=>`<g transform="translate(${l.x} ${l.y}) scale(.62)"><circle r="11" fill="#fff" stroke="#3A302B" stroke-width="2.500"/><circle r="5" fill="#E3211B"/></g>`).join('');
  const lay=document.createElementNS(NS,'g');G.append(lay);
  let last=performance.now();
  const paso=now=>{
    const dt=Math.min(.1,(now-last)/1000);last=now;let h=tiendas;
    REPART.forEach((r,i)=>{
      r.t+=r.v*dt;if(r.t>1){r.t=0;}
      const L=paths[i].getTotalLength(),pt=paths[i].getPointAtLength(L*r.t),fin=paths[i].getPointAtLength(L);
      h+=`<g transform="translate(${fin.x} ${fin.y}) scale(.6)"><path d="M0 0C-3-9-12-13-12-22a12 12 0 0 1 24 0c0 9-9 13-12 22z" fill="${r.c}" stroke="#fff" stroke-width="2"/><circle cy="-22" r="4.400" fill="#fff"/></g>
         <g transform="translate(${pt.x} ${pt.y})"><circle r="9" fill="${r.c}" opacity=".22"/><circle r="5.200" fill="${r.c}" stroke="#fff" stroke-width="2"/><text x="8" y="-7" font-size="7.500" font-weight="700" fill="#202124" stroke="#fff" stroke-width="2.400" paint-order="stroke">${r.n.split(' ')[0]} · #${r.ped}</text></g>`;
      const el=$('#dp'+i);if(el)el.style.width=(r.t*100).toFixed(0)+'%';
    });
    lay.innerHTML=h;rafD=requestAnimationFrame(paso);
  };
  rafD=requestAnimationFrame(paso);
};

/* ---------------- Visión por cámaras ---------------- */
const ZONAS=[
 {id:'panes',n:'Vitrina de panes',c:'#22C55E',l:[120,662],p:[[497,235],[590,235],[405,625],[232,640]]},
 {id:'pasteles',n:'Pastelería',c:'#F59E0B',l:[596,196],p:[[590,228],[832,228],[848,305],[560,305]]},
 {id:'caja',n:'Caja',c:'#EF4444',l:[842,134],p:[[842,166],[918,166],[934,318],[905,470],[800,470]]},
 {id:'mesas',n:'Mesas',c:'#8B5CF6',l:[1048,252],p:[[1045,285],[1290,292],[1400,560],[1400,668],[1120,645]]},
 {id:'entrada',n:'Entrada',c:'#3B82F6',l:[486,592],p:[[470,560],[1085,585],[1105,668],[395,632]]}
];
const VIT=[['Rosa de agua',685,190,190,65,88],['Pan campesino',890,115,335,125,92],['Pan rústico',1250,80,150,125,74],['Pan reventado',678,312,195,85,81],['Enrollados',888,323,330,100,95],['Baguette',1238,265,162,175,67],['Trenzada de dulce',688,432,180,65,62],['Cachitos',882,445,328,120,84],['Integral',1228,532,172,95,71]];
const V={modo:{zonas:true,rec:true,heat:false},cam:0,ag:[],nid:1431,t:0,heat:null,acc:{},ent:0,comp:0,sp:0,img:null,img2:null,alerta:false};
const enZona=(x,y,pol)=>{let c=false;for(let i=0,j=pol.length-1;i<pol.length;j=i++){const[xi,yi]=pol[i],[xj,yj]=pol[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c;}return c;};
const rnd=(a,b)=>a+Math.random()*(b-a);
const ROPA=['#3b4a5a','#5a4636','#6b2d3a','#2f5d50','#4b4b6a','#7a5a2a','#2d3e6b'];
function nuevoAg(pre){
  const plan=[];const u=rnd(0,1);
  plan.push({x:rnd(520,560)-u*190,y:290+u*300,d:rnd(3,8)});
  if(Math.random()<.5)plan.push({x:rnd(610,800),y:rnd(262,292),d:rnd(3,7)});
  plan.push({q:true});
  if(Math.random()<.35){const s=[[1085,400],[1235,395],[1150,560],[1320,585]][Math.floor(rnd(0,4))];plan.push({x:s[0],y:s[1],d:rnd(10,18)});}
  plan.push({x:rnd(700,790),y:720,d:0,out:true});
  const a={id:V.nid++,x:rnd(690,800),y:715,plan,i:0,w:0,st:'cam',tr:[],sp:Math.floor(rnd(0,12)),v:rnd(95,130),q:-1};
  if(pre){a.i=Math.floor(rnd(0,2));const p=a.plan[a.i];if(!p.q){a.x=p.x;a.y=p.y;}}
  a.dx=a.x;a.dy=a.y;V.ag.push(a);V.ent++;
}
function simV(dt){
  V.t+=dt;V.sp-=dt;if(V.sp<=0&&V.ag.length<9){nuevoAg();V.sp=rnd(2.2,5.5);}
  const cola=V.ag.filter(a=>a.q>=0).sort((a,b)=>a.q-b.q);cola.forEach((a,i)=>a.q=i);
  V.ag.forEach(a=>{
    let p=a.plan[a.i];if(!p)return;
    let tx,ty;
    if(p.q){if(a.q<0)a.q=cola.length;tx=892-a.q*11;ty=212+a.q*54;}else{tx=p.x;ty=p.y;}
    const dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy),sp=a.v*(.55+a.y/1200);
    if(d>3){a.x+=dx/d*Math.min(d,sp*dt);a.y+=dy/d*Math.min(d,sp*dt);a.st=p.q?'fila':'cam';a.w=0;}
    else{
      if(p.q){a.st='fila';if(a.q===0){a.w+=dt;if(a.w>rnd(1.8,3)){a.q=-1;a.i++;a.w=0;V.comp++;V.ag.forEach(o=>{if(o.q>0)o.q--;});}}}
      else{a.st='det';a.w+=dt;if(a.w>=p.d){a.i++;a.w=0;if(p.out)a.fin=true;}}
    }
    a.tr.push([a.x,a.y]);if(a.tr.length>90)a.tr.shift();
    const hx=Math.floor(a.x/20),hy=Math.floor(a.y/20);if(V.heat&&hx>=0&&hx<70&&hy>=0&&hy<40)V.heat[hy*70+hx]+=dt*(a.st==='cam'?.6:1.6);
    ZONAS.forEach(z=>{if(enZona(a.x,a.y,z.p))V.acc[z.id]=(V.acc[z.id]||0)+dt;});
  });
  V.ag=V.ag.filter(a=>!a.fin);
}
const COL={cam:'#38BDF8',det:'#FBBF24',fila:'#F87171'};
function dibV(ctx){
  const W=1400,H=788,F=V.f||1;ctx.clearRect(0,0,W,H);
  if(V.cam===1){
    if(V.img2&&V.img2.complete)ctx.drawImage(V.img2,0,-72);
    ctx.font=`700 ${17*F}px IBM Plex Mono,monospace`;ctx.textBaseline='middle';
    VIT.forEach(v=>{const y=v[2]-72,h=v[4],c=v[5]<70?'#FBBF24':'#22C55E';ctx.strokeStyle=c;ctx.lineWidth=3*F;ctx.fillStyle=c+'22';ctx.beginPath();ctx.roundRect(v[1],y,v[3],h,6);ctx.fill();ctx.stroke();
      const t=F>1.6?`${v[5]} %`:`${v[0]} ${v[5]} %`,w=ctx.measureText(t).width+16*F,ly=y<60*F?y+4:y-26*F;ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(v[1],ly,w,24*F,5);ctx.fill();ctx.fillStyle='#111';ctx.fillText(t,v[1]+8*F,ly+13*F);});
    hud(ctx,'CAM 02 · Vitrina · Gaspar');return;
  }
  if(V.img&&V.img.complete)ctx.drawImage(V.img,0,0,W,H);
  if(V.modo.heat&&V.heat){const mx=Math.max(1,...V.heat);ctx.save();ctx.globalCompositeOperation='source-over';for(let i=0;i<V.heat.length;i++){const v=V.heat[i]/mx;if(v<.04)continue;const x=(i%70)*20+10,y=Math.floor(i/70)*20+10,g=ctx.createRadialGradient(x,y,0,x,y,46);const hue=(1-v)*220;g.addColorStop(0,`hsla(${hue},95%,52%,${.10+v*.5})`);g.addColorStop(1,`hsla(${hue},95%,52%,0)`);ctx.fillStyle=g;ctx.fillRect(x-46,y-46,92,92);}ctx.restore();}
  if(V.modo.zonas)ZONAS.forEach(z=>{ctx.beginPath();z.p.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=z.c+'2e';ctx.fill();ctx.strokeStyle=z.c;ctx.lineWidth=3.5*F;ctx.stroke();
    const n=V.ag.filter(a=>enZona(a.x,a.y,z.p)).length,t=`${z.n}  ${n}`;ctx.font=`700 ${18*F}px IBM Plex Mono,monospace`;const w=ctx.measureText(t).width+20*F,x=Math.max(6,Math.min(z.l[0],1394-w)),y=Math.min(z.l[1],782-26*F);ctx.fillStyle=z.c;ctx.beginPath();ctx.roundRect(x,y,w,26*F,13*F);ctx.fill();ctx.fillStyle='#fff';ctx.textBaseline='middle';ctx.fillText(t,x+10*F,y+14*F);});
  [...V.ag].sort((a,b)=>a.dy-b.dy).forEach(a=>{
    const s=.52+a.dy/788*.62,im=V.spr[a.sp],ok=im&&im.complete&&im.naturalHeight,h=178*s,w=ok?h*im.naturalWidth/im.naturalHeight:46*s,c=COL[a.st];
    if(V.modo.rec&&a.tr.length>2){ctx.beginPath();a.tr.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.strokeStyle=c;ctx.globalAlpha=.8;ctx.lineWidth=3*F;ctx.setLineDash([2,7]);ctx.lineCap='round';ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;}
    ctx.fillStyle='rgba(0,0,0,.32)';ctx.beginPath();ctx.ellipse(a.dx+5*s,a.dy-2,w*.44,w*.15,0,0,7);ctx.fill();
    if(ok)ctx.drawImage(im,a.dx-w/2,a.dy-h*.97,w,h);
    const x0=a.dx-w*.62,y0=a.dy-h*1.02,bw=w*1.24,bh=h*1.07,L=16*s;ctx.strokeStyle=c;ctx.lineWidth=3*F;ctx.beginPath();
    [[x0,y0,1,1],[x0+bw,y0,-1,1],[x0,y0+bh,1,-1],[x0+bw,y0+bh,-1,-1]].forEach(([x,y,sx,sy])=>{ctx.moveTo(x+L*sx,y);ctx.lineTo(x,y);ctx.lineTo(x,y+L*sy);});ctx.stroke();
    if(F<1.6){const t='#'+a.id;ctx.font=`500 ${Math.round(13+5*s)}px IBM Plex Mono,monospace`;const tw=ctx.measureText(t).width+12;ctx.fillStyle=c;ctx.fillRect(x0,y0-23,tw,21);ctx.fillStyle='#111';ctx.textBaseline='middle';ctx.fillText(t,x0+6,y0-12);}
  });
  hud(ctx,'CAM 01 · Salón · Gaspar');
}
function hud(ctx,t){const F=V.f||1,d=new Date();ctx.font=`600 ${17*F}px ui-monospace,Menlo,monospace`;ctx.textBaseline='middle';const s=F>1.6?`${t.split(' · ')[0]} · ${d.toLocaleTimeString('es-EC',{hour12:false})}`:`${t} · ${d.toLocaleDateString('es-EC')} ${d.toLocaleTimeString('es-EC',{hour12:false})}`;ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(14,14,ctx.measureText(s).width+52*F,32*F);ctx.fillStyle=Math.floor(d.getTime()/600)%2?'#EF4444':'#7f1d1d';ctx.beginPath();ctx.arc(14+18*F,14+16*F,6*F,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(s,14+34*F,14+17*F);}
VISTAS.vision=()=>`
  <div class="tarj c8" style="gap:12px"><div class="cam-top"><div><h3>Local Gaspar en vivo</h3><p class="sub" style="margin-top:4px">Detección y seguimiento en el equipo del local · sin reconocimiento facial · métricas agregadas (time-lapse ×3)</p></div>
    <div class="tabsp" id="camTabs"><button aria-pressed="${V.cam===0}" data-cam="0">Cámara 1 · Salón</button><button aria-pressed="${V.cam===1}" data-cam="1">Cámara 2 · Vitrina</button></div></div>
   <div class="cam"><canvas id="camCv" width="1400" height="788" role="img" aria-label="Vista de cámara con zonas y personas detectadas"></canvas></div>
   <div class="cam-bar"><div class="tabsp" id="camModo" ${V.cam?'hidden':''}><button aria-pressed="${V.modo.zonas}" data-vm="zonas">Zonas</button><button aria-pressed="${V.modo.rec}" data-vm="rec">Recorridos</button><button aria-pressed="${V.modo.heat}" data-vm="heat">Mapa de calor</button></div>
    <div class="leyenda" ${V.cam?'hidden':''}><span><i style="border-color:#38BDF8"></i>Caminando</span><span><i style="border-color:#FBBF24"></i>Detenido</span><span><i style="border-color:#F87171"></i>En fila</span></div>
    <span class="muted" style="font-size:.78rem">${V.cam?'Cada bandeja se mide por nivel de llenado; avisa por debajo de 30 %.':'Cada persona es un ID temporal sin identidad: no se guarda quién es, solo por dónde pasa.'}</span></div></div>
  <div class="tarj c4"><h3>Ahora en el local</h3>
   <div class="kp2"><div><b class="num" id="vPers">0</b><span>personas</span></div><div><b class="num" id="vFila">0</b><span>en fila</span></div><div><b class="num" id="vEsp">0 min</b><span>espera estimada</span></div><div><b class="num" id="vConv">0 %</b><span>entra y compra</span></div></div>
   <div id="vAlerta"></div>
   <h3 style="margin-top:6px">¿Dónde pasan el tiempo? <small>% del tiempo-persona</small></h3><div id="vZonas"></div></div>
  <div class="tarj c7"><h3>Lo que la cámara le dice a los otros sistemas</h3>
   <div class="fila">${mod('vis','Caja')}<div class="cu"><b>Fila de más de 5 personas por 3 minutos</b><span>Avisa al encargado para abrir la caja 2 y ajusta el turno de mañana a esa hora.</span></div><span class="muted num" style="font-size:.8rem">9 hoy</span></div>
   <div class="fila">${mod('inv','Producción')}<div class="cu"><b>Bandeja por debajo de 30 %</b><span>Adelanta la hornada o sugiere un traslado desde otro local.</span></div><span class="muted num" style="font-size:.8rem">14 hoy</span></div>
   <div class="fila">${mod('cli','Marketing')}<div class="cu"><b>Mucha gente mira pastelería y pocos compran</b><span>Propone una promoción de la tarde y mide si cambia la conversión.</span></div><span class="muted num" style="font-size:.8rem">2 hoy</span></div>
   <div class="fila">${mod('del','Operación')}<div class="cu"><b>Mesa ocupada sin limpiar por más de 6 minutos</b><span>Aviso al personal de salón.</span></div><span class="muted num" style="font-size:.8rem">5 hoy</span></div>
   <div class="fila">${mod('fac','Seguridad')}<div class="cu"><b>Movimiento con el local cerrado</b><span>Alerta inmediata a gerencia con el clip del evento.</span></div><span class="muted num" style="font-size:.8rem">0 hoy</span></div></div>
  <div class="tarj c5"><h3>Afluencia por hora <small>Gaspar · hoy</small></h3><div class="horas">${[6,22,38,31,18,14,20,27,33,24,15,9,12,19].map((v,i)=>`<div title="${v} personas"><i style="height:${v/38*100}%" class="${i===2?'pk':''}"></i><span>${String(6+i).padStart(2,'0')}</span></div>`).join('')}</div>
   <p class="sub">Pico a las 08:00 con 38 personas. El plan de turnos y el de horneado se ajustan con esta curva, no con una estimación.</p>
   <h3 style="margin-top:8px">Cámaras conectadas <small>19 en 8 locales</small></h3>
   ${[['Gaspar','3 cámaras','ok','En línea'],['Brasil','3 cámaras','ok','En línea'],['Puembo','2 cámaras','av','1 sin señal'],['5 locales más','11 cámaras','ok','En línea']].map(c=>`<div class="fila"><div class="cu"><b>${c[0]}</b><span>${c[1]}</span></div><span class="pill ${c[2]}">${c[3]}</span></div>`).join('')}</div>`;
AFTER.vision=()=>{
  const cv=$('#camCv'),ctx=cv.getContext('2d');
  if(!V.img){V.spr=['img/p1.png','img/p2.png','img/p3.png','img/p4.png','img/p5.png','img/p6.png','img/p7.png','img/p8.png','img/p9.png','img/p10.png','img/p11.png','img/p12.png'].map(u=>{const i=new Image();i.src=u;return i;});V.img=new Image();V.img.src='img/cam.jpg';V.img2=new Image();V.img2.src='img/store.jpg';V.heat=new Float32Array(70*40);for(let i=0;i<7;i++)nuevoAg(true);for(let i=0;i<400;i++)simV(.05);}
  let last=performance.now(),ui=0;
  const paso=now=>{
    const dt=Math.min(.08,(now-last)/1000);last=now;V.f=Math.min(2.5,Math.max(1,820/(cv.clientWidth||820)));simV(dt*1.6);V.snap=(V.snap||0)-dt;if(V.snap<=0){V.snap=.3;V.ag.forEach(a=>{a.dx=a.x;a.dy=a.y;});}dibV(ctx);ui-=dt;
    if(ui<=0&&$('#vPers')){ui=.5;
      const f=V.ag.filter(a=>a.st==='fila').length;$('#vPers').textContent=V.ag.length;$('#vFila').textContent=f;$('#vEsp').textContent=Math.max(0,Math.round(f*.8))+' min';$('#vConv').textContent=Math.round(V.comp/Math.max(1,V.ent)*100)+' %';
      $('#vAlerta').innerHTML=f>=5?`<div class="valerta"><b>Fila larga: ${f} personas</b><span>Sugerencia enviada al encargado: abrir la caja 2.</span></div>`:'';
      const tot=Object.values(V.acc).reduce((a,b)=>a+b,0)||1;$('#vZonas').innerHTML=ZONAS.map(z=>({z,p:(V.acc[z.id]||0)/tot})).sort((a,b)=>b.p-a.p).map(({z,p})=>`<div class="hbar" style="grid-template-columns:120px 1fr 44px"><span>${z.n}</span><div class="barra" style="width:${Math.max(2,p*100)}%;background:${z.c}"></div><b class="num">${Math.round(p*100)} %</b></div>`).join('');}
    rafV=requestAnimationFrame(paso);
  };
  rafV=requestAnimationFrame(paso);
};
function STOP(){cancelAnimationFrame(rafD);cancelAnimationFrame(rafV);}

/* ---------------- Acciones de los módulos nuevos ---------------- */
$('#vista').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.cam){V.cam=+b.dataset.cam;pintarPanel();}
  if(b.dataset.vm){V.modo[b.dataset.vm]=!V.modo[b.dataset.vm];b.setAttribute('aria-pressed',V.modo[b.dataset.vm]);}
  if(b.dataset.asis)asisAsk(b.dataset.asis);
  if('fixfac' in b.dataset){const f=facturas.find(x=>x.est==='Devuelta');f.est='Autorizado';f.idf='1791•••••8001';ALERTAS.splice(ALERTAS.findIndex(a=>a[0]==='fac'),1);pintarPanel();toast('Factura corregida y autorizada por el SRI');}
  if(b.dataset.ride)toast('RIDE de '+b.dataset.ride+' enviado al correo del cliente');
  if(b.dataset.cobro){toast('Recordatorio con enlace de pago enviado a '+b.dataset.cobro);b.remove();}
  if('traslado' in b.dataset){stockLoc[0][1][0]-=120;stockLoc[0][1][1]+=120;const i=ALERTAS.findIndex(a=>a[0]==='inv');if(i>=0)ALERTAS.splice(i,1);pintarPanel();toast('Traslado aprobado: 120 rosas de agua hacia Gaspar');}
  if('ruta' in b.dataset){b.closest('.tarj').querySelector('p').innerHTML='Ruta agrupada asignada a <b style="color:#fff">Jéssica Andrade</b>. Los tres clientes recibieron su nueva hora de llegada.';b.remove();toast('Ruta agrupada y asignada');}
});
$('#vista').addEventListener('submit',e=>{if(e.target.id!=='asisForm')return;e.preventDefault();asisAsk($('#asisIn').value);});

/* ---------------- Detalle de pedido ---------------- */
function abrirPedido(id){
  const o=pedidos.find(x=>x.id===id);if(!o)return;
  const lin=o.items?Object.entries(o.items).map(([k,q])=>({q,n:byId(k).n,v:byId(k).p*q}))
    :o.txt.split(', ').map(t=>{const m=t.match(/^(\d+) × (.+)$/);if(!m)return{q:'',n:t,v:null};const pr=P.find(x=>x.n===m[2]||m[2].startsWith(x.n.split(' ').slice(0,2).join(' ')));return{q:+m[1],n:m[2],v:pr?pr.p*m[1]:null};});
  const sub=lin.every(l=>l.v!=null)?lin.reduce((s,l)=>s+l.v,0):null,env=sub!=null?Math.max(0,+(o.total-sub).toFixed(2)):null;
  const f=facturas.find(x=>x.ped===o.id),r=REPART.find(x=>x.ped===o.id),c=convs.find(x=>x.q===o.cliente);
  const pasos=[['Recibido',o.hora+' · '+o.canal],['En preparación','Con pan de la última hornada'],[o.modo==='Retiro'?'Listo para retirar':'En camino',r?'Repartidor: '+r.n:o.modo==='Retiro'?o.dest:'Repartidor asignado'],['Entregado','']];
  $('#modal').innerHTML=`<div class="velo" data-cm></div><div class="caja det" role="dialog" aria-label="Pedido ${o.id}" style="z-index:56">
   <header><div><span class="kicker">Pedido · ${o.canal} · ${o.hora}</span><h3>#${o.id}</h3></div><span class="pill ${estPill[o.estado]}">${estTxt(o)}</span><button class="icbtn" data-cm aria-label="Cerrar">${ic('x')}</button></header>
   <div class="det-g">
    <section><h4>Cliente</h4><b>${esc(o.cliente)}</b><span>${o.modo} · ${esc(o.dest)}${o.loc!=null&&typeof L45N!=='undefined'?' · atendido por '+L45N[o.loc]:''}</span><span>Pago: ${o.pago}</span></section>
    <section><h4>Seguimiento</h4><ol class="linea-t">${pasos.map((s,i)=>`<li class="${i<o.estado?'ok':i===o.estado?'act':''}"><span>${s[0]}</span><span class="muted" style="font-weight:400">${i<=o.estado?s[1]:''}</span></li>`).join('')}</ol></section>
    <section class="an"><h4>Productos</h4><ul class="det-l">${lin.map(l=>`<li><span>${l.q?l.q+' × ':''}${esc(l.n)}</span><span class="num">${l.v!=null?usd(l.v):''}</span></li>`).join('')}
      ${env!=null&&env>0?`<li><span>Envío</span><span class="num">${usd(env)}</span></li>`:''}<li class="t"><span>Total</span><span class="num">${usd(o.total)}</span></li></ul></section>
    <section class="an"><h4>En los otros sistemas</h4><ul class="det-l">
      <li><span>Facturación</span><span>${f?`${f.n} · <b>${f.est}</b>`:'Sin comprobante'}</span></li>
      <li><span>Inventario</span><span>${o.estado<3?'Unidades reservadas en el local':'Descontado del stock'}</span></li>
      <li><span>Delivery</span><span>${o.modo!=='Domicilio'?'No aplica: '+(o.modo==='Retiro'?'retiro en local':'venta en caja'):r?`${r.n} · ${r.est}`:o.pago==='App'?'Flota de '+o.canal:o.drv!=null?`${DRV[o.drv]}${o.estado>=3?' · '+o.min+' min':''}`:'Por asignar'}</span></li>
      <li><span>Conversación</span><span>${c?`${c.canal} · ${c.tag}`:'Sin conversación previa'}</span></li></ul></section>
   </div>
   <footer>${o.estado<3?`<button class="btn chico" data-avd="${o.id}">${['Aceptar pedido','Despachar','Marcar entregado'][o.estado]}</button>`:''}${f?`<button class="btn chico sec" data-dgo="facturacion">Ver factura</button>`:''}${c?`<button class="btn chico sec" data-dconv="${c.id}">Abrir conversación</button>`:''}${r?`<button class="btn chico sec" data-dgo="delivery">Ver en el mapa</button>`:''}</footer></div>`;
  $('#modal').hidden=false;
}
$('#modal').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.avd){const o=pedidos.find(p=>p.id===+b.dataset.avd);o.estado++;pintarPanel();abrirPedido(o.id);toast(`Pedido #${o.id}: ${estTxt(o)}. Cliente notificado por WhatsApp`);}
  if(b.dataset.dgo){$('#modal').hidden=true;pv=b.dataset.dgo;pintarPanel();}
  if(b.dataset.dconv){$('#modal').hidden=true;convSel=b.dataset.dconv;pv='conversaciones';pintarPanel();}
});
$('#vista').addEventListener('click',e=>{if(e.target.closest('button,a,input,select,label'))return;const tr=e.target.closest('[data-ped]');if(tr)abrirPedido(+tr.dataset.ped);});

/* ---------------- Experiencia móvil ---------------- */
(function(){
  const mt=document.createElement('div');mt.className='mtop';
  mt.innerHTML=`<button class="icbtn" id="latBtn" aria-label="Abrir menú" aria-expanded="false">${ic('list')}</button><span class="marca"><svg><use href="#logo"/></svg><span>Panadería Arenas</span></span><span class="plat-tag"><b>DEMO</b></span>`;
  $('.pmain').prepend(mt);
  const v=document.createElement('div');v.className='latvelo';v.hidden=true;$('#panel').append(v);
  const tb=document.createElement('nav');tb.className='tabbar';tb.id='tabbar';tb.setAttribute('aria-label','Accesos rápidos');$('#panel').append(tb);
  const cerrarLat=()=>{$('.lat').classList.remove('abre');v.hidden=true;$('#latBtn').setAttribute('aria-expanded','false');};
  const abrirLat=()=>{$('.lat').classList.add('abre');v.hidden=false;$('#latBtn').setAttribute('aria-expanded','true');};
  $('#latBtn').onclick=()=>$('.lat').classList.contains('abre')?cerrarLat():abrirLat();v.onclick=cerrarLat;
  $('#pnav').addEventListener('click',cerrarLat);
  tb.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.tb==='mas'){abrirLat();return;}pv=b.dataset.tb;pintarPanel();});
  const mb=document.createElement('button');mb.className='mbar';mb.id='mbar';mb.hidden=true;mb.onclick=()=>abrir(0);$('#sitio').append(mb);
})();
function tabbar(){
  const T=[['auto','Proceso','bolt'],['resumen','Mando','home'],['pedidos','Pedidos','cart'],['asistente','Asistente','chat'],['mas','Más','list']];
  $('#tabbar').innerHTML=T.map(t=>`<button data-tb="${t[0]}" ${t[0]===pv?'aria-current="page"':''}>${ic(t[2])}<span>${t[1]}</span></button>`).join('');
}
function tablasMovil(){
  $$('#vista table').forEach(t=>{const h=[...t.querySelectorAll('thead th')].map(x=>x.textContent.trim());
    t.querySelectorAll('tbody tr').forEach(r=>[...r.children].forEach((td,i)=>{td.dataset.l=h[i]||'';if(!td.textContent.trim()&&!td.children.length)td.classList.add('tdv');if(td.querySelector('button,.barra')||i<2)td.classList.add('anc');}));});
}
function mbarUp(){const m=$('#mbar');if(!m)return;const n=nItems();m.hidden=!n;m.innerHTML=`<span><i>${n}</i>Ver mi pedido</span><b class="num">${usd(subtotal())}</b>`;}

/* arranque: la plataforma es la vista principal; el sitio web es un canal más */
vista('panel');
