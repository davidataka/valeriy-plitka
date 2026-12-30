'use strict';
(function(){
  const form=$('#calc-form'), list=$('#extra-list'), materials=$('#materials');
  const error=$('#form-error'), picker=$('#picker'), search=$('#find-service');
  const numbers=new Intl.NumberFormat('ru-RU',{useGrouping:'always',maximumFractionDigits:2});
  const format=n=>numbers.format(n);
  const inputValue=n=>String(n).replace('.',',');
  const money=n=>format(n)+' ₽';
  const unit=item=>item.unit||'м²';
  const piece=item=>!['м²','пог. м'].includes(item.unit);
  const rate=item=>(item.from?'от ':'')+money(item.price)+(item.unit==='усл.'?'':' / '+unit(item));
  const box=id=>$('#add-'+id), amount=id=>$('#qty-'+id);
  const labels=[['tiles','Укладка плитки','tiles'],...RATES.groups];
  const chosen=()=>RATES.extras.filter(item=>box(item.id).checked);
  let mode='room', lastEstimate='', touched=false;

  function tileLabel(tile) {
    const sample=node('span','tile-icon '+tile.id);
    sample.setAttribute('aria-hidden','true');
    const info=node('span','tile-name',tile.name);
    info.append(node('small','',rate(tile)));
    return [sample,info];
  }
  for(const tile of RATES.tiles) {
    const row=node('label','tile-option'), radio=node('input');
    radio.type='radio';radio.name='tile';radio.value=tile.id;
    radio.defaultChecked=tile.id==='porcelain';
    row.append(...tileLabel(tile),radio);
    row.onclick=()=>{materials.open=false;materials.querySelector('summary').focus({preventScroll:true})};
    $('#options').append(row);
  }
  materials.addEventListener('keydown',e=>{
    if(e.key==='Escape'){materials.open=false;materials.querySelector('summary').focus()}
  });
  document.addEventListener('click',e=>{if(!materials.contains(e.target))materials.open=false});

  function toolButton(label,mark,action) {
    const b=node('button');
    b.type='button'; b.innerHTML=icon(mark); b.setAttribute('aria-label',label);
    b.title=label;b.onclick=action;return b;
  }
  function toggle(item,enabled) {
    box(item.id).checked=enabled;
    if(!enabled) amount(item.id).value=amount(item.id).defaultValue;
    if(enabled && item.id==='joint') box('grout').checked=false;
    if(enabled && item.id==='grout') box('joint').checked=false;
    touched=true;
    update();
  }
  function addToForm(item) {
    const row=node('div','extra-row'), field=node('div','quantity');
    const title=node('span','item-name',item.name);
    title.append(node('small','',rate(item)));
    const input=node('input');
    input.type='text';input.id='qty-'+item.id; input.maxLength=8;
    input.setAttribute('aria-label',item.name+', '+item.unit);
    input.inputMode=piece(item)?'numeric':'decimal';
    input.defaultValue=item.unit==='м²'?'':'1';
    input.autocomplete='off';
    const adjust=step=>{
      const value=Number((input.value||input.placeholder).replace(',','.'))||0;
      input.value=inputValue(Math.max(1,Math.min(10000,Math.round((value+step)*100)/100)));
      update();
    };
    if(piece(item)) {
      field.classList.add('stepper');
      field.append(toolButton('Уменьшить — '+item.name,'minus',()=>adjust(-1)),input,
        toolButton('Увеличить — '+item.name,'plus',()=>adjust(1)));
    } else {
      field.append(input,node('span','',item.unit));
    }
    const remove=toolButton('Убрать — '+item.name,'close',()=>{
      toggle(item,false);$('#pick-work').focus({preventScroll:true});
    });
    remove.classList.add('remove');
    row.append(title,field,remove);row.hidden=true;
    list.append(row);
  }

  function group(key,name,mark,target,expanded) {
    const detail=node('details'), summary=node('summary'), rows=node('div','service-rows');
    summary.innerHTML=icon(mark)+'<span>'+name+'</span><small></small>'+icon('down');
    detail.append(summary,rows);detail.open=expanded;detail.dataset.group=key;
    target.append(detail);
    return rows;
  }
  for(const [key,name,mark] of labels) {
    const rows=group(key,name,mark,$('#service-list'),key==='tiles');
    const items=key==='tiles'?RATES.tiles:RATES.extras.filter(item=>item.group===key);
    const choices=key==='tiles'?null:group(key,name,mark,$('#work-options'),key==='plumbing');
    for(const item of items) {
      if(choices) {
        const option=node('label','pick-item');
        const check=node('input');check.type='checkbox';check.id='add-'+item.id;
        check.onchange=()=>toggle(item,check.checked);
        option.append(check,node('span','',item.name),node('small','',rate(item)));
        choices.append(option);
        addToForm(item);
      }
      const row=node('div','rate-row'), price=node('span','',rate(item));
      const b=toolButton('Выбрать — '+item.name,'plus',()=>{
        if(key==='tiles') {
          form.elements.tile.value=item.id;
          changeMode(mode==='only'?'room':mode);
          $('#tile-block').scrollIntoView({block:'center'});
          materials.querySelector('summary').focus({preventScroll:true});
        } else {
          // A person opening the price list first has not requested a sample bathroom.
          if(!touched) changeMode('only');
          toggle(item,!box(item.id).checked);
        }
      });
      b.dataset.item=item.id;
      price.append(b);row.append(node('span','',item.name),price);rows.append(row);
    }
  }

  const compare=s=>s.toLowerCase().replaceAll('ё','е').trim();
  function filterWork() {
    const q=compare(search.value);
    let count=0;
    for(const detail of $$('#work-options details')){
      const groupMatch=compare(detail.querySelector('summary span').textContent).includes(q);
      const rows=[...detail.querySelectorAll('label')];
      const first=detail.dataset.group==='plumbing';
      const anyName=rows.some(row=>compare(row.querySelector('span').textContent).includes(q));
      for(const row of rows) {
        row.hidden=!(groupMatch && !anyName || compare(row.querySelector('span').textContent).includes(q));
        if(!row.hidden) count++;
      }
      detail.hidden=rows.every(r=>r.hidden);
      detail.open=!!q || first || !!detail.querySelector('input:checked');
    }
    $('#not-found').hidden=!!count;
    $('.picker-scroll').scrollTop=0;
  }
  search.oninput=filterWork;
  $('#pick-work').onclick=()=>{
    search.value='';filterWork();picker.showModal();$('.picker-scroll').scrollTop=0;
  };
  function changeMode(next,user=true) {
    mode=next;
    touched=user;
    $('#area-fields').hidden=mode!=='area';
    $('#room-fields').hidden=mode!=='room';
    $('#tile-block').hidden=mode==='only';
    $('#works-prompt').textContent=mode==='only'?'Что нужно сделать?':'Что ещё нужно сделать?';
    materials.open=false;
    $$('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    update();
  }
  $$('[data-mode]').forEach(b=>b.onclick=()=>changeMode(b.dataset.mode));
  form.addEventListener('reset',()=>{
    for(const item of RATES.extras)box(item.id).checked=false;
    requestAnimationFrame(()=>changeMode('room',false));
  });
  form.addEventListener('input',()=>{touched=true;update()});
  form.onsubmit=e=>e.preventDefault();
  // An isometric sketch follows the chosen surfaces and material.
  function diagram(budget,data) {
    const svg=$('#scheme');
    svg.toggleAttribute('hidden',!budget.tile);
    if(!budget.tile){svg.replaceChildren();return}
    const areaMode=data.mode==='area';
    const a=areaMode?3:budget.length, b=areaMode?3:budget.width, c=areaMode?0:budget.height;
    const scale=Math.min(153/((a+b)*.88),109/((a+b)*.42+c));
    const offsetX=85+(b-a)*.44*scale;
    const offsetY=64+(c-(a+b)*.42)*.5*scale;
    const point=(x,y,z)=>[offsetX+.88*scale*(x-y),offsetY+scale*(.42*(x+y)-z)];
    const p=(...args)=>point(...args).map(n=>n.toFixed(2)).join(',');
    let markup='';
    function plane(width,height,project,fill) {
      const corners=[[0,0],[width,0],[width,height],[0,height]].map(pair=>project(...pair)).join(' ');
      markup+='<polygon points="'+corners+'" fill="'+fill+'" stroke="#57766e" stroke-width="1.25"/>';
      const unit=budget.tile.module;
      let path='';
      for(let x=unit;x<width-.001;x+=unit*Math.max(1,Math.ceil(width/unit/10))) path+='M'+project(x,0)+'L'+project(x,height);
      for(let y=unit;y<height-.001;y+=unit*Math.max(1,Math.ceil(height/unit/10))) path+='M'+project(0,y)+'L'+project(width,y);
      markup+='<path d="'+path+'" stroke="#64877e" stroke-width=".58" stroke-opacity=".88" fill="none"/>';
    }
    if(!areaMode && data.walls) {
      plane(a,c,(x,y)=>p(x,0,y),'#dde9e3');
      plane(b,c,(x,y)=>p(0,x,y),'#f2f6f3');
    }
    if(areaMode||data.floor) plane(a,b,(x,y)=>p(x,y,0),'#cfdfd8');
    svg.innerHTML=markup;
  }
  function status() {
    const values={mode,material:form.elements.tile.value,work:{}};
    for(const id of ['length','height','width','area']) values[id]=$('#'+id).value;
    for(const id of ['walls','floor','door']) values[id]=$('#'+id).checked;
    $('#height').disabled=$('#door').disabled=!values.walls;
    const tile=RATES.tiles.find(t=>t.id===values.material);
    $('#current-tile').replaceChildren(...tileLabel(tile));
    for(const item of RATES.extras) {
      const field=amount(item.id), enabled=box(item.id).checked;
      field.closest('.extra-row').hidden=!enabled;
      if(enabled) values.work[item.id]=field.value;
      if(piece(item)) {
        const n=Number(field.value.replace(',','.'));
        field.parentElement.classList.toggle('wide',field.value.length>2);
        field.previousElementSibling.disabled=n<=1;
        field.nextElementSibling.disabled=n>=10000;
      }
    }
    for(const d of $$('#work-options details')){
      const count=d.querySelectorAll('input:checked').length;
      d.querySelector('summary small').textContent=count?String(count):'';
    }
    const n=Object.keys(values.work).length;
    $('#picked-info').textContent=n?n+' '+plural(n,['работа','работы','работ']):'Ничего не выбрано';
    for(const b of $$('[data-item]')){
      const selected=touched && ((mode!=='only'&&b.dataset.item===tile.id)||Object.hasOwn(values.work,b.dataset.item));
      if(b.getAttribute('aria-pressed')!==String(selected)){
        b.setAttribute('aria-pressed',String(selected));
        b.innerHTML=icon(selected?'check':'plus');
        const action=selected?'Убрать':'Добавить';
        b.title=(b.closest('details').dataset.group==='tiles'?'Выбрать':action)+' — '+b.closest('.rate-row').firstChild.textContent;
        b.setAttribute('aria-label',b.title);
      }
    }
    return values;
  }
  function displayTotal(text,canSend) {
    $('#sum').textContent=text;
    const howMany=chosen().length;
    if(canSend && howMany) {
      $('#picked-info').textContent=mode==='only'?howMany+' '+plural(howMany,['работа','работы','работ']):'Всего с укладкой';
      $('#pick-total').textContent=text;
    } else $('#pick-total').textContent='';
    $('#live-total strong').textContent=text;
    $('#rates-link b').textContent=text;
    $('#discuss').disabled=!canSend;
    $('#sum').classList.toggle('long',text.length>11);
    $('#live-total').classList.toggle('long',text.length>13);
    $('#discuss').hidden=!canSend;
    $('.total-row').hidden=!canSend;
    $('#rates-link').hidden=!canSend || !touched;
    updateDock();
  }
  function update() {
    const data=status();
    $('#wall-size').textContent=data.walls?'—':'';
    $('#floor-size').textContent=data.floor?'—':'';
    error.hidden=true;
    for(const el of $$('#calc-form [aria-invalid]')) {
      el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby');
    }
    $('#breakdown').replaceChildren();
    $('#scheme').setAttribute('hidden','');
    $('#total').hidden=false;
    const empty=data.mode==='only' && !chosen().length;
    $('#result-title').textContent=touched?'Ваш расчёт':'Пример расчёта';
    if(empty){
      $('#sum-area').textContent='Выберите работы из списка.';
      $('#cost-hint').textContent='';
      displayTotal('—',false);
      return;
    }
    let result;
    try{result=priceProject(data,RATES)}
    catch(e){
      if(e.field) {
        const bad=$('#'+e.field);
        bad.setAttribute('aria-invalid','true');
        bad.setAttribute('aria-describedby','form-error');
      }
      error.textContent=e.message;error.hidden=false;
      $('#sum-area').textContent='Проверьте данные в форме.';
      $('#cost-hint').textContent='';
      displayTotal('—',false);
      return;
    }
    if(mode==='room') {
      if(data.walls) $('#wall-size').textContent=format(result.wall)+' м²';
      if(data.floor) $('#floor-size').textContent=format(result.floor)+' м²';
    }
    const areaText=format(result.area)+' м²';
    const total=(result.from?'от ':'')+money(result.total);
    if(result.tile){
      const sizeLabel=result.tile.name.replace('60 × 120 см','60 × 120 см').replace('120 см','120 см');
      $('#sum-area').replaceChildren(node('span','',sizeLabel),node('span','',areaText));
    }else $('#sum-area').textContent='Без укладки плитки';
    $('#cost-hint').textContent=result.from?'Для позиций с пометкой «от» указана начальная цена. Материалы считаются отдельно.':'Это примерная цена за работу. Материалы в неё не входят.';
    for(const item of RATES.extras.filter(t=>t.unit==='м²')){
      amount(item.id).placeholder=inputValue(defaultAmount(item,{...result,mode}));
    }
    const lines=['Здравствуйте, Валерий! Хочу обсудить с вами работу.',''];
    if(mode==='room') {
      lines.push('Ванная '+format(result.length)+' × '+format(result.width)+' м'+(data.walls?', высота '+format(result.height)+' м'+(data.door?', без двери 1,6 м²':''):'')+'.');
    }
    if(result.tile) lines.push(result.tile.name+', всего '+areaText+'.','');
    for(const line of result.lines) {
      const row=node('div','b-line');
      const info=node('span','',line.name);
      const detail=format(line.quantity)+(line.unit==='вызов'?' '+plural(line.quantity,['вызов','вызова','вызовов']):line.unit==='усл.'?'':' '+line.unit)+' × '+money(line.price);
      const cost=(line.from?'от ':'')+money(line.cost);
      const single=line.quantity===1 && !['м²','пог. м'].includes(line.unit);
      if(!single)info.append(node('small','',detail));
      row.append(info,node('b','',cost));
      $('#breakdown').append(row);
      lines.push(line.name+' — '+(single?'':detail+' = ')+cost);
    }
    lines.push('','На сайте получилось '+total+' без материалов. Подскажите, вы сейчас берёте заказы? Могу прислать фото, чтобы уточнить цену.');
    lastEstimate=lines.join('\n');
    diagram(result,data);
    displayTotal(total,true);
  }
  $('#discuss').onclick=()=>{
    $('#estimate').value=lastEstimate;
    $('.copy-status').textContent='';
    $('#message').showModal();
  };
  $('#copy-estimate').onclick=async()=>{
    const field=$('#estimate');
    const content=field.value;
    let copied=false;
    try {await navigator.clipboard.writeText(content);copied=true}
    catch {
      field.focus();field.select();
      try {copied=document.execCommand('copy')}catch {}
    }
    $('.copy-status').textContent=copied?'Скопировано. Осталось вставить текст в чат на Авито.':'Текст выделен. Выберите «Копировать» в меню устройства.';
  };
  $('#estimate').oninput=()=>$('.copy-status').textContent='';
  update();
})();

