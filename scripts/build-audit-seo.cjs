const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const dist=process.env.FENKA_AUDIT_OUTPUT?path.resolve(process.env.FENKA_AUDIT_OUTPUT):path.join(root,'dist');
const origin='https://www.fenka-rus.ru';
const read=p=>fs.readFileSync(path.join(dist,p),'utf8');
const write=(p,h)=>fs.writeFileSync(path.join(dist,p),h);
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plain=s=>String(s??'').replace(/<[^>]*>/g,' ').replace(/&(?:amp|nbsp|quot|lt|gt|#39);/g,x=>({'&amp;':'&','&nbsp;':' ','&quot;':'"','&lt;':'<','&gt;':'>','&#39;':"'"}[x])).replace(/\s+/g,' ').trim();
const clip=(s,n=160)=>s.length<=n?s:s.slice(0,n+1).replace(/\s+\S*$/,'')+'…';
const replacePage=(p,fn)=>write(p,fn(read(p)));

function downloads(){
  const source=path.join(root,'site-assets','documents');
  const names=new Set(fs.readdirSync(source));
  replacePage('documents/index.html',h=>h.replace(/<a class="(document-row|report-card)" href="(https:\/\/[^" ]+)" target="_blank" rel="noopener noreferrer">([^]*?)<(i|b)>Открыть(?: отчёт)? →<\/\4><\/a>/g,(card,cls,url,body,tag)=>{
    let file=url.startsWith('https://fenka.online/wp-content/uploads/2018/06/')?url.split('/').pop():url==='https://disk.yandex.ru/i/ZABS_y82JjFctw'?'financial-report-2022.pdf':null;
    if(file==='fz-o-naccult-avtonomii.rtf'){file='fz-o-naccult-avtonomii.mht';body=body.replace('<em>RTF</em>','<em>MHTML</em>')}
    if(!file||!names.has(file))return card;
    if(/\.(rtf|mht)$/i.test(file))body=body.replace('</b>',' — архивная редакция</b>');
    fs.copyFileSync(path.join(source,file),path.join(dist,'documents','files',file));
    return `<a class="${cls}" href="/documents/files/${file}" download>${body}<${tag}>Скачать</${tag}></a>`;
  }));
}

