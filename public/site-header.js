(function(){var b=document.querySelector('.st-burger'),m=document.querySelector('.st-mobile');
if(b&&m){b.addEventListener('click',function(){var o=m.classList.toggle('open');b.setAttribute('aria-expanded',o)});}
document.querySelectorAll('.st-item>button').forEach(function(btn){btn.addEventListener('click',function(e){var it=btn.parentElement,was=it.classList.contains('open');document.querySelectorAll('.st-item.open').forEach(function(x){x.classList.remove('open')});if(!was)it.classList.add('open');e.stopPropagation();});});
document.addEventListener('click',function(){document.querySelectorAll('.st-item.open').forEach(function(x){x.classList.remove('open')});});
fetch('/api/me').then(function(r){return r.ok?r.json():null}).then(function(d){if(d&&typeof d.balance!=='undefined'){document.querySelectorAll('.st-top .coinBal').forEach(function(el){el.textContent=d.balance});}}).catch(function(){});
})();
