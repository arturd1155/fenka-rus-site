// Applied after the portrait and region data hook so existing cards and photos stay intact.
function enhanceRegionDirectory(html){
  const replace=(old,value)=>{if(!html.includes(old))throw Error('Missing regional directory markup: '+old.slice(0,70));html=html.replace(old,value);};
  replace(/<select aria-label="Федеральный округ">[\s\S]*?<\/select>/.exec(html)[0],'<select id="districtFilter" aria-label="Федеральный округ"></select>');
  replace('<div class="detail-description" id="detailDescription"></div>','<div class="detail-description" id="detailDescription"></div><section class="region-news" aria-labelledby="regionNewsTitle"><h3 id="regionNewsTitle">Новости региона</h3><div id="regionNewsList" aria-live="polite"></div><a class="region-news__all" href="/news/">Все новости ФЕНКА →</a></section>');
  replace('</head>',`<style>
  .region-contact a,.detail-field a,.region-news__all{color:#123f70;text-decoration:underline;text-underline-offset:3px;overflow-wrap:anywhere}
  .region-contact{display:block;margin-top:8px;font-size:13px;overflow-wrap:anywhere}.region-news{margin-top:32px;padding-top:24px;border-top:1px solid var(--line)}
  .region-news h3{margin:0 0 16px;font:26px/1.2 Georgia,serif;color:var(--blue)}.region-news__item{display:grid;grid-template-columns:104px minmax(0,1fr);gap:14px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line);color:var(--blue);text-decoration:none}.region-news__item img{width:104px;height:68px;object-fit:cover;border-radius:6px}.region-news__item small{display:block;color:#61778a;margin-bottom:5px;font-size:12px}.region-news__item strong{font-size:15px;line-height:1.35}.region-news__all{display:inline-block;margin-top:16px;font-size:14px}.region-news__item:hover strong{text-decoration:underline}.region-news__item:not(:has(img)){grid-template-columns:1fr}
  @media(max-width:600px){.region-news__item{grid-template-columns:84px minmax(0,1fr);gap:10px}.region-news__item img{width:84px;height:60px}.region-news__item strong{font-size:14px}}
  </style></head>`);
  const start=html.indexOf('function regionCard(r){');
  const end=html.indexOf('const detailDialog=',start);
  if(start<0||end<0)throw Error('Missing region navigation logic');
  html=html.slice(0,start)+String.raw`
    function safeText(value){return String(value??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')}
    function contactLinks(value,kind){
      const text=String(value||'').replace(kind==='phone'?/\([зЗ](?=\d{3}\))/g:/$^/g,'(3');
      if(kind==='email')return text.split(/([a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})/gi).map((part,i)=>i%2?'<a href="mailto:'+safeText(part)+'">'+safeText(part)+'</a>':safeText(part)).join('');
      let area='';
      return text.split(/([,;])/).map(part=>{
        const code=part.match(/\((\d{3,5})\)/);if(code)area=code[1];
        return part.split(/(\+?\d[\d ()-]*\d|\(\d{3,5}\)\s*[\d -]+\d)/g).map((piece,i)=>{
          if(i%2===0)return safeText(piece);
          let digits=piece.replace(/\D/g,'');
          if(digits.length===11&&/^[78]/.test(digits))digits='7'+digits.slice(1);
          else if(digits.length===10)digits='7'+digits;
          else if(area&&digits.length+area.length===10)digits='7'+area+digits;
          else return safeText(piece);
          return '<a href="tel:+'+digits+'">'+safeText(piece)+'</a>';
        }).join('');
      }).join('');
    }
    function regionCard(r){return '<article class="region-card"><strong>'+safeText(r.name)+'</strong><span>'+safeText(r.organization||'Региональное отделение')+'</span>'+leadershipCompact(r)+(r.phone?'<span class="region-contact">'+contactLinks(r.phone,'phone')+'</span>':'')+(r.email?'<span class="region-contact">'+contactLinks(r.email,'email')+'</span>':'')+'<button type="button" class="detail-open" data-detail="'+encodeURIComponent(r.name)+'">Полная карточка →</button></article>'}
    const districtFilter=document.querySelector('#districtFilter');
    districtFilter.innerHTML='<option value="">Все федеральные округа</option>'+districts.map((d,i)=>'<option value="'+i+'">'+safeText(d.name)+'</option>').join('');
    function showAllRegions(q=''){
      const term=q.trim().toLowerCase(),selected=activeDistrict===null?districts:[districts[activeDistrict]],found=selected.flatMap(d=>d.regions.filter(r=>d.name.toLowerCase().includes(term)||regionSearchText(r).toLowerCase().includes(term)));
      cards.innerHTML=found.map(regionCard).join('');empty.classList.toggle('show',!found.length);
    }
    function selectDistrict(index,scroll=true){
      activeDistrict=index;districtFilter.value=index===null?'':String(index);
      document.querySelectorAll('.district-zone').forEach(zone=>zone.setAttribute('aria-pressed',String(index!==null&&Number(zone.dataset.districtZone)===index)));
      search.placeholder=index===null&&!listMode?'Найти регион или округ…':'Найти регион…';
      if(index!==null){const d=districts[index];document.querySelector('#districtHint').textContent=d.name+' · '+d.regions.length+' отделений';document.querySelector('#cardTitle').textContent=d.name;document.querySelector('#cardText').textContent='Нажмите на карточку региона ниже, чтобы открыть полную информацию';document.querySelector('#cardCity').textContent='● '+d.regions.length+' региональных отделений';}
      render(search.value||'');if(scroll)document.querySelector('#directory').scrollIntoView({behavior:'smooth',block:'start'});
    }
    function render(q=''){
      const term=q.trim().toLowerCase();
      if(listMode||activeDistrict!==null||term){showAllRegions(q);return;}
      cards.innerHTML=districts.map((d,index)=>'<button class="region-card" data-district="'+index+'"><strong>'+safeText(d.name)+'</strong><span>'+d.regions.length+' отделений · Открыть округ →</span></button>').join('');
      cards.querySelectorAll('[data-district]').forEach(btn=>btn.onclick=()=>selectDistrict(Number(btn.dataset.district),false));empty.classList.toggle('show',false);
    }
    districtFilter.addEventListener('change',()=>selectDistrict(districtFilter.value===''?null:Number(districtFilter.value),false));
    search.addEventListener('input',e=>render(e.target.value));
    viewButtons.forEach(button=>button.addEventListener('click',()=>{
      listMode=button.dataset.view==='list';viewButtons.forEach(item=>{const active=item===button;item.classList.toggle('active',active);item.setAttribute('aria-selected',String(active));});
      selectDistrict(activeDistrict,false);document.querySelector(listMode?'#directory':'#map').scrollIntoView({behavior:'smooth',block:'start'});
    }));render();
    let activeNewsRequest=0;
    async function showRegionNews(region){
      const request=++activeNewsRequest,target=document.querySelector('#regionNewsList');target.textContent='Загружаем новости…';
      try{
        if(typeof fetch!=='function')return;
        const response=await fetch('/news/data/regions.json',{cache:'no-cache'});if(!response.ok)throw Error('News unavailable');
        const data=await response.json();if(request!==activeNewsRequest)return;
        const items=(data[region.name]||[]).filter(item=>/^\/news\/[a-z0-9-]+\/$/.test(item.internalUrl));
        target.innerHTML=items.length?items.map(item=>'<a class="region-news__item" href="'+safeText(item.internalUrl)+'">'+(/^\/news-images\//.test(item.image)?'<img src="'+safeText(item.image)+'" alt="" loading="lazy">':'')+'<span><small>'+safeText(item.displayDate)+'</small><strong>'+safeText(item.title)+'</strong></span></a>').join(''):'<p>Пока нет опубликованных новостей этого региона.</p>';
      }catch(error){if(request===activeNewsRequest)target.textContent='Не удалось загрузить новости. Попробуйте открыть карточку позже.';}
    }
    `+html.slice(end);
  replace("+x[1]+'</strong>","+(x[0]==='Телефон'?contactLinks(x[1],'phone'):x[0]==='Электронная почта'?contactLinks(x[1],'email'):safeText(x[1]))+'</strong>");
  replace('detailDialog.showModal()}','detailDialog.showModal();showRegionNews(region)}');
  return html;
}
module.exports={enhanceRegionDirectory};
