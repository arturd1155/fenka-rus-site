(()=>{
  const config=JSON.parse(document.getElementById('news-config')?.textContent||'{}');
  const grid=document.getElementById('news-grid');if(!grid)return;
  const search=document.getElementById('news-search'),year=document.getElementById('news-year'),more=document.getElementById('news-more');
  const featured=document.querySelector('.news-featured');
  const featuredUrl=featured?.querySelector('a.news-more-link')?.getAttribute('href');
  const cache=new Map;let data=[],shown=18,request=0;
  const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const card=item=>`<article class="news-card"><a class="news-card__image" href="${esc(item.internalUrl)}">${item.image?`<img src="${esc(item.image)}" alt="" loading="lazy" decoding="async">`:''}</a><div class="news-card__body"><span class="news-date">${esc(item.displayDate)}</span><h2><a href="${esc(item.internalUrl)}">${esc(item.title)}</a></h2><p>${esc(item.excerpt)}</p><b><a href="${esc(item.internalUrl)}">Читать новость →</a></b></div></article>`;
  async function load(y){
    const years=y?[Number(y)]:config.years;const id=++request;
    if(featured)featured.hidden=!!search.value.trim()||!!y&&Number(y)!==config.years[0];
    grid.innerHTML='<p class="news-empty">Загружаем новости…</p>';
    try{
      const groups=await Promise.all(years.map(value=>{
        if(!cache.has(value))cache.set(value,fetch(`/news/data/${value}.json`).then(r=>{if(!r.ok)throw new Error('Не удалось загрузить архив');return r.json()}).catch(e=>{cache.delete(value);throw e}));
        return cache.get(value);
      }));
      if(id!==request)return;
      data=groups.flat().sort((a,b)=>b.date.localeCompare(a.date));render();
    }catch{if(id===request){data=[];more.hidden=true;grid.innerHTML='<p class="news-empty">Не удалось загрузить архив. Обновите страницу.</p>'}}
  }
  function render(){
    const q=search.value.trim().toLocaleLowerCase('ru');
    const showFeature=!q&&data.some(x=>x.internalUrl===featuredUrl);
    if(featured)featured.hidden=!showFeature;
    const filtered=data.filter(x=>(!showFeature||x.internalUrl!==featuredUrl)&&(!q||(x.title+' '+x.excerpt).toLocaleLowerCase('ru').includes(q)));
    grid.innerHTML=filtered.slice(0,shown).map(card).join('')||(showFeature?'':'<p class="news-empty">По вашему запросу новости не найдены.</p>');
    more.hidden=shown>=filtered.length;
  }
  search.addEventListener('input',()=>{shown=18;render()});
  year.addEventListener('change',()=>{shown=18;load(year.value)});
  more.addEventListener('click',()=>{shown+=18;render()});load(year.value);
})();
