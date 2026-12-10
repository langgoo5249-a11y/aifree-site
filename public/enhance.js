(function(){
var skip=document.createElement('a');skip.className='skip-link';skip.href='#main';skip.textContent='跳到主要内容';document.body.prepend(skip);
var main=document.querySelector('main')||document.querySelector('h1');if(main&&!main.id)main.id='main';
document.querySelectorAll('img').forEach(function(im){if(!im.loading)im.loading='lazy';im.decoding='async';});
document.querySelectorAll('input:not([aria-label])').forEach(function(i){if(i.placeholder)i.setAttribute('aria-label',i.placeholder);});
document.querySelectorAll('a[target="_blank"]').forEach(function(a){a.rel='noopener noreferrer';});
var btn=document.createElement('button');btn.id='siteSearchBtn';btn.textContent='⌕ 全站搜索';btn.setAttribute('aria-label','全站搜索（Ctrl+K）');document.body.appendChild(btn);
var ov=document.createElement('div');ov.id='searchOverlay';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','全站搜索');
ov.innerHTML='<div class="search-box"><input id="siteSearchInput" type="search" placeholder="搜教程、工具、免费额度…（Esc 关闭）" aria-label="搜索关键词"><div class="search-quick"><a href="/free-api">免费API</a><a href="/free">免费领算力</a><a href="/tutorials">教程中心</a><a href="/deals">算力特惠</a><a href="/tools">AI工具箱</a></div><div id="searchResults"></div></div>';
document.body.appendChild(ov);
var idx=null,sel=0,items=[];
function render(list){var box=document.getElementById('searchResults');items=list;sel=0;
 box.innerHTML=list.length?list.slice(0,12).map(function(x,i){return '<a class="search-item'+(i===0?' sel':'')+'" href="'+x.url+'"><b>'+x.title+'</b><small>'+(x.desc||'')+'</small></a>'}).join(''):'<p style="color:#66708f;padding:10px">没找到，换个词试试，或看<a href="/tutorials">教程中心</a>。</p>';}
function open(){ov.classList.add('open');var inp=document.getElementById('siteSearchInput');inp.focus();
 if(!idx){fetch('/search-index.json').then(function(r){return r.json()}).then(function(d){idx=d;render(d.slice(0,8));}).catch(function(){render([])});}
 else render(idx.slice(0,8));}
function close(){ov.classList.remove('open');btn.focus();}
btn.onclick=open;ov.addEventListener('click',function(e){if(e.target===ov)close();});
document.addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open();}
 if(e.key==='Escape')close();
 if(ov.classList.contains('open')&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();sel=Math.max(0,Math.min(items.length-1,sel+(e.key==='ArrowDown'?1:-1)));
  document.querySelectorAll('.search-item').forEach(function(el,i){el.classList.toggle('sel',i===sel);});}
 if(ov.classList.contains('open')&&e.key==='Enter'&&items[sel]&&document.activeElement.id==='siteSearchInput'){location.href=items[sel].url;}});
document.addEventListener('input',function(e){if(e.target.id!=='siteSearchInput'||!idx)return;var q=e.target.value.trim().toLowerCase();
 render(!q?idx.slice(0,8):idx.filter(function(x){return (x.title+' '+x.desc+' '+x.url).toLowerCase().includes(q);}));});
try{var recent=JSON.parse(localStorage.getItem('recentPages')||'[]');recent=recent.filter(function(x){return x.url!==location.pathname});
 recent.unshift({url:location.pathname,title:document.title});localStorage.setItem('recentPages',JSON.stringify(recent.slice(0,6)));}catch(e){}
if(location.pathname.indexOf('/tutorial')===0){var bar=document.createElement('div');bar.id='readProgress';document.body.appendChild(bar);
 addEventListener('scroll',function(){var h=document.documentElement;bar.style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+'%';},{passive:true});
 document.querySelectorAll('pre,code').forEach(function(c){if(c.textContent.length<20)return;var b=document.createElement('button');b.className='copy-btn';b.textContent='复制';
  b.onclick=function(){navigator.clipboard&&navigator.clipboard.writeText(c.textContent.trim());b.textContent='已复制';setTimeout(function(){b.textContent='复制'},1500);};c.parentNode.insertBefore(b,c);});}
})();
