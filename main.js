'use strict';
const $ = selector => document.querySelector(selector);
const root = document.documentElement;
const zh = root.lang === 'zh-CN';
const theme = $('#theme');

theme.setAttribute('aria-pressed',String(root.dataset.theme === 'dark'));
theme.addEventListener('click',()=>{
  const dark = root.dataset.theme !== 'dark';
  if (dark) root.dataset.theme = 'dark';
  else delete root.dataset.theme;
  theme.setAttribute('aria-pressed',String(dark));
  try { localStorage.setItem('sijie-theme',dark?'dark':'light'); } catch {}
});

const navigation = Array.from(document.querySelectorAll('nav a'));
const langLink = $('.language');
const destination = langLink.getAttribute('href');
function highlight(){
  const atEnd = window.scrollY+window.innerHeight >= root.scrollHeight-3;
  const active = atEnd?'#education':($('#publications').getBoundingClientRect().top <= $('header').offsetHeight+62?'#publications':'#home');
  for(const item of navigation){
    if(item.hash === active) item.setAttribute('aria-current','location');
    else item.removeAttribute('aria-current');
  }
  langLink.href = destination+(active === '#home'?'':active);
}
window.addEventListener('scroll',highlight,{passive:true});
window.addEventListener('resize',highlight);
window.addEventListener('pageshow',highlight);
highlight();

const figure=$('.lightbox');
const citation=$('.citation');
const citeButton=$('.copy-citation');
const original=citeButton.innerHTML;
document.querySelectorAll('.paper').forEach(paper=>{
  const toggle=paper.querySelector('.summary-button');
  const summary=paper.querySelector('.summary');
  toggle.addEventListener('click',()=>{
    summary.hidden=!summary.hidden;
    toggle.setAttribute('aria-expanded',String(!summary.hidden));
  });
  const image=paper.querySelector('.figure img');
  const openImage=paper.querySelector('.figure');
  openImage.addEventListener('click',()=>{
    $('#figure-title').textContent=openImage.dataset.name;
    $('.lightbox img').src=image.src;
    $('.lightbox img').alt=image.alt;
    $('.lightbox p').textContent=openImage.dataset.description;
    figure.showModal();
  });
  const cite=paper.querySelector('.cite');
  cite.addEventListener('click',()=>{
    $('#cite-title').textContent=cite.dataset.name+' · BibTeX';
    $('.citation pre').textContent=paper.querySelector('template').content.textContent.trim();
    citeButton.innerHTML=original;
    citation.showModal();
  });
});
for(const modal of [figure,citation]){
  modal.querySelector('.close').addEventListener('click',()=>modal.close());
  modal.addEventListener('click',event=>{
    if(event.target!==modal)return;
    const rect=modal.getBoundingClientRect();
    if(event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom)modal.close();
  });
}
async function copy(node) {
  try {
    await navigator.clipboard.writeText(node.textContent);
    return true;
  } catch {
    const selection=window.getSelection();
    const range=document.createRange();
    range.selectNodeContents(node);
    selection.removeAllRanges();
    selection.addRange(range);
    try {
      if(document.execCommand('copy')){
        selection.removeAllRanges();
        return true;
      }
    } catch {}
    return false;
  }
}
const manual=zh?'请手动复制选中的文本':'Please copy the selected text';
citeButton.addEventListener('click',async()=>{
  citeButton.textContent=await copy($('.citation pre'))?(zh?'引用已复制':'BibTeX copied'):manual;
});
let timeout;
$('#copy-email').addEventListener('click',async()=>{
  $('#notice').textContent=await copy($('a[href^="mailto"]'))?(zh?'邮箱已复制':'Email copied'):manual;
  clearTimeout(timeout);
  timeout=setTimeout(()=>$('#notice').textContent='',2200);
});
