const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const usd=n=>'$'+n.toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,'.');
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const ic=n=>`<svg class="ic"><use href="#i-${n}"/></svg>`;
const hhmm=(d=new Date())=>d.toLocaleTimeString('es-EC',{hour:'2-digit',minute:'2-digit',hour12:false});
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ================= Catálogo ================= */
const P=[
 {id:'pinllo',n:'Rosa de agua',c:'Panes',p:.45,u:'c/u',d:'El pan de todos los días: corteza fina y miga liviana.',ing:'Harina de trigo, agua, levadura, sal.',al:'Gluten.',img:'img/agua.jpg',tag:'Más pedido',k:['rosa']},
 {id:'agua',n:'Pan reventado',c:'Panes',p:.48,u:'c/u',d:'Crocante por fuera, suave por dentro.',ing:'Harina de trigo, manteca, levadura, sal.',al:'Gluten.',img:'img/pinllo.jpg',k:['reventado']},
 {id:'enrollado',n:'Enrollado',c:'Panes',p:.44,u:'c/u',d:'Masa suave enrollada.',ing:'Harina de trigo, mantequilla, huevo, levadura.',al:'Gluten, lácteos, huevo.',img:'img/enrollado.jpg',k:['enrollado']},
 {id:'cachito',n:'Cacho',c:'Panes',p:.49,u:'c/u',d:'Clásico cacho de mantequilla.',ing:'Harina de trigo, mantequilla, leche, levadura.',al:'Gluten, lácteos.',img:'img/cachito.jpg',k:['cacho']},
 {id:'guagua',n:'Croissant',c:'Panes',p:.55,u:'c/u',d:'Hojaldrado y dorado.',ing:'Harina de trigo, mantequilla, leche, levadura.',al:'Gluten, lácteos.',img:'img/cachito.jpg',k:['croissant']},
 {id:'colada',n:'Croissant de chocolate',c:'Panes',p:1.00,u:'c/u',d:'Croissant relleno de chocolate.',ing:'Harina de trigo, mantequilla, chocolate.',al:'Gluten, lácteos.',img:'img/chocolate.jpg',k:['croissant de chocolate']},
 {id:'dulce',n:'Trenzada de dulce',c:'Panes',p:1.90,u:'c/u',d:'Trenza de masa dulce.',ing:'Harina de trigo, azúcar, mantequilla, huevo.',al:'Gluten, lácteos, huevo.',img:'img/dulce.jpg',k:['trenzada']},
 {id:'yuca',n:'Pan de yuca',c:'Picaditas',p:3.25,u:'paquete',d:'Almidón de yuca y queso. Mejor caliente.',ing:'Almidón de yuca, queso, huevo.',al:'Lácteos, huevo.',img:'img/yuca.jpg',k:['yuca']},
 {id:'empanada',n:'Empanada de queso',c:'Panes',p:.66,u:'c/u',d:'Masa suave rellena de queso y cubierta de azúcar blanca.',ing:'Harina de trigo, queso, azúcar.',al:'Gluten, lácteos.',img:'img/empanada.jpg',k:['empanada']},
 {id:'integral',n:'Enrollado integral',c:'Panes',p:.46,u:'c/u',d:'Enrollado de harina integral.',ing:'Harina integral de trigo, mantequilla, levadura.',al:'Gluten, lácteos.',img:'img/integral.jpg',k:['integral']},
 {id:'torta',n:'Pastel de pollo',c:'Pastelería',p:1.61,u:'c/u',d:'Hojaldre relleno de pollo.',ing:'Harina de trigo, mantequilla, pollo.',al:'Gluten, lácteos.',img:'img/empanada.jpg',k:['pastel de pollo']},
 {id:'chocolate',n:'Pastel de carne',c:'Pastelería',p:1.61,u:'c/u',d:'Hojaldre relleno de carne.',ing:'Harina de trigo, mantequilla, carne.',al:'Gluten, lácteos.',img:'img/empanada.jpg',k:['pastel de carne']},
 {id:'dona',n:'Alfajor de chocolate',c:'Pastelería',p:1.75,u:'c/u',d:'Alfajor bañado en chocolate.',ing:'Harina de trigo, dulce de leche, chocolate.',al:'Gluten, lácteos.',img:'img/galletas.jpg',k:['alfajor']},
 {id:'galletas',n:'Cake de naranja 290 g',c:'Pastelería',p:2.45,u:'unidad',d:'Cake de naranja.',ing:'Harina de trigo, naranja, huevo, azúcar.',al:'Gluten, huevo.',img:'img/torta.jpg',k:['cake']},
 {id:'cafe',n:'Bagel hogaza x 5',c:'Masa madre',p:3.35,u:'paquete',d:'Bagel de masa madre, paquete de 5 unidades.',ing:'Harina de trigo, masa madre, sal.',al:'Gluten.',img:'img/integral.jpg',k:['bagel']},
 {id:'caja',n:'Centeno tres corazones',c:'Masa madre',p:2.15,u:'unidad',d:'Pan de centeno.',ing:'Harina de centeno, harina de trigo, masa madre.',al:'Gluten.',img:'img/integral.jpg',k:['centeno']}
];
const byId=id=>P.find(p=>p.id===id);
const cats=['Todo',...new Set(P.map(p=>p.c))];
let filtro='Todo',orden='pop',busca='';

function pintarFiltros(){$('#filtros').innerHTML=cats.map(c=>`<button aria-pressed="${c===filtro}" data-f="${c}">${c}</button>`).join('');}
function ctl(p){
  const q=carrito[p.id]||0;
  return q?`<span class="step"><button data-q="-1" data-id="${p.id}" aria-label="Quitar uno">−</button><span class="num">${q}</span><button data-q="1" data-id="${p.id}" aria-label="Agregar uno">+</button></span>`
          :`<button class="add" data-add="${p.id}">Agregar</button>`;
}
const card=p=>`<article class="dl">
    <button class="dl-img" data-ver="${p.id}" aria-label="Ver ${p.n}"><img src="${p.img}" alt="${p.n}" loading="lazy">${p.tag?`<span class="dl-tag ${p.tc==='m'?'m':''}">${p.tag}</span>`:''}<span class="dl-pr num">${usd(p.p)}</span></button>
    <div class="dl-txt"><h3><button data-ver="${p.id}">${p.n}</button></h3><p>${p.d}</p><div class="pie">${ctl(p)}<span>${p.u}</span></div></div></article>`;
function pintarGrid(){
  let l=P.filter(p=>(filtro==='Todo'||p.c===filtro)&&(!busca||norm(p.n+' '+p.d+' '+p.c).includes(busca)));
  if(orden==='asc')l=[...l].sort((a,b)=>a.p-b.p);if(orden==='desc')l=[...l].sort((a,b)=>b.p-a.p);
  $('#grid').innerHTML=l.length?l.map(card).join(''):`<p class="vacio">No encontramos productos con «${esc(busca)}». Prueba con otra palabra o pídelo por chat.</p>`;
  $('#gridHome').innerHTML=['pinllo','enrollado','cachito','guagua','chocolate','caja'].map(id=>card(byId(id))).join('');
  $('#gridTemp').innerHTML=P.filter(p=>p.c==='Temporada').map(card).join('');
}
$('#filtros').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;filtro=b.dataset.f;pintarFiltros();pintarGrid();});
$('#orden').oninput=e=>{orden=e.target.value;pintarGrid();};
$('#buscar').oninput=e=>{busca=norm(e.target.value.trim());if(busca){filtro='Todo';pintarFiltros();}pintarGrid();};
$$('.cat').forEach(b=>b.onclick=()=>{filtro=b.dataset.cat;pintarFiltros();pintarGrid();$('#productos').scrollIntoView();});

/* ================= Carrito ================= */
const carrito={};
const pares={pinllo:'cafe',guagua:'colada',colada:'guagua',cachito:'cafe',torta:'cafe',chocolate:'cafe',integral:'caja',empanada:'cafe',enrollado:'pinllo',caja:'colada',agua:'enrollado',dulce:'cafe',yuca:'cafe',dona:'cafe',galletas:'cafe',cafe:'cachito'};
const items=()=>Object.keys(carrito);
const subtotal=()=>items().reduce((s,id)=>s+byId(id).p*carrito[id],0);
const nItems=()=>items().reduce((s,id)=>s+carrito[id],0);
function agregar(id,q,silencio){
  carrito[id]=(carrito[id]||0)+q;if(carrito[id]<=0)delete carrito[id];
  if(q>0&&!silencio)toast(`${byId(id).n} agregado a tu pedido`);
  refrescar();
}
function refrescar(){
  $('#cuenta').textContent=nItems();$('#carroTotal').textContent=usd(subtotal());
  pintarGrid();if(!$('#cajon').hidden)pintarCk();mbarUp();
}
let tT;function toast(t){const e=$('#toast');e.innerHTML=ic('check')+esc(t);e.hidden=false;clearTimeout(tT);tT=setTimeout(()=>e.hidden=true,2200);}
function sugerir(){for(const id of items()){const s=pares[id];if(s&&!carrito[s])return byId(s);}return null;}
document.addEventListener('click',e=>{
  let b;
  if(b=e.target.closest('[data-add]')){agregar(b.dataset.add,1);return;}
  if(b=e.target.closest('[data-q]')){agregar(b.dataset.id,+b.dataset.q,true);return;}
  if(b=e.target.closest('[data-combo]')){b.dataset.combo.split(',').forEach(x=>{const [id,q]=x.split(':');agregar(id,+q,true);});toast('Combo agregado a tu pedido');abrir();return;}
  if(b=e.target.closest('[data-ver]')){verProd(b.dataset.ver);return;}
  if(b=e.target.closest('[data-ir]')){$('#'+b.dataset.ir).scrollIntoView();return;}
});

/* ---- Modal de producto ---- */
let mq=1;
function verProd(id){
  const p=byId(id);mq=1;
  $('#modal').innerHTML=`<div class="velo" data-cm></div><div class="caja" role="dialog" aria-label="${p.n}" style="z-index:56">
   <img src="${p.img}" alt="${p.n}"><div class="txt"><span class="kicker">${p.c}</span><h3>${p.n}</h3>
   <span class="precio num" style="font-size:1.6rem">${usd(p.p)} <small>${p.u}</small></span><p>${p.d}</p>
   <dl><div><dt>Ingredientes</dt><dd>${p.ing}</dd></div><div><dt>Alérgenos</dt><dd>${p.al}</dd></div><div><dt>Conservación</dt><dd>${p.c==='Panes'?'Mejor el mismo día. Se puede congelar hasta 30 días.':'Mantener refrigerado. Consumir en 3 días.'}</dd></div></dl>
   <div class="pie"><span class="step"><button id="mMenos" aria-label="Menos">−</button><span class="num" id="mQ">1</span><button id="mMas" aria-label="Más">+</button></span>
   <button class="btn" id="mAdd" style="flex:1">Agregar · <span id="mTot" class="num">${usd(p.p)}</span></button></div></div>
   <button class="icbtn cierra" data-cm aria-label="Cerrar">${ic('x')}</button></div>`;
  $('#modal').hidden=false;
  const up=()=>{$('#mQ').textContent=mq;$('#mTot').textContent=usd(p.p*mq);};
  $('#mMenos').onclick=()=>{mq=Math.max(1,mq-1);up();};$('#mMas').onclick=()=>{mq++;up();};
  $('#mAdd').onclick=()=>{agregar(id,mq,true);toast(`${mq} × ${p.n} agregado a tu pedido`);$('#modal').hidden=true;};
}
$('#modal').addEventListener('click',e=>{if(e.target.closest('[data-cm]'))$('#modal').hidden=true;});

