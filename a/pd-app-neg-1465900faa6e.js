window.pdAbrirGuia=function(url,y,titulo){try{
  titulo=titulo||'Guía de uso';
  var old=document.querySelector('pd-guia-visor');if(old&&old.__cerrar)old.__cerrar();
  try{sessionStorage.setItem('pdGuiaUrl',url);sessionStorage.setItem('pdGuiaT',titulo)}catch(_){}
  var host=document.createElement('pd-guia-visor');
  host.style.cssText='all:initial;position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483647;display:block;background:#FFF9F5;overscroll-behavior:none';
  var r=host.attachShadow({mode:'open'});
  r.innerHTML='<style>:host{all:initial}*{box-sizing:border-box}.v{position:absolute;inset:0;display:flex;flex-direction:column;background:#FFF9F5}.h{flex:0 0 auto;display:flex;align-items:center;gap:12px;padding:calc(env(safe-area-inset-top,0px) + 10px) 14px 10px;background:#FFF9F5;border-bottom:1px solid #F1E4DA}.x{width:44px;height:44px;border-radius:14px;border:1px solid #F1E4DA;background:#fff;display:flex;align-items:center;justify-content:center;padding:0;margin:0;cursor:pointer;-webkit-tap-highlight-color:transparent}.x svg{width:22px;height:22px;display:block}.t{font:800 18px Inter,system-ui,-apple-system,sans-serif;color:#1F1A17}.c{flex:1 1 auto;position:relative;min-height:0;overflow:hidden}iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:block;background:#FFF9F5}</style><div class="v"><div class="h"><button class="x" type="button" aria-label="Cerrar"><svg viewBox="0 0 24 24" fill="none" stroke="#1F1A17" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button><span class="t">'+titulo+'</span></div><div class="c"><iframe title="'+titulo+'" src="'+url+(url.indexOf('?')<0?'?':'&')+'app=1"></iframe></div></div>';
  var fr=r.querySelector('iframe');
  fr.addEventListener('load',function(){try{var w=fr.contentWindow;if(y)w.scrollTo(0,y);var t=null;w.addEventListener('scroll',function(){clearTimeout(t);t=setTimeout(function(){try{sessionStorage.setItem('pdGuiaY',String(Math.round(w.scrollY)))}catch(_){}},200)},{passive:true})}catch(_){}});
  var esc=function(e){if(e.key==='Escape'&&host.isConnected){e.stopImmediatePropagation();e.preventDefault();cerrar()}};
  function cerrar(){host.remove();document.removeEventListener('keydown',esc,true);try{sessionStorage.removeItem('pdGuiaUrl');sessionStorage.removeItem('pdGuiaY');sessionStorage.removeItem('pdGuiaT')}catch(_){}}
  host.__cerrar=cerrar;
  document.addEventListener('keydown',esc,true);
  r.querySelector('.x').onclick=function(){cerrar()};
  (document.body||document.documentElement).appendChild(host);
}catch(e){window.open(url,'_blank','noopener')}};
(function(){try{var u=sessionStorage.getItem('pdGuiaUrl');if(u&&/^https:\/\/pidemas\.pe\/(guia|reglamento)/.test(u)){var y=parseInt(sessionStorage.getItem('pdGuiaY')||'0',10)||0;setTimeout(function(){window.pdAbrirGuia(u,y,sessionStorage.getItem('pdGuiaT')||'')},700)}}catch(_){}})();
/* ===== Pidemás · Negocio · app nueva =====
   Todo el panel del negocio (Inicio, Pedidos, Productos, Perfil y sus páginas) como páginas completas
   dentro de una caja aislada (Shadow DOM), con el diseño del pedido por pasos. Sin ventanas encima.
   Usa los datos y las acciones de la app de siempre. */
