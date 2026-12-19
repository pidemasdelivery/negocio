/* ===== Pidemás · Negocio · Pagar el delivery a Pidemás =====
   Muestra el Yape de Pidemás y pide subir la captura del pago. La captura se guarda en el
   almacenamiento privado «pagos-negocios» (carpeta del negocio) y se anota en cada pedido
   (delivery_captura_url / delivery_captura_en). Pidemás la revisa y marca el delivery como cobrado.
   Uso: pdPagarDelivery({negocioId, pedidos:[{id,costo_delivery}]}) → Promise<{ids}|null> */
(function(){
  if(window.pdPagarDelivery)return;
  const D=()=>{try{return db}catch(e){return window.db}};
  const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const M=n=>'S/ '+(Number(n)||0).toFixed(2);
  const MAX=10*1024*1024;

  /* Yape de Pidemás tal como lo guardó el admin (sin datos por defecto: si falta algo, no se deja pagar) */
  async function cfgYape(forzar){
    try{
      if(typeof window.pdYapeCfgCargar==='function'){await window.pdYapeCfgCargar(forzar);return window.pdYapeCfg&&window.pdYapeCfg()||null}
      const u=D().storage.from('restaurantes').getPublicUrl('config/yape.json').data.publicUrl;
      const r=await fetch(u+(u.includes('?')?'&':'?')+'t='+Date.now(),{cache:'no-store'});
      return r.ok?await r.json():null;
    }catch(e){return null}
  }
  const completo=c=>!!(c&&String(c.numero||'').trim()&&String(c.url||'').trim());

  const CSS=`
  :host{all:initial;position:fixed;inset:0;z-index:2147483647;display:block;font-family:PdInter,Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:#1F1A17;-webkit-text-size-adjust:100%}
  *{box-sizing:border-box}
  .tapa{position:absolute;inset:0;background:rgba(31,26,23,.5)}
  .hoja{position:absolute;left:0;right:0;bottom:0;max-height:94%;display:flex;flex-direction:column;background:#FDF8F4;border-radius:24px 24px 0 0;box-shadow:0 -8px 30px rgba(0,0,0,.18)}
  @media(min-width:640px){.hoja{left:50%;right:auto;width:440px;transform:translateX(-50%)}}
  .hd{display:flex;align-items:center;gap:12px;padding:16px 16px 10px}
  .hd b{flex:1;font-size:19px;font-weight:800;line-height:1.2}
  .x{width:40px;height:40px;border-radius:12px;border:1.5px solid #EBDDD2;background:#fff;font-size:20px;line-height:1;color:#1F1A17}
  .cu{overflow-y:auto;-webkit-overflow-scrolling:touch;padding:4px 16px 16px;display:flex;flex-direction:column;gap:12px}
  .amt{background:#FDEBDF;border-radius:18px;padding:14px;text-align:center}
  .amt .k{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#9A330A}
  .amt .n{font-size:34px;font-weight:800;margin-top:2px}
  .amt .p{display:inline-block;margin-top:6px;background:#fff;border-radius:999px;padding:4px 12px;font-size:13px;font-weight:700}
  .yp{background:#fff;border:1.5px solid #EBDDD2;border-radius:18px;padding:14px;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center}
  .yp .l{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#6B5E55}
  .yp img{width:170px;height:170px;object-fit:contain;border-radius:12px;background:#fff}
  .yp .nu{font-size:28px;font-weight:800;letter-spacing:.03em}
  .yp .ti{font-size:15px;color:#6B5E55;font-weight:600}
  .b{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:52px;border-radius:14px;border:1.5px solid #EBDDD2;background:#fff;color:#1F1A17;font:700 16px PdInter,Inter,system-ui,sans-serif}
  .b.o{background:#C4410C;border-color:#C4410C;color:#fff}
  .b.s{height:44px;font-size:15px;width:auto;padding:0 16px}
  .b[disabled]{opacity:.45}
  .pa{font-size:15px;line-height:1.45;color:#3B322C}
  .pa b{font-weight:800}
  .sub{border:2px dashed #EBB896;border-radius:16px;background:#FFF9F5;padding:12px;display:flex;flex-direction:column;gap:10px}
  .sub .t{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#9A330A}
  .sub img{max-width:100%;max-height:200px;border-radius:12px;object-fit:contain;align-self:center}
  .sub .f{font-size:14px;font-weight:600;color:#0F5E2E;word-break:break-all}
  .er{background:#FDE8E8;color:#9B1C1C;font-weight:700;font-size:14px;border-radius:12px;padding:10px 12px}
  .nt{font-size:13.5px;color:#6B5E55;line-height:1.4}
  .ft{padding:12px 16px 16px;border-top:1px solid #F1E4DA;display:flex;flex-direction:column;gap:8px}
  input[type=file]{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}
  `;

  function abrir(opt){
    return new Promise(resolve=>{
      const pedidos=(opt&&opt.pedidos||[]).filter(p=>p&&p.id);
      const negocioId=opt&&opt.negocioId;
      if(!pedidos.length||!negocioId){resolve(null);return}
      const total=Math.round(pedidos.reduce((s,p)=>s+(Number(p.costo_delivery)||0),0)*100)/100;
      const ids=pedidos.map(p=>String(p.id));
      const host=document.createElement('pd-pagar-delivery');host.setAttribute('data-pd-aislado','1');
      const r=host.attachShadow({mode:'open'});
      let cfg=null,cargando=true,file=null,prev='',err='',enviando=false,subida=null;
      const fin=v=>{try{if(prev)URL.revokeObjectURL(prev)}catch(_){}host.remove();resolve(v)};
      function pintar(){
        const esImg=file&&/^image\//.test(file.type||'');
        r.innerHTML=`<style>${CSS}</style><div class="tapa" data-k="cerrar"></div>
        <div class="hoja" role="dialog" aria-modal="true" aria-label="Pagar el delivery a Pidemás">
          <div class="hd"><b>Paga el delivery a Pidemás</b><button type="button" class="x" data-k="cerrar" aria-label="Cerrar">×</button></div>
          <div class="cu">
            <div class="amt"><div class="k">Total a pagar</div><div class="n">${M(total)}</div><div class="p">${pedidos.length} pedido${pedidos.length===1?'':'s'} · delivery</div></div>
            <div class="yp"><div class="l">Yape de Pidemás</div>
              ${cargando?'<div class="ti">Cargando el Yape de Pidemás…</div>':completo(cfg)?`<img src="${E(cfg.url)}" alt="QR de Yape de Pidemás">
              <div class="nu">${E(cfg.numero)}</div><div class="ti">${E(cfg.titular||'Pidemás')}</div>
              <button type="button" class="b s" data-k="copiar">Copiar número</button>`:`<div class="er">${cfg?'Pidemás aún no completó su Yape (falta el '+(cfg.url?'número':'QR')+'). Escríbele a Pidemás.':'No se pudo cargar el Yape de Pidemás. Revisa tu internet.'}</div><button type="button" class="b s" data-k="recargar">Reintentar</button>`}</div>
            <div class="pa"><b>1.</b> Yapea <b>${M(total)}</b> al número de arriba.<br><b>2.</b> Manda la captura por WhatsApp con el botón verde.<br><b>3.</b> Toca «Ya yapeé» para avisar a Pidemás, que confirmará que le llegó el Yape.</div>
            <a href="https://wa.me/51986233533?text=${encodeURIComponent(['*CAPTURA DEL YAPE · DELIVERY*','','Monto: *'+M(total)+'*','Pedidos: '+pedidos.map(p=>'*#'+String(p.id).slice(0,8).toUpperCase()+'*').join(', '),'','Adjunto la captura.'].join('\n'))}" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;width:100%;min-height:50px;padding:12px;border-radius:14px;border:1.5px solid #1F8A4C;background:#fff;color:#15803D;font-weight:800;font-size:16px;text-decoration:none;font-family:inherit">Enviar captura por WhatsApp a Pidemás</a>
            ${err?`<div class="er">${E(err)}</div>`:''}
            <div class="nt">Pidemás confirmará que le llegó el Yape y marcará el delivery como cobrado.</div>
          </div>
          <div class="ft"><button type="button" class="b o" data-k="enviar" ${!enviando&&completo(cfg)?'':'disabled'}>${enviando?'Enviando…':'Ya yapeé · '+M(total)}</button></div>
        </div>`;
      }
      async function enviar(){
        if(enviando)return;
        enviando=true;err='';pintar();
        try{
          const ahora=new Date().toISOString();
          const q=await D().from('pedidos').update({delivery_captura_en:ahora}).in('id',ids).eq('negocio_id',negocioId).select('id');
          if(q.error)throw new Error('No se pudo guardar el pago. '+(q.error.message||''));
          if(!q.data||q.data.length!==ids.length)throw new Error('No se pudo guardar el pago en todos los pedidos. Intenta de nuevo.');
          fin({ids,path:null});
        }catch(e){enviando=false;err=String(e&&e.message||e);pintar()}
      }
      r.addEventListener('click',async e=>{
        const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k;
        if(k==='cerrar'){if(!enviando)fin(null);return}
        if(k==='elegir'){const i=r.querySelector('input[type=file]');if(i)i.click();return}
        if(k==='enviar'){if(!completo(cfg))return;enviar();return}
        if(k==='recargar'){cargando=true;pintar();cfgYape(true).then(c=>{cfg=c;cargando=false;if(host.isConnected)pintar()});return}
        if(k==='copiar'){
          const t=String(cfg&&cfg.numero||'');let ok=false;
          try{await navigator.clipboard.writeText(t);ok=true}catch(_){
            try{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();ok=document.execCommand('copy');a.remove()}catch(__){}}
          b.textContent=ok?'Número copiado ✓':'No se pudo copiar';setTimeout(()=>{if(b.isConnected)b.textContent='Copiar número'},1800);
        }
      });
      document.body.appendChild(host);pintar();
      cfgYape().then(c=>{cfg=c;cargando=false;if(host.isConnected&&!enviando)pintar()});
    });
  }
  window.pdPagarDelivery=abrir;
})();