/* ================= Pedidos ================= */
const ESTADOS=['Recibido','En preparación','En camino','Entregado'];
const estTxt=o=>o.estado===2&&o.modo==='Retiro'?'Listo para retirar':ESTADOS[o.estado];
const estPill=['al','av','az','ok'];
let nPedido=281042;
const pedidos=[
 {id:281041,cliente:'Andrés Paredes',txt:'12 × Rosa de agua, 1 × Croissant de chocolate',total:7.70,canal:'WhatsApp',modo:'Domicilio',dest:'Gaspar',pago:'DeUna',estado:1,hora:'14:02'},
 {id:281040,cliente:'Gabriela Mena',txt:'1 × Centeno tres corazones, 2 × Bagel hogaza x 5',total:9.40,canal:'Web',modo:'Domicilio',dest:'La Carolina',pago:'Tarjeta',estado:2,hora:'13:48'},
 {id:281039,cliente:'Colegio Los Arupos',txt:'300 × Enrollado',total:90.00,canal:'WhatsApp',modo:'Domicilio',dest:'El Batán',pago:'Transferencia',estado:1,hora:'13:30'},
 {id:281038,cliente:'Daniela Ruiz',txt:'6 × Croissant',total:10.50,canal:'Instagram',modo:'Retiro',dest:'Local Gaspar',pago:'Efectivo',estado:2,hora:'13:21'},
 {id:281037,cliente:'Esteban Cárdenas',txt:'1 × Enrollado integral, 4 × Cacho',total:4.40,canal:'Web',modo:'Retiro',dest:'Local Brasil',pago:'Tarjeta',estado:3,hora:'12:55'},
 {id:281036,cliente:'María José Vela',txt:'20 × Pan reventado, 10 × Trenzada de dulce',total:7.00,canal:'WhatsApp',modo:'Domicilio',dest:'El Inca',pago:'Efectivo',estado:3,hora:'12:40'},
 {id:281035,cliente:'Oficina Andes Sur',txt:'Coffee break para 40 personas',total:72.40,canal:'Web',modo:'Domicilio',dest:'Iñaquito',pago:'Transferencia',estado:3,hora:'12:31'}
];

/* ================= Checkout ================= */
const ck={paso:0,modo:'dom',nombre:'',tel:'',dir:'',sector:'Gaspar',local:'Gaspar',hora:'Lo antes posible',pago:'tarjeta',err:false,ultimo:null};
const envio=()=>ck.modo==='ret'||subtotal()>=15||!items().length?0:2;
function abrir(p){if(cuenta){ck.nombre=ck.nombre||cuenta.nombre;ck.tel=ck.tel||cuenta.tel;}if(p!==undefined)ck.paso=p;if(ck.paso===3)ck.paso=0;$('#cajon').hidden=false;$('#velo').hidden=false;pintarCk();}
function cerrar(){$('#cajon').hidden=true;$('#velo').hidden=true;}
$('#abrirCarrito').onclick=()=>abrir(0);$('#cerrarCarrito').onclick=cerrar;$('#velo').onclick=cerrar;
document.addEventListener('keydown',e=>{if(e.key==='Escape'){cerrar();$('#modal').hidden=true;}});
function totales(){
  const s=subtotal(),e=envio();
  return `<div class="tot"><ul><li><span>Subtotal</span><span class="num">${usd(s)}</span></li><li><span>${ck.modo==='ret'?'Retiro en local':'Envío'}</span><span class="num">${e?usd(e):'Gratis'}</span></li></ul><div class="t"><span>Total</span><span class="num">${usd(s+e)}</span></div></div>`;
}
function pintarCk(){
  const C=$('#ckCuerpo'),F=$('#ckPie');
  $('#pasosck').hidden=ck.paso===3;$$('#pasosck span').forEach((s,i)=>s.classList.toggle('on',i<=ck.paso));
  $('#ckTit').textContent=['Mi pedido','Entrega','Pago','Pedido confirmado'][ck.paso];
  if(ck.paso===0){
    const s=sugerir(),sub=subtotal(),falta=Math.max(0,15-sub);
    C.innerHTML=items().length?items().map(id=>{const p=byId(id);return `<div class="item"><img src="${p.img}" alt=""><span><b>${p.n}</b><br><span class="muted num">${usd(p.p)} ${p.u}</span></span>
      <span class="der"><b class="num">${usd(p.p*carrito[id])}</b><span class="cant"><button data-q="-1" data-id="${id}" aria-label="Quitar uno">−</button><span class="num">${carrito[id]}</span><button data-q="1" data-id="${id}" aria-label="Agregar uno">+</button></span></span></div>`}).join('')
      +`<div class="barra-env">${falta?`Te faltan <b>${usd(falta)}</b> para envío gratis`:'Tienes <b>envío gratis</b>'}<div><i style="width:${Math.min(100,sub/15*100)}%"></i></div></div>`
      +(s?`<div class="suger"><img src="${s.img}" alt=""><span>Suele pedirse con<br><b>${s.n}</b> · ${usd(s.p)}</span><button class="btn chico" data-add="${s.id}">Agregar</button></div>`:'')
      :'<p class="muted" style="text-align:center;padding:40px 0">Tu pedido está vacío.<br>Agrega algo desde la vitrina o pídelo por WhatsApp.</p>';
    F.innerHTML=totales()+`<button class="btn ancho" id="ckSig" ${items().length?'':'disabled'}>Continuar con la entrega</button>`;
  }
  if(ck.paso===1){
    const e=k=>ck.err&&!ck[k]?'<span class="err">Completa este campo</span>':'';
    C.innerHTML=`<div class="seg"><button aria-pressed="${ck.modo==='dom'}" data-modo="dom">${ic('truck')}A domicilio</button><button aria-pressed="${ck.modo==='ret'}" data-modo="ret">${ic('store')}Retiro en local</button></div>
     <label class="campo" for="fNom">Nombre y apellido<input id="fNom" type="text" value="${esc(ck.nombre)}" autocomplete="name">${e('nombre')}</label>
     <label class="campo" for="fTel">Celular (WhatsApp)<input id="fTel" type="tel" value="${esc(ck.tel)}" placeholder="09 9999 9999" autocomplete="tel">${e('tel')}</label>
     ${ck.modo==='dom'?`<div class="dos"><label class="campo" for="fSec">Sector<select id="fSec">${['Gaspar','El Inca','La Carolina','Iñaquito','El Batán','Centro Histórico','Cumbayá','Puembo'].map(x=>`<option ${x===ck.sector?'selected':''}>${x}</option>`).join('')}</select></label>
       <label class="campo" for="fHora">Hora de entrega<select id="fHora">${['Lo antes posible','Hoy 16:00 – 17:00','Hoy 17:00 – 18:00','Hoy 18:00 – 19:00','Mañana 06:30 – 08:00'].map(x=>`<option ${x===ck.hora?'selected':''}>${x}</option>`).join('')}</select></label></div>
       <label class="campo" for="fDir">Dirección y referencia<input id="fDir" type="text" value="${esc(ck.dir)}" placeholder="Calle, número, edificio, referencia" autocomplete="street-address">${e('dir')}</label>`
     :`<label class="campo" for="fLoc">Local de retiro<select id="fLoc">${LOCALES.map(l=>`<option ${l.n===ck.local?'selected':''}>${l.n}</option>`).join('')}</select></label>
       <div class="nota">Tu pedido estará listo en 15 minutos. Te avisamos por WhatsApp.</div>`}`;
    F.innerHTML=totales()+`<div class="dos"><button class="btn sec" id="ckAtr">Volver</button><button class="btn" id="ckSig">Continuar al pago</button></div>`;
  }
  if(ck.paso===2){
    const op=(v,t,d)=>`<label class="radio"><input type="radio" name="pago" value="${v}" ${ck.pago===v?'checked':''}><span><b>${t}</b><span>${d}</span></span></label>`;
    C.innerHTML=`<div class="nota"><b>${esc(ck.nombre)}</b> · ${esc(ck.tel)}<br>${ck.modo==='dom'?`${esc(ck.dir)}, ${ck.sector} · ${ck.hora}`:`Retiro en local ${ck.local}`} · <button class="link" id="ckEdit">Cambiar</button></div>
     ${op('tarjeta','Tarjeta de crédito o débito','Te enviamos un enlace de pago seguro por WhatsApp.')}
     ${op('deuna','Transferencia o DeUna','Te mostramos el QR y los datos de la cuenta al confirmar.')}
     ${op('efectivo','Efectivo',ck.modo==='dom'?'Pagas al recibir. Indícanos si necesitas cambio.':'Pagas al retirar en el local.')}`;
    F.innerHTML=totales()+`<div class="dos"><button class="btn sec" id="ckAtr">Volver</button><button class="btn" id="ckFin">Confirmar pedido</button></div>`;
  }
  if(ck.paso===3){
    const o=ck.ultimo;
    C.innerHTML=`<div class="listo"><span class="chk">${ic('check')}</span><h3>¡Gracias, ${esc(o.cliente.split(' ')[0])}!</h3>
     <p class="muted">Tu pedido <b>#${o.id}</b> ya está en el horno. Te escribimos por WhatsApp al ${esc(ck.tel)} con cada novedad.</p>
     <div class="recibo"><div><span>Pedido</span><b>#${o.id}</b></div><div><span>${o.modo==='Domicilio'?'Entrega':'Retiro'}</span><span>${esc(o.dest)}</span></div><div><span>${o.modo==='Domicilio'?'Llega aprox.':'Listo aprox.'}</span><b>${o.eta}</b></div><div><span>Pago</span><span>${o.pago}</span></div><div><span>Total</span><b class="num">${usd(o.total)}</b></div></div>
     <p class="muted" style="font-size:.86rem">${o.txt}</p></div>`;
    F.innerHTML=`<button class="btn ancho" id="ckRast">Seguir mi pedido</button><button class="btn sec ancho" id="ckOk">Seguir comprando</button>`;
  }
}
function leerCk(){['Nom:nombre','Tel:tel','Dir:dir','Sec:sector','Hora:hora','Loc:local'].forEach(x=>{const [a,b]=x.split(':'),el=$('#f'+a);if(el)ck[b]=el.value.trim();});}
function crearPedido(canal){
  const s=subtotal(),e=envio(),d=new Date();d.setMinutes(d.getMinutes()+(ck.modo==='dom'?40:15));
  const o={id:nPedido++,cliente:ck.nombre||'Cliente web',txt:items().map(id=>`${carrito[id]} × ${byId(id).n}`).join(', '),total:s+e,canal,
    modo:ck.modo==='dom'?'Domicilio':'Retiro',dest:ck.modo==='dom'?`${ck.dir}, ${ck.sector}`:`Local ${ck.local}`,
    items:{...carrito},pago:{tarjeta:'Tarjeta',deuna:'DeUna',efectivo:'Efectivo'}[ck.pago],estado:0,hora:hhmm(),eta:hhmm(d),nuevo:true};
  pedidos.unshift(o);facturar(o);items().forEach(id=>delete carrito[id]);ck.ultimo=o;refrescar();pnavBadges();return o;
}
$('#cajon').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.modo){leerCk();ck.modo=b.dataset.modo;pintarCk();}
  if(b.id==='ckSig'){if(ck.paso===1){leerCk();ck.err=!ck.nombre||!ck.tel||(ck.modo==='dom'&&!ck.dir);if(ck.err){pintarCk();return;}}ck.paso++;pintarCk();}
  if(b.id==='ckAtr'||b.id==='ckEdit'){ck.paso--;pintarCk();}
  if(b.id==='ckFin'){ck.pago=$('input[name=pago]:checked').value;crearPedido('Web');ck.paso=3;pintarCk();}
  if(b.id==='ckOk'){cerrar();ck.paso=0;}
  if(b.id==='ckRast'){cerrar();ck.paso=0;ir('entregas');rastrear(ck.ultimo.id);setTimeout(()=>$('#rastreo').scrollIntoView({block:'center'}),80);}
});

