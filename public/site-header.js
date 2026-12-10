(function(){var b=document.querySelector('.st-burger'),m=document.querySelector('.st-mobile');
if(b&&m){b.addEventListener('click',function(){var o=m.classList.toggle('open');b.setAttribute('aria-expanded',o)});}
document.querySelectorAll('.st-item>button').forEach(function(btn){btn.addEventListener('click',function(e){var it=btn.parentElement,was=it.classList.contains('open');document.querySelectorAll('.st-item.open').forEach(function(x){x.classList.remove('open')});if(!was)it.classList.add('open');e.stopPropagation();});});
document.addEventListener('click',function(){document.querySelectorAll('.st-item.open').forEach(function(x){x.classList.remove('open')});});
document.querySelectorAll('.st-item').forEach(function(it){var btn=it.querySelector('button'),drop=it.querySelector('.st-drop');if(btn&&drop&&btn.textContent.indexOf('AI工具箱')>-1&&!drop.querySelector('a[href="/blog"]')){var a=document.createElement('a');a.href='/blog';a.innerHTML='博客攻略<small>121 篇 API 攻略与教程</small>';drop.appendChild(a);}});
var mob=document.querySelector('.st-mobile');if(mob&&!mob.querySelector('a[href="/blog"]')){var ma=document.createElement('a');ma.href='/blog';ma.innerHTML='博客攻略 <small>121 篇文章</small>';mob.appendChild(ma);}
fetch('/api/me').then(function(r){return r.ok?r.json():null}).then(function(d){if(d&&typeof d.balance!=='undefined'){document.querySelectorAll('.st-top .coinBal').forEach(function(el){el.textContent=d.balance});}}).catch(function(){});
})();
