/* Dulzú · Cotización en Word (.docx) desde la hoja de cotización (11/12/2026).
   Arma el archivo en el teléfono, sin librerías externas: mismo contenido que la hoja A4
   (logo, cliente, detalle por grupos, condiciones y totales) y se puede editar en Word o Google Docs. */
(function(root){
"use strict";
var IGV_T=0.18;
var G={caj:{t:"Porciones en cajas individuales",c:"D8334F",bg:"FBE3E7",tx:"D8334F"},boc:{t:"Bocaditos",c:"EA7038",bg:"FDE9DE",tx:"B4541F"},tem:{t:"Bocaditos temáticos",c:"E66B8C",bg:"FCE4EC",tx:"B8466A"},pos:{t:"Postres",c:"7A1432",bg:"F5E1E6",tx:"7A1432"}};
var VINO="7A1432",CAFE="6F5036",TINTA="3F2B26",LINEA="EADBCF",FILA="F0E4DA",CREMA="FBF4E8";
var SERIF="Georgia",SANS="Jost";
var W=10318; /* ancho útil A4 con márgenes de 14 mm, en twips */

function num(v){var n=parseFloat(String(v==null?"":v).replace(",","."));return isFinite(n)?n:0}
function has(v){return String(v==null?"":v).trim()!==""}
function money(n){return "S/ "+n.toLocaleString("es-PE",{minimumFractionDigits:2,maximumFractionDigits:2})}
function fmtDate(s){if(!s)return"";var p=String(s).split("-");return p.length===3?p[2]+"/"+p[1]+"/"+p[0]:String(s)}
var DIAS=["dom","lun","mar","mié","jue","vie","sáb"];
function fmtEnt(v){if(!v)return"";var p=String(v).split("-");if(p.length!==3)return String(v);var dt=new Date(+p[0],+p[1]-1,+p[2]);return DIAS[dt.getDay()]+" "+p[2]+"/"+p[1]+"/"+p[0]}
function esCaj(b){return !!b&&(b.g==="caj"||/^\s*(Porciones de torta|Torta en cajitas)/i.test(String(b.n||"")))}
function jn(a){return a.filter(has).join(" · ")}
function x(s){return String(s==null?"":s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}

/* ---------- piezas de WordprocessingML ---------- */
function rpr(o){o=o||{};var s="";
  if(o.f)s+='<w:rFonts w:ascii="'+o.f+'" w:hAnsi="'+o.f+'" w:cs="'+o.f+'"/>';
  if(o.b)s+="<w:b/>";if(o.caps)s+="<w:caps/>";
  if(o.c)s+='<w:color w:val="'+o.c+'"/>';if(o.sp)s+='<w:spacing w:val="'+o.sp+'"/>';
  if(o.sz)s+='<w:sz w:val="'+Math.round(o.sz*2)+'"/><w:szCs w:val="'+Math.round(o.sz*2)+'"/>';
  return s?"<w:rPr>"+s+"</w:rPr>":""}
function run(t,o){var parts=String(t==null?"":t).split("\n"),s="";
  parts.forEach(function(p,i){if(i)s+="<w:br/>";s+='<w:t xml:space="preserve">'+x(p)+"</w:t>"});
  return "<w:r>"+rpr(o)+s+"</w:r>"}
function para(runs,o){o=o||{};var p="";
  if(o.keep)p+="<w:keepNext/>";
  if(o.bdrTop)p+='<w:pBdr><w:top w:val="single" w:sz="'+o.bdrTop[0]+'" w:space="6" w:color="'+o.bdrTop[1]+'"/></w:pBdr>';
  if(o.tab)p+='<w:tabs><w:tab w:val="right" w:pos="'+o.tab+'"/></w:tabs>';
  p+='<w:spacing w:before="'+(o.bef||0)+'" w:after="'+(o.aft||0)+'" w:line="'+(o.line||240)+'" w:lineRule="auto"/>';
  if(o.ind)p+='<w:ind w:left="'+o.ind+'" w:hanging="'+o.ind+'"/>';
  if(o.al)p+='<w:jc w:val="'+o.al+'"/>';
  return "<w:p><w:pPr>"+p+"</w:pPr>"+(Array.isArray(runs)?runs.join(""):(runs||""))+"</w:p>"}
function bdr(side,sz,c){return sz?'<w:'+side+' w:val="single" w:sz="'+sz+'" w:space="0" w:color="'+c+'"/>':'<w:'+side+' w:val="nil"/>'}
function cell(w,content,o){o=o||{};var p='<w:tcW w:w="'+w+'" w:type="dxa"/>';
  if(o.span)p+='<w:gridSpan w:val="'+o.span+'"/>';
  var b=o.b||{};p+="<w:tcBorders>"+bdr("top",b.t&&b.t[0],b.t&&b.t[1])+bdr("left",0)+bdr("bottom",b.b&&b.b[0],b.b&&b.b[1])+bdr("right",0)+"</w:tcBorders>";
  if(o.fill)p+='<w:shd w:val="clear" w:color="auto" w:fill="'+o.fill+'"/>';
  if(o.mar)p+='<w:tcMar><w:top w:w="'+o.mar[0]+'" w:type="dxa"/><w:left w:w="'+o.mar[1]+'" w:type="dxa"/><w:bottom w:w="'+o.mar[2]+'" w:type="dxa"/><w:right w:w="'+o.mar[3]+'" w:type="dxa"/></w:tcMar>';
  p+='<w:vAlign w:val="'+(o.va||"top")+'"/>';
  return "<w:tc><w:tcPr>"+p+"</w:tcPr>"+(content||para(""))+"</w:tc>"}
function row(cells,o){o=o||{};var p="<w:cantSplit/>";if(o.h)p+='<w:trHeight w:val="'+o.h+'" w:hRule="exact"/>';if(o.hdr)p+="<w:tblHeader/>";
  return "<w:tr><w:trPr>"+p+"</w:trPr>"+cells.join("")+"</w:tr>"}
function table(cols,rows,o){o=o||{};var tw=cols.reduce(function(a,b){return a+b},0);
  var m=o.mar||[0,0,0,0];
  return '<w:tbl><w:tblPr><w:tblW w:w="'+tw+'" w:type="dxa"/>'+(o.al?'<w:jc w:val="'+o.al+'"/>':"")+
    '<w:tblBorders>'+bdr("top",0)+bdr("left",0)+bdr("bottom",0)+bdr("right",0)+bdr("insideH",0)+bdr("insideV",0)+'</w:tblBorders>'+
    '<w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="'+m[0]+'" w:type="dxa"/><w:left w:w="'+m[1]+'" w:type="dxa"/><w:bottom w:w="'+m[2]+'" w:type="dxa"/><w:right w:w="'+m[3]+'" w:type="dxa"/></w:tblCellMar>'+
    '<w:tblLook w:val="0000"/></w:tblPr><w:tblGrid>'+cols.map(function(c){return '<w:gridCol w:w="'+c+'"/>'}).join("")+"</w:tblGrid>"+rows.join("")+"</w:tbl>"}
var EMU=36000; /* por mm */
var imgN=0;
function img(rid,name,wmm,hmm){imgN++;var cx=Math.round(wmm*EMU),cy=Math.round(hmm*EMU);
  return '<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="'+cx+'" cy="'+cy+'"/><wp:docPr id="'+imgN+'" name="'+name+'"/>'+
  '<wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr>'+
  '<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'+
  '<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="'+imgN+'" name="'+name+'"/><pic:cNvPicPr/></pic:nvPicPr>'+
  '<pic:blipFill><a:blip r:embed="'+rid+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'+
  '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+cx+'" cy="'+cy+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic>'+
  '</a:graphicData></a:graphic></wp:inline></w:drawing></w:r>'}

/* ---------- el documento ---------- */
function documento(S,prods,conImg){
  imgN=0;prods=prods||{};
  var filled=(S.bocas||[]).filter(function(b){return has(b.n)||has(b.c)||has(b.p)});
  function grupo(b){if(esCaj(b))return "caj";if(b.g&&G[b.g])return b.g;var pr=prods[String(b.n||"").trim().toLowerCase()];return pr&&pr.g?pr.g:"boc"}
  var porG={caj:[],boc:[],tem:[],pos:[]};filled.forEach(function(b){porG[grupo(b)].push(b)});
  var hayTorta=["tematica","porciones","pisos","sabor","relleno","cobertura","colores","mensaje","decoracion","precioTorta"].some(function(k){return has(S[k])});
  var vacio=!hayTorta&&!filled.length,verTorta=hayTorta||vacio;
  var grupos=["caj","boc","tem","pos"].filter(function(g){return porG[g].length||(vacio&&g==="boc")});
  var tb=(S.bocas||[]).reduce(function(a,b){return a+num(b.p)},0);
  var t=num(S.precioTorta)+tb+num(S.delivery)-num(S.descuento);
  var nFilas=filled.length+(verTorta?2:0)+grupos.length;
  var apretado=nFilas>15,muy=nFilas>20,padR=muy?12:(apretado?35:70),padC=muy?25:70,padH=muy?200:340;

  var body="";
  /* franja de colores */
  var fw=Math.floor(W/4),franja=[fw,fw,fw,W-3*fw];
  body+=table(franja,[row(["D8334F","EA7038","E66B8C",VINO].map(function(c,i){return cell(franja[i],para("",{line:240}),{fill:c})}),{h:125})]);
  /* encabezado: logo + Cotización */
  var meta=[para(run("Cotización",{f:SERIF,sz:26,c:VINO}),{al:"right",aft:100})];
  meta.push(para([run("Fecha   ",{c:CAFE,sz:8.6}),run(fmtDate(S.fecha),{c:TINTA,sz:8.6,b:true})],{al:"right"}));
  if(has(S.entrega))meta.push(para([run("Entrega   ",{c:CAFE,sz:8.6}),run(fmtEnt(S.entrega),{c:TINTA,sz:8.6,b:true})],{al:"right"}));
  meta.push(para(run("Válida por 30 días",{c:VINO,sz:8}),{al:"right",bef:60}));
  var logo=conImg?para([img("rIdMono","Monograma Dulzú",18,18),run("  "),img("rIdWord","Dulzú, tortas y bocaditos",31.2,19)]):para(run("Dulzú",{f:SERIF,sz:26,c:"D8334F"}));
  var hw=W/2;
  body+=table([hw,hw],[row([cell(hw,logo,{b:{b:[4,LINEA]},mar:[padH,0,padH-60,0],va:"center"}),cell(hw,meta.join(""),{b:{b:[4,LINEA]},mar:[padH,0,padH-60,0],va:"center"})])]);
  /* para */
  body+=para(run("Para",{caps:true,sp:24,sz:7,c:CAFE}),{bef:padH});
  body+=para(run(has(S.nombre)?S.nombre:" ",{f:SERIF,sz:15,c:TINTA}),{bef:40});
  var contacto=jn([has(S.whatsapp)?"WhatsApp "+S.whatsapp:"",S.correo,S.empresa,S.direccion]);
  if(contacto)body+=para(run(contacto,{sz:8.6,c:CAFE}),{bef:40});
  body+=para("",{aft:muy?80:200});
  /* detalle */
  var C=[5365,1135,1651,2167],rows=[];
  var th=function(t,al){return para(run(t,{caps:true,sp:20,sz:9,c:VINO,b:true}),{al:al})};
  rows.push(row([cell(C[0],th("Detalle del pedido")),cell(C[1],th("Cant.","right")),cell(C[2],th("P. unit.","right")),cell(C[3],th("Precio","right"))].map(function(c){return c.replace("<w:tcBorders>","<w:tcBorders>").replace(bdr("bottom",0),bdr("bottom",10,VINO))}),{hdr:true}));
  function cat(tit,g){rows.push(row([cell(W,para([run("● ",{c:g.c,sz:9}),run(tit,{f:SERIF,sz:11,c:g.tx})],{keep:true}),{span:4,fill:g.bg,mar:[padC,170,padC,170]})]))}
  function fila(d,sub,c,pu,p){var dd=[run(d,{sz:9,b:true,c:TINTA})];if(sub)dd.push(run("\n"+sub,{sz:8,c:CAFE}));
    var o={b:{b:[2,FILA]},mar:[padR,170,padR,170]},nn=function(v){return para(run(v,{sz:9,c:TINTA}),{al:"right"})};
    rows.push(row([cell(C[0],para(dd),o),cell(C[1],nn(c),o),cell(C[2],nn(pu),o),cell(C[3],nn(p),o)]))}
  if(verTorta){
    var m=String(S.pisos||"").match(/^(\d+) tortas · (.*)$/),cant=m?m[1]:"1",pisosTxt=m?m[2]:S.pisos;
    var l1=jn([pisosTxt,S.porciones,has(S.relleno)?"relleno "+S.relleno:"",has(S.cobertura)?"cobertura "+S.cobertura:""]);
    var l2=jn([has(S.tematica)?"Temática: "+S.tematica:"",has(S.colores)?"colores "+S.colores:"",has(S.mensaje)?"mensaje “"+S.mensaje+"”":""]);
    var sub=[l1,l2,has(S.decoracion)?S.decoracion:""].filter(function(v){return v}).join("\n");
    cat("Torta",{c:"D8334F",bg:"FBE3E7",tx:"D8334F"});
    fila(has(S.sabor)?"Torta "+S.sabor:"Torta",sub,hayTorta?cant:"",has(S.precioTorta)&&num(cant)>0?money(num(S.precioTorta)/num(cant)):"",has(S.precioTorta)?money(num(S.precioTorta)):"S/");
  }
  grupos.forEach(function(g){var L=porG[g];cat(G[g].t,G[g]);var n=vacio?3:L.length;
    for(var i=0;i<n;i++){var b=L[i];fila(b?String(b.n||""):" ","",b&&has(b.c)?String(b.c):"",b&&has(b.p)&&num(b.c)>0?money(num(b.p)/num(b.c)):"",b&&has(b.p)?money(num(b.p)):"S/")}});
  body+=table(C,rows,{mar:[0,170,0,170]});
  body+=para("",{aft:muy?100:220});
  /* condiciones + totales */
  var cond=[para(run("Condiciones",{f:SERIF,sz:10,c:VINO}),{aft:80})];
  ["El pedido se separa con el 50% de adelanto; el saldo se cancela antes de la entrega.",
   "Separa tu fecha con al menos 5 días de anticipación (tortas temáticas: 7 días).",
   "El delivery se cotiza según distrito. Precios válidos por 30 días desde la fecha de la cotización."].forEach(function(li){cond.push(para([run("•\t",{sz:7.6,c:CAFE}),run(li,{sz:7.6,c:CAFE})],{ind:190,line:259}))});
  if(has(S.obs))cond.push(para([run("Observaciones: ",{sz:8,c:TINTA,b:true}),run(S.obs,{sz:8,c:TINTA})],{bef:110}));
  var anyTot=has(S.precioTorta)||filled.some(function(b){return has(b.p)})||has(S.delivery);
  var TC=[2650,1318],tr=[];
  function L1(a,v,dg){var o={mar:[70,57,70,57]};tr.push(row([cell(TC[0],para(run(a,{sz:8.8,c:dg?TINTA:CAFE})),o),cell(TC[1],para(run(v,{sz:8.8,c:TINTA}),{al:"right"}),o)]))}
  function sum(g){return porG[g].reduce(function(a,b){return a+num(b.p)},0)}
  if(verTorta)L1("Torta",has(S.precioTorta)?money(num(S.precioTorta)):"S/");
  grupos.forEach(function(g){L1(G[g].t,porG[g].some(function(b){return has(b.p)})?money(sum(g)):"S/")});
  if(has(S.delivery))L1("Delivery",money(num(S.delivery)));
  if(has(S.descuento))L1("Descuento","– "+money(num(S.descuento)));
  var dg=!!S.igvDesglose&&anyTot;
  if(dg){var tot=Math.round(t*100)/100,base=Math.round(tot/(1+IGV_T)*100)/100,igv=Math.round((tot-base)*100)/100;
    tr.push(row([cell(TC[0]+TC[1],para("",{line:120}),{span:2,b:{t:[4,LINEA]}})]));
    L1("Valor de venta (sin IGV)",money(base),true);L1("IGV (18%)",money(igv),true)}
  tr.push(row([cell(TC[0]+TC[1],para([run(dg?"Total a pagar":"Total",{f:SERIF,sz:13,c:"FFFFFF"}),run("\t"),run(anyTot?money(t):"S/",{f:SERIF,sz:14,c:"FFFFFF",b:true})],{tab:TC[0]+TC[1]-2*227}),{span:2,fill:VINO,mar:[150,227,150,227],va:"center"})]));
  var tots=table(TC,tr)+para(run(dg?"Los importes del detalle incluyen IGV (18%)":"Incluye IGV (18%)",{sz:7.4,c:CAFE}),{al:"right",bef:60});
  var B=[5783,567,3968];
  body+=table(B,[row([cell(B[0],cond.join(""),{fill:CREMA,mar:[200,250,200,250]}),cell(B[1],para("")),cell(B[2],tots)])]);
  return body}
function pie(conImg){var P=[W-900,900];
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr '+NS+'>'+
  table(P,[row([cell(P[0],para(run("¡Gracias por endulzar tu celebración con nosotros!",{f:SERIF,sz:11,c:VINO})),{b:{t:[4,LINEA]},mar:[170,0,0,0],va:"center"}),
    cell(P[1],conImg?para(img("rIdMono","Monograma Dulzú",10,10),{al:"right"}):para(""),{b:{t:[4,LINEA]},mar:[170,0,0,0],va:"center"})])])+para("",{line:20})+"</w:ftr>"}
var NS='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"';
function envolver(body){
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document '+NS+'>'+
  "<w:body>"+body+para("",{line:20})+
  '<w:sectPr><w:footerReference w:type="default" r:id="rIdPie"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="567" w:right="794" w:bottom="1300" w:left="794" w:header="0" w:footer="420" w:gutter="0"/></w:sectPr></w:body></w:document>'}

var STYLES='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'+
  '<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="'+SANS+'" w:hAnsi="'+SANS+'" w:eastAsia="'+SANS+'" w:cs="'+SANS+'"/><w:color w:val="'+TINTA+'"/><w:sz w:val="18"/><w:szCs w:val="18"/><w:lang w:val="es-PE"/></w:rPr></w:rPrDefault>'+
  '<w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>'+
  '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>'+
  '<w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>';
var FONTS='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:fonts xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'+
  '<w:font w:name="'+SANS+'"><w:altName w:val="Century Gothic"/><w:family w:val="swiss"/><w:pitch w:val="variable"/></w:font>'+
  '<w:font w:name="Georgia"><w:panose1 w:val="02040502050405020303"/><w:family w:val="roman"/><w:pitch w:val="variable"/></w:font></w:fonts>';
var SETTINGS='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:defaultTabStop w:val="190"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>';
function contentTypes(){return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'+
  '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>'+
  '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'+
  '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>'+
  '<Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>'+
  '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>'+
  '<Override PartName="/word/fontTable.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.fontTable+xml"/>'+
  '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>'}
var RELS='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+
  '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'+
  '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>';
function docRels(conImg){return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+
  '<Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'+
  '<Relationship Id="rIdSettings" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>'+
  '<Relationship Id="rIdPie" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>'+
  '<Relationship Id="rIdFonts" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/fontTable" Target="fontTable.xml"/>'+
  (conImg?'<Relationship Id="rIdMono" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/monograma.png"/>'+
  '<Relationship Id="rIdWord" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/dulzu.png"/>':"")+"</Relationships>"}
function pieRels(conImg){return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+
  (conImg?'<Relationship Id="rIdMono" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/monograma.png"/>':"")+"</Relationships>"}
function core(titulo){var d=new Date().toISOString().replace(/\.\d+Z$/,"Z");
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">'+
  "<dc:title>"+x(titulo)+"</dc:title><dc:creator>Dulzú</dc:creator>"+
  '<dcterms:created xsi:type="dcterms:W3CDTF">'+d+'</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">'+d+"</dcterms:modified></cp:coreProperties>"}

/* ---------- zip sin compresión ---------- */
var CRC=(function(){var t=new Uint32Array(256);for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(u){var c=0xFFFFFFFF;for(var i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
function zip(files){var enc=new TextEncoder(),chunks=[],central=[],off=0;
  var now=new Date(),dtime=(now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1),ddate=((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate();
  files.forEach(function(f){var name=enc.encode(f.name),data=typeof f.data==="string"?enc.encode(f.data):f.data,crc=crc32(data);
    var h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);
    h.setUint16(10,dtime,true);h.setUint16(12,ddate,true);h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,name.length,true);h.setUint16(28,0,true);
    chunks.push(new Uint8Array(h.buffer),name,data);
    var c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(10,0,true);
    c.setUint16(12,dtime,true);c.setUint16(14,ddate,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,name.length,true);
    c.setUint32(42,off,true);central.push(new Uint8Array(c.buffer),name);
    off+=30+name.length+data.length});
  var cs=central.reduce(function(a,b){return a+b.length},0);
  var e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
  var all=chunks.concat(central,[new Uint8Array(e.buffer)]),len=all.reduce(function(a,b){return a+b.length},0),out=new Uint8Array(len),p=0;
  all.forEach(function(a){out.set(a,p);p+=a.length});return out}
function b64bytes(dataUrl){var s=String(dataUrl||"").replace(/^data:[^,]*,/,"");if(!s)return null;
  var bin=typeof atob==="function"?atob(s):Buffer.from(s,"base64").toString("binary"),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u}

/* S: datos de la hoja · o: {prods, mono, word} (logos como data:image/png) → bytes del .docx */
function cotizacionDocx(S,o){o=o||{};var mono=b64bytes(o.mono),word=b64bytes(o.word),conImg=!!(mono&&word);
  var files=[{name:"[Content_Types].xml",data:contentTypes()},{name:"_rels/.rels",data:RELS},{name:"docProps/core.xml",data:core("Cotización Dulzú"+(has(S.nombre)?" · "+S.nombre:""))},
    {name:"word/document.xml",data:envolver(documento(S,o.prods,conImg))},{name:"word/_rels/document.xml.rels",data:docRels(conImg)},
    {name:"word/footer1.xml",data:pie(conImg)},{name:"word/_rels/footer1.xml.rels",data:pieRels(conImg)},
    {name:"word/styles.xml",data:STYLES},{name:"word/settings.xml",data:SETTINGS},{name:"word/fontTable.xml",data:FONTS}];
  if(conImg){files.push({name:"word/media/monograma.png",data:mono},{name:"word/media/dulzu.png",data:word})}
  return zip(files)}
var api={cotizacionDocx:cotizacionDocx,MIME:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.dzWord=api;
})(typeof window!=="undefined"?window:this);