/* ---- Rastreo ---- */
function rastrear(n){
  const o=pedidos.find(p=>p.id===+n);$('#rastInput').value=n;
  if(!o){$('#rastRes').innerHTML=`<p class="err" style="margin-top:12px">No encontramos el pedido ${esc(n)}. Revisa el número en tu mensaje de confirmación.</p>`;return;}
  const pasos=[['Pedido recibido',o.hora],['En preparación','Con pan de la última hornada'],[o.modo==='Retiro'?'Listo para retirar':'En camino',o.modo==='Retiro'?o.dest:'Repartidor: Luis M.'],['Entregado','']];
  $('#rastRes').innerHTML=`<p style="margin-top:14px;font-size:.9rem"><b>Pedido #${o.id}</b> · ${esc(o.txt)}</p><ol class="linea-t">${pasos.map((p,i)=>`<li class="${i<o.estado?'ok':i===o.estado?'act':''}"><span>${p[0]}</span><span class="muted" style="font-weight:400">${i<=o.estado?p[1]:''}</span></li>`).join('')}</ol>`;
}
$('#rastForm').addEventListener('submit',e=>{e.preventDefault();const v=$('#rastInput').value.replace(/\D/g,'');if(v)rastrear(v);});

/* ---- Estimador de entrega ---- */
$('#sector').oninput=e=>{
  const v=e.target.value;if(!v){$('#envioRes').textContent='Dinos tu sector y te decimos cuándo llega.';return;}
  const [min,cost]=v.split('|').map(Number),d=new Date();d.setMinutes(d.getMinutes()+min);
  $('#envioRes').innerHTML=`Llega cerca de las <b>${hhmm(d)}</b> · envío ${usd(cost)}, gratis desde $15`;
};

/* ================= Cotizador ================= */
const menus={
 coffee:{l:[['Rosa de agua y enrollados',2,.33],['Cachitos de mantequilla',1,.40],['Bagel hogaza x 5',1,.80]],n:'Sugerimos recibirlo 30 minutos antes de tu reunión.'},
 desayuno:{l:[['Panes surtidos',2,.30],['Empanada de queso',1,.60],['Jugo natural',1,.90],['Fruta picada',1,.75]],n:'Con frecuencia diaria fijamos ruta y hora de entrega para tu oficina.'},
 evento:{l:[['Bocaditos de sal',4,.40],['Bocaditos de dulce',3,.45],['Porción de torta',1,2.25]],n:'Para más de 100 personas reserva con 72 horas de anticipación.'}
};
let cot=0;const leads=[];
function cotizar(){
  const m=menus[$('#cTipo').value],n=+$('#cPers').value,f=+$('#cFrec').value,e=+$('#cEnt').value;
  $('#cPersV').textContent=n;let sub=0;
  const li=m.l.map(([nom,q,pr])=>{const v=n*q*pr;sub+=v;return `<li><span>${n*q} × ${nom}</span><span class="num">${usd(v)}</span></li>`;});
  const desc=sub*(1-f);
  if(desc>0)li.push(`<li><span>Descuento por frecuencia</span><span class="num">−${usd(desc)}</span></li>`);
  if(e)li.push(`<li><span>Entrega en oficina</span><span class="num">${usd(e)}</span></li>`);
  cot=sub-desc+e;$('#cLineas').innerHTML=li.join('');$('#cTotal').textContent=usd(cot);
  $('#cNota').innerHTML=`${m.n} Sale a <b>${usd(cot/n)}</b> por persona.`;$('#cOk').hidden=true;
}
['cTipo','cPers','cFrec','cEnt'].forEach(id=>$('#'+id).addEventListener('input',cotizar));
$('#cEnviar').onclick=()=>{
  const emp=$('#cEmp').value.trim()||'Empresa sin nombre';
  $('#cOk').hidden=false;$('#cOk').textContent=`Recibimos tu solicitud, ${emp}. Un asesor te escribe por WhatsApp en menos de 30 minutos con la cotización formal.`;
  convs.unshift({id:'c'+Date.now(),q:emp,canal:'Web',t:hhmm(),tag:'Cotización',k:'av',prev:`Cotización ${$('#cTipo').selectedOptions[0].text}: ${$('#cPers').value} personas`,
    res:`Lead corporativo. ${$('#cTipo').selectedOptions[0].text} para ${$('#cPers').value} personas, ${$('#cFrec').selectedOptions[0].text.toLowerCase()}. Valor ${usd(cot)}. Prioridad alta.`,
    ms:[['yo',`Solicitud de cotización desde la web: ${$('#cTipo').selectedOptions[0].text}, ${$('#cPers').value} personas.`],['bot',`¡Hola! Gracias por escribirnos. Ya tengo tu cotización por ${usd(cot)}. Un asesor te contacta en breve para coordinar la entrega.`]]});
  pnavBadges();nuevaOp(emp,cot,$('#cTipo').selectedOptions[0].text);
};