const consent='<label class="inquiry-form__consent"><input type="checkbox" name="consent" data-mail-label="Согласие на обработку персональных данных" required><span>Даю <a href="/privacy/#contact-consent">согласие на обработку персональных данных</a> для ответа на обращение.</span></label>';
const heritageForm='<section class="support-inquiry section-shell" id="heritage-contribute" aria-labelledby="heritage-contribute-title"><h2 id="heritage-contribute-title">Пополнить коллекцию</h2><p>Расскажите о материалах, которыми хотите поделиться. Мы свяжемся с вами и обсудим передачу архива.</p><form class="inquiry-form" method="post" data-mail-form data-mail-recipient="info@fenkar.ru" data-mail-subject="Код наследия — пополнение коллекции"><label>Ваше имя<input name="name" autocomplete="name" data-mail-label="Имя" maxlength="120" required></label><label>Электронная почта для ответа<input type="email" name="email" autocomplete="email" data-mail-label="Email для ответа" maxlength="254" required></label><label>Описание материалов<textarea name="message" data-mail-label="Описание материалов" rows="4" maxlength="4000" required placeholder="Например, фотографии, документы, воспоминания"></textarea></label>'+consent+'<button type="submit" disabled>Отправить предложение <span aria-hidden="true">→</span></button><p class="inquiry-form__status" data-mail-status role="status" aria-live="polite"></p><noscript>Для отправки включите JavaScript или напишите на info@fenkar.ru.</noscript></form></section>';
const newsletterConsent='<div class="home-newsletter__consent"><input id="newsletter-consent" name="consent" type="checkbox" data-mail-label="Согласие на подписку и обработку данных" required><label for="newsletter-consent">Даю <a href="/privacy/#newsletter-consent">согласие на обработку персональных данных и получение новостей ФЕНКА</a>.</label></div>';
const privacy=`<article class="legal-document"><header class="legal-document__header"><p class="legal-document__eyebrow">Персональные данные</p><h2>Информация об обработке персональных данных</h2></header><p>Оператор — Общественная организация «Федеральная еврейская национально-культурная автономия» (ОО «ФЕНКА»). Настоящая информация относится к сайту <a href="${origin}/">www.fenka-rus.ru</a>.</p><p>Юридический адрес: 115093, г. Москва, пер. Партийный, д. 1, корп. 57, стр. 3. Контакт по вопросам обработки данных: <a href="mailto:info@fenkar.ru">info@fenkar.ru</a>.</p><h3>Какие данные и для чего используются</h3><p>Формы обращений собирают указанные посетителем имя, контактные данные, город или регион, тему и содержание обращения в зависимости от выбранной формы. Эти сведения используются для рассмотрения обращения, обратной связи и организации участия в проектах. Форма подписки собирает имя и адрес электронной почты для получения новостей ФЕНКА.</p><h3>Передача данных и работа сайта</h3><p>При отправке формы сведения передаются через внешний сервис FormSubmit (formsubmit.co), который направляет сообщения на info@fenkar.ru. При открытии внешних сервисов, например карт или регистрации на сторонних площадках, действуют их собственные условия обработки данных.</p><p>Не указывайте в свободных полях медицинские сведения, паспортные данные и другие сведения, не необходимые для ответа на обращение.</p><h3>Обращения по вопросам персональных данных</h3><p>Пользователь может запросить информацию об обработке своих данных, их исправление, прекращение обработки или отозвать согласие, направив письмо на <a href="mailto:info@fenkar.ru">info@fenkar.ru</a>. При наличии предусмотренных законом оснований обработка может продолжаться без согласия.</p><section id="contact-consent"><h3>Согласие на обработку персональных данных: обращения</h3><p>Отмечая отдельное поле согласия в форме обращения, я даю ОО «ФЕНКА» согласие на обработку указанных мной данных для рассмотрения обращения и обратной связи: получение, запись, использование, передачу для доставки обращения и удаление. Согласие может быть отозвано по указанному выше адресу. Подписка на новости не является условием отправки обращения.</p></section><section id="newsletter-consent"><h3>Согласие на обработку персональных данных и получение новостей</h3><p>Отмечая отдельное поле согласия при подписке, я даю ОО «ФЕНКА» согласие на обработку моего имени и адреса электронной почты для направления новостей организации. Для прекращения рассылки и отзыва согласия можно написать на info@fenkar.ru.</p></section></article>`;

