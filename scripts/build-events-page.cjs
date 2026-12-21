const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {calendarDate,buildEventsMain,renderHomepageEvents,renderProjectExcursion}=require('../site/events-content.cjs');

const root=path.resolve(__dirname,'..');
const dist=path.join(root,'dist');
const eventAssets=[
  'virtualnaya-ekskursiya-2026-12-21.jpg',
  'novye-gorizonty-2026.jpg',
  'edinstvo-narodov-2026.jpg',
  'shenkman-posledniy-polet.webp',
  'karuza.webp',
  'bimbat-zhizn-nad-zemley.webp',
  'iz-ada-v-ad.webp'
];

function buildEventsPage(){
  const today=calendarDate();
  const calendarSource=path.join(root,'site','events-content.cjs');
  const version=createHash('sha256').update(fs.readFileSync(calendarSource)).digest('hex').slice(0,12);
  const calendarScript=`<script src="/shared/events-calendar.js?v=${version}" data-events-asof="${today}" defer></script>`;
  const withCalendar=html=>html.replace('</body>',calendarScript+'</body>');
  const pagePath=path.join(dist,'events','index.html');
  let html=fs.readFileSync(pagePath,'utf8');
  html=html
    .replace('<link rel="stylesheet" href="/shared/site-shell.css">','<link rel="stylesheet" href="/shared/site-shell.css"><link rel="stylesheet" href="/shared/events.css?v=20261217-tour">')
    .replace(/<main id="main">[\s\S]*?<\/main>/,buildEventsMain(today));
  html=html.replace(/[ \t]+$/gm,'');
  fs.writeFileSync(pagePath,withCalendar(html));
  const homepagePath=path.join(dist,'index.html');
  const homepage=fs.readFileSync(homepagePath,'utf8');
  const slot=/(<div class="home-event-list">)[\s\S]*?(<\/div>\s*<\/section>)/;
  if(!slot.test(homepage))throw new Error('Homepage events slot is missing');
  fs.writeFileSync(homepagePath,withCalendar(homepage.replace(slot,(_,start,end)=>`${start}\n            ${renderHomepageEvents(today)}\n          ${end}`)));
  const excursionPath=path.join(dist,'projects','tsikl-ekskursij-evrejskaya-moskva','index.html');
  const excursion=fs.readFileSync(excursionPath,'utf8');
  const excursionSlot=/<section class="heritage-support project-excursion"[^]*?<\/section>/;
  if(!excursionSlot.test(excursion))throw new Error('Project excursion slot is missing');
  fs.writeFileSync(excursionPath,withCalendar(excursion.replace(excursionSlot,()=>renderProjectExcursion(today))));
  fs.copyFileSync(calendarSource,path.join(dist,'shared','events-calendar.js'));
  fs.copyFileSync(path.join(root,'shared','events.css'),path.join(dist,'shared','events.css'));
  const targetAssets=path.join(dist,'assets','events');
  fs.mkdirSync(targetAssets,{recursive:true});
  for(const asset of eventAssets)fs.copyFileSync(path.join(root,'site-assets','events',asset),path.join(targetAssets,asset));
}

process.once('beforeExit',buildEventsPage);
module.exports=buildEventsPage;
