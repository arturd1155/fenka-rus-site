const fs=require('node:fs');
const path=require('node:path');

const root=path.resolve(__dirname,'..');
const topics=['Поддержать проект','Стать партнёром','Помочь делом'];
const controls='<label>Ваше имя<input name="name" autocomplete="name" data-mail-label="Имя" maxlength="120" required></label>'+
  '<label>Электронная почта для ответа<input type="email" name="email" autocomplete="email" data-mail-label="Email для ответа" maxlength="254" required></label>';

function renderForm(support){
  const topic=support?'<label>Как вы хотите помочь<select name="topic" data-mail-label="Тема" required><option value="">Выберите тему</option>'+topics.map(topic=>'<option>'+topic+'</option>').join('')+'</select></label>':'';
  const subject=support?'Предложение о поддержке — ФЕНКА':'Обращение с сайта ФЕНКА — Контакты';
  return '<form class="inquiry-form" method="post" data-mail-form data-mail-recipient="info@fenkar.ru" data-mail-subject="'+subject+'">'+
    topic+controls+'<label>Сообщение<textarea name="message" data-mail-label="Сообщение" rows="4" maxlength="4000" required></textarea></label>'+
    '<label class="inquiry-form__consent"><input type="checkbox" name="consent" data-mail-label="Согласие на обработку персональных данных" required><span>Соглашаюсь на обработку моих данных и принимаю <a href="/privacy/">политику конфиденциальности</a>.</span></label>'+
    '<button type="submit" disabled>Отправить сообщение <span aria-hidden="true">→</span></button>'+
    '<p class="inquiry-form__status" data-mail-status role="status" aria-live="polite" aria-atomic="true"></p>'+
    '<noscript><p>Чтобы отправить сообщение через форму, включите JavaScript. Вы также можете написать на info@fenkar.ru.</p></noscript></form>';
}

function updatePage(slug,html){
  const support=slug==='support';
  if(support){
    let remaining=0;
    html=html.replace(/<a href="mailto:info@fenkar\.ru\?subject=[^"]+"/g,()=>{
      const topic=topics[remaining++];
      return '<a href="#support-message" data-support-topic="'+topic+'"';
    });
    if(remaining!==topics.length||!html.includes('</section></main>')) throw new Error('Support form insertion point changed');
    const section='<section class="support-inquiry section-shell" id="support-message" aria-labelledby="support-message-title">'+
      '<h2 id="support-message-title">Расскажите, как хотите помочь</h2><p>Оставьте контакты и коротко опишите ваше предложение. Мы ответим по электронной почте.</p>'+renderForm(true)+'</section>';
    html=html.replace('</section></main>','</section>'+section+'</main>');
  }else{
    const button=/<a class="contacts-mail-button" href="mailto:info@fenkar\.ru\?subject=[^"]+">[^]*?<\/a>/;
    if(!button.test(html)) throw new Error('Contact form insertion point changed');
    html=html.replace(button,()=>renderForm(false));
  }
  return html.replace('</head>','<link rel="stylesheet" href="/shared/inquiry-forms.css"></head>')
    .replace('</body>','<script src="/mail-forms.js?v=20261115-direct1" defer></script>'+(support?'<script src="/shared/support-topics.js" defer></script>':'')+'</body>');
}

function buildInquiryForms(){
  for(const slug of ['contacts','support']){
    const page=path.join(root,'dist',slug,'index.html');
    fs.writeFileSync(page,updatePage(slug,fs.readFileSync(page,'utf8')));
  }
  for(const file of ['inquiry-forms.css','support-topics.js'])fs.copyFileSync(path.join(root,'shared',file),path.join(root,'dist','shared',file));
}

if(require.main===module||module.parent?.filename===path.join(__dirname,'build-site.cjs'))process.once('beforeExit',buildInquiryForms);
module.exports={updatePage};
