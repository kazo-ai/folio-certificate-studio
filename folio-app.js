(function(){
  'use strict';
  const F=window.Folio;if(!F)return;
  const $=(sel,where=document)=>where.querySelector(sel), $$=(sel,where=document)=>Array.from(where.querySelectorAll(sel));
  const form=$('#editor'),landing=$('#landing'),studio=$('#studio-view'),canvas=$('#certificate-canvas');
  const fields=['template','accent','size','title','recipient','achievement','issuer','description','date','reference','signature','role'];
  const storageKey='folio-studio-draft-v3';
  let selectedHero='laurel',galleryFilter='All',zoom=1,previousTemplate='laurel',imageAssets={logo:null,signature:null},assetData={logo:'',signature:''},batchRows=[],renderTimer=null,saveTimer=null,toastTimer=null,flowTimer=null,activeFlow='personalize',initialized=false,batchDownloadURL='';
  function today(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
  function notify(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),3500)}
  function getValues(){const d={};for(const f of fields)d[f]=form.elements[f]?.value.trim()||'';return d}
  function setForm(data){for(const f of fields){if(typeof data[f]==='string'&&form.elements[f])form.elements[f].value=data[f]}previousTemplate=form.elements.template.value||'laurel'}
  function blank(template='laurel'){const t=F.lookup(template);return{template:t.id,accent:t.accent,size:'a4',title:t.title,recipient:'',achievement:'',issuer:'',description:'',date:today(),reference:'',signature:'',role:''}}
  function example(id,extra){return{...F.example,template:id,accent:F.lookup(id).accent,size:'a4',title:F.lookup(id).title,...extra}}
  function drawDemo(el,id,scale=.5,extra){F.drawCertificate(el,example(id,extra),{scale})}
  function animate(el,cl='is-switching'){el.classList.remove(cl);void el.offsetWidth;el.classList.add(cl)}
  function updateHero(id){
    const t=F.lookup(id);selectedHero=t.id;
    drawDemo($('#hero-certificate'),t.id,.66);
    $('#hero-certificate').setAttribute('aria-label',t.name+' certificate sample');
    $('#hero-template-name').textContent=t.name;$('#hero-template-style').textContent=t.style;
    $$('.hero-chooser button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.demo===id)));
    animate($('#hero-paper'));
  }
  $$('.hero-chooser button').forEach((b)=>b.addEventListener('click',()=>updateHero(b.dataset.demo)));
  $('#hero-open').addEventListener('click',()=>openStudio(selectedHero));
  $$('[data-hero-back]').forEach(c=>drawDemo(c,c.dataset.heroBack,.43));
  $$('[data-final]').forEach(c=>drawDemo(c,c.dataset.final,.45));
  function gallery(){
    const root=$('#template-gallery');root.replaceChildren();
    const items=F.templates.filter(t=>galleryFilter==='All'||t.category===galleryFilter);
    $('#gallery-count').textContent=items.length+(items.length===1?' template':' templates');
    items.forEach((t,i)=>{
      const btn=document.createElement('button');btn.type='button';btn.className='template-card';btn.style.animationDelay=(i*40)+'ms';btn.setAttribute('aria-label','Use '+t.name+' template');
      const art=document.createElement('div');art.className='template-art';const c=document.createElement('canvas');c.setAttribute('aria-hidden','true');art.append(c);drawDemo(c,t.id,.43);
      const meta=document.createElement('div');meta.className='template-meta';
      const info=document.createElement('span'),name=document.createElement('strong'),type=document.createElement('small'),arrow=document.createElement('span');name.textContent=t.name;type.textContent=t.category+' · '+t.style;info.append(name,type);arrow.className='template-arrow';arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');meta.append(info,arrow);btn.append(art,meta);
      btn.addEventListener('click',()=>openStudio(t.id));root.append(btn)
    })
  }
  $$('.segmented button').forEach(btn=>btn.addEventListener('click',()=>{
    galleryFilter=btn.dataset.filter;$$('.segmented button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));gallery();
  }));
  const flows={
    personalize:{counter:'01 / 03',title:'Make it personal.',desc:'Enter the name, achievement, issuer, and date. Watch your certificate update immediately, with type that scales to fit.',list:['Live typesetting','Custom titles and messages','Reference numbers']},
    brand:{counter:'02 / 03',title:'Bring your identity.',desc:'Choose an accent, upload your logo, and add the signature of your issuer. Every certificate shares a coherent brand.',list:['Eight different visual systems','Custom logo and signature images','Three page formats']},
    batch:{counter:'03 / 03',title:'Make one. Make a hundred.',desc:'Import recipient data from a CSV file, preview the number of recipients, and export a complete multi-page PDF.',list:['CSV upload or paste','Up to 100 recipients','High-resolution individual exports']}
  };
  function flow(id){
    const config=flows[id];if(!config)return;activeFlow=id;
    $('#flow-counter').textContent=config.counter;$('#flow-title').textContent=config.title;$('#flow-description').textContent=config.desc;
    const ul=$('#flow-list');ul.replaceChildren(...config.list.map(v=>{const li=document.createElement('li');li.textContent=v;return li}));
    $$('.workflow-tabs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.flow===id)));
    const root=$('#flow-visual');root.replaceChildren();
    if(id==='personalize'){
      const c=document.createElement('canvas');c.className='flow-certificate';c.setAttribute('aria-hidden','true');drawDemo(c,'ivory',.48);
      const card=document.createElement('div');card.className='flow-card flow-card-typing';
      card.innerHTML='<h4>Certificate details</h4><span class="flow-mini-label">Recipient name</span><div class="fake-field focused">Alex Morgan<span class="typing-caret"></span></div><span class="flow-mini-label">Achievement</span><div class="fake-field">Creative Computing</div><span class="flow-mini-label">Issued by</span><div class="fake-field">Studio Academy</div><div class="fake-button">Preview updated ✓</div>';
      root.append(c,card);
    }else if(id==='brand'){
      const c=document.createElement('canvas');c.className='flow-certificate';c.setAttribute('aria-hidden','true');drawDemo(c,'atelier',.48);
      const card=document.createElement('div');card.className='flow-card flow-card-brand';
      card.innerHTML='<h4>Brand identity</h4><span class="flow-mini-label">Accent color</span><div class="flow-color-row"><i></i><i></i><i></i><i></i><i></i></div><span class="flow-mini-label">Organization logo</span><div class="flow-logo">＋ Your logo</div><div class="fake-button">Apply to design ✓</div>';
      root.append(c,card);
    }else{
      const card=document.createElement('div');card.className='flow-card flow-batch';
      card.innerHTML='<h4>Batch preview</h4><div class="batch-sheet"><div><span>Recipient</span><span>Status</span></div><div><span>Alex Morgan</span><b>Ready</b></div><div><span>Sam Rivera</span><b>Ready</b></div><div><span>Jamie Chen</span><b>Ready</b></div></div><div class="fake-button">⇣ Export 3-page PDF</div>';
      root.append(card);
    }
    root.setAttribute('aria-label',config.title+' illustration');
  }
  $$('.workflow-tabs button').forEach(b=>b.addEventListener('click',()=>{flow(b.dataset.flow)}));
  const menu=$('.menu-button'),nav=$('#main-navigation');
  menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!open));menu.setAttribute('aria-label',open?'Open menu':'Close menu');nav.classList.toggle('open',!open)});
  $$('.nav-links a').forEach(a=>a.addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open menu');nav.classList.remove('open')}));
  function render(){
    const data=getValues();const t=F.lookup(data.template),s=F.sizes[data.size]||F.sizes.a4;
    // Placeholders are used for the preview only. The export checks actual required fields.
    F.drawCertificate(canvas,data,{...imageAssets,scale:.82});
    $('#accent-value').textContent=data.accent.toUpperCase();$('#print-size').textContent=s.label;
    $('#preview-template-name').textContent=t.name;$('.export-toolbar>div:first-child span').textContent='Print-ready · '+s.outW+' × '+s.outH+' px';
    canvas.setAttribute('aria-label',t.name+' certificate preview for '+(data.recipient||'example recipient'));
  }
  function scheduleRender(){cancelAnimationFrame(renderTimer);renderTimer=requestAnimationFrame(render)}
  function save(){
    clearTimeout(saveTimer);
    try{localStorage.setItem(storageKey,JSON.stringify({data:getValues(),assets:assetData}));$('#draft-status').lastChild.textContent=' Draft saved locally';}
    catch(e){$('#draft-status').lastChild.textContent=' Draft not saved';}
  }
  function queueSave(){clearTimeout(saveTimer);$('#draft-status').lastChild.textContent=' Saving draft…';saveTimer=setTimeout(save,450)}
  function changeTemplate(id,saveIt=true){
    const t=F.lookup(id),old=F.lookup(previousTemplate);
    const currentTitle=form.elements.title.value;
    form.elements.template.value=t.id;form.elements.accent.value=t.accent;
    if(!currentTitle||currentTitle===old.title)form.elements.title.value=t.title;
    previousTemplate=t.id;clearBatchDownload();render();if(saveIt)queueSave();
  }
  function openStudio(id){
    if(id)changeTemplate(id);
    if(location.hash!=='#studio'){location.hash='studio'}else showRoute();
  }
  function showRoute(){
    const hash=location.hash;
    const isStudio=hash==='#studio';
    const already=studio.hidden===false;
    landing.hidden=isStudio;studio.hidden=!isStudio;document.body.classList.toggle('editing',isStudio);
    if(isStudio){if(!already)window.scrollTo(0,0);render();document.title='Folio Studio — Edit your certificate';}
    else {
      document.title='Folio — The certificate studio';
      if(already){const target=hash&&hash!=='#home'?document.getElementById(hash.slice(1)):$('#home');requestAnimationFrame(()=>target?.scrollIntoView({block:'start',behavior:'auto'}))}
    }
  }
  window.addEventListener('hashchange',showRoute);
  F.templates.forEach(t=>{const o=document.createElement('option');o.value=t.id;o.textContent=t.name+' · '+t.category;form.elements.template.append(o)});
  setForm(blank());
  form.elements.template.addEventListener('change',()=>changeTemplate(form.elements.template.value));
  form.addEventListener('submit',e=>e.preventDefault());
  form.addEventListener('input',e=>{if(e.target===form.elements.template||e.target.type==='file'||e.target.id==='csv-text')return;clearBatchDownload();scheduleRender();queueSave()});
  function assetStatus(){
    const root=$('#asset-status');root.replaceChildren();
    for(const key of ['logo','signature']){if(assetData[key]){
      const b=document.createElement('button');b.type='button';b.textContent=(key==='logo'?'Logo':'Signature')+' added · Remove ×';b.addEventListener('click',()=>{assetData[key]='';imageAssets[key]=null;$('#'+key+'-input').value='';render();assetStatus();clearBatchDownload();queueSave()});root.append(b);
    }}
  }
  function dataImage(data){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=data})}
  async function uploadImage(file,key){
    if(!file)return;
    if(file.size>5*1024*1024||!['image/png','image/jpeg','image/webp'].includes(file.type)){notify('Choose a PNG, JPEG or WebP image under 5 MB.');return}
    let url='';
    try{url=URL.createObjectURL(file);const im=await dataImage(url);
      const c=document.createElement('canvas'),s=Math.min(1,650/im.width,300/im.height);c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));c.getContext('2d').drawImage(im,0,0,c.width,c.height);
      const data=c.toDataURL('image/png');assetData[key]=data;imageAssets[key]=await dataImage(data);assetStatus();clearBatchDownload();render();queueSave();notify(key==='logo'?'Logo added':'Signature added');
    }catch(e){notify('Could not read that image. Try another file.')}finally{if(url)URL.revokeObjectURL(url)}
  }
  $('#logo-input').addEventListener('change',e=>uploadImage(e.target.files[0],'logo'));
  $('#signature-input').addEventListener('change',e=>uploadImage(e.target.files[0],'signature'));
  async function restore(){
    try{
      const raw=localStorage.getItem(storageKey);if(!raw)return;
      const d=JSON.parse(raw);if(d.data&&F.templates.some(t=>t.id===d.data.template)){setForm({...blank(d.data.template),...d.data});}
      for(const k of ['logo','signature']){const v=d.assets?.[k];if(typeof v==='string'&&/^data:image\/png;base64,/.test(v)&&v.length<4000000){assetData[k]=v;try{imageAssets[k]=await dataImage(v)}catch{assetData[k]=''}}}
      assetStatus();
      $('#draft-status').lastChild.textContent=' Draft restored';
    }catch(e){}
  }
  $('#reset-draft').addEventListener('click',()=>{
    if(!window.confirm('Reset the current certificate draft and uploaded assets?'))return;
    setForm(blank());assetData={logo:'',signature:''};imageAssets={logo:null,signature:null};$('#logo-input').value='';$('#signature-input').value='';$('#csv-text').value='';$('#csv-file').value='';batchRows=[];updateBatch();assetStatus();render();save();notify('Draft reset');
  });
  function zoomTo(value){zoom=Math.max(.7,Math.min(1.5,value));$('#canvas-wrap').style.width=Math.round(zoom*100)+'%';$('#zoom-label').textContent=Math.round(zoom*100)+'%';$('#preview-surface').style.justifyContent=zoom>1?'start':'center';}
  $('#zoom-minus').addEventListener('click',()=>zoomTo(zoom-.1));$('#zoom-plus').addEventListener('click',()=>zoomTo(zoom+.1));
  function required(data,isBatch=false){
    const keys=['title','recipient','achievement','issuer','date'];
    for(const key of keys){if(!String(data[key]||'').trim()){if(!isBatch){const input=form.elements[key];input.setCustomValidity('Please enter a value before exporting.');input.reportValidity();input.setCustomValidity('');input.focus()}throw new Error((isBatch?'Batch is missing ':'Please enter ')+key+'.')}}
    if(!/^\d{4}-\d{2}-\d{2}$/.test(data.date)||!Number.isFinite(new Date(data.date+'T12:00:00Z').getTime()))throw Error('Use YYYY-MM-DD for the issue date.');
    return data;
  }
  function filename(data){const name=(data.recipient||'certificate').normalize('NFKD').replace(/[^a-zA-Z0-9]+/g,'-').replace(/(^-|-$)/g,'').slice(0,60)||'certificate';return 'folio-'+name.toLowerCase()}
  function download(blob,name){const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
  function getBlob(c,type,quality){return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('Could not render export.')),type,quality))}
  async function pdfPage(data){const c=document.createElement('canvas');F.drawCertificate(c,data,{...imageAssets,fullResolution:true});const w=c.width,h=c.height;const blob=await getBlob(c,'image/jpeg',.94),s=F.sizes[data.size]||F.sizes.a4;c.width=c.height=1;return{jpeg:new Uint8Array(await blob.arrayBuffer()),w,h,pw:s.pw,ph:s.ph}}
  let exporting=false;
  async function exportSingle(type){
    if(exporting)return;let data;
    try{data=required(getValues())}catch(e){notify(e.message);return}
    exporting=true;const btn=type==='pdf'?$('#pdf-export'):$('#png-export'),old=btn.innerHTML;btn.disabled=true;btn.textContent='Exporting…';
    try{
      if(type==='png'){const c=document.createElement('canvas');F.drawCertificate(c,data,{...imageAssets,fullResolution:true});const blob=await getBlob(c,'image/png');c.width=c.height=1;download(blob,filename(data)+'.png')}
      else download(F.pdf([await pdfPage(data)]),filename(data)+'.pdf');
      notify(type.toUpperCase()+' downloaded');
    }catch(e){notify(e.message||'Could not export. Please try again.')}finally{btn.disabled=false;btn.innerHTML=old;exporting=false}
  }
  $('#png-export').addEventListener('click',()=>exportSingle('png'));$('#pdf-export').addEventListener('click',()=>exportSingle('pdf'));
  function clearBatchDownload(){const link=$('#batch-download');if(batchDownloadURL){URL.revokeObjectURL(batchDownloadURL);batchDownloadURL=''}link.hidden=true;link.removeAttribute('href')}
  function updateBatch(){
    clearBatchDownload();    const text=$('#csv-text').value.trim(),status=$('#batch-feedback'),btn=$('#batch-export');
    if(!text){batchRows=[];status.textContent='No recipients loaded.';btn.disabled=true;return}
    try{batchRows=F.parseCSV(text);status.textContent=batchRows.length+' '+(batchRows.length===1?'recipient':'recipients')+' ready · '+batchRows.slice(0,3).map(r=>r.recipient).join(', ')+(batchRows.length>3?'…':'');btn.disabled=false}
    catch(e){batchRows=[];status.textContent=e.message;btn.disabled=true}
  }
  $('#csv-text').addEventListener('input',updateBatch);
  $('#csv-file').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;if(file.size>1024*1024){notify('CSV must be under 1 MB.');return}try{$('#csv-text').value=await file.text();updateBatch()}catch{notify('Could not read the CSV file.')}});
  $('#download-sample').addEventListener('click',()=>download(new Blob(['recipient,achievement,issuer,date,reference\r\nAlex Morgan,Creative Computing,Studio Academy,2026-12-31,CERT-001\r\nSam Rivera,Creative Computing,Studio Academy,2026-12-31,CERT-002\r\n'],{type:'text/csv;charset=utf-8'}),'folio-recipients.csv'));
  $('#batch-export').addEventListener('click',async ()=>{
    if(exporting||!batchRows.length)return;const base=getValues();let rows;
    try{rows=batchRows.map((r,i)=>{try{return required({...base,...r},true)}catch(e){throw Error('Row '+(i+2)+': '+e.message)}})}catch(e){notify(e.message);return}
    exporting=true;const btn=$('#batch-export'),old=btn.innerHTML;btn.disabled=true;
    try{const pages=[];for(let i=0;i<rows.length;i++){btn.textContent='Rendering '+(i+1)+' / '+rows.length;pages.push(await pdfPage(rows[i]));await new Promise(r=>setTimeout(r,0))}clearBatchDownload();batchDownloadURL=URL.createObjectURL(F.pdf(pages));const link=$('#batch-download');link.href=batchDownloadURL;link.download='folio-'+rows.length+'-certificates.pdf';link.textContent='Download '+rows.length+'-page PDF ⇣';link.hidden=false;notify(rows.length+' certificates ready to download')}
    catch(e){notify('Batch export failed: '+e.message)}finally{btn.innerHTML=old;btn.disabled=false;exporting=false}
  });
  function reveal(){
    if(!('IntersectionObserver' in window))return;
    const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in-view');io.unobserve(e.target)}}),{threshold:.10});
    document.body.classList.add('js-ready');$$('.reveal').forEach(e=>io.observe(e))
  }
  updateHero('laurel');gallery();flow('personalize');reveal();
  restore().then(()=>{showRoute();render();initialized=true});
  showRoute();
  window.addEventListener('pagehide',()=>{if(initialized&&saveTimer)save()});
})();
