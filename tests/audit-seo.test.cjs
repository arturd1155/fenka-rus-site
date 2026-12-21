const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const read=p=>fs.readFileSync('dist/'+p,'utf8');

test('downloadable archive, with unavailable originals explicitly retained',()=>{
  const h=read('documents/index.html');
  const cards=[...h.matchAll(/<a class="(?:document-row|report-card)"([^>]*)>(.*?)<\/a>/gs)];
  assert.equal(cards.length,22);
  assert.equal(cards.filter(c=>/\sdownload(?:\s|$)/.test(c[1])).length,fs.existsSync('dist/documents/files/financial-report-2022.pdf')?22:21);
  for(const [,a,b] of cards.filter(c=>/\sdownload(?:\s|$)/.test(c[1]))){
    assert.match(b,/Скачать/);assert.ok(fs.statSync('dist'+a.match(/href="([^"]+)"/)[1]).size>0);
  }
  assert.match(h,/архивн/iu);
});

test('project inquiry and newsletter use direct mail forms with explicit consent',()=>{
  const h=read('projects/kod-naslediya/index.html');
  assert.match(h,/href="#heritage-contribute"><strong>Пополнить коллекцию/);
  assert.match(h,/id="heritage-contribute"/);
  assert.match(h,/data-mail-recipient="info@fenkar.ru"/);
  assert.match(h,/name="consent"[^>]*required/);
  const care=read('projects/zabota-o-svoih/index.html');
  assert.doesNotMatch(care,/Отправить заявку|>ЗАЯВКА</);
  assert.match(care,/Отправить запрос/);
  const home=read('index.html').match(/<form class="home-newsletter__form"[^]*?<\/form>/)[0];
  assert.match(home,/name="consent"[^>]*required/);
  assert.match(home,/href="\/privacy\/#newsletter-consent"/);
  assert.doesNotMatch(home,/\schecked\b/);
  const privacy=read('privacy/index.html');
  assert.match(privacy,/www\.fenka-rus\.ru/);assert.match(privacy,/FormSubmit/);
  assert.match(privacy,/id="newsletter-consent"/);
  assert.doesNotMatch(privacy,/fenka\.online|Передача персональных данных третьим лицам не осуществляется/);
});

test('featured article is searchable and is only displayed once by default',async()=>{
  const h=read('news/index.html');const featured=h.match(/class="news-featured"[^]*?href="(\/news\/[^"/]+\/)"/)[1];
  const config=JSON.parse(h.match(/id="news-config">([^<]+)/)[1]);
  const data=JSON.parse(read(`news/data/${config.years[0]}.json`));
  const item=data.find(x=>x.internalUrl===featured);assert.ok(item);
  const element=()=>({value:'',hidden:false,innerHTML:'',handlers:{},addEventListener(k,f){this.handlers[k]=f}});
  const grid=element(),search=element(),year=element(),more=element(),feature=element();
  year.value=String(config.years[0]);feature.querySelector=()=>({getAttribute:()=>featured});
  const elements={'news-config':{textContent:JSON.stringify(config)},'news-grid':grid,'news-search':search,'news-year':year,'news-more':more};
  vm.runInNewContext(read('shared/news.js'),{document:{getElementById:k=>elements[k],querySelector:()=>feature},fetch:async()=>({ok:true,json:async()=>data})});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(feature.hidden,false);assert.ok(!grid.innerHTML.includes(featured));
  search.value=item.title;search.handlers.input();assert.equal(feature.hidden,true);assert.ok(grid.innerHTML.includes(featured));
  search.value='';search.handlers.input();assert.equal(feature.hidden,false);
});

test('technical SEO: canonical URLs, sitemap, share previews and stable migration',()=>{
  const sitemap=read('sitemap.xml');const urls=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
  assert.ok(urls.length>5500);assert.equal(new Set(urls).size,urls.length);
  assert.match(read('robots.txt'),/Sitemap: https:\/\/www.fenka-rus.ru\/sitemap.xml/);
  for(const route of ['', 'news/','projects/sinergiya/','regions/','documents/']){
    const h=read(route+'index.html');const u='https://www.fenka-rus.ru/'+route;
    assert.ok(urls.includes(u));assert.ok(h.includes(`rel="canonical" href="${u}"`));
    assert.match(h,/name="description" content="[^\"]+"/);assert.match(h,/property="og:image" content="https:\/\/www.fenka-rus.ru\//);
    assert.match(h,/rel="icon"/);
  }
  assert.match(read('projects/strana-geroev/index.html'),/url=\/projects\/sinergiya\//);
  assert.ok(!urls.includes('https://www.fenka-rus.ru/projects/strana-geroev/'));
  assert.ok(urls.includes('https://www.fenka-rus.ru/projects/strana-geroev-2/'));
});