/* ================= Locales ================= */
const LOCALES=[
 {n:'Brasil',d:'Av. Brasil 1112',q:'Av. Brasil 1112, Quito',x:249,y:318},
 {n:'Gaspar',d:'Av. Gaspar de Villarroel y José Manuel Abascal',q:'Gaspar de Villarroel y Abascal, Quito',x:360,y:230},
 {n:'Cumbayá',d:'Manuela Sáenz y Juan Montalvo',q:'Manuela Sáenz y Juan Montalvo, Cumbayá',x:612,y:292},
 {n:'Puembo',d:'24 de Mayo y Hermanos Brauer',q:'24 de Mayo y Hermanos Brauer, Puembo',x:770,y:236},
 {n:'Madrid',d:'Madrid y Valladolid',q:'Madrid y Valladolid, Quito',x:372,y:428},
 {n:'Primavera',d:'La Primavera',q:'La Primavera, Cumbayá',x:668,y:318},
 {n:'Marina',d:'De las Bugambillas 45',q:'De las Bugambillas 45, Quito',x:412,y:166},
 {n:'Coruña',d:'Av. La Coruña 444',q:'Av. La Coruña 444, Quito',x:346,y:398}
];
let locSel=0;
function abierto(){const d=new Date(),h=d.getHours()+d.getMinutes()/60;return h>=6.5&&h<20.5;}
/* ---- Mapa estilo Google Maps (dibujado; no usa teselas externas) ---- */
const MP={k:1,tx:0,ty:0};
function baseMapa(){
  const URB='M150 20L335 20L470 110L478 250L455 345L425 510H165L140 380L150 200Z';
  let g1='',g2='';for(let v=-200;v<=900;v+=13){g1+=`M${v} -200V800`;g2+=`M-200 ${v}H1000`;}
  const lbl=(x,y,t,o={})=>`<text x="${x}" y="${y}" style="font-size:calc(${o.s||9}px*var(--f));stroke-width:calc(2.6px*var(--f))" fill="${o.c||'#70757a'}" ${o.b?'font-weight="700" letter-spacing="1"':''} ${o.r?`transform="rotate(${o.r} ${x} ${y})"`:''} text-anchor="middle" stroke="#fff" paint-order="stroke" stroke-linejoin="round">${t}</text>`;
  const art=['M249 150V470','M310 215V470','M345 120C345 220 352 330 338 470','M200 285H470','M200 322H455','M210 180H470','M225 118H430','M160 400H440','M335 330C370 270 400 180 430 95','M270 215C285 300 280 380 285 470'];
  const hwy=['M186 20C170 140 178 260 172 360S190 470 196 520','M283 215C290 160 296 90 304 20','M470 20C485 130 480 250 462 340S430 470 428 520','M462 300C520 292 570 300 612 292S720 262 810 250','M440 415C500 430 550 448 598 458S720 470 810 462','M472 232C540 215 640 220 810 190'];
  return `<svg id="mapSvg" viewBox="0 0 800 520" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Mapa de locales en Quito y los valles">
  <defs><clipPath id="urb"><path d="${URB}"/></clipPath><clipPath id="vll"><ellipse cx="620" cy="292" rx="78" ry="46"/><ellipse cx="600" cy="462" rx="80" ry="44"/><ellipse cx="735" cy="250" rx="52" ry="30"/></clipPath></defs>
  <g id="mapG">
   <rect x="-600" y="-500" width="2000" height="1520" fill="#EEF1E6"/>
   <path d="M-600 -500H190C150 60 120 200 135 380S170 620 180 1020H-600Z" fill="#CFE3BF"/>
   <path d="M-600 -500H60C40 120 30 300 60 520S90 800 90 1020H-600Z" fill="#BCD7AA"/>
   <path d="M470 110C520 180 540 300 500 420S470 620 480 1020H1400V-500H440Z" fill="#E7ECDC"/>
   <path d="${URB}" fill="#ECEAE4"/><ellipse cx="620" cy="292" rx="78" ry="46" fill="#ECEAE4"/><ellipse cx="600" cy="462" rx="80" ry="44" fill="#ECEAE4"/><ellipse cx="735" cy="250" rx="52" ry="30" fill="#ECEAE4"/>
   <path d="M520 -20C500 90 545 170 528 260S560 380 540 440 500 520 510 560" fill="none" stroke="#A8D1F2" stroke-width="5" stroke-linecap="round"/>
   <path d="M690 -20C680 120 700 200 680 330S720 470 700 560" fill="none" stroke="#A8D1F2" stroke-width="3.500" stroke-linecap="round"/>
   <g clip-path="url(#urb)" stroke="#fff" stroke-width="2.200" fill="none" transform="rotate(-7 300 260)"><path d="${g1}"/><path d="${g2}"/></g>
   <g clip-path="url(#vll)" stroke="#fff" stroke-width="2" fill="none" transform="rotate(14 620 380)"><path d="${g1}"/><path d="${g2}"/></g>
   <g fill="#C3E6C0"><rect x="314" y="290" width="27" height="62" rx="5"/><path d="M276 112h22l4 82h-24z"/><path d="M385 228c26-12 58 2 62 30s-20 46-44 42-40-58-18-72z"/><rect x="222" y="232" width="20" height="26" rx="4"/><rect x="258" y="404" width="24" height="18" rx="4"/><ellipse cx="640" cy="318" rx="18" ry="10"/><ellipse cx="560" cy="476" rx="16" ry="9"/></g>
   <g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#D2CFC7" stroke-width="7.500">${art.map(d=>`<path d="${d}"/>`).join('')}</g><g stroke="#fff" stroke-width="5.200">${art.map(d=>`<path d="${d}"/>`).join('')}</g>
   <g stroke="#E8B64C" stroke-width="8.500">${hwy.map(d=>`<path d="${d}"/>`).join('')}</g><g stroke="#FCE18A" stroke-width="5.800">${hwy.map(d=>`<path d="${d}"/>`).join('')}</g></g>
   ${lbl(244,400,'Brasil',{r:-90,s:8})}${lbl(305,410,'Av. Amazonas',{r:-90,s:8})}${lbl(352,430,'Av. 6 de Diciembre',{r:-88,s:8})}${lbl(396,282,'Av. Naciones Unidas',{s:8})}${lbl(408,319,'Av. Mariana de Jesús',{s:8})}
   ${lbl(400,177,'Av. El Inca',{s:8})}${lbl(360,115,'Av. del Maestro',{s:8})}${lbl(403,170,'Av. Eloy Alfaro',{r:-68,s:8})}${lbl(292,150,'Av. Galo Plaza Lasso',{r:-83,s:8,c:'#7a5b00'})}
   ${lbl(170,200,'Av. Mariscal Sucre',{r:-88,s:8,c:'#7a5b00'})}${lbl(484,190,'Av. Simón Bolívar',{r:86,s:8,c:'#7a5b00'})}${lbl(540,289,'Av. Interoceánica',{s:8,c:'#7a5b00',r:-3})}${lbl(520,432,'Autopista Gral. Rumiñahui',{s:8,c:'#7a5b00',r:12})}${lbl(650,212,'Ruta Viva',{s:8,c:'#7a5b00',r:-4})}
   ${lbl(327,323,'Parque La Carolina',{s:7.500,c:'#3c7d43'})}${lbl(288,205,'Parque Bicentenario',{s:7.500,c:'#3c7d43'})}${lbl(416,268,'Parque Metropolitano',{s:7.500,c:'#3c7d43'})}${lbl(70,250,'Volcán Pichincha',{s:10,c:'#4f7d45'})}
   ${lbl(250,52,'CARCELÉN',{b:1,s:9})}${lbl(355,60,'PONCEANO',{b:1,s:9})}${lbl(385,150,'EL INCA',{b:1,s:9})}${lbl(290,262,'IÑAQUITO',{b:1,s:9})}${lbl(390,345,'EL BATÁN',{b:1,s:9})}${lbl(300,445,'LA MARISCAL',{b:1,s:9})}${lbl(215,350,'RUMIPAMBA',{b:1,s:9})}
   ${lbl(640,270,'CUMBAYÁ',{b:1,s:10})}${lbl(740,243,'TUMBACO',{b:1,s:9})}${lbl(640,490,'SAN RAFAEL',{b:1,s:10})}${lbl(520,490,'CONOCOTO',{b:1,s:9})}
   <g id="pines"></g>
  </g></svg>`;
}
function mapT(){
  const mx=800*(MP.k-1),my=520*(MP.k-1);MP.tx=Math.min(0,Math.max(-mx,MP.tx));MP.ty=Math.min(0,Math.max(-my,MP.ty));
  $('#mapG').setAttribute('transform',`translate(${MP.tx} ${MP.ty}) scale(${MP.k})`);$('#mapG').style.setProperty('--f',1/Math.pow(MP.k,.72));pines();
}
function mapCentrar(x,y,k){const mov=innerWidth<=900;MP.k=k;MP.tx=(mov?400:545)-x*k;MP.ty=(mov?190:300)-y*k;mapT();}
function mapZoom(f){const cx=(400-MP.tx)/MP.k,cy=(260-MP.ty)/MP.k,k=Math.min(5,Math.max(1,MP.k*f));MP.k=k;MP.tx=400-cx*k;MP.ty=260-cy*k;mapT();}
function pines(){
  $('#pines').innerHTML=LOCALES.map((l,i)=>({l,i})).sort((a,b)=>(a.i===locSel)-(b.i===locSel)).map(({l,i})=>{const s=(i===locSel?1.35:1)/MP.k;
   return `<g transform="translate(${l.x} ${l.y}) scale(${s})" data-pin="${i}" style="cursor:pointer"><ellipse cy="1" rx="7" ry="2.500" fill="#000" opacity=".25"/><path d="M0 0C-3-9-12-13-12-22a12 12 0 0 1 24 0c0 9-9 13-12 22z" fill="${i===locSel?'#E3211B':'#3A302B'}" stroke="#fff" stroke-width="1.200"/><circle cy="-22" r="4.400" fill="#fff"/>
   ${i===locSel||MP.k>2.6?`<text x="16" y="-18" font-size="10.500" font-weight="700" fill="#3A302B" stroke="#fff" stroke-width="3" paint-order="stroke" stroke-linejoin="round">Panadería Arenas</text><text x="16" y="-6" font-size="9" fill="#5f6368" stroke="#fff" stroke-width="3" paint-order="stroke" stroke-linejoin="round">${l.n}</text>`:''}</g>`}).join('');
}
function pintarLocales(){
  const a=abierto();
  $('#locLista').innerHTML=LOCALES.map((l,i)=>`<button class="local" aria-pressed="${i===locSel}" data-loc="${i}"><span class="l1"><b>${l.n}</b><span class="pill ${a?'ok':'al'}">${a?'Abierto':'Cerrado'}</span></span><span>${l.d}</span><span>Todos los días, 06:30 – 20:30</span></button>`).join('');
  if(!$('#mapSvg')){
    $('#mapBox').innerHTML=baseMapa();mapT();
    const svg=$('#mapSvg');let d=null;
    svg.addEventListener('pointerdown',e=>{d={x:e.clientX,y:e.clientY,tx:MP.tx,ty:MP.ty,m:false};svg.setPointerCapture(e.pointerId);});
    svg.addEventListener('pointermove',e=>{if(!d)return;const r=svg.getBoundingClientRect(),sc=Math.max(r.width/800,r.height/520);if(Math.abs(e.clientX-d.x)+Math.abs(e.clientY-d.y)>4)d.m=true;MP.tx=d.tx+(e.clientX-d.x)/sc;MP.ty=d.ty+(e.clientY-d.y)/sc;mapT();});
    svg.addEventListener('pointerup',e=>{const m=d&&d.m;d=null;if(m)return;const el=document.elementFromPoint(e.clientX,e.clientY),p=el&&el.closest('[data-pin]');if(p)selLocal(+p.dataset.pin);});
    svg.addEventListener('dblclick',()=>mapZoom(1.6));
    $('#mzMas').onclick=()=>mapZoom(1.5);$('#mzMenos').onclick=()=>mapZoom(1/1.5);$('#mzTodo').onclick=()=>{MP.k=1;MP.tx=MP.ty=0;locSel=-1;pintarLocales();mapT();};
  }else pines();
  $('.mapa .ficha').hidden=locSel<0;$('#mzTodo').hidden=locSel<0;if(locSel<0)return;
  const l=LOCALES[locSel];
  $('#locFicha').innerHTML=`<b>Panadería Arenas · ${l.n}</b><span class="muted">${l.d}</span><span><span class="pill ${a?'ok':'al'}">${a?'Abierto':'Cerrado'}</span> · Cierra a las 20:30</span>
   <span class="fa"><a class="bt" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Panadería Arenas '+l.q)}">Cómo llegar</a><button class="bt out" data-retiro="${l.n}">Pedir para retirar</button></span>`;
}
function selLocal(i){locSel=i;pintarLocales();const l=LOCALES[i];mapCentrar(l.x,l.y,2.4);}
$('#locLista').addEventListener('click',e=>{const b=e.target.closest('[data-loc]');if(b)selLocal(+b.dataset.loc);});
document.addEventListener('click',e=>{const b=e.target.closest('[data-retiro]');if(b){ck.modo='ret';ck.local=b.dataset.retiro;toast(`Retiro en ${ck.local} seleccionado`);ir('menu');}});
$('#clubForm').addEventListener('submit',e=>{e.preventDefault();toast('¡Listo! Revisa tu correo para activar tu cuenta del Club');$('#clubMail').value='';});
$('#cuentaBtn').onclick=()=>ir('cuenta');

