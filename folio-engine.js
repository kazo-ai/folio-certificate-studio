/* Folio's original certificate typesetting and export engine. */
(function (root) {
  const templates = [
    {id:'laurel',name:'Laurel',category:'Academic',style:'Heritage formal',accent:'#ad884f',bg:'#fffcf2',ink:'#29364a',title:'Certificate of Excellence'},
    {id:'ivory',name:'Ivory',category:'Professional',style:'Quiet editorial',accent:'#b19a76',bg:'#fbf8f0',ink:'#292b2a',title:'Certificate of Completion'},
    {id:'meridian',name:'Meridian',category:'Professional',style:'Modern structured',accent:'#3d72a7',bg:'#f8fbff',ink:'#183049',title:'Certificate of Completion'},
    {id:'atelier',name:'Atelier',category:'Creative',style:'Contemporary warm',accent:'#b76247',bg:'#f8ede5',ink:'#442e29',title:'Certificate of Achievement'},
    {id:'verdant',name:'Verdant',category:'Academic',style:'Botanical classic',accent:'#567b62',bg:'#f5f7ed',ink:'#243b2b',title:'Certificate of Participation'},
    {id:'noir',name:'Noir',category:'Professional',style:'Evening distinction',accent:'#d0ac72',bg:'#202b39',ink:'#f4e8cf',title:'Certificate of Excellence'},
    {id:'prism',name:'Prism',category:'Creative',style:'Fresh and expressive',accent:'#765bbb',bg:'#f6f4ff',ink:'#2c2851',title:'Certificate of Achievement'},
    {id:'ledger',name:'Ledger',category:'Academic',style:'Institutional classic',accent:'#852d3b',bg:'#fffdf7',ink:'#332724',title:'Certificate of Appreciation'}
  ];
  const sizes = {
    a4:{w:1600,h:1131,outW:3508,outH:2480,pw:841.89,ph:595.28,label:'A4 landscape'},
    letter:{w:1600,h:1236,outW:3300,outH:2550,pw:792,ph:612,label:'US Letter landscape'},
    portrait:{w:1131,h:1600,outW:2480,outH:3508,pw:595.28,ph:841.89,label:'A4 portrait'}
  };
  const example = {recipient:'Alex Morgan',achievement:'Creative Computing',issuer:'Studio Academy',date:'2026-12-31',reference:'FOL-2026-001',signature:'Jordan Lee',role:'Program Director',description:'In recognition of your commitment, creativity, and accomplishment.'};
  const validColor = (x,fallback) => /^#[0-9a-f]{6}$/i.test(x || '') ? x : fallback;
  const lookup = id => templates.find(t=>t.id===id) || templates[0];
  const dateLabel = val => {
    if (!val) return '';
    const d = new Date(val + 'T12:00:00Z');
    return Number.isFinite(d.getTime()) ? d.toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}) : val.slice(0,70);
  };
  function text(ctx, value, x,y,opts={}) {
    const {size=24,min=12,max=700,color='#222',family='Arial,sans-serif',weight='400',align='center',italic=false}=opts;
    ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';
    const str=String(value??'').trim();
    let s=size;const set=()=>ctx.font=(italic?'italic ':'')+weight+' '+s+'px '+family;
    set();while(ctx.measureText(str).width>max && s>min){s-=1;set()}
    let out=str;
    if(ctx.measureText(out).width>max){while(out.length>1&&ctx.measureText(out+'…').width>max)out=out.slice(0,-1);out+='…'}
    ctx.fillText(out,x,y);return s;
  }
  function wrap(ctx,value,x,y,width,size,lineHeight,color,family='Arial,sans-serif',maxLines=3,align='center'){
    ctx.font='400 '+size+'px '+family;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;
    const words=String(value||'').trim().split(/\s+/),lines=[];let l='';
    for(const word of words){const tryLine=l?l+' '+word:word;if(ctx.measureText(tryLine).width>width&&l){lines.push(l);l=word}else l=tryLine}
    if(l)lines.push(l);
    const clipped=lines.slice(0,maxLines);if(lines.length>maxLines)clipped[maxLines-1]+='…';
    clipped.forEach((line,i)=>text(ctx,line,x,y+(i-(clipped.length-1)/2)*lineHeight,{size,min:15,max:width,color,family,align}));
  }
  function line(ctx,x1,y1,x2,y2,color,width=2){ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
  function rect(ctx,x,y,w,h,fill){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h)}
  function border(ctx,x,y,w,h,color,width=2){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.strokeRect(x,y,w,h)}
  function ellipse(ctx,x,y,rx,ry,color,width=2,fill=false){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){ctx.fillStyle=color;ctx.fill()}else{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}}
  function polygon(ctx,points,fill,stroke,width=2){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
  function seal(ctx,x,y,r,c,ink,bg,style='star'){
    const points=Array.from({length:72},(_,i)=>{const a=i*Math.PI/36;const rr=i%2?r*.92:r;return[x+Math.cos(a)*rr,y+Math.sin(a)*rr]});
    polygon(ctx,points,c);ellipse(ctx,x,y,r*.75,r*.75,bg,1,true);ellipse(ctx,x,y,r*.64,r*.64,c,2);
    if(style==='star'){polygon(ctx,Array.from({length:8},(_,i)=>{const a=i*Math.PI/4-Math.PI/2;const rr=i%2?r*.16:r*.42;return[x+Math.cos(a)*rr,y+Math.sin(a)*rr]}),c)}
    else{line(ctx,x-r*.25,y,x-r*.06,y+r*.2,ink,4);line(ctx,x-r*.06,y+r*.2,x+r*.3,y-r*.24,ink,4)}
  }
  function imageFit(ctx,image,x,y,w,h){if(!image||!image.width||!image.height)return;const s=Math.min(w/image.width,h/image.height);ctx.drawImage(image,x+(w-image.width*s)/2,y+(h-image.height*s)/2,image.width*s,image.height*s)}
  function ornaments(ctx,id,w,h,a,bg,ink){
    rect(ctx,0,0,w,h,bg);
    const m=w*.038;
    if(id==='laurel'){
      border(ctx,m,m,w-2*m,h-2*m,ink,4);border(ctx,m+10,m+10,w-2*m-20,h-2*m-20,a,2);
      for(const [x,y,sx,sy] of [[m+18,m+18,1,1],[w-m-18,m+18,-1,1],[m+18,h-m-18,1,-1],[w-m-18,h-m-18,-1,-1]]){
        ctx.save();ctx.translate(x,y);ctx.scale(sx,sy);
        line(ctx,0,0,130,0,a,5);line(ctx,0,0,0,130,a,5);
        for(let i=0;i<4;i++){ctx.save();ctx.translate(16+i*19,16+i*19);ctx.rotate(-.8);ellipse(ctx,0,0,5,13,a,1,true);ctx.restore()}ctx.restore()
      }
    }else if(id==='ivory'){
      rect(ctx,0,0,w,9,a);line(ctx,w*.08,h*.12,w*.92,h*.12,a,2);line(ctx,w*.08,h*.88,w*.92,h*.88,a,2);
      for(let i=0;i<3;i++)ellipse(ctx,w*.5,h*.102,20+i*7,20+i*7,a,1.5);
    }else if(id==='meridian'){
      rect(ctx,0,0,w*.039,h,a);rect(ctx,w*.039,0,w*.012,h,ink);
      for(let i=0;i<12;i++){const x=w*.72+i*32;line(ctx,x,0,x+h*.28,h*.29,a+'22',1);line(ctx,x-h*.28,h,x,h*.72,a+'22',1)}
      line(ctx,w*.11,h*.2,w*.91,h*.2,a,2);line(ctx,w*.11,h*.84,w*.91,h*.84,a,2);
      polygon(ctx,[[w*.80,0],[w,0],[w,h*.16]],a+'20');
    }else if(id==='atelier'){
      const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,bg);g.addColorStop(1,'#fffaf2');rect(ctx,0,0,w,h,g);
      rect(ctx,0,0,w*.045,h,a);ctx.save();ctx.globalAlpha=.16;
      ellipse(ctx,w*.92,h*.14,w*.22,h*.24,a,14);ellipse(ctx,w*.92,h*.14,w*.19,h*.2,a,3);ellipse(ctx,w*.13,h*.88,w*.17,h*.21,a,9);ctx.restore();
      line(ctx,w*.105,h*.224,w*.9,h*.224,a,3);
    }else if(id==='verdant'){
      border(ctx,m,m,w-2*m,h-2*m,a,3);
      for(const [x,y,sx,sy] of [[m+18,m+18,1,1],[w-m-18,h-m-18,-1,-1]]){
        ctx.save();ctx.translate(x,y);ctx.scale(sx,sy);
        ctx.beginPath();ctx.moveTo(0,175);ctx.quadraticCurveTo(34,38,175,0);ctx.strokeStyle=a;ctx.lineWidth=3;ctx.stroke();
        for(let i=0;i<7;i++){let f=i/6,px=12+f*146,py=156*(1-f)**2+6;ctx.save();ctx.translate(px,py);ctx.rotate(-f*1.1-.5);ellipse(ctx,0,0,8,19,a+'99',1,true);ctx.restore();ctx.save();ctx.translate(px+8,py+10);ctx.rotate(f*1.3+.4);ellipse(ctx,0,0,6,15,a+'55',1,true);ctx.restore()}ctx.restore()
      }
      line(ctx,w*.28,h*.855,w*.72,h*.855,a,2);
    }else if(id==='noir'){
      border(ctx,m,m,w-2*m,h-2*m,a,2);border(ctx,m+11,m+11,w-2*m-22,h-2*m-22,a+'75',1);
      for(let i=0;i<19;i++){line(ctx,w*.68+i*23,0,w,h*.28+i*23,a+'19',1.5);line(ctx,0,h*.65+i*22,w*.32-i*22,h,a+'19',1.5)}
      rect(ctx,w*.07,h*.075,4,h*.85,a);rect(ctx,w*.93,h*.075,4,h*.85,a);
    }else if(id==='prism'){
      const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,bg);g.addColorStop(.58,'#ffffff');g.addColorStop(1,'#e5f1ff');rect(ctx,0,0,w,h,g);
      polygon(ctx,[[0,0],[w*.29,0],[0,h*.37]],a+'30');polygon(ctx,[[w,0],[w*.78,0],[w,h*.30]],'#91aff250');
      polygon(ctx,[[w,h],[w*.67,h],[w,h*.55]],a+'38');polygon(ctx,[[0,h],[w*.16,h],[0,h*.77]],'#91aff240');
      border(ctx,m,m,w-2*m,h-2*m,a+'66',2);
    }else{
      rect(ctx,0,0,w*.02,h,a);rect(ctx,w*.98,0,w*.02,h,a);
      border(ctx,m,m,w-2*m,h-2*m,ink,3);border(ctx,m+12,m+12,w-2*m-24,h-2*m-24,a,1.5);
      for(const [x,y,sx,sy] of [[m+24,m+24,1,1],[w-m-24,m+24,-1,1],[m+24,h-m-24,1,-1],[w-m-24,h-m-24,-1,-1]]){ctx.save();ctx.translate(x,y);ctx.scale(sx,sy);for(let i=0;i<4;i++){line(ctx,i*9,0,i*9,64-i*9,a,2);line(ctx,0,i*9,64-i*9,i*9,a,2)}ctx.restore()}
    }
  }
  function drawCertificate(canvas, data={}, opts={}){
    const t=lookup(data.template),s=sizes[data.size]||sizes.a4,scale=Math.max(.15,Math.min(1,opts.scale||1));canvas.width=opts.fullResolution?s.outW:Math.round(s.w*scale);canvas.height=opts.fullResolution?s.outH:Math.round(s.h*scale);
    const ctx=canvas.getContext('2d');ctx.scale(canvas.width/s.w,canvas.height/s.h);const w=s.w,h=s.h,portrait=w<h;
    const a=validColor(data.accent,t.accent),ink=t.ink,bg=t.bg;
    ornaments(ctx,t.id,w,h,a,bg,ink);
    const sans='Arial, Helvetica, sans-serif',serif='Georgia, Cambria, serif';
    const formal=['laurel','ivory','verdant','noir','ledger'].includes(t.id);
    const titleFont=formal?serif:sans;
    const center=w*.5, left=t.id==='meridian'||t.id==='atelier', x=left?w*.12:center,align=left?'left':'center';
    const contentWidth=portrait?w*.76:w*.74;
    // The logo is always the issuer's own asset. The default is a neutral ornamental seal.
    if(opts.logo)imageFit(ctx,opts.logo,center-w*.085,h*.071,w*.17,h*.085);
    else if(t.id!=='ivory') seal(ctx,center,h*.116,portrait?39:38,a,ink,bg,t.id==='meridian'?'check':'star');
    text(ctx,data.issuer||example.issuer,center,h*.185,{size:portrait?25:26,min:16,max:w*.68,color:ink,weight:'600',family:sans});
    text(ctx,data.title||t.title,x,h*.315,{size:portrait?48:64,min:28,max:contentWidth,color:ink,family:titleFont,weight:formal?'400':'700',align});
    line(ctx,left?x:center-w*.105,h*.365,left?x+w*.19:center+w*.105,h*.365,a,3);
    text(ctx,'Presented to',x,h*.415,{size:portrait?26:24,min:16,max:contentWidth,color:ink,family:sans,align});
    text(ctx,data.recipient||example.recipient,x,h*.488,{size:portrait?58:84,min:30,max:contentWidth,color:ink,family:formal?serif:sans,weight:formal?'400':'650',italic:formal&&t.id!=='ledger',align});
    text(ctx,'For '+(data.achievement||example.achievement),x,h*.566,{size:portrait?29:32,min:16,max:contentWidth,color:ink,weight:'600',family:sans,align});
    wrap(ctx,data.description||'',x,h*.642,contentWidth,portrait?23:23,30,ink,sans,2,align);
    const signY=h*.785, signX=portrait?w*.28:w*.27, dateX=portrait?w*.72:w*.73, signWidth=portrait?w*.23:w*.20;
    if(opts.signature)imageFit(ctx,opts.signature,signX-signWidth/2,signY-h*.07,signWidth,h*.06);
    else if(data.signature)text(ctx,data.signature,signX,signY-25,{size:portrait?29:34,min:18,max:signWidth,color:ink,italic:true,family:serif});
    else text(ctx,'Authorized signatory',signX,signY-25,{size:20,max:signWidth,color:ink,family:serif,italic:true});
    line(ctx,signX-signWidth/2,signY,signX+signWidth/2,signY,a,2);
    text(ctx,data.role||'Signature',signX,signY+25,{size:17,max:signWidth,color:ink,family:sans});
    text(ctx,dateLabel(data.date)||'Issue date',dateX,signY-25,{size:portrait?24:28,min:16,max:signWidth,color:ink,family:serif});
    line(ctx,dateX-signWidth/2,signY,dateX+signWidth/2,signY,a,2);
    text(ctx,'Date issued',dateX,signY+25,{size:17,max:signWidth,color:ink,family:sans});
    if(data.reference)text(ctx,'REFERENCE  '+data.reference,center,h*.909,{size:15,min:11,max:w*.75,color:ink,family:'monospace'});
    return canvas;
  }
  function parseCSV(value){
    const rows=[];let row=[],field='',quoted=false;const str=String(value).replace(/^\uFEFF/,'');
    for(let i=0;i<str.length;i++){
      const ch=str[i];if(ch==='"'){if(quoted&&str[i+1]==='"'){field+='"';i++}else if(!quoted&&field.length){field+='"'}else quoted=!quoted}
      else if(ch===','&&!quoted){row.push(field.trim());field=''}
      else if((ch==='\n'||ch==='\r')&&!quoted){if(ch==='\r'&&str[i+1]==='\n')i++;row.push(field.trim());if(row.some(Boolean))rows.push(row);row=[];field=''}
      else field+=ch;
    }
    if(quoted)throw Error('A quoted CSV field is not closed.');
    row.push(field.trim());if(row.some(Boolean))rows.push(row);
    if(rows.length<2)throw Error('Add a header and at least one recipient.');
    const heads=rows.shift().map(x=>x.toLowerCase().replace(/[^a-z]/g,''));
    const find=(...keys)=>heads.findIndex(h=>keys.includes(h));
    const positions={recipient:find('recipient','name','recipientname'),achievement:find('achievement','course','event'),issuer:find('issuer','issuedby','organization','organisation'),date:find('date','issuedate'),reference:find('reference','id','certificateid'),description:find('description','note')};
    if(positions.recipient<0)throw Error('Your CSV needs a recipient or name column.');
    if(rows.length>100)throw Error('Use up to 100 recipients per PDF.');
    return rows.map((r,i)=>{const result={};for(const [key,p] of Object.entries(positions)){if(p>=0&&r[p])result[key]=r[p]}if(!result.recipient)throw Error('Recipient is missing on row '+(i+2)+'.');return result});
  }
  function pdf(pages){
    if(!pages.length)throw Error('No pages to export');
    const enc=new TextEncoder(),chunks=[],offsets=[0];let len=0;
    const push=x=>{const b=typeof x==='string'?enc.encode(x):x;chunks.push(b);len+=b.length;};
    const obj=(n,content)=>{offsets[n]=len;push(n+' 0 obj\n');content();push('\nendobj\n')};
    push('%PDF-1.4\n%FOLIO\n');
    obj(1,()=>push('<< /Type /Catalog /Pages 2 0 R >>'));
    obj(2,()=>push('<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>'));
    pages.forEach((p,i)=>{
      const n=3+i*3,im=n+1,stream=n+2;
      obj(n,()=>push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+p.pw+' '+p.ph+'] /Resources << /XObject << /Im0 '+im+' 0 R >> >> /Contents '+stream+' 0 R >>'));
      obj(im,()=>{push('<< /Type /XObject /Subtype /Image /Width '+p.w+' /Height '+p.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+p.jpeg.length+' >>\nstream\n');push(p.jpeg);push('\nendstream')});
      const cmd='q\n'+p.pw+' 0 0 '+p.ph+' 0 0 cm\n/Im0 Do\nQ\n';
      obj(stream,()=>{push('<< /Length '+enc.encode(cmd).length+' >>\nstream\n');push(cmd);push('endstream')});
    });
    const xref=len;push('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
    for(let n=1;n<offsets.length;n++)push(String(offsets[n]).padStart(10,'0')+' 00000 n \n');
    push('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
    return new Blob(chunks,{type:'application/pdf'});
  }
  const api={templates,sizes,lookup,example,drawCertificate,parseCSV,pdf,dateLabel};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Folio=api;
})(typeof globalThis!=='undefined'?globalThis:this);
