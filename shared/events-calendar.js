(function(){
const events=[
  {
    slug:'virtualnaya-ekskursiya-evrejskaya-moskva',
    year:'2026',
    category:'Виртуальная экскурсия',
    title:'Виртуальная экскурсия по еврейской Москве',
    poster:{
      src:'/assets/events/virtualnaya-ekskursiya-2026-12-21.jpg',
      width:1672,
      height:941,
      alt:'Афиша «Виртуальная прогулка по переулкам еврейской Москвы» — 21 декабря в 14:00'
    },
    lead:'Аккредитованный гид расскажет об истории еврейской Москвы и малоизвестных местах столицы.',
    schedules:[{
      date:'2026-12-21',dateLabel:'21 декабря 2026',startTime:'14:00',
      startLabel:'Начало экскурсии',utcOffset:'+03:00'
    }],
    location:'Дом народов России',
    address:'Москва',
    registrationUrl:'https://oo-fenka.timepad.ru/event/4363169/',
    details:['Регистрация обязательна, количество мест ограничено.']
  },
  {
    slug:'dzerzhinsk-skvoz-veka-2026',
    year:'2026',
    category:'Выставка · Нижегородская область',
    title:'Сквозь века: история еврейского народа',
    poster:{src:'/news-images/2026/ea9c35f058984a7d96f7.webp',width:1200,height:900,alt:'Экспозиция еврейской культуры в Дзержинском краеведческом музее'},
    lead:'Выставка знакомила посетителей с еврейскими традициями, историей и предметами повседневной и религиозной жизни.',
    schedules:[{date:'2026-10-27',dateEnd:'2026-12-20',dateLabel:'27 октября — 20 декабря 2026',startLabel:'27 октября',endLabel:'20 декабря 2026'}],
    location:'Дзержинский краеведческий музей',
    address:'Дзержинск, пр. Дзержинского, 8/5',
    details:['Экспозиция вошла в выставочный проект «Мы вместе», посвящённый культурам народов Дзержинска.'],
    relatedLink:{href:'/news/dzerzhintsy-predstavili-vystavku-v-kraevedcheskom-muzee/',label:'Читать новость ФЕНКА'}
  },
  {
    slug:'moskovskij-evrejskij-kinofestival-2026',
    year:'2026',
    category:'Кинофестиваль',
    title:'11-й Московский еврейский кинофестиваль',
    poster:{src:'/news-images/2026/12e6f7f334c25ec5fd56.webp',width:1200,height:900,alt:'Открытие 11-го Московского еврейского кинофестиваля'},
    lead:'Фестиваль представил игровое и документальное кино о еврейской культуре, истории и современной жизни.',
    schedules:[{date:'2026-12-13',dateEnd:'2026-12-20',dateLabel:'13–20 декабря 2026',startLabel:'13',endLabel:'20 декабря 2026'}],
    location:'Москва',
    address:'Культурные площадки города',
    details:['В программе были кинопоказы, ретроспектива и обсуждения. На открытии фестиваля присутствовала представительница ФЕНКА в ЦФО Илана Юсфин.'],
    relatedLink:{href:'https://mjff.ru/schedule',label:'Программа фестиваля'}
  },
  {
    slug:'novye-gorizonty-2026',
    year:'2026',
    category:'Образовательная программа ФЕНКА',
    title:'Новые горизонты — 2026',
    posterTitle:'Новые горизонты\n2026',
    poster:{
      src:'/assets/events/novye-gorizonty-2026.jpg',
      width:941,
      height:1672,
      alt:'Афиша образовательной программы ФЕНКА «Новые горизонты — 2026»'
    },
    lead:'Программа для молодых лидеров еврейских автономий и общественных организаций: управление командами, проектная работа, финансирование и публичные коммуникации.',
    schedules:[{
      date:'2026-11-20',
      dateEnd:'2026-11-24',
      dateLabel:'20–24 ноября 2026',
      startLabel:'20',
      endLabel:'24 ноября 2026'
    }],
    location:'Москва',
    address:'',
    details:[
      'Пять дней обучения, обмена опытом и практической работы над собственными инициативами для развития региональных общин и межрегионального сотрудничества.'
    ]
  },
  {
    slug:'edinstvo-narodov-v-sile-dialoga',
    year:'2026',
    category:'Ежегодная конференция ФЕНКА',
    title:'Единство народов — в силе диалога',
    posterTitle:'Единство народов —\nв силе диалога',
    poster:{
      src:'/assets/events/edinstvo-narodov-2026.jpg',
      width:1054,
      height:1492,
      alt:'Афиша ежегодной конференции ФЕНКА «Единство народов — в силе диалога»'
    },
    lead:'Встреча руководителей региональных автономий, молодёжных лидеров и общественных организаций — для обмена опытом, развития межнационального сотрудничества и совместных инициатив.',
    schedules:[{date:'2026-11-23',dateLabel:'23 ноября 2026'}],
    location:'Москва',
    address:'',
    details:[
      'В программе — открытое обсуждение сохранения культурного наследия, развития национально-культурных организаций и укрепления партнёрских связей.'
    ]
  },
  {
    slug:'obraz-evreya-v-sovetskom-kino',
    year:'2026',
    category:'Киноисследование',
    title:'Образ еврея в советском кино',
    posterTitle:'Образ еврея\nв советском кино',
    lead:'Двухсерийный документальный фильм о том, как менялся образ еврея на советском экране с 1918 по 1991 год.',
    schedules:[
      {date:'2026-10-05',dateLabel:'5 октября 2026',period:'Часть I · 1918–1953',guestTime:'17:00'},
      {date:'2026-10-07',dateLabel:'7 октября 2026',period:'Часть II · 1953–1991',guestTime:'17:00'}
    ],
    location:'Дом народов России',
    address:'Москва, Подсосенский пер., 21, стр. 1',
    details:[
      'Авторы фильма — Леонид Иоффе и Вячеслав Ячников. Леонид Иоффе — журналист, телережиссёр, исследователь и преподаватель. Вячеслав Ячников — культурный деятель и кинодокументалист.',
      'Фильм рассказывает о выдающихся актёрах, воплотивших образ еврея в советском кино, и охватывает кинематограф периода с 1918 по 1991 год.'
    ]
  },
  {
    slug:'shenkman-posledniy-polet',
    year:'2026',
    category:'Документальный фильм',
    title:'Шенкман. Последний полёт',
    posterTitle:'Шенкман\nПоследний полёт',
    poster:{src:'/assets/events/shenkman-posledniy-polet.webp',width:905,height:1280},
    lead:'Фильм-расследование Александра Мартиросова о выдающемся организаторе авиационного производства Матвее Шенкмане.',
    schedules:[{date:'2026-04-20',dateLabel:'20 апреля 2026',guestTime:'18:30',startTime:'19:00'}],
    location:'Москва',
    address:'Москва, 1-я Сокольническая ул., 8',
    details:[
      'Матвей Борисович Шенкман возглавил авиазавод после пяти расстрелянных предыдущих директоров и в самом начале войны вывел предприятие на массовое производство знаменитого штурмовика Ил-2.',
      'Он мог твёрдо сказать Сталину «нет», оградил завод от проверок НКВД на несколько лет, а затем попал в две авиакатастрофы менее чем за год. Картина исследует историю жизни и загадку гибели руководителя, чей опыт остаётся актуальным и сегодня.'
    ]
  },
  {
    slug:'karuza',
    year:'2026',
    category:'Военная драма',
    title:'Каруза',
    posterTitle:'Каруза',
    poster:{src:'/assets/events/karuza.webp',width:987,height:1280},
    lead:'Военная драма, основанная на реальных событиях: история собаки, спасавшей людей от голода во время блокады Ленинграда.',
    schedules:[{date:'2026-02-25',dateLabel:'25 февраля 2026',guestTime:'17:30',startTime:'18:00'}],
    location:'Дом народов России',
    address:'Москва, Подсосенский пер., 21, стр. 1',
    details:[
      'После просмотра состоится встреча с режиссёром Иваном Харатьяном и обсуждение фильма.'
    ]
  },
  {
    slug:'bimbat-zhizn-nad-zemley',
    year:'2025',
    category:'Докудрама',
    title:'Бимбат. Жизнь над землёй',
    posterTitle:'Бимбат\nЖизнь над землёй',
    poster:{src:'/assets/events/bimbat-zhizn-nad-zemley.webp',width:1505,height:720},
    lead:'Документально-игровой фильм о Давиде Бимбате — инженере, изобретателе и мечтателе, посвятившем жизнь возрождению дирижаблестроения.',
    schedules:[{date:'2025-12-09',dateLabel:'9 декабря 2025',startTime:'18:00'}],
    location:'Дом народов России',
    address:'Москва, Подсосенский пер., 21, стр. 1',
    facts:['Производство: телекомпания «Телекон», 2025','Режиссёр: Александр Мартиросов'],
    details:[
      'В начале 1960-х годов в Нижнем Тагиле Давид Залманович Бимбат создал общественное конструкторское бюро дирижаблестроения, сконструировал и поднял в воздух первый советский дирижабль на гелии. Это история о верности мечте, внутренней свободе и движении вперёд вопреки сомнениям и сопротивлению.',
      'Фильм — призёр международного кинофестиваля «Соль Земли», победитель международного кинофестиваля «Северный характер», обладатель диплома Мурманского отделения Русского географического общества и финалист конкурса «ТЭФИ-Регион-25».'
    ]
  },
  {
    slug:'iz-ada-v-ad',
    year:'2025',
    category:'Игровое кино',
    title:'Из ада в ад',
    posterTitle:'Из ада\nв ад',
    poster:{src:'/assets/events/iz-ada-v-ad.webp',width:954,height:536},
    lead:'Показ фильма Дмитрия Астрахана с последующей встречей с режиссёром и обсуждением киноленты.',
    schedules:[{date:'2025-07-07',dateLabel:'7 июля 2025',guestTime:'15:00',startTime:'15:30'}],
    location:'Дом народов России',
    address:'Москва, Подсосенский пер., 21, стр. 1',
    facts:['Продолжительность: 1 час 40 минут'],
    details:[
      'После киносеанса состоялись встреча с режиссёром Дмитрием Астраханом и обсуждение фильма.'
    ]
  }
];

const escapeHtml=value=>String(value).replace(/[&<>"']/g,char=>({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
}[char]));

function renderSchedule(schedule){
  const dateMarkup=schedule.dateEnd
    ?`<span class="event-schedule__date-range" aria-label="${escapeHtml(schedule.dateLabel)}"><time datetime="${schedule.date}">${escapeHtml(schedule.startLabel)}</time><i aria-hidden="true">–</i><time datetime="${schedule.dateEnd}">${escapeHtml(schedule.endLabel)}</time></span>`
    :`<time datetime="${schedule.date}">${escapeHtml(schedule.dateLabel)}</time>`;
  return `<div class="event-schedule__item">
    <div class="event-schedule__date">${dateMarkup}${schedule.period?`<span>${escapeHtml(schedule.period)}</span>`:''}</div>
    <div class="event-schedule__times">
      ${schedule.guestTime?`<span><small>Сбор гостей</small><time datetime="${schedule.date}T${schedule.guestTime}">${schedule.guestTime}</time></span>`:''}
      ${schedule.startTime?`<span><small>${escapeHtml(schedule.startLabel||'Начало показа')}</small><time datetime="${schedule.date}T${schedule.startTime}${schedule.utcOffset||''}">${schedule.startTime}</time></span>`:''}
    </div>
  </div>`;
}

function renderPoster(event){
  if(!event.poster)return `<div class="event-card__poster" aria-label="Место для афиши фильма «${escapeHtml(event.title)}»">
      <strong>${event.posterTitle.split('\n').map(escapeHtml).join('<br>')}</strong>
      <i aria-hidden="true">ФЕНКА · Киноклуб</i>
    </div>`;
  const alt=event.poster.alt||`Афиша фильма «${event.title}»`;
  return `<div class="event-card__poster event-card__poster--image">
      <img class="event-card__poster-backdrop" src="${event.poster.src}" alt="" aria-hidden="true" width="${event.poster.width}" height="${event.poster.height}" decoding="async">
      <img class="event-card__poster-image" src="${event.poster.src}" alt="${escapeHtml(alt)}" width="${event.poster.width}" height="${event.poster.height}" decoding="async">
    </div>`;
}

function renderRegistration(event,className){
  return `<a class="${className}" href="${escapeHtml(event.registrationUrl)}">Записаться <span aria-hidden="true">→</span></a>`;
}

function renderEvent(event,showRegistration){
  return `<article class="event-card" data-event-slug="${event.slug}" aria-labelledby="event-${event.slug}">
    ${renderPoster(event)}
    <div class="event-card__body">
      <p class="event-card__category">${escapeHtml(event.category)}</p>
      <h3 id="event-${event.slug}">${escapeHtml(event.title)}</h3>
      <p class="event-card__lead">${escapeHtml(event.lead)}</p>
      <div class="event-schedule">${event.schedules.map(renderSchedule).join('')}</div>
      <div class="event-card__place">
        <span aria-hidden="true">⌖</span>
        <p><strong>${escapeHtml(event.location)}</strong>${event.address?`<small>${escapeHtml(event.address)}</small>`:''}</p>
      </div>
      ${event.facts?.length?`<ul class="event-card__facts">${event.facts.map(fact=>`<li>${escapeHtml(fact)}</li>`).join('')}</ul>`:''}
      ${showRegistration&&event.registrationUrl?renderRegistration(event,'event-card__registration'):''}
      <details class="event-card__details">
        <summary>Подробнее <span aria-hidden="true">＋</span></summary>
        <div>${event.details.map(paragraph=>`<p>${escapeHtml(paragraph)}</p>`).join('')}${event.relatedLink?`<p><a href="${escapeHtml(event.relatedLink.href)}">${escapeHtml(event.relatedLink.label)}</a></p>`:''}</div>
      </details>
    </div>
  </article>`;
}

const calendarDate=(now=new Date())=>new Intl.DateTimeFormat('sv-SE',{
  timeZone:'Europe/Moscow',year:'numeric',month:'2-digit',day:'2-digit'
}).format(now);
const lastDate=event=>event.schedules.map(schedule=>schedule.dateEnd||schedule.date).sort().at(-1);
const upcomingEvents=asOf=>events.filter(event=>lastDate(event)>=asOf)
  .sort((a,b)=>a.schedules[0].date.localeCompare(b.schedules[0].date));

function renderYear(id,title,items,year=''){
  return `<section class="events-year" aria-labelledby="events-${id}">
    <header class="events-year__header">${year?`<p>${year}</p>`:''}<h2 id="events-${id}">${title}</h2></header>
    <div class="events-list">${items.map(event=>renderEvent(event,id==='upcoming')).join('')}</div>
  </section>`;
}

function renderHomepageEvents(asOf=calendarDate()){
  const items=upcomingEvents(asOf).slice(0,2);
  if(!items.length)return '<p>Новых анонсов пока нет. <a class="text-link dark" href="/events/#archive">Архив мероприятий <span aria-hidden="true">→</span></a></p>';
  return items.map(event=>{
    const {date,dateEnd,dateLabel,startTime,utcOffset}=event.schedules.find(schedule=>(schedule.dateEnd||schedule.date)>=asOf);
    const [day,...rest]=dateLabel.split(' ');
    const start=startTime?`${startTime} · `:'';
    const datetime=startTime?`${date}T${startTime}${utcOffset||''}`:date;
    const description=event.registrationUrl?`${start}${event.location}`:`${event.location} · ${event.category}`;
    const action=event.registrationUrl?renderRegistration(event,'home-event-row__registration'):`<a href="/events/#event-${event.slug}" aria-label="Подробнее: ${escapeHtml(event.title)}"><span class="sr-only">Подробнее</span><span aria-hidden="true">→</span></a>`;
    return `<article class="home-event-row${event.registrationUrl?' home-event-row--registration':''}"><time${dateEnd?' class="home-event-row__date-range"':''} datetime="${datetime}"${dateEnd?` data-end="${dateEnd}"`:''}><b>${escapeHtml(day)}</b><span>${rest.map(escapeHtml).join('<br>')}</span></time><div><p>${escapeHtml(description)}</p><h3>${escapeHtml(event.title)}</h3></div>${action}</article>`;
  }).join('\n');
}

function buildEventsMain(asOf=calendarDate()){
  const upcoming=upcomingEvents(asOf);
  const past=events.filter(event=>lastDate(event)<asOf);
  const years=[...new Set(past.map(event=>event.year))].sort().reverse();
  return `<main id="main">
    <section class="events-hero">
      <div class="section-shell events-hero__inner">
        <nav class="breadcrumbs" aria-label="Хлебные крошки"><a href="/">Главная</a><span>—</span><span>События</span></nav>
        <h1>Афиша мероприятий ФЕНКА</h1>
      </div>
    </section>
    <section class="events-program">
      <div class="section-shell">
        ${upcoming.length?renderYear('upcoming','Ближайшие события',upcoming):'<p>Новых анонсов пока нет.</p>'}
        <div id="archive">
          ${years.map(year=>renderYear(year,`Архив ${year}`,past.filter(event=>event.year===year),year)).join('\n')}
        </div>
      </div>
    </section>
  </main>`;
}

function renderProjectExcursion(asOf=calendarDate()){
  const event=events.find(({slug})=>slug==='virtualnaya-ekskursiya-evrejskaya-moskva');
  const {date,dateLabel,startTime,utcOffset}=event.schedules[0];
  const upcoming=lastDate(event)>=asOf;
  const label=upcoming?'Ближайшая экскурсия':'Прошедшая экскурсия';
  return `<section class="heritage-support project-excursion" aria-label="${label}"><div><span>${label}</span><h2>${escapeHtml(event.title)}</h2><p><time datetime="${date}T${startTime}${utcOffset}">${escapeHtml(dateLabel)} в ${startTime} МСК</time> · ${escapeHtml(event.location)}</p></div>${upcoming?`<a href="${escapeHtml(event.registrationUrl)}"><strong>Записаться</strong> <span aria-hidden="true">↗</span></a>`:''}</section>`;
}

function refreshCalendar(doc,now=new Date()){
  const script=doc.querySelector('script[data-events-asof]');
  const today=calendarDate(now);
  if(!script||script.dataset.eventsAsof===today)return false;
  const main=doc.querySelector('.page-events main#main');
  const home=doc.querySelector('.home-event-list');
  const excursion=doc.querySelector('.project-excursion');
  if(main){
    main.outerHTML=buildEventsMain(today);
  }
  if(home)home.innerHTML=renderHomepageEvents(today);
  if(excursion)excursion.outerHTML=renderProjectExcursion(today);
  script.dataset.eventsAsof=today;
  return true;
}

if(typeof module==='object'&&module.exports){
  module.exports={events,calendarDate,buildEventsMain,renderHomepageEvents,renderProjectExcursion,refreshCalendar};
}else if(typeof document!=='undefined'){
  const refresh=()=>refreshCalendar(document);
  refresh();
  setInterval(refresh,30000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
  window.addEventListener('pageshow',refresh);
}
})();