/* ================= Chat ================= */
const numeros={un:1,una:1,uno:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,doce:12,veinte:20};
function decir(t,quien='bot'){const d=document.createElement('div');d.className='m '+quien;d.textContent=t;if(quien!=='tip'){const tm=document.createElement('time');tm.textContent=hhmm()+(quien==='yo'?' ✓✓':'');d.append(tm);}$('#msgs').append(d);$('#msgs').scrollTop=1e6;return d;}
function tarjeta(p){const d=document.createElement('div');d.className='m bot card';d.innerHTML=`<img src="${p.img}" alt=""><div><b>${p.n}</b><br>${usd(p.p)} ${p.u}</div>`;$('#msgs').append(d);$('#msgs').scrollTop=1e6;}
function chips(a){$('#chips').innerHTML=a.map(c=>`<button type="button">${c}</button>`).join('');}
const chipsBase=['Una docena de rosa de agua','¿Hacen entregas?','Horarios','Pedido para mi oficina','Hablar con una persona'];
function leerPedido(t){
  const h=[];
  P.forEach(p=>{
    const k=p.k.find(k=>new RegExp('\\b'+k).test(t));if(!k)return;
    const antes=t.slice(0,t.search(new RegExp('\\b'+k))).split(/[,;]\s|\sy\s|\.\s/).pop();
    let q=1;
    if(/media docena/.test(antes))q=6;else if(/docena/.test(antes)){const m=antes.match(/(\d+|dos|tres)\s+docenas/);q=12*(m?(+m[1]||numeros[m[1]]):1);}
    else{const m=antes.match(/(\d+)/);if(m)q=+m[1];else{const w=antes.split(/\s+/).find(w=>numeros[w]);if(w)q=numeros[w];}}
    h.push([p,Math.min(q,500)]);
  });
  return h;
}
function responder(txt){
  const t=norm(txt);
  if(/persona|humano|asesor|reclamo|queja/.test(t))return ['Te paso con alguien del equipo. Le dejo el resumen de esta conversación para que no tengas que repetir nada. Te atienden en unos 3 minutos.',chipsBase];
  if(/confirm|eso es todo|nada mas|listo|pagar|finalizar/.test(t)){
    if(!items().length)return ['Todavía no tienes productos en el pedido. Dime qué se te antoja.',chipsBase];
    setTimeout(()=>abrir(1),700);
    return [`Perfecto. Tu pedido suma ${usd(subtotal())}. Te abro el formulario para que me confirmes la entrega y el pago.`,[]];
  }
  if(/rastre|donde esta mi|mi pedido/.test(t)){const o=pedidos.find(p=>p.nuevo)||pedidos[0];return [`Tu pedido #${o.id} está: ${estTxt(o)}. ${o.estado<3?'Te aviso apenas cambie.':'¡Que lo disfrutes!'}`,chipsBase];}
  const ped=leerPedido(t);
  if(ped.length&&!/precio|cuanto cuesta|cuanto vale|tienen/.test(t)){
    ped.forEach(([p,q])=>agregar(p.id,q,true));
    const s=sugerir();
    return [`Anotado:\n${ped.map(([p,q])=>`${q} × ${p.n} (${usd(p.p*q)})`).join('\n')}\n\nVas en ${usd(subtotal())}.${s?` ¿Le sumo ${s.n.toLowerCase()}? Mucha gente lo pide junto.`:''}`,[s?'Sí, agrégalo':'Agregar algo más','Confirmar pedido','¿Hacen entregas?']];
  }
  if(ped.length){ped.slice(0,2).forEach(([p])=>setTimeout(()=>tarjeta(p),50));return ['Sí tenemos. ¿Cuántos te anoto?',chipsBase];}
  if(/^si\b|agregalo|sumale|dale/.test(t)){const s=sugerir();if(s){agregar(s.id,1,true);return [`Agregado 1 × ${s.n}. Vas en ${usd(subtotal())}.`,['Confirmar pedido','Agregar algo más']];}}
  if(/horario|abren|cierran|hora/.test(t))return ['Atendemos todos los días de 06:30 a 20:30 en todos los locales.\n\nPor aquí puedes dejar tu pedido a cualquier hora y lo agendamos para la primera hornada.',chipsBase];
  if(/entrega|domicilio|envio|delivery|llevan/.test(t))return ['Sí, entregamos en Quito, Cumbayá y el Puembo. El envío cuesta desde $2,00 y es gratis desde $15. ¿En qué sector estás?',['Gaspar','El Inca','La Carolina','Cumbayá']];
  if(/ponceano|carcelen|carolina|norte|sur|valle|cumbaya|batan|inaquito/.test(t))return ['Llegamos a ese sector en unos 35 a 45 minutos. ¿Qué te preparo?',['Una docena de rosa de agua','Caja desayuno','2 croissants y una colada']];
  if(/oficina|empresa|evento|coffee|cotiza|factura/.test(t)){setTimeout(()=>ir('empresas'),500);return ['Con gusto. Para empresas tenemos coffee breaks, desayunos y eventos con factura. Te llevo al cotizador: eliges personas y frecuencia y ves el total al instante.',chipsBase];}
  if(/menu|que tienen|precio|carta|vitrina|recomienda/.test(t)){[byId('pinllo'),byId('guagua')].forEach(p=>setTimeout(()=>tarjeta(p),50));return ['Hoy lo más pedido es el rosa de agua y la croissant, que está de temporada. Dime qué y cuánto, y lo anoto.',chipsBase];}
  if(/hola|buen/.test(t))return ['¡Hola! ¿Qué te preparo hoy?',chipsBase];
  if(/gracias/.test(t))return ['Con gusto. ¡Que lo disfrutes!',chipsBase];
  return ['Puedo tomar tu pedido, darte precios y horarios, o cotizar para tu empresa. Por ejemplo: «media docena de cachos y una colada».',chipsBase];
}
function enviar(txt){
  if(!txt.trim())return;decir(txt,'yo');chips([]);
  const e=document.createElement('div');e.className='m bot escribe';e.innerHTML='<span></span><span></span><span></span>';$('#msgs').append(e);$('#msgs').scrollTop=1e6;
  setTimeout(()=>{e.remove();const [r,c]=responder(txt);decir(r);chips(c);},750);
}
$('#chatForm').addEventListener('submit',e=>{e.preventDefault();enviar($('#chatInput').value);$('#chatInput').value='';});
$('#chips').addEventListener('click',e=>{const b=e.target.closest('button');if(b)enviar(b.textContent);});
function abrirChat(){$('#chat').hidden=false;$('#waFab').hidden=true;$('#chatInput').focus({preventScroll:true});}
$('#waLanz').onclick=$('#waBurb').onclick=abrirChat;
document.addEventListener('click',e=>{if(e.target.closest('[data-chat]'))abrirChat();});
$('#chatCerrar').onclick=()=>{$('#chat').hidden=true;$('#waFab').hidden=false;$('#waBurb').hidden=true;$('#waLanz i').hidden=true;};
decir('Los mensajes de este chat los responde un asistente virtual.','tip');
decir('¡Hola! Soy Espiga, de Panadería Arenas. Tomo tu pedido por aquí. ¿Qué te preparo?');
chips(chipsBase);

/* ================= PANEL ================= */
const NAV=[['','Operación'],['resumen','Resumen','home'],['pedidos','Pedidos','list'],['produccion','Producción','flame'],['inventario','Inventario','box'],
           ['','Clientes'],['conversaciones','Conversaciones','inbox'],['marketing','Marketing','mega'],['resenas','Reseñas','star'],['','Sistema'],['autos','Automatizaciones','bolt']];
let pv='resumen';
function pnavBadges(){
  const b={pedidos:pedidos.filter(p=>p.estado===0).length,conversaciones:convs.filter(c=>c.k==='al').length,resenas:resenas.filter(r=>!r.ok).length,facturacion:facturas.filter(f=>f.est==='Devuelta').length};
  $('#pnav').innerHTML=NAV.map(n=>n[0]?`<button data-pv="${n[0]}" ${n[0]===pv?'aria-current="page"':''}>${ic(n[2])}${n[1]}${b[n[0]]?`<i>${b[n[0]]}</i>`:''}</button>`:`<small>${n[1]}</small>`).join('')
    ;
}
$('#pnav').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='volver'){vista('sitio');return;}pv=b.dataset.pv;pintarPanel();});

