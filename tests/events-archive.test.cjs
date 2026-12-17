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
  assert.ok(renderHomepageEvents(asOf).includes('/events/#archive'));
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
