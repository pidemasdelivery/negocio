/* Etapa 2 · El negocio acepta con tiempo de preparación (después de que Pidemás confirma). */
(function(){
  if(window.__pdFlowNeg)return; window.__pdFlowNeg=true;
  window.__pdxT=window.__pdxT||{};
  window.pdxTiempo=function(id,m){
    window.__pdxT[id]=m;
    const card=document.querySelector(`[data-order="${CSS.escape(String(id))}"]`);
    card&&card.querySelectorAll('.x-tChips button').forEach(b=>b.classList.toggle('on',b.textContent.trim()===m+' min'));
  };
  window.__pdxP=window.__pdxP||{};
  window.pdxPago=function(id,k){
    window.__pdxP[id]=k;
    const card=document.querySelector(`[data-order="${CSS.escape(String(id))}"]`);
    card&&card.querySelectorAll('.x-pChips button').forEach(b=>b.classList.toggle('on',b.dataset.p===k));
  };
  window.pdxConfirmar=async function(id){
    const o=(typeof businessOrders!=='undefined'?businessOrders:[]).find(x=>String(x.id)===String(id));if(!o)return;
    const pago=window.__pdxP[id];
    if(!pago){show($('businessOrdersMsg'),'Primero coordina el pago con el cliente y elige cómo quedó.');document.querySelector(`[data-order="${CSS.escape(String(id))}"] .x-pChips`)?.scrollIntoView({behavior:'smooth',block:'center'});return}
    const min=window.__pdxT[id]||15,now=new Date().toISOString();const prog=pdxProg(id);if(prog===false)return;
    if(pago==='yape_negocio'){const rr=(typeof restaurant!=='undefined'&&restaurant)||{};if(!rr.yape_qr_url){show($('businessOrdersMsg'),'Primero sube tu QR de Yape: el motorizado se lo mostrará al cliente para que pague.');if(typeof window.pdNegYape==='function')window.pdNegYape();return}}
    const txt={efectivo:'el motorizado cobrará todo en efectivo',yape:'el motorizado cobrará todo con Yape (QR)',yape_negocio:'el motorizado cobrará todo con TU QR de Yape (el dinero llega a tu cuenta) y luego Pidemás te cobrará el delivery',solo_delivery:'el motorizado cobrará solo el delivery',pagado:(window.__pdxD&&window.__pdxD[id]==='efectivo_moto')?'el motorizado no le cobrará nada al cliente, pero te cobrará el delivery en efectivo al recoger el pedido':'el motorizado no cobrará nada (tú ya pagaste el delivery a Pidemás)'}[pago];
    if(!(await pdConfirmar('¿Confirmas el pedido? Se enviará a Pidemás para asignar motorizado y '+txt+'.')))return;
    const patch={estado:'confirmado',pago_acordado:pago,metodo_pago:pago==='yape_negocio'?'yape':pago==='pagado'?(o.metodo_pago||'yape'):pago==='solo_delivery'?(String(o.metodo_pago||'').toLowerCase()==='efectivo'?'efectivo':'yape'):pago,pago_confirmado:pago==='pagado',pago_negocio_confirmado:true,pago_negocio_confirmado_en:now,negocio_aceptado_en:now,tiempo_preparacion_min:prog?null:min};
    if(prog){patch.programado_para=prog;patch.recordatorio_prog_en=null}
    if(pago==='efectivo'){const m=Number(String((window.__pdxM||{})[id]||'').replace(',','.'))||0,tot=Number(o.total)||0;
      if(m>0){const base=String(o.observaciones||'').replace(/\s*\|?\s*__PIDEMAS_PAGO_EFECTIVO__\{[^{}]*\}/g,'').trim();patch.observaciones=[base,'__PIDEMAS_PAGO_EFECTIVO__'+JSON.stringify({monto:m,vuelto:Math.max(0,Math.round((m-tot)*100)/100),subtotal:Number(o.subtotal)||0,delivery:Number(o.costo_delivery)||0,total:tot,cambio_negocio:true})].filter(Boolean).join(' | ')}}
    if(pago==='pagado'){
      if(window.__pdxD&&window.__pdxD[id]==='efectivo_moto'){patch.delivery_pago_negocio='efectivo_moto';patch.observaciones=[o.observaciones||'','DELIVERY: EL NEGOCIO LO PAGA EN EFECTIVO AL MOTORIZADO AL RECOGER'].filter(Boolean).join(' | ')}
      else if(window.pdxTieneCaptura&&window.pdxTieneCaptura(id)){patch.delivery_pago_negocio='captura';patch.observaciones=[o.observaciones||'','DELIVERY PAGADO POR EL NEGOCIO A PIDEMÁS (captura subida en la app)'].filter(Boolean).join(' | ')}
    }
    await updateBusinessOrder(id,patch,prog?'Pedido confirmado y enviado a Pidemás. Entrega programada: '+pdxProgTxt(prog)+'. Te avisamos 30 min antes.':'Pedido confirmado y enviado a Pidemás. Prepáralo: estará listo en '+min+' min.');
  };
  /* Entrega programada (fecha y hora elegidas en «Programar entrega»): null si no se programó, false si la fecha no sirve */
  function pdxProg(id){if(!(window.__pdxPO&&window.__pdxPO[id]))return null;const t=new Date((window.__pdxProg||{})[id]||'').getTime();if(!t||t<Date.now()+5*60000){try{show($('businessOrdersMsg'),'Elige la fecha y hora de la entrega programada (que sea más tarde que ahora).')}catch(_){}return false}return new Date(t).toISOString()}
  function pdxProgTxt(iso){try{return new Date(iso).toLocaleString('es-PE',{timeZone:'America/Lima',weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}catch(_){return ''}}
  window.pdxAceptar=async function(id){
    const min=window.__pdxT[id]||15;
    if(typeof updateBusinessOrder!=='function')return;
    const prog=pdxProg(id);if(prog===false)return;
    await updateBusinessOrder(id,prog?{negocio_aceptado_en:new Date().toISOString(),tiempo_preparacion_min:null,programado_para:prog,recordatorio_prog_en:null}:{negocio_aceptado_en:new Date().toISOString(),tiempo_preparacion_min:min},prog?'Pedido aceptado. Entrega programada: '+pdxProgTxt(prog)+'. Te avisamos 30 min antes.':'Pedido aceptado. El motorizado y el cliente verán que estará listo en '+min+' min.');
  };
})();
