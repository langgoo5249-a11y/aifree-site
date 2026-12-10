// AI算力站价值层：收藏/对比/已领清单/到期提醒/数据新鲜度（本地存储，无需登录）
(function(){
var VERIFIED='2026-12-10';
function ls(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var fav=ls('aifree_fav',[]),claimed=ls('aifree_claimed',{}),cmp=[];
var style=document.createElement('style');
style.textContent='.bc-tools{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}.bc-tools button{border:1px solid #d8def2;background:#f6f8ff;border-radius:999px;padding:5px 12px;cursor:pointer;font-size:13px}.bc-tools button.on{background:#182642;color:#fff}.value-bar{max-width:1120px;margin:18px auto;padding:14px 18px;background:#fff;border:1px solid #e3e8f5;border-radius:18px;display:flex;gap:14px;flex-wrap:wrap;align-items:center;font-size:14px}.value-bar button{border:0;background:#182642;color:#fff;border-radius:999px;padding:7px 16px;cursor:pointer}#cmpTray{position:fixed;left:50%;transform:translateX(-50%);bottom:18px;z-index:60;background:#182642;color:#fff;border-radius:16px;padding:12px 16px;box-shadow:0 16px 40px rgba(0,0,0,.3);display:none;max-width:94vw;overflow:auto}#cmpTray table{border-collapse:collapse;font-size:13px}#cmpTray td,#cmpTray th{padding:6px 10px;border-bottom:1px solid #33406b;text-align:left}';
document.head.appendChild(style);
var cards=[].slice.call(document.querySelectorAll('.brand-card'));
if(!cards.length)return;
var days=Math.max(0,Math.round((Date.now()-new Date(VERIFIED+'T00:00:00'))/864e5));
var bar=document.createElement('div');bar.className='value-bar';
bar.innerHTML='<b>数据口径</b><span>核对日期 '+VERIFIED+'（'+days+' 天前）· 额度为官方免费起步口径，不等于无条件到账 · 以官网为准</span><span id="favCount"></span><span id="claimCount"></span><button id="icsBtn" type="button">导出到期提醒 (.ics)</button><button id="favOnly" type="button">只看收藏</button>';
var sec=document.querySelector('.brand-sec');sec.parentNode.insertBefore(bar,sec);
var tray=document.createElement('div');tray.id='cmpTray';document.body.appendChild(tray);
function counts(){document.getElementById('favCount').textContent='收藏 '+fav.length+' 个';document.getElementById('claimCount').textContent='已领 '+Object.keys(claimed).length+' 个';}
function renderTray(){
 if(!cmp.length){tray.style.display='none';return}
 tray.style.display='block';
 var rows=[['分类','tag'],['介绍','desc'],['免费起步','free'],['计费方式','billing']];
 tray.innerHTML='<b>对比（'+cmp.length+'/3）</b><table><tr><th></th>'+cmp.map(function(c){return '<th>'+c.name+'</th>'}).join('')+'</tr>'+
 rows.map(function(r){return '<tr><td>'+r[0]+'</td>'+cmp.map(function(c){return '<td>'+c[r[1]]+'</td>'}).join('')+'</tr>'}).join('')+'</table>';
}
cards.forEach(function(card){
 var name=card.querySelector('h3').textContent.trim();
 var meta=card.querySelector('.bc-meta')?card.querySelector('.bc-meta').innerText:'';
 var data={name:name,tag:(card.querySelector('.bc-tag')||{}).textContent||'',desc:(card.querySelector('p')||{}).textContent||'',
  free:(meta.match(/免费起步：([^\n]+)/)||[])[1]||'',billing:(meta.match(/计费方式：([^\n]+)/)||[])[1]||''};
 var tools=document.createElement('div');tools.className='bc-tools';
 tools.innerHTML='<button type="button" data-a="fav">☆ 收藏</button><button type="button" data-a="cmp">＋ 对比</button><button type="button" data-a="claim">标记已领</button>';
 card.appendChild(tools);
 function paint(){
  tools.querySelector('[data-a=fav]').classList.toggle('on',fav.indexOf(name)>-1);
  tools.querySelector('[data-a=fav]').textContent=fav.indexOf(name)>-1?'★ 已收藏':'☆ 收藏';
  tools.querySelector('[data-a=claim]').classList.toggle('on',!!claimed[name]);
  tools.querySelector('[data-a=claim]').textContent=claimed[name]?'已领 · '+claimed[name]:'标记已领';
  tools.querySelector('[data-a=cmp]').classList.toggle('on',cmp.some(function(c){return c.name===name}));
 }
 tools.addEventListener('click',function(e){
  var a=e.target.dataset.a;if(!a)return;
  if(a==='fav'){var i=fav.indexOf(name);i>-1?fav.splice(i,1):fav.push(name);save('aifree_fav',fav);}
  if(a==='claim'){if(claimed[name])delete claimed[name];else claimed[name]=new Date().toISOString().slice(0,10);save('aifree_claimed',claimed);}
  if(a==='cmp'){var j=cmp.findIndex(function(c){return c.name===name});if(j>-1)cmp.splice(j,1);else{if(cmp.length>=3){alert('最多对比 3 个，先取消一个');return}cmp.push(data);}renderTray();}
  paint();counts();
 });
 paint();
});
counts();
var favOnly=false;
document.getElementById('favOnly').onclick=function(){favOnly=!favOnly;this.textContent=favOnly?'看全部':'只看收藏';
 cards.forEach(function(c){c.style.display=(!favOnly||fav.indexOf(c.querySelector('h3').textContent.trim())>-1)?'':'none';});};
document.getElementById('icsBtn').onclick=function(){
 var names=Object.keys(claimed);if(!names.length){alert('先在卡片上标记已领，再导出到期提醒');return}
 var ev=names.map(function(n,i){var d=new Date(claimed[n]);d.setDate(d.getDate()+25);
  var ds=d.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
  return 'BEGIN:VEVENT\r\nUID:aifree-'+i+'@tokenfind.cn\r\nDTSTAMP:'+ds+'\r\nDTSTART:'+ds+'\r\nSUMMARY:检查 '+n+' 免费额度是否到期\r\nDESCRIPTION:AI算力站提醒：登录官网核对剩余额度与到期时间，以官网为准。\r\nEND:VEVENT';}).join('\r\n');
 var blob=new Blob(['BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//AI算力站//CN\r\n'+ev+'\r\nEND:VCALENDAR'],{type:'text/calendar'});
 var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='aifree-expiry-reminders.ics';a.click();
};
})();
