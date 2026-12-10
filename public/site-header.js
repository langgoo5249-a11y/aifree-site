(function(){
var GROUPS=[["免费领算力", [["/free#rank", "热门领取榜", "大家都在领什么"], ["/free", "全部免费额度", "12 家平台一次看齐"], ["/free-api", "免费 API 额度", "开发者免费层汇总"], ["/blog", "博客攻略", "121 篇 API 攻略与教程"]]], ["算力特惠", [["/deals", "会员价格对比", "官方价一表看清"], ["/chatgpt-plus", "Plus 值不值得订", "会员 vs 免费 vs API"], ["/api", "API 目录", "平台与计费一站看清"], ["/price-review", "价格复核", "每月核对记录"]]], ["AI工具箱", [["/tools", "工具推荐", "写作 · 视频 · 代码"], ["/downloads", "工具下载", "官方入口 · 拒绝网盘包"], ["/tutorials", "教程中心", "模型与工具教程"], ["/ai-skills", "AI 技能包", "Skill 精选"], ["/ai-video", "AI 视频工具", "生成工具对比"]]], ["金币中心", [["/coins", "赚金币", "打卡 · 农场 · 转盘"], ["/account", "我的金币", "余额 · 明细 · 订单"], ["/partners", "商务合作", "赞助与合作入口"]]]];
var main=document.querySelector('.st-main');
if(main){main.innerHTML=GROUPS.map(function(g){return '<div class="st-item"><button type="button" aria-haspopup="true">'+g[0]+' <span class="st-caret">▾</span></button><div class="st-drop">'+g[1].map(function(l){return '<a href="'+l[0]+'">'+l[1]+'<small>'+l[2]+'</small></a>'}).join('')+'</div></div>'}).join('');}
var mob=document.querySelector('.st-mobile');
if(mob){mob.innerHTML='<a href="/">首页 <small>回到顶部</small></a>'+GROUPS.map(function(g){return '<div class="st-mobile-group">'+g[0]+'</div>'+g[1].map(function(l){return '<a href="'+l[0]+'">'+l[1]+' <small>'+l[2]+'</small></a>'}).join('')}).join('');}
var b=document.querySelector('.st-burger'),m=document.querySelector('.st-mobile');
if(b&&m){b.addEventListener('click',function(){var o=m.classList.toggle('open');b.setAttribute('aria-expanded',o)});}
document.querySelectorAll('.st-item>button').forEach(function(btn){btn.addEventListener('click',function(e){var it=btn.parentElement,was=it.classList.contains('open');document.querySelectorAll('.st-item.open').forEach(function(x){x.classList.remove('open')});if(!was)it.classList.add('open');e.stopPropagation();});});
document.addEventListener('click',function(){document.querySelectorAll('.st-item.open').forEach(function(x){x.classList.remove('open')});});
fetch('/api/me').then(function(r){return r.ok?r.json():null}).then(function(d){if(d&&typeof d.balance!=='undefined'){document.querySelectorAll('.st-top .coinBal').forEach(function(el){el.textContent=d.balance});}}).catch(function(){});
})();
