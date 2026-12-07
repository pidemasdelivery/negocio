/* Etapa 4 · Plantillas por rubro en el panel del negocio: tallas y colores, opciones, fotos y precio de oferta. */
(function(){
  if(window.__pdTipoNeg)return; window.__pdTipoNeg=true;
  const COMIDA=['Restaurantes','Comida criolla','Pizzerías','Pollerías','Hamburgueserías','Comida rápida','Sangucherías','Paviferías','Cevicherías','Chifas','Sushi y comida japonesa','Parrillas y anticuchos','Heladerías','Cafeterías','Juguerías','Dulcerías y pastelerías','Panaderías'];
  const MODA=['Ropa y moda','Calzado y zapatillas'];
  window.pdPlantilla=function(cat){const c=String(cat||'').trim();if(!c||COMIDA.includes(c))return 'comida';if(MODA.includes(c))return 'moda';if(c==='Licorerías')return 'licoreria';return 'opciones'};
  const E=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const arr=v=>{if(Array.isArray(v))return v;try{const p=JSON.parse(v||'[]');return Array.isArray(p)?p:[]}catch(e){return []}};
  const R=()=>typeof restaurant!=='undefined'?restaurant:null;
  const clave=v=>[v.talla,v.color,v.opcion].map(x=>String(x||'').trim()).filter(Boolean).join(' · ');
  const PRESETS={ropa:['XS','S','M','L','XL','XXL'],ropaBasica:['S','M','L','XL'],calzado:['35','36','37','38','39','40','41','42','43','44'],unica:['Talla única']};
  let st=null;

  function rowsHtml(){
    const moda=st.tipo==='moda';
    return st.vars.map((v,i)=>`<div class="pvRow ${moda?'':'one'}" data-i="${i}">${moda?`<input data-k="talla" placeholder="Talla" value="${E(v.talla||'')}" aria-label="Talla"><input data-k="color" placeholder="Color" value="${E(v.color||'')}" aria-label="Color">`:`<input data-k="opcion" placeholder="Opción" value="${E(v.opcion||'')}" aria-label="Opción">`}<div class="pvStep"><button type="button" data-st="-1" aria-label="Restar">−</button><input data-k="stock" inputmode="numeric" value="${Number(v.stock)||0}" aria-label="Stock"><button type="button" data-st="1" aria-label="Sumar">+</button></div><button type="button" class="pvDel" data-del="${i}" aria-label="Quitar">×</button></div>`).join('');
  }
  function sum(){return st.vars.reduce((a,v)=>a+Math.max(0,Math.floor(Number(v.stock)||0)),0)}
  function syncStock(){
    const box=document.getElementById('pvBox');if(!box)return;
    const s=box.querySelector('.pvSum');if(s)s.textContent=st.vars.length?`Stock total: ${sum()} (se calcula solo con las variantes)`:'Sin variantes: se usa el stock normal del producto.';
    const stepWrap=document.getElementById('pdxEStock')?.closest('.x-eLbl');
    if(stepWrap)stepWrap.style.display=st.vars.length?'none':'';
    const inp=document.getElementById('pdxEStock');if(inp&&st.vars.length)inp.value=sum();
  }
  function paintRows(){const r=document.getElementById('pvRows');if(r)r.innerHTML=rowsHtml();syncStock()}
  function fotosHtml(){
    const all=[st.main,...st.fotos].filter(Boolean);
    const CAM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
    return all.map((u,i)=>i===0?`<div class="pvFoto"><img src="${E(u)}" alt=""><span class="pvMain">Principal</span></div>`:`<button type="button" class="pvFoto" data-frep="${i-1}" aria-label="Cambiar esta foto"><img src="${E(u)}" alt=""><span class="pvCam">${CAM}</span></button>`).join('')+(all.length<6?`<button type="button" class="pvFotoAdd" id="pvFotoAdd" aria-label="Agregar foto">${CAM}Agregar</button>`:'');
  }
  async function subirFoto(file){
    const id=st.id,ext=(file.type.split('/')[1]||'jpg').replace('jpeg','jpg');
    const path=`productos/${restaurant.id}/${id}_f${Date.now()}.${ext}`;
    const b=db.storage.from('restaurantes');
    const {error}=await b.upload(path,file,{upsert:false,contentType:file.type||'image/jpeg'});
    if(!error)return b.getPublicUrl(path).data.publicUrl;
    if(typeof compressImageForFallback==='function')return await compressImageForFallback(file);
    throw new Error(error.message);
  }

  window.pdTipoEditHook=function(p,body){
    st=null;
    const tipo=window.pdPlantilla(R()?.categoria_negocio);
    if(tipo==='comida')return;
    st={id:String(p.id),tipo,vars:arr(p.variantes).map(v=>({talla:v.talla||'',color:v.color||'',opcion:v.opcion||'',stock:Number(v.stock)||0})),fotos:arr(p.fotos).filter(Boolean),main:p.imagen_url||''};
    const label=tipo==='moda'?'Tallas y colores':tipo==='licoreria'?'Licorería · opciones (+18)':'Opciones';
    const box=document.createElement('div');box.className='pvBox';box.id='pvBox';
    const antes0=p.precio_antes?Number(p.precio_antes):null;st.of=!!antes0;
    box.innerHTML=`<div class="pvHead"><strong>Fotos del producto</strong><span class="pvTag">Hasta 6</span></div>
      <div class="pvFotos" id="pvFotos">${fotosHtml()}</div><input type="file" class="pvFile" id="pvFile" accept="image/*" hidden>
      <p class="pvHint">La primera es la principal: es la que sale en la carta. Toca «Agregar» para sumar más fotos o toca una foto para cambiarla.</p>
      <div class="pvHead" style="margin-top:8px"><strong>Oferta</strong><span class="pvTag" id="pvOfTag">${st.of?'En oferta':'Sin oferta'}</span></div>
      <button type="button" class="pvOfSw${st.of?' on':''}" id="pvOfSw" aria-pressed="${st.of}" style="display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;padding:12px 14px;border-radius:14px;border:1.5px solid #F1E4DA;background:#fff;font:inherit;text-align:left;cursor:pointer"><span style="display:flex;flex-direction:column;gap:2px"><b style="font-size:15.5px;color:#1F1A17">Poner este producto en oferta</b><span style="font-size:13px;color:#6B5E55">La tienda lo muestra con el precio tachado y el % de descuento.</span></span><i class="pvSwI" aria-hidden="true" style="flex:0 0 50px;width:50px;height:30px;border-radius:99px;position:relative;background:${st.of?'#C4410C':'#E3D5CB'};transition:background .2s"><i style="position:absolute;top:3px;left:${st.of?'23px':'3px'};width:24px;height:24px;border-radius:50%;background:#fff;transition:left .2s"></i></i></button>
      <div id="pvOfBox" style="display:${st.of?'flex':'none'};flex-direction:column;gap:8px">
        <label class="x-eLbl">Precio normal (antes de la oferta)<input class="x-in" id="pvAntes" type="number" inputmode="decimal" min="0" step="0.10" placeholder="Ej. 64.90" value="${antes0?E(antes0.toFixed(2)):''}"></label>
        <p class="pvHint" style="margin:0">El <b>precio de arriba</b> es el precio de oferta, el que paga el cliente. Aquí pones cuánto costaba antes.</p>
        <div id="pvOfPrev"></div>
      </div>
      <div class="pvHead" style="margin-top:8px"><strong>${E(label)}</strong><span class="pvTag">${tipo==='moda'?'Moda':tipo==='licoreria'?'+18':'Variantes'}</span></div>
      ${tipo==='moda'?`<p class="pvHint">Agrega cada talla (y color si tiene) con su stock. Atajos:</p><div class="pvPresets"><button type="button" data-pre="ropaBasica">S · M · L · XL</button><button type="button" data-pre="ropa">XS a XXL</button><button type="button" data-pre="calzado">Calzado 35–44</button><button type="button" data-pre="unica">Talla única</button></div>`:`<p class="pvHint">Ej.: 128 GB · Negro, 1 L, 750 ml, Tamaño grande. Déjalo vacío si el producto no tiene opciones.</p>`}
      <div id="pvRows" style="display:flex;flex-direction:column;gap:6px"></div>
      <button type="button" class="pvAdd" id="pvAddRow">+ Agregar ${tipo==='moda'?'talla / color':'opción'}</button>
      <div class="pvSum"></div>`;
    const anchor=body.querySelector('#pdxEFull');anchor?anchor.before(box):body.prepend(box);
    const precioAct=()=>{const el=document.getElementById('prP')||document.getElementById('pdxEPrecio');const x=Number(String(el?.value||'').replace(',','.'));return Number.isFinite(x)?x:0};
    if(!window.__pvPrecioOye){window.__pvPrecioOye=1;document.addEventListener('input',e=>{if(e.target&&e.target.id==='prP'){try{window.__pvOfPrev&&window.__pvOfPrev()}catch(_){}}},true)}
    const ofPrev=()=>{const pv=document.getElementById('pvOfPrev');if(!pv)return;const a=Number(String(document.getElementById('pvAntes')?.value||'').replace(',','.')),n=precioAct();
      if(!(a>0)){pv.innerHTML='';return}
      if(!(a>n)){pv.innerHTML=`<div style="padding:10px 12px;border-radius:12px;background:#FDE8E8;color:#9B1C1C;font-size:13.5px;font-weight:700">El precio normal debe ser mayor que el precio de oferta (S/ ${n.toFixed(2)}).</div>`;return}
      const pc=Math.round((1-n/a)*100);
      pv.innerHTML=`<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-radius:14px;background:#FFF4EC;border:1px dashed #EBB896"><span style="display:flex;flex-direction:column;gap:2px"><span style="font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#9A330A">Así lo verá el cliente</span><span style="font-size:18px;font-weight:800;color:#1F1A17">S/ ${n.toFixed(2)} <s style="font-size:14px;font-weight:600;color:#8A7B70">S/ ${a.toFixed(2)}</s></span><span style="font-size:13px;color:#6B5E55">Ahorra S/ ${(a-n).toFixed(2)}</span></span><span style="flex:0 0 auto;padding:6px 10px;border-radius:10px;background:#C4410C;color:#fff;font-weight:800;font-size:16px">−${pc}%</span></div>`};
    const ofPaint=()=>{const sw=document.getElementById('pvOfSw'),bx=document.getElementById('pvOfBox'),tg=document.getElementById('pvOfTag');if(sw){sw.classList.toggle('on',st.of);sw.setAttribute('aria-pressed',st.of);const k=sw.querySelector('.pvSwI');if(k){k.style.background=st.of?'#C4410C':'#E3D5CB';k.firstElementChild.style.left=st.of?'23px':'3px'}}if(bx)bx.style.display=st.of?'flex':'none';if(tg)tg.textContent=st.of?'En oferta':'Sin oferta';ofPrev()};
    ofPrev();window.__pvOfPrev=ofPrev;
    box.addEventListener('input',e=>{if(e.target.id==='pvAntes')ofPrev()});
    paintRows();
    box.addEventListener('click',async e=>{
      const t=e.target.closest('button')||e.target;
      if(t.dataset.pre){const color=st.vars.length?st.vars[st.vars.length-1].color:'';PRESETS[t.dataset.pre].forEach(tl=>{if(!st.vars.some(v=>v.talla===tl&&v.color===color))st.vars.push({talla:tl,color,stock:0})});paintRows();return}
      if(t.id==='pvAddRow'){st.vars.push(st.tipo==='moda'?{talla:'',color:'',stock:0}:{opcion:'',stock:0});paintRows();box.querySelector(`.pvRow[data-i="${st.vars.length-1}"] input`)?.focus();return}
      if(t.dataset.del!==undefined){st.vars.splice(Number(t.dataset.del),1);paintRows();return}
      if(t.dataset.st){const row=t.closest('.pvRow'),i=Number(row.dataset.i);st.vars[i].stock=Math.max(0,(Number(st.vars[i].stock)||0)+Number(t.dataset.st));row.querySelector('[data-k=stock]').value=st.vars[i].stock;syncStock();return}
      if(t.closest&&t.closest('#pvOfSw')){st.of=!st.of;ofPaint();if(st.of)setTimeout(()=>document.getElementById('pvAntes')?.focus(),60);return}
      if(t.id==='pvFotoAdd'){st.rep=null;document.getElementById('pvFile').click();return}
      if(t.dataset.frep!==undefined){st.rep=Number(t.dataset.frep);document.getElementById('pvFile').click();return}
    });
    box.addEventListener('input',e=>{const row=e.target.closest('.pvRow');if(!row)return;const i=Number(row.dataset.i),k=e.target.dataset.k;st.vars[i][k]=k==='stock'?Math.max(0,Math.floor(Number(e.target.value)||0)):e.target.value;if(k==='stock')syncStock()});
    document.getElementById('pvFile').addEventListener('change',async e=>{
      const f=e.target.files?.[0];e.target.value='';if(!f)return;
      const add=document.getElementById('pvFotoAdd');if(add){add.disabled=true;add.textContent='Subiendo…'}
      try{const u=await subirFoto(f);if(st.rep!=null&&st.fotos[st.rep]!=null)st.fotos[st.rep]=u;else st.fotos.push(u);st.rep=null}catch(err){pdAviso('No se pudo subir la foto: '+(err.message||err))}
      document.getElementById('pvFotos').innerHTML=fotosHtml();
    });
  };
  window.pdTipoPayload=function(p){
    if(!st||st.id!==String(p.id))return null;
    const vars=st.vars.map(v=>({talla:String(v.talla||'').trim(),color:String(v.color||'').trim(),opcion:String(v.opcion||'').trim(),stock:Math.max(0,Math.floor(Number(v.stock)||0))})).filter(v=>v.talla||v.color||v.opcion);
    const seen=new Set();
    for(const v of vars){const k=clave(v).toLowerCase();if(seen.has(k))return {error:'Hay una variante repetida: '+clave(v)+'.'};seen.add(k);v.clave=clave(v)}
    if(st.tipo==='moda'&&vars.some(v=>!v.talla))return {error:'Cada fila necesita una talla.'};
    const precio=Number(document.getElementById('pdxEPrecio')?.value),antesRaw=st.of?document.getElementById('pvAntes')?.value:'';
    let antes=antesRaw===''||antesRaw==null?null:Number(antesRaw);
    if(st.of&&antes===null)return {error:'Escribe el precio normal de la oferta, o apaga «Poner este producto en oferta».'};
    if(antes!==null&&(!Number.isFinite(antes)||antes<=precio))return {error:'En la oferta, el precio normal debe ser mayor que el precio de arriba (S/ '+(Number(precio)||0).toFixed(2)+').'};
    const patch={variantes:vars,fotos:st.fotos,precio_antes:antes===null?null:Math.round(antes*100)/100};
    if(vars.length){const sc=typeof stockCol==='function'?stockCol(p):'stock';if(sc)patch[sc]=vars.reduce((a,v)=>a+v.stock,0)}
    return {patch};
  };
})();
