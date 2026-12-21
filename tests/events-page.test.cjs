const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');

let html='';

function luminance(hex){
  const channels=hex.slice(1).match(/../g).map(value=>parseInt(value,16)/255).map(value=>value<=.04045?value/12.92:((value+.055)/1.055)**2.4);
  return .2126*channels[0]+.7152*channels[1]+.0722*channels[2];
}

function contrast(first,second){
  const values=[luminance(first),luminance(second)].sort((a,b)=>b-a);
  return (values[0]+.05)/(values[1]+.05);
}

test.before(()=>{
  execFileSync(process.execPath,['scripts/build-site.cjs']);
  html=fs.readFileSync('dist/events/index.html','utf8');
});

function eventSlice(slug){
  const start=html.indexOf(`data-event-slug="${slug}"`);
  assert.notEqual(start,-1,`event ${slug} is published`);
  const next=html.indexOf('data-event-slug="',start+20);
  return html.slice(start,next===-1?html.length:next);
}

test('publishes ten unique events including the December exhibition and festival',()=>{
  assert.equal((html.match(/data-event-slug="/g)||[]).length,10);
  assert.equal((html.match(/data-event-slug="shenkman-posledniy-polet"/g)||[]).length,1);
  for(const title of [
    'Бимбат. Жизнь над землёй',
    'Из ада в ад',
    'Шенкман. Последний полёт',
    'Образ еврея в советском кино',
    'Каруза',
    'Единство народов — в силе диалога',
    'Новые горизонты — 2026',
    'Виртуальная экскурсия по еврейской Москве',
    'Сквозь века: история еврейского народа',
    '11-й Московский еврейский кинофестиваль'
  ])assert.match(html,new RegExp(title.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
  assert.doesNotMatch(html,/Здесь будут размещены основные материалы|Раздел наполняется/);
});

test('publishes concise copy, dates and supplied posters for the November events',()=>{
  const announcements=[
    {
      slug:'edinstvo-narodov-v-sile-dialoga',
      src:'/assets/events/edinstvo-narodov-2026.jpg',
      alt:'Афиша ежегодной конференции ФЕНКА «Единство народов — в силе диалога»',
      date:'2026-11-23',
      label:'23 ноября 2026',
      copy:'Встреча руководителей региональных автономий, молодёжных лидеров и общественных организаций'
    },
    {
      slug:'novye-gorizonty-2026',
      src:'/assets/events/novye-gorizonty-2026.jpg',
      alt:'Афиша образовательной программы ФЕНКА «Новые горизонты — 2026»',
      date:'2026-11-20',
      endDate:'2026-11-24',
      label:'20–24 ноября 2026',
      copy:'Программа для молодых лидеров еврейских автономий и общественных организаций'
    }
  ];
  for(const item of announcements){
    const event=eventSlice(item.slug);
    assert.match(event,new RegExp(`<img[^>]+src="${item.src.replaceAll('/','\\/')}"[^>]+alt="${item.alt}"`));
    assert.match(event,new RegExp(`datetime="${item.date}"`));
    if(item.endDate)assert.match(event,new RegExp(`datetime="${item.endDate}"`));
    assert.match(event,new RegExp(item.label));
    assert.match(event,new RegExp(item.copy));
    assert.match(event,/<strong>Москва<\/strong>/);
    assert.ok(fs.existsSync(`dist${item.src}`),`${item.src} is copied to the published site`);
  }
  assert.doesNotMatch(eventSlice('edinstvo-narodov-v-sile-dialoga'),/Россия — страна, в которой переплетаются судьбы/);
  assert.doesNotMatch(eventSlice('novye-gorizonty-2026'),/Ведь будущее еврейских общин зависит/);
});

test('presents the section as a general FENKA events listing without cinema-only introductions',()=>{
  assert.match(html,/<h1>Афиша мероприятий ФЕНКА<\/h1>/);
  assert.doesNotMatch(html,/Кино, которое помогает сохранять память|Показы игрового и документального кино/);
  assert.doesNotMatch(html,/Кинопрограмма|Собрали программу в единую хронологию|Афиша и архив показов/);
  assert.doesNotMatch(html,/class="events-intro"/);
});

test('preserves supplied dates, guest times, screening times and addresses without inventing missing facts',()=>{
  for(const datetime of [
    '2025-07-07T15:00','2025-07-07T15:30','2025-12-09T18:00',
    '2026-02-25T17:30','2026-02-25T18:00','2026-04-20T18:30','2026-04-20T19:00',
    '2026-10-05T17:00','2026-10-07T17:00'
  ])assert.match(html,new RegExp(`datetime="${datetime}"`));
  assert.match(html,/Подсосенский пер\., 21, стр\. 1/);
  assert.match(html,/1-я Сокольническая ул\., 8/);
  const shenkman=eventSlice('shenkman-posledniy-polet');
  assert.match(shenkman,/<strong>Москва<\/strong>/);
  assert.doesNotMatch(shenkman,/Киноклуб ФЕНКА/);
  const october=eventSlice('obraz-evreya-v-sovetskom-kino');
  assert.doesNotMatch(october,/Начало (?:показа|просмотра|киносеанса)/);
  assert.match(october,/1918–1953/);
  assert.match(october,/1953–1991/);
});

test('publishes all supplied posters in full without replacing the remaining poster slot',()=>{
  const posters=[
    ['shenkman-posledniy-polet','/assets/events/shenkman-posledniy-polet.webp','Афиша фильма «Шенкман. Последний полёт»'],
    ['karuza','/assets/events/karuza.webp','Афиша фильма «Каруза»'],
    ['bimbat-zhizn-nad-zemley','/assets/events/bimbat-zhizn-nad-zemley.webp','Афиша фильма «Бимбат. Жизнь над землёй»'],
    ['iz-ada-v-ad','/assets/events/iz-ada-v-ad.webp','Афиша фильма «Из ада в ад»']
  ];
  for(const [slug,src,alt] of posters){
    const event=eventSlice(slug);
    assert.match(event,new RegExp(`<img[^>]+src="${src.replaceAll('/','\\/')}"[^>]+alt="${alt}"`));
    assert.doesNotMatch(event,/loading="lazy"/,'event posters are ready when their cards enter view');
    assert.ok(fs.existsSync(`dist${src}`),`${src} is copied to the published site`);
  }
  assert.equal((html.match(/class="event-card__poster-image"/g)||[]).length,9);
  for(const name of ['ea9c35f058984a7d96f7','12e6f7f334c25ec5fd56']){
    assert.deepEqual(fs.readFileSync(`dist/news-images/2026/${name}.webp`),fs.readFileSync(`site-assets/news-images/2026/${name}.webp`));
  }
  assert.deepEqual(fs.readFileSync('dist/assets/events/virtualnaya-ekskursiya-2026-12-21.jpg'),
    fs.readFileSync('site-assets/events/virtualnaya-ekskursiya-2026-12-21.jpg'));
  assert.equal((html.match(/Афиша будет добавлена/g)||[]).length,0);
  const css=fs.readFileSync('dist/shared/events.css','utf8');
  assert.match(css,/\.event-card__poster-image\s*\{[^}]*object-fit:\s*contain/s);
});

test('uses semantic disclosures and adaptive 4:5 poster frames in the published page',()=>{
  assert.match(html,/href="\/shared\/events\.css(?:\?[^"]+)?"/);
  assert.equal((html.match(/href="\/shared\/events\.css(?:\?[^"]+)?"/g)||[]).length,1);
  assert.equal((html.match(/<details class="event-card__details">/g)||[]).length,10);
  assert.equal((html.match(/class="event-card__poster(?: event-card__poster--image)?"/g)||[]).length,10);
  const css=fs.readFileSync('dist/shared/events.css','utf8');
  assert.match(css,/aspect-ratio:\s*4\s*\/\s*5/);
  assert.match(css,/@media\s*\(max-width:\s*720px\)/);
  assert.match(css,/@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(css,/:focus-visible/);
  assert.doesNotMatch(html,/[ \t]+$/m);
  const redText=css.match(/--events-red-text:\s*(#[0-9a-f]{6})/i)?.[1];
  assert.ok(redText,'events text red token is defined');
  assert.ok(contrast(redText,'#ffffff')>=4.5,'small red labels meet WCAG AA on cards');
  assert.ok(contrast(redText,'#f4f7fa')>=4.5,'small red labels meet WCAG AA on the page background');
});

test('all event views load the same calendar script that was used for the static build',()=>{
  const pages=['dist/index.html','dist/events/index.html','dist/projects/tsikl-ekskursij-evrejskaya-moskva/index.html'];
  const tags=pages.map(file=>fs.readFileSync(file,'utf8').match(/<script src="\/shared\/events-calendar\.js\?v=[a-f0-9]{12}" data-events-asof="\d{4}-\d{2}-\d{2}" defer><\/script>/)?.[0]);
  assert.ok(tags[0]);
  assert.ok(tags.every(tag=>tag===tags[0]));
  assert.deepEqual(fs.readFileSync('dist/shared/events-calendar.js'),fs.readFileSync('site/events-content.cjs'));
});
