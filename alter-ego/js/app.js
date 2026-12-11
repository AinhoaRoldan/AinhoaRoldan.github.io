/* ALTER EGO · comportamiento común de la web */
(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var L=document.getElementById("lienzo");
var body=document.body.className.replace("p-","").trim();
/* ---------- escala del lienzo ---------- */
function fit(){var s=Math.min(innerWidth/1440,innerHeight/1024);L.style.transform="scale("+s+")";L.style.left=((innerWidth-1440*s)/2)+"px";L.style.top=((innerHeight-1024*s)/2)+"px"}
addEventListener("resize",fit);fit();
/* ---------- utilidades ---------- */
var nf=new Intl.NumberFormat("es-ES",{minimumFractionDigits:2,maximumFractionDigits:2});
function eur(v){return nf.format(v)+" €"}
function store(k,v){if(v===undefined){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}localStorage.setItem(k,JSON.stringify(v))}
function setT(el,text,mode){ /* cambia texto manteniendo alineación: c centrado, r derecha */
  if(!el)return;
  if(mode&&!el.dataset.fix&&getComputedStyle(el).transform==="none"){var l=el.offsetLeft,w=el.offsetWidth;
    if(mode==="c"){el.style.left=(l+w/2)+"px";el.style.transform="translateX(-50%)"}
    else if(mode==="r"){el.style.left=(l+w)+"px";el.style.transform="translateX(-100%)"}
    el.dataset.fix="1"}
  el.textContent=text}
function txs(sel){return $$(sel+" .tx")}
var aviso=document.createElement("div");aviso.className="aviso";L.appendChild(aviso);var tav;
function toast(m){aviso.textContent=m;aviso.classList.add("ver");clearTimeout(tav);tav=setTimeout(function(){aviso.classList.remove("ver")},2400)}
var mf=document.createElement("div");mf.className="modal-fondo";mf.innerHTML='<div class="modal"><h2 id="m-t"></h2><div id="m-c"></div><button type="button" id="m-b">ACEPTAR</button></div>';L.appendChild(mf);
function modal(t,lines,extra){$("#m-t").textContent=t;$("#m-c").innerHTML=lines.map(function(x){return '<p'+(x.cod?' class="codigo"':'')+'>'+(x.t||x)+'</p>'}).join("");mf.classList.add("abierto")}
$("#m-b").onclick=function(){mf.classList.remove("abierto")};mf.onclick=function(e){if(e.target===mf)mf.classList.remove("abierto")};
/* ---------- carrito ---------- */
var CATALOGO=[["Camiseta Akatsuki",29.95],["Kunai Naruto",12.95],["Botas ninja",44.90],["Banda Konoha",9.95],["Pergamino de jutsus",14.50],["Kunai Naruto (pack 3)",32.90],["Capa Akatsuki",39.90],["Katana de Sasuke",59.90],["Sandalias shinobi",27.50]];
function cart(){var c=store("ae_cart");if(!c){c=[{sku:"Camiseta Akatsuki",name:"Camiseta Akatsuki",price:29.95,q:1},{sku:"Katana de Sasuke",name:"Katana de Sasuke",price:59.90,q:1},{sku:"Botas ninja",name:"Botas ninja",price:44.90,q:2}];store("ae_cart",c)}return c}
function addItem(name,price,n){var c=cart(),f=c.filter(function(i){return i.sku===name})[0];if(f)f.q+=(n||1);else c.push({sku:name,name:name,price:price,q:n||1});store("ae_cart",c)}
function delItem(name){var c=cart(),f=c.filter(function(i){return i.sku===name})[0];if(!f)return false;f.q--;c=c.filter(function(i){return i.q>0});store("ae_cart",c);return true}
function total(){return cart().reduce(function(s,i){return s+i.price*i.q},0)}
function cupon(){var c=store("ae_cupon");return c&&c.t>0?c:null}
function totalFinal(){var c=cupon();return c?total()*(1-c.t/100):total()}
function qty(name){var f=cart().filter(function(i){return i.sku===name})[0];return f?f.q:0}
/* ---------- acciones ---------- */
var A={};
A["menu-aj"]=function(){var m=$("#menu-aj");if(m)m.classList.toggle("abierto")};
A.login=function(){var u=$("#in-usuario"),c=$("#in-clave");if(!u.value.trim()||!c.value){toast("ESCRIBE TU USUARIO Y TU CONTRASEÑA");return}store("ae_user",u.value.trim());location.href="portal.html"};
A.olvide=function(){modal("RECUPERAR CONTRASEÑA",["Escríbenos a soporte@alterego.es","y el gremio te enviará una nueva clave."])};
A.buscar=function(){var q=($("#in-q")||{}).value||"";location.href="articulos_busqueda.html?q="+encodeURIComponent(q.trim())};
A.check=function(el){var g=el.closest(".g");var svg=$("svg",g);var tic=$(".tic",g);
  var box=$("div",g);if(!tic){tic=document.createElement("span");tic.className="tic tx";tic.textContent="✓";var cs=getComputedStyle(box);tic.style.cssText="position:absolute;left:"+(parseFloat(cs.left)+2)+"px;top:"+(parseFloat(cs.top)-4)+"px;font:700 16px/16px Cinzel,serif;color:#2A1606;display:none";g.appendChild(tic);g.dataset.on=svg?"1":"0"}
  var on=g.dataset.on==="1";on=!on;g.dataset.on=on?"1":"0";if(svg)svg.style.display=on?"":"none";tic.style.display=(on&&!svg)?"block":"none"};
/* artículos de búsqueda */
A.add=function(el){var i=+el.dataset.i,p=CATALOGO[i];addItem(p[0],p[1]);badge(i);toast("AÑADIDO A LA CESTA · "+p[0].toUpperCase())};
A.del=function(el){var i=+el.dataset.i,p=CATALOGO[i];if(delItem(p[0]))toast("QUITADO DE LA CESTA · "+p[0].toUpperCase());else toast("ESE ARTÍCULO NO ESTÁ EN LA CESTA");badge(i)};
function badge(i){var id="b"+i,b=document.getElementById(id);var q=qty(CATALOGO[i][0]);if(!b){b=document.createElement("div");b.id=id;b.className="insignia";var r=Math.floor(i/3),c=i%3;b.style.left=(285+c*310+226)+"px";b.style.top=(294+r*186-10)+"px";L.appendChild(b)}b.textContent=q;b.style.display=q?"block":"none"}
/* cesta */
var off=0; /* primera fila visible de la cesta (la pantalla tiene 3 filas) */
function pager(c){var mx=Math.max(0,c.length-3),p=document.getElementById("pager-cesta");
  if(!p){p=document.createElement("div");p.id="pager-cesta";p.style.cssText="position:absolute;left:272px;top:350px;width:80px;display:none;flex-direction:column;align-items:center;gap:10px;z-index:60;font:700 11px/1.3 Cinzel,serif;letter-spacing:.08em;color:#F6E27A;text-align:center";
    var mk=function(t,d,lab){var b=document.createElement("button");b.type="button";b.textContent=t;b.setAttribute("aria-label",lab);b.style.cssText="width:46px;height:46px;cursor:pointer;background:linear-gradient(#F6E27A,#C9A227);border:1px solid #3A2A08;color:#150F03;font:800 18px Cinzel,serif";b.onclick=function(){off=Math.max(0,Math.min(Math.max(0,cart().length-3),off+d));pintaCesta()};return b};
    var lb=document.createElement("span");lb.id="pager-n";p.appendChild(mk("▲",-1,"Artículos anteriores"));p.appendChild(lb);p.appendChild(mk("▼",1,"Artículos siguientes"));L.appendChild(p)}
  p.style.display=mx?"flex":"none";document.getElementById("pager-n").textContent=(off+1)+"–"+Math.min(off+3,c.length)+" DE "+c.length}
/* icono de cada fila según el artículo (el diseño trae uno fijo por fila) */
var ICO={camiseta:"M-24 -22 L-10 -28 Q0 -20 10 -28 L24 -22 L18 -4 L18 26 L-18 26 L-18 -4Z",espada:"M-26 26 L-14 14 M-22 8 L-8 22 M-14 8 L18 -26 L26 -28 L24 -20 L-8 14Z",bota:"M-16 -28 H6 V8 L26 16 V28 H-16Z M-16 18 H26",otro:"M0 -26 L22 0 L0 26 L-22 0Z M0 -12 L10 0 L0 12 L-10 0Z"};
function icono(name){return /camiseta|capa|peto/i.test(name)?ICO.camiseta:/katana|kunai|espada/i.test(name)?ICO.espada:/bota|sandalia|zapato/i.test(name)?ICO.bota:ICO.otro}
function pintaCesta(){var c=cart();off=Math.min(off,Math.max(0,c.length-3));pager(c);[1,2,3].forEach(function(n){var it=c[n-1+off],pr=txs("#Producto-"+n),pp=txs("#Precio-"+n);var fila=$("#Fila-"+n);var ip=$("#Producto-"+n+" svg path");if(ip&&it)ip.setAttribute("d",icono(it.name));
  if(it){var w=it.name.split(" ");var l1=w.shift(),l2=(w.join(" ")||"")+(it.q>1?" ×"+it.q:"");if(!w.length&&it.q>1)l2="×"+it.q;setT(pr[0],l1);setT(pr[1],l2);setT(pp[1],eur(it.price*it.q),"c");fila.style.opacity=1}
  else{setT(pr[0],"—");setT(pr[1],"");setT(pp[1],eur(0),"c");fila.style.opacity=.4}});
  setT(txs("#Precio-Total")[1],eur(total()),"r")}
A["cesta-add"]=function(el){var it=cart()[el.dataset.n-1+off];if(!it){toast("ESTA FILA ESTÁ VACÍA · AÑADE ARTÍCULOS DESDE EL BUSCADOR");return}addItem(it.sku,it.price);pintaCesta()};
A["cesta-del"]=function(el){var it=cart()[el.dataset.n-1+off];if(!it)return;delItem(it.sku);pintaCesta()};
/* pagar */
A.pagar=function(){var m=$("#in-metodo").value,d=$("#in-direccion").value.trim();
  if(!m){toast("ELIGE UN MÉTODO DE PAGO");return}if(!d){toast("ESCRIBE TU DIRECCIÓN O PUNTO DE RECOGIDA");return}
  if(!cart().length){toast("TU CESTA ESTÁ VACÍA");return}
  var o=store("ae_orders")||[];o.unshift({n:"AE-"+(1000+Math.floor(Math.random()*9000)),f:new Date().toLocaleDateString("es-ES"),t:totalFinal(),items:cart()});store("ae_orders",o);store("ae_ultimo",o[0]);store("ae_cart",[]);store("ae_cupon",null);location.href="pagado.html"};
/* cupones */
var pct=[0,0,0];
function pintaCup(){[1,2,3].forEach(function(n){setT(txs("#Rebaja-"+n)[0],pct[n-1]+" % REBAJA","c")});var t=Math.min(50,pct.reduce(function(a,b){return a+b},0));setT(txs("#Total-Cupon")[1],t+" %","c")}
A["cup-add"]=function(el){var n=el.dataset.n-1;if(pct[n]>=30){toast("MÁXIMO 30 % POR ARTÍCULO");return}pct[n]+=5;pintaCup()};
A["cup-del"]=function(el){var n=el.dataset.n-1;if(pct[n]>0)pct[n]-=5;pintaCup()};
A.generar=function(){var t=Math.min(50,pct.reduce(function(a,b){return a+b},0));if(!t){toast("AÑADE UN % DE REBAJA A ALGÚN ARTÍCULO");return}
  var code="AE-"+Math.random().toString(36).slice(2,7).toUpperCase()+"-"+t;store("ae_cupon",{code:code,t:t});modal("CUPÓN GENERADO",[{t:code,cod:1},"Descuento de "+t+" % en tu próxima compra."])};
/* ayuda */
var FAQ=[["¿Cómo puedo devolver un pedido?","Tienes 14 días desde la entrega. Indícalo en el formulario y te enviaremos la etiqueta de devolución."],["¿Cuánto tarda en llegar mi envío?","Entre 10 y 15 días laborables desde la confirmación del pago."],["¿Puedo cambiar un artículo?","Sí, dentro de los 14 días posteriores a la entrega, si está sin usar."],["¿Cómo uso un cupón de descuento?","Genera tu cupón en el formulario y escribe el código al pagar."],["¿Qué hago si el producto llega dañado?","Envíanos una foto desde el formulario y lo reponemos sin coste."]];
A.faq=function(el){var f=FAQ[el.dataset.n-1];modal(f[0].toUpperCase(),[f[1]])};
A.contacto=function(){modal("CONTACTO",["soporte@alterego.es","900 123 456 · L–V de 10:00 a 20:00","C/ Cuchilleros, 8 · Madrid"])};
A.pedido=function(el){var o=(store("ae_orders")||[])[el.dataset.n-1];if(!o){modal("SIN PEDIDO",["Todavía no hay ningún pedido en esta fila.","Cuando hagas una compra aparecerá aquí."]);return}modal("PEDIDO "+o.n,[o.f+" · "+eur(o.t)].concat(o.items.map(function(i){return i.q+" × "+i.name})))};
function pintaPedidos(){var o=store("ae_orders")||[];[1,2,3].forEach(function(n){var t=txs("#Historial-"+n);if(t.length<2)return;if(o[n-1]){setT(t[0],"Pedido "+o[n-1].n);setT(t[1],o[n-1].f+" · "+eur(o[n-1].t))}else if(n===1){setT(t[0],"Aún no tienes pedidos");setT(t[1],"Tu primera compra aparecerá aquí")}else{setT(t[0],"—");setT(t[1],"")}})}
/* almacén / categorías */
A["alm-add"]=function(){modal("NUEVO ARTÍCULO",["El artículo se ha registrado en el almacén","(pendiente de localización y stock)."])};
A["cat-add"]=function(){modal("NUEVA CATEGORÍA",["Categoría creada. Ya puedes asignarle artículos."])};
/* artículo */
var TAM=[["12 cm",7.95],["15 cm",9.95],["18 cm",12.95],["22 cm",15.95]],tam=2,foto=0;
function pintaTam(){setT(txs("#Ficha-Tecnica")[1],TAM[tam][0]);var pr=txs("#Precio");setT(pr[1],eur(TAM[tam][1]),"r");var s=$("#sel-tam");if(!s){s=document.createElement("div");s.id="sel-tam";s.style.cssText="position:absolute;top:450px;width:112px;height:36px;border:2.5px solid #C9A227;border-radius:5px;background:rgba(251,239,200,.0);pointer-events:none;box-sizing:border-box";L.appendChild(s)}s.style.left=(674+tam*120)+"px"}
A.tam=function(el){tam=+el.dataset.i;pintaTam()};
A.foto=function(){foto=(foto+1)%3;var f=$("#Foto-Producto");f.style.filter=["none","hue-rotate(25deg) brightness(1.15)","hue-rotate(-35deg) brightness(.9)"][foto];toast("FOTO "+(foto+1)+" DE 3")};
A.addart=function(){var n="Kunai Naruto "+TAM[tam][0];addItem(n,TAM[tam][1]);toast("AÑADIDO A LA CESTA · "+n.toUpperCase())};
A.util=function(){toast("¡GRACIAS POR TU OPINIÓN!")};
/* diseña tu cosplay */
var ARM=[["Casco de acero",49.9],["Espada larga",79.9],["Capa de mago",54],["Pantalón de cuero",39.9],["Botas de viaje",44.9],["Peto de armadura",89]],eq={};
function precioDis(){var t=0;Object.keys(eq).forEach(function(k){if(eq[k])t+=ARM[k][1]});var el=$$(".tx",L).filter(function(e){return /^\d{3},\d\d €$/.test(e.textContent)})[0];if(el)setT(el,(t<100?"0":"")+nf.format(t)+" €","r")}
A.equip=function(el){var i=+el.dataset.i;if(!ARM[i]){toast("RANURA VACÍA");return}eq[i]=!eq[i];var id="eq"+i,d=document.getElementById(id);if(!d){d=document.createElement("div");d.id=id;var r=Math.floor(i/3),c=i%3;d.style.cssText="position:absolute;left:"+(1048+c*96)+"px;top:"+(360+r*76)+"px;width:80px;height:66px;border:2px solid #ECD10B;box-shadow:0 0 14px #ECD10B;pointer-events:none;box-sizing:border-box";L.appendChild(d)}d.style.display=eq[i]?"block":"none";precioDis();toast((eq[i]?"EQUIPADO: ":"RETIRADO: ")+ARM[i][0].toUpperCase())};
A.dcat=function(el){var n=el.dataset.n;if(n==="COSPLAY-COMPLETO"){ARM.forEach(function(a,i){if(!eq[i])A.equip({dataset:{i:i}})});return}toast("CATEGORÍA: "+n)};
A["dis-cesta"]=function(){var k=Object.keys(eq).filter(function(i){return eq[i]});if(!k.length){toast("EQUIPA AL MENOS UNA PRENDA");return}k.forEach(function(i){addItem(ARM[i][0],ARM[i][1])});location.href="cesta.html"};
/* crear perfil */
A.avatar=function(el){$$("#avatares a").forEach(function(a){a.classList.remove("sel")});el.classList.add("sel");store("ae_avatar",el.dataset.i)};
A.medidas=function(){var ok=["alt","pec","cin","cad","cal"].every(function(k){var v=$("#m-"+k).value;return v&&!isNaN(v)&&+v>0});if(!ok){toast("INTRODUCE TODAS LAS MEDIDAS (SOLO NÚMEROS)");return}store("ae_medidas",["alt","pec","cin","cad","cal"].map(function(k){return $("#m-"+k).value}));toast("MEDIDAS ACTUALIZADAS")};
A.crear=function(){var g=function(n){return $("#in-"+n).value.trim()};if(!g("nombre")||!g("alias")||!g("correo")||!g("clave")||!g("direccion")){toast("RELLENA TODOS LOS CAMPOS DEL LIBRO");return}
  if(!/^\S+@\S+\.\S+$/.test(g("correo"))){toast("EL CORREO NO ES VÁLIDO");return}
  if(g("clave")!==g("clave2")){toast("LAS CLAVES NO COINCIDEN");return}
  if(!$("#in-reglas").checked){toast("DEBES ACEPTAR LAS REGLAS DEL GREMIO");return}
  store("ae_user",g("alias"));toast("¡BIENVENIDO AL GREMIO, "+g("alias").toUpperCase()+"!");setTimeout(function(){location.href="portal.html"},1300)};
/* ---------- delegación de clics ---------- */
L.addEventListener("click",function(e){var t=e.target.closest("[data-act]");if(!t)return;var f=A[t.dataset.act];if(!f)return;e.preventDefault();if(t.dataset.act!=="menu-aj"){var m=$("#menu-aj");if(m)m.classList.remove("abierto")}f(t)});
document.addEventListener("click",function(e){if(!e.target.closest("[data-act='menu-aj']")&&!e.target.closest("#menu-aj")){var m=$("#menu-aj");if(m)m.classList.remove("abierto")}});
L.addEventListener("keydown",function(e){if(e.key==="Enter"){if(body==="login")A.login();if(body==="portal"&&e.target.id==="in-q")A.buscar()}});
/* ---------- inicio por página ---------- */
if(body==="articulos_busqueda"){var q=new URLSearchParams(location.search).get("q");var sp=txs("#Busqueda");if(q&&sp[1]){setT(sp[1],"“"+q.toUpperCase()+"”")}
  for(var i=0;i<9;i++){var g=txs("#Articulo-"+(i+1));setT(g[0],CATALOGO[i][0]);setT(g[2],eur(CATALOGO[i][1]),"r");badge(i)}}
if(body==="cesta")pintaCesta();
if(body==="pagar"){setT(txs("#Precio-Total")[1],eur(totalFinal()),"r");if(cupon())toast("CUPÓN "+cupon().code+" APLICADO · −"+cupon().t+" %");var sel=$("#in-metodo");sel.addEventListener("change",function(){setT(txs("#Metodo-Pago")[0],sel.value||"Método de pago")})}
if(body==="cupones")pintaCup();
if(body==="ayuda_cliente")pintaPedidos();
if(body==="articulo")pintaTam();
if(body==="login"){var u=store("ae_user");if(u&&$("#in-usuario"))$("#in-usuario").value=u}
if(body==="pagado"){var o=store("ae_ultimo");if(o){var e1=$("#pg-n"),e2=$("#pg-t");if(e1)e1.textContent=o.n;if(e2)e2.textContent=eur(o.t)}}
/* ---------- accesibilidad y móvil ---------- */
var ETQ={"in-usuario":"Usuario","in-clave":"Contraseña","in-nombre":"Nombre","in-alias":"Alias","in-correo":"Correo electrónico","in-clave2":"Repite la contraseña","in-direccion":"Dirección o punto de recogida","in-reglas":"Acepto las reglas del gremio","m-alt":"Altura en cm","m-pec":"Pecho en cm","m-cin":"Cintura en cm","m-cad":"Cadera en cm","m-cal":"Talla de calzado","in-metodo":"Método de pago","in-q":"Buscar artículos"};
Object.keys(ETQ).forEach(function(id){var el=document.getElementById(id);if(el&&!el.getAttribute("aria-label"))el.setAttribute("aria-label",ETQ[id])});
$$("[data-act]",L).forEach(function(el){if(el.tagName!=="A"&&el.tagName!=="BUTTON"){el.setAttribute("role","button");el.setAttribute("tabindex","0")}});
L.addEventListener("keydown",function(e){var t=e.target;if((e.key==="Enter"||e.key===" ")&&t.dataset&&t.dataset.act&&t.tagName!=="A"&&t.tagName!=="BUTTON"){e.preventDefault();t.click()}});
if(innerWidth<760&&innerHeight>innerWidth){var hint=document.createElement("div");hint.style.cssText="position:fixed;left:8px;right:8px;top:8px;z-index:200;background:#0E0C08;border:1px solid #C9A227;color:#F6E27A;font:600 12px/1.4 Cinzel,serif;letter-spacing:.06em;padding:8px 12px;text-align:center";hint.textContent="Esta web está pensada para pantalla grande. Gira el móvil para verla mejor.";document.body.appendChild(hint);setTimeout(function(){hint.remove()},6000)}
})();
