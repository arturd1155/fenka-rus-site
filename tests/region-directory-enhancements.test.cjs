const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

function directory(){
  const html=fs.readFileSync('dist/regions/index.html','utf8');
  const script=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(m=>m[1].includes('const districts='))[1];
  const nodes=new Map();
  function element(selector){
    if(!nodes.has(selector))nodes.set(selector,{value:'',classList:{toggle(){}},listeners:new Map(),addEventListener(type,fn){this.listeners.set(type,fn)},querySelector:element,querySelectorAll:()=>[],showModal(){this.open=true},scrollIntoView(){}});
    return nodes.get(selector);
  }
  const context=vm.createContext({document:{querySelector:element,querySelectorAll:()=>[]},fetch:async()=>({ok:true,json:async()=>JSON.parse(fs.readFileSync('dist/news/data/regions.json','utf8'))})});
  vm.runInContext(script,context);
  return {element,run:code=>vm.runInContext(code,context)};
}

test('district dropdown contains all eight districts and filters the region cards',()=>{
  const {element,run}=directory();
  const filter=element('#districtFilter');
  assert.equal(typeof filter.listeners.get('change'),'function');
  assert.equal((filter.innerHTML.match(/<option/g)||[]).length,9);
  filter.value='2';filter.listeners.get('change')();
  assert.match(element('#cards').innerHTML,/город Мариуполь/);
  assert.doesNotMatch(element('#cards').innerHTML,/Владимирская область/);
  run("showAllRegions('Дзержинск');");
  assert.doesNotMatch(element('#cards').innerHTML,/город Дзержинск/);
  filter.value='';filter.listeners.get('change')();
  run("showAllRegions('Дзержинск');");
  assert.match(element('#cards').innerHTML,/город Дзержинск/);
});

test('phone and email are independently clickable in a full regional card',()=>{
  const {element,run}=directory();
  run("openRegionDetail(districts[0].regions.find(r=>r.name==='Липецкая область'),districts[0].name)");
  assert.match(element('#detailGrid').innerHTML,/href="tel:\+79005930778"/);
  assert.match(element('#detailGrid').innerHTML,/href="mailto:Olegvladimirovih74@gmail\.com"/);
  run("showAllRegions('Липецкая область')");
  assert.match(element('#cards').innerHTML,/href="tel:\+79005930778"/);
  assert.match(element('#cards').innerHTML,/href="mailto:Olegvladimirovih74@gmail\.com"/);
  run("showAllRegions('Хакасия')");
  assert.match(element('#cards').innerHTML,/href="tel:\+73902306103"/);
});

test('regional news index includes newest city news and is ordered and bounded',()=>{
  const data=JSON.parse(fs.readFileSync('dist/news/data/regions.json','utf8'));
  const items=data['город Дзержинск'];
  assert.equal(items.length,3);
  assert.equal(items[0].internalUrl,'/news/v-dzerzhinske-vstretilis-predstaviteli-raznyh-diaspor/');
  assert.ok(items[0].image.startsWith('/news-images/'));
  assert.ok(items.every((item,i)=>i===0||items[i-1].date>=item.date));
  assert.ok(!items.some(item=>/самарской автономии/i.test(item.title)));
});

test('a new archive article is automatically picked up without confusing a common word with a place',()=>{
  const {buildRegionNews}=require('../site/region-news.cjs');
  const item=(title,slug,date)=>({title,internalUrl:'/news/'+slug+'/',date,image:'/news-images/2026/test.webp'});
  const result=buildRegionNews([
    item('В Крыму обнаружили сенсационную находку','nahodka','2026-12-21'),
    item('В Находке прошла встреча еврейской общины','meeting','2026-12-20'),
    item('В Сыктывкаре прошел концерт','concert','2026-12-21'),
    item('Комиссия обсудила новый проект','meeting-2','2026-12-22')
  ]);
  assert.deepEqual(result['Приморский край'].map(x=>x.internalUrl),['/news/meeting/']);
  assert.deepEqual(result['Республика Коми'].map(x=>x.internalUrl),['/news/concert/']);
});

test('opening a card fetches its own latest articles and displays the links',async()=>{
  const {element,run}=directory();
  run("openRegionDetail(districts.flatMap(d=>d.regions).find(r=>r.name==='город Дзержинск'),'Приволжский федеральный округ')");
  await new Promise(resolve=>setImmediate(resolve));
  assert.match(element('#regionNewsList').innerHTML,/href="\/news\/v-dzerzhinske-vstretilis-predstaviteli-raznyh-diaspor\/"/);
  assert.match(element('#regionNewsList').innerHTML,/src="\/news-images\//);
  assert.doesNotMatch(element('#regionNewsList').innerHTML,/самарской автономии/i);
});
