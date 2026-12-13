/* ===== Pidemás · Negocio · pedido por pasos =====
   Reemplaza la ventana vieja del detalle del pedido. Usa las mismas acciones de la app:
   confirmar y enviar a Pidemás, pago recibido y pedido listo. */
(function(){
  if(window.__pdPasosNeg||!window.PdPasos)return;window.__pdPasosNeg=1;
  const U=PdPasos.util,E=U.E,M=U.money;
  const L=()=>{try{return Array.isArray(businessOrders)?businessOrders:[]}catch(e){return window.businessOrders||[]}};
  const R=()=>{try{return restaurant||{}}catch(e){return {}}};
  const D=()=>{try{return db}catch(e){return window.db}};
  const st=o=>String(o?.estado||'pendiente').toLowerCase();
  const PO=window.__pdxPO=window.__pdxPO||{},PV=window.__pdxProg=window.__pdxProg||{};
  const fProg=iso=>{try{return new Date(iso).toLocaleString('es-PE',{timeZone:'America/Lima',weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}catch(_){return ''}};
  const progDef=()=>{const d=new Date(Date.now()+90*60000);d.setMinutes(Math.ceil(d.getMinutes()/30)*30,0,0);const z=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())+'T'+z(d.getHours())+':'+z(d.getMinutes())};
  const T=window.__pdxT=window.__pdxT||{},P=window.__pdxP=window.__pdxP||{},CAP=window.__pdxCap=window.__pdxCap||{};
  const aceptado={};let abierto=null,error='';const DET={};
  const yape=o=>String(o.metodo_pago||'').toLowerCase()!=='efectivo';
  function opcTiempo(){
    const OPC=['10–20 min','20–30 min','30–40 min'];const ops=OPC.map(t=>({t,n:t.match(/\d+/g).map(Number)[1]}));
    const ns=(String(R().tiempo_estimado||'').match(/\d+/g)||[]).map(Number),hi=ns.length?ns[ns.length-1]:0;
    let def=ops[0];if(hi)ops.forEach(x=>{if(Math.abs(x.n-hi)<Math.abs(def.n-hi))def=x});return {ops,def};
  }
  function marca(obs,mk){const t=String(obs||''),i=t.indexOf(mk);if(i<0)return null;let j=i+mk.length,p=0,k=j;if(t.charAt(j)!=='{')return null;for(;k<t.length;k++){if(t[k]==='{')p++;else if(t[k]==='}'){p--;if(!p){k++;break}}}try{return JSON.parse(t.slice(j,k))}catch(e){return null}}
  function etapa(o){
    const s=st(o);
    if(s==='cancelado')return -1;
    if(['en_camino','en_entrega','camino_entrega','confirmando_pago','entregado'].includes(s))return 9;
    const conf=s!=='pendiente';
    if(!conf)return aceptado[o.id]?1:0;
    if(o.pago_negocio_confirmado!==true)return 1.5;
    if(o.listo_para_recojo!==true)return 2;
    return 3;
  }
  function items(o){
    if(Array.isArray(o.detalle_pedidos)&&o.detalle_pedidos.length){DET[o.id]={rows:o.detalle_pedidos};return o.detalle_pedidos}
    const c=DET[o.id];if(c&&c.rows)return c.rows;
    if(!c){DET[o.id]={};try{D().from('detalle_pedidos').select('*').eq('pedido_id',o.id).then(r=>{DET[o.id]={rows:(r&&r.data)||[]};PdPasos.render()},()=>{DET[o.id]={rows:[]}})}catch(e){}}
    return [];
  }
  async function correr(fn,id){
    error='';const box=document.getElementById('businessOrdersMsg');const antes=box?box.textContent:'';
    if(typeof window[fn]!=='function'){error='Esta acción no está disponible. Actualiza la app.';return}
    try{await window[fn](id)}catch(e){error=String(e?.message||e)}
    const ahora=box&&!box.classList.contains('hidden')&&box.style.display!=='none'?String(box.textContent||'').trim():'';
    if(!error&&ahora&&ahora!==antes&&/no se pudo|primero|error|bloque|sube tu qr|debes/i.test(ahora))error=ahora;
  }

  function modelo(){
    const o=L().find(x=>String(x.id)===String(abierto));if(!o)return null;
    const id=String(o.id),e=etapa(o),r=R(),pa=String(o.pago_acordado||'').toLowerCase();
    const det=items(o),cli=o.nombre_cliente||'Cliente',mn=o.motorizado_nombre||'El motorizado';
    const OT=opcTiempo();if(!T[id]||!OT.ops.some(x=>x.n===T[id]))T[id]=Number(o.tiempo_preparacion_min)||OT.def.n;
    if(!yape(o))P[id]='efectivo';else if(!P[id]&&/pagará al motorizado con QR/i.test(String(o.observaciones||'')))P[id]='yape_negocio';
    const pos=e===-1?-1:e>=9?99:e===2?1:e===3?2:0;
    const steps=['Confirmar el pedido','Preparar el pedido','Entregar al motorizado'].map((t,i)=>({title:t,state:pos===99||i<pos?'done':i===pos?'active':'locked'}));
    const tmin=Number(o.tiempo_preparacion_min)||T[id];
    const listoA=o.negocio_aceptado_en&&o.tiempo_preparacion_min?U.hora(new Date(new Date(o.negocio_aceptado_en).getTime()+o.tiempo_preparacion_min*60000)):'';
    const PAT={yape_negocio:'Paga todo al recibir con tu Yape',solo_delivery:'Te pagó productos · falta el delivery',pagado:'Te pagó todo · tú pagas el delivery',efectivo:'Paga en efectivo al recibir',yape:'Paga con el Yape de Pidemás'};

    /* Mismo diseño que Admin y Motorizado: arriba el total con cómo paga, luego un resumen ordenado y sin repetir datos */
    const ef=marca(o.observaciones,'__PIDEMAS_PAGO_EFECTIVO__'),pagaCon=ef&&Number(ef.monto)>0?Number(ef.monto):0,tot=Number(o.total)||0;
    const li=(k,v,c)=>`<div class="li${c?' t':''}"><span>${k}</span><b>${v}</b></div>`;
    /* Todas las tarjetas del pedido usan el mismo diseño que «Qué pidió» */
    const CS='border-radius:18px;border:1.5px solid #EBB896;background:#FFFFFF;padding:14px 16px;box-shadow:0 2px 10px rgba(196,65,12,.06);color:#1F1A17;font-size:16px';
    const TS='font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#9A330A;margin-bottom:6px;padding-bottom:10px;border-bottom:1px solid #F1E4DA';
    const card=(t,h)=>`<div style="${CS}"><div style="${TS}">${t}</div>${h}</div>`;
    const sumBox=(l,h)=>`<div class="sum"><div class="lbl">${l}</div>${h}</div>`;
    const limpia=v=>String(v||'').replace(/https?:\/\/\S+/g,'').replace(/[\s·,|-]+$/,'').trim();
    /* Qué pidió: lo que el negocio tiene que preparar, grande y fácil de leer */
    const quePidio=(L,tit)=>{L=(L||[]).filter(Boolean);if(!L.length)return '';
      /* Stock actual de cada producto del pedido (productos_negocio.stock) */
      const STK=window.__pdStkNeg||(window.__pdStkNeg={}),faltan=[...new Set(L.map(d=>d.producto_ref||d.producto_id).filter(x=>x&&!(x in STK)))];
      if(faltan.length){faltan.forEach(x=>STK[x]=undefined);try{D().from('productos_negocio').select('id,stock').in('id',faltan).then(r=>{((r&&r.data)||[]).forEach(x=>STK[x.id]=x.stock);faltan.forEach(x=>{if(STK[x]===undefined)STK[x]=null});PdPasos.render()},()=>{})}catch(e){}}
      const stk=d=>{const v=STK[d.producto_ref||d.producto_id];if(v==null)return '';const q=Number(d.cantidad)||1,poco=Number(v)<q;return `<span style="display:inline-block;margin-top:4px;padding:2px 8px;border-radius:999px;font-size:13px;font-weight:700;background:${poco?'#FDECEC':'#F4EFEA'};color:${poco?'#B42318':'#6B5E55'}">${poco?'Sin stock suficiente · quedan '+Number(v):'Stock: '+Number(v)}</span>`};const n=L.reduce((a,d)=>a+(Number(d.cantidad)||1),0);
      const fila=d=>{const q=Number(d.cantidad)||1,nm=String(d.nombre_producto||d.producto_nombre||'Producto').trim(),m0=/^(.*?)\s*\(([^()]+)\)\s*$/.exec(nm),nom=m0?m0[1]:nm,op=m0?m0[2]:'',st=d.subtotal!=null?Number(d.subtotal):(Number(d.precio_unitario)||0)*q;
        return `<div style="display:flex;align-items:center;gap:12px;padding:12px 0;border-top:1px solid #F1E4DA"><span style="flex:0 0 46px;width:46px;height:46px;border-radius:14px;background:${q>1?'#C4410C':'#FDEBDF'};color:${q>1?'#FFFFFF':'#9A330A'};display:flex;align-items:center;justify-content:center;font:800 19px/1 inherit">${q}×</span><span style="flex:1 1 0%;min-width:0"><b style="display:block;font-size:17px;line-height:1.25;color:#1F1A17;overflow-wrap:anywhere">${E(nom)}</b>${op?`<span style="display:block;font-size:14px;color:#6B5E55;margin-top:2px">${E(op)}</span>`:''}${q>1?`<span style="display:block;font-size:13px;color:#6B5E55;margin-top:2px">${M(st/q)} c/u</span>`:''}${stk(d)}</span><b style="flex:0 0 auto;font-size:16px;color:#1F1A17">${M(st)}</b></div>`};
      return `<div style="border-radius:18px;border:1.5px solid #EBB896;background:#FFFFFF;padding:14px 16px 4px;box-shadow:0 2px 10px rgba(196,65,12,.06)"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px"><span style="font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#9A330A">${E(tit||'Qué pidió')}</span><span style="padding:4px 10px;border-radius:999px;background:#FDEBDF;color:#9A330A;font-size:13px;font-weight:800">${n} producto${n===1?'':'s'}</span></div>${L.map(fila).join('')}</div>`};
  /* Con cuánto paga (efectivo): el mismo diseño que la tienda en todos los paneles */
  const MP_CSS='<style>.pdMp{display:flex;flex-direction:column;gap:6px}.pdMp>label{font-size:14px;font-weight:700;color:#1F1A17;margin:0;text-transform:none;letter-spacing:0}.pdMp>input{width:100%;height:54px;border-radius:14px;border:1.5px solid #F1E4DA;background:#FFFFFF;padding:0 16px;font:600 16px PdInter,Inter,system-ui,sans-serif;color:#1F1A17;outline:none;box-sizing:border-box;-webkit-appearance:none;appearance:none;margin:0;text-align:left}.pdMp>input:focus{border-color:#C4410C}.pdMpV{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:10px;padding:12px 14px;border-radius:12px;background:#E9F6EE;color:#15803D;font-weight:700;font-size:15px}.pdMpV b{font-size:17px;font-weight:800;color:#15803D;white-space:nowrap}.pdMpV.bad{background:#FDE8E8;color:#B42318}.pdMpV.bad b{color:#B42318}</style>';
  const mpNum=v=>Number(String(v??'').replace(',','.').replace(/[^\d.]/g,''))||0;
  const mpVuelto=(v,tot)=>{const m=mpNum(v),t=Number(tot)||0,S=x=>'S/ '+(Math.round(x*100)/100).toFixed(2);if(!m||!t)return '';const d=Math.round((m-t)*100)/100;
    return d<0?`<div class="pdMpV bad"><span>Le faltan</span><b>${S(-d)}</b></div>`:d>0?`<div class="pdMpV"><span>Su vuelto</span><b>${S(d)}</b></div>`:`<div class="pdMpV"><span>Paga exacto</span><b>Sin vuelto</b></div>`};
  const mpCampo=(act,val,ph,attr)=>`${MP_CSS}<div class="pdMp"><label>¿Con cuánto paga? (para el vuelto)</label><input inputmode="decimal" autocomplete="off" ${attr||`data-act="${act}"`} value="${String(val??'').replace(/"/g,'&quot;')}" placeholder="${ph||'Ej. 100'}"></div>`;
    const MPV=window.__pdxM=window.__pdxM||{};
    const waCli=`<button type="button" class="b g" data-act="wa">${U.I.wa}${e===0?'Confirmar con el cliente por WhatsApp':'Escribir al cliente por WhatsApp'}</button>`;
    /* 1 · Aceptar */
    {const s=steps[0];s.sum='Aceptado · listo en '+tmin+' min';
      /* tarjeta del pago: cuánto es, con cuánto paga y su vuelto */
      const vt=Math.round((pagaCon-tot)*100)/100;
      const fp=(k,v,css)=>`<div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:6px 0;${css||''}"><span>${k}</span><b style="text-align:right;white-space:nowrap">${v}</b></div>`;
      let h=quePidio(det);
      h+=`<div style="${CS}"><div style="${TS}">Detalle del pago</div>`+
        fp('Productos',M(o.subtotal),'color:#6B5E55')+fp('Delivery',M(o.costo_delivery),'color:#6B5E55')+
        fp('<b>Total</b>',`<span style="font-size:26px">${M(tot)}</span>`,'border-top:1px solid #F1E4DA;margin-top:4px;padding-top:10px')+
        `<div style="border-top:1px solid #F1E4DA;margin-top:6px;padding-top:6px">`+fp('Paga con',yape(o)?'Yape':pagaCon>0?'Efectivo '+M(pagaCon):'Efectivo')+`</div>`+
        (!yape(o)&&pagaCon>0?(vt>0.004?fp('<b>Vuelto</b>',`<span style="font-size:20px">${M(vt)}</span>`,'margin-top:4px;padding:10px 12px;border-radius:12px;background:#E9F6EE;color:#15803D'):fp('Vuelto','No necesita','color:#15803D')):'')+`</div>`;
      const dir=limpia(o.direccion_entrega);
      const fe=(k,v)=>`<div style="display:flex;justify-content:space-between;gap:12px;padding:5px 0"><span style="color:#6B5E55">${k}</span><b style="text-align:right;min-width:0;overflow-wrap:anywhere">${v}</b></div>`;
      /* La entrega (cliente y dirección) no se muestra al negocio */
      h+=waCli;
      if(e!==0){}
      else if(!yape(o)){
        
      }else{
        const sel=P[id]||'';
        h+=U.note(E(cli)+' eligió pagar con <b>Yape</b>. Cuando te responda por WhatsApp, marca cómo quedó el pago.')+
          `<div style="${CS}"><div style="${TS}">¿Cómo quedó el pago?</div><div class="opts" data-act="pago">${[['efectivo','Paga en efectivo','Cambió de idea: el motorizado le cobra todo y lleva el vuelto'],['yape_negocio','Paga todo al recibir con mi Yape','El motorizado muestra tu QR'],['solo_delivery','Me pagó productos, falta el delivery','El motorizado cobra el delivery con el QR de Pidemás'],['pagado','Cliente pagó todo, yo pago','Tú yapeas el delivery a Pidemás']].map(x=>`<button type="button" class="opt${x[0]===sel?' on':''}" data-k="${x[0]}"${x[0]==='efectivo'&&sel==='efectivo'?' style="border-bottom-left-radius:0;border-bottom-right-radius:0;margin-bottom:0"':''}><b>${x[1]}</b><span>${x[2]}</span></button>`+(x[0]==='efectivo'&&sel==='efectivo'?`<div style="margin-top:-9px;padding:6px 14px 14px;border:1.5px solid #C4410C;border-top:0;border-radius:0 0 14px 14px;background:#FFF4EC;display:flex;flex-direction:column">${mpCampo('mpago',MPV[id]||'','Total '+M(o.total))}<div data-mpv>${mpVuelto(MPV[id],o.total)}</div><span style="display:block;margin-top:10px;font-size:13.5px;line-height:1.4;color:#6B5E55">El motorizado le cobra ${M(o.total)} en efectivo. Pidemás te paga tus productos (${M(o.subtotal)}) después, en «Pagos con Pidemás».</span></div>`:'')).join('')}</div></div>`;
        if(sel==='yape_negocio'){
          h+=r.yape_qr_url?`<button type="button" class="qr" data-act="miqr"><span class="im" style="background-image:url('${E(r.yape_qr_url)}')"></span><span class="t"><span class="k">Tu Yape</span><span class="a">${E(r.yape_titular||r.nombre||'')}</span><span class="b2">${E(r.yape_numero||'')}</span></span></button>`+U.note('El dinero llega directo a ti. Luego Pidemás te cobra el delivery ('+M(o.costo_delivery)+').')
            :U.st('Sube tu QR de Yape: el motorizado se lo mostrará al cliente.','mal')+`<button type="button" class="b o" data-act="subirqr">Subir mi QR</button>`;
        }else if(sel==='pagado'){
          const md=(window.__pdxD=window.__pdxD||{})[id]||'';
          h+=`<div style="${CS}"><div style="${TS}">¿Cómo le pagas el delivery (${M(o.costo_delivery)}) a Pidemás?</div><div class="opts" data-act="dmodo">${[['captura','Yapeo a Pidemás','Yapeas y avisas aquí'],['efectivo_moto','Efectivo al motorizado','Se lo das cuando recoja el pedido']].map(x=>`<button type="button" class="opt${md===x[0]?' on':''}" data-d="${x[0]}"><b>${x[1]}</b><span>${x[2]}</span></button>`).join('')}</div></div>`;
          if(md==='efectivo_moto')h+=U.note('Ten listos <b>'+M(o.costo_delivery)+'</b> en efectivo. El motorizado te los cobra al recoger el pedido; el cliente ya pagó todo.');
          else if(md==='captura'){
          const cfg=(typeof window.pdYapeCfg==='function'&&window.pdYapeCfg())||null;
          if(!cfg){h+=U.note('Cargando el Yape de Pidemás…')+`<button type="button" class="b" data-act="yapere">Reintentar</button>`;if(window.pdYapeCfgCargar)window.pdYapeCfgCargar()}
          else if(!window.pdYapeCfgCompleto()){h+=U.st('Pidemás aún no completó su Yape (falta el '+(cfg.url?'número':'QR')+'). Escríbele a Pidemás para pagarle el delivery.','mal')+`<button type="button" class="b" data-act="yapere">Volver a revisar</button>`}
          else{
          h+=`<div class="qr" style="cursor:default"><span class="im" style="background-image:url('${E(cfg.url)}')"></span><span class="t"><span class="k">Yapea ${M(o.costo_delivery)} a Pidemás</span><span class="a">${E(cfg.titular||'Pidemás')}</span><span class="b2">${E(cfg.numero)}</span></span></div>`+
            `<button type="button" class="b" data-act="copyyape">Copiar número de Yape</button>`+
            (window.pdxTieneCaptura&&window.pdxTieneCaptura(id)?U.st('Avisaste que ya yapeaste · ya puedes confirmar','ok'):U.note('Cuando yapees, toca «Ya yapeé». Pidemás confirmará que le llegó y asignará el motorizado.')+`<button type="button" class="b o" data-act="captura">Ya yapeé</button>`);
          }
          }
        }else if(sel==='solo_delivery')h+=U.note('El motorizado cobrará solo el delivery ('+M(o.costo_delivery)+') con el QR de Pidemás.');
      }
      if(e===1.5)h+=U.st(E(PAT[pa]||'Pago por confirmar'),'ok')+U.note('Confirma solo cuando hayas verificado el pago con el cliente.');
      if(e===0)h+=`<div style="${CS}"><div style="${TS}">¿En cuánto estará listo?</div><div class="grid4" style="grid-template-columns:repeat(${OT.ops.length},minmax(0,1fr))" data-act="tiempo">${OT.ops.map(x=>`<button type="button" data-n="${x.n}" class="${!PO[id]&&x.n===T[id]?'on':''}">${E(x.t)}</button>`).join('')}</div>
        <div class="opts" style="margin-top:8px"><button type="button" data-act="prog" class="opt${PO[id]?' on':''}"><b>Programar entrega</b><span>${PO[id]&&PV[id]?E(fProg(PV[id])):'Elige fecha y hora · te avisamos 30 min antes a ti, a Pidemás y al cliente'}</span></button></div>${PO[id]?`<input type="datetime-local" data-act="progval" value="${E(PV[id]||'')}" min="${E(progDef().slice(0,10)+'T00:00')}" style="width:100%;box-sizing:border-box;height:52px;margin-top:8px;border-radius:14px;border:1.5px solid #F1E4DA;padding:0 14px;font:600 16px inherit;background:#fff;color:#1F1A17">`:''}</div>`;
      const nota0=String(o.observaciones||'').replace(/__PIDEMAS_[A-Z0-9_]+__(\{[^]*?\})?/g,'').replace(/https?:\/\/\S+/g,'').split(/\s+[·|]\s+/).map(x=>x.trim()).filter(x=>x&&!/^(Pago Yape:|Ubicaci|DELIVERY PAGADO|PRODUCTO_MAYOR)/i.test(x));const nota=(window.pdNotas?pdNotas(nota0):nota0).filter(x=>/[\p{L}\p{N}]/u.test(x)).join(' · ');
      if(nota)h+=card('Nota del cliente',E(nota));
      if(/PRODUCTO_MAYOR_18_VERIFICAR_DNI/.test(String(o.observaciones||'')))h+=U.st('Producto +18: el motorizado verificará el DNI del cliente.','mal');
      s.body=h;}
    /* 2 · Preparar */
    {const s=steps[1];s.locked='Se muestra al aceptar el pedido';s.sum='Listo'+(o.listo_para_recojo_en?' a las '+U.hora(o.listo_para_recojo_en):'');
      s.body=quePidio(det,'Qué preparar')+card('Debe estar listo en',`<div style="font-size:34px;font-weight:800;line-height:1.1">${E(tmin)} min</div>${listoA?`<div style="margin-top:4px;font-size:14px;color:#6B5E55">Le dijimos al cliente aprox. ${E(listoA)}</div>`:''}`)+
        card('Motorizado',o.motorizado_id?'<b>'+E(mn)+'</b> '+(o.en_local_en?'ya llegó a tu local.':'va en camino a tu local.'):'Pidemás está asignando un motorizado.');}
    /* 3 · Entregar al motorizado */
    {const s=steps[2];s.locked='Se muestra cuando el pedido esté listo';s.sum='Entregado a '+mn+(o.en_camino_en?' · '+U.hora(o.en_camino_en):'');
      s.body=quePidio(det,'Qué entregar')+card('Motorizado',o.motorizado_id?'<b>'+E(mn)+'</b> · '+(o.en_local_en?'llegó a tu local':'va camino a tu local'):'Pidemás está asignando un motorizado.')+
        (o.en_local_en?U.code('Pídele el código',o.codigo_recojo||U.ref(id),'Compáralo antes de entregarle el pedido'):U.note('Cuando llegue te mostraremos el código para compararlo.'));}

    const m={kicker:'Pedido '+U.ref(id),steps,err:error,acts:{}};
    if(e===-1){m.title='Pedido cancelado';m.chip='Cancelado';m.chipCls='mal';steps.forEach(s=>s.state='locked');m.fin={mal:true,title:'Este pedido fue cancelado',text:o.motivo_cancelacion||''};return m}
    if(e>=9){const ent=st(o)==='entregado';m.title=ent?'Entregado al cliente':'Entregado al motorizado';m.chip='Listo';m.chipCls='ok';
      const lines=[];
      if(pa==='yape_negocio')lines.push(E(cli)+' te paga '+M(o.total)+' con tu Yape'+(o.yape_negocio_estado==='llego'?' · confirmado':''));
      else if(pa==='pagado')lines.push('El cliente ya te pagó todo');
      else lines.push('El motorizado cobra '+M(pa==='solo_delivery'?o.costo_delivery:o.total)+' al cliente');
      if(pa==='yape_negocio'||pa==='solo_delivery')lines.push('Después Pidemás te cobra el delivery ('+M(o.costo_delivery)+'). Lo ves en «Mis pagos».');
      m.fin={title:ent?'Pedido entregado':'Pedido entregado al motorizado',text:ent?'El cliente ya recibió su pedido.':'Ahora va en camino a '+cli+'. Te avisamos cuando lo entregue.',lines};return m}
    const titles=[e===1.5?'Confirma el pago':'Pedido nuevo','Prepara el pedido','Entrega al motorizado'];
    m.title=titles[pos]||'';m.chip='Paso '+(pos+1)+' de '+steps.length;
    if(e===0){const mpMal=P[id]==='efectivo'&&mpNum(MPV[id])+0.004<(Number(o.total)||0);const bloqF=()=>{const mpMal=P[id]==='efectivo'&&mpNum(MPV[id])+0.004<(Number(o.total)||0);return yape(o)&&(mpMal||!P[id]||(P[id]==='pagado'&&!(window.__pdxD[id]==='efectivo_moto'||(window.__pdxD[id]==='captura'&&window.pdxTieneCaptura&&window.pdxTieneCaptura(id))))||(P[id]==='yape_negocio'&&!r.yape_qr_url))};const bloq=bloqF();window.__pdxBloq=window.__pdxBloq||{};window.__pdxBloq[id]=bloqF;;
      m.cta={label:'Aceptar y enviar a Pidemás',get off(){return bloqF()},hint:bloq?(!P[id]?'Elige cómo quedó el pago para continuar':mpMal?'Escribe con cuánto paga el cliente para continuar':P[id]==='pagado'?(window.__pdxD[id]==='captura'?'Yapea el delivery y toca «Ya yapeé» para continuar':'Elige cómo pagas el delivery para continuar'):'Sube tu QR de Yape para continuar'):'',run:()=>correr('pdxConfirmar',id)};}
    else if(e===1.5)m.cta={label:'Pago recibido',run:()=>correr('businessConfirmPayment',id)};
    else if(e===2)m.cta={label:'Pedido listo',green:true,run:()=>correr('businessMarkReady',id)};
    else if(e===3){m.cta=null;m.alt=null}
    if(typeof window.pdnAnulable==='function'&&window.pdnAnulable(o)){m.alt=(m.alt||[]).concat([{label:'No puedo atender este pedido',mal:true,run:()=>{if(typeof window.pdnAnular==='function')window.pdnAnular(id)}}])}
    m.acts={
      tiempo:(box,ev)=>{const b=ev.target.closest('[data-n]');if(!b)return;T[id]=Number(b.dataset.n);PO[id]=false;delete PV[id];PdPasos.render()},
      prog:()=>{PO[id]=!PO[id];if(PO[id]&&!PV[id])PV[id]=progDef();PdPasos.render()},
      progval:b=>{PV[id]=b.value},
      mpago:inp=>{inp.value=inp.value.replace(/[^\d.,]/g,'');MPV[id]=inp.value;const r0=inp.getRootNode(),n=r0.querySelector('[data-mpv]');if(n)n.innerHTML=mpVuelto(inp.value,o.total);const ok=!(window.__pdxBloq&&window.__pdxBloq[id]?window.__pdxBloq[id]():false);const sl=r0.querySelector('.sl');if(sl){sl.classList.toggle('off',!ok);sl.setAttribute('aria-disabled',String(!ok));const hn=sl.nextElementSibling;if(hn&&hn.classList.contains('hint'))hn.textContent=ok?'Desliza hacia la derecha para avanzar':'Escribe con cuánto paga el cliente para continuar'}},
      pago:(box,ev)=>{const b=ev.target.closest('[data-k]');if(!b)return;/* tocar otra vez la opción elegida la cierra */const k=P[id]===b.dataset.k?'':b.dataset.k;P[id]=k;if(typeof window.pdxPago==='function')try{window.pdxPago(id,k)}catch(_){}PdPasos.render()},
      wa:()=>{if(typeof window.businessWhatsApp==='function')window.businessWhatsApp(id)},
      captura:()=>{if(typeof window.pdxCapturaDelivery==='function')window.pdxCapturaDelivery(id)},
      yapere:async()=>{if(window.pdYapeCfgCargar){await window.pdYapeCfgCargar(true)}PdPasos.render()},
      copyyape:async(b)=>{const c=window.pdYapeCfg&&window.pdYapeCfg();if(!c||!c.numero)return;const t=String(c.numero);let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(_){try{const x=document.createElement('textarea');x.value=t;x.style.cssText='position:fixed;opacity:0';document.body.appendChild(x);x.select();ok=document.execCommand('copy');x.remove()}catch(__){}}
        b.textContent=ok?'Número copiado ✓':'No se pudo copiar';setTimeout(()=>{if(b.isConnected)b.textContent='Copiar número de Yape'},1800)},
      dmodo:(box,ev)=>{const b=ev.target.closest('[data-d]');if(!b)return;(window.__pdxD=window.__pdxD||{})[id]=b.dataset.d;PdPasos.render()},
      subirqr:()=>{if(typeof window.pdNegYape==='function')window.pdNegYape()},
      miqr:()=>{}
    };
    return m;
  }
  function abrir(id){abierto=String(id);error='';PdPasos.open(modelo,{onClose:()=>{abierto=null}})}
  window.pdAbrirPasosNeg=abrir;
  /* Tarjeta del pedido, botón «Detalle», avisos y campana abren esta vista */
  const f=function(id){return abrir(id)};f.__pasos=1;
  function enganchar(){if(window.pdoAbrir!==f)window.pdoAbrir=f;if(window.pdbOpen!==f)window.pdbOpen=f}
  enganchar();setInterval(enganchar,1000);
})();
