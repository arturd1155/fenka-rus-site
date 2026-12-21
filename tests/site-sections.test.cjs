const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const crypto=require('node:crypto');
const vm=require('node:vm');
const {execFileSync}=require('node:child_process');

const routes=['regions','leadership','documents','reports','about','projects','youth','events','media','news','support','contacts','privacy'];
const primary=['/about/','/regions/','/projects/','/youth/','/events/','/media/heritage/','/news/','/contacts/','/support/'];
const publishingNote='Раздел ФЕНКА подготовлен для размещения актуальной и проверенной информации.';

test('site structure defines every approved route in order',()=>{
  const {sections}=require('../site/site-structure.cjs');
  assert.deepEqual(sections.map(item=>item.slug),routes);
});

test('build creates every approved route with shared navigation',()=>{
  execFileSync(process.execPath,['scripts/build-site.cjs']);
  for(const slug of routes){
    const html=fs.readFileSync(`dist/${slug}/index.html`,'utf8');
    if(slug==='reports'){
      assert.match(html,/http-equiv="refresh" content="0; url=\/documents\/#financial-reports"/);
      assert.match(html,/href="\/documents\/#financial-reports"/);
      assert.doesNotMatch(html,/<header class="global-header"/);
      continue;
    }
    if(slug==='media'){
      assert.match(html,/http-equiv="refresh" content="0; url=\/media\/heritage\/"/);
      assert.doesNotMatch(html,/<header class="global-header"/);
      continue;
    }
    assert.match(html,/<header class="global-header"/);
    assert.match(html,/<main(?: id="main")?>/);
    assert.match(html,/<footer class="global-footer"/);
    for(const path of primary) assert.match(html,new RegExp(`href="${path.replaceAll('/','\\/')}"`));
    assert.equal((html.match(/aria-current="page"/g)||[]).length,slug==='privacy'?0:1);
  }
  for(const slug of ['privacy','events','support','documents','contacts']){
    const html=fs.readFileSync(`dist/${slug}/index.html`,'utf8');
    assert.doesNotMatch(html,new RegExp(publishingNote.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
  }
  const privacy=fs.readFileSync('dist/privacy/index.html','utf8');
  assert.doesNotMatch(privacy,/Источник: прежняя версия сайта ФЕНКА|Открыть исходную страницу/);
  const about=fs.readFileSync('dist/about/index.html','utf8');
  assert.doesNotMatch(about,/Текст перенесён со страницы|Основание: Устав ОО «ФЕНКА»/);
});

test('shared shell is responsive, keyboard accessible and has official social links',()=>{
  const css=fs.readFileSync('shared/site-shell.css','utf8');
  const js=fs.readFileSync('shared/site-shell.js','utf8');
  const footer=fs.readFileSync('dist/about/index.html','utf8');
  assert.match(css,/@media\s*\(max-width:\s*1020px\)/);
  assert.match(css,/@media\s*\(max-width:\s*480px\)/);
  assert.match(css,/overflow-wrap:\s*anywhere/);
  assert.match(js,/event\.key\s*===\s*'Escape'/);
  assert.match(js,/aria-expanded/);
  for(const href of ['https://vk.ru/fenkarus?ysclid=mue1bx5o93573807833','https://t.me/fenkarus','https://max.ru/join/t1856SKfg2tv8TdYnIjARxurVWQK_ATuRZmt5hLfPoo']) assert.match(footer,new RegExp(href.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
  const socialBlock=footer.match(/<div class="global-footer__social">([\s\S]*?)<\/div>/)?.[1]||'';
  assert.equal((socialBlock.match(/rel="noopener noreferrer"/g)||[]).length,3);
  assert.match(js,/\.global-nav a\[href="\/reports\/"\],\.global-footer a\[href="\/reports\/"\]/);
  assert.match(js,/forEach\(link=>link\.remove\(\)\)/);
});

test('homepage and regions use permanent routes without duplicate homepage map',()=>{
  for(const file of ['dist/index.html','dist/regions/index.html']){
    const html=fs.readFileSync(file,'utf8');
    for(const path of primary) assert.match(html,new RegExp(`href="${path.replaceAll('/','\\/')}"`));
    assert.doesNotMatch(html,/href="\/#(?:aboutFenka|projects|events|media|news|join)"/);
  }
  assert.doesNotMatch(fs.readFileSync('dist/index.html','utf8'),/<section class="map-section/);
});

 test('legacy homepage script tolerates shared navigation',()=>{ assert.match(fs.readFileSync('app.js','utf8'),/if\(menuButton&&mobileNav\)/); });

test('regions tabs switch between district map and complete region list',()=>{
  const html=fs.readFileSync('regions-interactive.html','utf8');
  assert.match(html,/data-view="map"/);
  assert.match(html,/data-view="list"/);
  assert.match(html,/function showAllRegions\(/);
  assert.match(html,/viewButtons\.forEach/);
});

function runRegionDirectory(regions){
  const script=[...regions.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .find(([,content])=>content.includes('const districts='))?.[1];
  assert.ok(script,'the published page includes the region directory script');
  const nodes=new Map();
  const element=selector=>{
    if(!nodes.has(selector))nodes.set(selector,{
      classList:{toggle(){}},
      listeners:new Map(),
      addEventListener(type,listener){this.listeners.set(type,listener);},
      querySelector:element,
      querySelectorAll:()=>[],
      showModal(){this.open=true;}
    });
    return nodes.get(selector);
  };
  const context=vm.createContext({document:{querySelector:element,querySelectorAll:()=>[]}});
  vm.runInContext(script,context,{timeout:1000});
  return {context,element};
}

test('regional chair portraits are published and used in cards and the detail dialog',()=>{
  const regions=fs.readFileSync('dist/regions/index.html','utf8');
  const {context,element}=runRegionDirectory(regions);
  const portraits={
    'vladimir-savelyeva.png':'Владимирская область',
    'voronezh-konishchev.png':'Воронежская область',
    'kostroma-ganin.png':'Костромская область',
    'kursk-diner.png':'Курская область',
    'moscow-oblast-ivanova.png':'Московская область',
    'moscow-yakushev.png':'город Москва',
    'oryol-kamenskaya.png':'Орловская область',
    'ryazan-reznikov.png':'Рязанская область',
    'smolensk-levant.png':'Смоленская область',
    'yaroslavl-zakharov.png':'Ярославская область',
    'novosibirsk-gorbunov.jpg':'Новосибирская область',
    'omsk-birlyant.jpg':'Омская область',
    'crimea-gendin.jpg':'Республика Крым',
    'pyatigorsk-shalumova.jpg':'город Пятигорск',
    'dagestan-pinkhasov.jpg':'Республика Дагестан',
    'kislovodsk-lanovaya.jpg':'город Кисловодск',
    'krasnodar-armer.jpg':'Краснодарский край',
    'rostov-potapov.jpg':'Ростовская область',
    'north-ossetia-nazarova.jpg':'Республика Северная Осетия-Алания',
    'orenburg-suntsova.jpg':'Оренбургская область',
    'saratov-streltsin.jpg':'Саратовская область',
    'volgograd-motornaya.jpg':'Волгоградская область',
    'dzerzhinsk-nefedova.jpg':'город Дзержинск',
    'mari-el-basin.jpg':'Республика Марий Эл',
    'nizhny-novgorod-turaeva.jpg':'Нижегородская область',
    'penza-zheltova.jpg':'Пензенская область',
    'mordovia-drobin.jpg':'Республика Мордовия',
    'samara-kogan.jpg':'Самарская область',
    'tatarstan-pliskin.jpg':'Республика Татарстан',
    'astrakhan-kalinina.jpg':'Астрахань',
    'st-petersburg-lvova.jpg':'город Санкт-Петербург',
    'komi-korotaev.jpg':'Республика Коми',
    'karelia-tsvibel.jpg':'Республика Карелия',
    'vologda-viktorov.jpg':'Вологодская область',
    'tyumen-varkin.jpg':'Тюменская область'
  };
  for(const [file,name] of Object.entries(portraits)){
    const optimized=file.replace(/\.(?:png|jpe?g)$/i,'.jpg');
    assert.equal(fs.existsSync(`dist/region-leaders/optimized/${optimized}`),true,`${optimized} was not published`);
    assert.match(regions,new RegExp(`"${name.replace(/[.*+?^${}()|[\\]\\]/g,'\\$&')}":"${optimized}"`));
  }
  vm.runInContext("showAllRegions('Владимирская область');",context,{timeout:1000});
  const list=element('#cards').innerHTML;
  assert.ok(list.includes('Владимирская область'));
  const expectedPhoto='/region-leaders/optimized/vladimir-savelyeva.jpg';
  const checkPortrait=(markup,size)=>{
    const img=markup.match(/<img\b[^>]*>/)?.[0]||'';
    const attributes=Object.fromEntries([...img.matchAll(/([\w-]+)="([^"]*)"/g)].map(([,name,value])=>[name,value]));
    assert.equal(attributes.src,expectedPhoto);
    assert.ok(attributes.class.split(/\s+/).includes('region-leader-photo--'+size));
    assert.ok(!attributes.class.split(/\s+/).includes('region-leader-photo--placeholder'));
    assert.match(attributes.alt,/Савельева/);
    assert.equal(attributes.loading,'lazy');
    assert.equal(attributes.decoding,'async');
    assert.equal(attributes.width,'720');
    assert.equal(attributes.height,'900');
  };
  checkPortrait(list,'small');
  vm.runInContext(`
    const matchDistrict=districts.find(d=>d.regions.some(r=>r.name==='Владимирская область'));
    openRegionDetail(matchDistrict.regions.find(r=>r.name==='Владимирская область'),matchDistrict.name);
  `,context,{timeout:1000});
  assert.equal(element('#detailDialog').open,true);
  assert.equal(element('#detailTitle').textContent,'Владимирская область');
  assert.equal(element('#detailLeaderPhoto').hidden,false);
  checkPortrait(element('#detailLeaderPhoto').innerHTML,'large');
  assert.match(regions,/id="detailLeaderPhoto"/);
  assert.match(regions,/@media\(max-width:600px\)[\s\S]*\.leadership-preview\{grid-template-columns:1fr/);
});

test('the full cards for Mariupol and Donetsk open their own details in both region views',()=>{
  const regions=fs.readFileSync('dist/regions/index.html','utf8');
  const {context,element}=runRegionDirectory(regions);
  const cards=element('#cards');
  for(const view of ['showAllRegions()',"activeDistrict=districts.findIndex(d=>d.name==='Южный федеральный округ');render()"]){
    vm.runInContext(view,context,{timeout:1000});
    for(const [name,leader,portrait] of [
      ['город Мариуполь','Головин Юрий Всеволодович','no-photo.jpg'],
      ['город Донецк','Карнаух Дмитрий Викторович','donetsk-karnaukh.jpg']
    ]){
      const card=[...cards.innerHTML.matchAll(/<article\b[^>]*><strong>([^<]+)<\/strong>[\s\S]*?data-detail="([^"]*)"[^>]*>Полная карточка[\s\S]*?<\/article>/g)]
        .find(([,title])=>title===name);
      assert.ok(card,`Missing full-card button for ${name}`);
      cards.listeners.get('click')({target:{closest:()=>({dataset:{detail:card[2]}})}});
      assert.equal(element('#detailTitle').textContent,name);
      assert.ok(element('#detailLeader').innerHTML.includes(leader));
      assert.ok(element('#detailLeaderPhoto').innerHTML.includes('/'+portrait+'"'));
    }
  }
});

test('regional directory applies approved removals, leaders and council portraits',()=>{
  const regions=fs.readFileSync('dist/regions/index.html','utf8');
  for(const removed of ['Калининградская область','BANDIT4D'])assert.doesNotMatch(regions,new RegExp(removed));
  assert.match(regions,/<strong data-count-to="54">54<\/strong><span>региональных/);
  for(const leader of [
    'Черняк Ирина Иосифовна','Армер Владимир Александрович','Пинхасов Игорь Юшваевич',
    'Лановая Виктория Михайловна','Татьяна Семеновна Назарова','Стрельцин Яков Саввич',
    'Нефедова Вера Александровна','Закарян Елена Викторовна','Плискин Аркадий Дмитриевич',
    'Варкин Игорь Евгеньевич'
  ])assert.match(regions,new RegExp(leader));
  const councilPortraits={
    'Ульяновская область':'igor-dabakarov.jpg',
    'Ивановская область':'elena-yusfin.jpg',
    'Удмуртская Республика':'mark-goldin.jpg',
    'Свердловская область':'mikhail-oshtrakh.jpg'
  };
  for(const [region,file] of Object.entries(councilPortraits)){
    assert.match(regions,new RegExp(`"${region}":"${file}"`));
    assert.equal(fs.existsSync(`dist/region-leaders/optimized/${file}`),true);
  }
});

test('regional leader names contain no photo captions, glued titles or broken spacing',()=>{
  const regions=fs.readFileSync('dist/regions/index.html','utf8');
  assert.doesNotMatch(regions,/Место для фотографии|Фотография руководителя|Фотография будет добавлена после согласования/);
  const start=regions.indexOf('[',regions.indexOf('const districts='));
  const end=regions.indexOf('];',start)+1;
  const districts=JSON.parse(regions.slice(start,end));
  const byName=Object.fromEntries(districts.flatMap(d=>d.regions).map(r=>[r.name,r]));
  const expected={
    'Воронежская область':['Конищев Виктор Дмитриевич','Председатель автономии'],
    'Ярославская область':['Захаров Вячеслав Владимирович','Председатель Совета'],
    'Севастополь':['Янковский Олег Владимирович','Руководитель'],
    'Республика Мордовия':['Дробин Александр Иванович','Президент'],
    'Республика Хакасия':['Пехотник Григорий Давидович','Председатель'],
    'Иркутская область':['Пикерский Игорь Эдуардович','Президент'],
    'Еврейская автономная область':['Ливант Наум Беньаминович','Руководитель']
  };
  for(const [region,[leader,role]] of Object.entries(expected)){
    assert.equal(byName[region].leader,leader);
    assert.equal(byName[region].role,role);
  }
  assert.equal(byName['Приморский край'].leader,'Клебанов Григорий Вениаминович');
  for(const region of Object.values(byName))assert.doesNotMatch(region.leader||'',/Председател|Президент|Руководител|Тел\.|E-mail|https?:\/\//);
});
test('published regions build keeps district data before attaching tabs',()=>{
  const html=fs.readFileSync('dist/regions/index.html','utf8');
  assert.match(html,/const districts=/);
  assert.ok(html.indexOf('const districts=')<html.indexOf('function showAllRegions('));
});
test('publishes the approved regional leaders and new Donetsk and Mariupol branches',()=>{
  const regions=fs.readFileSync('dist/regions/index.html','utf8');
  const start=regions.indexOf('[',regions.indexOf('const districts='));
  const end=regions.indexOf('];',start)+1;
  const districts=JSON.parse(regions.slice(start,end));
  const byName=Object.fromEntries(districts.flatMap(d=>d.regions).map(r=>[r.name,r]));
  const leaders={
    'Ивановская область':'Юсфин Елена Леонидовна',
    'Калужская область':'Денисов Борис Владиславович',
    'Липецкая область':'Асеев Олег Владимирович',
    'Тверская область':'Ротенфельд Александр Евсеевич',
    'Архангельская область':'Лобанова Дарья Михайловна',
    'Приморский край':'Клебанов Григорий Вениаминович',
    'город Донецк':'Карнаух Дмитрий Викторович',
    'город Мариуполь':'Головин Юрий Всеволодович'
  };
  for(const [region,leader] of Object.entries(leaders))assert.equal(byName[region]?.leader,leader);
  assert.equal(byName['город Донецк'].organization,'Общественная организация местная национально-культурная автономия евреев города Донецка');
  assert.equal(byName['город Донецк'].registration,'26.02.2026');
  assert.equal(byName['город Мариуполь'].organization,'Общественная организация местная национально-культурная автономия евреев города Мариуполя');
  assert.equal(byName['город Мариуполь'].registration,'27.02.2026');
  const southern=districts.find(d=>d.name==='Южный федеральный округ');
  assert.ok(southern.regions.some(r=>r.name==='город Донецк'));
  assert.ok(southern.regions.some(r=>r.name==='город Мариуполь'));
});
test('Bryansk leadership is presented as two separate people cards',()=>{
  const regions=fs.readFileSync('dist/regions/index.html','utf8');
  const start=regions.indexOf('[',regions.indexOf('const districts='));
  const end=regions.indexOf('];',start)+1;
  const districts=JSON.parse(regions.slice(start,end));
  const bryansk=districts.flatMap(d=>d.regions).find(r=>r.name==='Брянская область');
  assert.deepEqual(bryansk.leaders.map(({name,role})=>({name,role})),[
    {name:'Тительман Михаил Семенович',role:'Председатель Совета'},
    {name:'Черняк Ирина Иосифовна',role:''}
  ]);
  assert.match(regions,/function leadersFor\(r\)/);
  assert.match(regions,/class="region-card__leaders"/);
  assert.match(regions,/class="leadership-preview__people"/);
  assert.match(regions,/@media\(max-width:600px\)[\s\S]*\.leadership-preview__people/);
  assert.doesNotMatch(regions,/РУКОВОДИТЕЛЬ '\+\(i\+1\)/);
  assert.match(regions,/<span>РУКОВОДИТЕЛЬ<\/span>/);
  assert.match(regions,/\.leadership-person\{[^}]*display:grid[^}]*grid-template-columns:112px minmax\(0,1fr\)/);
});
test('Bryansk people cards publish and display both approved portraits',()=>{
  const regions=fs.readFileSync('dist/regions/index.html','utf8');
  const start=regions.indexOf('[',regions.indexOf('const districts='));
  const end=regions.indexOf('];',start)+1;
  const districts=JSON.parse(regions.slice(start,end));
  const bryansk=districts.flatMap(d=>d.regions).find(r=>r.name==='Брянская область');
  assert.deepEqual(bryansk.leaders.map(person=>person.image),[
    '/region-leaders/optimized/bryansk-titelman.jpg',
    '/region-leaders/optimized/bryansk-chernyak.jpg'
  ]);
  for(const file of ['bryansk-titelman.jpg','bryansk-chernyak.jpg']){
    assert.equal(fs.existsSync(`dist/region-leaders/optimized/${file}`),true);
    assert.match(regions,new RegExp(file));
  }
  assert.match(regions,/class="region-person-photo region-person-photo--'\+size\+'"/);
  assert.match(regions,/personPortrait\(p,'small',i\)/);
  assert.match(regions,/personPortrait\(p,'large',i\)/);
});
test('publishes all newly approved regional portraits',()=>{
  const regions=fs.readFileSync('dist/regions/index.html','utf8');
  const expected={
    'Приморский край':'primorye-klebanov.jpg',
    'Еврейская автономная область':'eao-livant.jpg',
    'Томская область':'tomsk-zelvensky.jpg',
    'Пермский край':'perm-zakaryan.jpg',
    'город Донецк':'donetsk-karnaukh.jpg',
    'Севастополь':'sevastopol-yankovsky.jpg',
    'Калужская область':'kaluga-denisov.jpg',
    'Липецкая область':'lipetsk-aseev.jpg',
    'Тверская область':'tver-rotenfeld.jpg',
    'Республика Хакасия':'khakassia-pekhotnik.jpg',
    'Иркутская область':'irkutsk-pikersky.jpg'
  };
  for(const [region,file] of Object.entries(expected)){
    assert.match(regions,new RegExp(`"${region}":"${file}"`));
    assert.equal(fs.existsSync(`dist/region-leaders/optimized/${file}`),true);
  }
});
test('uses a single local fallback for leaders without an approved portrait',()=>{
  const regions=fs.readFileSync('dist/regions/index.html','utf8');
  assert.match(regions,/const defaultRegionalPortrait='\/region-leaders\/optimized\/no-photo\.jpg'/);
  assert.doesNotMatch(regions,/r\.name==='Ленинградская область'\?r\.image:''/);
  assert.equal(fs.existsSync('dist/region-leaders/optimized/no-photo.jpg'),true);
  assert.match(regions,/region-leader-photo--placeholder/);
});

test('publishes every regional leader as surname name patronymic and adds the Karelia chair',()=>{
  const regions=fs.readFileSync('dist/regions/index.html','utf8');
  const start=regions.indexOf('[',regions.indexOf('const districts='));
  const end=regions.indexOf('];',start)+1;
  const districts=JSON.parse(regions.slice(start,end));
  const byName=Object.fromEntries(districts.flatMap(d=>d.regions).map(r=>[r.name,r]));
  assert.equal(byName['Республика Карелия'].leader,'Цвибель Дмитрий Григорьевич');
  assert.equal(byName['Костромская область'].leader,'Ганин Павел');
  const patronymic=/(?:ович|евич|ьевич|ич|овна|евна|ьевна|ична|инична)$/i;
  for(const region of Object.values(byName)){
    const people=region.leaders?.map(person=>person.name)||[region.leader];
    for(const name of people.filter(Boolean)){
      const parts=name.trim().split(/\s+/);
      if(parts.length===3)assert.match(parts[2],patronymic,`${region.name}: ${name}`);
    }
  }
});

test('approved landscape portraits fill their white 4:5 frames at a readable scale',()=>{
  const files=[
    'bryansk-titelman.jpg','moscow-yakushev.jpg','vologda-viktorov.jpg',
    'karelia-tsvibel.jpg','nizhny-novgorod-turaeva.jpg','penza-zheltova.jpg','mordovia-drobin.jpg',
    'tatarstan-pliskin.jpg','samara-kogan.jpg','mark-goldin.jpg','mikhail-oshtrakh.jpg'
  ];
  for(const file of files){
    const portrait=`region-leaders/optimized/${file}`;
    const ratio=Number(execFileSync('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File','tests/measure-portrait-content.ps1',portrait],{encoding:'utf8'}).trim());
    assert.ok(ratio>=0.68,`${file} remains too small in its frame (${ratio})`);
  }
  for(const file of ['irkutsk-pikersky.jpg']){
    const portrait=`region-leaders/optimized/${file}`;
    const ratio=Number(execFileSync('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File','tests/measure-portrait-content.ps1',portrait],{encoding:'utf8'}).trim());
    assert.ok(ratio>=0.58,`${file} remains too small in its frame (${ratio})`);
  }
});
test('keeps financial reports inside documents and redirects the legacy route',()=>{
  const documents=fs.readFileSync('dist/documents/index.html','utf8');
  const reports=fs.readFileSync('dist/reports/index.html','utf8');
  assert.doesNotMatch(documents,/Источник: старый сайт ФЕНКА/);
  assert.match(documents,/id="financial-reports"/);
  assert.match(documents,/Финансовая отчётность/);
  for(const year of ['2022','2021','2020']) assert.match(documents,new RegExp(`Финансовый отчёт ОО «ФЕНКА» за ${year} год`));
  assert.match(reports,/url=\/documents\/#financial-reports/);
  assert.doesNotMatch(reports,/class="reports-grid"/);
  for(const file of ['index.html','about/index.html','regions/index.html','documents/index.html','media/heritage/index.html','news/index.html','projects/zabota-o-svoih/index.html']){
    const page=fs.readFileSync(`dist/${file}`,'utf8');
    assert.ok(!/href="\/reports\/"/.test(page),`${file} has no separate reports navigation link`);
  }
});
test('all recovered document originals are local downloads',()=>{
  const documents=fs.readFileSync('dist/documents/index.html','utf8');
  const cards=[...documents.matchAll(/<a class="(?:document-row|report-card)"([^>]*)>(.*?)<\/a>/gs)];
  assert.equal(cards.length,22,'Keep all other document and report links');
  const downloads=cards.filter(([,attributes])=>/\sdownload(?:\s|$)/.test(attributes));
  const filenames=downloads.map(([,attributes,body])=>{
    const url=attributes.match(/href="\/documents\/files\/([a-z0-9._-]+)"/i);
    assert.ok(url,`Expected a local download, got: ${attributes}`);
    assert.match(attributes,/\sdownload(?:\s|$)/);
    assert.doesNotMatch(attributes,/\btarget=/);
    assert.match(body,/Скачать/);
    assert.ok(fs.statSync(`dist/documents/files/${url[1]}`).size>0);
    assert.deepEqual(fs.readFileSync(`dist/documents/files/${url[1]}`),fs.readFileSync(`site-assets/documents/${url[1]}`));
    return url[1];
  });
  assert.deepEqual(filenames.sort(),fs.readdirSync('site-assets/documents').sort());
  assert.equal(cards.filter(([,a])=>a.includes('href="https://fenka.online/wp-content/uploads/2018/06/')).length,0);
  if(!filenames.includes('financial-report-2022.pdf'))assert.ok(cards.some(([,a,body])=>a.includes('href="https://disk.yandex.ru/i/ZABS_y82JjFctw"')&&body.includes('за 2022 год')&&body.includes('Открыть отчёт')));
});
test('describes the current domain and actual form delivery',()=>{
  const privacy=fs.readFileSync('dist/privacy/index.html','utf8');
  assert.match(privacy,/Согласие на обработку персональных данных/);
  assert.match(privacy,/Общественная организация «Федеральная еврейская национально-культурная автономия» \(ОО «ФЕНКА»\)/);
  assert.match(privacy,/www\.fenka-rus\.ru/);
  assert.match(privacy,/info@fenkar\.ru/);
  assert.match(privacy,/115093, г\. Москва, пер\. Партийный, д\. 1, корп\. 57, стр\. 3/);
  assert.match(privacy,/FormSubmit/);
  assert.doesNotMatch(privacy,/#(?:SITE_URL|PD_TERMS_PAGE_URL|LEGAL_NAME|ADMIN_EMAIL|LEGAL_ADDRESS)#/);
});
test('migrates head office contacts with safe actionable links and map',()=>{
  const contacts=fs.readFileSync('dist/contacts/index.html','utf8');
  assert.match(contacts,/Головной офис/);
  assert.match(contacts,/\+7 \(903\) 130-11-43/);
  assert.match(contacts,/\+7 \(499\) 130-11-43/);
  assert.match(contacts,/mailto:info@fenkar\.ru/);
  assert.match(contacts,/115093, г\. Москва, пер\. Партийный, д\. 1, корп\. 57, стр\. 3/);
  assert.match(contacts,/101000, г\. Москва, Подсосенский пер\., 21, стр\. 1/);
  assert.match(contacts,/yandex\.ru\/map-widget\/v1\/-\/CCUo5UHeGC/);
  assert.doesNotMatch(contacts,/promeco73\.ru/);
});
test('migrates all leadership records and approved council portraits',()=>{
  const leadership=fs.readFileSync('dist/leadership/index.html','utf8');
  for(const name of ['Мельников Сергей Евгеньевич','Дабакаров Игорь Амнерович','Захарьяев Герман Рашбилович','Борода Александр Моисеевич','Голухов Георгий Натанович','Гольдин Марк Эльевич','Оштрах Михаил Иосифович','Энгель Виктория Михайловна','Кацнельсон Геннадий Борисович','Юсфин Елена Леонидовна','Вейсман Ирина Зиновьевна','Литвак Игорь Маркович','Типикин Павел Николаевич','Шальмиев Ерухом Илизирович']) assert.match(leadership,new RegExp(name));
  assert.match(leadership,/Президент/);
  assert.match(leadership,/Исполнительный Вице-президент/);
  assert.equal((leadership.match(/class="leadership-card"/g)||[]).length,14);
  assert.doesNotMatch(leadership,/wp-content\/uploads/);
  assert.doesNotMatch(leadership,/Состав перенесён со страницы/);
  const portraits={
    'sergey-melnikov.webp':'Мельников Сергей Евгеньевич',
    'igor-dabakarov.jpg':'Дабакаров Игорь Амнерович',
    'german-zakharyaev.png':'Захарьяев Герман Рашбилович',
    'alexander-boroda.png':'Борода Александр Моисеевич',
    'georgy-golukhov.png':'Голухов Георгий Натанович',
    'mark-goldin.png':'Гольдин Марк Эльевич',
    'mikhail-oshtrakh.png':'Оштрах Михаил Иосифович',
    'victoria-engel.jpg':'Энгель Виктория Михайловна',
    'gennady-katsnelson.png':'Кацнельсон Геннадий Борисович',
    'elena-yusfin.png':'Юсфин Елена Леонидовна',
    'irina-veysman.png':'Вейсман Ирина Зиновьевна',
    'igor-litvak.png':'Литвак Игорь Маркович',
    'pavel-tipikin.png':'Типикин Павел Николаевич',
    'erukhom-shalmiev.png':'Шальмиев Ерухом Илизирович'
  };
  for(const [file,name] of Object.entries(portraits)){
    const optimized=file.replace(/\.(?:png|jpe?g)$/i,'.jpg');
    assert.match(leadership,new RegExp(`leadership-photos/optimized/${optimized}[\\s\\S]{0,900}${name}`));
    assert.equal(fs.existsSync(`dist/leadership-photos/optimized/${optimized}`),true);
  }
  for(const name of ['Захарьяев Герман Рашбилович','Борода Александр Моисеевич','Голухов Георгий Натанович']){
    assert.match(leadership,new RegExp(`Вице-президент[\\s\\S]{0,160}${name}`));
  }
  const council=leadership.match(/<section class="leadership-grid"[\s\S]*?<\/section>/)?.[0]||'';
  const vicePresidents=['Борода Александр Моисеевич','Голухов Георгий Натанович','Захарьяев Герман Рашбилович'];
  assert.ok(vicePresidents.every((name,index)=>index===0||council.indexOf(vicePresidents[index-1])<council.indexOf(name)));
  for(const card of council.match(/<article class="leadership-card">[\s\S]*?<\/article>/g)||[]){
    assert.match(card,/leadership-card__contacts/);
  }
});
test('uses the newly supplied portrait of president Sergey Melnikov',()=>{
  const sourceHash=crypto.createHash('sha256').update(fs.readFileSync('leadership-photos/sergey-melnikov.webp')).digest('hex');
  assert.equal(sourceHash,'070c345d8602330778a0df0be10a67f8d2413d043430326cc112c29cf7b6a6e4');
  assert.equal(fs.existsSync('leadership-photos/sergey-melnikov.png'),false,'legacy PNG must not overwrite the approved WEBP during optimization');
  const publishedHash=crypto.createHash('sha256').update(fs.readFileSync('dist/leadership-photos/optimized/sergey-melnikov.webp')).digest('hex');
  assert.equal(publishedHash,'6584b91aca25950ca08884b65fabf652816728383ff5e97a6f7fcfbadab7bfe9','published portrait must use the optimized full-length WEBP');
  const leadership=fs.readFileSync('dist/leadership/index.html','utf8');
  assert.match(leadership,/leadership-card__portrait--melnikov[\s\S]*?\/leadership-photos\/optimized\/sergey-melnikov\.webp\?v=20261116-melnikov3/);
  assert.match(fs.readFileSync('shared/leadership-photos.css','utf8'),/\.leadership-card__portrait--melnikov img\s*\{[^}]*object-fit:\s*contain[^}]*object-position:\s*center bottom/);
});

test('every leadership card opens an accessible internal profile with official information',()=>{
  const leadership=fs.readFileSync('dist/leadership/index.html','utf8');
  assert.equal(fs.existsSync('dist/shared/leadership-profiles.js'),true,'leadership profile behavior is not published');
  const behavior=fs.readFileSync('dist/shared/leadership-profiles.js','utf8');
  assert.equal((leadership.match(/data-leadership-id="[^"]+"/g)||[]).length,14);
  assert.equal((leadership.match(/class="leadership-card__open"/g)||[]).length,14);
  assert.match(leadership,/<dialog class="leadership-profile" id="leadershipProfileDialog"/);
  assert.match(leadership,/aria-labelledby="leadershipProfileName"/);
  assert.match(leadership,/type="application\/json" id="leadershipProfilesData"/);
  for(const phrase of [
    'Мельников Сергей Евгеньевич родился 22 августа 1959 года в г. Москве.',
    'Родился 2 сентября 1975г. в г.Самарканде.',
    'известный бизнесмен и меценат',
    'Родился 24 июня 1960 года в городе Москва.',
    'Президент ЕНКА Удмуртской Республики.',
    'Президент ЕНКА Свердловской области',
    'Крупный предприниматель, который руководит многопрофильным бизнесом'
  ]) assert.ok(leadership.includes(phrase),phrase);
  assert.match(behavior,/showModal\(\)/);
  assert.match(behavior,/event\.key === 'Escape'/);
  assert.match(behavior,/lastTrigger\.focus\(\)/);
});

test('president profile contains the approved Word of the President',()=>{
  const leadership=fs.readFileSync('dist/leadership/index.html','utf8');
  const statement='Сохраняя многовековые традиции еврейского народа, мы не просто бережём прошлое — мы закладываем фундамент будущего. Наша миссия — объединять поколения, укреплять общины и создавать новые возможности для развития еврейской жизни в России. Ведь народ силён, пока жива его память, крепко его единство и есть кому продолжить его дело.';
  assert.match(leadership,/Слово президента/);
  assert.ok(leadership.includes(statement));
});

test('Dabakarov profile omits outdated public roles',()=>{
  const leadership=fs.readFileSync('dist/leadership/index.html','utf8');
  assert.ok(leadership.includes('членом Совета по делам национальностей при Губернаторе Ульяновской области'));
  assert.ok(leadership.includes('членом Общественной палаты Ульяновской области'));
  assert.doesNotMatch(leadership,/членом Генеральной Ассамблеи Евроазиатского еврейского конгресса/);
  assert.doesNotMatch(leadership,/депутатом Европейского еврейского парламента/);
  assert.doesNotMatch(leadership,/членом Совета и Генеральным директором ФЕНКА/);
});
test('leadership hero omits the generic placeholder description',()=>{
  const leadership=fs.readFileSync('dist/leadership/index.html','utf8');
  const contacts=fs.readFileSync('dist/contacts/index.html','utf8');
  assert.doesNotMatch(leadership,/Раздел ФЕНКА подготовлен для размещения актуальной и проверенной информации\./);
  assert.doesNotMatch(contacts,/Раздел ФЕНКА подготовлен для размещения актуальной и проверенной информации\./);
});
test('leadership page has one harmonious title and a dedicated compact hero',()=>{
  const leadership=fs.readFileSync('dist/leadership/index.html','utf8');
  assert.equal((leadership.match(/Руководство и Совет ФЕНКА/g)||[]).length,1);
  assert.match(leadership,/<section class="section-hero section-hero--leadership">/);
  assert.match(leadership,/<h1>Руководство и Совет ФЕНКА<\/h1>/);
  assert.doesNotMatch(leadership,/<h1>Руководство<\/h1>/);
  assert.doesNotMatch(leadership,/class="leadership-intro"/);
});

test('leadership portraits use lightweight stable 4:5 frames on mobile',()=>{
  const leadership=fs.readFileSync('dist/leadership/index.html','utf8');
  const css=fs.readFileSync('dist/shared/leadership-photos.css','utf8');
  const mobile=css.match(/@media \(max-width: 600px\) \{[\s\S]*\}\s*$/)?.[0]||'';
  assert.match(mobile,/grid-template-columns:\s*1fr/);
  assert.match(mobile,/aspect-ratio:\s*4\s*\/\s*5/);
  assert.match(css,/object-fit:\s*contain/);
  assert.match(leadership,/width="720" height="900" loading="lazy" decoding="async"/);
  assert.match(leadership,/\/leadership-photos\/optimized\/[^"]+\.jpg/);
  assert.doesNotMatch(mobile,/104px/);
});

test('published portrait payload stays mobile friendly',()=>{
  const folders=['dist/leadership-photos/optimized','dist/region-leaders/optimized'];
  const files=folders.flatMap(folder=>fs.readdirSync(folder).map(name=>`${folder}/${name}`));
  assert.ok(files.length>=50,'optimized portrait set is incomplete');
  for(const file of files)assert.ok(fs.statSync(file).size<=180*1024,`${file} exceeds 180 KB`);
  assert.ok(files.reduce((sum,file)=>sum+fs.statSync(file).size,0)<=7*1024*1024,'portrait payload exceeds 7 MB');
});

test('portrait normalization uses a plain white 4:5 canvas without cropping or tinted panels',()=>{
  const optimizer=fs.readFileSync('scripts/optimize-portraits.ps1','utf8');
  const leadershipCss=fs.readFileSync('shared/leadership-photos.css','utf8');
  const regions=fs.readFileSync('dist/regions/index.html','utf8');
  assert.match(optimizer,/graphics\.Clear\(\[System\.Drawing\.Color\]::White\)/);
  assert.match(optimizer,/Get-ContainRectangle \$source\.Width \$source\.Height \$Width \$Height/);
  assert.doesNotMatch(optimizer,/LinearGradientBrush|shadowBounds|DrawRectangle\(\$border/);
  assert.match(leadershipCss,/\.leadership-card__portrait[^\{]*\{[^}]*background:\s*#fff/s);
  assert.match(leadershipCss,/object-fit:\s*contain/);
  assert.doesNotMatch(leadershipCss,/#edf4f8/);
  assert.match(regions,/\.region-leader-photo\{[^}]*background:#fff/);
  assert.match(regions,/\.region-person-photo\{[^}]*background:#fff/);
  assert.match(regions,/\.leadership-preview\{[^}]*background:#fff/);
  assert.match(regions,/\.region-card__leader\{[^}]*background:#fff/);
});
test('youth department is a working media-free section ready for approved content',()=>{
  const youth=fs.readFileSync('dist/youth/index.html','utf8');
  assert.match(youth,/<h1>Молодёжный департамент ФЕНКА<\/h1>/);
  for(const title of ['О департаменте','Направления работы','Команда','Проекты','Новости']) assert.match(youth,new RegExp(title));
  assert.match(youth,/href="\/youth\/" aria-current="page">МолДеп<\/a>/);
  assert.doesNotMatch(youth,/<img[^>]+class="youth/);
});
test('migrates the complete official about content into a structured page',()=>{
  execFileSync(process.execPath,['scripts/build-site.cjs']);
  const about=fs.readFileSync('dist/about/index.html','utf8');
  assert.match(about,/Миссия ОО «ФЕНКА»/);
  assert.match(about,/содействие формированию толерантности и гражданского общества в России/i);
  assert.match(about,/сохранение национальной самобытности, развитие еврейского языка, образования, национальной культуры/);
  for(const title of ['Сохранение национальной культуры','Национальное образование','Национальные традиции','Доступ к культурному наследию','Поддержка еврейской общины','Культурная жизнь','Диалог с государством','Межнациональное сотрудничество']) assert.ok(about.includes(title));
  assert.equal((about.match(/class="about-direction"/g)||[]).length,8);
  assert.match(about,/Как ФЕНКА реализует свои задачи/);
  assert.match(about,/создаёт библиотеки, клубы, музеи и мемориалы/);
  for(const phrase of ['на основе исторического опыта жизни еврейской общины','органами государственной власти и местного самоуправления','свидетельства очевидцев','различных форм образования детей и взрослых','за счёт средств ОО «ФЕНКА»','увековечиванию памяти евреев — жителей России','специальных пилотных проектов ОО «ФЕНКА»','лидеров (профессионалов и добровольцев)']) assert.ok(about.includes(phrase));
  assert.match(about,/Восемь перспективных направлений/);
  assert.doesNotMatch(about,/Раздел ФЕНКА подготовлен для размещения актуальной и проверенной информации/);
  assert.doesNotMatch(about,/Раздел наполняется|Структура раздела/);
});
test('about page has a responsive federal-modern presentation',()=>{
  const css=fs.readFileSync('shared/about.css','utf8');
  for(const selector of ['.section-hero--about','.about-mission','.about-task-grid','.about-methods','.about-directions','.about-links']) assert.match(css,new RegExp(selector.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
  assert.match(css,/\.about-task-grid\{[^}]*grid-template-columns:repeat\(2/);
  assert.match(css,/@media\(max-width:760px\)/);
  assert.match(css,/\.about-task-grid,\.about-directions,\.about-links\{grid-template-columns:1fr\}/);
  assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
});

test('published pages contain no links that jump to the top as placeholders',()=>{
  const pages=['dist/index.html','dist/regions/index.html'];
  for(const page of pages){
    const html=fs.readFileSync(page,'utf8');
    assert.doesNotMatch(html,/href=["']#["']/i,`${page} must not contain href="#"`);
  }
  const home=fs.readFileSync('dist/index.html','utf8');
  assert.match(home,/href="\/leadership\/">Руководство/);
  assert.match(home,/href="\/documents\/">Документы/);
  const shellJs=fs.readFileSync('dist/shared/site-shell.js','utf8');
  assert.match(shellJs,/\.global-nav a\[href="\/reports\/"\],\.global-footer a\[href="\/reports\/"\]/);
});

test('projects archive is fully migrated into internal catalogue and detail pages',()=>{
  const catalogue=fs.readFileSync('dist/projects/index.html','utf8');
  assert.equal((catalogue.match(/class="project-card(?:\s|\")/g)||[]).length,26);
  assert.doesNotMatch(catalogue,/project-card__number/);
  assert.doesNotMatch(catalogue,/Видеоролики на канале ФЕНКА/);
  assert.equal(fs.existsSync('dist/projects/videoroliki-na-kanale-fenka/index.html'),false);
  assert.doesNotMatch(catalogue,/Структура раздела|Раздел наполняется/);
  assert.doesNotMatch(catalogue,/Архив объединяет 25 программ ФЕНКА|class="projects-intro"/);
  for(const title of ['Память и будущее','Международный фестиваль еврейской музыки в Казани','Культурный отдел ФЕНКА','Новые горизонты','Синергия','Цикл экскурсий «Еврейская Москва»'])assert.match(catalogue,new RegExp(title));
  for(const slug of ['pamyat-i-budushhee','festival-evrejskoj-muzyki','kulturnyj-otdel','shkola-liderov-fenka','sinergiya']){
    const file=`dist/projects/${slug}/index.html`;
    assert.equal(fs.existsSync(file),true,`${file} is missing`);
    const detail=fs.readFileSync(file,'utf8');
    assert.match(detail,/href="\/projects\/"/);
    assert.doesNotMatch(detail,/fenka\.online\/project\//);
  }
  const memory=fs.readFileSync('dist/projects/pamyat-i-budushhee/index.html','utf8');
  assert.match(memory,/основы проектной деятельности/);
  assert.match(memory,/форматы культурно-просветительских мероприятий/);
});
test('publishes the Code of Heritage flagship project from the approved brief',()=>{
  const homepage=fs.readFileSync('dist/index.html','utf8');
  const catalogue=fs.readFileSync('dist/projects/index.html','utf8');
  const detail=fs.readFileSync('dist/projects/kod-naslediya/index.html','utf8');
  assert.match(homepage,/Код наследия/);
  assert.match(homepage,/href="\/projects\/kod-naslediya\/"/);
  assert.match(catalogue,/Цифровая память еврейской жизни России/);
  assert.match(catalogue,/href="\/projects\/kod-naslediya\/"/);
  const heritageCard=catalogue.match(/<a class="project-card[^>]*href="\/projects\/kod-naslediya\/">[\s\S]*?<\/a>/)?.[0]||'';
  assert.doesNotMatch(heritageCard,/project-card__number/);
  for(const text of ['У каждого народа есть история','Помогите сохранить историю','Исследовать медиатеку','Пополнить коллекцию','Стать частью наследия'])assert.match(detail,new RegExp(text));
  assert.match(detail,/href="\/media\/heritage\/"/);
  assert.match(detail,/href="#heritage-contribute"/);
  assert.match(detail,/href="\/support\/"/);
  assert.match(detail,/class="heritage-support"/);
  const heritageCss=fs.readFileSync('dist/shared/heritage-project.css','utf8');
  assert.match(heritageCss,/\.heritage-support h2\{[^}]*color:#fff/);
  assert.match(detail,/class="heritage-banner"/);
  assert.match(detail,/class="heritage-action-grid"/);
  assert.match(detail,/Код наследия — цифровая медиатека еврейской жизни России/);
  assert.doesNotMatch(detail,/class="heritage-hero__grid"/);
  assert.doesNotMatch(detail,/<small>0[123]<\/small>/);
  assert.equal(fs.existsSync('dist/assets/projects/kod-naslediya.jpg'),true);
});

test('publishes all eight projects from the approved project brief in the flagship layout',()=>{
  const projects=[
    ['kinoklub-fenka-v-dome-narodov-rossii','Больше, чем кино. Пространство, которое объединяет.','Иногда один фильм способен рассказать больше, чем сотни книг.','Афиша кинопоказов'],
    ['shalom-rossiya','Открывай историю. Находи пары. Сохраняй память.','Можно ли познакомиться с историей целого народа, просто играя?','Получить игру'],
    ['sinagogi-mira','У каждого здания — своя история. У каждой истории — своя душа.','Меняются города и поколения, но архитектура продолжает хранить удивительные истории.','Исследовать синагоги мира'],
    ['onko-stop','Поддерживаем науку. Даём открытиям шанс.','Научное открытие может изменить тысячи жизней. Но сначала кто-то должен дать ему шанс.','Узнать о программе'],
    ['zabota-o-svoih','Мы рядом с теми, кто всегда рядом с другими.','ФЕНКА реализует программу поддержки и оздоровления председателей региональных еврейских национально-культурных автономий.','Узнать о программе'],
    ['fishki-ot-ilezera-i-mishki','Готовим вместе. Сохраняем традиции. Становимся ближе.','У каждой семьи есть особенные рецепты. Но самый главный — когда все собираются вместе.','Посмотреть рецепты'],
    ['festival-evrejskoj-muzyki','Разные культуры. Разные поколения. Одна музыка, которая объединяет.','У музыки нет национальности. Но у каждого народа есть мелодии, в которых живёт его история.','О фестивале'],
    ['pamyat-i-budushhee','Помним прошлое. Сохраняем будущее.','Мы не можем изменить прошлое. Но можем сделать всё, чтобы его трагедии не повторились.','Стать участником']
  ];
  for(const [slug,slogan,intro,action] of projects){
    const detail=fs.readFileSync(`dist/projects/${slug}/index.html`,'utf8');
    for(const text of [slogan,intro,action]) assert.ok(detail.includes(text),`${slug} must include: ${text}`);
    assert.match(detail,/class="heritage-banner"/);
    assert.match(detail,/class="heritage-action-grid"/);
    assert.match(detail,/class="heritage-support"/);
  }
});

test('publishes the approved care and Jewish Moscow tour programs with supplied covers',()=>{
  const catalogue=fs.readFileSync('dist/projects/index.html','utf8');
  const care=fs.readFileSync('dist/projects/zabota-o-svoih/index.html','utf8');
  const tours=fs.readFileSync('dist/projects/tsikl-ekskursij-evrejskaya-moskva/index.html','utf8');
  for(const text of ['председателей региональных еврейских национально-культурных автономий','один раз в год пройти санаторно-курортное оздоровление','Забота о тех, кто заботится о других'])assert.match(care,new RegExp(text));
  assert.match(care,/<a href="#project-application"[^>]*><strong>Узнать о программе<\/strong>/);
  assert.doesNotMatch(care,/Подать заявку/);
  for(const text of ['Цикл экскурсий «Еврейская Москва»','История, которая оживает на улицах города','архитектурными памятниками, историческими кварталами','история живёт, пока мы её помним'])assert.match(tours,new RegExp(text));
  for(const slug of ['zabota-o-svoih','tsikl-ekskursij-evrejskaya-moskva']){
    const cover=`/assets/projects/${slug}.jpg`;
    assert.equal(fs.existsSync(`dist${cover}`),true,`${slug}.jpg is missing`);
    assert.match(catalogue,new RegExp(cover.replaceAll('/','\\/')));
  }
});

test('publishes the twelve fully written FENKA projects in the flagship layout',()=>{
  const supportOnly=new Set([
    'edinstvo-natsij',
    'vinogradniki-akivy',
    'den-spaseniya-i-osvobozhdeniya',
    'vserossijskaya-programma-etnicheskoe-raznoobrazie-sila-rossii',
    'strana-geroev-2',
    'kinoforum-rukopozhatie',
    'litsa-rossii',
    'klub-mezhnatsionalnyh-initsiativ',
    'rossiya-mnogonatsionalnaya'
  ]);
  const projects=[
    ['kulturnyj-otdel','Культурный отдел ФЕНКА','Сохраняем наследие. Вдохновляем поколения. Объединяем культуры.','Культура живёт, пока её помнят.','Наша цель — не просто сохранить наследие предков','Наши мероприятия'],
    ['edinstvo-natsij','Единство наций','Разные традиции. Общие ценности. Одна большая дружба.','Дети не рождаются с предрассудками.','Наша цель — воспитать поколение','Поддержать проект'],
    ['vinogradniki-akivy','Виноградники Акивы','Мудрость поколений. Ответы для сегодняшнего дня.','Мир меняется каждый день.','культурное наследие — это не только история прошлого','Поддержать проект'],
    ['den-spaseniya-i-osvobozhdeniya','День спасения и освобождения','Помним подвиг. Чтим героев. Передаём память.','Они сражались не только за Победу.','истинной ценности мира, человеческой жизни','Поддержать проект'],
    ['vserossijskaya-programma-etnicheskoe-raznoobrazie-sila-rossii','Этническое разнообразие — сила России','Разные культуры. Общие ценности. Единое будущее.','В России живут десятки народов','различия между нами не разделяют, а обогащают','Поддержать проект'],
    ['litsa-rossii-xxi-vek','Лица России. XXI век','Разные лица. Разные истории. Одна страна.','У каждой страны есть своё лицо.','Проект реализован с использованием гранта','Посмотреть книгу-альбом'],
    ['shkola-liderov-fenka','Новые горизонты','Новое поколение лидеров. Новые возможности для общин.','Будущее не появляется само.','сформировать сильную команду молодых лидеров','Стать участником'],
    ['strana-geroev-2','Страна героев','Разные судьбы. Сильные поступки. Одна страна.','Герои не всегда носят награды.','героизм не зависит от национальности','Поддержать проект'],
    ['kinoforum-rukopozhatie','Кинофорум «Рукопожатие»','Рукопожатие — первый шаг к примирению.','Иногда, чтобы понять другого человека','уважение и диалог способны преодолеть','Поддержать проект'],
    ['litsa-rossii','Лица России','37 историй. 37 судеб. Одна страна.','У каждого народа — своя история.','национальная идентичность и общероссийское единство','Поддержать проект'],
    ['klub-mezhnatsionalnyh-initsiativ','Клуб межнациональных инициатив','Объединяем опыт. Развиваем инициативы. Создаём будущее.','Большие перемены начинаются с небольших инициатив.','25 готовых к реализации межнациональных инициатив','Поддержать проект'],
    ['rossiya-mnogonatsionalnaya','Россия многонациональная','Разные народы. Уникальные традиции. Одна Россия.','У России тысячи лиц','сохранить культурную память','Поддержать проект']
  ];
  const catalogue=fs.readFileSync('dist/projects/index.html','utf8');
  for(const [slug,title,slogan,intro,detailText,action] of projects){
    const detail=fs.readFileSync(`dist/projects/${slug}/index.html`,'utf8');
    for(const text of [title,slogan,intro,detailText,action]) assert.ok(detail.includes(text),`${slug} must include: ${text}`);
    assert.match(detail,/class="heritage-banner"/);
    if(supportOnly.has(slug))assert.doesNotMatch(detail,/class="heritage-action-grid"/);
    else assert.match(detail,/class="heritage-action-grid"/);
    assert.match(detail,/class="heritage-support"/);
    const card=catalogue.match(new RegExp(`<a class="project-card[^>]*href="/projects/${slug}/">[\\s\\S]*?</a>`))?.[0]||'';
    assert.doesNotMatch(card,/project-card__number/);
  }
});

test('uses the six supplied project covers without numbering their catalogue cards',()=>{
  const slugs=['kinoklub-fenka-v-dome-narodov-rossii','shalom-rossiya','sinagogi-mira','onko-stop','zabota-o-svoih','festival-evrejskoj-muzyki'];
  const catalogue=fs.readFileSync('dist/projects/index.html','utf8');
  for(const slug of slugs){
    assert.equal(fs.existsSync(`dist/assets/projects/${slug}.jpg`),true,`${slug}.jpg is missing`);
    const card=catalogue.match(new RegExp(`<a class="project-card[^>]*href="/projects/${slug}/">[\\s\\S]*?</a>`))?.[0]||'';
    assert.match(card,new RegExp(`/assets/projects/${slug}\\.jpg`));
    assert.doesNotMatch(card,/project-card__number/);
  }
});

test('publishes the supplied project covers and fills every project frame without side fields',()=>{
  const slugs=[
    'rossiya-mnogonatsionalnaya',
    'ruka-druzhby',
    'dialog',
    'strana-geroev',
    'litsa-rossii',
    'klub-mezhnatsionalnyh-initsiativ',
    'shkola-liderov-fenka',
    'edinstvo-natsij',
    'fishki-ot-ilezera-i-mishki',
    'mezhdunarodnyj-forum-evrejskoj-molodyozhi',
    'litsa-rossii-xxi-vek',
    'den-spaseniya-i-osvobozhdeniya',
    'vinogradniki-akivy',
    'kulturnyj-otdel'
  ];
  const catalogue=fs.readFileSync('dist/projects/index.html','utf8');
  const styles=fs.readFileSync('dist/shared/projects.css','utf8');
  const flagshipStyles=fs.readFileSync('dist/shared/heritage-project.css','utf8');
  for(const slug of slugs){
    const cover=`/assets/projects/${slug}.jpg`;
    const pageSlug=slug==='strana-geroev'?'sinergiya':slug;
    assert.equal(fs.existsSync(`dist${cover}`),true,`${slug}.jpg is missing`);
    const card=catalogue.match(new RegExp(`<a class="project-card[^>]*href="/projects/${pageSlug}/">[\\s\\S]*?</a>`))?.[0]||'';
    assert.match(card,new RegExp(cover.replaceAll('/','\\/')));
    const detail=fs.readFileSync(`dist/projects/${pageSlug}/index.html`,'utf8');
    assert.match(detail,new RegExp(cover.replaceAll('/','\\/')));
  }
  assert.match(styles,/\.project-card__cover\{[^}]*aspect-ratio:16\/9/);
  assert.match(styles,/\.project-detail__cover\{[^}]*aspect-ratio:16\/9/);
  assert.match(styles,/\.project-card__cover img,.project-detail__cover img\{object-fit:cover\}/);
  assert.match(flagshipStyles,/\.heritage-banner img\{object-fit:cover\}/);
});

test('publishes the supplied Country of Heroes cover on its card and detail page',()=>{
  const slug='strana-geroev-2';
  const cover=`/assets/projects/${slug}.jpg`;
  const catalogue=fs.readFileSync('dist/projects/index.html','utf8');
  const card=catalogue.match(new RegExp(`<a class="project-card[^>]*href="/projects/${slug}/">[\\s\\S]*?</a>`))?.[0]||'';
  const detail=fs.readFileSync(`dist/projects/${slug}/index.html`,'utf8');
  assert.equal(fs.existsSync(`dist${cover}`),true,`${slug}.jpg is missing`);
  assert.match(card,new RegExp(cover.replaceAll('/','\\/')));
  assert.match(detail,new RegExp(cover.replaceAll('/','\\/')));
});

test('every project card and detail page uses its locally hosted cover',()=>{
  const projects=require('../site/projects-data.cjs');
  const catalogue=fs.readFileSync('dist/projects/index.html','utf8');
  assert.equal((catalogue.match(/class="project-card__cover"/g)||[]).length,projects.length);
  for(const project of projects){
    const jpgSlugs=new Set(['kod-naslediya','kinoklub-fenka-v-dome-narodov-rossii','shalom-rossiya','sinagogi-mira','onko-stop','zabota-o-svoih','festival-evrejskoj-muzyki','rossiya-mnogonatsionalnaya','ruka-druzhby','dialog','strana-geroev','strana-geroev-2','litsa-rossii','klub-mezhnatsionalnyh-initsiativ','shkola-liderov-fenka','edinstvo-natsij','fishki-ot-ilezera-i-mishki','mezhdunarodnyj-forum-evrejskoj-molodyozhi','litsa-rossii-xxi-vek','den-spaseniya-i-osvobozhdeniya','vinogradniki-akivy','kulturnyj-otdel','tsikl-ekskursij-evrejskaya-moskva']);
    const cover=`/assets/projects/${project.slug}${jpgSlugs.has(project.slug)?'.jpg':'.webp'}`;
    assert.equal(fs.existsSync(`dist${cover}`),true,`${cover} is missing`);
    assert.match(catalogue,new RegExp(cover.replaceAll('/','\\/')));
    const detail=fs.readFileSync(`dist/projects/${project.slug==='strana-geroev'?'sinergiya':project.slug}/index.html`,'utf8');
    assert.match(detail,new RegExp(cover.replaceAll('/','\\/')));
    assert.match(detail,/class="project-detail__cover"/);
  }
});

test('every project detail page has a prominent support action',()=>{
  const projects=require('../site/projects-data.cjs');
  for(const project of projects){
    const detail=fs.readFileSync(`dist/projects/${project.slug==='strana-geroev'?'sinergiya':project.slug}/index.html`,'utf8');
    assert.match(detail,/<a class="project-support" href="\/support\/">/);
    assert.match(detail,/Поддержать проект|Стать частью наследия/);
    assert.doesNotMatch(detail,/Связаться с ФЕНКА/);
  }
});