(function(){
  if(window.__pdAppNeg||!window.PdPasos)return;window.__pdAppNeg=1;
  const U=PdPasos.util,E=U.E,M=U.money;
  const $=id=>document.getElementById(id);
  const R=()=>{try{return restaurant}catch(e){return null}};
  const PR=()=>{try{return Array.isArray(products)?products:[]}catch(e){return []}};
  const CT=()=>{try{return Array.isArray(categories)?categories:[]}catch(e){return []}};
  const BO=()=>{try{return Array.isArray(businessOrders)?businessOrders:[]}catch(e){return []}};
  const D=()=>{try{return db}catch(e){return window.db}};
  const est=o=>String(o?.estado||'').toLowerCase().trim();
  const T=v=>v?new Date(v).getTime()||0:0;
  const subt=o=>{const s=Number(o.subtotal);if(Number.isFinite(s))return s;const t=Number(o.total),d=Number(o.costo_delivery);return Number.isFinite(t)?t-(Number.isFinite(d)?d:0):0};
  const ref=U.ref,hora=U.hora;
  const diaLima=t=>new Date(t).toLocaleDateString('en-CA',{timeZone:'America/Lima'});
  const porDiaN=(L,fd,fila)=>{let k0=null;return L.map(x=>{const v=fd(x),k=v?diaLima(v):'',hd=k!==k0&&k?`<div style="font-size:12.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#9A330A;padding:12px 0 6px;border-bottom:1px solid #F1E4DA">${E((k===diaLima(Date.now())?'Hoy · ':k===diaLima(Date.now()-864e5)?'Ayer · ':'')+new Date(k+'T12:00:00-05:00').toLocaleDateString('es-PE',{timeZone:'America/Lima',weekday:'long',day:'numeric',month:'long'}))}</div>`:'';k0=k;return hd+fila(x)}).join('')};
  const fecha=t=>{if(!t)return '';const d=new Date(t);return diaLima(d)===diaLima(Date.now())?'Hoy '+hora(d):d.toLocaleDateString('es-PE',{day:'2-digit',month:'short',timeZone:'America/Lima'}).replace('.','')+' · '+hora(d)};
  const aviso=t=>(window.pdAviso||alert)(t);
  const exito=t=>{if(window.pdExito)window.pdExito(t);else aviso(t)};
  const confirmar=t=>window.pdConfirmar?window.pdConfirmar(t):Promise.resolve(confirm(t));

  /* Eliminar una categoría: el usuario elige si borra también sus productos */
  window.pdElegirBorrarCat=function(nombre,n){
    const Es=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    if(window.pdVentana)return window.pdVentana({ic:'mal',titulo:'¿Eliminar la categoría «'+nombre+'»?',
      html:n?`<p>Tiene <b style="color:#1F1A17">${n} producto${n===1?'':'s'}</b>. Si no marcas la casilla, ${n===1?'se queda':'se quedan'} en tu carta sin categoría.</p><label style="display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;border:1px solid #F1E4DA;cursor:pointer;font-size:15px;font-weight:700"><input type="checkbox" id="pdCatTodo" style="width:22px;height:22px;accent-color:#B42318;flex:0 0 auto;margin:0">Borrar también ${n===1?'su producto':'sus '+n+' productos'}</label>`:'',
      botones:[{k:'',t:'Cancelar'},{k:'si',t:'Sí, continuar',c:'r'}],cancelar:false,
      valor:(k,r)=>k==='si'?(r.getElementById('pdCatTodo')&&r.getElementById('pdCatTodo').checked?'todo':'solo'):null});
    return Promise.resolve(confirm('¿Eliminar la categoría «'+nombre+'»?')?'solo':null)};
  window.pdElegirBorrarCatViejo=function(nombre,n){return new Promise(res=>{
    const Es=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const w=document.createElement('div');w.className='pdfxPregunta';w.setAttribute('data-pd-aislado','1');
    w.setAttribute('style','position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:rgba(31,26,23,.4);padding:16px;box-sizing:border-box;font-family:Inter,system-ui,sans-serif');
    const bt='width:100%;min-height:52px;border-radius:14px;font:800 16px Inter,system-ui,sans-serif;padding:10px 14px;cursor:pointer;';
    w.innerHTML=`<div role="dialog" aria-modal="true" style="width:100%;max-width:420px;background:#fff;border-radius:22px;padding:20px 16px 14px;box-shadow:0 14px 40px rgba(31,26,23,.25);display:flex;flex-direction:column;gap:10px;text-align:center">
      <span style="width:52px;height:52px;border-radius:50%;background:#FDE8E8;color:#B42318;display:flex;align-items:center;justify-content:center;margin:0 auto"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></span>
      <b style="font-size:19px;line-height:1.3;color:#1F1A17">Eliminar «${Es(nombre)}»</b>
      <div style="font-size:15px;line-height:1.45;color:#6B5E55">${n?`Esta categoría tiene <b style="color:#1F1A17">${n} producto${n===1?'':'s'}</b>. ¿Qué quieres hacer con ${n===1?'él':'ellos'}?`:'Esta categoría no tiene productos.'}</div>
      ${n?`<button type="button" data-r="todo" style="${bt}border:0;background:#B42318;color:#fff">${n===1?'Borrar la categoría y su producto':'Borrar la categoría y sus '+n+' productos'}</button>
      <button type="button" data-r="solo" style="${bt}border:1px solid #F1E4DA;background:#fff;color:#1F1A17">Borrar solo la categoría<br><span style="font-weight:600;font-size:13px;color:#6B5E55">Los productos se quedan, sin categoría</span></button>`
      :`<button type="button" data-r="solo" style="${bt}border:0;background:#B42318;color:#fff">Sí, eliminar</button>`}
      <button type="button" data-r="" style="${bt}border:0;background:transparent;color:#6B5E55;font-weight:700">Cancelar</button></div>`;
    const fin=v=>{w.remove();res(v||null)};w.addEventListener('click',e=>{const x=e.target.closest('[data-r]');if(x)fin(x.dataset.r);else if(e.target===w)fin(null)});
    document.body.appendChild(w);
  })};
  function preguntaDel(t){if(window.pdVentana){const [a,...b]=String(t||'').split('\n');const Es=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));return window.pdVentana({ic:'mal',titulo:a,html:b.length?'<p style="white-space:pre-line">'+Es(b.join('\n'))+'</p>':'',botones:[{k:'1',t:'Eliminar',c:'r'}]}).then(v=>v==='1')}return new Promise(res=>{
    const [a,...b]=String(t||'').split('\n');const w=document.createElement('div');w.className='pdfxPregunta';w.setAttribute('data-pd-aislado','1');
    w.setAttribute('style','position:fixed;inset:0;z-index:2147483647;display:flex;align-items:flex-end;justify-content:center;background:rgba(31,26,23,.28);font-family:Inter,system-ui,sans-serif');
    w.innerHTML=`<div role="dialog" aria-modal="true" style="width:100%;max-width:560px;margin:12px;background:#fff;border-radius:22px;padding:20px 18px 16px;box-shadow:0 14px 40px rgba(31,26,23,.25);display:flex;flex-direction:column;gap:12px"><b style="font-size:19px;line-height:1.3;color:#1F1A17">${E(a)}</b>${b.length?`<div style="font-size:15px;line-height:1.5;color:#6B5E55;white-space:pre-line">${E(b.join('\n'))}</div>`:''}<div style="display:flex;gap:10px;margin-top:4px"><button type="button" data-r="0" style="flex:1;height:52px;border-radius:14px;border:1px solid #F1E4DA;background:#fff;font:700 16px Inter,system-ui,sans-serif;color:#1F1A17">Cancelar</button><button type="button" data-r="1" style="flex:1;height:52px;border-radius:14px;border:0;background:#C4410C;color:#fff;font:800 16px Inter,system-ui,sans-serif">Sí, eliminar</button></div></div>`;
    const fin=v=>{w.remove();res(v)};w.addEventListener('click',e=>{const x=e.target.closest('[data-r]');if(x)fin(x.dataset.r==='1');else if(e.target===w)fin(false)});
    document.body.appendChild(w);setTimeout(()=>{const x=w.querySelector('[data-r="1"]');x&&x.focus()},30);
  })}

  const wa=u=>{if(typeof window.pdOpenWhatsApp==='function')window.pdOpenWhatsApp(u);else window.open(u,'_blank')};
  const adminTel=()=>{let ph='986233533';try{const c=typeof window.pdYapeCfg==='function'?window.pdYapeCfg():null;if(c&&c.whatsapp_admin)ph=String(c.whatsapp_admin)}catch(_){}ph=ph.replace(/\D/g,'');return ph.length===9?'51'+ph:ph};
  const stk=p=>{try{return typeof stockCol==='function'?stockCol(p):(p&&'stock' in p?'stock':null)}catch(e){return null}};
  const S=d=>'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
  const IC={
    home:S('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>'),box:S('<path d="M4 7h16v13H4z"/><path d="M4 7l2-3h12l2 3"/><path d="M9 11h6"/>'),
    layers:S('<path d="M4 7l8-4 8 4-8 4z"/><path d="M4 12l8 4 8-4M4 17l8 4 8-4"/>'),user:S('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
    bell:S('<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7"/><path d="M10 20a2 2 0 0 0 4 0"/>'),help:S('<circle cx="12" cy="12" r="9.5"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14"/><path d="M12 17.5v.01"/>'),
    chev:S('<path d="M9 6l6 6-6 6"/>'),clock:S('<circle cx="12" cy="12" r="9.5"/><path d="M12 7v5l3 2"/>'),chart:S('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    star:S('<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>'),refresh:S('<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>'),
    pause:S('<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>'),play:S('<path d="M7 5l12 7-12 7z"/>'),
    ban:S('<circle cx="12" cy="12" r="9.5"/><path d="M5.5 5.5l13 13"/>'),cash:S('<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>'),
    qr:S('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3M21 14v.01M14 21h7v-4"/>'),
    store:S('<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9"/><path d="M5 11v9h14v-9"/>'),
    link:S('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
    copy:S('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
    eye:S('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    tag:S('<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>'),cup:S('<path d="M6 4h12l-1.5 16h-9z"/><path d="M5.5 9h13"/>'),
    lock:S('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),sound:S('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'),
    plus:S('<path d="M12 5v14M5 12h14"/>'),minus:S('<path d="M5 12h14"/>'),back:S('<path d="M15 18l-6-6 6-6"/>'),check:S('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    camera:S('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),logout:S('<path d="M15 4h4v16h-4"/><path d="M10 8l-4 4 4 4M6 12h10"/>'),
    up:S('<path d="M12 19V5M6 11l6-6 6 6"/>'),down:S('<path d="M12 5v14M6 13l6 6 6-6"/>'),trash:S('<path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
    edit:S('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),search:S('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),doc:S('<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>'),
    pin:S('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),moto:S('<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M9 17h6l-3-7h4l2 7M12 10L10 6H7"/>')
  };
  /* ===== Tarjetas de pedido (diseño C): en curso grandes con avance y motorizado; terminados en filas ===== */
  const C_SV={'Compra':['#E1F1E6','#1F6F43','<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'],'Recojo y entrega':['#FDEBDF','#C4410C','<path d="M4 8h14l-4-4"/><path d="M20 16H6l4 4"/>'],'Encomienda':['#E2ECF8','#1D4F91','<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>'],'Negocio':['#F1E8FA','#6D3FA0','<path d="M3 10l1.5-5h15L21 10"/><path d="M4 10v10h16V10"/><path d="M9 20v-6h6v6"/>']};
  const cSvg=(d,s)=>`<svg viewBox="0 0 24 24" width="${s||14}" height="${s||14}" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const cTel=t=>{const d=String(t||'').replace(/\D/g,'');return d?(d.length===9?'51'+d:d):''};
  const C_CSS=`
.oC{display:flex;flex-direction:column;gap:12px;width:100%;box-sizing:border-box;text-align:left;color:#1F1A17;background:#FFFFFF;border:1px solid #F1E4DA;border-radius:22px;padding:16px;cursor:pointer;box-shadow:0 8px 22px rgba(31,26,23,.06)}
.oC.a{border:1.5px solid #C4410C}.oC.cNw{border:2px solid #C4410C;animation:cLate 1.6s ease-out infinite}
@keyframes cLate{0%{box-shadow:0 0 0 0 rgba(196,65,12,.45),0 8px 22px rgba(31,26,23,.06)}100%{box-shadow:0 0 0 12px rgba(196,65,12,0),0 8px 22px rgba(31,26,23,.06)}}
@media (prefers-reduced-motion:reduce){.oC.cNw{animation:none;box-shadow:0 0 0 4px rgba(196,65,12,.25)}}.oC.sl2{border:1.5px solid #C4410C;background:#FFF4EC}
.oC .cTp{display:flex;align-items:center;gap:8px;min-width:0}
.oC .cCh{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 11px;border-radius:999px;font-size:13px;font-weight:800;white-space:nowrap;min-width:0;overflow:hidden;flex:0 1 auto}.oC .cCh span{overflow:hidden;text-overflow:ellipsis}.oC .cCh svg{flex:0 0 auto}
.oC .cCod{font-size:12.5px;font-weight:800;color:#6B5E55;letter-spacing:.02em;margin-bottom:2px}
.oC .cPr{margin-left:auto;font-size:20px;font-weight:800;letter-spacing:-.01em;white-space:nowrap;flex:0 0 auto}
.oC .cNm{font-size:18px;font-weight:800;letter-spacing:-.01em;line-height:1.25;overflow-wrap:anywhere}
.oC .cDr{font-size:14px;color:#6B5E55;margin-top:2px;line-height:1.35;overflow-wrap:anywhere}
.oC .cStp{display:grid;gap:6px}
.oC .cStp>span{display:flex;flex-direction:column;gap:6px;min-width:0}
.oC .cStp i{height:5px;border-radius:3px;background:#EFE5DD}
.oC .cStp small{font-size:11px;font-weight:700;color:#8A7B71;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.oC .cStp .d i{background:#15803D}.oC .cStp .d small{color:#0F5E2E}
.oC .cStp .a i{background:#C4410C}.oC .cStp .a small{color:#9A330A}
.oC .cFt{display:flex;align-items:center;gap:10px;padding-top:12px;border-top:1px solid #F4EBE4}
.oC .cMo{flex:0 0 36px;width:36px;height:36px;border-radius:18px;background:#F6EFE9;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:800;color:#6B5E55}
.oC .cMt{flex:1 1 auto;min-width:0;display:flex;flex-direction:column}.oC .cMt b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.oC .cMt span{font-size:12px;color:#6B5E55}
.oC .cIk{flex:0 0 44px;width:44px;height:44px;border-radius:14px;border:1px solid #F1E4DA;background:#FFFFFF;display:flex;align-items:center;justify-content:center;color:#1F1A17;text-decoration:none}
.oC .cIk.g{background:#15803D;border-color:#15803D;color:#FFFFFF}
.oC .sel{flex:0 0 26px}
.oC .cAv{display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:14px;background:#FDEBDF;color:#9A330A;font-size:14px;font-weight:800}.oC .cAv i{width:8px;height:8px;border-radius:4px;background:#C4410C}.oC .cAv em{margin-left:auto;font-style:normal;font-weight:700}
.oR{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;padding:12px 14px;background:#FFFFFF;border:1px solid #F1E4DA;border-radius:16px;text-align:left;font:inherit;color:#1F1A17;min-height:62px;cursor:pointer}
.oR.sl2{border:1.5px solid #C4410C;background:#FFF4EC}
.oR .cOk{flex:0 0 32px;width:32px;height:32px;border-radius:16px;background:#E9F6EE;color:#15803D;display:flex;align-items:center;justify-content:center}
.oR .cOk.no{background:#FDE8E8;color:#B42318}
.oR .cMd{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px}.oR .cMd b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.oR .cMd span{font-size:13px;color:#6B5E55;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.oR .cMd i{font-style:normal;font-size:12.5px;font-weight:800;color:#6B5E55;letter-spacing:.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.oR em{font-style:normal;font-weight:800;font-size:15px;white-space:nowrap}
.oSec{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:800;letter-spacing:.08em;color:#6B5E55;margin:6px 4px 0;text-transform:uppercase}
`;
  /* d: {id,ref,sv,neg,precio,cliente,dir,hace,fase:{n,k,txt},pasos:[5 textos],moto:{nombre,tel,rol},sel:html,arriba:html,abajo:html,act:bool,attr} */
  function cGrande(d){
    const c=C_SV[d.sv]||C_SV['Negocio'];
    const bars=(d.pasos||[]).map((t,i)=>{const k=i+1,n=d.fase.n;const cl=n===0?'':(k<n||n>=d.pasos.length)?'d':k===n?'a':'';return `<span class="${cl}"><i></i><small>${E(t)}</small></span>`}).join('');
    const m=d.moto||null,mt=m&&cTel(m.tel);
    return `<div class="oC${d.act?' a':''}${d.nuevo?' cNw':''}${d.marcado?' sl2':''}" ${d.attr||''} role="button" tabindex="0">${d.arriba||''}
      <div class="cTp">${d.sel||''}<span class="cCh" style="background:${c[0]};color:${c[1]}">${cSvg(c[2])}<span>${E(d.neg||d.sv)}</span></span><span class="cPr">${E(d.precio)}</span></div>
      <div><div class="cCod">${E(d.ref)}${d.hace?' · '+E(d.hace):''}</div><div class="cNm">${E(d.cliente||'Cliente')}</div>${d.dir?`<div class="cDr">${E(d.dir)}</div>`:''}</div>
      ${d.pasos&&d.fase.n?`<div class="cStp" style="grid-template-columns:repeat(${d.pasos.length},minmax(0,1fr))" aria-label="Avance: ${E(d.fase.txt||'')}">${bars}</div>`:''}
      ${m&&m.nombre?`<div class="cFt"><span class="cMo">${E(String(m.nombre).trim().charAt(0).toUpperCase())}</span><span class="cMt"><b>${E(m.nombre)}</b><span>${E(m.rol||'Motorizado')}</span></span>${mt?`<a class="cIk" data-lnk href="tel:+${mt}" aria-label="Llamar a ${E(m.nombre)}">${cSvg('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',20)}</a><a class="cIk g" data-lnk href="https://wa.me/${mt}" target="_blank" rel="noopener" aria-label="WhatsApp a ${E(m.nombre)}">${cSvg('<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/>',20)}</a>`:''}</div>`:''}${d.abajo||''}</div>`;
  }
  function cFila(d){
    const no=d.fase.k==='no';
    return `<button type="button" class="oR${d.marcado?' sl2':''}" ${d.attr||''}>${d.sel||`<span class="cOk${no?' no':''}">${no?cSvg('<path d="M6 6l12 12M18 6L6 18"/>',16):cSvg('<path d="M5 12l5 5L19 7"/>',16)}</span>`}<span class="cMd"><i>${E([d.ref,d.cuando].filter(Boolean).join(' · '))}</i><b>${E(d.cliente||'Cliente')}</b><span>${E([d.neg||d.sv,d.moto&&d.moto.nombre?String(d.moto.nombre).split(' ')[0]:''].filter(Boolean).join(' · '))}</span></span><em>${E(d.precio)}</em></button>`;
  }
  const cPasos=(sv,neg)=>['Recibido','Asignado',sv==='Compra'?'Compra':neg?'En el local':'Recojo','En camino','Entregado'];
  const ESTILO=PdPasos.css+C_CSS+`
:host{z-index:2147482000}
.app{animation:none}
.hd{background:#FFFFFF;border-bottom:1px solid #F1E4DA;padding:calc(env(safe-area-inset-top,0px) + 14px) 16px 14px;display:flex;align-items:center;gap:12px;flex:0 0 auto}
.ib{position:relative;width:44px;height:44px;flex:0 0 44px;border-radius:12px;border:1px solid #F1E4DA;background:#FFFFFF;display:flex;align-items:center;justify-content:center;color:#1F1A17;padding:0;cursor:pointer}
.bd{position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;padding:0 5px;border-radius:999px;background:#C4410C;color:#FFFFFF;font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center;border:2px solid #FFFFFF;box-sizing:border-box}
.ava{flex:0 0 48px;width:48px;height:48px;border-radius:50%;background:#FDEBDF center/cover no-repeat;color:#C4410C;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:800}
.dsp{display:flex;align-items:center;gap:12px;padding:14px;border-radius:18px;background:#FFFFFF;border:1px solid #F1E4DA}
.dsp .pt{flex:0 0 12px;width:12px;height:12px;border-radius:50%;background:#15803D;box-shadow:0 0 0 5px rgba(21,128,61,.15)}
.dsp.off .pt{background:#A8988C;box-shadow:0 0 0 5px rgba(168,152,140,.18)}
.dsp .bt{height:40px;padding:0 12px;border-radius:12px;border:1px solid #F1E4DA;background:#FFFFFF;color:#1F1A17;font-size:14px;font-weight:700;display:flex;align-items:center;gap:6px;cursor:pointer}
.dsp .bt svg{color:#C4410C;width:18px;height:18px}
.oc{display:block;width:100%;text-align:left;color:#1F1A17;background:#FFFFFF;border:1px solid #F1E4DA;border-radius:18px;padding:14px;cursor:pointer;display:flex;flex-direction:column;gap:10px}
.oc.a{border:1.5px solid #C4410C;box-shadow:0 6px 18px rgba(196,65,12,.10)}
.oc .r1{display:flex;align-items:center;gap:8px}.oc .r1 b{font-size:17px}.oc .r1 small{font-size:12px;font-weight:700;color:#6B5E55;text-transform:uppercase;letter-spacing:.05em}.oc .r1 em{margin-left:auto;font-style:normal;font-size:18px;font-weight:800;color:#1F1A17}
.oc .pls{display:flex;gap:8px;flex-wrap:wrap}
.pl{display:inline-flex;align-items:center;height:28px;padding:0 10px;border-radius:999px;background:#FDEBDF;color:#9A330A;font-size:13px;font-weight:800}
.pl.n{background:#FFFFFF;border:1px solid #F1E4DA;color:#1F1A17;font-weight:700}.pl.g{background:#E9F6EE;color:#0F5E2E}
.oc .bars{display:grid;gap:6px}
.oc .ad{display:flex;gap:10px;align-items:flex-start}.oc .ad svg{color:#C4410C;flex:0 0 20px;width:20px;height:20px}.oc .ad b{display:block;font-size:15px}.oc .ad span{font-size:14px;color:#6B5E55}
.kick{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#C4410C}
.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.mt{text-align:left;padding:14px;border-radius:18px;background:#FFFFFF;border:1px solid #F1E4DA;display:flex;flex-direction:column;gap:4px;color:#1F1A17;cursor:pointer}
.mt span{font-size:13px;font-weight:600;color:#6B5E55}.mt b{font-size:24px;color:#1F1A17}.mt small{font-size:12px;color:#6B5E55}
.tl{display:flex;gap:12px;align-items:center;padding:14px;border-radius:18px;background:#FFFFFF;border:1px solid #F1E4DA;color:#1F1A17;cursor:pointer;width:100%;text-align:left}
.tl .ic{flex:0 0 44px;width:44px;height:44px;border-radius:12px;background:#FDEBDF;color:#C4410C;display:flex;align-items:center;justify-content:center}
.tl .tx{flex:1 1 0%;min-width:0;display:flex;flex-direction:column;gap:2px}.tl .tx b{font-size:16px}.tl .tx span{font-size:13px;color:#6B5E55}
.tl>svg{color:#6B5E55;flex:0 0 auto}
.seg{display:grid;gap:4px;padding:4px;border-radius:14px;background:#F6EFE9}
.seg button{height:40px;border-radius:10px;border:0;background:transparent;color:#6B5E55;font-size:14px;font-weight:600;cursor:pointer}
.seg button.on{background:#FFFFFF;box-shadow:0 1px 3px rgba(31,26,23,.10);color:#1F1A17;font-weight:800}
.vac{padding:28px 16px;text-align:center;color:#6B5E55;font-size:15px;border-radius:18px;border:1px dashed #E3CFC2;background:#FFFFFF}
.nv{flex:0 0 auto;display:flex;background:#FFFFFF;border-top:1px solid #F1E4DA;padding:2px 6px calc(env(safe-area-inset-bottom,0px) + 8px)}
.nv button{position:relative;flex:1 1 0%;display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 0 4px;border:0;background:transparent;color:#6B5E55;font-size:12px;font-weight:600;cursor:pointer}
.nv button span.i{width:52px;height:30px;border-radius:999px;display:flex;align-items:center;justify-content:center}
.nv button.on{color:#C4410C;font-weight:800}.nv button.on span.i{background:#FDEBDF}
.nv .bd{top:2px;right:calc(50% - 26px)}
.gps{display:flex;gap:10px;align-items:center;padding:12px 14px;border-radius:14px;background:#FDE8E8;color:#9B1C1C;font-size:14px;font-weight:700}
.gps button{margin-left:auto;height:36px;padding:0 12px;border-radius:10px;border:0;background:#C4410C;color:#FFFFFF;font-weight:800;cursor:pointer}

.back2{width:44px;height:44px;flex:0 0 44px;border-radius:12px;border:1px solid #F1E4DA;background:#FFFFFF;display:flex;align-items:center;justify-content:center;color:#1F1A17;padding:0;cursor:pointer}
.fld{display:flex;flex-direction:column;gap:6px}.fld label{font-size:14px;font-weight:700}
.fld input,.fld select{width:100%;height:54px;border-radius:14px;border:1.5px solid #F1E4DA;background:#FFFFFF;padding:0 16px;font:600 16px PdInter,Inter,system-ui,sans-serif;color:#1F1A17;outline:none;box-sizing:border-box;-webkit-appearance:none;appearance:none}
.fld input:focus,.fld select:focus{border-color:#C4410C}
.mv{display:flex;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid #F1E4DA}.mv:last-child{border-bottom:0}
.mv .ic{flex:0 0 40px;width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center}
.mv .tx{flex:1 1 0%;min-width:0}.mv .tx b{display:block;font-size:15px;overflow-wrap:anywhere}.mv .tx span{font-size:13px;color:#6B5E55}
.mv .am{font-size:16px;font-weight:800;white-space:nowrap}
.g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.kp{padding:14px;border-radius:18px;background:#FFFFFF;border:1px solid #F1E4DA;display:flex;flex-direction:column;gap:2px}
.kp span{font-size:13px;color:#6B5E55;font-weight:600}.kp b{font-size:22px}.kp small{font-size:12px;color:#6B5E55}
.cd{background:#FFFFFF;border:1px solid #F1E4DA;border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:10px}
.cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
.slc{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}.slc>small{text-align:center;font-size:12px;font-weight:800;color:#6B5E55;padding:2px 0}.slc>div{min-height:60px;height:auto;border-radius:12px;border:1px solid #F1E4DA;background:#FFFFFF;color:#1F1A17;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px 1px;font:inherit;min-width:0}.slc>div b{font-size:17px;font-weight:800;line-height:1.1}.slc>div small{font-size:10px;font-weight:700;color:#6B5E55;line-height:1.1;text-align:center;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.slc>div em{font-style:normal;font-size:9px;font-weight:800;color:#9A330A;background:#FDEBDF;border-radius:6px;padding:1px 3px;max-width:100%;overflow:hidden;white-space:nowrap}.slc .trabajado,.slc .ajuste{background:#E9F6EE;border-color:#CDEBD7}.slc .trabajado small,.slc .ajuste small{color:#0F5E2E}.slc .descanso{background:#FFF4EC;border-color:#F6D9C4}.slc .descanso small{color:#9A330A}.slc .falta{background:#FDE8E8;border-color:#F4C7C3}.slc .falta small,.slc .falta b{color:#9B1C1C}.slc .hoy{border:2px solid #C4410C}.slc .hoy small{color:#C4410C}.slc .libre,.slc .antes,.slc .dia31,.slc .ajusteFuturo{background:#F6EFE9;color:#9C8F86}.slc .adel{box-shadow:inset 0 0 0 2px #15803D}.slc>div{position:relative}.slc .vacp{background:#EAF1FE;border-color:#C9DBFB}.slc .vacp small,.slc .vacp b{color:#1D4ED8}.slc .vacn small{color:#9B1C1C}
.cal div{display:flex;flex-direction:column;align-items:center;gap:3px}.cal small{font-size:11px;color:#6B5E55;font-weight:700}
.cal i{width:100%;max-width:40px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:12px;font-weight:800;background:#F6EFE9;color:#6B5E55}
.cal i.t{background:#E9F6EE;color:#0F5E2E}.cal i.r{background:#FDEBDF;color:#9A330A}.cal i.f{background:#FDE8E8;color:#9B1C1C}.cal i.h{background:#FFFFFF;border:1.5px solid #C4410C;color:#C4410C}
.ley{display:flex;gap:14px;flex-wrap:wrap;font-size:13px;color:#6B5E55}
.bar{height:10px;border-radius:999px;background:#F6EFE9;overflow:hidden}.bar s{display:block;height:100%;background:#C4410C;border-radius:999px}
.stars{color:#C4410C;letter-spacing:2px;font-size:16px}
.cols3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.stop{display:flex;gap:12px;align-items:center;padding:12px 14px;background:#FFFFFF;border:1px solid #F1E4DA;border-radius:16px}
.stop .n{flex:0 0 30px;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:800;background:#C4410C;color:#FFFFFF}
.stop .tg{display:inline-flex;height:22px;align-items:center;padding:0 8px;border-radius:999px;font-size:12px;font-weight:800}
.ph{display:flex;gap:14px;align-items:center;padding:16px;border-radius:18px;background:#FFFFFF;border:1px solid #F1E4DA}
.ph .ava{flex:0 0 64px;width:64px;height:64px;font-size:26px}
.chips{display:flex;gap:8px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none;overscroll-behavior-x:contain}.chips::-webkit-scrollbar{display:none}
.chips button{flex:0 0 auto;height:38px;padding:0 14px;border-radius:999px;border:1px solid #F1E4DA;background:#FFFFFF;color:#1F1A17;font-size:14px;font-weight:700;cursor:pointer}
.chips button.on{border:0;background:#C4410C;color:#FFFFFF}
.av2{display:flex;gap:12px;align-items:flex-start;padding:14px;border-radius:18px;background:#FFFFFF;border:1px solid #F1E4DA;text-align:left;width:100%;color:#1F1A17}
.av2 .ic{flex:0 0 40px;width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:#FDEBDF;color:#C4410C}
.av2 .tx{flex:1 1 0%;min-width:0}.av2 .tx b{display:block;font-size:15px}.av2 .tx span{display:block;font-size:14px;color:#6B5E55;margin-top:2px;line-height:1.4}.av2 .tx small{display:block;font-size:12px;color:#6B5E55;margin-top:6px;font-weight:600}
.av2 .pt{flex:0 0 10px;width:10px;height:10px;border-radius:50%;background:#C4410C;margin-top:6px}
.list{scrollbar-width:none}.list::-webkit-scrollbar{display:none}
.opt span{font-size:13px;color:#6B5E55}
.msgok{padding:10px 12px;border-radius:12px;background:#E9F6EE;color:#0F5E2E;font-size:14px;font-weight:700}
.load{padding:24px;text-align:center;color:#6B5E55;font-size:15px}
`+`
:host{z-index:2147482000}
textarea.ta{width:100%;min-height:96px;border-radius:14px;border:1.5px solid #F1E4DA;background:#FFFFFF;padding:12px 16px;font:500 16px PdInter,Inter,system-ui,sans-serif;color:#1F1A17;outline:none;box-sizing:border-box;resize:vertical}
textarea.ta:focus{border-color:#C4410C}
.fld input[type=time]{padding:0 12px}
.sw{position:relative;flex:0 0 52px;width:52px;height:32px;border-radius:999px;border:0;background:#EADFD6;cursor:pointer;padding:0;transition:background .2s}
.sw::after{content:"";position:absolute;top:3px;left:3px;width:26px;height:26px;border-radius:50%;background:#FFFFFF;box-shadow:0 1px 3px rgba(31,26,23,.25);transition:transform .2s}
.sw.on{background:#C4410C}.sw.on::after{transform:translateX(20px)}.sw[disabled]{opacity:.5}
.swr{display:flex;align-items:center;gap:12px}.swr .tx{flex:1 1 0%;min-width:0}.swr .tx b{display:block;font-size:15px}.swr .tx span{display:block;font-size:13px;color:#6B5E55;margin-top:2px;line-height:1.4}
.pr{display:flex;gap:12px;align-items:center;padding:12px;border-radius:16px;background:#FFFFFF;border:1px solid #F1E4DA}
.pr.off{background:#FBF7F4}
.pr .pi{flex:0 0 56px;width:56px;height:56px;border-radius:12px;background:#FDEBDF center/cover no-repeat;color:#C4410C;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:800}
.pr.off .pi{filter:grayscale(1);opacity:.6}
.pr .tx{flex:1 1 0%;min-width:0;background:transparent;border:0;padding:0;text-align:left;color:#1F1A17;cursor:pointer;display:flex;flex-direction:column;gap:3px}
.pr .tx b{font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pr .tx span{font-size:15px;font-weight:800}
.pr .tx small{font-size:12px;color:#6B5E55;font-weight:600}
.pl.r{background:#FDE8E8;color:#9B1C1C}
.cat{display:flex;align-items:center;gap:8px;margin-top:6px}.cdel{font-size:0;overflow:hidden;width:36px;height:36px;flex:0 0 36px;border-radius:10px;border:1px solid #F5C9C2;background:#FFF;color:#B42318;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer}.cdel svg{width:17px;height:17px}.cat .lbl{margin:0;flex:1 1 0%}.cat small{font-size:12px;color:#6B5E55;font-weight:700}
.foto{display:flex;gap:14px;align-items:center;padding:14px;border-radius:18px;background:#FFFFFF;border:1px solid #F1E4DA}
.foto .pi{flex:0 0 88px;width:88px;height:88px;border-radius:14px;background:#FDEBDF center/cover no-repeat;color:#C4410C;display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:800}
.foto .bs{display:flex;flex-direction:column;gap:8px;flex:1 1 0%;min-width:0}
.cf{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr) 44px;gap:8px;align-items:center}
.cf input{height:48px!important;font-size:15px!important}
.cf button{height:44px;width:44px;border-radius:12px;border:1px solid #F1E4DA;background:#FFFFFF;color:#B42318;font-size:20px;cursor:pointer}
.step{display:grid;grid-template-columns:54px minmax(0,1fr) 54px;gap:8px}
.step button{height:54px;border-radius:14px;border:1px solid #F1E4DA;background:#FFFFFF;color:#1F1A17;display:flex;align-items:center;justify-content:center;cursor:pointer}
.step input{text-align:center}
.dia{display:grid;grid-template-columns:56px minmax(0,1fr) 14px minmax(0,1fr) 36px;gap:8px;align-items:center}
.dia>button.t2b,.dia.on>button.t2b{width:36px;height:36px;border-radius:50%;border:1.5px solid #F1E4DA;background:#FFF4EC;color:#C4410C;font:800 20px/1 PdInter,Inter,system-ui,sans-serif;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center}
.dia>button.t2b.x,.dia.on>button.t2b.x{background:#fff;color:#6B5E55}
.dia.t2{margin-top:-4px}.dia .t2l{font-size:11px;font-weight:800;color:#6B5E55;text-align:center;line-height:1.1}
.dia>button{height:48px;border-radius:12px;border:1px solid #F1E4DA;background:#F6EFE9;color:#6B5E55;font-size:14px;font-weight:800;cursor:pointer}
.dia.on>button{border:0;background:#C4410C;color:#FFFFFF}
.dia input{height:48px;border-radius:12px;border:1.5px solid #F1E4DA;background:#FFFFFF;padding:0 6px;text-align:center;font:700 14px PdInter,Inter,system-ui,sans-serif;color:#1F1A17;min-width:0;width:100%;box-sizing:border-box}
.dia:not(.on) input{opacity:.35;pointer-events:none}
.dia input::-webkit-calendar-picker-indicator{display:none}
.dia input::-webkit-datetime-edit{padding:0}
.dia span{text-align:center;color:#6B5E55;font-size:13px}
.dia.hoy>button{box-shadow:0 0 0 2px #FFFFFF,0 0 0 4px #C4410C}
.url{display:flex;align-items:center;gap:8px;padding:6px 6px 6px 14px;border-radius:14px;border:1.5px solid #F1E4DA;background:#FFF9F5}
.url span{flex:1 1 0%;min-width:0;font-size:14px;font-weight:600;color:#1F1A17;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.url button{height:40px;padding:0 14px;border-radius:10px;border:0;background:#C4410C;color:#FFFFFF;font-size:14px;font-weight:800;cursor:pointer}
.url button.ok{background:#15803D}
.qrbox{display:flex;align-items:center;justify-content:center;min-height:200px;border-radius:18px;background:#FFFFFF;border:1px dashed #E3CFC2;color:#6B5E55;font-size:15px;overflow:hidden}
.qrbox img{max-width:220px;max-height:220px;display:block}
.hrs{display:grid;gap:6px}.hrs div{display:grid;grid-template-columns:52px minmax(0,1fr) 28px;gap:8px;align-items:center;font-size:13px;color:#6B5E55}.hrs b{color:#1F1A17;text-align:right}
.hrs i{display:block;height:10px;border-radius:999px;background:#F6EFE9;overflow:hidden}.hrs s{display:block;height:100%;background:#C4410C;border-radius:999px}
.rojo{color:#B42318!important;border-color:#F4C7C3!important}
::slotted(*){display:block}
`;

  const ESTILO_EXT=`
#pdnExt#pdnExt{display:flex!important;flex-direction:column!important;gap:10px!important;font-family:PdInter,Inter,system-ui,sans-serif!important;color:#1F1A17!important}
#pdnExt#pdnExt:empty{display:none!important}
#pdnExt .pvBox,#pdnExt .pdpBox{display:flex!important;flex-direction:column!important;gap:10px!important;margin:0!important;padding:14px!important;border-radius:18px!important;background:#FFFFFF!important;border:1px solid #F1E4DA!important;box-shadow:none!important}
#pdnExt .pvHead,#pdnExt .pdpHead{display:flex!important;align-items:center!important;gap:8px!important;margin:0!important}
#pdnExt .pvHead strong,#pdnExt .pdpHead strong{font-size:12px!important;font-weight:800!important;letter-spacing:.06em!important;text-transform:uppercase!important;color:#6B5E55!important}
#pdnExt .pvTag{display:inline-flex!important;align-items:center!important;height:24px!important;padding:0 10px!important;border-radius:999px!important;background:#FDEBDF!important;color:#9A330A!important;font-size:12px!important;font-weight:800!important;margin-left:auto!important}
#pdnExt .x-eLbl{display:flex!important;flex-direction:column!important;gap:6px!important;font-size:14px!important;font-weight:700!important;color:#1F1A17!important;margin:0!important}
#pdnExt input:not([type=file]){width:100%!important;height:54px!important;border-radius:14px!important;border:1.5px solid #F1E4DA!important;background:#FFFFFF!important;padding:0 14px!important;font:600 16px PdInter,Inter,system-ui,sans-serif!important;color:#1F1A17!important;box-shadow:none!important;outline:none!important;box-sizing:border-box!important;margin:0!important}
#pdnExt input:focus{border-color:#C4410C!important}
#pdnExt .pvHint,#pdnExt .pdpHint,#pdnExt .pvSum{margin:0!important;font-size:13px!important;line-height:1.45!important;color:#6B5E55!important;font-weight:500!important}
#pdnExt .pvFile{display:none!important}
#pdnExt .pvFotos{display:flex!important;flex-wrap:wrap!important;gap:8px!important}
#pdnExt .pvFoto{position:relative!important;width:72px!important;height:72px!important;border-radius:12px!important;overflow:hidden!important;border:1px solid #F1E4DA!important}
#pdnExt .pvFoto img{width:100%!important;height:100%!important;object-fit:cover!important}
#pdnExt .pvMain{position:absolute!important;left:4px!important;bottom:4px!important;padding:1px 6px!important;border-radius:999px!important;background:#C4410C!important;color:#FFFFFF!important;font-size:10px!important;font-weight:800!important}
#pdnExt button.pvFoto{padding:0!important;background:#FFFFFF!important;cursor:pointer!important;overflow:visible!important;margin:0 6px 6px 0!important}
#pdnExt .pvFoto img{pointer-events:none!important;border-radius:11px!important}
#pdnExt .pvCam{position:absolute!important;right:-7px!important;bottom:-7px!important;width:28px!important;height:28px!important;border-radius:50%!important;background:#C4410C!important;color:#FFFFFF!important;border:2px solid #FFFFFF!important;display:flex!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;pointer-events:none!important}
#pdnExt .pvCam svg{width:14px!important;height:14px!important;display:block!important}
#pdnExt .pvFotoAdd{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:2px!important;font-size:11px!important;font-weight:700!important}
#pdnExt .pvFotoAdd svg{width:22px!important;height:22px!important;display:block!important;pointer-events:none!important}
#pdnExt .pvFotoAdd{width:72px!important;height:72px!important;border-radius:12px!important;border:1.5px dashed #E3CFC2!important;background:#FFF9F5!important;color:#C4410C!important;font-size:12px!important;font-weight:700!important;box-shadow:none!important}
#pdnExt .pvPresets{display:flex!important;flex-wrap:wrap!important;gap:8px!important}
#pdnExt .pvPresets button,#pdnExt .pvAdd{height:42px!important;padding:0 14px!important;border-radius:12px!important;border:1px solid #F1E4DA!important;background:#FFFFFF!important;color:#1F1A17!important;font:700 14px PdInter,Inter,system-ui,sans-serif!important;box-shadow:none!important;margin:0!important}
#pdnExt .pvAdd{width:100%!important;height:46px!important}
#pdnExt .pvRow{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr) 128px 40px!important;gap:6px!important;align-items:center!important}
#pdnExt .pvRow.one{grid-template-columns:minmax(0,1fr) 128px 40px!important}
#pdnExt .pvRow input{height:46px!important;font-size:15px!important;padding:0 10px!important}
#pdnExt .pvStep{display:grid!important;grid-template-columns:36px minmax(0,1fr) 36px!important;gap:4px!important}
#pdnExt .pvStep button,#pdnExt .pvDel{height:46px!important;border-radius:12px!important;border:1px solid #F1E4DA!important;background:#FFFFFF!important;color:#1F1A17!important;font-size:18px!important;padding:0!important;box-shadow:none!important;margin:0!important}
#pdnExt .pvStep input{text-align:center!important;padding:0 2px!important}
#pdnExt .pvDel{color:#B42318!important}
#pdnExt .pdpRow{display:flex!important;flex-direction:column!important;gap:6px!important}
#pdnExt .pdpRow b{font-size:14px!important;font-weight:700!important}
#pdnExt .pdpSeg{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:4px!important;padding:4px!important;border-radius:14px!important;background:#F6EFE9!important}
#pdnExt .pdpSeg button{min-height:40px!important;border-radius:10px!important;border:0!important;background:transparent!important;color:#6B5E55!important;font:600 13px PdInter,Inter,system-ui,sans-serif!important;padding:4px!important;box-shadow:none!important}
#pdnExt .pdpSeg button[aria-pressed=true]{background:#FFFFFF!important;color:#1F1A17!important;font-weight:800!important;box-shadow:0 1px 3px rgba(31,26,23,.10)!important}
#pdnExt .pdpSeg button[disabled]{opacity:.45!important}
`;
  /* ---------- estado ---------- */
  window.pdEnPagina=()=>!!sub||tab!=='inicio'||!!(window.PdPasos&&PdPasos.isOpen());
  let host=null,root=null,ext=null,tab='inicio',sub=null,seg='nuevos',key='',scrollMem={},tocando=false,ignorarPop=false;
  const C={};
  function cargar(k,fn,force){const c=C[k];if(c&&!force&&(c.busy||Date.now()-c.t<45000))return c;C[k]={busy:true,t:Date.now(),data:c&&c.data,err:null};
    Promise.resolve().then(fn).then(d=>{C[k]={t:Date.now(),data:d}},e=>{C[k]={t:Date.now(),data:c&&c.data,err:String(e&&e.message||e)}}).finally(()=>{key='';pintar()});return C[k]}
  const F={q:'',cat:'',prod:null,catEd:null,catNew:{n:'',d:''},perfil:null,hor:null,yape:null,desc:null,clave:{a:'',n:'',r:'',msg:'',ver:false},rep:7,av:'todos'};
  const LS={get:(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:v}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};

  /* ---------- pedidos ---------- */
  function etapa(o){
    const s=est(o)||'pendiente';
    if(s==='cancelado')return {k:'cancel',i:-1,txt:'Anulado'};
    if(s==='entregado')return {k:'done',i:4,txt:'Entregado'};
    const conf=s==='confirmado'||['asignado','aceptado','en_camino','en_entrega','pedido_aceptado','camino_recojo','camino_entrega','confirmando_pago'].includes(s);
    if(!conf)return {k:'nuevo',i:0,txt:'Nuevo · acéptalo'};
    if(o.pago_negocio_confirmado!==true)return {k:'cobrar',i:1,txt:'Coordina el pago'};
    if(o.listo_para_recojo!==true){const t=o.negocio_aceptado_en&&Number(o.tiempo_preparacion_min)>0?Math.round((T(o.negocio_aceptado_en)+Number(o.tiempo_preparacion_min)*60000-Date.now())/60000):null;return {k:'preparar',i:2,txt:t===null?'Prepáralo':t>0?'Listo en '+t+' min':'Ya pasó el tiempo'}}
    if(['en_camino','en_entrega','camino_entrega','confirmando_pago'].includes(s))return {k:'camino',i:3,txt:'Va al cliente'};
    if(o.en_local_en)return {k:'local',i:3,txt:'Motorizado en tu local'};
    if(['asignado','aceptado','pedido_aceptado','camino_recojo'].includes(s))return {k:'listo',i:3,txt:'Motorizado en camino'};
    return {k:'listo',i:3,txt:'Listo · esperando motorizado'};
  }
  const nuevos=()=>BO().filter(o=>etapa(o).k==='nuevo');
  const curso=()=>BO().filter(o=>!['nuevo','done','cancel'].includes(etapa(o).k));
  const hoyK=()=>diaLima(Date.now());
  const entHoy=()=>BO().filter(o=>est(o)==='entregado'&&diaLima(o.entregado_en||o.creado_en)===hoyK());
  const anuHoy=()=>BO().filter(o=>est(o)==='cancelado'&&diaLima(o.cancelado_en||o.creado_en)===hoyK());
  const efectivoHoy=()=>entHoy().reduce((s,o)=>{const pa=String(o.pago_acordado||'').toLowerCase();return String(o.metodo_pago||'').toLowerCase()==='efectivo'&&!['pagado','solo_delivery','yape'].includes(pa)?s+subt(o):s},0);
  const itemsTxt=o=>{const L=Array.isArray(o.detalle_pedidos)?o.detalle_pedidos:Array.isArray(o.items)?o.items:[];return L.slice(0,3).map(x=>(Number(x.cantidad)||1)+'× '+(x.nombre_producto||x.producto_nombre||x.nombre||'Producto')).join(' · ')+(L.length>3?' · +'+(L.length-3):'')};
  const pago=o=>/yape|plin|transfer/i.test(String(o.metodo_pago||''))?'Yape':String(o.metodo_pago||'').toLowerCase()==='efectivo'?'Efectivo':(o.metodo_pago||'');
  function tarjeta(o,dest){
    const e=etapa(o);const s=est(o);
    const hace=o.creado_en?Math.max(0,Math.round((Date.now()-T(o.creado_en))/60000)):null;
    const hTxt=hace==null?'':hace<1?'ahora':hace<60?'hace '+hace+' min':fecha(o.creado_en);
    const nv=e.k==='nuevo';/* pedido nuevo: aviso y botón para verlo y aceptarlo */
    const fin=e.k==='done'||e.k==='cancel';
    const d={ref:ref(o.id),sv:'Negocio',neg:pago(o)||'Pedido',precio:M(o.total),cliente:o.nombre_cliente||'Cliente',
      dir:s==='cancelado'&&o.motivo_cancelacion?o.motivo_cancelacion:'',/* lo que pidió se ve al abrir el pedido */hace:nv?hTxt:e.txt,
      fase:{n:e.k==='done'?6:e.k==='cancel'?0:e.i+1,k:e.k==='done'?'ok':e.k==='cancel'?'no':'new',txt:e.txt},
      pasos:['Aceptar','Pago','Preparar','Recojo','Entregado'],
      moto:o.motorizado_nombre?{nombre:o.motorizado_nombre,tel:'',rol:'Motorizado'}:null,act:!!(dest||nv),attr:`data-o="${E(o.id)}"`,
      cuando:o.entregado_en?fecha(o.entregado_en):hTxt};
    if(fin)return cFila(d);
    if(nv){d.nuevo=1;d.arriba=`<div class="cAv"><i></i>Pedido nuevo · acéptalo para prepararlo<em>${E(hTxt)}</em></div>`;d.abajo=`<button type="button" class="b o" style="height:48px" data-o="${E(o.id)}">Ver y aceptar</button>`}
    return cGrande(d);
  }
  const top=(kick,title,right,back)=>`<div class="top"><div class="row">${back?`<button type="button" class="back2" data-a="volver" aria-label="Volver">${IC.back}</button>`:''}<div class="ttl"><div class="kick" style="color:#6B5E55">${E(kick)}</div><div class="h1">${E(title)}</div></div>${right||''}</div></div>`;
  const tl=(a,ic,t,s)=>`<button type="button" class="tl" data-a="${a}"><span class="ic">${ic}</span><span class="tx"><b>${t}</b><span>${s}</span></span>${IC.chev}</button>`;
  /* Foto con cámara: la imagen se cambia solo tocando la cámara al pie de ella (no hay botón de quitar) */
  const FC_CAM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
  const FC_CSS='<style>.pdFc{position:relative;display:block;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent;border-radius:18px;border:1px solid #F1E4DA;background:#FDEBDD center/cover no-repeat;margin:0 0 6px}.pdFc.ct{background-color:#FFFFFF;background-size:contain;background-origin:content-box;padding:12px}.pdFc.cen{margin-left:auto;margin-right:auto}.pdFc .fcV{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:10px 54px 10px 10px;text-align:center;color:#6B5E55;font-size:14px;font-weight:600;line-height:1.3}.pdFc.sm .fcV{padding:6px;font-size:12px}.pdFc .fcB{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;border-radius:inherit;background:rgba(255,249,245,.85);color:#9A330A;font-size:14px;font-weight:800}.pdFc .fcCam{position:absolute;right:10px;bottom:10px;width:46px;height:46px;border-radius:50%;background:#C4410C;color:#FFFFFF;border:3px solid #FFFFFF;box-shadow:0 4px 12px rgba(196,65,12,.32);display:flex;align-items:center;justify-content:center;box-sizing:border-box}.pdFc .fcCam svg{width:21px;height:21px;display:block}.pdFc.sm .fcCam{right:-10px;bottom:-10px;width:38px;height:38px}.pdFc.sm .fcCam svg{width:17px;height:17px}.pdFc.in .fcV{padding:6px 6px 36px;font-size:13px}.pdFc.in .fcCam{right:6px;bottom:6px;width:34px;height:34px;border-width:2px}.pdFc.in .fcCam svg{width:16px;height:16px}.pdFc:active{opacity:.92}.pdFc input[type=file]{display:none!important}.fcAy{display:block;font-size:13px;color:#6B5E55;margin:2px 2px 4px}</style>';
  /* fc(imagen,{ph:texto sin imagen,inp:'<input type=file…>',r:'16/9',ct:contener,w:ancho px,sm:chica,busy,cen}) */
  const fc=(u,o)=>{o=o||{};const st=(u?`background-image:url('${String(u).replace(/'/g,'%27').replace(/"/g,'&quot;')}');`:'')+(o.r?`aspect-ratio:${o.r};`:'')+(o.w?`width:${o.w}px;flex:0 0 ${o.w}px;`:'')+(o.h?`min-height:${o.h}px;`:'');
    return `<label class="pdFc${o.ct?' ct':''}${o.sm?' sm':''}${o.cen?' cen':''}${o.in?' in':''}" aria-label="${o.al||(u?'Cambiar imagen':'Subir imagen')}" style="${st}">${u?'':`<span class="fcV">${o.ph||'Sin imagen'}</span>`}${o.busy?`<span class="fcB">${o.busy===true?'Subiendo…':o.busy}</span>`:''}<span class="fcCam">${FC_CAM}</span>${o.inp||''}</label>`};
  const fld=(id,l,k,v,o)=>{o=o||{};return `<div class="fld"><label for="${id}">${l}</label><input id="${id}" type="${o.t||'text'}" value="${E(v??'')}" data-in="${k}"${o.ph?` placeholder="${E(o.ph)}"`:''}${o.im?` inputmode="${o.im}"`:''}${o.max?` maxlength="${o.max}"`:''}${o.dis?' disabled':''}${o.ac?` autocomplete="${o.ac}"`:''}></div>`};
  const sw=(a,on,lbl,dis)=>`<button type="button" class="sw${on?' on':''}" data-a="${a}" role="switch" aria-checked="${!!on}" aria-label="${E(lbl)}"${dis?' disabled':''}></button>`;
  const ini=n=>E(String(n||'N').trim().charAt(0).toUpperCase()||'N');
  const logoDe=r=>r&&(r.logo_url||r.logo||r.imagen_logo_url||r.imagen_logo)||'';

  /* ---------- horario ---------- */
  const DIAS=['lunes','martes','miercoles','jueves','viernes','sabado','domingo'];
  const KEYS=['domingo','lunes','martes','miercoles','jueves','viernes','sabado'];
  const DN={lunes:'Lunes',martes:'Martes',miercoles:'Miércoles',jueves:'Jueves',viernes:'Viernes',sabado:'Sábado',domingo:'Domingo'};
  const DC={lunes:'Lun',martes:'Mar',miercoles:'Mié',jueves:'Jue',viernes:'Vie',sabado:'Sáb',domingo:'Dom'};
  function lima(){const p={};new Intl.DateTimeFormat('en-US',{timeZone:'America/Lima',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date()).forEach(x=>{if(x.type!=='literal')p[x.type]=x.value});return new Date(+p.year,+p.month-1,+p.day,(+p.hour)%24,+p.minute)}
  /* Turnos por día: lunes=12:00-15:00,18:00-22:00 → {lunes:[['12:00','15:00'],['18:00','22:00']]} */
  function parseT(raw){const o={};String(raw||'').split('|').forEach(part=>{const [d,h]=part.split('=');if(!d||!h)return;const L=h.split(',').map(x=>x.trim().split('-')).filter(([a,c])=>/^\d{1,2}:\d{2}$/.test(a||'')&&/^\d{1,2}:\d{2}$/.test(c||''));if(L.length)o[d.trim()]=L});return o}
  function parseH(raw){const o={},t=parseT(raw);Object.keys(t).forEach(d=>{const L=t[d];o[d]=[L[0][0],L[L.length-1][1]]});return o}
  const toMin=t=>{const m=String(t).match(/^(\d{1,2}):(\d{2})/);return m?+m[1]*60+ +m[2]:null};
  const fmtT=t=>{const m=toMin(t);if(m===null)return '';const h=Math.floor(m/60),mm=m%60;return (h%12||12)+(mm?':'+String(mm).padStart(2,'0'):'')+' '+(h>=12?'p. m.':'a. m.')};
  const horarioRaw=()=>{const r=R()||{};return r.horario??r.horarios??r.horario_atencion??''};
  function estadoHor(){
    const h=parseT(horarioRaw()),now=lima(),cur=now.getHours()*60+now.getMinutes(),today=KEYS[now.getDay()];
    for(const t of (h[today]||[])){const a=toMin(t[0]),c=toMin(t[1]);const open=a<c?(cur>=a&&cur<c):(cur>=a||cur<c);if(open)return {open:true,text:'Cierra a las '+fmtT(t[1])}}
    for(let i=0;i<8;i++){const d=new Date(now);d.setDate(d.getDate()+i);const k=KEYS[d.getDay()];for(const v of (h[k]||[])){const a=toMin(v[0]);if(i===0&&a<=cur)continue;return {open:false,text:'Abre '+(i===0?'hoy':i===1?'mañana':'el '+DN[k].toLowerCase())+' a las '+fmtT(v[0])}}}
    return {open:false,text:'Aún no pones tu horario'};
  }
  /* Regla de Pidemás: para salir en la tienda hace falta logo y al menos un producto disponible */
  const faltaTienda=r=>{const f=[];if(!logoDe(r||{}))f.push('subir tu logo');if(window.pdProdsOk&&!PR().some(p=>p&&p.disponible!==false))f.push('agregar al menos un producto');return f.join(' y ')};
  const pausaHasta=()=>{const r=R();const t=r&&r.pausado_hasta?T(r.pausado_hasta):0;return t>Date.now()?t:0};
  function estado(){
    const r=R()||{},h=estadoHor();
    if(r.visible_admin===false)return {on:false,t:'Oculto por Pidemás',s:'Escribe a Pidemás para volver a la tienda.'};
    {const fl=faltaTienda(r);if(fl)return {on:false,t:'Aún no sales en la tienda',s:'Para aparecer necesitas logo y al menos un producto. Te falta '+fl+'.'}}
    if(r.activo===false)return {on:false,t:'Oculto en la tienda',s:'Actívalo en Perfil para recibir pedidos.'};
    const pz=pausaHasta();if(pz)return {on:false,t:'Pedidos en pausa',s:'Hasta las '+hora(pz)+'. Los pedidos que ya tienes siguen igual.',pausa:true};
    try{if(window.pdHorarioDia&&pdHorarioDia()===false){const p=window.pdHorario&&pdHorario.proxima&&pdHorario.proxima();return {on:false,t:'Pidemás no atiende hoy',s:'La tienda no recibe pedidos hoy.'+(p?' Vuelve '+p.cuando+' desde las '+p.hora:'')}}
      if(window.pdHorarioDia&&h.open){const d=pdHorarioDia();const n=lima(),m=n.getHours()*60+n.getMinutes();if(d&&(m<d.abre||m>=d.ultimo))return {on:false,t:'Fuera del horario de Pidemás',s:'Pidemás recibe pedidos de '+pdHoraTxt(d.abre)+' a '+pdHoraTxt(d.ultimo)+'.'}}}catch(e){}
    return h.open?{on:true,t:'Recibiendo pedidos',s:h.text}:{on:false,t:'Cerrado',s:h.text};
  }

  /* ---------- avisos (salen de los pedidos, como la campana de siempre) ---------- */
  function eventos(){
    const lim=Date.now()-2*864e5,ev=[];
    BO().forEach(o=>{const c=String(o.nombre_cliente||'').trim(),mo=o.motorizado_nombre||'El motorizado';
      const add=(col,t,cat,tit,msg)=>{if(t>lim)ev.push({key:o.id+':'+col,t,cat,tit,msg,id:o.id})};
      add('nuevo',T(o.creado_en),'pedidos','Nuevo pedido',(c?c+' · ':'')+M(subt(o))+'. Acéptalo para empezar a prepararlo.');
      add('conf',T(o.negocio_aceptado_en),'pedidos','Aceptaste el pedido',(c?'Pedido de '+c+'. ':'')+'Ya puedes prepararlo.');
      if(o.motorizado_id){add('asig',T(o.asignado_en),'motorizado','Motorizado asignado',mo+' recogerá este pedido. Tenlo listo.');
        add('local',T(o.en_local_en),'motorizado',mo+' llegó a tu local','Código de recojo: '+(o.codigo_recojo||'—')+'. Compáralo antes de entregar.');
        add('camino',T(o.en_camino_en),'motorizado',mo+' recogió el pedido','Va camino al cliente'+(c?' '+c:'')+'.')}
      add('entregado',T(o.entregado_en),'pedidos','Pedido entregado','El cliente'+(c?' '+c:'')+' ya recibió su pedido.');
      if(est(o)==='cancelado')add('cancel',T(o.cancelado_en||o.creado_en),'pedidos','Pedido anulado',o.motivo_cancelacion?'Motivo: '+o.motivo_cancelacion:'No lo prepares.')});
    pidCargar();
    const base=ev.sort((a,b)=>b.t-a.t).slice(0,80);
    return PID.map(n=>({key:'n:'+n.id,t:T(n.creado_en),cat:'pidemas',tit:n.titulo||'Mensaje de Pidemás',msg:n.mensaje||'',pid:1,id:n.id})).concat(base).sort((a,b)=>b.t-a.t);
  }
  /* Mensajes que Pidemás envía a este negocio (notificaciones sin pedido) */
  let PID=[],pidT=0;
  function pidCargar(f){
    if(!f&&Date.now()-pidT<60000)return;pidT=Date.now();
    Promise.resolve().then(async()=>{
      const r0=R();if(!r0||!r0.id)return;
      const r=await D().from('avisos_negocio').select('id,titulo,mensaje,leido_en,creado_en').eq('negocio_id',r0.id).order('creado_en',{ascending:false}).limit(40);
      if(r.error||!r.data)return;
      const k=r.data.map(x=>x.id+(x.leido_en?1:0)).join();
      if(k!==PID.k){PID=r.data;PID.k=k;key='';pintar()}
    }).catch(()=>{});
  }
  setInterval(()=>pidCargar(),60000);
  const visto=()=>Number(LS.get('pdn-avisos-visto','0'))||0;
  const LEI=()=>{try{return new Set(JSON.parse(LS.get('pdn-avisos-leidos','[]')))}catch(_){return new Set()}};
  const esNuevo=e=>e.t>visto()&&!LEI().has(e.key);
  function marcarLeido(e){try{const S2=LEI();S2.add(e.key);LS.set('pdn-avisos-leidos',JSON.stringify([...S2].slice(-300)))}catch(_){}
    if(e.pid){const r0=R();if(r0&&r0.id){const x=PID.find(y=>String(y.id)===String(e.id));if(x&&!x.leido_en){x.leido_en=new Date().toISOString();D().from('avisos_negocio').update({leido_en:x.leido_en}).eq('id',e.id).eq('negocio_id',r0.id).then(()=>{},()=>{})}}}}
  const noLeidos=()=>eventos().filter(esNuevo).length+((C.pagosN&&C.pagosN.data)?C.pagosN.data.filter(x=>!x.confirmado_en&&(x.metodo==='efectivo'||!x.comprobante)).length:0);

  /* =============== INICIO =============== */
  function inicio(){
    const r=R()||{},nom=sedeSep(r.nombre)[0]||'Mi negocio',lg=logoDe(r);const nv=nuevos(),cu=curso(),st=estado();
    let h=`<div class="dsp${st.on?'':' off'}"><span class="pt"></span><button type="button" data-a="p:horario" aria-label="Ver horario de atención" style="flex:1 1 0%;min-width:0;border:0;background:none;padding:0;margin:0;text-align:left;font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent"><b style="display:block;font-size:16px">${E(st.t)}</b><span style="display:block;font-size:13px;color:#6B5E55">${E(st.s)}</span><span style="display:inline-flex;align-items:center;gap:2px;margin-top:4px;font-size:13px;font-weight:800;color:#C4410C">Horario de la semana<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></span></button><button type="button" class="bt" data-a="p:pausa">${st.pausa?IC.play+'Reanudar':IC.pause+'Pausar'}</button></div>`;
    {const pn=(PID||[]).find(x=>T(x.creado_en)>visto()&&!LEI().has('n:'+x.id));if(pn)h+=`<button type="button" class="av2" style="border-color:#EBB896;background:#FFF9F5" data-a="p:avisos"><span class="ic">${IC.bell}</span><span class="tx"><b>${E(pn.titulo||'Mensaje de Pidemás')}</b><span style="white-space:pre-line;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${E(pn.mensaje||'')}</span><small>Mensaje de Pidemás · toca para leerlo</small></span><span class="pt"></span></button>`}
    const url=enlace();
    /* Tus enlaces: una sola tarjeta, una fila por enlace (tocar la fila lo abre; copiar y compartir a la derecha) */
    {const r0=R(),lkT=r0&&r0.slug?tarLk(r0):'';
      const SV=(d)=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
      const icT=SV('<path d="M3 9l1.5-5h15L21 9"/><path d="M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z"/><path d="M5 13v7h14v-7"/><path d="M10 20v-4h4v4"/>'),icP=SV('<path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
        icC=SV('<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>'),icS=SV('<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>');
      const fila=(ic,t,u,ver,cop,com,ult)=>`<div style="display:flex;align-items:center;gap:12px;padding:12px 0${ult?'':';border-bottom:1px solid #F1E4DA'}"><button type="button" data-a="${ver}" style="all:unset;flex:1;min-width:0;display:flex;align-items:center;gap:12px;cursor:pointer"><span style="width:44px;height:44px;border-radius:13px;background:#FDEBDF;color:#9A330A;display:flex;align-items:center;justify-content:center;flex:none">${ic}</span><span style="min-width:0;display:flex;flex-direction:column;gap:2px"><b style="font-size:16px;color:#1F1A17">${t}</b><span style="font-size:13.5px;color:#6B5E55;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${E(u.replace(/^https?:\/\//,''))}</span></span></button><button type="button" class="lkc" data-a="${cop}" aria-label="Copiar enlace" style="width:44px;height:44px;flex:none;border-radius:50%;border:1.5px solid #F1E4DA;background:#FFFFFF;color:#6B5E55;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer">${icC}</button><button type="button" data-a="${com}" aria-label="Compartir" style="width:44px;height:44px;flex:none;border-radius:50%;border:0;background:#C4410C;color:#FFFFFF;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer">${icS}</button></div>`;
      if(url||lkT)h+=`<div class="cd" style="padding-top:12px;padding-bottom:4px"><div class="lbl" style="margin-bottom:0">Tus enlaces</div>${url?fila(icT,'Mi tienda',url,'vertienda','copiar','compartir',!lkT):''}${lkT?fila(icP,'Tarifa de delivery'+czBadge(),lkT,'p:cotizaciones','tarcopiar','tarcompartir',true):''}</div>`}
    h+=`<div class="two"><button type="button" class="mt" data-a="hoy"><span>Efectivo de hoy</span><b>${M(efectivoHoy())}</b><small>Cobrado en tus pedidos</small></button><button type="button" class="mt" data-a="hoy"><span>Entregados hoy</span><b>${entHoy().length}</b><small>Ver pedidos de hoy</small></button></div>`;
    nv.forEach((o,i)=>h+=(i===0?`<div class="kick">${nv.length>1?'Pedidos nuevos':'Pedido nuevo'}</div>`:'')+tarjeta(o,true));
    cu.forEach((o,i)=>h+=(i===0?`<div class="kick">${cu.length>1?'Pedidos en curso':'Pedido en curso'}</div>`:'')+tarjeta(o,i===0&&!nv.length));
    if(!nv.length&&!cu.length)h+=`<div class="vac">No tienes pedidos en curso.<br>Te avisamos con sonido cuando llegue uno.</div>`;
    h+=`<button type="button" class="b" data-a="act">${IC.refresh}Actualizar pedidos</button>`;
    const nb=noLeidos();
    const f=new Date().toLocaleDateString('es-PE',{weekday:'long',day:'numeric',month:'short',timeZone:'America/Lima'}).replace('.','');
    return {head:`<div class="hd"><span class="ava"${lg?` style="background-image:url('${E(lg)}')"`:''}>${lg?'':ini(nom)}</span><div style="flex:1 1 0%;min-width:0"><div class="kick" style="color:#6B5E55">${E(f)}</div><div class="h1" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Hola, ${E(nom)}</div></div><button type="button" class="ib" data-a="ayuda" aria-label="Soporte">${IC.help}</button><button type="button" class="ib" data-a="p:avisos" aria-label="Avisos">${IC.bell}${nb?`<span class="bd">${nb>99?'99+':nb}</span>`:''}</button></div>`,body:h};
  }
  /* abre una página de pidemas.pe dentro de la app (sin la barra del navegador con la X); el botón atrás del teléfono la cierra */
  const verDentro=(u,t)=>{if(typeof window.pdAbrirGuia!=='function'){window.open(u,'_blank','noopener');return}
    /* siempre la versión más nueva de la página (el teléfono la guarda hasta 10 min) */
    u=u+(u.indexOf('?')<0?'?':'&')+'v='+Date.now();
    window.pdAbrirGuia(u,0,t);try{sessionStorage.removeItem('pdGuiaUrl')}catch(_){}
    const h=document.querySelector('pd-guia-visor');if(!h)return;const cerr=h.__cerrar;
    window.__pdPopPropio=true;history.pushState({pdVisor:1},'');
    const onPop=()=>{removeEventListener('popstate',onPop);if(h.isConnected)cerr();setTimeout(()=>{window.__pdPopPropio=false},0)};
    addEventListener('popstate',onPop);
    h.__cerrar=()=>{if(history.state&&history.state.pdVisor)history.back();else{removeEventListener('popstate',onPop);cerr();window.__pdPopPropio=false}};
    const x=h.shadowRoot&&h.shadowRoot.querySelector('.x');if(x)x.onclick=()=>h.__cerrar()};
  const tarLk=r=>'https://pidemas.pe/tarifario/?n='+encodeURIComponent(r.slug);
  const slugUrl=()=>{const r=R();return r&&r.slug?'https://pidemas.pe/'+r.slug:''};
  function enlace(){try{const su=slugUrl();if(su)return su;return (window.getEnlaceIndividualCarta&&getEnlaceIndividualCarta())||($('miEnlaceCartaUrl')||{}).value||''}catch(e){return ''}}

  let entLim=30;
  const entTodos=()=>BO().filter(o=>est(o)==='entregado').sort((a,b)=>new Date(b.entregado_en||b.creado_en)-new Date(a.entregado_en||a.creado_en));
  function entLista(T){const out=[],hk=diaLima(Date.now()),ak=diaLima(Date.now()-864e5);let last='';T.slice(0,entLim).forEach(o=>{const k=diaLima(o.entregado_en||o.creado_en);if(k!==last){last=k;const n=T.filter(x=>diaLima(x.entregado_en||x.creado_en)===k).length;out.push(`<div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#6B5E55"><span>${k===hk?'Hoy':k===ak?'Ayer':E(new Date(k+'T12:00:00').toLocaleDateString('es-PE',{weekday:'long',day:'numeric',month:'short'}).replace('.',''))}</span><span>${n} pedido${n===1?'':'s'}</span></div>`)}out.push(tarjeta(o,false))});if(T.length>entLim)out.push(`<button type="button" class="vmas" style="display:flex;align-items:center;justify-content:center;width:100%;min-height:48px;height:auto;margin:12px 0 2px;padding:0 16px;background:#fff;background-image:none;border:1px solid #E9DFD6;border-radius:14px;color:#1F1A17;font-family:inherit;font-size:16px;font-weight:700;line-height:1.2;box-shadow:none;cursor:pointer;-webkit-appearance:none;appearance:none" data-a="entmas">Ver más (${T.length-entLim})</button>`);return out.join('')}
  /* =============== PEDIDOS =============== */
  function pedidos(){
    const nv=nuevos(),cu=curso(),ho=entHoy(),an=anuHoy();const lista={nuevos:nv,curso:cu,hoy:ho,anulados:an}[seg]||nv;
    let h=`<div class="seg" style="grid-template-columns:repeat(3,minmax(0,1fr))">${[['nuevos','Nuevos',nv.length],['curso','En curso',cu.length],['hoy','Entregados',entTodos().length]].map(x=>`<button type="button" data-s="${x[0]}" class="${seg===x[0]?'on':''}">${x[1]} · ${x[2]}</button>`).join('')}</div>`;
    {const cal=C.cal&&C.cal.data;if(!C.cal)cargar('cal',leerCal);const pr=cal&&cal.length?(cal.reduce((s,x)=>s+Number(x.estrellas_negocio),0)/cal.length).toFixed(1):'';h+=`<div class="btns b2"><button type="button" class="b" style="height:46px" data-a="p:reportes">${IC.chart}Reportes</button><button type="button" class="b" style="height:46px" data-a="p:calificaciones">${IC.star}${pr?'Calificación '+pr:'Calificaciones'}</button></div>`}
    const ET=seg==='hoy'?entTodos():null;
    h+=ET?(ET.length?entLista(ET):`<div class="vac">Todavía no tienes pedidos entregados.</div>`):lista.length?lista.map(o=>tarjeta(o,seg==='nuevos')).join(''):`<div class="vac">${seg==='nuevos'?'No tienes pedidos nuevos.':seg==='curso'?'No tienes pedidos en curso.':seg==='anulados'?'No hay pedidos anulados hoy.':'Aún no entregas pedidos hoy.'}</div>`;
    if(seg==='nuevos'&&nv.length)h+=U.note('Ábrelo para aceptarlo y coordinar el pago.');
    if(seg==='hoy'&&ho.length)h+=`<div class="cd"><div class="li"><span>Vendido hoy</span><b>${M(ho.reduce((s,o)=>s+subt(o),0))}</b></div><div class="li"><span>En efectivo</span><b>${M(efectivoHoy())}</b></div></div>`;
    if(an.length&&seg!=='anulados')h+=`<button type="button" class="b" data-s="anulados">Ver anulados de hoy · ${an.length}</button>`;
    return {head:top('Mis pedidos','Pedidos',`<button type="button" class="ib" data-a="act" aria-label="Actualizar">${IC.refresh}</button>`),body:h};
  }

  /* =============== PRODUCTOS =============== */
  const byOrd=(a,b)=>{const ao=Number(a.orden),bo=Number(b.orden);return (Number.isFinite(ao)&&ao>0?ao:999999)-(Number.isFinite(bo)&&bo>0?bo:999999)};
  const descDe=p=>{try{return typeof splitCatalogDescription==='function'?splitCatalogDescription(p.descripcion||''):{description:p.descripcion||'',features:[]}}catch(e){return {description:p.descripcion||'',features:[]}}};
  const agotado=p=>{const sc=stk(p);return p.disponible===false||(sc!==null&&Number(p[sc]??0)<=0)};
  function productos(){
    const L=PR(),cats=[...CT()].sort(byOrd),q=F.q.trim().toLowerCase();
    let h='';
    h+=`<div class="fld"><label for="pQ" style="position:absolute;width:1px;height:1px;overflow:hidden">Buscar producto</label><input id="pQ" type="search" placeholder="Buscar producto" value="${E(F.q)}" data-in="pq"></div>`;
    {const nT=L.length,nA=L.filter(p=>agotado(p)).length,ag=F.cat==='__ag';h+=`<div class="seg" style="grid-template-columns:repeat(2,minmax(0,1fr))"><button type="button" data-a="pc:todos" class="${ag?'':'on'}">Todos · ${nT}</button><button type="button" data-a="pc:ag" class="${ag?'on':''}">Agotados · ${nA}</button></div>`}
    h+=`<div class="btns b2"><button type="button" class="b o" data-a="nuevo">${IC.plus}Producto</button><button type="button" class="b" data-a="p:categorias">${IC.tag}Categorías</button></div>`;
    {const r0=R()||{},PF0=window.pdDescPerfil?window.pdDescPerfil(r0.categoria_negocio||r0.categoria||r0.tipo_negocio):{tipo:'comida'};
      if(PF0.tipo!=='ninguno')h+=`<button type="button" class="b" style="height:48px" data-a="p:descartables">${PF0.tipo==='bolsa'?'Bolsa':'Descartables'} · ${r0.descartables_activo===true?'Activados':'Apagados'}</button>`}
    h+=`<div id="pLista" style="display:flex;flex-direction:column;gap:10px">${listaProd(L,cats,q)}</div>`;
    return {head:top('Mi carta','Productos'),body:h};
  }
  function listaProd(L,cats,q){
    const ids=new Set(cats.map(c=>String(c.id)));
    const grupos=[...cats.map(c=>({id:String(c.id),n:c.nombre,oc:c.activo===false,it:L.filter(p=>String(p.categoria_id||'')===String(c.id))})),{id:'__none',n:'Sin categoría',it:L.filter(p=>!p.categoria_id||!ids.has(String(p.categoria_id)))}];
    F.open=F.open||{};let h='',n=0;
    grupos.forEach(g=>{
      if(F.cat&&F.cat!=='__ag'&&F.cat!==g.id)return;
      const all=g.it.filter(p=>F.cat!=='__ag'||agotado(p)).sort((a,b)=>String(a.nombre||'').localeCompare(String(b.nombre||''),'es',{sensitivity:'base'}));
      const it=q?all.filter(p=>String(p.nombre||'').toLowerCase().includes(q)):all;
      if(!it.length&&(q||F.cat==='__ag'||g.id==='__none'))return;
      n+=it.length;
      const ab=!!q||!!F.cat||!!F.open[g.id];
      const sin=g.it.filter(p=>agotado(p)).length;
      const sub=[g.it.length+' producto'+(g.it.length===1?'':'s'),sin?sin+' agotado'+(sin===1?'':'s'):'',g.oc?'Oculta en la tienda':''].filter(Boolean).join(' · ');
      h+=`<div class="cd" style="${g.oc?'opacity:.75':''}"><button type="button" data-a="co:${E(g.id)}" style="display:flex;align-items:center;gap:10px;border:0;background:none;padding:0;text-align:left;font:inherit;cursor:pointer;color:inherit;width:100%"><span style="flex:1 1 0%"><b style="display:block;font-size:16px">${E(g.n)}</b><span style="font-size:13px;color:#6B5E55">${E(sub)}</span></span><span style="display:flex;width:22px;height:22px;transform:rotate(${ab?-90:90}deg)">${IC.chev||'▾'}</span></button>`;
      if(ab)h+=(it.length?it.map(filaProd).join(''):'<div class="vac" style="padding:16px">Sin productos en esta categoría.</div>')+(g.id!=='__none'?`<button type="button" class="b" style="height:44px;margin-top:8px;width:100%" data-a="pnew:${E(g.id)}">Producto en ${E(g.n)}</button>`:'');
      h+='</div>';
    });
    return h||`<div class="vac">${q?'No hay productos con ese nombre.':F.cat==='__ag'?'No tienes productos agotados.':'Todavía no tienes productos. Agrega el primero.'}</div>`;
  }
  const flechas=id=>{const b=(d,t,pth)=>`<button type="button" data-a="pmv:${E(id)}:${d}" aria-label="${t}" style="width:38px;height:32px;display:flex;align-items:center;justify-content:center;border:1.5px solid #F1E4DA;border-radius:10px;background:#FFFFFF;color:#1F1A17;cursor:pointer;padding:0"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${pth}"/></svg></button>`;return `<span style="display:flex;flex-direction:column;gap:6px;flex:0 0 auto">${b(-1,'Subir','M6 15l6-6 6 6')}${b(1,'Bajar','M6 9l6 6 6-6')}</span>`};
  function filaProd(p){
    const sc=stk(p),st=sc!==null?Number(p[sc]??0):null,off=agotado(p),img=p.imagen_url||'';
    return `<div class="pr${off?' off':''}"><span class="pi"${img?` style="background-image:url('${E(img)}')"`:''}>${img?'':ini(p.nombre)}</span><button type="button" class="tx" data-p="${E(p.id)}"><b>${E(p.nombre||'Producto')}</b>${descDe(p).description?`<em style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-style:normal;font-size:13px;color:#6B5E55;overflow-wrap:anywhere">${E(descDe(p).description)}</em>`:''}<span>${M(p.precio)}</span><small>${off?(st===0?'Sin stock':'Agotado · no se puede pedir'):st!==null?'Stock: '+st:'Disponible'}</small></button>${flechas(p.id)}${sw('disp:'+p.id,!off,(off?'Activar ':'Agotar ')+(p.nombre||''),st===0)}</div>`;
  }
  /* --- licorería: presentación del producto (envase, contenido, unidades, grado, helada) --- */
  const esLic=()=>{const r=R()||{},c=r.categoria_negocio||'';return window.pdPlantilla?window.pdPlantilla(c)==='licoreria':/licor/i.test(c)};
  const LIC_ENV=[['botella','Botella','botella','botellas'],['lata','Lata','lata','latas'],['caja','Caja / tetra','caja','cajas'],['otro','Otro','unidad','unidades']];
  const LIC_PK={1:'Unidad',3:'Pack x3',4:'Pack x4',6:'Six pack',12:'Pack x12',15:'Pack x15',24:'Caja x24'};
  const licNum=v=>{const n=Number(String(v??'').replace(',','.'));return Number.isFinite(n)&&n>0?n:0};
  const licCont=(c,u)=>{const n=licNum(c);if(!n)return '';return (u==='L'?String(n).replace('.',','):String(Math.round(n)))+' '+(u==='L'?'L':'ml')};
  function licTexto(x){if(!x||!x.envase)return '';const e=LIC_ENV.find(z=>z[0]===x.envase)||LIC_ENV[3],n=Math.max(1,Math.floor(Number(x.pack)||1)),c=licCont(x.contenido,x.unidad);
    let t=n>1?`${LIC_PK[n]||'Pack x'+n} · ${n} ${e[3]}${c?' de '+c:''}`:`${e[2].charAt(0).toUpperCase()+e[2].slice(1)}${c?' de '+c:''}`;
    if(licNum(x.grado))t+=` · ${String(licNum(x.grado)).replace('.',',')}% vol.`;if(x.helada)t+=' · Helada';return t}
  const licDe=p=>{let x=p&&p.presentacion;if(typeof x==='string'){try{x=JSON.parse(x)}catch(_){x=null}}x=x||{};return {env:x.envase||'',cont:x.contenido?String(x.contenido):'',uni:x.unidad==='L'?'L':'ml',pack:String(x.pack||1),grado:x.grado?String(x.grado):'',helada:!!x.helada}};
  const licPres=L=>L&&L.env?{envase:L.env,contenido:licNum(L.cont)||null,unidad:L.uni==='L'?'L':'ml',pack:Math.max(1,Math.floor(Number(L.pack)||1)),grado:licNum(L.grado)||null,helada:!!L.helada}:null;
  const licPrevHtml=(f)=>{const L=f.lic,t=licTexto(licPres(L)),pk=Math.max(1,Math.floor(Number(L.pack)||1)),pr=licNum(f.precio);return t?`<span style="display:block;font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#9A330A;margin-bottom:2px">Así lo verá el cliente</span><b>${E(f.nombre||'Producto')}</b><br>${E(t)}${pk>1&&pr?`<br><span style="color:#15803D;font-weight:700">S/ ${(pr/pk).toFixed(2)} c/u</span>`:''}`:'Elige el envase (botella, lata…) para que el cliente sepa exactamente qué recibe.'};
  function licCard(f){const L=f.lic,env=L.env||'',chip=(a,t,on)=>`<button type="button" class="${on?'on':''}" data-a="${a}">${E(t)}</button>`;
    const PRE={lata:['269 ml','310 ml','355 ml','473 ml'],botella:['330 ml','355 ml','620 ml','700 ml','750 ml','1 L','1,75 L'],caja:['1 L','2 L'],otro:['1 L','3 L','5 L']}[env||'botella'];
    const pk=Math.max(1,Math.floor(Number(L.pack)||1));
    return `<div class="cd"><div class="lbl">Presentación · licorería</div>
      <div class="fld"><label>Envase</label><div class="chips" style="flex-wrap:wrap">${LIC_ENV.map(z=>chip('lic:env:'+z[0],z[1],env===z[0])).join('')}</div></div>
      ${env?`<div class="fld"><label for="licC">Contenido de cada ${E((LIC_ENV.find(z=>z[0]===env)||LIC_ENV[3])[2])}</label><div style="display:flex;gap:8px"><input id="licC" inputmode="decimal" data-in="lic:cont" value="${E(L.cont)}" placeholder="${L.uni==='L'?'Ej. 1':'Ej. 750'}" maxlength="7" style="flex:1 1 0%;min-width:0"><select data-in="lic:uni" aria-label="Unidad" style="flex:0 0 100px"><option value="ml"${L.uni!=='L'?' selected':''}>ml</option><option value="L"${L.uni==='L'?' selected':''}>litros</option></select></div><div class="chips" style="flex-wrap:wrap;margin-top:8px">${PRE.map(t=>{const [n,u]=t.split(' ');return chip('lic:pre:'+t,t,licCont(L.cont,L.uni)===licCont(n.replace(',','.'),u==='L'?'L':'ml'))}).join('')}</div></div>
      <div class="fld"><label>Unidades que trae</label><div class="chips" style="flex-wrap:wrap">${[1,6,12,24].map(n=>chip('lic:pack:'+n,n===1?'1 (unidad)':LIC_PK[n],pk===n)).join('')}</div><div style="display:flex;align-items:center;gap:8px;margin-top:8px"><span style="font-size:14px;color:#6B5E55">Otra cantidad:</span><input inputmode="numeric" data-in="lic:pack" value="${[1,6,12,24].includes(pk)?'':E(pk)}" placeholder="Ej. 3" maxlength="3" style="flex:0 0 90px;min-width:0"></div></div>
      <div class="fld"><label for="licG">Grado alcohólico (opcional)</label><input id="licG" inputmode="decimal" data-in="lic:grado" value="${E(L.grado)}" placeholder="Ej. 40 (% vol.)" maxlength="5"></div>
      <div class="swr"><span class="tx"><b>Se vende helada</b><span>Para cervezas y bebidas que se entregan frías.</span></span>${sw('lic:helada',L.helada,'Se vende helada')}</div>`:''}
      <div id="licPrev" style="padding:12px 14px;border-radius:14px;background:#FFF4EC;border:1px dashed #EBB896;font-size:14.5px;color:#1F1A17;line-height:1.4">${licPrevHtml(f)}</div></div>`}
  /* --- un producto --- */
  function prodNuevo(p){
    const d=p?descDe(p):{description:'',features:[]},sc=p?stk(p):'stock';
    return {id:p?String(p.id):'',nombre:p?.nombre||'',precio:p?Number(p.precio||0).toFixed(2):'',cat:p?.categoria_id?String(p.categoria_id):(F.cat&&F.cat!=='__ag'&&F.cat!=='__none'?F.cat:''),desc:d.description,feat:d.features.map(x=>({...x})),
      sc:sc,stock:sc&&p?String(p[sc]??0):'',lic:licDe(p),vis:p?p.disponible!==false:true,img:p?.imagen_url||'',file:null,prev:'',quitar:false,msg:'',busy:false};
  }
  function producto(){
    const f=F.prod;if(!f)return {head:top('Productos','Producto',null,true),body:''};
    const cats=[...CT()].sort(byOrd);const foto=f.prev||(f.quitar?'':f.img)||'';
    let h=FC_CSS+`<div style="display:flex;gap:16px;align-items:center;padding:14px 16px 14px 14px;border-radius:18px;background:#FFFFFF;border:1px solid #F1E4DA">${fc(foto,{w:128,r:'1/1',sm:true,ct:true,ph:'Sin foto',al:foto?'Cambiar la foto':'Subir foto',inp:'<input type="file" accept="image/*" data-in="pfoto" style="display:none">'})}<span style="flex:1 1 0%;min-width:0;font-size:14px;color:#6B5E55;line-height:1.4"><b style="display:block;color:#1F1A17;font-size:15px;margin-bottom:2px">Foto del producto</b>Toca la cámara para ${foto?'cambiarla':'subirla'}. Mejor cuadrada y con buena luz.${foto?'<button type="button" class="b rojo" style="display:block;height:40px;margin-top:8px;padding:0 14px;font-size:14px" data-a="pr:quitarfoto">Quitar foto</button>':''}</span></div>`;
    h+=`<div class="cd">${fld('prN','Nombre del producto','pr:nombre',f.nombre,{max:120,ph:esLic()?'Ej. Cerveza Pilsen Callao':'Ej. Pollo a la brasa ¼'})}
      <div class="g2">${fld('prP','Precio (S/)','pr:precio',f.precio,{im:'decimal',ph:'0.00',max:10})}<div class="fld"><label for="prC">Categoría</label><select id="prC" data-in="pr:cat"><option value="">Sin categoría</option>${cats.map(c=>`<option value="${E(c.id)}"${String(c.id)===f.cat?' selected':''}>${E(c.nombre)}</option>`).join('')}</select></div></div>
      <div class="fld"><label for="prD">Descripción</label><textarea id="prD" class="ta" data-in="pr:desc" maxlength="600" placeholder="Qué trae, tamaño, acompañamientos…">${E(f.desc)}</textarea></div></div>`;
    if(esLic())h+=licCard(f);
    h+=`<div class="cd"><div class="lbl">Características (opcional)</div>${f.feat.map((x,i)=>`<div class="cf fld"><input aria-label="Característica" placeholder="Ej. Talla" value="${E(x.name)}" data-in="ft:${i}:name" maxlength="80"><input aria-label="Valor" placeholder="Ej. 38, 39, 40" value="${E(x.value)}" data-in="ft:${i}:value" maxlength="500"><button type="button" data-a="ft:del:${i}" aria-label="Quitar">×</button></div>`).join('')}<button type="button" class="b" style="height:44px" data-a="ft:add">${IC.plus}Agregar característica</button></div>`;
    h+=`<div class="cd">`+(f.sc?`<div class="fld"><label for="prS">Stock</label><div class="step"><button type="button" data-a="st:-1" aria-label="Restar">${IC.minus}</button><input id="prS" inputmode="numeric" value="${E(f.stock)}" data-in="pr:stock" maxlength="6"><button type="button" data-a="st:1" aria-label="Sumar">${IC.plus}</button></div></div>`:'')+
      `<div class="swr"><span class="tx"><b>Visible en la tienda</b><span>Apágalo si hoy no lo vendes.</span></span>${sw('pr:vis',f.vis,'Visible en la tienda')}</div></div>`;
    if(f.id)h+=`<slot name="ext"></slot>`;
    if(f.id)h+=`<div class="btns b2"><button type="button" class="b" data-a="mv:-1">${IC.up}Subir en la carta</button><button type="button" class="b" data-a="mv:1">${IC.down}Bajar en la carta</button></div>`;
    if(f.msg)h+=`<div class="${/^✓/.test(f.msg)?'msgok':'err'}">${E(f.msg)}</div>`;
    if(f.id)h+=`<button type="button" class="b rojo" data-a="pr:borrar">${IC.trash}Eliminar producto</button>`;
    return {head:top('Productos',f.id?(f.nombre||'Producto'):'Nuevo producto',null,true),body:h,
      foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-a="pr:guardar"${f.busy?' disabled':''}>${f.busy?'Guardando…':f.id?'Guardar cambios':'Agregar producto'}</button>`};
  }
  /* Lo que agregan otras partes de la app a «Editar producto» (variantes, fotos extra y descartables) se dibuja aquí */
  function armarExtras(){
    if(!ext)return;ext.innerHTML='';const f=F.prod;if(!f||!f.id)return;
    const p=PR().find(x=>String(x.id)===f.id);if(!p)return;
    const pre=document.createElement('input');pre.type='hidden';pre.id='pdxEPrecio';pre.value=f.precio;ext.appendChild(pre);
    try{window.pdTipoEditHook&&window.pdTipoEditHook(p,ext)}catch(e){console.warn('Variantes',e)}
    try{window.pdDescProdHook&&window.pdDescProdHook(p,ext)}catch(e){console.warn('Descartables',e)}
    ext.querySelectorAll('.pvHint').forEach(x=>{x.textContent=x.textContent.replace(/La principal se cambia con «Editar foto, descripción y categoría»\./,'La principal es la foto de arriba.')});
  }
  async function prodGuardar(){
    const f=F.prod;f.msg='';
    const nombre=f.nombre.trim(),precio=Number(String(f.precio).replace(',','.'));
    if(!nombre)return f.msg='Escribe el nombre del producto.';
    if(!Number.isFinite(precio)||precio<0)return f.msg='Escribe un precio válido.';
    const r=R();if(!r)return f.msg='No se encontró tu negocio.';
    const payload={categoria_id:f.cat||null,nombre,descripcion:typeof composeCatalogDescription==='function'?composeCatalogDescription(f.desc,f.feat):(f.desc.trim()||null),precio:Math.round(precio*100)/100,disponible:f.vis};
    if(f.sc&&String(f.stock).trim()==='')return f.msg='Escribe cuántos tienes en stock.';
    if(f.sc){const s=Math.max(0,Math.floor(Number(f.stock)||0));payload[f.sc]=s;if(s===0&&f.vis)return f.msg='Sin stock no puede estar visible. Súmale stock o apágalo.'}
    if(f.quitar&&!f.file)payload.imagen_url=null;
    if(esLic()){const L=f.lic;if(L.env&&!licNum(L.cont))return f.msg='Escribe el contenido (por ejemplo 355 ml o 1 L), o elige uno de los botones.';payload.presentacion=licPres(L)}
    const p=f.id?PR().find(x=>String(x.id)===f.id):null;
    if(p){const pe=$('pdxEPrecio');if(pe)pe.value=String(precio);const x=window.pdTipoPayload?window.pdTipoPayload(p):null;if(x&&x.error)return f.msg=x.error;if(x&&x.patch)Object.assign(payload,x.patch);
      if(window.pdDescProdGuardar){const er=await window.pdDescProdGuardar(p);if(er)return f.msg=er}}
    try{
      let id=f.id;
      if(id){const q=await D().from('productos_negocio').update(payload).eq('id',id).eq('negocio_id',r.id);if(q.error)throw q.error}
      else{const orden=PR().filter(x=>String(x.categoria_id||'')===String(f.cat||'')).length+1;const q=await D().from('productos_negocio').insert({negocio_id:r.id,orden,...payload}).select('*').single();if(q.error)throw q.error;id=String(q.data.id)}
      if(f.file){const url=await subirFotoProd(id,f.file);const u=await D().from('productos_negocio').update({imagen_url:url}).eq('id',id).eq('negocio_id',r.id);if(u.error)throw u.error;
        if(f.img&&f.img!==url&&typeof removeProductImageUrl==='function')try{await removeProductImageUrl(f.img)}catch(_){}}
      else if(f.quitar&&f.img&&typeof removeProductImageUrl==='function')try{await removeProductImageUrl(f.img)}catch(_){}
      try{await loadProducts()}catch(_){}
      exito(f.id?'Cambios guardados':'Producto agregado');F.prod=null;volver();
    }catch(e){f.msg='No se pudo guardar: '+(e&&e.message||e)+(/row-level security/i.test(String(e&&e.message))?' · Revisa los permisos.':'')}
  }
  async function moverProd(dir,pid){
    const f=pid?{}:F.prod,p=PR().find(x=>String(x.id)===String(pid||f.id));if(!p)return;
    const ids=new Set(CT().map(c=>String(c.id))),cid=p.categoria_id&&ids.has(String(p.categoria_id))?String(p.categoria_id):'';
    const L=PR().filter(x=>cid?String(x.categoria_id||'')===cid:(!x.categoria_id||!ids.has(String(x.categoria_id)))).sort(byOrd);
    const i=L.indexOf(p),j=i+dir;if(j<0||j>=L.length){f.msg=dir<0?'Ya está primero en su categoría.':'Ya está último en su categoría.';return}
    [L[i],L[j]]=[L[j],L[i]];
    try{for(let k=0;k<L.length;k++){if(Number(L[k].orden)!==k+1){const q=await D().from('productos_negocio').update({orden:k+1}).eq('id',L[k].id).eq('negocio_id',R().id);if(q.error)throw q.error;L[k].orden=k+1}}
      f.msg=dir<0?'✓ Subió un lugar en la carta.':'✓ Bajó un lugar en la carta.';try{window.renderProducts&&window.renderProducts()}catch(_){}}
    catch(e){f.msg='No se pudo mover: '+(e.message||e)}
    if(pid&&f.msg&&!/^✓/.test(f.msg))aviso(f.msg)
  }
  async function setDisp(id,v){
    const p=PR().find(x=>String(x.id)===String(id));if(!p)return;
    const q=await D().from('productos_negocio').update({disponible:v}).eq('id',id).eq('negocio_id',R().id);if(q.error){aviso('No se pudo cambiar: '+q.error.message);return}
    p.disponible=v;try{window.renderProducts&&window.renderProducts()}catch(_){}
  }
  /* --- categorías --- */
  function categorias(){
    const cats=[...CT()].sort(byOrd),n=F.catNew;
    let h=`<div class="cd"><div class="lbl">Nueva categoría</div>${fld('cN','Nombre','cn:n',n.n,{max:60,ph:'Ej. Bebidas'})}${fld('cD','Descripción (opcional)','cn:d',n.d,{max:200})}<button type="button" class="b o" data-a="cat:add">${IC.plus}Agregar categoría</button></div>`;
    h+=cats.length?cats.map((c,i)=>{const id=String(c.id),k=PR().filter(p=>String(p.categoria_id)===id).length;
      if(F.catEd&&F.catEd.id===id)return `<div class="cd">${fld('ceN','Nombre','ce:n',F.catEd.n,{max:60})}${fld('ceD','Descripción','ce:d',F.catEd.d,{max:200})}<div class="btns b2"><button type="button" class="b" data-a="cat:cancel">Cancelar</button><button type="button" class="b o" data-a="cat:save">Guardar</button></div></div>`;
      return `<div class="cd"><div class="swr"><span class="tx"><b>${E(c.nombre)}</b><span>${k} producto${k===1?'':'s'}${c.descripcion?' · '+E(c.descripcion):''}</span></span>${sw('cat:vis:'+id,c.activo!==false,'Mostrar en la tienda')}</div>
        <div class="btns"><button type="button" class="b" data-a="cat:ed:${E(id)}">${IC.edit}Editar</button><button type="button" class="b" data-a="cat:mv:${E(id)}:-1"${i===0?' disabled':''} aria-label="Subir">${IC.up}</button><button type="button" class="b" data-a="cat:mv:${E(id)}:1"${i===cats.length-1?' disabled':''} aria-label="Bajar">${IC.down}</button></div>
        <button type="button" class="b rojo" style="height:42px" data-a="cat:del:${E(id)}">${IC.trash}Eliminar categoría</button></div>`}).join(''):'<div class="vac">Todavía no tienes categorías.</div>';
    h+=U.note('El interruptor muestra u oculta toda la categoría en la tienda.');
    return {head:top('Productos','Categorías',null,true),body:h};
  }
  async function catAccion(A){
    const r=R();const p=A.split(':');
    if(A==='cat:add'){const n=F.catNew.n.trim();if(!n){aviso('Escribe el nombre de la categoría.');return}
      const q=await D().from('categorias_negocio').insert({negocio_id:r.id,nombre:n,descripcion:F.catNew.d.trim()||null,orden:CT().length+1});if(q.error){aviso('No se pudo guardar la categoría: '+q.error.message);return}
      F.catNew={n:'',d:''};await loadCategories();try{await loadProducts()}catch(_){}exito('Categoría agregada');return}
    if(p[1]==='ed'){const c=CT().find(x=>String(x.id)===p[2]);if(c)F.catEd={id:p[2],n:c.nombre||'',d:c.descripcion||''};return}
    if(A==='cat:cancel'){F.catEd=null;return}
    if(A==='cat:save'){const e=F.catEd;if(!e.n.trim()){aviso('Escribe el nombre.');return}const q=await D().from('categorias_negocio').update({nombre:e.n.trim(),descripcion:e.d.trim()||null}).eq('id',e.id).eq('negocio_id',r.id);if(q.error){aviso('No se pudo editar: '+q.error.message);return}F.catEd=null;await loadCategories();try{await loadProducts()}catch(_){}return}
    if(p[1]==='vis'){const c=CT().find(x=>String(x.id)===p[2]);if(!c)return;const v=c.activo===false;const q=await D().from('categorias_negocio').update({activo:v}).eq('id',c.id).eq('negocio_id',r.id);if(q.error){aviso('No se pudo cambiar: '+q.error.message);return}c.activo=v;await loadCategories();return}
    if(p[1]==='del'){const n=PR().filter(x=>String(x.categoria_id)===p[2]).length;const cc=CT().find(x=>String(x.id)===p[2]);const ch=await window.pdElegirBorrarCat((cc&&cc.nombre)||'',n);if(!ch)return;
      if(ch==='todo'){const qd=await D().from('productos_negocio').delete().eq('categoria_id',p[2]).eq('negocio_id',r.id);if(qd.error){aviso('No se pudieron borrar los productos: '+qd.error.message);return}}
      const q=await D().from('categorias_negocio').delete().eq('id',p[2]).eq('negocio_id',r.id);if(q.error){aviso('No se pudo eliminar: '+q.error.message);return}await loadCategories();try{await loadProducts()}catch(_){}return}
    if(p[1]==='mv'){const L=[...CT()].sort(byOrd),i=L.findIndex(c=>String(c.id)===p[2]),j=i+Number(p[3]);if(i<0||j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];
      for(let k=0;k<L.length;k++){if(Number(L[k].orden)!==k+1){const q=await D().from('categorias_negocio').update({orden:k+1}).eq('id',L[k].id).eq('negocio_id',r.id);if(q.error){aviso('No se pudo mover: '+q.error.message);break}L[k].orden=k+1}}
      await loadCategories();try{await loadProducts()}catch(_){}}
  }

  /* =============== PERFIL =============== */
  const CATS=['Restaurantes','Comida criolla','Pizzerías','Pollerías','Hamburgueserías','Comida rápida','Sangucherías','Paviferías','Cevicherías','Chifas','Sushi y comida japonesa','Parrillas y anticuchos','Heladerías','Cafeterías','Juguerías','Dulcerías y pastelerías','Panaderías','Bodegas y minimarkets','Fruterías y verdulerías','Carnicerías','Licorerías','Farmacias y boticas','Ropa y moda','Calzado y zapatillas','Accesorios y bisutería','Tecnología','Celulares y accesorios','Belleza y cuidado personal','Hogar y decoración','Ferreterías','Deportes','Bebés y maternidad','Florerías y regalos','Mascotas','Librerías y útiles escolares','Jugueterías','Lavanderías'];
  /* sede: se guarda dentro del nombre como «Nombre (Sede)»; la tienda la muestra como pastilla */
  const sedeSep=n=>{const t=String(n||'').trim(),m=t.match(/^(.*\S)\s*\(([^()]+)\)\s*$/);return m?[m[1],m[2].trim()]:[t,'']};
  const sedeJun=(n,se)=>{n=String(n||'').trim().replace(/\s+/g,' ');se=String(se||'').replace(/[()]/g,'').trim().replace(/\s+/g,' ');return n&&se?n+' ('+se+')':n};
  function perfilNuevo(){const r=R()||{};return {nombre:sedeSep(r.nombre)[0],sede:sedeSep(r.nombre)[1],cat:r.categoria_negocio||'',desc:r.descripcion||'',tel:r.telefono||'',ruc:r.ruc||'',dir:r.direccion||'',maps:r.google_maps_url||'',lat:r.latitud??'',lng:r.longitud??'',tiempo:r.tiempo_estimado||'',slug:r.slug||'',slugE:'',slugT:'',activo:r.activo!==false,pub:r.ubicacion_publica!==false,msg:'',ok:''}}
  function perfil(){
    const r=R()||{};if(!F.perfil)F.perfil=perfilNuevo();const f=F.perfil,lg=logoDe(r);
    const cats=CATS.includes(f.cat)||!f.cat?CATS:[f.cat,...CATS];
    let h=`<style>.pfT{display:flex;flex-direction:column}.pfCv{position:relative;display:block;aspect-ratio:16/7;border-radius:22px 22px 0 0;background:#FDEBDD center/cover no-repeat;border:1px solid #F1E4DA;border-bottom:0;cursor:pointer;-webkit-tap-highlight-color:transparent}.pfCv .pfV{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#6B5E55;font-size:14px;font-weight:600;padding-bottom:30px}.pfCv .pfBusy{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;border-radius:22px 22px 0 0;background:rgba(255,249,245,.82);color:#9A330A;font-size:15px;font-weight:800}.pfCam{position:absolute;right:12px;top:12px;width:44px;height:44px;border-radius:50%;background:#C4410C;color:#FFFFFF;border:3px solid #FFFFFF;box-shadow:0 4px 12px rgba(196,65,12,.32);display:flex;align-items:center;justify-content:center;box-sizing:border-box}.pfCam svg{width:20px;height:20px;display:block}.pfIn{display:flex;gap:14px;align-items:flex-start;padding:0 16px 16px;background:#FFFFFF;border:1px solid #F1E4DA;border-top:0;border-radius:0 0 22px 22px}.pfLg{position:relative;flex:0 0 88px;width:88px;height:88px;margin-top:-44px;border-radius:22px;background:#FFFFFF center/contain no-repeat;background-origin:content-box;padding:10px;box-sizing:border-box;border:1px solid #F1E4DA;box-shadow:0 4px 14px rgba(31,26,23,.08);display:flex;align-items:center;justify-content:center;color:#C4410C;font-size:30px;font-weight:800;cursor:pointer;-webkit-tap-highlight-color:transparent}.pfLg .pfCam{right:-10px;top:auto;bottom:-10px;width:38px;height:38px}.pfLg .pfCam svg{width:17px;height:17px}.pfCv:active,.pfLg:active{opacity:.92}.pfCv{aspect-ratio:3/1}.pfMv{position:absolute;left:10px;top:10px;height:34px;padding:0 13px;border-radius:999px;border:0;background:rgba(31,26,23,.72);color:#FFFFFF;font-family:inherit;font-size:13px;font-weight:700;cursor:pointer}.pfCv.mov{cursor:grab;touch-action:none;outline:3px dashed #C4410C;outline-offset:-3px}.pfCv.mov .pfMv{background:#C4410C}.pfCv.mov .pfCam{display:none}.pfTx{flex:1 1 0%;min-width:0;padding-top:12px;display:flex;flex-direction:column;align-items:flex-start;gap:6px}.pfAy{display:block;font-size:13px;color:#6B5E55;margin:8px 2px 0}</style><div class="pfT">${(()=>{const pu=r.imagen_url||'';return `<label class="pfCv" aria-label="${pu?'Cambiar la portada':'Subir portada'}"${pu?` style="background-image:url('${E(pu)}');background-position:${PdPortada.pos(r)}"`:''}>${pu?'':'<span class="pfV">Aún no tienes portada</span>'}${F.portadaBusy?'<span class="pfBusy">Subiendo…</span>':''}<span class="pfCam"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg></span>${pu&&!F.portadaBusy?'<button type="button" class="pfMv" data-neg="'+E(r.id)+'">Centrar foto</button>':''}<input type="file" accept="image/*" data-in="portada" style="display:none"${F.portadaBusy?' disabled':''}></label>`})()}<div class="pfIn"><label class="pfLg" aria-label="Cambiar el logo"${lg?` style="background-image:url('${E(lg)}')"`:''}>${lg?'':ini(f.nombre)}<span class="pfCam"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg></span><input type="file" accept="image/png,image/jpeg,image/webp" data-in="logo" style="display:none"></label><div class="pfTx"><div style="display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px"><b style="font-size:20px;overflow-wrap:anywhere">${E(sedeSep(r.nombre)[0]||'Mi negocio')}</b>${sedeSep(r.nombre)[1]?`<span style="display:inline-block;padding:3px 10px;border-radius:999px;background:#FDEBDF;color:#9A330A;font-size:13px;font-weight:800;white-space:nowrap">${E(sedeSep(r.nombre)[1])}</span>`:''}</div><span class="pl${r.activo===false||r.visible_admin===false||faltaTienda(r)?' r':' g'}">${r.activo===false||r.visible_admin===false?'Oculto en la tienda':faltaTienda(r)?'Aún no sale en la tienda':'Visible en la tienda'}</span></div></div><span class="pfAy">Así te ven tus clientes en la tienda. Toca la cámara para cambiar la portada (mejor horizontal) o el logo.</span></div>`;
    h+=`<div class="cd"><div class="lbl">Datos del negocio</div>${fld('pN','Nombre del negocio','pf:nombre',f.nombre,{max:80})}${fld('pS','Sede (opcional)','pf:sede',f.sede,{max:40,ph:'Ej. Jr. Arequipa'})}<span style="display:block;font-size:13px;color:#6B5E55;margin:-4px 2px 4px">Si tienes varios locales, escribe aquí cuál es este. En la tienda se ve como una pastilla al lado del nombre.</span>
      <div class="fld"><label for="pC">Rubro</label><select id="pC" data-in="pf:cat"><option value="">Elige tu rubro</option>${cats.map(c=>`<option${c===f.cat?' selected':''}>${E(c)}</option>`).join('')}</select></div>
      <div class="fld"><label for="pD">Descripción</label><textarea id="pD" class="ta" data-in="pf:desc" maxlength="300" placeholder="Qué vendes, en pocas palabras">${E(f.desc)}</textarea></div>
      <div class="g2">${fld('pT','Teléfono','pf:tel',f.tel,{t:'tel',im:'tel',max:15})}${fld('pR','RUC','pf:ruc',f.ruc,{im:'numeric',max:11})}</div></div>`;
    {const sg=String(f.slug||'').trim().toLowerCase(),col=f.slugE==='ok'?'#0F5E2E':f.slugE==='mal'?'#B42318':'#6B5E55';
    h+=`<div class="cd"><div class="lbl">Enlace corto</div><style>.slW{position:relative}.slW input{padding-right:56px!important}.slIc{position:absolute;right:12px;top:50%;transform:translateY(-50%);width:32px;height:32px;display:flex;align-items:center;justify-content:center;pointer-events:none}.slIc svg{width:32px;height:32px;display:block}.slIc .gi{width:22px;height:22px;border-radius:50%;border:3px solid #F1E4DA;border-top-color:#C4410C;animation:slG .8s linear infinite;box-sizing:border-box}@keyframes slG{to{transform:rotate(360deg)}}</style><div class="fld"><label for="pSl">Enlace de tu negocio</label><div class="slW"><input id="pSl" type="text" value="${E(f.slug??'')}" data-in="pf:slug" placeholder="norkys" inputmode="url" maxlength="30" autocomplete="off" autocapitalize="off" spellcheck="false"><span class="slIc" id="pSlIc" aria-hidden="true">${slugIcono(f.slugE)}</span></div></div><span id="pSlUrl" style="display:block;font-size:13px;color:#6B5E55;margin:-4px 2px 4px">Tus clientes entrarán con pidemas.pe/${E(sg||'tunegocio')}. Todo junto, sin espacios ni guiones: solo letras minúsculas y números (3 a 30).</span><span id="pSlSt" role="status" aria-live="polite" style="display:${f.slugT?'block':'none'};font-size:14px;font-weight:600;margin-top:2px;color:${col}">${E(f.slugT||'')}</span></div>`;if(!f.slugE&&sg)setTimeout(()=>slugEnVivo(true),0)}
    h+=`<div class="cd"><div class="lbl">Ubicación</div>${fld('pDi','Dirección','pf:dir',f.dir,{max:160})}<div id="pfMapa"></div><input type="hidden" id="pfLat" data-in="pf:lat" value="${E(f.lat??'')}"><input type="hidden" id="pfLng" data-in="pf:lng" value="${E(f.lng??'')}"><input type="hidden" id="pfMaps" data-in="pf:maps" value="${E(f.maps||'')}"><div class="swr"><span class="tx"><b>Mostrar mi dirección a los clientes</b><span>${f.pub?'Los clientes ven tu dirección en la tienda.':'Privada: los clientes no la ven. Solo se usa para el delivery.'} Apágalo si no tienes local para atender en persona.</span></span>${sw('pf:pub',f.pub,'Mostrar mi dirección a los clientes')}</div></div>`;
    h+=`<div class="cd"><div class="lbl">En la tienda</div>${fld('pTi','Tiempo estimado de entrega','pf:tiempo',f.tiempo,{max:20,ph:'Ej. 25–35 min'})}<div class="swr"><span class="tx"><b>Negocio visible en la tienda</b><span>Si lo apagas, los clientes no verán tu negocio.</span></span>${sw('pf:activo',f.activo,'Negocio visible',r.visible_admin===false)}</div></div>`;
    const PF=window.pdDescPerfil?window.pdDescPerfil(f.cat||r.categoria_negocio):{tipo:'bolsa'};
    h+=`<div class="kick" style="color:#6B5E55;margin:4px 2px -2px">Cobros y pagos</div>`+tl('p:yape',IC.qr,'Mi Yape (QR)',r.yape_qr_url?'Yape '+(r.yape_numero||'')+' · listo para cobrar':'Súbelo para cobrar')+tl('p:pagos',IC.cash,'Pagos con Pidemás','Lo que te debe y lo que le debes');
    h+=tl('p:clave',IC.lock,'Contraseña','Cambia la clave de tu panel');
    const snd=$('pdxSnd'),sOn=!!snd&&snd.classList.contains('on');
    const perm=!('Notification' in window)?'Este navegador no permite avisos.':Notification.permission==='granted'?'Activados.':Notification.permission==='denied'?'Bloqueados. Actívalos en los ajustes del sitio.':'Desactivados.';
    h+=`<div class="cd"><div class="lbl">Avisos de pedidos</div><div class="swr"><span class="tx"><b>Sonido de avisos</b><span>Suena cuando llega un pedido nuevo.</span></span>${sw('snd',sOn,'Sonido de avisos',!snd)}</div>
      <div class="btns b2"><button type="button" class="b" data-a="probar">${IC.sound}Probar sonido</button><button type="button" class="b" data-a="permiso"${'Notification' in window&&Notification.permission==='denied'?' disabled':''}>${IC.bell}${'Notification' in window&&Notification.permission==='granted'?'Probar aviso':'Activar avisos'}</button></div><span style="font-size:13px;color:#6B5E55">Avisos del teléfono: ${E(perm)}</span></div>`;
    if(f.msg)h+=`<div class="err">${E(f.msg)}</div>`;if(f.ok)h+=`<div class="msgok">${E(f.ok)}</div>`;
    h+=`<button type="button" class="b o" data-a="pf:guardar">Guardar cambios</button>`;
    h+=`<button type="button" class="b rojo" style="height:54px;font-size:16px;background:#FFFFFF" data-a="salir">${IC.logout}Cerrar sesión</button>`;
    return {head:top('Mi cuenta','Mi perfil'),body:h};
  }
  /* Ubicación con el mismo mapa de los formularios del admin (vista previa + mapa a pantalla completa) */
  function mapaCard(f){
    const la=Number(f.lat),lo=Number(f.lng),ok=Number.isFinite(la)&&Number.isFinite(lo)&&la&&lo;
    let pv='';
    if(ok){const z=17,n=2**z,xt=(lo+180)/360*n,r=la*Math.PI/180,yt=(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n,tx=Math.floor(xt),ty=Math.floor(yt);
      let tl='';for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)tl+=`<img alt="" src="https://tile.openstreetmap.org/${z}/${tx+i}/${ty+j}.png" style="position:absolute;width:256px;height:256px;left:${(i+1)*256}px;top:${(j+1)*256}px">`;
      pv=`<div style="position:absolute;left:50%;top:50%;width:768px;height:768px;transform:translate(${-((xt-tx+1)*256).toFixed(1)}px,${-((yt-ty+1)*256).toFixed(1)}px)">${tl}</div>`}
    const pin='<svg viewBox="0 0 44 56" width="34" height="44" aria-hidden="true"><path d="M22 54s19-19.4 19-32.5A19 19 0 0 0 3 21.5C3 34.6 22 54 22 54z" fill="#C4410C" stroke="#fff" stroke-width="3"/><circle cx="22" cy="21.5" r="7.5" fill="#fff"/></svg>';
    const u=ok?(window.pdMapa&&pdMapa.linkDe?pdMapa.linkDe({lat:la,lng:lo}):`https://www.google.com/maps?q=${la},${lo}`):'';
    return `<div style="margin:6px 0 12px;border:1px solid #F1E4DA;border-radius:18px;overflow:hidden;background:#FFF8F3">
      <button type="button" data-a="pf:mapa" aria-label="Abrir el mapa" style="all:unset;display:block;position:relative;width:100%;height:170px;overflow:hidden;cursor:pointer;background:#F3EAE3">${pv}
        <span style="position:absolute;left:50%;top:50%;transform:translate(-50%,-100%);line-height:0">${ok?pin:''}</span>
        ${ok?'':`<span style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;color:#6B5E55;font-size:14px;font-weight:700">${IC.pin||''}Aún no marcas tu local en el mapa</span>`}
        <span style="position:absolute;left:10px;top:10px;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:800;background:${ok?'#E7F6EC':'#FDEBDF'};color:${ok?'#0F6B33':'#9A330A'}">${ok?'Ubicación marcada':'Sin marcar'}</span></button>
      <div style="padding:12px;display:flex;flex-direction:column;gap:8px">
        ${ok?`<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;font-size:13px;color:#6B5E55"><span>${la.toFixed(6)}, ${lo.toFixed(6)}</span><a href="${E(u)}" target="_blank" rel="noopener" style="color:#C4410C;font-weight:800;text-decoration:none">Ver en Google Maps</a></div>`:''}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button type="button" class="b o" style="height:48px" data-a="pf:mapa">Elegir en el mapa</button><button type="button" class="b" style="height:48px" data-a="pf:gps">Estoy aquí</button></div>
      </div></div>`;
  }
  async function perfilMapa(centro){
    const f=F.perfil;if(!window.pdMapa||!pdMapa.elegir){aviso('El mapa aún está cargando. Inténtalo en un momento.');return}
    const la=Number(f.lat),lo=Number(f.lng);
    const r=await pdMapa.elegir({titulo:'Ubicación de tu negocio',etiqueta:'Tu local',tip:'Mueve el mapa hasta tu local',centro:centro||(la&&lo?{lat:la,lng:lo}:null)});
    if(!r)return;f.lat=Number(r.lat.toFixed(7));f.lng=Number(r.lng.toFixed(7));f.maps=pdMapa.linkDe?pdMapa.linkDe(r):'';
    if(!String(f.dir||'').trim()&&r.linea)f.dir=[r.linea,r.sub].filter(Boolean).join(', ');
    f.ok='Ubicación marcada. Toca «Guardar cambios» para guardarla.';f.msg='';key='';pintar();
  }
  /* el mismo mapa (tarjeta) de los formularios del admin, montado dentro de esta app */
  setInterval(()=>{try{
    if(!root||!window.pdMapa||!pdMapa.tarjeta)return;const host=root.getElementById('pfMapa');if(!host||host.querySelector('.pdmc'))return;
    if(!root.getElementById('pdmcCssS')){const css=document.getElementById('pd-mapa-css');const st=document.createElement('style');st.id='pdmcCssS';st.textContent=css?css.textContent.replace(/html:root body(?::not\(#pdZ\))+/g,':host'):'';root.appendChild(st);
      const l=document.createElement('link');l.rel='stylesheet';l.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';root.appendChild(l)}
    const dir=root.getElementById('pDi');const fl=dir&&dir.closest('.fld');
    pdMapa.tarjeta(host,{dir:dir,antes:null,lat:root.getElementById('pfLat'),lng:root.getElementById('pfLng'),maps:root.getElementById('pfMaps'),pegar:true,
      titulo:'Ubicación de tu negocio',etiqueta:'Tu local',tip:'Mueve el mapa hasta tu local',
      pendTxt:'Toca «Guardar cambios» para guardar la ubicación.',faltaTxt:'Falta marcar tu local en el mapa.'});
    if(fl&&!fl.contains(dir))fl.style.display='none';
  }catch(_){}},400);
  const SLUG_MSG={vacio:'Escribe el enlace que quieres.',formato:'Usa solo letras minúsculas y números, todo junto (de 3 a 30), por ejemplo: lafogata',reservado:'Ese nombre no está permitido. Prueba con otro.',usado:'Ese enlace ya lo usa otro negocio. Prueba con otro.'};
  /* Enlace corto: se revisa solo mientras se escribe y se marca con un check verde (o una X roja) dentro del campo */
  function slugIcono(st){if(st==='ok')return '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#1F9D55"/><path d="M9.5 16.5l4.2 4.2 8.8-9.2" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    if(st==='mal')return '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#D92D20"/><path d="M11 11l10 10M21 11 11 21" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/></svg>';
    if(st==='busca')return '<span class="gi"></span>';return ''}
  function slugPinta(){const f=F.perfil;if(!f||!root)return;const ic=root.getElementById('pSlIc'),st=root.getElementById('pSlSt'),u=root.getElementById('pSlUrl');
    if(ic)ic.innerHTML=slugIcono(f.slugE);
    if(st){st.textContent=f.slugT||'';st.style.display=f.slugT?'block':'none';st.style.color=f.slugE==='ok'?'#0F5E2E':f.slugE==='mal'?'#B42318':'#6B5E55'}
    if(u){const sg=String(f.slug||'').trim().toLowerCase();u.textContent='Tus clientes entrarán con pidemas.pe/'+(sg||'tunegocio')+'. Todo junto, sin espacios ni guiones: solo letras minúsculas y números (3 a 30).'}}
  let slugT0=null,slugN=0;
  function slugEnVivo(ya){const f=F.perfil;if(!f)return;clearTimeout(slugT0);const n=++slugN,sg=String(f.slug||'').trim().toLowerCase();
    if(!sg){f.slugE='';f.slugT='';slugPinta();return}
    if(sg.length<3){f.slugE='';f.slugT='Escribe al menos 3 letras o números.';slugPinta();return}
    if(!/^[a-z0-9]+$/.test(sg)){f.slugE='mal';f.slugT='Solo letras y números, todo junto: sin espacios ni guiones.';slugPinta();return}
    if(sg===String((R()||{}).slug||'')){f.slugE='ok';f.slugT='Este es tu enlace actual.';slugPinta();return}
    f.slugE='busca';f.slugT='Revisando…';slugPinta();
    slugT0=setTimeout(async()=>{const g={slug:sg};await slugVerificar(g);if(n!==slugN||!F.perfil||String(F.perfil.slug||'').trim().toLowerCase()!==sg)return;F.perfil.slugE=g.slugE;F.perfil.slugT=g.slugT;slugPinta()},ya?0:450)}
  async function slugVerificar(f){const sg=String(f.slug||'').trim().toLowerCase();
    if(sg&&sg===String((R()||{}).slug||'')){f.slugE='ok';f.slugT='Este es tu enlace actual.';return true}
    try{const q=await D().rpc('pd_slug_disponible',{p_slug:sg,p_negocio_id:(R()||{}).id||null});if(q.error)throw q.error;const d=q.data||{};
      if(d.ok){f.slugE='ok';f.slugT='¡Disponible! pidemas.pe/'+sg+' está libre.';return true}
      f.slugE='mal';f.slugT=SLUG_MSG[d.motivo]||'No disponible.';return false}
    catch(e){f.slugE='mal';f.slugT='No se pudo verificar. Revisa tu internet.';return false}}
  async function perfilGuardar(){
    const f=F.perfil;f.msg='';f.ok='';
    if(!f.nombre.trim()){f.msg='El nombre es obligatorio.';return}
    const set=(id,v)=>{const el=$(id);if(!el)return;if(el.tagName==='SELECT'&&v&&![...el.options].some(o=>o.value===v)){const o=document.createElement('option');o.textContent=v;el.appendChild(o)}el.value=v??''};
    set('perfilNombre',sedeJun(f.nombre,f.sede));set('perfilCategoriaNegocio',f.cat);set('perfilDescripcion',f.desc);set('perfilNumero',f.tel);set('perfilRuc',f.ruc);set('perfilDireccion',f.dir);set('perfilMaps',f.maps);set('perfilLatitud',String(f.lat??''));set('perfilLongitud',String(f.lng??''));
    const ac=$('perfilActivo');if(ac){ac.checked=f.activo;ac.dataset.touched='1'}
    const ti=$('pdxTiempo');if(ti){ti.value=f.tiempo;ti.dataset.touched='1'}
    {const r=R();if(r&&(r.ubicacion_publica!==false)!==f.pub){const q=await D().from('negocios').update({ubicacion_publica:f.pub}).eq('id',r.id);if(q.error){f.msg='No se pudo guardar si tu dirección es pública: '+q.error.message;return}r.ubicacion_publica=f.pub}}
    {const r=R(),sg=String(f.slug||'').trim().toLowerCase();
      if(r&&sg!==String(r.slug||'')){
        if(sg&&!(await slugVerificar(f))){f.msg='El enlace corto no está disponible. '+f.slugT;return}
        const q=await D().from('negocios').update({slug:sg||null}).eq('id',r.id).select('id,slug').maybeSingle();
        if(q.error||!q.data||String(q.data.slug||'')!==sg){f.slugE='mal';f.slugT=SLUG_MSG.usado;f.msg='No se pudo guardar el enlace corto. '+f.slugT;return}
        r.slug=sg||null}}
    const box=$('perfilMsg');if(box)box.textContent='';
    try{await (window.guardarPerfilAhora||guardarPerfilAhora)()}catch(e){f.msg=String(e.message||e);return}
    const t=String(box&&box.textContent||'').trim();
    if(/correctamente/i.test(t)&&!/pero/i.test(t)){F.perfil=perfilNuevo();F.perfil.ok='Cambios guardados.';if(!ti){const r=R();if(r&&(r.tiempo_estimado||'')!==f.tiempo){const q=await D().from('negocios').update({tiempo_estimado:f.tiempo||null}).eq('id',r.id);if(!q.error){r.tiempo_estimado=f.tiempo||null;F.perfil.tiempo=f.tiempo}}}}
    else f.msg=t||'No se pudo guardar.';
  }
  /* Portada del negocio (imagen_url): se achica en el teléfono y se sube al bucket «restaurantes» */
  async function portadaPrep(fl){
    let src=null,W=0,H=0;
    try{if(window.createImageBitmap){const bm=await createImageBitmap(fl,{imageOrientation:'from-image'});W=bm.width;H=bm.height;src=bm}}catch(_){}
    if(!src){let u=null;try{u=URL.createObjectURL(fl);const im=await new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ko(new Error('x'));i.src=u});W=im.naturalWidth;H=im.naturalHeight;src=im}catch(_){}finally{if(u)setTimeout(()=>URL.revokeObjectURL(u),30000)}}
    if(src&&W&&H){const k=Math.min(1,1600/Math.max(W,H)),w=Math.round(W*k),h=Math.round(H*k),cv=document.createElement('canvas');cv.width=w;cv.height=h;const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,w,h);cx.drawImage(src,0,0,w,h);
      let b=await new Promise(r=>cv.toBlob(r,'image/webp',0.86));if(!b||b.type!=='image/webp')b=await new Promise(r=>cv.toBlob(r,'image/jpeg',0.86));if(b)return b}
    if(/^image\/(jpeg|png|webp|gif|avif)$/.test(fl.type)&&fl.size<=10*1024*1024)return fl;
    throw new Error('No se pudo leer esa imagen. Prueba con otra foto.')}
  async function subirFotoProd(id,fl){
    const b=await portadaPrep(fl),ext=b.type==='image/png'?'png':b.type==='image/gif'?'gif':b.type==='image/webp'?'webp':b.type==='image/avif'?'avif':'jpg';
    const r=R(),path='productos/'+r.id+'/'+id+'-'+Date.now()+'.'+ext,bk=D().storage.from('restaurantes');
    const u=await bk.upload(path,b,{upsert:false,contentType:b.type||'image/jpeg',cacheControl:'31536000'});
    if(u.error)throw new Error('No se pudo subir la foto: '+(u.error.message||u.error));
    return bk.getPublicUrl(path).data.publicUrl}
  async function portadaSubir(fl){
    const r=R();if(!r||F.portadaBusy)return;F.portadaBusy=true;key='';pintar();
    try{const b=await portadaPrep(fl),ext=b.type==='image/png'?'png':b.type==='image/gif'?'gif':b.type==='image/webp'?'webp':b.type==='image/avif'?'avif':'jpg';
      const st=D().storage.from('restaurantes'),path='productos/'+r.id+'/portada-'+Date.now()+'.'+ext;
      const up=await st.upload(path,b,{upsert:true,contentType:b.type||'image/jpeg',cacheControl:'31536000'});if(up.error)throw up.error;
      const url=st.getPublicUrl(path).data.publicUrl,old=r.imagen_url;
      const q=await D().from('negocios').update({imagen_url:url,portada_pos:null}).eq('id',r.id);if(q.error)throw q.error;
      PdPortada.olvidar(r.id);r.portada_pos=null;r.imagen_url=url;portadaBorrar(old);exito('Portada guardada')}
    catch(e){aviso('No se pudo subir la portada: '+(e.message||e))}
    finally{F.portadaBusy=false;key='';pintar()}}
  function portadaBorrar(old){try{const mk='/storage/v1/object/public/restaurantes/',i=String(old||'').indexOf(mk);if(i>=0)D().storage.from('restaurantes').remove([decodeURIComponent(String(old).slice(i+mk.length).split('?')[0])]).catch(()=>{})}catch(_){}}
  async function portadaQuitar(){const r=R();if(!r||!(await confirmar('¿Quitar la portada de tu negocio?')))return;
    const q=await D().from('negocios').update({imagen_url:null}).eq('id',r.id);if(q.error){aviso('No se pudo quitar: '+q.error.message);return}
    const old=r.imagen_url;r.imagen_url=null;portadaBorrar(old);key='';pintar()}
  function logoSubir(file){const i=$('pdLogoFile');if(!i){aviso('No se pudo subir el logo. Actualiza la app.');return}
    try{const dt=new DataTransfer();dt.items.add(file);i.files=dt.files;i.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){aviso('No se pudo subir el logo.');return}
    let n=0;const t=setInterval(()=>{key='';pintar();const m=$('pdLogoMsg');if(++n>40||(m&&m.textContent&&!/Subiendo/.test(m.textContent))){clearInterval(t);if(m&&m.textContent)(m.className==='err'?aviso:exito)(m.textContent)}},500)}

  /* =============== HORARIO =============== */
  function horario(){
    if(!F.hor){const p=parseT(horarioRaw()),z=x=>String(x).padStart(5,'0');F.hor={d:Object.fromEntries(DIAS.map(d=>{const L=p[d]||[];return [d,{on:!!L.length,a:L[0]?z(L[0][0]):'09:00',c:L[0]?z(L[0][1]):'22:00',t2:L.length>1,a2:L[1]?z(L[1][0]):'18:00',c2:L[1]?z(L[1][1]):'22:00'}]})),msg:'',ok:'',dirty:false}}
    const f=F.hor,s=estadoHor(),hoy=KEYS[lima().getDay()];
    let h=`<div class="dsp${s.open?'':' off'}"><span class="pt"></span><span style="flex:1 1 0%"><b style="display:block;font-size:16px">${s.open?'Abierto ahora':'Cerrado ahora'}</b><span style="font-size:13px;color:#6B5E55">${E(s.text)}</span></span></div>`;
    h+=`<div class="cd"><div class="lbl">Días y horas</div>${DIAS.map(d=>{const v=f.d[d];return `<div class="dia${v.on?' on':''}${d===hoy?' hoy':''}"><button type="button" data-a="hd:${d}" aria-pressed="${v.on}" aria-label="${DN[d]}">${DC[d]}</button><input type="time" aria-label="Abre el ${DN[d]}" value="${E(v.a)}" data-in="ha:${d}"><span>a</span><input type="time" aria-label="Cierra el ${DN[d]}" value="${E(v.c)}" data-in="hc:${d}">${v.on&&!v.t2?`<button type="button" class="t2b" data-a="ht:${d}" aria-label="Agregar un segundo turno el ${DN[d]}">+</button>`:'<i></i>'}</div>${v.on&&v.t2?`<div class="dia on t2"><span class="t2l">2.º turno</span><input type="time" aria-label="Segundo turno: abre el ${DN[d]}" value="${E(v.a2)}" data-in="hA:${d}"><span>a</span><input type="time" aria-label="Segundo turno: cierra el ${DN[d]}" value="${E(v.c2)}" data-in="hC:${d}"><button type="button" class="t2b x" data-a="hx:${d}" aria-label="Quitar el segundo turno del ${DN[d]}">×</button></div>`:''}`}).join('')}<span style="font-size:13px;color:#6B5E55">Toca un día para abrirlo o cerrarlo. Si cierras al mediodía, toca <b>+</b> para agregar un segundo turno (por ejemplo 12 a 3 p. m. y 6 a 10 p. m.).</span></div>`;
    h+=`<div class="btns b2"><button type="button" class="b" data-a="h:igual">Igual todos los días</button><button type="button" class="b" data-a="h:todos">Abrir toda la semana</button></div>`;
    if(f.msg)h+=`<div class="err">${E(f.msg)}</div>`;if(f.ok)h+=`<div class="msgok">${E(f.ok)}</div>`;
    return {head:top('Mi negocio','Horario de atención',null,true),body:h,foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-a="h:guardar">Guardar horario</button>`};
  }
  async function horGuardar(){
    const f=F.hor;f.msg='';f.ok='';const parts=[];
    for(const d of DIAS){const v=f.d[d];if(!v.on)continue;if(!v.a||!v.c){f.msg='Completa las horas del '+DN[d]+'.';return}if(v.a===v.c){f.msg='El '+DN[d]+' la hora de apertura y la de cierre no pueden ser iguales.';return}
      const err=typeof window.pdValidarHorarioDia==='function'?window.pdValidarHorarioDia(v.a,v.c):'';if(err){f.msg=DN[d]+': '+err;return}
      let t=d+'='+v.a+'-'+v.c;
      if(v.t2){if(!v.a2||!v.c2){f.msg='Completa las horas del segundo turno del '+DN[d]+'.';return}
        if(toMin(v.c)<=toMin(v.a)){f.msg=DN[d]+': con dos turnos, el primero debe cerrar después de abrir.';return}
        if(toMin(v.a2)<=toMin(v.c)){f.msg=DN[d]+': el segundo turno debe empezar después de que termine el primero.';return}
        if(toMin(v.c2)<=toMin(v.a2)){f.msg=DN[d]+': el segundo turno debe cerrar después de abrir.';return}
        const e2=typeof window.pdValidarHorarioDia==='function'?window.pdValidarHorarioDia(v.a2,v.c2):'';if(e2){f.msg=DN[d]+' (2.º turno): '+e2;return}
        t+=','+v.a2+'-'+v.c2}
      parts.push(t)}
    try{const q=await D().from('negocios').update({horario:parts.join('|')||null}).eq('id',R().id).select('id,horario').maybeSingle();if(q.error)throw q.error;if(!q.data)throw new Error('Supabase no actualizó el negocio (revisa permisos).');
      R().horario=q.data.horario;try{window.renderPerfilVista&&window.renderPerfilVista()}catch(_){}F.hor=null;horario();F.hor.ok='Horario guardado.'}
    catch(e){f.msg='No se pudo guardar el horario: '+(e.message||e)}
  }

  /* =============== PAUSA =============== */
  function pausa(){
    const pz=pausaHasta(),st=estado();
    let h=pz?`<div class="amt"><div class="k">Pedidos en pausa hasta</div><div class="n">${E(hora(pz))}</div><div class="pill">Nadie puede pedirte mientras tanto</div></div>`:`<div class="dsp${st.on?'':' off'}"><span class="pt"></span><span style="flex:1 1 0%"><b style="display:block;font-size:16px">${E(st.t)}</b><span style="font-size:13px;color:#6B5E55">${E(st.s)}</span></span></div>`;
    h+=U.note(pz?'Puedes reanudar ahora o alargar la pausa.':'Mientras estés en pausa, tu negocio aparece cerrado en la tienda. Los pedidos que ya tienes siguen igual.');
    h+=`<div class="lbl">${pz?'Alargar la pausa':'Pausar por'}</div><div class="opts">${[[15,'15 minutos'],[30,'30 minutos'],[60,'1 hora'],[120,'2 horas']].map(x=>`<button type="button" class="opt" data-a="pz:${x[0]}"><b>${x[1]}</b><span>Vuelves a recibir pedidos a las ${E(hora(Date.now()+x[0]*60000))}</span></button>`).join('')}</div>`;
    return {head:top('Mi negocio','Pausar pedidos',null,true),body:h,foot:pz?`<button type="button" class="b o" style="height:54px;font-size:16px" data-a="pz:0">${IC.play}Reanudar ahora</button>`:''};
  }
  /* Pausar pedidos como alerta (mismo diseño de las ventanas de la app) */
  async function pausaAlerta(){
    const pz=pausaHasta(),st=estado();
    const bs=[[15,'15 minutos'],[30,'30 minutos'],[60,'1 hora'],[120,'2 horas']].map(x=>({k:String(x[0]),t:(pz?'+ ':'')+x[1],sub:'Vuelves a recibir pedidos a las '+hora((pz||Date.now())+x[0]*60000)}));
    if(pz)bs.unshift({k:'0',t:'Reanudar ahora',c:'o'});
    const v=await window.pdVentana({ic:pz?'mal':'q',titulo:pz?'Pedidos en pausa hasta las '+hora(pz):'Pausar pedidos',
      html:`<p>${pz?'Puedes reanudar ahora o alargar la pausa.':'Mientras estés en pausa, tu negocio aparece cerrado en la tienda. Los pedidos que ya tienes siguen igual.'}</p>${pz?'':'<div style="font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#6B5E55;margin-top:2px">Pausar por</div>'}`,
      botones:bs});
    if(v==null)return;
    const m=Number(v);try{await pausar(m?Math.round(((pz||Date.now())+m*60000-Date.now())/60000):0)}catch(err){aviso(String(err&&err.message||err))}key='';pintar();
  }
  async function pausar(m){
    const r=R();const hasta=m?new Date(Date.now()+m*60000).toISOString():null;
    const q=await D().from('negocios').update({pausado_hasta:hasta}).eq('id',r.id);if(q.error){aviso('No se pudo guardar: '+q.error.message);return}
    r.pausado_hasta=hasta;r.__pzAvisado=0;exito(m?'Pedidos en pausa hasta las '+hora(T(hasta)):'Listo, ya recibes pedidos otra vez');if(sub==='pausa')volver();
  }

  /* =============== MIS PAGOS =============== */
  function pagos(){
    const head=top('Pidemás y tú','Pagos con Pidemás',`<button type="button" class="ib" data-a="r:pagos" aria-label="Actualizar">${IC.refresh}</button>`,true);
    const c=cargar('pagos',async()=>{const q=await D().from('pedidos').select('id,estado,subtotal,total,costo_delivery,pago_acordado,metodo_pago,creado_en,entregado_en,negocio_pagado_en,negocio_pagado_metodo,negocio_pagado_monto,delivery_negocio_cobrado_en,delivery_captura_en,delivery_pago_negocio,delivery_efectivo_recibido_en').eq('negocio_id',R().id).eq('estado','entregado').gte('creado_en',new Date(Date.now()-60*864e5).toISOString()).order('creado_en',{ascending:false}).limit(1000);if(q.error)throw q.error;return q.data||[]});
    if(!c.data)return {head,body:c.err?`<div class="err">${E(c.err)}</div>`:'<div class="load">Cargando tus pagos…</div>'};
    const P=c.data,ynE=p=>String(p.pago_acordado||'')==='yape_negocio'&&String(p.metodo_pago||'').toLowerCase()==='efectivo',cobra=P.filter(p=>(ynE(p)||!['solo_delivery','pagado','yape_negocio'].includes(String(p.pago_acordado||'')))&&subt(p)>0);
    const pend=cobra.filter(p=>!p.negocio_pagado_en),pag=cobra.filter(p=>p.negocio_pagado_en);
    const cd=cargar('deudaN',async()=>{const q=await D().from('pedidos').select('id,estado,costo_delivery,pago_acordado,metodo_pago,creado_en,entregado_en,delivery_negocio_cobrado_en,delivery_captura_en,delivery_pago_negocio,delivery_efectivo_recibido_en').eq('negocio_id',R().id).eq('estado','entregado').in('pago_acordado',['pagado','yape_negocio']).is('delivery_negocio_cobrado_en',null).order('creado_en',{ascending:false}).limit(1000);if(q.error)throw q.error;return q.data||[]});
    const deb=(cd.data||P).filter(p=>['pagado','yape_negocio'].includes(String(p.pago_acordado||''))&&!ynE(p)&&!p.delivery_negocio_cobrado_en&&!p.delivery_efectivo_recibido_en&&Number(p.costo_delivery)>0);
    const tP=pend.reduce((s,p)=>s+subt(p),0),tD=deb.reduce((s,p)=>s+(Number(p.costo_delivery)||0),0);
    const fila=(p,v,x,ic,bg,co)=>`<div class="mv"><span class="ic" style="background:${bg};color:${co}">${ic}</span><span class="tx"><b>${E(ref(p.id))}</b><span>${E(fecha(p.entregado_en||p.creado_en))}${x?' · '+E(x):''}</span></span><span class="am">${M(v)}</span></div>`;
    const neto=tP-tD;
    let h=`<div class="two"><div class="mt" style="cursor:default;border-color:${tP>0?'#BFE3CC':'#F1E4DA'}"><span>Pidemás te debe</span><b style="color:${tP>0?'#15803D':'#1F1A17'}">${M(tP)}</b><small>${pend.length?pend.length+' pedido'+(pend.length===1?'':'s')+' por pagarte':'Estás al día'}</small></div><div class="mt" style="cursor:default;border-color:${tD>0?'#F4C7C3':'#F1E4DA'}"><span>Tú le debes a Pidemás</span><b style="color:${tD>0?'#B42318':'#1F1A17'}">${M(tD)}</b><small>${deb.length?deb.length+' delivery'+(deb.length===1?'':'s')+' por pagar':'No debes nada'}</small></div></div>`;
    if(tP>0&&tD>0)h+=`<div class="cd" style="padding:12px 14px"><div class="li"><span style="font-weight:700">${neto>=0?'Saldo a tu favor':'Saldo a favor de Pidemás'}</span><b style="color:${neto>=0?'#15803D':'#B42318'}">${M(Math.abs(neto))}</b></div></div>`;
    h+=U.note('Pidemás te debe el valor de los productos cuando el cliente le pagó a Pidemás (al motorizado o por Yape). Tú le debes el delivery cuando el cliente te pagó todo a ti.');
    if(pend.length)h+=`<div class="cd"><div class="lbl">Pidemás te debe · por pagarte</div>${porDiaN(pend,p=>p.entregado_en||p.creado_en,p=>fila(p,subt(p),'',IC.clock,'#FDEBDF','#C4410C'))}</div>`;
    if(deb.length){const dSin=deb.filter(p=>!p.delivery_captura_en),tS=dSin.reduce((s,p)=>s+(Number(p.costo_delivery)||0),0);
      h+=`<div class="cd"><div class="li"><span style="font-weight:800">Tú le debes a Pidemás (delivery)</span><b>${M(tD)}</b></div>${porDiaN(deb,p=>p.entregado_en||p.creado_en,p=>fila(p,p.costo_delivery,p.delivery_captura_en?'avisaste que ya yapeaste · Pidemás lo confirma':p.delivery_pago_negocio==='efectivo_moto'?'ibas a pagarlo en efectivo al motorizado · aún sin cobrar':'delivery',IC.moto,'#F6EFE9','#6B5E55'))}${dSin.length?`<button type="button" class="b o" style="width:100%;height:52px;margin-top:10px" data-a="dp:pagar">Pagar delivery · ${M(tS)}</button>`:U.note('Esperando que Pidemás confirme tu pago.')}</div>`}
    {const cn=cargar('pagosN',async()=>{const q=await D().from('pagos_negocio').select('*').eq('negocio_id',R().id).order('creado_en',{ascending:false}).limit(40);if(q.error)throw q.error;return q.data||[]});const PN=cn.data||[];
      if(PN.length)h+=`<div class="cd"><div class="lbl">Pagos que te hizo Pidemás</div>${porDiaN(PN,x=>x.creado_en,x=>{const ef=x.metodo==='efectivo'||(!x.comprobante),n=(x.pedidos||[]).length,mt2=x.metodo==='efectivo'?'Efectivo':'Yape';
        return `<div class="mv" style="align-items:center;flex-wrap:wrap"><span class="ic" style="background:#E9F6EE;color:#15803D">${IC.check}</span><span class="tx"><b>${M(x.monto)} · ${mt2}</b><span>${E(fecha(x.creado_en))} · ${n} pedido${n===1?'':'s'}</span>${ef?(x.confirmado_en?`<span style="color:#15803D;font-weight:700">Confirmaste que lo recibiste</span>`:`<span style="color:#C4410C;font-weight:700">Confirma que lo recibiste</span>`):''}</span>${ef?(x.confirmado_en?'':`<button type="button" class="b o" style="height:40px;padding:0 12px;font-size:14px;flex:none" data-a="pn:conf:${E(x.id)}">Lo recibí</button>`):x.comprobante?`<button type="button" class="b" style="height:40px;padding:0 12px;font-size:14px;flex:none" data-a="pn:cap:${E(x.id)}">Ver captura</button>`:''}</div>`})}</div>`}
    if(pag.length)h+=`<div class="cd"><div class="lbl">Ya te pagamos · últimos 60 días</div>${porDiaN(pag.slice(0,40),p=>p.negocio_pagado_en||p.entregado_en||p.creado_en,p=>fila(p,p.negocio_pagado_monto??subt(p),'pagado '+fecha(p.negocio_pagado_en)+(p.negocio_pagado_metodo?' · '+p.negocio_pagado_metodo:''),IC.check,'#E9F6EE','#15803D'))}</div>`;
    return {head,body:h};
  }

  /* Pagos de Pidemás al negocio: Yape con captura · efectivo con confirmación del negocio */
  async function pnAccion(A){const [,op,id]=A.split(':');const L=(C.pagosN&&C.pagosN.data)||[],x=L.find(y=>String(y.id)===id);if(!x)return;
    if(op==='cap'){const r=await D().storage.from('pagos-negocios').createSignedUrl(x.comprobante,3600);const u=r.data&&r.data.signedUrl;if(!u){aviso('No se pudo abrir la captura. Revisa tu internet.');return}
      if(/pdf/.test(x.comprobante_tipo||''))window.open(u,'_blank','noopener');else if(window.pdVerDoc)window.pdVerDoc({titulo:'Pago de Pidemás · '+M(x.monto),html:`<img src="${E(u)}" alt="Captura del Yape" style="width:100%;height:auto;display:block">`});else window.open(u,'_blank','noopener');return}
    if(op==='conf'){const ok2=window.pdVentana?(await window.pdVentana({ic:'i',titulo:'¿Recibiste '+M(x.monto)+(x.metodo==='efectivo'?' en efectivo':' por Yape')+'?',html:'<p>Es el pago de Pidemás por '+(x.pedidos||[]).length+' pedido(s). Confirma solo si ya tienes el dinero'+(x.metodo==='efectivo'?'':' (ya te llegó el Yape)')+'.</p>',botones:[{k:'s',t:'Sí, lo recibí',c:'o'},{k:'n',t:'Todavía no'}],cancelar:false}))==='s':await confirmar('¿Recibiste '+M(x.monto)+(x.metodo==='efectivo'?' en efectivo':' por Yape')+'?');if(!ok2)return;
      const r=await D().rpc('negocio_confirmar_pago',{p_id:x.id});if(r.error){aviso('No se pudo confirmar: '+r.error.message);return}x.confirmado_en=r.data||new Date().toISOString();exito('Listo, quedó confirmado');key='';pintar()}}
  /* Pagar el delivery a Pidemás: Yape de Pidemás + captura obligatoria */
  async function dpPagar(){
    if(document.querySelector('pd-pagar-delivery'))return;
    const P=(C.deudaN&&C.deudaN.data)||(C.pagos&&C.pagos.data)||[],ynE=p=>String(p.pago_acordado||'')==='yape_negocio'&&String(p.metodo_pago||'').toLowerCase()==='efectivo';
    const deb=P.filter(p=>['pagado','yape_negocio'].includes(String(p.pago_acordado||''))&&!ynE(p)&&!p.delivery_negocio_cobrado_en&&!p.delivery_efectivo_recibido_en&&!p.delivery_captura_en&&Number(p.costo_delivery)>0);
    if(!deb.length||!R())return;
    if(typeof window.pdPagarDelivery!=='function'){aviso('Esta función no está disponible. Actualiza la app.');return}
    const r=await window.pdPagarDelivery({negocioId:R().id,pedidos:deb.map(p=>({id:p.id,costo_delivery:p.costo_delivery}))});
    if(r&&r.ids){const t=new Date().toISOString();deb.forEach(p=>{if(r.ids.includes(String(p.id)))p.delivery_captura_en=t});exito('Listo. Pidemás confirmará tu pago.');if(C.pagos)C.pagos.t=0;if(C.deudaN)C.deudaN.t=0;key='';pintar()}
  }
  async function pnRevisar(){try{const r=R();if(!r||!r.id||!window.pdVentana)return;const q=await D().from('pagos_negocio').select('id,monto').eq('negocio_id',r.id).eq('metodo','efectivo').is('confirmado_en',null);const L=(q&&q.data)||[];if(!L.length)return;
    const k='pdPnAviso:'+L.map(x=>x.id).join(',');if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1');const t=L.reduce((a,x)=>a+Number(x.monto||0),0);
    const v=await window.pdVentana({ic:'i',titulo:'Confirma el pago de Pidemás',html:`<p>Pidemás registró que te pagó <b>${M(t)}</b> en efectivo. Confirma que lo recibiste para que quede la constancia.</p>`,botones:[{k:'s',t:'Revisar',c:'o'},{k:'n',t:'Más tarde'}],cancelar:false});if(v==='s'){if(C.pagosN)C.pagosN.t=0;ir(tab,'pagos')}}catch(_){}}
  setTimeout(pnRevisar,5000);setInterval(pnRevisar,180000);

  /* =============== REPORTES =============== */
  function reportes(){
    const dias=F.rep,head=top('Mis números','Reportes',null,true);
    const c=cargar('rep'+dias,async()=>{
      const desde=dias===1?new Date(diaLima(Date.now())+'T00:00:00-05:00').toISOString():new Date(Date.now()-dias*864e5).toISOString();
      const q=await D().from('pedidos').select('id,estado,subtotal,total,costo_delivery,creado_en,negocio_aceptado_en,listo_para_recojo_en,tiempo_preparacion_min,entregado_en,cancelado_por,motivo_cancelacion').eq('negocio_id',R().id).gte('creado_en',desde).limit(3000);if(q.error)throw q.error;
      const P=q.data||[],ent=P.filter(p=>est(p)==='entregado');let top=[];
      try{const items=[];const ids=ent.map(p=>p.id);for(let i=0;i<ids.length;i+=80){const d=await D().from('detalle_pedidos').select('*').in('pedido_id',ids.slice(i,i+80));if(!d.error&&d.data)items.push(...d.data)}
        const g=new Map();items.forEach(x=>{const k=String(x.nombre_producto||x.producto_nombre||x.nombre||'Producto');const o=g.get(k)||{n:0,v:0};const q2=Number(x.cantidad)||1;o.n+=q2;const s2=Number(x.subtotal??x.total_linea);o.v+=Number.isFinite(s2)?s2:(Number(x.precio_unitario??x.precio)||0)*q2;g.set(k,o)});top=[...g].sort((a,b)=>b[1].n-a[1].n).slice(0,8)}catch(e){}
      return {P,top}});
    let h=`<div class="seg" style="grid-template-columns:repeat(3,minmax(0,1fr))">${[[1,'Hoy'],[7,'7 días'],[30,'30 días']].map(x=>`<button type="button" data-rp="${x[0]}" class="${dias===x[0]?'on':''}">${x[1]}</button>`).join('')}</div>`;
    if(!c.data)return {head,body:h+(c.err?`<div class="err">${E(c.err)}</div>`:'<div class="load">Cargando…</div>')};
    const {P,top:tp}=c.data,ent=P.filter(p=>est(p)==='entregado'),can=P.filter(p=>est(p)==='cancelado'),venta=ent.reduce((s,p)=>s+subt(p),0);
    const prep=P.map(p=>p.negocio_aceptado_en&&p.listo_para_recojo_en?{real:(T(p.listo_para_recojo_en)-T(p.negocio_aceptado_en))/60000,dijo:Number(p.tiempo_preparacion_min)||0}:null).filter(x=>x&&x.real>=0&&x.real<300);
    const avg=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0,real=avg(prep.map(x=>x.real)),dijo=avg(prep.filter(x=>x.dijo).map(x=>x.dijo)),conD=prep.filter(x=>x.dijo).length,aT=prep.filter(x=>x.dijo&&x.real<=x.dijo+2).length;
    const horas=new Array(24).fill(0);P.filter(p=>est(p)!=='cancelado').forEach(p=>{horas[+new Date(p.creado_en).toLocaleString('en-US',{timeZone:'America/Lima',hour:'numeric',hour12:false})%24]++});const mx=Math.max(1,...horas);
    h+=`<div class="amt"><div class="k">Vendido</div><div class="n">${M(venta)}</div><div class="pill">${ent.length} entregado${ent.length===1?'':'s'} · ticket ${M(ent.length?venta/ent.length:0)}</div></div>`;
    h+=`<div class="cols3"><div class="kp"><span>Pedidos</span><b>${P.length}</b></div><div class="kp"><span>Anulados</span><b>${can.length}</b></div><div class="kp"><span>Anulación</span><b>${P.length?Math.round(can.length*100/P.length):0}%</b></div></div>`;
    h+=`<div class="cd"><div class="lbl">Tiempo de preparación</div>${prep.length?`<div class="li"><span>Tardas en promedio</span><b>${Math.round(real)} min</b></div><div class="li"><span>Prometes en promedio</span><b>${dijo?Math.round(dijo)+' min':'—'}</b></div><div style="font-size:14px;color:#6B5E55;line-height:1.45">${conD?'A tiempo '+aT+' de '+conD+' ('+Math.round(aT*100/conD)+'%). ':''}${dijo&&real>dijo+3?'Sueles tardar más de lo que prometes: elige un tiempo un poco mayor al aceptar.':dijo&&real<dijo-5?'Sueles terminar antes: puedes prometer menos tiempo.':'Tus tiempos van bien.'}</div>`:'<div style="font-size:15px;color:#6B5E55">Aún no hay pedidos marcados como listos en este periodo.</div>'}</div>`;
    h+=`<div class="cd"><div class="lbl">Lo más vendido</div>${tp.length?tp.map(([k,x])=>`<div class="mv"><span class="tx"><b>${E(k)}</b><span>${M(x.v)}</span></span><span class="am">${x.n}</span></div>`).join(''):'<div style="font-size:15px;color:#6B5E55">Sin ventas en este periodo.</div>'}</div>`;
    if(horas.some(Boolean))h+=`<div class="cd"><div class="lbl">Tus horas fuertes</div><div class="hrs">${horas.map((n,x)=>n?`<div><span>${x%12||12} ${x<12?'am':'pm'}</span><i><s style="width:${Math.max(4,Math.round(n*100/mx))}%"></s></i><b>${n}</b></div>`:'').join('')}</div></div>`;
    const mot=new Map();can.forEach(p=>{const k=(p.motivo_cancelacion||'Sin motivo')+(p.cancelado_por?' ('+p.cancelado_por+')':'');mot.set(k,(mot.get(k)||0)+1)});
    if(mot.size)h+=`<div class="cd"><div class="lbl">Motivos de anulación</div>${[...mot].sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<div class="li"><span>${E(k)}</span><b>${n}</b></div>`).join('')}</div>`;
    const csv=['Pedido;Estado;Productos;Total;Creado;Aceptado;Listo;Min. prometidos;Entregado;Motivo anulación',...P.map(p=>[ref(p.id),p.estado,subt(p).toFixed(2),Number(p.total||0).toFixed(2),fecha(p.creado_en),p.negocio_aceptado_en?fecha(p.negocio_aceptado_en):'',p.listo_para_recojo_en?fecha(p.listo_para_recojo_en):'',p.tiempo_preparacion_min||'',p.entregado_en?fecha(p.entregado_en):'',p.motivo_cancelacion||''].join(';'))].join('\n');
    h+=`<a class="b" download="reporte-${dias}d.csv" href="data:text/csv;charset=utf-8,${encodeURIComponent('﻿'+csv)}">${IC.doc}Descargar Excel (CSV)</a>`;
    return {head,body:h};
  }

  /* =============== CALIFICACIONES =============== */
  async function leerCal(){const q=await D().from('calificaciones').select('pedido_id,estrellas_negocio,comentario,creado_en').eq('negocio_id',R().id).order('creado_en',{ascending:false}).limit(300);if(q.error)throw q.error;return (q.data||[]).filter(c=>Number(c.estrellas_negocio)>0)}
  /* Cotizaciones de tus clientes (lo que marcan en tu enlace «Tarifa de delivery»): datos y fila pequeña en Inicio */
  const czDatos=()=>{const cz=cargar('cotz',async()=>{const r=await D().rpc('neg_cotizaciones',{p_limite:40});if(r.error)throw r.error;return Array.isArray(r.data)?r.data:[]});
    const imp=x=>x.pedido||String(x.estado||'')==='aceptada'||String(x.estado||'')==='rechazada';const L=[];(cz.data||[]).forEach(x=>{if(imp(x)){L.push(x);return}const p=L.find(y=>!imp(y)&&y.dispositivo&&y.dispositivo===x.dispositivo&&Math.abs(new Date(y.creado_en)-new Date(x.creado_en))<15*60000);if(!p)L.push(x)});return {c:cz,L}};
  const czVisto=()=>{try{return Number(localStorage.getItem('pdn-cotz-visto'))||0}catch(_){return 0}};
  /* nuevas cotizaciones: pastilla junto a «Tarifa de delivery» */
  function czBadge(){const {L}=czDatos();const nv=L.filter(x=>new Date(x.creado_en).getTime()>czVisto()).length;return nv?` <span style="display:inline-flex;vertical-align:2px;height:22px;padding:0 8px;border-radius:999px;background:#FDEBDF;border:1px solid #EBB896;color:#9A330A;font-size:12px;font-weight:800;align-items:center">${nv} nueva${nv===1?'':'s'}</span>`:''}
  function czFila(){const {L}=czDatos();const nv=L.filter(x=>new Date(x.creado_en).getTime()>czVisto()).length;
    return `<button type="button" data-a="p:cotizaciones" style="all:unset;box-sizing:border-box;display:flex;align-items:center;gap:10px;width:100%;margin-top:4px;padding:11px 14px;border-radius:14px;background:#FBF6F2;border:1px solid #F1E4DA;cursor:pointer"><span style="flex:1;min-width:0;font-size:15px;font-weight:700;color:#1F1A17">Cotizaciones de clientes</span>${nv?`<span style="display:inline-flex;min-width:24px;height:24px;padding:0 8px;border-radius:999px;background:#FDEBDF;border:1px solid #EBB896;color:#9A330A;font-size:12.5px;font-weight:800;align-items:center;justify-content:center">${nv} nueva${nv===1?'':'s'}</span>`:L.length?`<span style="font-size:13.5px;color:#6B5E55;font-weight:600">${L.length}</span>`:''}<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#6B5E55" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>`}
  function cotizaciones(){
    const head=top('Tus enlaces','Tarifa de delivery',null,true);const {c,L}=czDatos();
    const r0=R(),lk=r0&&r0.slug?tarLk(r0):'';
    const SVi=d=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
    const WAi='<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.4-.3z"/></svg>';
    const tic=(d)=>`<span style="flex:none;width:44px;height:44px;border-radius:14px;background:#FFF4EC;color:#C4410C;display:flex;align-items:center;justify-content:center">${SVi(d)}</span>`;
    const verT=`<div class="cd" style="gap:12px"><div style="display:flex;gap:12px;align-items:flex-start">${tic('<path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>')}<span style="flex:1;min-width:0"><b style="display:block;font-size:17px;color:#1F1A17">Cotizar un delivery</b><span style="display:block;font-size:14px;color:#6B5E55;line-height:1.4;margin-top:2px">Marca dónde está tu cliente y al instante sale cuánto cuesta el delivery desde tu local.</span></span></div><button type="button" class="b o" style="height:52px;font-size:16px" data-a="tarcot">Cotizar ahora</button></div>`
      +(lk?`<div class="cd" style="gap:12px"><div style="display:flex;gap:12px;align-items:flex-start">${tic('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>')}<span style="flex:1;min-width:0"><b style="display:block;font-size:17px;color:#1F1A17">Comparte tu tarifa con tus clientes</b><span style="display:block;font-size:14px;color:#6B5E55;line-height:1.4;margin-top:2px">Tu cliente abre el enlace, marca su ubicación y ve el costo del delivery. Te avisamos y aparece abajo.</span></span></div><div style="padding:10px 12px;border-radius:12px;background:#FBF7F3;border:1px solid #F1E4DA;font-size:13.5px;color:#6B5E55;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${E(lk.replace(/^https?:\/\//,''))}</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button type="button" class="wa" style="height:48px;display:flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:14px;background:#15803D;color:#fff;font:inherit;font-weight:800;font-size:15px;cursor:pointer" data-a="tarcompartir">${WAi}Enviar</button><button type="button" class="b" style="height:48px;font-size:15px" data-a="tarcopiar">Copiar enlace</button></div></div>`:'')
      +`<div class="lbl" style="margin:6px 4px 0">Cotizaciones de tus clientes</div>`;
    try{localStorage.setItem('pdn-cotz-visto',String(Date.now()))}catch(_){}
    if(!c.data)return {head,body:verT+(c.err?`<div class="err">${E(c.err)}</div>`:'<div class="load">Cargando…</div>')};
    window.__pdCotz=L;
    if(!L.length)return {head,body:verT+'<div class="vac">Todavía no hay cotizaciones de tus clientes. Cuando uno marque su ubicación en tu enlace, aparece aquí y te avisamos.</div>'};
    const hace=t=>{const m=Math.round((Date.now()-new Date(t).getTime())/60000);return m<1?'ahora':m<60?'hace '+m+' min':new Date(t).toLocaleString('es-PE',{timeZone:'America/Lima',day:'2-digit',month:'short',hour:'numeric',minute:'2-digit'}).replace('.','')};
    const n=F.czAll?Math.min(L.length,40):Math.min(L.length,10);
    const chip=(t,c,bg)=>`<span style="display:inline-flex;align-self:flex-start;margin-top:4px;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:800;color:${c};background:${bg}">${t}</span>`;
    let h=verT+`<div class="cd" style="padding:6px 16px;gap:0">`+L.slice(0,n).map((x,i)=>{
      const es=String(x.estado||''),listo=es==='aceptada'&&x.rec_datos&&!x.pedido;
      const est=x.pedido?chip('Pedido '+E('#'+(x.pedido_ref||''))+' enviado a Pidemás','#15803D','#E8F5EC'):listo?chip((x.rec_nombre?E(x.rec_nombre)+' aceptó':'Tu cliente aceptó')+' · falta tu parte','#C4410C','#FFF4EC'):es==='aceptada'?chip('Aceptó · faltan sus datos','#6B5E55','#F6F1EC'):es==='rechazada'?chip('Rechazó la tarifa','#B42318','#FDECEC'):'';
      const acc=listo?`<button type="button" data-a="cz:ok:${i}" style="height:40px;flex:none;padding:0 14px;border-radius:12px;border:0;background:#C4410C;color:#fff;font:inherit;font-weight:800;font-size:14px;cursor:pointer">Completar</button>`
        :(x.pedido||es==='aceptada'||es==='rechazada')?'':`<button type="button" data-a="cz:pd:${i}" style="height:40px;flex:none;padding:0 14px;border-radius:12px;border:1px solid #E9DFD6;background:#fff;color:#1F1A17;font:inherit;font-weight:700;font-size:14px;cursor:pointer">Pedir</button>`;
      return `<div style="display:flex;align-items:center;gap:10px;padding:12px 0${i<n-1?';border-bottom:1px solid #F1E4DA':''}"><span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><b style="font-size:15.5px;color:#1F1A17">${M(Number(x.tarifa)||0)} · ${(Number(x.km)||0).toFixed(1)} km</b><span style="font-size:13px;color:#6B5E55;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${E(x.entrega_txt||'Ubicación del cliente')} · ${E(hace(x.creado_en))}</span>${est}</span><button type="button" data-a="cz:map:${i}" aria-label="Ver en el mapa" style="width:40px;height:40px;flex:none;border-radius:50%;border:1px solid #E9DFD6;background:#fff;color:#1F1A17;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg></button>${acc}</div>`}).join('')+`</div>`;
    if(L.length>10)h+=`<button type="button" class="vmas" style="display:flex;align-items:center;justify-content:center;width:100%;min-height:48px;height:auto;margin:12px 0 2px;padding:0 16px;background:#fff;background-image:none;border:1px solid #E9DFD6;border-radius:14px;color:#1F1A17;font-family:inherit;font-size:16px;font-weight:700;line-height:1.2;box-shadow:none;cursor:pointer;-webkit-appearance:none;appearance:none" data-a="cz:mas">${F.czAll?'Ver menos':'Ver más ('+(Math.min(L.length,40)-10)+')'}</button>`;
    h+=`<div style="font-size:13px;color:#6B5E55;line-height:1.45;text-align:center;padding:0 8px">Si tu cliente acepta la tarifa y envía sus datos, toca «Completar»: llenas los tuyos y el pedido llega a Pidemás. «Pedir» abre WhatsApp de Pidemás con la ubicación del cliente.</div>`;
    return {head,body:h};
  }
  function calificaciones(){
    const head=top('Clientes','Calificaciones',null,true);const c=cargar('cal',leerCal);
    if(!c.data)return {head,body:c.err?`<div class="err">${E(c.err)}</div>`:'<div class="load">Cargando…</div>'};
    const L=c.data;if(!L.length)return {head,body:'<div class="vac">Todavía no tienes calificaciones. Cuando tus clientes califiquen sus pedidos, las verás aquí.</div>'};
    const p=L.reduce((s,x)=>s+Number(x.estrellas_negocio),0)/L.length,st=v=>'★'.repeat(Math.round(v))+'☆'.repeat(5-Math.round(v));
    let h=`<div class="amt"><div class="k">Tu promedio</div><div class="n">${p.toFixed(1)}</div><div class="pill"><span class="stars">${st(p)}</span>&nbsp;${L.length} opinión${L.length===1?'':'es'}</div></div>`;
    h+=`<div class="cd">${[5,4,3,2,1].map(n=>{const k=L.filter(x=>Math.round(x.estrellas_negocio)===n).length;return `<div style="display:flex;align-items:center;gap:10px"><b style="width:28px">${n}★</b><div class="bar" style="flex:1"><s style="width:${Math.round(k*100/L.length)}%"></s></div><b style="width:24px;text-align:right">${k}</b></div>`}).join('')}</div>`;
    const com=L.filter(x=>x.comentario).slice(0,25);
    h+=`<div class="cd"><div class="lbl">Comentarios</div>${com.length?com.map(x=>`<div class="mv"><span class="tx"><span class="stars">${st(x.estrellas_negocio)}</span><b style="font-weight:500">${E(x.comentario)}</b><span>${E(fecha(x.creado_en))}</span></span></div>`).join(''):'<div style="color:#6B5E55;font-size:15px">Sin comentarios todavía.</div>'}</div>`;
    return {head,body:h};
  }

  /* =============== MI YAPE =============== */
  function yape(){
    const r=R()||{};if(!F.yape)F.yape={num:r.yape_numero||'',tit:r.yape_titular||'',file:null,prev:'',msg:''};const f=F.yape,u=f.prev||r.yape_qr_url||'';
    let h=U.note('Sube solo el QR, recortado: que se vea únicamente el cuadro del QR, sin el resto de la pantalla.');
    h+=FC_CSS+fc(u,{r:'1/1',ct:true,w:260,cen:true,ph:'Aún no subes tu QR<br>Toca la cámara',al:u?'Cambiar el QR':'Subir el QR',inp:'<input type="file" accept="image/png,image/jpeg,image/webp" data-in="yqr" style="display:none">'});
    h+=`<div class="cd">${fld('yN','Número de Yape','y:num',f.num,{t:'tel',im:'numeric',max:9,ph:'9 dígitos',ac:'off'})}${fld('yT','Titular (como sale en tu Yape)','y:tit',f.tit,{max:60,ac:'off'})}</div>`;
    if(f.msg)h+=`<div class="err">${E(f.msg)}</div>`;
    h+=U.note('Va en el WhatsApp para coordinar el pago. Si eliges «Paga todo al recibir con mi Yape», el motorizado se lo muestra al cliente para que te pague directo a ti.');
    return {head:top('Cobros','Mi Yape (QR)',null,true),body:h,foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-a="y:guardar">Guardar</button>`};
  }
  function yapeArchivo(fl){const f=F.yape;f.msg='';
    if(!/^image\//.test(fl.type)){f.msg='Elige una imagen (PNG o JPG).';return}if(fl.size>5*1024*1024){f.msg='La imagen pesa más de 5 MB.';return}
    const u=URL.createObjectURL(fl),im=new Image();
    im.onload=()=>{const k=Math.max(im.width,im.height)/Math.max(1,Math.min(im.width,im.height));
      if(k>1.3){URL.revokeObjectURL(u);f.msg='Esta imagen no es solo el QR (es muy alargada). Recórtala y vuelve a elegirla.'}
      else if(Math.min(im.width,im.height)<250){URL.revokeObjectURL(u);f.msg='La imagen es muy pequeña y el QR no se podría leer. Usa una captura más nítida.'}
      else{f.file=fl;f.prev=u}key='';pintar()};
    im.onerror=()=>{URL.revokeObjectURL(u);f.msg='No se pudo abrir esa imagen.';key='';pintar()};im.src=u}
  async function yapeGuardar(){
    const r=R(),f=F.yape;f.msg='';const num=String(f.num).replace(/\D/g,''),tit=f.tit.trim();
    if(!f.file&&!r.yape_qr_url)return f.msg='Elige la imagen de tu QR.';if(num.length!==9)return f.msg='El número de Yape debe tener 9 dígitos.';if(!tit)return f.msg='Escribe el nombre del titular, tal como sale en tu Yape.';
    try{let url=r.yape_qr_url||null;const old=url;
      if(f.file){const ext=f.file.type==='image/png'?'png':f.file.type==='image/webp'?'webp':'jpg';const path='yape/'+r.id+'/qr-'+Date.now()+'.'+ext;const st=D().storage.from('restaurantes');const up=await st.upload(path,f.file,{upsert:true,contentType:f.file.type,cacheControl:'31536000'});if(up.error)throw up.error;url=st.getPublicUrl(path).data.publicUrl}
      const q=await D().from('negocios').update({yape_qr_url:url,yape_numero:num,yape_titular:tit}).eq('id',r.id);if(q.error)throw q.error;
      r.yape_qr_url=url;r.yape_numero=num;r.yape_titular=tit;
      if(f.file&&old&&old!==url){const mk='/storage/v1/object/public/restaurantes/',i=old.indexOf(mk);if(i>=0)D().storage.from('restaurantes').remove([decodeURIComponent(old.slice(i+mk.length).split('?')[0])]).catch(()=>{})}
      F.yape=null;exito('Tu Yape quedó guardado');volver()}
    catch(e){f.msg='No se pudo guardar: '+(e.message||e)}
  }
  async function yapeQuitar(){const r=R();if(!(await confirmar('¿Quitar tu QR de Yape? Ya no se enviará en el mensaje de pago.')))return;
    const old=r.yape_qr_url;const q=await D().from('negocios').update({yape_qr_url:null}).eq('id',r.id);if(q.error){aviso('No se pudo quitar: '+q.error.message);return}
    r.yape_qr_url=null;const mk='/storage/v1/object/public/restaurantes/',i=String(old).indexOf(mk);if(i>=0)D().storage.from('restaurantes').remove([decodeURIComponent(old.slice(i+mk.length).split('?')[0])]).catch(()=>{});F.yape=null;exito('Quitaste tu QR de Yape')}

  /* =============== DESCARTABLES =============== */
  const DK=['taper_p','taper_g','vaso_p','vaso_g','bolsa','cubiertos'],DL={taper_p:'Taper pequeño',taper_g:'Taper grande',vaso_p:'Vaso pequeño',vaso_g:'Vaso grande',bolsa:'Bolsa',cubiertos:'Cubiertos (opcional para el cliente)'};
  const dcfg=()=>{const r=R();let c=r&&r.descartables_config;if(typeof c==='string'){try{c=JSON.parse(c)}catch(e){c=null}}return c&&typeof c==='object'?c:{}};
  const dtxt=v=>{const n=Number(v);return v===null||v===undefined||v===''||!Number.isFinite(n)?'':(n===0?'0':n.toFixed(2))};
  function descartables(){
    const r=R()||{},PF=window.pdDescPerfil?window.pdDescPerfil(r.categoria_negocio||r.categoria||r.tipo_negocio):{tipo:'comida',keys:DK};
    if(!F.desc){const c=dcfg();F.desc={v:Object.fromEntries(DK.map(k=>[k,dtxt(c[k])])),ex:(Array.isArray(c.extras)?c.extras:[]).map(x=>({id:String(x.id),n:x.n||'',p:dtxt(x.p)})),msg:''}}const f=F.desc,on=r.descartables_activo===true;
    let h=`<div class="cd"><div class="swr"><span class="tx"><b>${PF.tipo==='bolsa'?'Cobrar bolsa':'Cobrar descartables'}</b><span>Se suma su precio a los pedidos.</span></span>${sw('d:on',on,'Cobrar descartables')}</div></div>`;
    if(on){
      /* Una sola lista: cada descartable en una fila (nombre · precio), los propios se pueden quitar */
      const nomF=(t,sub)=>`<span style="flex:1.6 1 0;min-width:0;height:54px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;padding:0 14px;border-radius:14px;background:#F6EFE9;color:#1F1A17;font-size:15px;font-weight:700;line-height:1.2">${E(t)}${sub?`<small style="font-size:12px;font-weight:600;color:#6B5E55">${E(sub)}</small>`:''}</span>`;
      const pre=(id,k,v,l)=>`<div class="fld" style="flex:1 1 0;min-width:0;margin:0"><input id="${id}" type="text" inputmode="decimal" maxlength="6" placeholder="0.50" autocomplete="off" aria-label="Precio de ${E(l||'descartable')} (S/)" value="${E(v??'')}" data-in="${k}"></div>`;
      const hueco='<span style="flex:0 0 46px;width:46px" aria-hidden="true"></span>';
      const NF={cubiertos:['Cubiertos','Opcional para el cliente']};
      const filas=PF.keys.map(k=>{const n=NF[k]||[DL[k],''];return `<div style="display:flex;gap:8px;align-items:center">${nomF(n[0],n[1])}${pre('dc_'+k,'dc:'+k,f.v[k],n[0])}${hueco}</div>`})
        .concat(f.ex.map((x,i)=>`<div style="display:flex;gap:8px;align-items:center"><div class="fld" style="flex:1.6 1 0;min-width:0;margin:0"><input id="dx_n${i}" type="text" maxlength="30" placeholder="Ej. Caja" autocomplete="off" aria-label="Nombre del descartable" value="${E(x.n)}" data-in="dx:n:${i}"></div>${pre('dx_p'+i,'dx:p:'+i,x.p,x.n)}<button type="button" class="ib" style="flex:0 0 46px;width:46px;height:54px;color:#B42318" data-a="dx:del:${i}" aria-label="Quitar ${E(x.n||'descartable')}">${IC.trash}</button></div>`));
      h+=`<div class="cd"><div class="lbl">Descartables y precios</div><div style="display:flex;gap:8px;font-size:12px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#6B5E55"><span style="flex:1.6 1 0;padding-left:4px">Descartable</span><span style="flex:1 1 0;padding-left:4px">Precio (S/)</span><span style="flex:0 0 46px"></span></div>${filas.join('')}<button type="button" class="b" data-a="dx:add">${IC.plus}Agregar más descartables</button><span style="font-size:13px;color:#6B5E55;line-height:1.45">Deja el precio vacío si no lo ofreces, o pon 0 si lo das gratis. Los que agregues (caja, sobre, bandeja…) los eliges en cada producto.</span></div>`;
      if(f.msg)h+=`<div class="err">${E(f.msg)}</div>`}
    return {head:top('Mi carta',PF.tipo==='bolsa'?'Bolsa':'Descartables',null,true),body:h,foot:on?`<button type="button" class="b o" style="height:54px;font-size:16px" data-a="d:guardar">Guardar precios</button>`:''};
  }
  async function descGuardar(){
    const r=R(),f=F.desc;f.msg='';const PF=window.pdDescPerfil?window.pdDescPerfil(r.categoria_negocio||r.categoria||r.tipo_negocio):null;const cfg={};
    for(const k of DK){if(PF&&!PF.keys.includes(k)){cfg[k]=null;continue}const raw=String(f.v[k]||'').trim().replace(',','.');if(raw===''){cfg[k]=null;continue}const n=Number(raw);if(!Number.isFinite(n)||n<0||n>50){f.msg='Escribe precios válidos, por ejemplo 0.50.';return}cfg[k]=Math.round(n*100)/100}
    const ex=[];for(const x of f.ex){const n=String(x.n||'').trim();const raw=String(x.p||'').trim().replace(',','.');if(!n&&!raw)continue;if(!n){f.msg='Escribe el nombre de cada descartable.';return}const v=Number(raw);if(raw===''||!Number.isFinite(v)||v<0||v>50){f.msg=n+': escribe un precio válido, por ejemplo 0.50.';return}ex.push({id:x.id||('x'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)),n:n.slice(0,30),p:Math.round(v*100)/100})}
    cfg.extras=ex;const ids=new Set(ex.map(x=>x.id));
    let prod=dcfg().prod;if(prod&&typeof prod==='object'){prod=JSON.parse(JSON.stringify(prod));for(const k in prod){const m=prod[k];if(Array.isArray(m.ex)){m.ex=m.ex.filter(i=>ids.has(String(i)));if(!m.ex.length)delete m.ex}if(PF&&PF.tipo!=='comida'){delete m.taper;delete m.vaso}if(!Object.keys(m).length)delete prod[k]}cfg.prod=prod}
    const q=await D().from('negocios').update({descartables_config:cfg}).eq('id',r.id).select('id').maybeSingle();
    if(q.error||!q.data){f.msg=/descartables|column|schema/i.test(String(q.error&&q.error.message))?'Falta crear las columnas de descartables en Supabase. Avisa a Pidemás.':'No se pudo guardar: '+(q.error?q.error.message:'revisa permisos');return}
    r.descartables_config=cfg;F.desc=null;exito('Precios guardados');volver();
  }

  /* =============== CONTRASEÑA =============== */
  function clave(){
    const f=F.clave,t=f.ver?'text':'password';
    let h=`<div class="cd">${fld('kN','Nueva contraseña','k:n',f.n,{t,ac:'new-password',max:72})}${fld('kR','Repite la nueva contraseña','k:r',f.r,{t,ac:'new-password',max:72})}
      <button type="button" class="b" style="height:42px" data-a="k:ver">${IC.eye}${f.ver?'Ocultar contraseñas':'Mostrar contraseñas'}</button><span style="font-size:13px;color:#6B5E55">Usa al menos 6 caracteres. Al cambiarla, entrarás con la nueva clave en todos tus teléfonos.</span></div>`;
    if(f.msg)h+=`<div class="err">${E(f.msg)}</div>`;
    return {head:top('Seguridad','Cambiar contraseña',null,true),body:h,foot:`<button type="button" class="b o" style="height:54px;font-size:16px" data-a="k:guardar">Guardar contraseña</button>`};
  }
  async function claveGuardar(){
    const f=F.clave;f.msg='';
    if(f.n.length<6)return f.msg='La nueva contraseña debe tener al menos 6 caracteres.';if(f.n!==f.r)return f.msg='Las contraseñas no coinciden.';
    try{const __pdClaveNueva=async(cli,pw)=>{const {data,error}=await cli.functions.invoke('cambiar-mi-password',{body:{password:pw}});if(error){let m='';try{const j=await error.context.clone().json();m=j&&j.error||''}catch(_){}throw new Error(m||'No se pudo cambiar la contraseña. Revisa tu internet.')}if(data&&data.error)throw new Error(data.error)};await __pdClaveNueva(D(),f.n);
      F.clave={a:'',n:'',r:'',msg:'',ver:false};exito('Contraseña actualizada');volver()}
    catch(e){f.msg=e.message||String(e)}
  }

  /* =============== AVISOS =============== */
  const pgPend=()=>{const c=cargar('pagosN',async()=>{const q=await D().from('pagos_negocio').select('*').eq('negocio_id',R().id).order('creado_en',{ascending:false}).limit(40);if(q.error)throw q.error;return q.data||[]});return ((c&&c.data)||[]).filter(x=>!x.confirmado_en&&(x.metodo==='efectivo'||!x.comprobante))};
  function avisos(){
    const ev=eventos(),v=visto();const L=ev.filter(e=>F.av==='todos'||e.cat===F.av);
    let h=`<div class="chips">${[['todos','Todos'],['pedidos','Pedidos'],['motorizado','Motorizado'],['pidemas','Pidemás']].map(x=>`<button type="button" data-av="${x[0]}" class="${F.av===x[0]?'on':''}">${x[1]}</button>`).join('')}</div>`;
    {const pc=R()?pgPend():[];if(pc.length)h+=`<div class="lbl" style="margin:6px 2px 0">Por confirmar · ${pc.length}</div>`+pc.map(x=>{const yp=x.metodo!=='efectivo',n=(x.pedidos||[]).length;return `<div class="av2" style="flex-direction:column;align-items:stretch;gap:8px;border-color:#E2A07E"><div style="display:flex;gap:12px;align-items:flex-start"><span class="ic">${IC.check}</span><span class="tx"><b>Pidemás te pagó ${M(x.monto)} ${yp?'por Yape':'en efectivo'}</b><span>Pago por ${n} pedido${n===1?'':'s'}</span><small>${E(fecha(x.creado_en))}</small></span></div><button type="button" class="b o" style="height:34px;font-size:13px;padding:0 14px;width:auto;align-self:flex-end" data-a="pn:conf:${E(x.id)}">Confirmar que lo recibí</button></div>`}).join('')}
    F.avx=F.avx||{};const lar=t=>String(t||'').length>110||String(t||'').split('\n').length>3;
    h+=L.length?L.map(n=>{const ab=!!F.avx[n.key],lg=lar(n.msg);return `<button type="button" class="av2" data-ad="${E(n.key)}" aria-expanded="${ab}"><span class="ic">${n.pid?IC.bell:n.cat==='motorizado'?S('<circle cx="12" cy="7" r="4"/><path d="M6 21v-2a4 4 0 0 1 4-4h2.5"/><path d="M21.12 20.12a3 3 0 1 0-4.24 0c.42.42 1.12 1.05 2.12 1.88 1.05-.89 1.76-1.52 2.12-1.88z"/><path d="M19 18v.01"/>'):IC.box}</span><span class="tx"><b>${E(n.tit)}</b><span style="white-space:pre-line;${ab||!lg?'':'display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden'}">${E(n.msg)}</span>${lg?`<span style="color:#C4410C;font-weight:800;font-size:14px;margin-top:6px">${ab?'Ver menos':'Ver más'}</span>`:''}${n.pid?'':`<span data-o="${E(n.id)}" style="display:inline-flex;align-items:center;height:34px;padding:0 12px;margin-top:8px;border-radius:10px;border:1px solid #F1E4DA;background:#FFF9F5;color:#C4410C;font-size:14px;font-weight:800">Ver pedido ${E(ref(n.id))}</span>`}<small>${E(fecha(n.t))}${n.pid?' · Mensaje de Pidemás':''}</small></span>${esNuevo(n)?'<span class="pt"></span>':''}</button>`}).join(''):'<div class="vac">No hay avisos de los últimos 2 días.</div>';
    if(ev.some(esNuevo))h+=`<button type="button" class="b" style="height:46px" data-a="av:leer">${IC.check}Marcar todo como leído</button>`;
        return {head:top('Notificaciones','Avisos',null,true),body:h};
  }

  /* =============== MENÚ Y PINTADO =============== */
  const PADRE={avisos:'inicio',pausa:'inicio',pagos:'perfil',reportes:'pedidos',calificaciones:'pedidos',cotizaciones:'inicio',horario:null,yape:'perfil',producto:'productos',categorias:'productos',descartables:'perfil',clave:'perfil'};
  let origen='inicio';
  function nav(){
    const n=nuevos().length;const act=tab;/* se marca la pestaña desde donde se abrió */
    const it=[['inicio','Inicio',IC.home],['pedidos','Pedidos',IC.box],['productos','Productos',IC.layers],['perfil','Perfil',IC.user]];
    return `<nav class="nv" aria-label="Menú principal">${it.map(x=>`<button type="button" data-t="${x[0]}" class="${act===x[0]?'on':''}"${act===x[0]?' aria-current="page"':''}><span class="i">${x[2]}</span>${x[1]}${x[0]==='pedidos'&&n?`<span class="bd">${n}</span>`:''}</button>`).join('')}</nav>`;
  }
  /* Ventanas viejas de pantalla completa que quedaran debajo: si alguna se abre, esta pantalla se aparta */
  const IGNORAR=new Set(['pdAppShell','appView','loginView','pdFondoHoja','nav']);
  function tapada(){
    const W=innerWidth,H=innerHeight;
    for(const el of document.body.children){
      if(IGNORAR.has(el.id)||el.tagName==='PD-PASOS-PEDIDO'||el.tagName==='PD-VENTANA'||el.tagName==='SCRIPT'||el.tagName==='STYLE')continue;
      const cs=getComputedStyle(el);if(cs.position!=='fixed'||cs.display==='none'||cs.visibility==='hidden'||+cs.opacity===0||cs.pointerEvents==='none')continue;
      const z=parseInt(cs.zIndex,10)||0;if(z>=2147482000)continue;
      const r=el.getBoundingClientRect();if(r.width*r.height<W*H*0.45)continue;
      return true;
    }
    return false;
  }
  function visible(){const av=$('appView');if(!R()||!av||av.classList.contains('hidden'))return false;if(tapada())return false;return true}
  /* Lo viejo que queda encima (menú de abajo, aviso flotante de pedido nuevo) se esconde mientras esta pantalla está abierta */
  let escondidos=[];
  function esconderViejo(on){
    if(!on){escondidos.forEach(el=>{el.style.removeProperty('visibility')});escondidos=[];return}
    const cand=[$('nav'),$('pdxBanner'),...document.querySelectorAll('.pdpNuevoPop,#pdVentanaPedido,.pdvpOv,#pdpNuevo,#pdxNuevo')].filter(Boolean);
    for(const el of document.body.children){if(el.id==='pdAppShell'||el.tagName==='PD-PASOS-PEDIDO'||el.tagName==='PD-VENTANA'||el.tagName==='SCRIPT'||el.tagName==='STYLE'||el.id==='pdAvisoPila'||el.id==='pdInstalar')continue;
      const cs=getComputedStyle(el);if(cs.position!=='fixed'||cs.display==='none')continue;const z=parseInt(cs.zIndex,10)||0;if(z>=2147482000&&z<2147483646)cand.push(el)}
    cand.forEach(el=>{if(!escondidos.includes(el)){el.style.setProperty('visibility','hidden','important');escondidos.push(el)}});
  }
  function vista(){
    if(sub)return ({avisos,pausa,pagos,reportes,calificaciones,cotizaciones,horario,yape,producto,categorias,descartables,clave})[sub]();
    return ({inicio,pedidos,productos,perfil})[tab]();
  }
  function pintar(){
    if(!visible()){if(host&&host.style.display!=='none'){host.style.display='none';document.documentElement.style.overflow='';esconderViejo(false)}return}
    if(!host){
      host=document.createElement('pd-app-neg');
      const wrap=document.createElement('header');wrap.id='pdAppShell';wrap.style.cssText='display:contents';wrap.appendChild(host);document.body.appendChild(wrap);
      if(!$('pd-app-neg-ext')){const st=document.createElement('style');st.id='pd-app-neg-ext';st.textContent=ESTILO_EXT;document.head.appendChild(st)}
      ext=document.createElement('div');ext.slot='ext';ext.id='pdnExt';host.appendChild(ext);
      root=host.attachShadow({mode:'open'});try{PdPasos.flechas(root)}catch(_){}
      root.addEventListener('click',clic);root.addEventListener('input',entrada);root.addEventListener('change',entrada);
      root.addEventListener('pointerdown',()=>{tocando=Date.now()});root.addEventListener('pointerup',()=>setTimeout(()=>{tocando=false},150),true);root.addEventListener('click',()=>setTimeout(()=>{tocando=false},60),true);root.addEventListener('pointercancel',()=>{tocando=false});
    }
    if(host.style.display==='none')host.style.display='';
    esconderViejo(true);
    if(tocando&&Date.now()-tocando<1500)return;tocando=false;/* un toque que no terminó no deja la pantalla congelada */
    if(ext.contains(document.activeElement)&&document.activeElement!==document.body)return;
    const v=vista();const pag=sub||tab;
    {const act=root.activeElement;if(act&&(act.tagName==='INPUT'||act.tagName==='TEXTAREA'||act.tagName==='SELECT')&&act.type!=='file'){if(root.__pag===pag)return;try{act.blur()}catch(_){}}}/* escribiendo: no redibuja; si cambió de página, sí */
    const k=pag+'|'+v.head+v.body+(v.foot||'')+nav();
    if(k===key)return;key=k;
    const lst=root.querySelector('.list');if(lst&&root.__pag)scrollMem[root.__pag]=lst.scrollTop;
    root.innerHTML=`<style>${ESTILO}</style><div class="app">${v.head}<div class="list">${v.body}</div>${v.foot?`<div class="foot">${v.foot}</div>`:''}${nav()}</div>`;
    const nl=root.querySelector('.list');if(nl)nl.scrollTop=root.__pag===pag?(scrollMem[pag]||0):(scrollMem[pag]=0,0);root.__pag=pag;
    if(document.documentElement.style.overflow!=='hidden')document.documentElement.style.overflow='hidden';
  }
  var regreso=null;/* pestaña desde donde se abrió la página, para volver ahí */
  function ir(t,s){
    const antes=sub||tab;if(s&&t&&t!==tab&&!sub)regreso=tab;else if(!s)regreso=null;if(!s)origen=t||tab;tab=t||tab;sub=s||null;key='';
    if(sub&&!history.state?.pdApp)try{history.pushState({pdApp:1},'')}catch(_){}
    if(antes!==(sub||tab)){scrollMem[sub||tab]=0;const ck={pagos:'pagos',calificaciones:'cal',reportes:'rep'+F.rep}[sub];if(ck&&C[ck])C[ck].t=0}
    if(tab==='perfil'&&!sub)F.perfil=null;
    if(sub==='horario')F.hor=null;if(sub==='yape')F.yape=null;if(sub==='descartables')F.desc=null;if(sub==='clave')F.clave={a:'',n:'',r:'',msg:'',ver:false};
    if(sub!=='producto'&&ext)ext.innerHTML='';
    if(sub==='avisos')setTimeout(()=>LS.set('pdn-avisos-visto',String(Date.now())),4000);
    pintar();
    if(sub==='producto')armarExtras();
  }
  function volver(){sub=null;if(regreso){tab=regreso;regreso=null}key='';if(ext)ext.innerHTML='';pintar();if(history.state?.pdApp){ignorarPop=true;history.back()}}
  addEventListener('popstate',()=>{if(window.__pdPopPropio)return;if(ignorarPop){ignorarPop=false;return}if(sub){sub=null;if(regreso){tab=regreso;regreso=null}key='';if(ext)ext.innerHTML='';pintar()}});
  function abrirPedido(id){const f=window.pdoAbrir||window.pdAbrirPasosNeg;if(typeof f==='function')f(id)}
  function entrada(e){
    const el=e.target;const k=el.dataset&&el.dataset.in;if(!k)return;const v=el.value;
    if(k==='pq'){F.q=v;const box=root.getElementById('pLista');if(box)box.innerHTML=listaProd(PR(),[...CT()].sort(byOrd),v.trim().toLowerCase());return}
    if(k.startsWith('lic:')){const L=F.prod.lic,kk=k.slice(4);L[kk]=v;if(kk==='pack'&&!String(v).trim())L.pack='1';if(kk==='uni'){key='';pintar();return}const pv=root.getElementById('licPrev');if(pv)pv.innerHTML=licPrevHtml(F.prod);return}
    if(k.startsWith('pr:')){F.prod[k.slice(3)]=v;return}
    if(k.startsWith('ft:')){const [,i,c]=k.split(':');F.prod.feat[+i][c]=v;return}
    if(k==='pfoto'&&e.type==='change'){const fl=el.files&&el.files[0];if(fl){F.prod.file=fl;F.prod.prev=URL.createObjectURL(fl);F.prod.quitar=false;key='';el.blur();pintar()}return}
    if(k.startsWith('cn:')){F.catNew[k.slice(3)]=v;return}
    if(k.startsWith('ce:')){F.catEd[k.slice(3)]=v;return}
    if(k.startsWith('pf:')){const c=k.slice(3);if(c==='slug'){const w=String(v).toLowerCase().replace(/[^a-z0-9]/g,'');if(el.value!==w)el.value=w;F.perfil.slug=w;slugEnVivo();return}F.perfil[c]=v;
      if(c==='maps'){const m=v.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)||v.match(/[?&](?:q|query|ll)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/i)||v.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);if(m){F.perfil.lat=m[1];F.perfil.lng=m[2];const a=root.getElementById('pLa'),b=root.getElementById('pLo');if(a)a.value=m[1];if(b)b.value=m[2]}}return}
    if(k==='portada'&&e.type==='change'){const fl=el.files&&el.files[0];el.value='';if(fl)portadaSubir(fl);return}
    if(k==='logo'&&e.type==='change'){const fl=el.files&&el.files[0];el.value='';if(fl)logoSubir(fl);return}
    if(k.startsWith('hA:')||k.startsWith('hC:')){F.hor.d[k.slice(3)][k[1]==='A'?'a2':'c2']=v;F.hor.dirty=true;return}
    if(k.startsWith('ha:')||k.startsWith('hc:')){F.hor.d[k.slice(3)][k[1]==='a'?'a':'c']=v;F.hor.dirty=true;return}
    if(k.startsWith('y:')){F.yape[k.slice(2)]=v;return}
    if(k==='yqr'&&e.type==='change'){const fl=el.files&&el.files[0];el.value='';if(fl)yapeArchivo(fl);return}
    if(k.startsWith('dc:')){F.desc.v[k.slice(3)]=v;return}
    if(k.startsWith('dx:')){const [,c,i]=k.split(':');const x=F.desc.ex[+i];if(x)x[c]=v;return}
    if(k.startsWith('k:')){F.clave[k.slice(2)]=v;return}
  }
  async function clic(e){
    if(e.target.closest('[data-lnk]'))return;/* llamar / WhatsApp: abre el enlace sin abrir el pedido */
    tocando=false;
    const t=e.target.closest('[data-t]');if(t){if(window.PdPasos&&PdPasos.isOpen())PdPasos.close();if(sub&&history.state?.pdApp){ignorarPop=true;history.back()}ir(t.dataset.t,null);return}
    const s=e.target.closest('[data-s]');if(s){seg=s.dataset.s;if(tab!=='pedidos'||sub)ir('pedidos',null);else{key='';pintar()}return}
    const cc=e.target.closest('[data-c]');if(cc){F.cat=F.cat===cc.dataset.c&&cc.dataset.c?'':cc.dataset.c;key='';pintar();try{const ch=root.querySelector('.chips button[data-c]');if(ch&&ch.parentElement)ch.parentElement.scrollTo({left:0,behavior:'smooth'})}catch(_){}return}
    const pp=e.target.closest('[data-p]');if(pp){const p=PR().find(x=>String(x.id)===pp.dataset.p);if(p){F.prod=prodNuevo(p);ir(tab,'producto')}return}
    const av=e.target.closest('[data-av]');if(av){F.av=av.dataset.av;key='';pintar();return}
    const ad=!e.target.closest('[data-o]')&&e.target.closest('[data-ad]');if(ad){const ev0=eventos().find(x=>x.key===ad.dataset.ad);if(ev0){marcarLeido(ev0);F.avx=F.avx||{};F.avx[ev0.key]=!F.avx[ev0.key];key='';pintar()}return}
    if(F.avd&&e.target.closest('[data-o]')){F.avd=null}
    {const c0=e.target.closest('[data-a="ad:cerrar"]');if(c0&&(c0===e.target||c0.tagName==='BUTTON'||c0.contains(e.target)&&e.target.closest('button')===c0)){F.avd=null;key='';pintar();return}}
    const rp=e.target.closest('[data-rp]');if(rp){F.rep=+rp.dataset.rp;key='';pintar();return}
    const o=e.target.closest('[data-o]');if(o){abrirPedido(o.dataset.o);return}
    const a=e.target.closest('[data-a]');if(!a)return;const A=a.dataset.a;
    if(A==='p:pausa'&&window.pdVentana){await pausaAlerta();return}
    if(A==='dp:pagar'){try{await dpPagar()}catch(err){aviso(String(err&&err.message||err))}return}
    if(A.startsWith('pnew:')){const c=A.slice(5),o=F.cat;F.cat=c;F.prod=prodNuevo(null);F.cat=o;ir(tab,'producto');return}
    if(A.startsWith('co:')){F.open=F.open||{};const c=A.slice(3);F.open[c]=!F.open[c];key='';pintar();return}
    if(A.startsWith('pn:')){if(a.disabled)return;a.disabled=true;try{await pnAccion(A)}finally{a.disabled=false}return}
    if(A.startsWith('p:')){ir(tab,A.slice(2));return}
    const ocupado=async fn=>{if(a.disabled)return;a.disabled=true;const tx=a.innerHTML;a.innerHTML='Un momento…';try{await fn()}catch(err){aviso(String(err&&err.message||err))}finally{a.disabled=false;a.innerHTML=tx;key='';pintar()}};
    if(A.startsWith('disp:')){const id=A.slice(5),p=PR().find(x=>String(x.id)===id);if(p)await ocupado(()=>setDisp(id,agotado(p)));return}
    if(A.startsWith('cat:')){await ocupado(()=>catAccion(A));return}
    if(A.startsWith('ft:')){const f=F.prod;if(A==='ft:add')f.feat.push({name:'',value:''});else f.feat.splice(+A.split(':')[2],1);key='';pintar();return}
    if(A.startsWith('lic:')){const L=F.prod.lic,[,k,v]=A.split(':');if(k==='env')L.env=L.env===v?'':v;else if(k==='pre'){const [n,u]=v.split(' ');L.cont=n.replace(',','.');L.uni=u==='L'?'L':'ml'}else if(k==='pack')L.pack=v;else if(k==='helada')L.helada=!L.helada;key='';pintar();return}
    if(A.startsWith('st:')){const f=F.prod;f.stock=String(Math.max(0,(Math.floor(Number(f.stock)||0))+Number(A.slice(3))));key='';pintar();return}
    if(A.startsWith('pmv:')){const [,id,d]=A.split(':');await ocupado(()=>moverProd(Number(d),id));return}
    if(A.startsWith('mv:')){await ocupado(()=>moverProd(Number(A.slice(3))));return}
    if(A.startsWith('ht:')){const d=F.hor.d[A.slice(3)];d.t2=true;if(toMin(d.c)>=toMin(d.a2)){d.c='15:00';if(toMin(d.a)>=900)d.a='12:00'}F.hor.dirty=true;F.hor.ok='';key='';pintar();return}
    if(A.startsWith('hx:')){F.hor.d[A.slice(3)].t2=false;F.hor.dirty=true;F.hor.ok='';key='';pintar();return}
    if(A.startsWith('hd:')){const d=F.hor.d[A.slice(3)];d.on=!d.on;F.hor.dirty=true;F.hor.ok='';key='';pintar();return}
    if(A.startsWith('dx:del:')){F.desc.ex.splice(+A.slice(7),1);key='';pintar();return}
    if(A.startsWith('cz:')){const [,op,ix]=A.split(':'),x=(window.__pdCotz||[])[+ix];
      if(op==='mas'){F.czAll=!F.czAll;key='';pintar();return}
      if(!x)return;const gm='https://maps.google.com/?q='+Number(x.entrega_lat).toFixed(6)+','+Number(x.entrega_lng).toFixed(6);
      if(op==='map'){window.open(gm,'_blank','noopener');return}
       if(op==='ok'){verDentro('https://pidemas.pe/tarifario/?c='+encodeURIComponent(x.id)+'&t=neg','Completar pedido');return}
      if(op==='pd'){const r0=R()||{};wa('https://wa.me/'+adminTel()+'?text='+encodeURIComponent(['Hola Pidemás 👋','Soy *'+(r0.nombre||'un negocio')+'* y quiero un delivery para mi cliente.','','*RECOJO · MI LOCAL*',...(r0.direccion?[r0.direccion]:[]),'','*ENTREGA · MI CLIENTE*',...(x.entrega_txt?[x.entrega_txt]:[]),'Ubicación: '+gm,'','*DELIVERY:* '+M(Number(x.tarifa)||0)+' · '+(Number(x.km)||0).toFixed(1)+' km'].join('\n')));return}
      return}
    if(A.startsWith('pz:')){await ocupado(()=>pausar(Number(A.slice(3))));return}
    switch(A){
      case 'volver':volver();break;
      case 'entmas':entLim+=30;key='';pintar();break;
      case 'act':await ocupado(async()=>{try{await window.loadBusinessOrders()}catch(_){}});break;
      case 'hoy':seg='hoy';ir('pedidos',null);break;
      case 'agotados':F.cat='__ag';F.q='';ir('productos',null);break;
      case 'pc:todos':if(F.cat==='__ag')F.cat='';key='';pintar();break;
      case 'pc:ag':F.cat='__ag';key='';pintar();break;
      case 'guia':window.pdAbrirGuia('https://pidemas.pe/guia/');break;
      case 'ayuda':if(window.pdVentana){const v=await window.pdVentana({ic:'q',titulo:'¿En qué te ayudamos?',html:'<p>Revisa la guía con capturas de cada paso, o escríbenos por WhatsApp.</p>',botones:[{k:'g',t:'Ver la guía paso a paso',sub:'Carta, pedidos, pago y entrega',c:'o'},{k:'w',t:'Escribir a Pidemás',sub:'Te respondemos por WhatsApp',c:'g'}]});if(v==='g'){window.pdAbrirGuia('https://pidemas.pe/guia/');break}if(v!=='w')break}wa('https://wa.me/'+adminTel()+'?text='+encodeURIComponent('Hola, soy del negocio '+((R()||{}).nombre||'')+' en Pidemás y necesito ayuda.'));break;
      case 'copiar':{const u=enlace();if(!u)break;const ok=()=>{if(a.classList.contains('lkc')){a.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#15803D" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';a.style.borderColor='#CFEBDA'}else{a.textContent='¡Copiado!';a.classList.add('ok')}setTimeout(()=>{key='';pintar()},1600)};
        if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(u).then(ok,()=>aviso(u));else{const ta=document.createElement('textarea');ta.value=u;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');ok()}catch(_){}ta.remove()}break}
      case 'tarcopiar':{const r0=R();if(!r0||!r0.slug)break;const u=tarLk(r0);const ok=()=>{if(a.classList.contains('lkc')){a.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#15803D" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';a.style.borderColor='#CFEBDA'}else{a.textContent='¡Copiado!';a.classList.add('ok')}setTimeout(()=>{key='';pintar()},1600)};
        if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(u).then(ok,()=>aviso(u));else aviso(u);break}
      case 'tarcompartir':{const r0=R();if(r0&&r0.slug)wa('https://wa.me/?text='+encodeURIComponent(['Hola 👋','*Calcula el costo de tu delivery* desde *'+(r0.nombre||'nuestro local')+'*.','','Abre este enlace y marca tu ubicación:',tarLk(r0)].join('\n')));break}
      case 'tarver':{const r0=R();if(r0&&r0.slug)verDentro(tarLk(r0),'Tarifa de delivery');break}
      case 'tarcot':{const r0=R();if(r0&&r0.slug){const u=tarLk(r0);verDentro(u+(u.includes('?')?'&':'?')+'yo=1','Cotizar un delivery')}break}
      case 'compartir':{const w=$('compartirEnlaceCarta');if(w&&!slugUrl())w.click();else{const u=enlace(),r0=R()||{};if(u)wa('https://wa.me/?text='+encodeURIComponent(['Hola 👋','Pide en *'+(r0.nombre||'nuestro negocio')+'* por *pidemas.pe*.','','Mira la carta y haz tu pedido aquí:',u].join('\n')))}break}
      case 'vertienda':{const u=enlace();if(u)verDentro(u,'Mi tienda');else{const v=$('verMiCarta');if(v)v.click()}break}
      case 'nuevo':F.prod=prodNuevo(null);ir(tab,'producto');break;
      case 'pr:vis':F.prod.vis=!F.prod.vis;key='';pintar();break;
      case 'pr:quitarfoto':F.prod.quitar=true;F.prod.file=null;F.prod.prev='';key='';pintar();break;
      case 'pr:guardar':{const f=F.prod;if(f.busy)break;f.busy=true;key='';pintar();try{await prodGuardar()}finally{if(F.prod)F.prod.busy=false;key='';pintar()}break}
      case 'pr:borrar':{const f=F.prod;const n=PR().length;try{await window.deleteProduct(f.id)}catch(err){aviso(String(err.message||err))}if(!PR().some(x=>String(x.id)===f.id)||PR().length<n){F.prod=null;volver()}break}
      case 'pf:activo':F.perfil.activo=!F.perfil.activo;key='';pintar();break;
      case 'pf:pub':F.perfil.pub=!F.perfil.pub;key='';pintar();break;
      case 'pf:mapa':await perfilMapa();break;
      case 'pf:gps':if(!navigator.geolocation){aviso('Este teléfono no permite obtener la ubicación.');break}
        navigator.geolocation.getCurrentPosition(p=>perfilMapa({lat:p.coords.latitude,lng:p.coords.longitude}),er=>aviso(er&&er.code===1?'Permite el acceso a tu ubicación en el navegador.':'No se pudo obtener tu ubicación.'),{enableHighAccuracy:true,timeout:15000});break;
      case 'pf:slug':await ocupado(async()=>{await slugVerificar(F.perfil)});key='';pintar();break;
      case 'pf:guardar':await ocupado(perfilGuardar);break;
      case 'portada:quitar':await ocupado(portadaQuitar);break;
      case 'logo:quitar':$('pdLogoDel')?.click();setTimeout(()=>{key='';pintar()},1500);break;
      case 'snd':$('pdxSnd')?.click();key='';pintar();break;
      case 'probar':$('pdxTest')?.click();break;
      case 'permiso':$('pdxPerm')?.click();setTimeout(()=>{key='';pintar()},1500);break;
      case 'salir':if(await confirmar('¿Cerrar sesión? Dejarás de recibir avisos de pedidos en este teléfono.'))$('logout')?.click();break;
      case 'h:igual':{const f=F.hor,src=DIAS.map(d=>f.d[d]).find(v=>v.on);if(!src){f.msg='Primero abre al menos un día.';key='';pintar();break}DIAS.forEach(d=>{if(f.d[d].on){f.d[d].a=src.a;f.d[d].c=src.c;f.d[d].t2=src.t2;f.d[d].a2=src.a2;f.d[d].c2=src.c2}});f.dirty=true;f.msg='';f.ok='';key='';pintar();break}
      case 'h:todos':DIAS.forEach(d=>F.hor.d[d].on=true);F.hor.dirty=true;F.hor.ok='';key='';pintar();break;
      case 'h:guardar':await ocupado(horGuardar);break;
      case 'r:pagos':C.pagos&&(C.pagos.t=0),C.deudaN&&(C.deudaN.t=0);C.deudaN&&(C.deudaN.t=0);C.pagosN&&(C.pagosN.t=0);key='';pintar();break;
      case 'y:guardar':await ocupado(yapeGuardar);break;
      case 'y:quitar':await ocupado(yapeQuitar);break;
      case 'd:on':await ocupado(async()=>{const r=R(),v=r.descartables_activo!==true;const q=await D().from('negocios').update({descartables_activo:v}).eq('id',r.id).select('id').maybeSingle();if(q.error||!q.data)throw new Error(q.error?(/column|schema/i.test(q.error.message)?'Falta crear las columnas de descartables en Supabase. Avisa a Pidemás.':q.error.message):'No se actualizó el negocio (revisa permisos).');r.descartables_activo=v});break;
      case 'd:guardar':await ocupado(descGuardar);break;
      case 'dx:add':F.desc.ex.push({id:'',n:'',p:''});key='';pintar();break;
      case 'k:ver':F.clave.ver=!F.clave.ver;key='';pintar();break;
      case 'k:guardar':await ocupado(claveGuardar);break;
      case 'av:leer':LS.set('pdn-avisos-visto',String(Date.now()));{const r0=R();if(r0&&r0.id&&PID.some(x=>!x.leido_en))D().from('avisos_negocio').update({leido_en:new Date().toISOString()}).eq('negocio_id',r0.id).is('leido_en',null).then(()=>pidCargar(true),()=>{})}key='';pintar();break;
    }
  }
  /* Lo que antes abría ventanas viejas ahora va a sus páginas nuevas */
  window.pdNegYape=()=>{if(window.PdPasos&&PdPasos.isOpen())PdPasos.close();ir(tab,'yape')};
  window.pdxTrack=id=>abrirPedido(id);
  setInterval(pintar,700);
  window.pdAppNeg={pintar,ir,navEnDetalle:false,navH:()=>{if(!host||host.style.display==='none'||!root)return 0;const n=root.querySelector('.nv');return n?n.offsetHeight:0}};
})();
