const $=id=>document.getElementById(id),key='shrimp-tally-v1',money=n=>'฿'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});let groups=[],editing=null,selectedId=null,editingExtra=false;
try{const v=JSON.parse(localStorage.getItem(key));if(Array.isArray(v)&&v.every(g=>typeof g.name==='string'&&typeof g.id==='string'&&Number.isInteger(g.count)&&g.count>=0&&Number.isFinite(g.price)&&g.price>=0))groups=v;}catch{}
// Remove only untouched starter groups from the original version.
const starters={river:'River prawn',tiger:'Tiger shrimp',white:'White shrimp'};
groups=groups.filter(g=>!(starters[g.id]===g.name && g.count===0 && g.price===0));
groups=groups.map(g=>({...g,extra:!!g.extra,count:g.extra?1:g.count,kg:Number.isFinite(g.kg)&&g.kg>0?g.kg:null,price:g.kg?g.price:0,legacyBasketPrice:g.legacyBasketPrice??(g.kg?undefined:g.price)}));
const escape=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const weight=g=>g.count*(g.kg||0),amount=g=>Math.round(weight(g)*g.price*100)/100,total=()=>groups.reduce((n,g)=>n+Math.round(amount(g)*100),0)/100,count=()=>groups.reduce((n,g)=>n+g.count,0),num=n=>n.toLocaleString('th-TH',{maximumFractionDigits:3}),label=g=>g.extra?'เศษ '+(groups.filter(v=>v.extra).indexOf(g)+1):g.name;

