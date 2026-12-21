// Applied after the portrait and region data hook so existing cards and photos stay intact.
function enhanceRegionDirectory(html){
  const contactData=require('./region-contact-data.cjs');
  const replace=(old,value)=>{if(!html.includes(old))throw Error('Missing regional directory markup: '+old.slice(0,70));html=html.replace(old,value);};
  replace(/<select aria-label="Федеральный округ">[\s\S]*?<\/select>/.exec(html)[0],'<select id="districtFilter" aria-label="Федеральный округ"></select>');
  replace('<div class="detail-description" id="detailDescription"></div>','<section class="region-contacts" aria-labelledby="regionContactTitle"><h3 id="regionContactTitle">Контакты автономии</h3><div id="regionContactDetails"></div><details id="regionContactForm"><summary>Связаться с автономией →</summary><p>Обращение поступит в ФЕНКА для связи с выбранной автономией.</p><form class="inquiry-form" method="post" data-mail-form data-mail-recipient="info@fenkar.ru" data-mail-subject="Обращение к региональной автономии ФЕНКА"><input type="hidden" name="region" id="regionContactName" data-mail-label="Автономия"><label>Ваше имя<input name="name" required maxlength="120" autocomplete="name"></label><label>Электронная почта<input type="email" name="email" required maxlength="254" autocomplete="email"></label><label>Сообщение<textarea name="message" required maxlength="4000" rows="4"></textarea></label><label class="inquiry-form__consent"><input type="checkbox" name="consent" required data-mail-label="Согласие на обработку данных"><span>Соглашаюсь с <a href="/privacy/">политикой конфиденциальности</a>.</span></label><button type="submit" disabled>Отправить сообщение →</button><p data-mail-status class="inquiry-form__status" role="status" aria-live="polite"></p></form></details><div class="region-share"><button type="button" id="regionShareButton">Поделиться карточкой</button><label class="region-share__label">Прямая ссылка<input id="regionShareLink" readonly aria-label="Прямая ссылка на автономию"></label><a id="regionTelegram" target="_blank" rel="noopener noreferrer">Telegram ↗</a><button type="button" id="regionCopyButton">Скопировать ссылку для MAX</button><span id="regionShareStatus" role="status"></span></div></section><div class="detail-description" id="detailDescription"></div><section class="region-news" aria-labelledby="regionNewsTitle"><h3 id="regionNewsTitle">Новости региона</h3><div id="regionNewsList" aria-live="polite"></div><button type="button" class="region-news__all" id="regionAllNews">Все новости региона →</button><button type="button" id="regionMoreNews" hidden>Показать ещё новости</button></section>');
  replace('</body>','<script src="/mail-forms.js?v=20261115-direct1" defer></script></body>');
  replace('</head>','<link rel="stylesheet" href="/shared/inquiry-forms.css"></head>');
  replace('</head>',`<style>
  .region-contact a,.detail-field a,.region-news__all{color:#123f70;text-decoration:underline;text-underline-offset:3px;overflow-wrap:anywhere}
  .region-contact{display:block;margin-top:8px;font-size:13px;overflow-wrap:anywhere}.region-news{margin-top:32px;padding-top:24px;border-top:1px solid var(--line)}
  .region-news h3{margin:0 0 16px;font:26px/1.2 Georgia,serif;color:var(--blue)}.region-news__item{display:grid;grid-template-columns:104px minmax(0,1fr);gap:14px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line);color:var(--blue);text-decoration:none}.region-news__item img{width:104px;height:68px;object-fit:cover;border-radius:6px}.region-news__item small{display:block;color:#61778a;margin-bottom:5px;font-size:12px}.region-news__item strong{font-size:15px;line-height:1.35}.region-news__all{display:inline-block;margin-top:16px;font-size:14px}.region-news__item:hover strong{text-decoration:underline}.region-news__item:not(:has(img)){grid-template-columns:1fr}
  @media(max-width:600px){.region-news__item{grid-template-columns:84px minmax(0,1fr);gap:10px}.region-news__item img{width:84px;height:60px}.region-news__item strong{font-size:14px}}
  .cards article.region-card{display:flex;flex-direction:column;min-width:0}.cards article.region-card>.detail-open{margin-top:auto;align-self:stretch;padding:16px 0 0;text-align:left;min-height:44px}.cards article.region-card>span{overflow-wrap:anywhere}.region-card__person{grid-template-columns:88px minmax(0,1fr);gap:12px}.region-leader-photo--small{width:88px;height:110px}.region-card__leader{grid-template-columns:68px minmax(0,1fr)}.region-person-photo--small{width:68px;height:85px}.region-card__person span{font-size:15px;font-weight:600}.region-card__leader strong{font-size:14px}.leadership-person:not(:has(img)){grid-template-columns:1fr}.region-contacts{padding:24px 0;border-top:1px solid var(--line);margin-top:24px}.region-contacts h3{margin:0 0 16px;font:26px/1.2 Georgia,serif;color:var(--blue)}.region-contact-detail{margin:12px 0;overflow-wrap:anywhere}.region-contact-detail small{display:block;color:#526a7f;margin-bottom:4px}.region-contact-detail a,.region-share a{color:var(--blue);text-decoration:underline}.region-contact-note{font-size:12px;color:#526a7f}.region-contacts details{margin:16px 0}.region-contacts summary,.region-share button,.region-news button{cursor:pointer;min-height:44px;border:1px solid var(--line);border-radius:8px;padding:10px 14px;background:white;color:var(--blue);font:600 14px Arial,sans-serif}.region-contacts summary{background:var(--blue);color:white;display:block}.region-share{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:16px}.region-share__label{flex:1 1 100%;font-size:12px;color:#526a7f}.region-share__label input{display:block;width:100%;margin-top:4px;border:1px solid var(--line);border-radius:8px;padding:10px;color:var(--blue);font:13px Arial,sans-serif}.region-share [role=status]{flex:1 1 100%;font-size:12px;color:#526a7f}.region-news button[hidden]{display:none}.region-news button{margin:12px 8px 0 0}.region-contacts :focus-visible,.region-news :focus-visible,.region-card :focus-visible{outline:2px solid var(--accent);outline-offset:3px}.detail-inner{overscroll-behavior:contain}.region-city{font-size:12px!important;font-weight:600;color:var(--blue)!important;margin:0 0 6px}
  @media(max-width:700px){.stats{grid-template-columns:repeat(2,minmax(0,1fr));margin:12px 16px 0;transform:none}.stat{padding:10px 12px;gap:8px;min-width:0;display:block;border-right:1px solid var(--line);border-bottom:0}.stat strong{min-width:0;display:block;font-size:30px}.stat span{font-size:12px;line-height:1.2;display:block}.stat:nth-child(n+3){display:none}.directory{padding-top:24px!important}.region-card__person{grid-template-columns:82px minmax(0,1fr)}.region-leader-photo--small{width:82px;height:103px}.region-share button{flex:1 1 auto}.region-contacts h3{font-size:23px}}
  </style></head>`);
  const start=html.indexOf('function regionCard(r){');
  const end=html.indexOf('const detailDialog=',start);
  if(start<0||end<0)throw Error('Missing region navigation logic');
  html=html.slice(0,start)+'const regionContactData='+JSON.stringify(contactData)+';\n'+String.raw`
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
    function normalizeSearch(s){return String(s||'').toLowerCase().replace(/ё/g,'е').trim()}
    function regionCard(r){return '<article class="region-card"><strong>'+safeText(r.name)+'</strong><span>'+safeText(r.organization||'Региональное отделение')+'</span>'+leadershipCompact(r)+(r.phone?'<span class="region-contact">'+contactLinks(r.phone,'phone')+'</span>':'')+(r.email?'<span class="region-contact">'+contactLinks(r.email,'email')+'</span>':'')+'<button type="button" class="detail-open" data-detail="'+encodeURIComponent(r.name)+'">Полная карточка →</button></article>'}
    const districtFilter=document.querySelector('#districtFilter');
    districtFilter.innerHTML='<option value="">Все федеральные округа</option>'+districts.map((d,i)=>'<option value="'+i+'">'+safeText(d.name)+'</option>').join('');
    function showAllRegions(q=''){
      const term=normalizeSearch(q),selected=activeDistrict===null?districts:[districts[activeDistrict]],found=selected.flatMap(d=>d.regions.filter(r=>normalizeSearch(d.name).includes(term)||normalizeSearch([regionSearchText(r),regionContactData.cities[r.name],regionContactData.addresses[r.name]].join(' ')).includes(term)));
      cards.innerHTML=found.map(regionCard).join('');empty.classList.toggle('show',!found.length);
    }
    function selectDistrict(index,scroll=true){
      activeDistrict=index;districtFilter.value=index===null?'':String(index);
      document.querySelectorAll('.district-zone').forEach(zone=>zone.setAttribute('aria-pressed',String(index!==null&&Number(zone.dataset.districtZone)===index)));
      search.placeholder='Найти город, регион или руководителя…';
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
    }));search.placeholder='Найти город, регион или руководителя…';render();
    let activeNewsRequest=0,allNewsItems=[],newsVisible=0,activeRegion=null;
    function regionLink(region){return 'https://www.fenka-rus.ru/regions/#region='+encodeURIComponent(region.name)}
    function renderRegionContacts(region){
      const name=region.name,address=regionContactData.addresses[name],website=regionContactData.websites[name],socials=regionContactData.socials[name]||[];
      const external=(url,label)=>'<a href="'+safeText(url)+'" target="_blank" rel="noopener noreferrer">'+safeText(label)+' ↗</a>';
      const fields=[['Адрес',address?safeText(address)+' <p class="region-contact-note">Адрес из справочника ФЕНКА. Уточните перед визитом.</p>':'Уточните у автономии'],['Сайт',website?external(website,website.replace(/^https?:\/\//,'').replace(/\/$/,'')):'Не указан'],['Социальные сети',socials.length?socials.map(x=>external(x.url,x.label)).join('<br>'):'Не указаны']];
      document.querySelector('#regionContactDetails').innerHTML=fields.map(([label,value])=>'<div class="region-contact-detail"><small>'+label+'</small>'+value+'</div>').join('');
      const field=document.querySelector('#regionContactName');field.value=name;field.defaultValue=name;
      document.querySelector('#regionContactForm').open=false;
      const url=regionLink(region);document.querySelector('#regionShareLink').value=url;document.querySelector('#regionTelegram').href='https://t.me/share/url?url='+encodeURIComponent(url)+'&text='+encodeURIComponent(name+' — ФЕНКА');document.querySelector('#regionShareStatus').textContent='';
      if(typeof history!=='undefined'&&typeof location!=='undefined'&&location.hash!=='#region='+encodeURIComponent(name))history.replaceState(null,'','#region='+encodeURIComponent(name));
    }
    async function copyRegionLink(){const field=document.querySelector('#regionShareLink'),status=document.querySelector('#regionShareStatus');try{if(typeof navigator==='undefined'||!navigator.clipboard)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(field.value);status.textContent='Ссылка скопирована. Вставьте её в чат Telegram или MAX.';}catch{field.focus();field.select();status.textContent='Скопируйте выделенную ссылку.';}}
    document.querySelector('#regionCopyButton').addEventListener('click',copyRegionLink);
    document.querySelector('#regionShareButton').addEventListener('click',async()=>{if(typeof navigator!=='undefined'&&navigator.share&&activeRegion){try{await navigator.share({title:activeRegion.name+' — ФЕНКА',url:regionLink(activeRegion)});return;}catch(e){if(e.name==='AbortError')return;}}await copyRegionLink();});
    function newsMarkup(items){return items.map(item=>'<a class="region-news__item" href="'+safeText(item.internalUrl)+'">'+(/^\/news-images\//.test(item.image)?'<img src="'+safeText(item.image)+'" alt="" loading="lazy">':'')+'<span><small>'+safeText(item.displayDate)+'</small><strong>'+safeText(item.title)+'</strong></span></a>').join('')}
    function visibleNews(items){return items.filter(item=>/^\/news\/[a-z0-9-]+\/$/.test(item.internalUrl))}
    function renderFullNews(){document.querySelector('#regionNewsList').innerHTML=newsMarkup(allNewsItems.slice(0,newsVisible))||'<p>Пока нет опубликованных новостей этого региона.</p>';document.querySelector('#regionMoreNews').hidden=newsVisible>=allNewsItems.length;}
    document.querySelector('#regionMoreNews').addEventListener('click',()=>{newsVisible+=15;renderFullNews()});
    document.querySelector('#regionAllNews').addEventListener('click',async()=>{if(!activeRegion)return;const region=activeRegion,request=++activeNewsRequest,target=document.querySelector('#regionNewsList');target.textContent='Загружаем все новости региона…';try{const response=await fetch('/news/data/regions-all.json',{cache:'no-cache'});if(!response.ok)throw Error('Archive unavailable');const data=await response.json();if(request!==activeNewsRequest)return;allNewsItems=visibleNews(data[region.name]||[]);newsVisible=15;renderFullNews();document.querySelector('#regionAllNews').hidden=true;}catch(e){if(request===activeNewsRequest)target.textContent='Не удалось загрузить архив. Попробуйте ещё раз.';}});
    async function showRegionNews(region){
      activeRegion=region;document.querySelector('#regionAllNews').hidden=false;document.querySelector('#regionMoreNews').hidden=true;allNewsItems=[];newsVisible=0;
      const request=++activeNewsRequest,target=document.querySelector('#regionNewsList');target.textContent='Загружаем новости…';
      try{
        if(typeof fetch!=='function')return;
        const response=await fetch('/news/data/regions.json',{cache:'no-cache'});if(!response.ok)throw Error('News unavailable');
        const data=await response.json();if(request!==activeNewsRequest)return;
        const items=visibleNews(data[region.name]||[]);
        target.innerHTML=items.length?newsMarkup(items):'<p>Пока нет опубликованных новостей этого региона.</p>';
      }catch(error){if(request===activeNewsRequest)target.textContent='Не удалось загрузить новости. Попробуйте открыть карточку позже.';}
    }
    `+html.slice(end);
  replace("+x[1]+'</strong>","+(x[0]==='Телефон'?contactLinks(x[1],'phone'):x[0]==='Электронная почта'?contactLinks(x[1],'email'):safeText(x[1]))+'</strong>");
  replace('detailDialog.showModal()}','renderRegionContacts(region);detailDialog.showModal();const inner=detailDialog.querySelector(\'.detail-inner\');if(inner)inner.scrollTop=0;detailDialog.scrollTop=0;showRegionNews(region)}');
  replace("detailDialog.addEventListener('click',e=>{if(e.target===detailDialog)detailDialog.close()});",`detailDialog.addEventListener('click',e=>{if(e.target===detailDialog)detailDialog.close()});detailDialog.addEventListener('close',()=>{activeNewsRequest++;if(typeof history!=='undefined'&&typeof location!=='undefined'&&location.hash.startsWith('#region='))history.replaceState(null,'',location.pathname+location.search);});function openLinkedRegion(){if(typeof location==='undefined'||!location.hash.startsWith('#region='))return;try{const name=decodeURIComponent(location.hash.slice(8));for(const d of districts){const r=d.regions.find(x=>x.name===name);if(r){openRegionDetail(r,d.name);break}}}catch(e){}}if(typeof addEventListener==='function')addEventListener('hashchange',openLinkedRegion);openLinkedRegion();`);
  return html;
}
module.exports={enhanceRegionDirectory};
