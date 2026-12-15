
/* =====================================================================
   AUTOMATIZACIÓN, versión simple: UNA venta que se sigue paso a paso.
   La persona hace dos clics. Los pasos automáticos los hace un agente
   de IA que se ve trabajando en la pantalla del sistema: mueve el
   cursor, escribe los datos y pulsa los botones (simulación).
   ===================================================================== */
const H={caso:'venta',paso:0,est:'espera',o:null,f:null,det:{},tm:[],navAbierto:false,run:0,logs:{}};
const hEsp=(ms,id)=>new Promise(res=>{H.tm.push(setTimeout(()=>{if(H.run===id)res();},ms));});

/* ---------- pantallas de los sistemas ---------- */
const PC_APP=(tit,menu,main)=>`<div class="pc-app"><div class="pc-side"><b>${tit}</b>${menu.map((m,i)=>`<span class="${i===0?'on':''}">${m}</span>`).join('')}</div><div class="pc-main">${main}</div></div>`;
const PC={
 fac:()=>PC_APP('Facturación',['Nueva factura','Emitidas','Notas de crédito'],`<h4>Nueva factura</h4>
   <div class="pc-f2"><label>Cliente<span class="pc-in" id="fCli"></span></label><label>Cédula o RUC<span class="pc-in" id="fCed"></span></label></div>
   <table class="pc-t"><thead><tr><th>Producto</th><th>Cant.</th><th>Total</th></tr></thead><tbody id="fRows"></tbody></table>
   <div class="pc-pie"><span>Total <b id="fTot">$0,00</b></span><span class="pc-btn" id="fBtn">Emitir factura</span></div><div class="pc-ok" id="pcOk" hidden></div>`),
 inv:c=>PC_APP('Inventario',c.menu,`<h4>${c.tit}</h4>
   <table class="pc-t"><thead><tr><th>Producto</th><th>En stock</th></tr></thead><tbody>${c.filas.map((f,i)=>`<tr><td>${f[0]}</td><td><span class="pc-in pc-num" id="iR${i}">${f[1]}</span></td></tr>`).join('')}</tbody></table>
   <div class="pc-pie"><span></span><span class="pc-btn" id="iBtn">Guardar cambios</span></div><div class="pc-ok" id="pcOk" hidden></div>`),
 erp:c=>PC_APP('ERP',c.menu,`<h4>${c.tit}</h4>
   <div class="pc-f2"><label>Fecha<span class="pc-in">11/12/2026</span></label><label>Descripción<span class="pc-in" id="eDes"></span></label></div>
   <table class="pc-t"><thead><tr><th>Cuenta</th><th>Debe</th><th>Haber</th></tr></thead><tbody id="eRows"></tbody></table>
   <div class="pc-pie"><span></span><span class="pc-btn" id="eBtn">Registrar</span></div><div class="pc-ok" id="pcOk" hidden></div>`),
 buzon:()=>PC_APP('SRI en línea',['Comprobantes recibidos','Emitidos','Retenciones'],`<h4>Comprobantes recibidos</h4>
   <table class="pc-t"><thead><tr><th>Proveedor</th><th>Número</th><th>Total</th></tr></thead><tbody><tr><td>Lácteos del Norte</td><td>001-002-000004410</td><td>$612,00</td></tr><tr id="bR"><td>Molinos Sierra Alta</td><td>001-010-000018734</td><td>$4.800,00</td></tr><tr><td>Empaques Quito</td><td>002-001-000009127</td><td>$240,50</td></tr></tbody></table>
   <div class="pc-chips" id="bDet"></div><div class="pc-ok" id="pcOk" hidden></div>`)
};
/* ---------- acciones del agente ---------- */
function agHerr(id){
  const pc=()=>$('#pc'),cur=()=>$('#pcCur');
  const T={
   log:async t=>{(H.logs[H.paso]=H.logs[H.paso]||[]).push(t);const s=$('#agSt');if(s)s.textContent=t;const l=$('#agLog');if(l)l.innerHTML=H.logs[H.paso].map((x,i,a)=>`<li class="${i===a.length-1?'on':''}">${x}</li>`).join('');await hEsp(380,id);},
   ir:async sel=>{const e=$(sel),p=pc();if(!e||!p)return;const r=e.getBoundingClientRect(),b=p.getBoundingClientRect();cur().style.transform=`translate(${r.left-b.left+Math.min(r.width*.5,60)}px,${r.top-b.top+r.height*.55}px)`;await hEsp(560,id);},
   clic:async sel=>{await T.ir(sel);const c=cur(),e=$(sel);if(!c||!e)return;c.classList.add('pulso');e.classList.add('hit');await hEsp(260,id);c.classList.remove('pulso');await hEsp(160,id);},
   escribe:async(sel,txt)=>{await T.ir(sel);const e=$(sel);if(!e)return;e.classList.add('foco');e.textContent='';for(const ch of txt){e.textContent+=ch;await hEsp(34,id);}e.classList.remove('foco');e.classList.add('lleno');await hEsp(160,id);},
   fila:async(sel,html)=>{const e=$(sel);if(!e)return;e.insertAdjacentHTML('beforeend',`<tr class="nuevo">${html}</tr>`);await hEsp(420,id);},
   pon:async(sel,html)=>{const e=$(sel);if(e)e.innerHTML=html;await hEsp(200,id);},
   ok:async t=>{const e=$('#pcOk');if(e){e.hidden=false;e.textContent=t;}await hEsp(900,id);},
   espera:ms=>hEsp(ms,id)
  };return T;
}
const H_VENTA={
  nom:'Una venta',titulo:'Sigue una venta de principio a fin',
  sub:'María compra pan en el local Gaspar. Tú haces dos clics; el resto lo hacen agentes de IA en los mismos sistemas que hoy usa una persona.',
  ticket:()=>`<span class="tk-l">Local Gaspar · Caja 1</span><h3>María Salazar</h3>
    <ul><li><span>6 × Rosa de agua</span><span>$2,70</span></li><li><span>2 × Empanada de queso</span><span>$1,32</span></li></ul>
    <div class="tk-t"><span>Total</span><b>$4,02</b></div><span class="tk-l">Paga con tarjeta</span>`,
  pasos:[
   {ic:'card',nom:'Pago',espera:{t:'María paga $4,02 con tarjeta',p:'Es lo único que hace la cajera: cobrar.',btn:'Cobrar $4,02'},haciendo:'Cobrando…',
    hecho:()=>'Cobrado: $4,02 con tarjeta.',det:()=>'Pago aprobado por el banco. El dinero queda como «tarjetas por cobrar» hasta que el banco lo deposita.'},
   {ic:'list',nom:'Factura',espera:{t:'¿Emitimos la factura a nombre de María?',p:'El agente ya tiene sus datos. Solo confirma y míralo trabajar.',btn:'Sí, emitir la factura',extra:()=>`<div class="mini-fac"><div><span>Cliente</span><b>María Salazar</b></div><div><span>Cédula</span><b>171•••••42</b></div><div><span>Total</span><b>$4,02</b></div></div>`},
    agente:{nom:'Agente de facturación',url:'facturacion.arenas.ec/nueva',pc:()=>PC.fac(),
     guion:async T=>{await T.log('Abre el sistema de facturación');await T.log('Escribe los datos de la clienta');await T.escribe('#fCli','María Salazar');await T.escribe('#fCed','1700000042');
      await T.log('Copia los productos de la venta');await T.ir('#fRows');await T.fila('#fRows','<td>Rosa de agua</td><td>6</td><td>$2,70</td>');await T.fila('#fRows','<td>Empanada de queso</td><td>2</td><td>$1,32</td>');await T.pon('#fTot','$4,02');
      await T.log('Pulsa «Emitir factura»');await T.clic('#fBtn');await T.log('El SRI autorizó la factura');await T.ok('Factura '+(H.f?H.f.n:'')+' autorizada por el SRI');}},
    hecho:()=>`Factura ${H.f?H.f.n:''} autorizada por el SRI.`,det:()=>'Se envió a María por WhatsApp y correo.'},
   {ic:'box',nom:'Inventario',
    agente:{nom:'Agente de inventario',url:'inventario.arenas.ec/local/gaspar',pc:()=>PC.inv({menu:['Local Gaspar','Bodega central','Movimientos'],tit:'Stock · Local Gaspar',filas:[['Rosa de agua','120'],['Pan reventado','86'],['Empanada de queso','40'],['Cacho','52']]}),
     guion:async T=>{await T.log('Abre el inventario del local Gaspar');await T.log('Descuenta 6 rosas de agua');await T.escribe('#iR0','114');await T.log('Descuenta 2 empanadas de queso');await T.escribe('#iR2','38');
      await T.log('Guarda los cambios');await T.clic('#iBtn');await T.ok('Inventario actualizado');}},
    hecho:()=>'Inventario del local actualizado.',cuerpo:()=>`<div class="inv2"><div><span>Rosa de agua</span><b>120 <i>→</i> 114</b></div><div><span>Empanada de queso</span><b>40 <i>→</i> 38</b></div></div>`,
    det:()=>'También descontó los insumos según la receta: 360 g de harina, 40 g de queso y 32 g de mantequilla.'},
   {ic:'home',nom:'ERP',
    agente:{nom:'Agente contable',url:'erp.arenas.ec/contabilidad/asientos/nuevo',pc:()=>PC.erp({menu:['Contabilidad','Cuentas por cobrar','Reportes'],tit:'Nuevo asiento'}),
     guion:async T=>{await T.log('Entra al ERP');await T.log('Crea un asiento nuevo');await T.escribe('#eDes','Venta #'+(H.o?H.o.id:'')+' · Gaspar');
      await T.log('Escribe el cobro y la venta');await T.ir('#eRows');await T.fila('#eRows','<td>Tarjetas por cobrar</td><td>$4,02</td><td></td>');await T.fila('#eRows','<td>Ventas</td><td></td><td>$4,02</td>');
      await T.log('Pulsa «Registrar»');await T.clic('#eBtn');await T.ok('Asiento registrado en el ERP');}},
    hecho:()=>'La venta ya está en la contabilidad.',det:()=>'Registró también el costo de lo vendido ($1,53) contra el inventario.'}
  ],
  fin:'María ya se fue con su pan. Tú hiciste dos clics; tres agentes hicieron el resto.',
  inicio(){H.o={id:nPedido++,cliente:'María Salazar',items:{pinllo:6,empanada:2},txt:'6 × Rosa de agua, 2 × Empanada de queso',total:4.02,canal:'Local',modo:'En local',dest:'Local Gaspar',pago:'Tarjeta',estado:3,hora:hhmm(),loc:1,t:AU.reloj++};},
  antes(i){if(i===1){auRegistra(H.o);H.f=facturas[0];H.f.cli='María Salazar';H.f.idf='171•••••42';}}
};
const H_COMPRA={
  nom:'Una compra',titulo:'Sigue una compra de principio a fin',
  sub:'Llega la factura del proveedor de harina. Tú haces dos clics; los agentes la leen y la registran sin que nadie la digite.',
  ticket:()=>`<span class="tk-l">Factura del proveedor</span><h3>Molinos Sierra Alta</h3>
    <ul><li><span>120 quintales de harina</span><span>$4.800,00</span></li></ul>
    <div class="tk-t"><span>Total</span><b>$4.800,00</b></div><span class="tk-l">Proveedor de ejemplo</span>`,
  pasos:[
   {ic:'inbox',nom:'Llega',espera:{t:'Llega la factura del proveedor',p:'Antes alguien la digitaba línea por línea. Ahora la busca y la lee un agente.',btn:'Recibir la factura'},
    agente:{nom:'Agente lector',url:'srienlinea.sri.gob.ec/comprobantes/recibidos',pc:()=>PC.buzon(),
     guion:async T=>{await T.log('Entra a los comprobantes recibidos del SRI');await T.log('Abre la factura de Molinos Sierra Alta');await T.clic('#bR');
      await T.log('Lee proveedor, productos y total');await T.pon('#bDet','<i>Molinos Sierra Alta</i>');await T.pon('#bDet','<i>Molinos Sierra Alta</i><i>120 qq de harina</i>');await T.pon('#bDet','<i>Molinos Sierra Alta</i><i>120 qq de harina</i><i>$40,00 el quintal</i><i>Total $4.800,00</i>');
      await T.log('Compara con el pedido y con lo que llegó a bodega');await T.ok('Coincide con la orden de compra y con la recepción');}},
    hecho:()=>'Factura leída: 120 quintales de harina, $4.800.',det:()=>'Leyó el comprobante autorizado por el SRI y lo comparó con la orden de compra y la recepción en bodega.'},
   {ic:'check',nom:'Revisión',espera:{t:'Todo coincide. ¿Apruebas el pago?',p:'El agente comparó lo pedido, lo recibido y lo cobrado.',btn:'Sí, aprobar',extra:()=>`<div class="mini-fac"><div><span>Se pidió</span><b>120 qq a $40</b></div><div><span>Llegó a bodega</span><b>120 qq</b></div><div><span>Se cobra</span><b>120 qq a $40</b></div></div>`},haciendo:'Aprobando…',
    hecho:()=>'Pago aprobado por ti.',det:()=>'Si el precio o la cantidad no coincidieran, el agente se detiene y te avisa antes de tocar el inventario.'},
   {ic:'box',nom:'Inventario',
    agente:{nom:'Agente de inventario',url:'inventario.arenas.ec/bodega',pc:()=>PC.inv({menu:['Bodega central','Locales','Movimientos'],tit:'Stock · Bodega central',filas:[['Harina de trigo (qq)','84'],['Mantequilla (kg)','360'],['Azúcar (qq)','36']]}),
     guion:async T=>{await T.log('Abre la bodega central');await T.log('Suma 120 quintales de harina');await T.escribe('#iR0','204');await T.log('Guarda los cambios');await T.clic('#iBtn');await T.ok('Inventario actualizado');}},
    hecho:()=>'La harina ya está en el inventario.',cuerpo:()=>`<div class="inv2"><div><span>Harina de trigo</span><b>84 <i>→</i> 204 qq</b></div></div>`,det:()=>'El costo promedio de la harina se actualiza con el precio de esta compra.'},
   {ic:'home',nom:'ERP',
    agente:{nom:'Agente contable',url:'erp.arenas.ec/cuentas-por-pagar/nueva',pc:()=>PC.erp({menu:['Cuentas por pagar','Contabilidad','Reportes'],tit:'Nueva cuenta por pagar'}),
     guion:async T=>{await T.log('Entra al ERP');await T.log('Abre cuentas por pagar');await T.escribe('#eDes','Molinos Sierra Alta · 001-010-000018734');
      await T.log('Registra la deuda de $4.800');await T.ir('#eRows');await T.fila('#eRows','<td>Inventario de insumos</td><td>$4.800,00</td><td></td>');await T.fila('#eRows','<td>Proveedores por pagar</td><td></td><td>$4.800,00</td>');
      await T.log('Pulsa «Registrar» y emite la retención');await T.clic('#eBtn');await T.ok('Cuenta por pagar registrada');}},
    hecho:()=>'La deuda con el proveedor ya está en la contabilidad.',det:()=>'Quedó la cuenta por pagar con su vencimiento y el comprobante de retención emitido.'}
  ],
  fin:'La harina está en bodega y en los libros. Tú hiciste dos clics; tres agentes hicieron el resto.',
  inicio(){},
  antes(i){if(i===2&&insumos[0][2]<200){insumos[0][2]+=120;insumos[0][3]=Math.max(insumos[0][3],insumos[0][2]+20);insumos[0][4]=10;insumos[0][5]='ok';}}
};
const H_CASOS={venta:H_VENTA,compra:H_COMPRA};
function hLimpia(){H.run++;H.tm.forEach(clearTimeout);H.tm=[];}
function hReinicia(caso){hLimpia();if(caso)H.caso=caso;H.paso=0;H.est='espera';H.o=null;H.f=null;H.det={};H.logs={};H_CASOS[H.caso].inicio();}
function hPinta(){
  const C=H_CASOS[H.caso],fin=H.paso>=C.pasos.length,box=$('#hist');if(!box)return;
  box.innerHTML=`
   <div class="h-via">${C.pasos.map((p,i)=>`<div class="h-nodo ${i<H.paso?'ok':i===H.paso&&!fin?(H.est==='haciendo'?'act gira':'act'):''}"><span>${i<H.paso?ic('check'):ic(p.ic)}</span><b>${p.nom}</b></div>`).join('<i class="h-lin"></i>')}</div>
   <div class="h-g">
    <div class="h-tk">${C.ticket()}</div>
    <div class="h-pasos">
     ${C.pasos.map((p,i)=>{
       if(i<H.paso)return `<div class="h-p ok"><span class="h-n">${ic('check')}</span><div><b>${p.hecho()}</b>${p.cuerpo?p.cuerpo():''}
          <button class="lk2" data-hdet="${i}">${H.det[i]?'Ocultar':p.agente?'Ver qué hizo el agente':'Ver detalle'}</button>${H.det[i]?`<div class="h-det">${p.agente&&H.logs[i]?`<b>${p.agente.nom}</b><ol>${H.logs[i].map(x=>`<li>${x}</li>`).join('')}</ol>`:''}${p.det()}</div>`:''}</div></div>`;
       if(i===H.paso&&!fin){
         if(H.est==='haciendo'&&p.agente)return `<div class="h-p act ag"><div class="ag-h"><span class="ag-av">${ic('bolt')}</span><div><b>${p.agente.nom}</b><span id="agSt">Tomando el control de la computadora…</span></div><span class="ag-vivo"><i></i>Controlando la pantalla</span></div>
            <div class="pc" id="pc"><div class="pc-bar"><i></i><i></i><i></i><span class="pc-url">${p.agente.url}</span></div><div class="pc-body">${p.agente.pc()}</div>
              <svg class="pc-cur" id="pcCur" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2l15 9-6.500 1.600L16 20l-3 1.400-3.400-7.300L4 18z" fill="#fff" stroke="#111" stroke-width="1.500" stroke-linejoin="round"/></svg></div>
            <ol class="ag-log" id="agLog"></ol></div>`;
         if(H.est==='haciendo'||!p.espera)return `<div class="h-p act"><span class="h-n gira">${ic(p.ic)}</span><div><b>${p.haciendo||'Preparando…'}</b><span class="muted">Automático</span></div></div>`;
         return `<div class="h-p act tuyo"><span class="h-n">${ic(p.ic)}</span><div><span class="h-tu">Tu turno</span><b class="h-q">${p.espera.t}</b><span class="muted">${p.espera.p}</span>${p.espera.extra?p.espera.extra():''}<button class="btn h-btn" data-hok>${p.espera.btn}</button></div></div>`;}
       return `<div class="h-p"><span class="h-n">${ic(p.ic)}</span><div><b class="muted">${p.nom}</b><span class="muted">${p.espera?'Necesita un clic tuyo':'Lo hace un agente de IA'}</span></div></div>`;}).join('')}
    </div>
   </div>
   ${fin?`<div class="h-fin"><div><b>Listo.</b><span>${C.fin}</span></div><div class="ctl">${H.caso==='venta'?`<button class="btn" data-hgo="facturacion">Ver la factura en Facturación</button><button class="btn sec" data-hgo="pedidos">Verla en Pedidos</button>`:`<button class="btn" data-hgo="inventario">Ver la harina en Inventario</button>`}<button class="btn sec" data-hrep>Repetir</button></div></div>`:''}`;
}
async function hAvanza(){
  const C=H_CASOS[H.caso],p=C.pasos[H.paso];if(!p||H.est==='haciendo')return;
  const id=H.run;H.est='haciendo';C.antes(H.paso);hPinta();
  if(p.agente){await hEsp(700,id);const act=$('.h-p.ag');if(act){const r=act.getBoundingClientRect();if(r.bottom>innerHeight-20||r.top<70)window.scrollTo({top:scrollY+r.top-(innerWidth<=900?70:96),behavior:'smooth'});}await hEsp(450,id);await p.agente.guion(agHerr(id));}
  else await hEsp(1100,id);
  if(H.run!==id)return;
  H.paso++;H.est='espera';const sig=C.pasos[H.paso];hPinta();
  if(sig&&!sig.espera){await hEsp(650,id);hAvanza();}
  if(!sig&&typeof pnavBadges==='function')pnavBadges();
}
VISTAS.auto=()=>{const C=H_CASOS[H.caso];return `
  <div class="tarj c12 h-card"><div class="h-top"><div><h2 class="h-tit">${C.titulo}</h2><p class="h-sub">${C.sub}</p></div>
    <div class="tabsp" id="hTabs">${Object.entries(H_CASOS).map(([k,c])=>`<button aria-pressed="${H.caso===k}" data-hcaso="${k}">${c.nom}</button>`).join('')}</div></div>
   <div id="hist"></div></div>`;};
AFTER.auto=()=>{if(!H.o&&H.caso==='venta'&&H.paso===0)H_VENTA.inicio();hPinta();};
$('#vista').addEventListener('click',e=>{let b;
  if(e.target.closest('[data-hok]')){hAvanza();return;}
  if(b=e.target.closest('[data-hdet]')){if(H.est==='haciendo')return;H.det[b.dataset.hdet]=!H.det[b.dataset.hdet];hPinta();return;}
  if(b=e.target.closest('[data-hcaso]')){hReinicia(b.dataset.hcaso);pintarPanel();return;}
  if(e.target.closest('[data-hrep]')){hReinicia();hPinta();window.scrollTo({top:0,behavior:'smooth'});return;}
  if(b=e.target.closest('[data-hgo]')){pv=b.dataset.hgo;pintarPanel();return;}
});
const _pp5=pintarPanel;pintarPanel=function(){if(H.est==='haciendo'){hLimpia();H.est='espera';}_pp5();};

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
