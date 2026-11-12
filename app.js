const $=id=>document.getElementById(id),key='shrimp-tally-v1',money=n=>'฿'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});let groups=[],editing=null,selectedId=null,editingExtra=false;
try{const v=JSON.parse(localStorage.getItem(key));if(Array.isArray(v)&&v.every(g=>typeof g.name==='string'&&typeof g.id==='string'&&Number.isInteger(g.count)&&g.count>=0&&Number.isFinite(g.price)&&g.price>=0))groups=v;}catch{}
// Remove only untouched starter groups from the original version.
const starters={river:'River prawn',tiger:'Tiger shrimp',white:'White shrimp'};
groups=groups.filter(g=>!(starters[g.id]===g.name && g.count===0 && g.price===0));
groups=groups.map(g=>({...g,extra:!!g.extra,count:g.extra?1:g.count,kg:Number.isFinite(g.kg)&&g.kg>0?g.kg:null,price:g.kg?g.price:0,legacyBasketPrice:g.legacyBasketPrice??(g.kg?undefined:g.price)}));
const escape=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const weight=g=>g.count*(g.kg||0),amount=g=>Math.round(weight(g)*g.price*100)/100,total=()=>groups.reduce((n,g)=>n+Math.round(amount(g)*100),0)/100,count=()=>groups.reduce((n,g)=>n+g.count,0),num=n=>n.toLocaleString('th-TH',{maximumFractionDigits:3}),label=g=>g.extra&&g.name==='เศษ'?'เศษ '+(groups.filter(v=>v.extra).indexOf(g)+1):g.name;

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
const row=g=>`<article class="group-row ${g.id===selectedId?'selected':''}"><button class="group-select" ${g.extra?'data-edit':'data-select'}="${g.id}" aria-label="${g.extra?'แก้ไข':'เลือก'} ${escape(label(g))}">${g.extra?'':'<span class="radio-dot"></span>'}<span class="group-name">${escape(label(g))}<small style="display:block;font-weight:400;color:#7c8980;margin-top:4px">${g.kg?num(g.kg)+(g.extra?' กก.':' กก./ตะกร้า'):'ระบุน้ำหนักในแก้ไข'}</small></span>${g.extra?'':`<span class="group-quantity">${g.count}<small>ตะกร้า</small></span>`}</button><div class="row-tools">${g.extra?'':`<button data-minus="${g.id}" aria-label="ลด ${escape(label(g))}">−</button>`}<button data-edit="${g.id}" aria-label="แก้ไข ${escape(label(g))}">แก้ไข</button>${g.extra?`<button data-remove-extra="${g.id}" aria-label="ลบ ${escape(label(g))}">ลบ</button>`:''}</div></article>`;
$('cards').innerHTML=groups.filter(g=>!g.extra).map(row).join('')||'<p class="empty">เพิ่มกลุ่มกุ้งเพื่อเริ่มนับ</p>';
$('extras').innerHTML=groups.filter(g=>g.extra).map(row).join('');
$('count-button').disabled=!groups.some(g=>g.id===selectedId&&!g.extra);
$('prices').innerHTML=groups.map(g=>`<div class="pricing-row"><div class="pricing-top"><div><strong>${escape(label(g))}</strong><small>${g.count} ตะกร้า × ${g.kg?num(g.kg):'—'} กก. = ${num(weight(g))} กก.</small>${g.kg?'':`<button class="text-button" data-weight="${g.id}">ระบุน้ำหนัก</button>`}</div><label class="price-input"><span>฿</span><input aria-label="บาทต่อกก. ${escape(label(g))}" type="number" min="0" max="9999999" step="0.01" inputmode="decimal" data-price="${g.id}" value="${g.price||''}" placeholder="0.00" ${g.kg?'':'disabled'}></label></div><div class="rate-chips row-rates">${rates.map(r=>`<button class="rate-chip ${r===g.price?'active':''}" data-group-rate="${g.id}" data-rate="${r}" aria-label="ใช้ราคา ${r} บาทต่อกก. สำหรับ ${escape(label(g))}" ${g.kg?'':'disabled'}>${money(r)}</button>`).join('')}</div><div class="subtotal"><span>รวม (บาท)</span><b id="sub-${g.id}">${money(amount(g))}</b></div></div>`).join('')||'<p class="empty">เพิ่มกลุ่มกุ้งก่อนคำนวณราคา</p>'}
function change(id,delta){const g=groups.find(g=>g.id===id);if(!g||g.extra||g.count+delta<0||g.count+delta>9999999)return;g.count+=delta;save();render();if(navigator.vibrate)navigator.vibrate(8)}
const groupClick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.select){selectedId=b.dataset.select;render();}if(b.dataset.minus)change(b.dataset.minus,-1);if(b.dataset.edit)edit(b.dataset.edit);
if(b.dataset.removeExtra){const g=groups.find(g=>g.extra&&g.id===b.dataset.removeExtra);if(g&&window.confirm('ลบ “'+label(g)+'” หรือไม่?'))removeGroup(g.id)}};
$('cards').onclick=groupClick;$('extras').onclick=groupClick;
$('count-button').onclick=()=>{if(selectedId)change(selectedId,1)};
function edit(id=null,extra=false){editing=id;const g=groups.find(g=>g.id===id);editingExtra=g?g.extra:extra;
$('editor-title').textContent=editingExtra?(g?'แก้ไขเศษ':'เพิ่มเศษ'):(g?'แก้ไขกลุ่มกุ้ง':'เพิ่มกลุ่มกุ้ง');
$('name-label').textContent=editingExtra?'ชื่อเศษ (ไม่บังคับ)':'ชื่อกลุ่มกุ้ง';
$('name').required=!editingExtra;$('name').placeholder=editingExtra?'เช่น เศษกุ้งขาว':'เช่น กุ้งก้ามกราม';
$('name').value=g?(editingExtra&&g.name==='เศษ'?'':g.name):'';
$('kg-label').textContent=editingExtra?'น้ำหนักเศษ (กก.)':'ตะกร้าละกี่กิโลกรัม';$('name').setCustomValidity('');
$('kg').value=g?.kg||'';$('initial-count').value=g?.count||0;$('count-field').hidden=!g||editingExtra;$('initial-count').disabled=!g||editingExtra;$('delete-confirm').hidden=true;$('delete-group').hidden=!g;$('editor').showModal();if(editingExtra&&!g)$('kg').focus()}
$('add').onclick=()=>edit();$('add-extra').onclick=()=>edit(null,true);$('cancel').onclick=()=>$('editor').close();
$('group-form').onsubmit=e=>{e.preventDefault();const name=$('name').value.trim()||(editingExtra?'เศษ':''),kg=Number($('kg').value),n=editingExtra?1:editing?Number($('initial-count').value):0;
if(!name){$('name').setCustomValidity('กรุณาระบุชื่อกลุ่ม');$('name').reportValidity();return}if(!Number.isFinite(kg)||kg<=0||kg>99999||!Number.isInteger(n)||n<0||n>9999999)return;
const g=groups.find(g=>g.id===editing);if(g){g.name=name;g.kg=kg;g.count=n}else{const item={id:crypto.randomUUID?.()||'g-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),name,kg,count:n,price:0,extra:editingExtra};groups.push(item);if(!editingExtra)selectedId=item.id}save();render();$('editor').close()};
$('name').oninput=()=>$('name').setCustomValidity('');$('delete-group').onclick=()=>{$('delete-confirm').hidden=false;$('delete-group').hidden=true};$('keep-group').onclick=()=>{$('delete-confirm').hidden=true;$('delete-group').hidden=false};function removeGroup(id){groups=groups.filter(g=>g.id!==id);if(selectedId===id)selectedId=null;save();render()}
$('confirm-delete').onclick=()=>{if(!editing)return;removeGroup(editing);$('editor').close();editing=null};
$('prices').onclick=e=>{const b=e.target.closest('[data-weight]');if(b)edit(b.dataset.weight);const rate=e.target.closest('[data-group-rate]');if(rate){const g=groups.find(v=>v.id===rate.dataset.groupRate);if(g&&g.kg){g.price=Number(rate.dataset.rate);save();render()}}};
$('prices').oninput=e=>{const id=e.target.dataset.price;if(!id)return;const n=Number(e.target.value);if(!Number.isFinite(n)||n<0||n>9999999){e.target.setCustomValidity('Enter a price from 0 to 9,999,999.');e.target.reportValidity();return}e.target.setCustomValidity('');const g=groups.find(g=>g.id===id);g.price=Math.round(n*100)/100;save();totals();$('sub-'+id).textContent=money(amount(g));e.target.closest('.pricing-row').querySelectorAll('[data-rate]').forEach(b=>b.classList.toggle('active',Number(b.dataset.rate)===g.price))};
function tab(which){$('page-title').textContent=which==='count'?'นับกุ้ง':'คำนวณราคากุ้ง';$('count-dock').hidden=which!=='count';$('app').classList.toggle('counting-view',which==='count');$('count-page').hidden=which!=='count';$('price-page').hidden=which!=='price';for(const t of ['count','price']){$(t+'-tab').classList.toggle('active',t===which);$(t+'-tab').setAttribute('aria-selected',String(t===which))}render();window.scrollTo(0,0)}$('count-tab').onclick=()=>tab('count');$('price-tab').onclick=()=>tab('price');
function reportCanvas(rows,page,pages){
const c=document.createElement('canvas');c.width=1200;c.height=1697;const x=c.getContext('2d');x.fillStyle='white';x.fillRect(0,0,1200,1697);
// Position text ourselves: some mobile canvas implementations misalign Thai text.
const text=(t,px,py,size=28,bold=false,align='left',color='#173c36',maxWidth=1070)=>{
 t=String(t);x.save();x.textAlign='left';x.direction='ltr';x.fillStyle=color;
 const font=()=>{x.font=(bold?'700 ':'400 ')+size+'px ReportThai, system-ui, sans-serif'};font();
 while(x.measureText(t).width>maxWidth&&size>12){size--;font()}
 const width=Math.min(x.measureText(t).width,maxWidth),left=align==='right'?px-width:px;
 const safeLeft=Math.max(65,Math.min(left,1135-width));x.fillText(t,safeLeft,py,maxWidth);x.restore();
};
text('สรุปรายการกุ้ง',65,100,44,true);text(new Date().toLocaleString('th-TH',{dateStyle:'long',timeStyle:'short'}),65,150,22,false,'left','#7c8980');
x.fillStyle='#135c49';x.fillRect(65,187,1070,3);
x.fillStyle='#e5efde';x.fillRect(490,205,160,78);const cols=[65,475,635,800,965,1135];['รายการ','จำนวน','น้ำหนักต่อ','น้ำหนักรวม','ราคา','จำนวนเงิน'].forEach((t,i)=>text(t,cols[i],240,25,true,i?'right':'left','#173c36',i?145:340));['','ตะกร้า','ตะกร้า (กก.)','(กก.)','(บาท/กก.)','(บาท)'].forEach((t,i)=>text(t,cols[i],274,22,false,i?'right':'left','#708076',i?145:340));
rows.forEach((g,i)=>{const y=320+i*75;x.fillStyle=i%2?'#fff':'#f4f7f1';x.fillRect(50,y-38,1100,72);x.fillStyle='#e5efde';x.fillRect(490,y-38,160,72);let name=label(g);x.font='700 28px ReportThai, system-ui, sans-serif';while(x.measureText(name).width>340)name=name.slice(0,-2)+'…';text(name,65,y,28,true,'left','#135c49',340);[num(g.count),num(g.kg),num(weight(g)),g.price.toFixed(2),amount(g).toLocaleString('th-TH',{minimumFractionDigits:2,maximumFractionDigits:2})].forEach((v,j)=>text(v,cols[j+1],y,j===1?29:27,j===1,'right',j===1?'#135c49':'#173c36',145))});
if(page===pages){const top=Math.max(490,350+rows.length*75);x.fillStyle='#edf3e8';x.fillRect(50,top,1100,260);text('รวมทั้งหมด',80,top+55,30,true);text(num(count())+' ตะกร้า  ·  '+num(groups.reduce((n,g)=>n+weight(g),0))+' กก.',80,top+110,27);const totalKg=groups.reduce((n,g)=>n+weight(g),0);text('ราคาเฉลี่ยต่อกก.  '+(totalKg>0?(total()/totalKg).toLocaleString('th-TH',{minimumFractionDigits:2,maximumFractionDigits:2})+' บาท/กก.':'—'),80,top+155,27);text(total().toLocaleString('th-TH',{minimumFractionDigits:2,maximumFractionDigits:2})+' บาท',1120,top+225,46,true,'right')}
text('ยอดรวม = จำนวนตะกร้า × กก.ต่อตะกร้า × ราคาต่อกก.',65,1610,21,false,'left','#7c8980');text('เศษคิดเป็น 1 ตะกร้าตามน้ำหนักที่ระบุ',65,1645,20,false,'left','#7c8980');text('หน้า '+page+' / '+pages,1135,1645,20,false,'right','#7c8980');return c}
let reportFile=null,reportUrl=null;
function clearReport(){if(reportUrl)URL.revokeObjectURL(reportUrl);reportUrl=null;reportFile=null;$('report-previews').replaceChildren();$('report-actions').hidden=true;$('share-report').hidden=true;$('download-report').removeAttribute('href');$('open-report').removeAttribute('href')}
$('close-report').onclick=()=>$('report-dialog').close();$('report-dialog').addEventListener('close',clearReport);
$('share-report').onclick=async()=>{if(!reportFile)return;try{await navigator.share({files:[reportFile],title:'รายงานกุ้ง'})}catch(e){if(e.name!=='AbortError')$('report-status').textContent='ไม่สามารถแชร์ได้ กรุณากดดาวน์โหลดหรือเปิดไฟล์ หรือเปิดเว็บไซต์นี้ใน Safari'}};
async function exportReport(){
  if(!groups.length){showError('กรุณาเพิ่มกลุ่มกุ้งก่อน');return}if(groups.some(g=>!g.kg)){showError('กรุณาระบุ กก.ต่อตะกร้า ให้ครบทุกรายการ');return}
  const invalid=[...$('prices').querySelectorAll('input')].find(i=>!i.checkValidity());if(invalid){invalid.reportValidity();return}
  clearReport();$('report-title').textContent='รายงาน PNG';$('report-status').textContent='กำลังสร้างรายงาน…';$('report-dialog').showModal();
  const btn=$('png');btn.disabled=true;
  try{
    // A missing report font should not prevent PNG generation.
    await Promise.allSettled([
      document.fonts.load('400 28px ReportThai', 'สรุปรายการกุ้ง'),
      document.fonts.load('700 44px ReportThai', 'สรุปรายการกุ้ง'),
    ]);
    // Limit PNG size for mobile browsers.
    if(groups.length>72)throw Error('รายงาน PNG รองรับสูงสุด 72 รายการ');
    const pages=Math.max(1,Math.ceil(groups.length/12)),canvases=Array.from({length:pages},(_,i)=>reportCanvas(groups.slice(i*12,i*12+12),i+1,pages));
    const name='shrimp-report-'+new Date().toISOString().slice(0,10)+'.png';
    const merged=document.createElement('canvas');merged.width=1200;merged.height=1697*pages;
    const ctx=merged.getContext('2d');if(!ctx)throw Error('ไม่สามารถสร้างรูปได้ กรุณาลองอีกครั้ง');
    canvases.forEach((c,i)=>ctx.drawImage(c,0,1697*i));
    const blob=await new Promise(r=>merged.toBlob(r,'image/png'));merged.width=0;merged.height=0;
    if(!blob)throw Error('ไม่สามารถสร้างรูปได้ กรุณาลองอีกครั้ง');
    if(!$('report-dialog').open)return;
    reportFile=new File([blob],name,{type:blob.type});reportUrl=URL.createObjectURL(reportFile);
    const download=$('download-report');download.href=reportUrl;download.download=name;$('open-report').href=reportUrl;
    const img=document.createElement('img');img.src=reportUrl;img.alt='ตัวอย่างรายงาน';$('report-previews').append(img);
    $('share-report').hidden=!(navigator.share&&navigator.canShare&&navigator.canShare({files:[reportFile]}));
    $('report-status').textContent='';$('report-actions').hidden=false;
    canvases.forEach(c=>{c.width=0;c.height=0});
  }catch(e){$('report-status').textContent=e.message||'ส่งออกไม่สำเร็จ กรุณาลองอีกครั้ง'}finally{btn.disabled=false}
}
$('png').onclick=exportReport;render();
