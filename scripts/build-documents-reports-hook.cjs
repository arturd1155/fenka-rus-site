const fs=require('node:fs');
const path=require('node:path');

const root=path.resolve(__dirname,'..');
const dist=path.join(root,'dist');
const sources=path.join(root,'site-assets','documents');
const reports=[
  ['2022','https://disk.yandex.ru/i/ZABS_y82JjFctw'],
  ['2021','https://disk.yandex.ru/i/bbUazqvc18eTxg'],
  ['2020','https://disk.yandex.ru/i/FmTywswvMQrgxQ']
];
const downloads=new Map([
  ['https://fenka.online/wp-content/uploads/2023/04/Ustav-ot-29.01.2023g..pdf','ustav-fenka-2023.pdf'],
  [reports[1][1],'financial-report-2021.pdf'],
  [reports[2][1],'financial-report-2020.pdf']
]);

function buildDocumentsReports(){
  const documentsPath=path.join(dist,'documents','index.html');
  let documents=fs.readFileSync(documentsPath,'utf8');
  const filesPath=path.join(dist,'documents','files');
  fs.mkdirSync(filesPath,{recursive:true});

  const reportCards=reports.map(([year,href])=>'<a class="report-card" href="'+href+'" target="_blank" rel="noopener noreferrer"><span>'+year+'</span><h2>Финансовый отчёт ОО «ФЕНКА» за '+year+' год</h2><p>Официальный финансовый отчёт организации.</p><b>Открыть отчёт →</b></a>').join('');
  const reportSection='<section class="document-group document-group--reports" id="financial-reports"><h2>Финансовая отчётность</h2><div class="reports-grid">'+reportCards+'</div></section>';
  documents=documents.replace(/(<div class="section-shell document-groups">[\s\S]*?)(<\/div><\/section><\/main>)/,'$1'+reportSection+'$2');
  const published=new Set();
  documents=documents.replace(/<a class="(document-row|report-card)" href="([^"]+)" target="_blank" rel="noopener noreferrer">([^]*?)<(i|b)>Открыть(?: отчёт)? →<\/\4><\/a>/g,
    (card,cssClass,href,body,tag)=>{
      const filename=downloads.get(href);
      if(!filename) return card;
      fs.copyFileSync(path.join(sources,filename),path.join(filesPath,filename));
      published.add(href);
      return '<a class="'+cssClass+'" href="/documents/files/'+filename+'" download>'+body+'<'+tag+'>Скачать</'+tag+'></a>';
    });
  if(published.size!==downloads.size) throw new Error('Some approved document downloads are missing from the page');
  fs.writeFileSync(documentsPath,documents);

  const reportsPath=path.join(dist,'reports','index.html');
  fs.writeFileSync(reportsPath,'<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0; url=/documents/#financial-reports"><link rel="canonical" href="https://www.fenka-rus.ru/documents/#financial-reports"><title>Документы — ФЕНКА</title></head><body><p>Финансовая отчётность перенесена в раздел <a href="/documents/#financial-reports">«Документы»</a>.</p></body></html>');
}

process.once('beforeExit',buildDocumentsReports);
module.exports=buildDocumentsReports;