const convs=[
 {id:'c1',q:'Andrés Paredes',canal:'WhatsApp',t:'14:02',tag:'Resuelto por IA',k:'ok',prev:'Listo, pedido #281041 confirmado',res:'Cliente frecuente (14 pedidos). Pidió una docena de rosa de agua y colada. La IA tomó el pedido, cobró por DeUna y lo envió a Gaspar. Sin intervención humana.',
  ms:[['yo','Buenas, una docena de rosas de agua para las 3 porfa'],['bot','¡Hola, Andrés! Anotado: 12 × Rosa de agua ($4,20). ¿Te sumo la croissant de chocolate de siempre?'],['yo','Sí, un litro'],['bot','Listo. Total $7,70 con envío gratis a tu dirección de Gaspar. Te dejo el QR de DeUna.'],['yo','Pagado'],['bot','Recibido. Pedido #281041 confirmado, llega antes de las 15:00.']]},
 {id:'c2',q:'@carla.mq',canal:'Instagram',t:'13:51',tag:'Resuelto por IA',k:'ok',prev:'Sí, las hacemos sin relleno bajo pedido',res:'Consulta de producto. Preguntó por croissants sin relleno. Respondido con opciones y precio. Posible pedido para el fin de semana.',
  ms:[['yo','Hola! tienen croissants sin relleno?'],['bot','¡Hola, Carla! Sí, las hacemos sin relleno bajo pedido con 2 horas de anticipación, a $1,50 cada una. ¿Cuántas necesitas?'],['yo','Unas 6 para el sábado'],['bot','Perfecto. Las dejo agendadas para el sábado. ¿Retiras en local o te las enviamos?']]},
 {id:'c3',q:'Colegio Los Arupos',canal:'WhatsApp',t:'13:30',tag:'Cotización',k:'av',prev:'Necesito 300 refrigerios el viernes',res:'Lead corporativo recurrente. 300 enrollados para el viernes, $90. Cotización enviada, falta aprobación de la rectora. Requiere reservar capacidad de horno.',
  ms:[['yo','Buenas tardes, necesito 300 refrigerios para el viernes'],['bot','Con gusto. ¿Le sirve enrollado de queso como el mes pasado? Serían 300 unidades por $90,00 con entrega en el colegio a las 09:30.'],['yo','Déjeme confirmar con la rectora'],['bot','Claro. Le reservo el cupo de horno hasta mañana al mediodía.']]},
 {id:'c4',q:'Luis Torres',canal:'Facebook',t:'12:47',tag:'Derivado a persona',k:'al',prev:'Me cobraron dos veces el pedido',res:'Reclamo de cobro duplicado en pedido #281022 ($12,30). La IA verificó dos transacciones y derivó a caja con el historial. Cliente molesto: priorizar.',
  ms:[['yo','Me cobraron dos veces el pedido de ayer'],['bot','Lamento el inconveniente, Luis. Veo dos cargos de $12,30 en tu pedido #281022. Paso tu caso a caja ahora mismo para que te devuelvan uno.'],['yo','Ok espero']]},
 {id:'c5',q:'Paola Jiménez',canal:'WhatsApp',t:'11:20',tag:'Resuelto por IA',k:'ok',prev:'Gracias, ya me llegó',res:'Seguimiento de entrega. Preguntó por su pedido; la IA informó la ubicación del repartidor. Entregado a tiempo.',
  ms:[['yo','Dónde está mi pedido?'],['bot','Tu pedido #281029 va en camino con Luis M., está a 6 minutos de tu casa.'],['yo','Gracias, ya me llegó']]}
];
let convSel='c3';
const resenas=[
 {a:'María Fernanda L.',f:'Google Maps · ayer',e:2,t:'El pan riquísimo como siempre, pero mi pedido a domicilio llegó 40 minutos tarde y nadie me avisó.',r:'María Fernanda, gracias por contarnos y disculpa la demora. Revisamos tu pedido: salió tarde del local por una cola en el horno. Ya activamos un aviso automático cuando un envío se retrasa más de 10 minutos. Tu próximo envío va por nuestra cuenta.',ok:false},
 {a:'Jorge A.',f:'Google Maps · hace 2 días',e:5,t:'Los croissants son otra cosa. Y pedir por WhatsApp fue rapidísimo, me respondieron al segundo.',r:'¡Gracias, Jorge! Nos alegra que te hayan gustado. Los croissants salen del horno tres veces al día.',ok:false},
 {a:'Stefy R.',f:'Facebook · hace 3 días',e:4,t:'Muy rico todo. Ojalá abrieran un local más al sur.',r:'Gracias, Stefy. Le pasamos tu sugerencia al equipo de expansión. Mientras tanto, entregamos a domicilio en tu sector.',ok:true}
];
const autos=[
 ['Cliente escribe fuera de horario','La IA toma el pedido y lo agenda para la primera hornada.',1,38],
 ['Carrito sin confirmar por 30 minutos','Envía un recordatorio por WhatsApp con el resumen del pedido.',1,112],
 ['Pronóstico supera la capacidad del horno','Avisa a producción y propone adelantar una hornada.',1,3],
 ['Harina por debajo de 5 días de stock','Genera la orden de compra al proveedor para aprobar.',1,1],
 ['Envío con más de 10 minutos de retraso','Avisa al cliente con la nueva hora de llegada.',1,17],
 ['Cliente frecuente lleva 21 días sin pedir','Le envía su pedido habitual con 10 % de descuento.',0,0],
 ['Reseña de 3 estrellas o menos','Redacta la respuesta y la deja pendiente de aprobación.',1,4],
 ['Queda pan a las 19:00','Publica una promoción de última hora en estados de WhatsApp.',0,0]
];
const plan=[['Rosa de agua',2930,'+18 %','Sábado y quincena','ok'],['Pan reventado',2220,'+4 %','Demanda normal','ne'],['Enrollado',1820,'+48 %','Pedido Colegio Los Arupos','ok'],['Croissant',1070,'−12 %','Menos desayunos por feriado','av'],['Cacho',810,'+12 %','Lluvia por la tarde','ok'],['Pan de yuca',510,'+6 %','Demanda normal','ne'],['Enrollado integral',190,'−8 %','Sobró stock ayer','av']];
const insumos=[['Harina de trigo','qq',84,120,4,'al'],['Mantequilla','kg',360,500,9,'ok'],['Queso fresco','kg',128,180,3,'av'],['Huevos','cubetas',170,240,6,'ok'],['Azúcar','qq',36,50,12,'ok'],['Chocolate','kg',44,120,2,'al'],['Levadura','kg',28,40,8,'ok']];
const dias=['Dom 8','Lun 9','Mar 10','Mié 11','Jue 12','Vie 13','Sáb 14','Dom 15','Lun 16','Mar 17','Mié 18','Jue 19','Vie 20','Sáb 21','Dom 22','Lun 23','Mar 24','Mié 25','Jue 26','Vie 27','Sáb 28'];
const vals=[9860,6550,6415,6710,6890,8020,9330,10020,6770,6510,6630,6990,8160,9680,10200,6690,6530,6770,7050,8280,9420];
const HOY=13;
function spark(a,c='#E3211B'){const mx=Math.max(...a),mn=Math.min(...a),p=a.map((v,i)=>`${i?'L':'M'}${(i/(a.length-1)*100).toFixed(1)} ${(30-(v-mn)/(mx-mn||1)*26).toFixed(1)}`).join('');return `<svg viewBox="0 0 100 34" preserveAspectRatio="none"><path d="${p}L100 34L0 34Z" fill="${c}" opacity=".12"/><path d="${p}" fill="none" stroke="${c}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;}
function grafico(){
  const W=760,H=270,m={l:46,r:16,t:14,b:30},iw=W-m.l-m.r,ih=H-m.t-m.b,min=5000,max=11000;
  const x=i=>m.l+i*iw/(vals.length-1),y=v=>m.t+ih-(v-min)/(max-min)*ih;
  const linea=(a,b)=>vals.slice(a,b+1).map((v,i)=>`${i?'L':'M'}${x(a+i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
  let g='';
  for(let v=min;v<=max;v+=2000)g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${y(v)}" y2="${y(v)}" stroke="#F0E6D5"/><text x="${m.l-8}" y="${y(v)+4}" text-anchor="end" font-size="11" fill="#75513E">${v.toLocaleString('es-EC')}</text>`;
  dias.forEach((d,i)=>{if(i%2===1)g+=`<text x="${x(i)}" y="${H-8}" text-anchor="middle" font-size="11" fill="#75513E">${d}</text>`;});
  const banda=vals.slice(HOY).map((v,i)=>`${i?'L':'M'}${x(HOY+i)} ${y(v*(1+.012*i+.02))}`).join('')+vals.slice(HOY).map((v,i,a)=>{const j=a.length-1-i;return `L${x(HOY+j)} ${y(a[j]*(1-.012*j-.02))}`}).join('')+'Z';
  $('#chart').innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Ventas reales de 14 días y pronóstico de 7 días">${g}
   <rect x="${x(HOY)}" y="${m.t}" width="${W-m.r-x(HOY)}" height="${ih}" fill="#F6EDE6" opacity=".6"/><text x="${x(HOY)+8}" y="${m.t+14}" font-size="10.500" font-weight="700" fill="#75513E">PRONÓSTICO 7 DÍAS</text>
   <path d="${banda}" fill="#E3211B" opacity=".14"/><path d="${linea(0,HOY)}" fill="none" stroke="#E3211B" stroke-width="2.500" stroke-linejoin="round"/>
   <path d="${linea(HOY,vals.length-1)}" fill="none" stroke="#E3211B" stroke-width="2.500" stroke-dasharray="6 5"/><circle cx="${x(HOY)}" cy="${y(vals[HOY])}" r="5" fill="#E3211B" stroke="#fff" stroke-width="2"/>
   <line id="cx" y1="${m.t}" y2="${m.t+ih}" stroke="#3A302B" stroke-dasharray="3 3" visibility="hidden"/><circle id="cp" r="5" fill="#3A302B" stroke="#fff" stroke-width="2" visibility="hidden"/></svg><div class="tt" hidden></div>`;
  const svg=$('#chart svg'),tt=$('#chart .tt'),cx=$('#cx'),cp=$('#cp');
  const mv=e=>{const r=svg.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*W,i=Math.max(0,Math.min(vals.length-1,Math.round((px-m.l)/iw*(vals.length-1))));
    cx.setAttribute('x1',x(i));cx.setAttribute('x2',x(i));cx.setAttribute('visibility','visible');cp.setAttribute('cx',x(i));cp.setAttribute('cy',y(vals[i]));cp.setAttribute('visibility','visible');
    tt.hidden=false;tt.textContent=`${dias[i]} · ${vals[i].toLocaleString('es-EC')} u. ${i>HOY?'(pronóstico)':'(real)'}`;tt.style.left=Math.max(90,Math.min(r.width-90,x(i)/W*r.width))+'px';tt.style.top=(y(vals[i])/H*r.height)+'px';};
  svg.addEventListener('pointermove',mv);svg.addEventListener('pointerdown',mv);
  svg.addEventListener('pointerleave',()=>{tt.hidden=true;cx.setAttribute('visibility','hidden');cp.setAttribute('visibility','hidden');});
}
const filaMini=o=>`<tr data-ped="${o.id}"><td><b>#${o.id}</b><small>${o.hora} · ${o.canal}</small></td><td style="min-width:220px">${esc(o.cliente)}<small>${esc(o.txt)}</small></td><td>${o.modo}</td><td class="n">${usd(o.total)}</td><td><span class="pill ${estPill[o.estado]}">${estTxt(o)}</span></td><td>${o.estado<3?`<button class="mini p" data-av="${o.id}">${['Aceptar','Despachar','Entregado'][o.estado]}</button>`:''}</td></tr>`;
const filaPed=o=>`<tr data-ped="${o.id}"><td><b>#${o.id}</b><small>${o.hora}</small></td><td>${esc(o.cliente)}<small>${esc(o.txt)}</small></td><td>${o.canal}</td><td>${o.modo}<small>${esc(o.dest)}</small></td><td>${o.pago}</td><td class="n">${usd(o.total)}</td><td><span class="pill ${estPill[o.estado]}">${estTxt(o)}</span></td><td>${o.estado<3?`<button class="mini p" data-av="${o.id}">${['Aceptar','Despachar','Entregado'][o.estado]}</button>`:''}</td></tr>`;
let pedF='Todos',postV=0;
const plantillas={
 Instagram:[p=>`Del horno a tu hogar, desde 1943.\n\n${p.n}: ${p.d.toLowerCase()}\n\nPídelo por WhatsApp y te llega calientito.\n\n#PanaderiaArenas #DelHornoATuHogar #Quito`,p=>`¿Team café o team chocolate caliente?\n\nCon cualquiera de los dos, ${p.n.toLowerCase()} desde ${usd(p.p)}.\n\nLink de pedidos en la bio.`],
 TikTok:[p=>`GUION · 15 s\n0–3 s: primer plano abriendo ${p.n.toLowerCase()}, se ve el vapor.\n3–10 s: «Así sale todos los días a las 6 de la mañana».\n10–15 s: texto en pantalla «Pídelo por WhatsApp».\nAudio: tendencia de la semana.`,p=>`GUION · 12 s\n«¿Cuál prefieres?» → dos bandejas, una con ${p.n.toLowerCase()}.\nLa panadera elige una y explica por qué en una frase.\nCierre: logo y «Entrega a domicilio en Quito».`],
 Facebook:[p=>`Te invitamos a visitarnos hoy. Tenemos ${p.n.toLowerCase()} recién horneado desde ${usd(p.p)}.\n\n¿Lo quieres en casa? Escríbenos por WhatsApp y te lo llevamos.`,p=>`Para la mesa de este fin de semana: ${p.n}. ${p.d}\n\nHaz tu pedido con un mensaje y retíralo sin fila.`]
};
const VISTAS={
 resumen(){
  const hoy=pedidos.length+177,act=pedidos.filter(p=>p.estado<3);
  return `
  <div class="tarj kpi c3"><span class="l">Ventas de hoy <span class="pill ok">+12 %</span></span><span class="v num">${usd(1184.6+pedidos.filter(p=>p.nuevo).reduce((s,p)=>s+p.total,0))}</span><span class="d">vs. sábado pasado</span>${spark([62,70,58,81,90,84,96,104,99,118])}</div>
  <div class="tarj kpi c3"><span class="l">Pedidos <span class="pill ok">+9 %</span></span><span class="v num">${hoy}</span><span class="d">62 % cerrados por la IA sin ayuda</span>${spark([20,24,22,30,28,35,33,40,38,44])}</div>
  <div class="tarj kpi c3"><span class="l">Tiempo de primera respuesta</span><span class="v num">8 s</span><span class="d">antes: 14 min en horas pico</span>${spark([840,600,300,120,60,30,14,10,9,8],'#178A4B')}</div>
  <div class="tarj kpi c3"><span class="l">No vendido del día</span><span class="v num">4,1 %</span><span class="d">meta: bajo 5 %</span>${spark([9.2,8.8,8.1,7,6.4,5.8,5.1,4.6,4.3,4.1],'#178A4B')}</div>
  <div class="tarj c8"><h3>Demanda de pan <small>Unidades por día · todos los locales</small></h3><div class="leyenda"><span><i></i>Ventas reales</span><span><i class="p"></i>Pronóstico</span></div><div class="chart" id="chart"></div></div>
  <div class="tarj ia c4"><h3>Resumen del día <span class="sello-ia">IA</span></h3><ul>
    <li>${ic('flame')}<span><b>Adelanta la hornada de las 14:00.</b> El rosa de agua se agota 40 min antes de lo previsto en Gaspar.</span></li>
    <li>${ic('box')}<span><b>Harina para 4 días.</b> Dejé lista la orden de compra de 60 qq para tu aprobación.</span></li>
    <li>${ic('inbox')}<span><b>1 reclamo necesita a una persona.</b> Cobro duplicado de Luis Torres, $12,30.</span></li>
    <li>${ic('mega')}<span><b>La croissant cae 35 %.</b> Sugiero cerrar la campaña el domingo con un 2×1.</span></li></ul>
    <button class="btn chico" data-pv="produccion" style="align-self:flex-start;margin-top:auto">Ver plan de producción</button></div>
  <div class="tarj c8"><h3>Pedidos activos <button class="mini" data-pv="pedidos">Ver todos</button></h3><div class="tabla-x"><table><thead><tr><th>Pedido</th><th>Cliente</th><th>Entrega</th><th class="n">Total</th><th>Estado</th><th></th></tr></thead><tbody>${act.slice(0,5).map(filaMini).join('')}</tbody></table></div></div>
  <div class="tarj c4"><h3>Ventas por canal <small>Hoy</small></h3>${[['WhatsApp',46,''],['Local',31,'a'],['Web',14,'g'],['Apps delivery',9,'r']].map(c=>`<div class="hbar"><span>${c[0]}</span><div class="barra ${c[2]}" style="width:${c[1]/46*100}%"></div><b class="num">${c[1]} %</b></div>`).join('')}
    <p class="sub" style="margin-top:6px">Los pedidos por WhatsApp y web los atiende el asistente; el local y las apps entran por caja.</p></div>`;
 },
 pedidos(){
  const fs=['Todos','Recibido','En preparación','En camino','Entregado'],l=pedidos.filter(o=>pedF==='Todos'||ESTADOS[o.estado]===pedF);
  return `<div class="tarj c12"><h3>Pedidos de hoy <small>${pedidos.length} en esta vista de ejemplo</small></h3>
   <div class="tabsp">${fs.map(f=>`<button aria-pressed="${f===pedF}" data-pf="${f}">${f}${f!=='Todos'?` · ${pedidos.filter(o=>ESTADOS[o.estado]===f).length}`:''}</button>`).join('')}</div>
   <div class="tabla-x"><table><thead><tr><th>Pedido</th><th>Cliente y detalle</th><th>Canal</th><th>Entrega</th><th>Pago</th><th class="n">Total</th><th>Estado</th><th></th></tr></thead><tbody>${l.map(filaPed).join('')||'<tr><td colspan="8" class="muted">No hay pedidos en este estado.</td></tr>'}</tbody></table></div></div>`;
 },
 produccion(){
  return `<div class="tarj c8"><h3>Plan de horneado para mañana <span class="sello-ia">IA</span></h3><p class="sub">Cantidades sugeridas según día de la semana, quincena, clima, pedidos agendados y lo que sobró hoy.</p>
   <div class="tabla-x"><table><thead><tr><th>Producto</th><th class="n">Hornear</th><th style="width:28%"></th><th>vs. promedio</th><th>Motivo</th></tr></thead><tbody>${plan.map(r=>`<tr><td><b>${r[0]}</b></td><td class="n">${r[1].toLocaleString('es-EC')}</td><td><div class="barra" style="width:${r[1]/2930*100}%"></div></td><td><span class="pill ${r[4]}">${r[2]}</span></td><td class="muted">${r[3]}</td></tr>`).join('')}</tbody></table></div>
   <div class="ctl"><button class="btn chico" id="envPlan">Enviar plan a producción</button><span class="muted" style="font-size:.84rem" id="envPlanT">Se envía automáticamente a las 04:00 si nadie lo cambia.</span></div></div>
  <div class="tarj c4"><h3>Hornadas de hoy <small>8 locales</small></h3><div class="hornadas" style="grid-template-columns:1fr">
    <div class="hornada"><span class="pill ok" style="justify-self:start">Completada</span><b>06:00</b><span class="muted">4.240 unidades · 3,2 % sin vender</span></div>
    <div class="hornada"><span class="pill ok" style="justify-self:start">Completada</span><b>10:00</b><span class="muted">2.730 unidades · 4,4 % sin vender</span></div>
    <div class="hornada"><span class="pill av" style="justify-self:start">En horno</span><b>14:00</b><span class="muted">2.710 unidades · la IA sugiere +120 de rosa de agua</span></div></div></div>
  <div class="tarj c12"><h3>Demanda de pan <small>Real y pronóstico</small></h3><div class="chart" id="chart"></div></div>`;
 },
 inventario(){
  return `<div class="tarj c12"><h3>Insumos <small>Bodega central</small></h3><div class="tabla-x"><table><thead><tr><th>Insumo</th><th class="n">Stock</th><th style="width:26%">Nivel</th><th class="n">Cobertura</th><th>Estado</th><th></th></tr></thead><tbody>${insumos.map(r=>`<tr><td><b>${r[0]}</b></td><td class="n">${r[2]} ${r[1]}</td><td><div style="background:#F0E6D5;border-radius:4px"><div class="barra ${r[5]==='al'?'r':r[5]==='av'?'a':'g'}" style="width:${r[2]/r[3]*100}%;border-radius:4px"></div></div></td><td class="n">${r[4]} días</td><td><span class="pill ${r[5]}">${r[5]==='al'?'Pedir hoy':r[5]==='av'?'Pedir pronto':'Suficiente'}</span></td><td>${r[5]!=='ok'?`<button class="mini p" data-oc="${r[0]}">Aprobar orden de compra</button>`:''}</td></tr>`).join('')}</tbody></table></div>
   <p class="sub">La cobertura se calcula con el plan de horneado de los próximos 7 días, no con el promedio histórico.</p></div>`;
 },
 conversaciones(){
  const c=convs.find(x=>x.id===convSel)||convs[0];
  return `<div class="tarj c12 inbox"><div class="lista">${convs.map(x=>`<button class="conv" aria-pressed="${x.id===c.id}" data-conv="${x.id}"><span class="avatar" style="background:${x.k==='al'?'var(--rojo-cl)':'var(--crema)'}">${x.q.replace('@','').slice(0,2).toUpperCase()}</span><span style="min-width:0"><b>${esc(x.q)}<time>${x.t}</time></b><span>${esc(x.prev)}</span><span class="pill ${x.k}" style="margin-top:5px">${x.tag}</span></span></button>`).join('')}</div>
   <div class="hilo"><div class="cabh"><div><b>${esc(c.q)}</b><br><span class="muted" style="font-size:.84rem">${c.canal} · ${c.t}</span></div><div class="ctl"><span class="pill ${c.k}">${c.tag}</span><button class="mini" data-tomar>Tomar conversación</button></div></div>
   <div class="resum"><span class="sello-ia">IA</span> ${esc(c.res)}</div>
   <div class="ms">${c.ms.map(m=>`<div class="m ${m[0]}">${esc(m[1])}</div>`).join('')}</div>
   <form class="resp" id="respForm"><input id="respIn" type="text" placeholder="Responder como agente…" aria-label="Responder"><button class="mini p" type="submit">Enviar</button></form></div></div>`;
 },
 marketing(){
  const cal=[['Lun 23',[['ig','Reel: horno 6 am']]],['Mar 24',[['wa','Estado: promo yuca']]],['Mié 25',[['tk','¿Cuál prefieres?'],['fb','Coffee breaks']]],['Jue 26',[['ig','Carrusel de Navidad']]],['Vie 27',[['wa','Difusión fin de semana'],['ig','Historia: caja desayuno']]],['Sáb 28',[['tk','Detrás del mostrador']]],['Dom 29',[['ig','Navidad: cajas de regalo'],['fb','Navidad: cajas de regalo']]]];
  return `<div class="tarj c7"><h3>Generador de publicaciones <span class="sello-ia">IA</span></h3>
   <div class="ctl"><select id="pProd" aria-label="Producto">${P.map(p=>`<option value="${p.id}">${p.n}</option>`).join('')}</select><select id="pRed" aria-label="Red social"><option>Instagram</option><option>TikTok</option><option>Facebook</option></select><button class="mini p" id="pGen">Otra versión</button></div>
   <div class="postbox"><img id="postImg" src="img/pinllo.jpg" alt=""><div class="post" id="post"></div></div>
   <div class="ctl"><button class="btn chico" id="pProg">Programar publicación</button><span class="muted" style="font-size:.84rem" id="pProgT">Mejor horario según tu audiencia: hoy 18:30.</span></div></div>
  <div class="tarj c5"><h3>Campaña de Navidad</h3><p class="sub">1 – 24 dic · panes y pastelería de temporada</p>
   ${[['Unidades de temporada','18.420','+22 % vs. 2025'],['Pedidos por WhatsApp','3.106','71 % atendidos por la IA'],['Clientes nuevos','842','27 % ya repitió compra']].map(k=>`<div class="fila"><div class="cu"><span>${k[0]}</span><b style="font-family:var(--display);font-weight:800;font-size:2.2rem">${k[1]}</b></div><span class="pill ok">${k[2]}</span></div>`).join('')}</div>
  <div class="tarj c12"><h3>Calendario de la próxima semana <small>9 publicaciones programadas</small></h3><div class="cal">${cal.map(d=>`<div><b>${d[0]}</b>${d[1].map(p=>`<span class="${p[0]}">${p[1]}</span>`).join('')}</div>`).join('')}</div></div>`;
 },
 resenas(){
  return `<div class="tarj kpi c4"><span class="l">Calificación promedio</span><span class="v num">4,6</span><span class="d">+0,3 en 90 días</span></div>
  <div class="tarj kpi c4"><span class="l">Reseñas respondidas</span><span class="v num">96 %</span><span class="d">antes: 18 %</span></div>
  <div class="tarj kpi c4"><span class="l">Tiempo de respuesta</span><span class="v num">2 h</span><span class="d">con aprobación humana</span></div>
  ${resenas.map((r,i)=>`<div class="tarj c12"><div class="resena"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><b>${r.a}</b><span class="muted" style="font-size:.84rem">${r.f}</span></div><span class="est">${'★'.repeat(r.e)}${'☆'.repeat(5-r.e)}</span><p style="margin-top:6px">«${r.t}»</p>
    <div class="borrador"><span class="sello-ia">IA</span> <span id="bor${i}">${esc(r.r)}</span></div></div><div class="ctl">${r.ok?'<span class="pill ok">Publicada</span>':`<button class="btn chico" data-res="${i}">Aprobar y publicar</button><button class="mini" data-edit="${i}">Editar</button><span class="pill av">Pendiente de aprobación</span>`}</div></div>`).join('')}`;
 },
 autos(){
  return `<div class="tarj c12"><h3>Automatizaciones <small>${autos.filter(a=>a[2]).length} activas</small></h3><p class="sub">Cada regla dice cuándo actúa la IA y qué hace. Se pueden apagar una por una.</p>
   ${autos.map((a,i)=>`<div class="fila"><div class="cu"><b>Cuando: ${a[0]}</b><span>${a[1]}</span></div><span class="muted num" style="font-size:.82rem;white-space:nowrap">${a[3]?a[3]+' veces esta semana':'—'}</span><label class="sw" aria-label="Activar: ${a[0]}"><input type="checkbox" id="auto${i}" data-auto="${i}" ${a[2]?'checked':''}><span></span></label></div>`).join('')}</div>`;
 }
};
const AFTER={};
function pintarPanel(){
  STOP();const n=$('.notif');if(n)n.remove();
  $('#ptit').textContent=NAV.find(n=>n[0]===pv)[1];pnavBadges();$('#vista').innerHTML=VISTAS[pv]();
  if($('#chart'))grafico();if(pv==='marketing')post();if(AFTER[pv])AFTER[pv]();tabbar();tablasMovil();window.scrollTo(0,0);
}
function post(){const p=byId($('#pProd').value),t=plantillas[$('#pRed').value];$('#post').textContent=t[postV%t.length](p);$('#postImg').src=p.img;}
$('#vista').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.pv){pv=b.dataset.pv;pintarPanel();}
  if(b.dataset.av){const o=pedidos.find(p=>p.id===+b.dataset.av);o.estado++;pintarPanel();toast(`Pedido #${o.id}: ${estTxt(o)}. Cliente notificado por WhatsApp`);}
  if(b.dataset.pf){pedF=b.dataset.pf;pintarPanel();}
  if(b.dataset.conv){convSel=b.dataset.conv;pintarPanel();}
  if('tomar' in b.dataset){const c=convs.find(x=>x.id===convSel)||convs[0];c.tag='Atendida por ti';c.k='az';pintarPanel();toast('Conversación asignada a ti. La IA deja de responder');}
  if(b.dataset.edit){const el=$('#bor'+b.dataset.edit);if(el.isContentEditable){resenas[+b.dataset.edit].r=el.textContent.trim();el.contentEditable='false';b.textContent='Editar';toast('Respuesta guardada');}else{el.contentEditable='true';el.focus();b.textContent='Guardar';}}
  if(b.dataset.res){resenas[+b.dataset.res].ok=true;pintarPanel();toast('Respuesta publicada');}
  if(b.dataset.oc){toast(`Orden de compra de ${b.dataset.oc.toLowerCase()} enviada al proveedor`);b.remove();}
  if(b.id==='pGen'){postV++;post();}
  if(b.id==='pProg'){$('#pProgT').textContent='Programada para hoy 18:30.';toast('Publicación programada');}
  if(b.id==='envPlan'){$('#envPlanT').textContent='Plan enviado a producción a las '+hhmm()+'.';toast('Plan enviado a producción');}
});
$('#vista').addEventListener('submit',e=>{
  if(e.target.id!=='respForm')return;e.preventDefault();const t=$('#respIn').value.trim();if(!t)return;
  const c=convs.find(x=>x.id===convSel)||convs[0];c.ms.push(['bot',t]);c.prev=t;c.tag='Atendida por ti';c.k='az';pintarPanel();toast('Mensaje enviado al cliente');
});
$('#plocal').oninput=e=>toast('Mostrando: '+e.target.value);
$('.ptop .icbtn').onclick=()=>{
  let n=$('.notif');if(n){n.remove();return;}
  n=document.createElement('div');n.className='notif';
  n.innerHTML=[['pedidos','Pedidos nuevos',pedidos.filter(p=>p.estado===0).length+' por aceptar'],['inventario','Harina para 4 días','Orden de compra de 120 qq lista para aprobar'],['conversaciones','Reclamo derivado','Luis Torres · cobro duplicado'],['resenas','Reseñas por aprobar',resenas.filter(r=>!r.ok).length+' respuestas redactadas']].map(x=>`<button data-go="${x[0]}"><b>${x[1]}</b><span>${x[2]}</span></button>`).join('');
  n.onclick=ev=>{const b=ev.target.closest('[data-go]');if(b){pv=b.dataset.go;n.remove();pintarPanel();}};
  $('.ptop').append(n);
};
$('#vista').addEventListener('input',e=>{
  if(e.target.id==='pProd'||e.target.id==='pRed'){postV=0;post();}
  if(e.target.dataset.auto){autos[+e.target.dataset.auto][2]=e.target.checked?1:0;}
});

