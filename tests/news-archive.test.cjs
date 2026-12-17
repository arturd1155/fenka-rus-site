const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');

test('current FENKA inventory contains the migrated archive and can grow',()=>{
  const news=JSON.parse(fs.readFileSync('site/news-index.json','utf8'));
  assert.ok(news.length>=5503);
  assert.equal(new Set(news.map(item=>item.url)).size,news.length);
  assert.deepEqual([...new Set(news.map(item=>item.year))].sort(),[2018,2019,2020,2021,2022,2023,2024,2025,2026]);
  assert.ok(news.every(item=>item.slug&&item.date&&item.internalUrl===`/news/${item.slug}/`));
  assert.ok(news.every(item=>typeof item.image!=='string'||item.image.startsWith('/news-images/')));
});

test('localized image manifest points to valid WebP files',()=>{
  const path=require('node:path');
  const manifest=JSON.parse(fs.readFileSync('site/news-image-manifest.json','utf8'));
  assert.ok(Object.keys(manifest).length>=5296);
  for(const local of Object.values(manifest)){
    const file=path.join('site-assets',local);
    assert.equal(fs.existsSync(file),true,`missing ${local}`);
    const header=fs.readFileSync(file).subarray(0,12);
    assert.equal(header.subarray(0,4).toString('ascii'),'RIFF',`${local} is not RIFF`);
    assert.equal(header.subarray(8,12).toString('ascii'),'WEBP',`${local} is not WebP`);
  }
});

test('legacy page parser keeps article copy and removes old-site chrome',()=>{
  const {parseLegacyNews}=require('../scripts/import-news.cjs');
  const source=`Title: Тестовая новость - ОО ФЕНКА

Markdown Content:
[логотип](https://fenka.online/)\n# Тестовая новость\n\nПервый абзац новости.\n\n![Фото](https://fenka.online/wp-content/uploads/2024/01/photo.jpg)\n\nВторой абзац.\n\nФото: ФЕНКА\n\nПоделиться\n\n[Новости](https://fenka.online/news/)`;
  const item=parseLegacyNews(source,{slug:'test',date:'2024-01-02T10:00:00+00:00',url:'https://fenka.online/news/test/'});
  assert.equal(item.title,'Тестовая новость');
  assert.match(item.body,/Первый абзац новости/);
  assert.match(item.body,/Второй абзац/);
  assert.doesNotMatch(item.body,/Поделиться|логотип/);
  assert.equal(item.image,'https://fenka.online/wp-content/uploads/2024/01/photo.jpg');
});

test('legacy parser rejects temporary server error pages',()=>{
  const {parseLegacyNews}=require('../scripts/import-news.cjs');
  assert.throws(()=>parseLegacyNews('Title: 503 Service Unavailable\n\nMarkdown Content:\nTemporary error',{slug:'broken',date:'2026-01-01',url:'https://fenka.online/news/broken/'}),/temporary server response/i);
});

test('legacy HTML parser reads title, image and article without sharing controls',()=>{
  const {parseLegacyHtml}=require('../scripts/import-news.cjs');
  const html=`<html><head><meta property="og:title" content="Культурная встреча - ОО ФЕНКА"><meta property="og:description" content="Краткое описание"><meta property="og:image" content="https://fenka.online/wp-content/uploads/photo.jpg"></head><body><div class="content"><h1>Культурная встреча</h1><p>Основной текст.</p><p>Второй абзац.</p><div class="heateor_sss_sharing_container">Поделиться</div></div></body></html>`;
  const item=parseLegacyHtml(html,{slug:'meeting',date:'2024-02-03T10:00:00+00:00',url:'https://fenka.online/news/meeting/'});
  assert.equal(item.title,'Культурная встреча');
  assert.equal(item.image,'https://fenka.online/wp-content/uploads/photo.jpg');
  assert.match(item.body,/Основной текст/);
  assert.doesNotMatch(item.body,/Поделиться/);
});

test('news build produces a readable internal catalogue and detail pages',()=>{
  if(!fs.existsSync('dist/shared/news.css'))execFileSync(process.execPath,['scripts/build-site.cjs']);
  const catalogue=fs.readFileSync('dist/news/index.html','utf8');
  const css=fs.readFileSync('dist/shared/news.css','utf8');
  assert.match(catalogue,/class="news-featured"/);
  assert.match(catalogue,/id="news-search"/);
  assert.match(catalogue,/id="news-year"/);
  assert.match(catalogue,/Показать ещё/);
  assert.doesNotMatch(catalogue,/Раздел наполняется/);
  assert.ok(Buffer.byteLength(catalogue)<500_000,'news catalogue must not embed the complete multi-megabyte archive');
  assert.equal(fs.existsSync('dist/news/data/2026.json'),true);
  assert.equal(fs.existsSync('dist/news/data/2018.json'),true);
  assert.ok(JSON.parse(fs.readFileSync('dist/news/data/2026.json','utf8')).every(item=>item.date&&item.internalUrl));
  assert.match(css,/@media\s*\(max-width:\s*640px\)/);
  assert.match(css,/object-fit:\s*cover/);
  const legacy=fs.readFileSync('dist/news/12844/index.html','utf8');
  assert.doesNotMatch(legacy,/<h1>- ОО ФЕНКА<\/h1>/);
  assert.match(legacy,/<div class="news-article__body"><p>[^<]{10,}/);
});

test('imported December news keeps a clickable excursion registration link',()=>{
  const article=fs.readFileSync('dist/news/fenka-priglashaet-na-virtualnuyu-ekskursiyu-po-moskve/index.html','utf8');
  assert.ok(article.includes('href="https://oo-fenka.timepad.ru/event/4363169/"'));
});

