const test=require('node:test');
const assert=require('node:assert/strict');
const {buildEventsMain,renderHomepageEvents}=require('../site/events-content.cjs');

test('December listings keep the November events in the archive and off the homepage',()=>{
  const asOf='2026-12-17';
  const listing=buildEventsMain(asOf);
  const archive=listing.slice(listing.indexOf('Архив 2026'));
  assert.ok(listing.includes('Архив 2026'));
  for(const slug of ['novye-gorizonty-2026','edinstvo-narodov-v-sile-dialoga']){
    assert.ok(archive.includes(`id="event-${slug}"`),`${slug} remains accessible in the archive`);
    assert.ok(!renderHomepageEvents(asOf).includes(slug),`${slug} is no longer upcoming`);
  }
});

test('the virtual Jewish Moscow tour offers direct Timepad registration on the homepage and in the events listing',()=>{
  const asOf='2026-12-17';
  const url='https://oo-fenka.timepad.ru/event/4363169/';
  const listing=buildEventsMain(asOf).split('id="archive"')[0];
  const home=renderHomepageEvents(asOf);
  for(const [name,html] of [['events',listing],['homepage',home]]){
    assert.ok(html.includes('Виртуальная экскурсия по еврейской Москве'),name+' shows the tour');
    assert.ok(html.includes('datetime="2026-12-21T14:00+03:00"'),name+' gives the Moscow start time');
    assert.ok(html.includes('href="'+url+'"'),name+' links to Timepad');
    assert.ok(html.includes('Записаться'),name+' shows a named registration action');
  }
});

test('the virtual tour is archived without a registration button after its date',()=>{
  const asOf='2026-12-22';
  const archive=buildEventsMain(asOf).split('id="archive"')[1];
  assert.ok(archive.includes('id="event-virtualnaya-ekskursiya-evrejskaya-moskva"'));
  assert.ok(!archive.includes('https://oo-fenka.timepad.ru/event/4363169/'));
  assert.ok(renderHomepageEvents(asOf).includes('/events/#archive'));
});

test('the virtual tour uses the supplied landscape poster in the events listing',()=>{
  const listing=buildEventsMain('2026-12-17');
  const tour=listing.match(/<article\b[^>]*data-event-slug="virtualnaya-ekskursiya-evrejskaya-moskva"[^]*?<\/article>/)?.[0];
  assert.ok(tour,'The tour has a card in the events listing');
  assert.match(tour,/<img class="event-card__poster-image" src="\/assets\/events\/virtualnaya-ekskursiya-2026-12-21\.jpg"[^>]+width="1672" height="941"/);
  assert.match(tour,/href="https:\/\/oo-fenka\.timepad\.ru\/event\/4363169\/"/);
});

test('a multi-day event remains upcoming through its last day',()=>{
  const listing=buildEventsMain('2026-11-24');
  const archiveStart=listing.indexOf('Архив 2026');
  assert.ok(archiveStart>0);
  assert.ok(listing.indexOf('id="event-novye-gorizonty-2026"')<archiveStart);
  assert.ok(listing.indexOf('id="event-edinstvo-narodov-v-sile-dialoga"')>archiveStart);
  const home=renderHomepageEvents('2026-11-24');
  assert.ok(home.includes('/events/#event-novye-gorizonty-2026'));
  assert.ok(!home.includes('edinstvo-narodov-v-sile-dialoga'));
});