/* ================= Vistas ================= */
function vista(v){
  $('#sitio').hidden=v!=='sitio';$('#panel').hidden=v!=='panel';cerrar();STOP();
  $('.demo').hidden=v==='panel';
  if(v==='panel')pintarPanel();else ruta();window.scrollTo(0,0);
}
$('#demoBtn').onclick=()=>vista($('#panel').hidden?'panel':'sitio');
$('#pfecha').textContent=new Date().toLocaleDateString('es-EC',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
(function(){const h=new Date().getHours();$('#estadoHorno').textContent=h<6?'Primera hornada a las 06:00':h<10?'Hornada de las 06:00 recién salida':h<14?'Hornada de las 10:00 recién salida':h<20?'Hornada de las 14:00 recién salida':'Pide ahora y recibe con la primera hornada';})();

/* carrusel */
let carI=0;function car(){const c=$$('.cc'),t=$('#carTrack'),w=c[0].offsetWidth+40;t.style.transform=`translateX(${($('#car').offsetWidth-c[0].offsetWidth)/2-carI*w}px)`;c.forEach((x,i)=>x.classList.toggle('act',i===carI));}
$('#carNext').onclick=()=>{carI=(carI+1)%$$('.cc').length;car();};$('#carPrev').onclick=()=>{carI=(carI-1+$$('.cc').length)%$$('.cc').length;car();};addEventListener('resize',car);
/* ================= Páginas ================= */
const PAGS=['inicio','menu','temporada','empresas','locales','nosotros','entregas','ayuda','cuenta','trabajo','legal'];
const ALIAS={productos:'menu',entrega:'entregas',rastreo:'entregas',faq:'ayuda',contacto:'ayuda',privacidad:'legal',terminos:'legal'};
function ruta(){
  const sub=location.hash.slice(1);let h=ALIAS[sub]||sub;if(!PAGS.includes(h))h='inicio';
  $$('[data-page]').forEach(s=>s.hidden=s.dataset.page!==h);
  $$('#nvNav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+h));
  $('#nvNav').classList.remove('abre');$('#menuBtn').setAttribute('aria-expanded','false');
  if(h==='inicio')car();if(h==='cuenta')pintarCuenta();if(h==='locales')selLocal(Math.max(0,locSel));
  const el=sub!==h&&document.getElementById(sub);
  if(el&&!el.hidden)el.scrollIntoView();else window.scrollTo(0,0);
}
function ir(p){if(location.hash==='#'+p)ruta();else location.hash=p;}
addEventListener('hashchange',()=>{if(!$('#sitio').hidden)ruta();});
$('#menuBtn').onclick=()=>{const a=$('#nvNav').classList.toggle('abre');$('#menuBtn').setAttribute('aria-expanded',a);};
$('#arriba').onclick=()=>window.scrollTo({top:0,behavior:'smooth'});

/* ---- Cuenta ---- */
let cuenta=null;
function pintarCuenta(){
  const B=$('#cuentaBox');
  if(!cuenta){
    $('#ctaTit').textContent='Ingresa a tu cuenta';$('#ctaSub').textContent='Con tu número de WhatsApp. Sin contraseñas.';
    B.innerHTML=`<form class="frm" id="logForm" style="max-width:440px;margin:0 auto"><label class="campo" for="lgNom">Nombre y apellido<input id="lgNom" type="text" required autocomplete="name"></label>
     <label class="campo" for="lgTel">Celular (WhatsApp)<input id="lgTel" type="tel" required placeholder="09 9999 9999" autocomplete="tel"></label>
     <button class="bt" type="submit">Ingresar</button><p style="font-size:.8rem;color:#8a776b">Te enviamos un código por WhatsApp para confirmar que eres tú.</p></form>`;
    return;
  }
  const mios=pedidos.filter(o=>o.nuevo),n=Math.min(10,3+mios.length);
  $('#ctaTit').textContent='Hola, '+cuenta.nombre.split(' ')[0];$('#ctaSub').textContent='Aquí están tus pedidos y tus beneficios del Club Ambato.';
  B.innerHTML=`<div class="cta-grid"><div class="perfil"><span class="av2">${esc(cuenta.nombre[0].toUpperCase())}</span><div><h3>${esc(cuenta.nombre)}</h3><span style="font-size:.86rem;color:#6d5a4f">${esc(cuenta.tel)}</span></div>
     <div><b style="color:var(--marron);font-size:.9rem">Club Ambato · ${n} de 10 compras</b><div class="sellos2" style="margin-top:8px">${Array.from({length:10},(_,i)=>`<i class="${i<n?'on':''}">${i<n?'✓':''}</i>`).join('')}</div>
     <p style="font-size:.82rem;color:#6d5a4f;margin-top:8px">${n>=10?'¡Tienes un pan gratis en tu próximo pedido!':`Te faltan ${10-n} para tu pan gratis.`}</p></div>
     <button class="bt out" id="logOut" style="justify-self:start">Cerrar sesión</button></div>
    <div><h2 style="font-size:1.6rem;margin-bottom:16px">Mis pedidos</h2><div class="hist">${mios.length?mios.map(o=>`<div class="h"><div class="l1"><b>Pedido #${o.id} · ${usd(o.total)}</b><span class="pill ${estPill[o.estado]}">${estTxt(o)}</span></div><span>${esc(o.txt)}</span><span style="color:#8a776b">${o.modo} · ${esc(o.dest)} · ${o.hora}</span>
      <div class="acc"><button class="bt out" data-rast="${o.id}">Rastrear</button><button class="bt" data-rep="${o.id}">Repetir pedido</button></div></div>`).join('')
      :`<div class="h"><span>Todavía no tienes pedidos en esta cuenta.</span><div class="acc"><a class="bt" href="#menu">Ver el menú</a></div></div>`}</div></div></div>`;
}
$('#cuentaBox').addEventListener('submit',e=>{e.preventDefault();cuenta={nombre:$('#lgNom').value.trim(),tel:$('#lgTel').value.trim()};ck.nombre=cuenta.nombre;ck.tel=cuenta.tel;toast('Sesión iniciada');pintarCuenta();});
$('#cuentaBox').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='logOut'){cuenta=null;pintarCuenta();toast('Sesión cerrada');}
  if(b.dataset.rast){ir('entregas');rastrear(b.dataset.rast);setTimeout(()=>$('#rastreo').scrollIntoView({block:'center'}),80);}
  if(b.dataset.rep){const o=pedidos.find(p=>p.id===+b.dataset.rep);Object.entries(o.items||{}).forEach(([id,q])=>agregar(id,q,true));abrir(0);}
});

