(()=>{
  const topic=document.querySelector('#support-message select[name="topic"]');
  if(!topic)return;
  for(const link of document.querySelectorAll('a[data-support-topic]')){
    link.addEventListener('click',()=>{
      topic.value=link.dataset.supportTopic;
      topic.focus({preventScroll:true});
    });
  }
})();