let rates=[],activeRate=null;try{const stored=JSON.parse(localStorage.getItem('shrimp-rates-v1'));rates=Array.isArray(stored)?stored.filter(v=>Number.isFinite(v)&&v>=0&&v<=9999999):[...new Set(groups.map(g=>g.price).filter(v=>v>0))]}catch{}rates=[...new Set(rates)];
function saveRates(){try{localStorage.setItem('shrimp-rates-v1',JSON.stringify(rates))}catch{showError('ไม่สามารถบันทึกราคาบนอุปกรณ์นี้ได้')}}
function renderRates(){
$('rate-presets').innerHTML=rates.map(r=>`<button class="rate-chip ${r===activeRate?'active':''}" data-preset="${r}" aria-pressed="${r===activeRate}">${money(r)}/กก.</button>`).join('')||'<p class="rate-empty">เพิ่มราคาที่ใช้บ่อย แล้วแตะเลือกใช้กับแต่ละกลุ่ม</p>';
$('apply-rate-all').hidden=activeRate===null||!groups.length;$('apply-rate-all').textContent='ใช้ '+money(activeRate||0)+'/กก. กับทุกรายการ';
$('saved-rates').innerHTML=rates.map(r=>`<div class="saved-rate"><span>${money(r)}/กก.</span><button type="button" data-remove-rate="${r}" aria-label="ลบราคา ${r}">×</button></div>`).join('');}
$('manage-rates').onclick=()=>{renderRates();$('rates-dialog').showModal()};$('close-rates').onclick=()=>$('rates-dialog').close();
$('rate-form').onsubmit=e=>{e.preventDefault();const n=Number($('new-rate').value);if(!Number.isFinite(n)||n<0||n>9999999)return;const r=Math.round(n*100)/100;if(!rates.includes(r))rates.push(r);activeRate=r;saveRates();render();$('new-rate').value=''};
$('saved-rates').onclick=e=>{const b=e.target.closest('[data-remove-rate]');if(!b)return;const r=Number(b.dataset.removeRate);rates=rates.filter(v=>v!==r);if(activeRate===r)activeRate=null;saveRates();render()};
$('rate-presets').onclick=e=>{const b=e.target.closest('[data-preset]');if(b){activeRate=Number(b.dataset.preset);renderRates()}};
$('apply-rate-all').onclick=()=>{if(activeRate===null)return;groups.forEach(g=>g.price=activeRate);save();render()};
function showError(t){$('error-message').textContent=t;$('error-message').hidden=false}
function save(){try{localStorage.setItem(key,JSON.stringify(groups))}catch{showError('Storage unavailable. Keep this page open and export your report.')}}
function totals(){$('total-price').textContent=money(total());$('price-count').textContent=count().toLocaleString()+' ตะกร้า';$('priced-groups').textContent=num(groups.reduce((n,g)=>n+weight(g),0))+' กก.';}
function render(){totals();renderRates();
const row=g=>`<article class="group-row ${g.id===selectedId?'selected':''}"><button class="group-select" ${g.extra?'data-edit':'data-select'}="${g.id}" aria-label="${g.extra?'แก้ไข':'เลือก'} ${escape(label(g))}">${g.extra?'':'<span class="radio-dot"></span>'}<img class="row-icon ${g.extra?'extra-icon':'basket-row-icon'}" src="${g.extra?'assets/shrimp-extra-tray.png':'assets/shrimp-basket.png?v=2'}" alt="" aria-hidden="true"><span class="group-name">${escape(label(g))}<small style="display:block;font-weight:400;color:#586985;margin-top:4px">${g.kg?num(g.kg)+' กก./ตะกร้า':'ระบุน้ำหนักในแก้ไข'}</small></span><span class="group-quantity">${g.count}<small>ตะกร้า</small></span></button><div class="row-tools">${g.extra?'':`<button data-minus="${g.id}" aria-label="ลด ${escape(label(g))}">−</button>`}<button data-edit="${g.id}" aria-label="แก้ไข ${escape(label(g))}">แก้ไข</button></div></article>`;
$('cards').innerHTML=groups.filter(g=>!g.extra).map(row).join('')||'<p class="empty">เพิ่มกลุ่มกุ้งเพื่อเริ่มนับ</p>';
$('extras').innerHTML=groups.filter(g=>g.extra).map(row).join('');
$('count-button').disabled=!groups.some(g=>g.id===selectedId&&!g.extra);
$('prices').innerHTML=groups.map(g=>`<div class="pricing-row"><div class="pricing-top"><div><strong class="pricing-name"><img class="price-item-icon ${g.extra?'extra-icon':''}" src="${g.extra?'assets/shrimp-extra-tray.png':'assets/shrimp-basket.png?v=2'}" alt="" aria-hidden="true"><span>${escape(label(g))}</span></strong><small>${g.count} ตะกร้า × ${g.kg?num(g.kg):'—'} กก. = ${num(weight(g))} กก.</small>${g.kg?'':`<button class="text-button" data-weight="${g.id}">ระบุน้ำหนัก</button>`}</div><label class="price-input"><span>฿</span><input aria-label="บาทต่อกก. ${escape(label(g))}" type="number" min="0" max="9999999" step="0.01" inputmode="decimal" data-price="${g.id}" value="${g.price||''}" placeholder="0.00" ${g.kg?'':'disabled'}></label></div><div class="rate-chips row-rates">${rates.map(r=>`<button class="rate-chip ${r===g.price?'active':''}" data-group-rate="${g.id}" data-rate="${r}" aria-label="ใช้ราคา ${r} บาทต่อกก. สำหรับ ${escape(label(g))}" ${g.kg?'':'disabled'}>${money(r)}</button>`).join('')}</div><div class="subtotal"><span>รวม (บาท)</span><b id="sub-${g.id}">${money(amount(g))}</b></div></div>`).join('')||'<p class="empty">เพิ่มกลุ่มกุ้งก่อนคำนวณราคา</p>'}
function change(id,delta){const g=groups.find(g=>g.id===id);if(!g||g.extra||g.count+delta<0||g.count+delta>9999999)return;g.count+=delta;save();render();if(navigator.vibrate)navigator.vibrate(8)}
const groupClick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.select){const rect=b.getBoundingClientRect();selectedId=b.dataset.select;render();burstShrimp(rect,true);}if(b.dataset.minus)change(b.dataset.minus,-1);if(b.dataset.edit)edit(b.dataset.edit)};
$('cards').onclick=groupClick;$('extras').onclick=groupClick;
let countButtonAnimation=null;
function pressCountButton(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const face=$('count-button-face');
  if(!face.animate)return;
  countButtonAnimation?.cancel();
  countButtonAnimation=face.animate([
    {transform:'translateY(0)'},
    {transform:'translateY(-6px)'}
  ],{duration:150,easing:'ease-out'});
}
$('count-button').addEventListener('pointerdown',()=>countButtonAnimation?.cancel());
$('count-button').addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')countButtonAnimation?.cancel()});
function burstShrimp(origin=$('count-button'),small=false){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const rect=origin.getBoundingClientRect?origin.getBoundingClientRect():origin;for(let i=0;i<3;i++){const img=document.createElement('img');img.src='assets/purin-shrimp-full.png';img.alt='';img.className='shrimp-particle'+(small?' card-particle':'');img.style.left=rect.left+rect.width*(.35+Math.random()*.3)+'px';img.style.top=rect.top+rect.height*.3+'px';img.style.setProperty('--dx',(i-1)*28+'px');img.style.setProperty('--dy',(-65-Math.random()*65)+'px');img.style.setProperty('--rot',((i-1)*18)+'deg');document.body.append(img);img.addEventListener('animationend',()=>img.remove(),{once:true});setTimeout(()=>img.remove(),1000)}}
$('count-button').onclick=()=>{if(selectedId&&!$('count-button').disabled){change(selectedId,1);const quantity=document.querySelector('.group-row.selected .group-quantity');if(quantity)quantity.classList.add('count-pop');pressCountButton();burstShrimp()}};
function edit(id=null,extra=false){editing=id;const g=groups.find(g=>g.id===id);editingExtra=g?g.extra:extra;
$('editor-title').textContent=editingExtra?(g?'แก้ไขเศษ':'เพิ่มเศษ'):(g?'แก้ไขกลุ่มกุ้ง':'เพิ่มกลุ่มกุ้ง');
$('name-field').hidden=editingExtra;$('name').disabled=editingExtra;$('name').value=g?.name||'';$('name').setCustomValidity('');
$('kg').value=g?.kg||'';$('initial-count').value=g?.count||0;$('count-field').hidden=!g||editingExtra;$('initial-count').disabled=!g||editingExtra;$('delete-confirm').hidden=true;$('delete-group').hidden=!g;$('editor').showModal()}
$('add').onclick=()=>edit();$('add-extra').onclick=()=>edit(null,true);$('cancel').onclick=()=>$('editor').close();
$('group-form').onsubmit=e=>{e.preventDefault();const name=editingExtra?'เศษ':$('name').value.trim(),kg=Number($('kg').value),n=editingExtra?1:editing?Number($('initial-count').value):0;
if(!name){$('name').setCustomValidity('กรุณาระบุชื่อกลุ่ม');$('name').reportValidity();return}if(!Number.isFinite(kg)||kg<=0||kg>99999||!Number.isInteger(n)||n<0||n>9999999)return;
let createdId=null;const g=groups.find(g=>g.id===editing);if(g){g.name=name;g.kg=kg;g.count=n}else{const item={id:crypto.randomUUID?.()||'g-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),name,kg,count:n,price:0,extra:editingExtra};groups.push(item);createdId=item.id;if(!editingExtra)selectedId=item.id}save();render();$('editor').close();if(createdId)requestAnimationFrame(()=>{const row=[...document.querySelectorAll('.group-select')].find(b=>(b.dataset.select||b.dataset.edit)===createdId);if(row){row.scrollIntoView({block:'nearest'});burstShrimp(row,true)}})};
$('name').oninput=()=>$('name').setCustomValidity('');$('delete-group').onclick=()=>{$('delete-confirm').hidden=false;$('delete-group').hidden=true};$('keep-group').onclick=()=>{$('delete-confirm').hidden=true;$('delete-group').hidden=false};$('confirm-delete').onclick=()=>{if(!editing)return;groups=groups.filter(g=>g.id!==editing);if(selectedId===editing)selectedId=null;save();render();$('editor').close();editing=null};
$('prices').onclick=e=>{const b=e.target.closest('[data-weight]');if(b)edit(b.dataset.weight);const rate=e.target.closest('[data-group-rate]');if(rate){const g=groups.find(v=>v.id===rate.dataset.groupRate);if(g&&g.kg){g.price=Number(rate.dataset.rate);save();render()}}};
$('prices').oninput=e=>{const id=e.target.dataset.price;if(!id)return;const n=Number(e.target.value);if(!Number.isFinite(n)||n<0||n>9999999){e.target.setCustomValidity('Enter a price from 0 to 9,999,999.');e.target.reportValidity();return}e.target.setCustomValidity('');const g=groups.find(g=>g.id===id);g.price=Math.round(n*100)/100;save();totals();$('sub-'+id).textContent=money(amount(g));e.target.closest('.pricing-row').querySelectorAll('[data-rate]').forEach(b=>b.classList.toggle('active',Number(b.dataset.rate)===g.price))};
function tab(which){$('page-title').textContent='เว็ปนับกุ้ง';$('count-dock').hidden=which!=='count';$('app').classList.toggle('counting-view',which==='count');$('count-page').hidden=which!=='count';$('price-page').hidden=which!=='price';for(const t of ['count','price']){$(t+'-tab').classList.toggle('active',t===which);$(t+'-tab').setAttribute('aria-selected',String(t===which))}render();window.scrollTo(0,0)}$('count-tab').onclick=()=>tab('count');$('price-tab').onclick=()=>tab('price');
const reportLogo=new Image();reportLogo.src='assets/purin-shrimp-full.png';
function reportCanvas(rows,page,pages){
const c=document.createElement('canvas');c.width=1200;c.height=1697;const x=c.getContext('2d');x.fillStyle='white';x.fillRect(0,0,1200,1697);
// Position text ourselves: some mobile canvas implementations misalign Thai text.
const text=(t,px,py,size=28,bold=false,align='left',color='#3B2754',maxWidth=1070)=>{
 t=String(t);x.save();x.textAlign='left';x.direction='ltr';x.fillStyle=color;
 const font=()=>{x.font=(bold?'700 ':'400 ')+size+'px ReportThai'};font();
 while(x.measureText(t).width>maxWidth&&size>12){size--;font()}
 const width=Math.min(x.measureText(t).width,maxWidth),left=align==='right'?px-width:px;
 const safeLeft=Math.max(65,Math.min(left,1135-width));x.fillText(t,safeLeft,py,maxWidth);x.restore();
};
if(reportLogo.complete&&reportLogo.naturalWidth){x.imageSmoothingEnabled=false;x.drawImage(reportLogo,1030,50,105,105);}
text('สรุปรายการกุ้ง',65,100,44,true);text(new Date().toLocaleString('th-TH',{dateStyle:'long',timeStyle:'short'}),65,150,22,false,'left','#675879');
x.fillStyle='#A78BFA';x.fillRect(65,187,1070,4);
x.fillStyle='#eee7ff';x.fillRect(490,205,160,78);const cols=[65,475,635,800,965,1135];['รายการ','จำนวน','น้ำหนักต่อ','น้ำหนักรวม','ราคา','จำนวนเงิน'].forEach((t,i)=>text(t,cols[i],240,25,true,i?'right':'left','#3B2754',i?145:340));['','ตะกร้า','ตะกร้า (กก.)','(กก.)','(บาท/กก.)','(บาท)'].forEach((t,i)=>text(t,cols[i],274,22,false,i?'right':'left','#675879',i?145:340));
rows.forEach((g,i)=>{const y=320+i*75;x.fillStyle=i%2?'#fff':'#FAF7FF';x.fillRect(50,y-38,1100,72);x.fillStyle='#eee7ff';x.fillRect(490,y-38,160,72);let name=label(g);x.font='700 28px ReportThai';while(x.measureText(name).width>340)name=name.slice(0,-2)+'…';text(name,65,y,28,true,'left','#3B2754',340);[num(g.count),num(g.kg),num(weight(g)),g.price.toFixed(2),amount(g).toLocaleString('th-TH',{minimumFractionDigits:2,maximumFractionDigits:2})].forEach((v,j)=>text(v,cols[j+1],y,j===1?29:27,j===1,'right',j===1?'#3B2754':'#3B2754',145))});
if(page===pages){const top=Math.max(490,350+rows.length*75);x.fillStyle='#eee7ff';x.fillRect(50,top,1100,260);text('รวมทั้งหมด',80,top+55,30,true);text(num(count())+' ตะกร้า  ·  '+num(groups.reduce((n,g)=>n+weight(g),0))+' กก.',80,top+110,27);const totalKg=groups.reduce((n,g)=>n+weight(g),0);text('ราคาเฉลี่ยต่อกก.  '+(totalKg>0?(total()/totalKg).toLocaleString('th-TH',{minimumFractionDigits:2,maximumFractionDigits:2})+' บาท/กก.':'—'),80,top+155,27);text(total().toLocaleString('th-TH',{minimumFractionDigits:2,maximumFractionDigits:2})+' บาท',1120,top+225,46,true,'right')}
text('ยอดรวม = จำนวนตะกร้า × กก.ต่อตะกร้า × ราคาต่อกก.',65,1610,21,false,'left','#675879');text('เศษคิดเป็น 1 ตะกร้าตามน้ำหนักที่ระบุ',65,1645,20,false,'left','#675879');text('หน้า '+page+' / '+pages,1135,1645,20,false,'right','#675879');return c}
let reportFile=null,reportUrl=null;
function clearReport(){if(reportUrl)URL.revokeObjectURL(reportUrl);reportUrl=null;reportFile=null;$('report-previews').replaceChildren();$('report-actions').hidden=true;$('share-report').hidden=true;$('download-report').removeAttribute('href');$('open-report').removeAttribute('href')}
$('close-report').onclick=()=>$('report-dialog').close();$('report-dialog').addEventListener('close',clearReport);
$('share-report').onclick=async()=>{if(!reportFile)return;try{await navigator.share({files:[reportFile],title:'รายงานกุ้ง'})}catch(e){if(e.name!=='AbortError')$('report-status').textContent='ไม่สามารถแชร์ได้ กรุณากดดาวน์โหลดหรือเปิดไฟล์ หรือเปิดเว็บไซต์นี้ใน Safari'}};
function pdfBlob(canvases){const enc=new TextEncoder(),parts=[],offsets=[0];let len=0;const push=b=>{if(typeof b==='string')b=enc.encode(b);parts.push(b);len+=b.length};const obj=(id,content)=>{offsets[id]=len;push(id+' 0 obj\n');push(content);push('\nendobj\n')};push('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,`<< /Type /Pages /Count ${canvases.length} /Kids [${canvases.map((_,i)=>(3+i*3)+' 0 R').join(' ')}] >>`);canvases.forEach((c,i)=>{const id=3+i*3;obj(id,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im ${id+2} 0 R >> >> /Contents ${id+1} 0 R >>`);const content='q 595.28 0 0 841.89 0 0 cm /Im Do Q';obj(id+1,`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);const raw=atob(c.toDataURL('image/jpeg',.92).split(',')[1]),bytes=Uint8Array.from(raw,ch=>ch.charCodeAt(0));offsets[id+2]=len;push(`${id+2} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`);push(bytes);push('\nendstream\nendobj\n')});const start=len;push(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);for(let i=1;i<offsets.length;i++)push(String(offsets[i]).padStart(10,'0')+' 00000 n \n');push(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF`);return new Blob(parts,{type:'application/pdf'})}
async function exportReport(kind){
  if(!groups.length){showError('กรุณาเพิ่มกลุ่มกุ้งก่อน');return}if(groups.some(g=>!g.kg)){showError('กรุณาระบุ กก.ต่อตะกร้า ให้ครบทุกรายการ');return}
  const invalid=[...$('prices').querySelectorAll('input')].find(i=>!i.checkValidity());if(invalid){invalid.reportValidity();return}
  clearReport();$('report-title').textContent='รายงาน '+kind.toUpperCase();$('report-status').textContent='กำลังสร้างรายงาน…';$('report-dialog').showModal();
  const btn=$(kind);btn.disabled=true;
  try{
    await Promise.all([document.fonts.load('400 28px ReportThai','สรุปรายการกุ้ง'),document.fonts.load('700 44px ReportThai','สรุปรายการกุ้ง')]);await document.fonts.ready;await reportLogo.decode().catch(()=>{});
    const pages=Math.max(1,Math.ceil(groups.length/12)),canvases=Array.from({length:pages},(_,i)=>reportCanvas(groups.slice(i*12,i*12+12),i+1,pages));
    const name='shrimp-report-'+new Date().toISOString().slice(0,10)+'.'+kind;let blob;
    if(kind==='pdf')blob=pdfBlob(canvases);
    else{
      // Keep the image below iPhone canvas memory limits; PDF supports larger reports.
      if(pages>6)throw Error('รายการเกิน 72 กลุ่ม กรุณาลดจำนวนรายการก่อนส่งออก');
      const merged=document.createElement('canvas');merged.width=1200;merged.height=1697*pages;
      const ctx=merged.getContext('2d');if(!ctx)throw Error('ไม่สามารถสร้างรูปได้ กรุณาลองอีกครั้ง');
      canvases.forEach((c,i)=>ctx.drawImage(c,0,1697*i));
      blob=await new Promise(r=>merged.toBlob(r,'image/png'));merged.width=0;merged.height=0;
      if(!blob)throw Error('ไม่สามารถสร้างรูปได้ กรุณาลองอีกครั้ง');
    }
    if(!$('report-dialog').open)return;
    reportFile=new File([blob],name,{type:blob.type});reportUrl=URL.createObjectURL(reportFile);
    const download=$('download-report');download.href=reportUrl;download.download=name;$('open-report').href=reportUrl;
    const previews=kind==='png'?[reportUrl]:canvases.map(c=>c.toDataURL('image/jpeg',.8));
    previews.forEach((url,i)=>{const img=document.createElement('img');img.src=url;img.alt='ตัวอย่างรายงาน หน้า '+(i+1);$('report-previews').append(img)});
    $('share-report').hidden=!(navigator.share&&navigator.canShare&&navigator.canShare({files:[reportFile]}));
    $('report-status').textContent='';$('report-actions').hidden=false;
    canvases.forEach(c=>{c.width=0;c.height=0});
  }catch(e){$('report-status').textContent=e.message||'ส่งออกไม่สำเร็จ กรุณาลองอีกครั้ง'}finally{btn.disabled=false}
}
$('png').onclick=()=>exportReport('png');render();

// Draw a small two-tone bitmap and double each pixel for true square lettering.
async function drawPixelTitle(){
  try{
    await document.fonts.load('700 16px ReportThai','เว็ปนับกุ้ง');
    const canvas=$('pixel-title'),ctx=canvas.getContext('2d');if(!ctx)return;
    const label='เว็ปนับกุ้ง';ctx.font='700 16px ReportThai';
    const width=Math.ceil(ctx.measureText(label).width)+6;
    canvas.width=width;canvas.height=26;
    ctx.font='700 16px ReportThai';ctx.textBaseline='alphabetic';
    ctx.fillStyle='#6B4CB2';ctx.fillText(label,3,21);
    ctx.fillStyle='#FFFFFF';ctx.fillText(label,2,20);
    const image=ctx.getImageData(0,0,width,26),pixels=image.data;
    for(let i=0;i<pixels.length;i+=4){
      const visible=pixels[i+3]>=115;
      const white=pixels[i]+pixels[i+1]+pixels[i+2]>630;
      pixels[i]=white?255:107;pixels[i+1]=white?255:76;pixels[i+2]=white?255:178;
      pixels[i+3]=visible?255:0;
    }
    ctx.putImageData(image,0,0);
    canvas.style.width=width*2+'px';canvas.style.height='52px';
    canvas.hidden=false;$('page-title').classList.add('pixel-accessible');
  }catch{}
}
drawPixelTitle();