/* ---- Contacto y trabajo ---- */
$('#contForm').addEventListener('submit',e=>{
  e.preventDefault();const nom=$('#ctNom').value.trim(),mot=$('#ctMot').value,msg=$('#ctMsg').value.trim(),rec=mot==='Reclamo';
  convs.unshift({id:'c'+Date.now(),q:nom,canal:'Web',t:hhmm(),tag:rec?'Derivado a persona':'Consulta',k:rec?'al':'av',prev:msg,res:`${mot} recibido desde el formulario web. Contacto: ${$('#ctTel').value.trim()}.${rec?' Requiere atención de una persona.':''}`,ms:[['yo',msg],['bot',`Hola, ${nom.split(' ')[0]}. Recibimos tu mensaje y ya lo está revisando el equipo. Te respondemos en breve.`]]});
  pnavBadges();$('#ctOk').hidden=false;$('#ctOk').textContent=`Gracias, ${nom.split(' ')[0]}. Recibimos tu mensaje y te respondemos hoy mismo.`;e.target.reset();
});
const VACS=[['Panadero/a de madrugada','Matriz Brasil','Turno 03:30 – 11:30','Experiencia en amasado y horno. Te enseñamos la receta de rosa de agua.'],['Atención al cliente','Local Gaspar','Turnos rotativos','Trato amable, manejo de caja y ganas de madrugar.'],['Repartidor/a con moto','Quito norte','Medio tiempo o completo','Moto propia y licencia tipo A. Pago por entrega más fijo.']];
$('#vacs').innerHTML=VACS.map((v,i)=>`<div class="vac"><div class="l1"><b>${v[0]}</b><span class="pill ne">${v[1]}</span></div><span>${v[2]}</span><span>${v[3]}</span><button class="lk" data-vac="${i}">Postularme a esta vacante</button></div>`).join('');
$('#tbVac').innerHTML=VACS.map(v=>`<option>${v[0]}</option>`).join('');
$('#vacs').addEventListener('click',e=>{const b=e.target.closest('[data-vac]');if(b){$('#tbVac').selectedIndex=+b.dataset.vac;$('#tbNom').focus();}});
$('#trabForm').addEventListener('submit',e=>{e.preventDefault();$('#tbOk').hidden=false;$('#tbOk').textContent=`Gracias, ${$('#tbNom').value.trim().split(' ')[0]}. Recibimos tu postulación a «${$('#tbVac').value}». Te escribimos por WhatsApp si avanzas.`;e.target.reset();});

pintarFiltros();pintarGrid();refrescar();ruta();pintarLocales();cotizar();