function forms(){
  replacePage('projects/kod-naslediya/index.html',h=>{
    if(h.includes('id="heritage-contribute"'))return h;
    if(!/<a href="mailto:[^"]+"><strong>Пополнить коллекцию/.test(h))throw Error('Missing heritage action');
    return h.replace(/<a href="mailto:[^"]+"><strong>Пополнить коллекцию/,'<a href="#heritage-contribute"><strong>Пополнить коллекцию').replace('</main>',heritageForm+'</main>').replace('</head>','<link rel="stylesheet" href="/shared/inquiry-forms.css"></head>').replace('</body>','<script src="/mail-forms.js?v=20261115-direct1" defer></script></body>');
  });
  replacePage('projects/zabota-o-svoih/index.html',h=>h.replace('>ЗАЯВКА<','>ИНФОРМАЦИЯ О ПРОГРАММЕ<').replace('>Связаться по проекту<','>Запросить информацию о программе<').replace('Заявка с сайта ФЕНКА — Забота о своих','Запрос информации — Забота о своих').replace('Отправить заявку','Отправить запрос'));
  replacePage('index.html',h=>h.includes('id="newsletter-consent"')?h.replaceAll('/privacy/news/letter-consent','/privacy/#newsletter-consent'):h.replace('<button type="submit">Подписаться</button>',newsletterConsent+'<button type="submit" disabled>Подписаться</button>'));
  replacePage('privacy/index.html',h=>h.replace(/<article class="legal-document">[^]*?<\/article>/,privacy));
  // Keep the consent link distinct from the privacy information on existing forms.
  for(const file of pages(dist)){
    if(file.includes(path.sep+'news'+path.sep))continue;
    const h=fs.readFileSync(file,'utf8');
    const updated=h.replace(/<label\b[^>]*>\s*<input\b[^>]*type="checkbox"[^>]*>[^]*?<\/label>/g,label=>{
      if(!/name="consent"/.test(label)||!label.includes('href="/privacy/"'))return label;
      return label.replace(/<span>[^]*?<\/span>/,'<span>Даю <a href="/privacy/#contact-consent">согласие на обработку персональных данных</a> для ответа на обращение. <a href="/privacy/">Политика конфиденциальности.</a></span>');
    });
    if(updated!==h)fs.writeFileSync(file,updated);
  }
  const cssFile='homepage-reference.css';
  let css=read(cssFile);
  if(!css.includes('/* Newsletter consent */'))write(cssFile,css+`\n/* Newsletter consent */\n.home-newsletter__form{grid-template-areas:"name-label email-label button" "name-input email-input button";}.home-newsletter__form .home-newsletter__consent{grid-column:1/-1;display:flex;align-items:flex-start;gap:10px;margin-top:8px;color:#dbe5ed;font-size:13px;line-height:1.45}.home-newsletter__form .home-newsletter__consent input{grid-area:auto;width:18px;height:18px;flex:0 0 18px;margin:2px 0;padding:0;accent-color:#b52b40}.home-newsletter__form .home-newsletter__consent label{grid-area:auto;margin:0;font:inherit;color:inherit}.home-newsletter__consent a{color:inherit;text-decoration:underline;text-underline-offset:2px}.home-newsletter__form button:disabled{opacity:.65;cursor:default}@media(max-width:720px){.home-newsletter__form{grid-template-areas:"name-label" "name-input" "email-label" "email-input" "consent" "button"}.home-newsletter__form .home-newsletter__consent{grid-area:consent}}\n`);
  // Preserve the original email-label/input grid areas after introducing an extra checkbox.
  css=read(cssFile);write(cssFile,css.replaceAll('.home-newsletter__form label:last-of-type','.home-newsletter__form > label[for="newsletter-email"]').replaceAll('.home-newsletter__form input:last-of-type','.home-newsletter__form > #newsletter-email'));
  replacePage('index.html',h=>h.replace(/homepage-reference\.css\?v=[^"']+/, 'homepage-reference.css?v=20261221-consent'));
}

function news(){
  const h=read('news/index.html');
  const feature=h.match(/<article class="news-featured">([^]*?)<\/article>/)?.[1];
  const link=feature?.match(/href="(\/news\/[^"/]+\/)"/)?.[1];
  if(!link)throw Error('Featured news missing');
  const entries=JSON.parse(fs.readFileSync(path.join(root,'site','news-index.json'),'utf8'));
  const meta=entries.find(x=>x.internalUrl===link);
  if(!meta)throw Error('Featured news not in index');
  const file=`news/data/${meta.year}.json`;
  const data=JSON.parse(read(file));
  if(!data.some(x=>x.internalUrl===link)){
    const date=meta.date,year=meta.year,internalUrl=link;
    const title=plain(feature.match(/<h2>([^]*?)<\/h2>/)?.[1]),excerpt=plain(feature.match(/<p>([^]*?)<\/p>/)?.[1]);
    const image=feature.match(/<img src="([^"]+)"/)?.[1]||'',displayDate=plain(feature.match(/<span class="news-date">([^]*?)<\/span>/)?.[1]);
    data.unshift({title,excerpt,image,year,date,internalUrl,displayDate});write(file,JSON.stringify(data));
  }
  fs.copyFileSync(path.join(root,'shared','news.js'),path.join(dist,'shared','news.js'));
  const css=read('shared/news.css');if(!css.includes('.news-featured[hidden]'))write('shared/news.css',css+'\n.news-featured[hidden]{display:none!important}\n');
  replacePage('news/index.html',html=>html.replace(/\/shared\/news\.js(?:\?[^"']*)?"/,'/shared/news.js?v=20261221-search"').replace(/\/shared\/news\.css(?:\?[^"']*)?"/,'/shared/news.css?v=20261221-search"'));
}

const descriptions={
  '/':'ФЕНКА — Федеральная еврейская национально-культурная автономия. Еврейские общины России, культурное наследие, образование, проекты, новости и мероприятия.',
  '/regions/':'Региональные еврейские национально-культурные автономии России: карта, контакты, руководители и новости регионов ФЕНКА.',
  '/projects/':'Культурные, образовательные, молодёжные и социальные проекты ФЕНКА. Программы сохранения еврейского наследия и развития общин.',
  '/documents/':'Устав, регистрационные документы, финансовая отчётность и архивные законодательные материалы ФЕНКА для скачивания.',
  '/contacts/':'Контакты ФЕНКА: адреса, телефоны, электронная почта, социальные сети и форма обратной связи.',
  '/events/':'Афиша ФЕНКА: ближайшие культурные и образовательные мероприятия, экскурсии, встречи и архив событий.',
  '/privacy/':'Информация об обработке персональных данных на сайте ФЕНКА, согласие для обращений и подписки на новости.',
  '/news/':'Новости ФЕНКА: события регионов, жизнь еврейских общин России, культурные инициативы и архив публикаций.',
  '/leadership/':'Руководство и Совет Федеральной еврейской национально-культурной автономии (ФЕНКА).',
  '/support/':'Как поддержать проекты ФЕНКА, предложить сотрудничество или помочь делом.',
  '/youth/':'Молодёжный департамент ФЕНКА: инициативы, образовательные мероприятия, проекты и возможности для молодых лидеров.',
  '/about/':'О Федеральной еврейской национально-культурной автономии: история, миссия, деятельность и развитие еврейских общин России.'
};
const pages=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?pages(path.join(dir,e.name)):e.name==='index.html'?[path.join(dir,e.name)]:[]);
const route=f=>'/'+path.relative(dist,path.dirname(f)).split(path.sep).filter(Boolean).map(encodeURIComponent).join('/')+(path.dirname(f)===dist?'':'/');
function seo(){
  const old='projects/strana-geroev/index.html',newFile='projects/sinergiya/index.html';
  if(!fs.existsSync(path.join(dist,newFile))||!read(old).includes('http-equiv="refresh"')){
    fs.mkdirSync(path.join(dist,'projects','sinergiya'),{recursive:true});write(newFile,read(old));
    write(old,'<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=/projects/sinergiya/"><link rel="canonical" href="'+origin+'/projects/sinergiya/"><title>Синергия — ФЕНКА</title></head><body><p>Проект переехал на страницу <a href="/projects/sinergiya/">«Синергия»</a>.</p></body></html>');
  }
  const icon=fs.readFileSync(path.join(root,'site-assets','favicon.png'));fs.writeFileSync(path.join(dist,'favicon.png'),icon);
  // ICO container with the original square PNG as its image payload.
  const ico=Buffer.alloc(22);ico.writeUInt16LE(1,2);ico.writeUInt16LE(1,4);ico[6]=icon.readUInt32BE(16)%256;ico[7]=icon.readUInt32BE(20)%256;ico.writeUInt16LE(1,10);ico.writeUInt16LE(32,12);ico.writeUInt32LE(icon.length,14);ico.writeUInt32LE(22,18);fs.writeFileSync(path.join(dist,'favicon.ico'),Buffer.concat([ico,icon]));
  const index=new Map(JSON.parse(fs.readFileSync(path.join(root,'site','news-index.json'),'utf8')).map(x=>[x.internalUrl,x]));
  const urls=[];
  for(const file of pages(dist)){
    let h=fs.readFileSync(file,'utf8');const r=route(file);
    h=h.replaceAll('href="/projects/strana-geroev/"','href="/projects/sinergiya/"');
    if(!/<meta\b[^>]*http-equiv="refresh"/i.test(h)){
      const main=h.match(/<main\b[^>]*>([^]*?)<\/main>/i)?.[1]||'';
      const title=plain(h.match(/<title>([^]*?)<\/title>/i)?.[1])||'ФЕНКА';
      const isNews=/^\/news\/[^/]+\/$/.test(r);
      const content=isNews?main.split('class="news-article__body"')[1]||main:main;
      const paras=[...content.matchAll(/<p\b[^>]*>([^]*?)<\/p>/g)].map(m=>plain(m[1])).filter(s=>s.length>35&&!s.includes('Главная')&&!s.startsWith('Раздел ФЕНКА подготовлен'));
      const desc=clip(descriptions[r]||paras[0]||title+' — материалы Федеральной еврейской национально-культурной автономии.');
      const rawImg=main.match(/<figure class="(?:project-detail__cover|news-article__cover)"[^>]*>\s*<img[^>]*\bsrc="([^"]+)"/)?.[1];
      const img=rawImg?.startsWith('/')&&fs.existsSync(path.join(dist,rawImg.split('?')[0]))?origin+rawImg:origin+'/fenka-logo-official.png';
      const url=origin+r;urls.push(url);
      const tags=[`<meta name="description" content="${escape(desc)}">`,`<link rel="canonical" href="${escape(url)}">`,'<link rel="icon" type="image/png" href="/favicon.png">','<link rel="shortcut icon" href="/favicon.ico">',...Object.entries({'og:type':isNews?'article':'website','og:locale':'ru_RU','og:site_name':'ФЕНКА','og:title':title,'og:description':desc,'og:url':url,'og:image':img}).map(([k,v])=>`<meta property="${k}" content="${escape(v)}">`),`<meta name="twitter:card" content="${rawImg?'summary_large_image':'summary'}">`];
      const organization={'@type':'Organization','@id':origin+'/#organization',name:'ФЕНКА',legalName:'Общественная организация «Федеральная еврейская национально-культурная автономия»',url:origin+'/',logo:origin+'/fenka-logo-official.png'};
      const meta=index.get(r);
      const schema=r==='/'?{'@context':'https://schema.org','@graph':[organization,{'@type':'WebSite',url,name:'ФЕНКА',inLanguage:'ru',publisher:{'@id':organization['@id']}}]}:meta?{'@context':'https://schema.org','@type':'NewsArticle',headline:plain(main.match(/<h1[^>]*>([^]*?)<\/h1>/)?.[1])||title,description:desc,mainEntityOfPage:url,datePublished:meta.date,inLanguage:'ru',image:img,publisher:organization}:null;
      if(schema)tags.push('<script type="application/ld+json" id="fenka-seo-schema">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script>');
      h=h.replace(/<head\b[^>]*>[^]*?<\/head>/i,head=>head.replace(/<script type="application\/ld\+json" id="fenka-seo-schema">[^]*?<\/script>/g,'').replace(/<meta\b[^>]*(?:name="(?:description|twitter:card)"|property="og:[^"]+")[^>]*>/gi,'').replace(/<link\b[^>]*rel="(?:canonical|icon|shortcut icon)"[^>]*>/gi,'').replace('</head>',tags.join('\n')+'\n</head>'));
    }
    fs.writeFileSync(file,h);
  }
  urls.sort();write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>`  <url><loc>${escape(u)}</loc></url>`).join('\n')+'\n</urlset>\n');
  write('robots.txt',`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
  console.log(`SEO: ${urls.length} canonical pages`);
}
function buildAuditSeo(){downloads();forms();news();seo()}
if(require.main===module)buildAuditSeo();else process.once('beforeExit',buildAuditSeo);
module.exports={buildAuditSeo};
