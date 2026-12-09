// 全局机器人助手：所有页面右下角常驻，气泡按页面引导，点击展开跳转菜单，可收起。
(function () {
  var path = location.pathname;
  var lines = path.indexOf("account") >= 0
    ? ["登录后每天打卡领金币", "注册即送 50 金币", "金币账本在这里看"]
    : path.indexOf("api") >= 0
    ? ["先领免费额度再选主力", "拿不准就看新手路线", "价格以官网为准哦"]
    : ["免费额度领了吗？", "热门榜先看大家领什么", "今天打卡了吗？", "摇一摇配一套！"];
  var links = [
    ["热门领取榜", "/#rank"], ["免费领算力", "/#free"], ["金币打卡", "/#tasks"],
    ["API 目录", "/api.html"], ["个人中心", "/account.html"], ["新手教程", "/#tutorials"]
  ];
  var css = `
  #gbot{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:90;
    font-family:"PingFang SC","Microsoft YaHei",system-ui,sans-serif}
  #gbot .bubble{position:absolute;right:6px;bottom:86px;background:#fff;color:#241457;font-weight:800;
    font-size:13px;padding:7px 14px;border-radius:999px;box-shadow:0 10px 24px rgba(20,10,70,.25);
    white-space:nowrap;animation:gbob 2.6s ease-in-out infinite}
  #gbot .bubble:after{content:"";position:absolute;right:26px;bottom:-6px;border:7px solid transparent;
    border-top-color:#fff;border-bottom:0}
  @keyframes gbob{0%,100%{transform:translateY(0) rotate(-1.5deg)}50%{transform:translateY(-6px) rotate(1.5deg)}}
  #gbot .face{width:72px;height:72px;border:0;background:none;cursor:pointer;padding:0;
    filter:drop-shadow(0 12px 18px rgba(20,10,70,.35));animation:gfloat 3.6s ease-in-out infinite}
  @keyframes gfloat{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-9px) rotate(2deg)}}
  #gbot .face:active{transform:scale(.94)}
  #gbot .menu{position:absolute;right:0;bottom:92px;width:196px;background:#fff;border:1px solid #d7e0f5;
    border-radius:20px;box-shadow:0 18px 44px rgba(38,64,160,.28);padding:10px;display:none}
  #gbot.open .menu{display:block;animation:gdrop .18s ease}
  #gbot.open .bubble{display:none}
  @keyframes gdrop{from{opacity:0;transform:translateY(8px) scale(.97)}to{opacity:1;transform:none}}
  #gbot .menu a{display:block;padding:10px 12px;border-radius:12px;color:#182642;font-weight:800;
    font-size:14px;text-decoration:none}
  #gbot .menu a:hover{background:#e8eefc}
  #gbot .close{position:absolute;top:-8px;left:-8px;width:24px;height:24px;border-radius:50%;border:0;
    background:#182642;color:#fff;font-size:13px;cursor:pointer;line-height:1;z-index:2}
  #gbot.min .bubble,#gbot.min .menu{display:none}
  #gbot.min .face{width:46px;height:46px;opacity:.92}
  @media (max-width:600px){
    #gbot{right:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px))}
    #gbot .face{width:58px;height:58px}
    #gbot .bubble{bottom:70px;font-size:12px;padding:6px 11px}
    #gbot .menu{bottom:76px;width:184px}
    #gbot .menu a{padding:12px}
  }
  @media (prefers-color-scheme:dark){
    #gbot .menu{background:#16203c;border-color:#2a3a63}
    #gbot .menu a{color:#e9eefc}#gbot .menu a:hover{background:#1e2a4d}
  }`;
  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var root = document.createElement("div");
  root.id = "gbot";
  root.innerHTML =
    '<div class="bubble" id="gbotBubble">' + lines[0] + "</div>" +
    '<div class="menu">' + links.map(function (l) {
      return '<a href="' + l[1] + '">' + l[0] + "</a>";
    }).join("") + "</div>" +
    '<button class="close" id="gbotClose" aria-label="收起机器人助手">×</button>' +
    '<button class="face" id="gbotFace" aria-label="机器人助手，点开引导菜单">' +
    '<svg class="mascot-svg" viewBox="0 0 240 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="小算吉祥物"> <style> .ms-body{animation:msbob 1.15s ease-in-out infinite;transform-origin:120px 210px} .ms-head{animation:mshead 2.6s ease-in-out infinite;transform-origin:120px 118px} .ms-arm-r{animation:mswave 1.5s ease-in-out infinite;transform-origin:188px 142px} .ms-arm-l{animation:msswing 1.15s ease-in-out infinite;transform-origin:52px 142px} .ms-eye{animation:msblink 3.8s infinite;transform-origin:center;transform-box:fill-box} .ms-foot-l{animation:msstep 1.15s ease-in-out infinite;transform-origin:92px 228px} .ms-foot-r{animation:msstep 1.15s ease-in-out infinite reverse;transform-origin:148px 228px} .ms-star{animation:msstar 2s ease-in-out infinite;transform-origin:120px 26px} @keyframes msbob{0%,100%{transform:translateY(0) scale(1,1)}35%{transform:translateY(-9px) scale(.985,1.02)}65%{transform:translateY(2px) scale(1.02,.97)}} @keyframes mshead{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3.5deg)}} @keyframes mswave{0%,100%{transform:rotate(8deg)}50%{transform:rotate(-32deg)}} @keyframes msswing{0%,100%{transform:rotate(14deg)}50%{transform:rotate(-12deg)}} @keyframes msblink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.08)}} @keyframes msstep{0%,100%{transform:rotate(7deg) translateY(0)}50%{transform:rotate(-7deg) translateY(-5px)}} @keyframes msstar{0%,100%{transform:rotate(-10deg) scale(1)}50%{transform:rotate(12deg) scale(1.14)}} </style> <g class="ms-body"> <g class="ms-foot-l"><ellipse cx="92" cy="232" rx="25" ry="13" fill="#ff8fb5"/></g> <g class="ms-foot-r"><ellipse cx="148" cy="232" rx="25" ry="13" fill="#ff8fb5"/></g> <g class="ms-arm-l"><path d="M58 138 Q24 158 30 192" stroke="#ffd9e8" stroke-width="27" fill="none" stroke-linecap="round"/><circle cx="32" cy="194" r="16" fill="#ffb3cc"/></g> <ellipse cx="120" cy="160" rx="72" ry="66" fill="#fff5f9"/> <ellipse cx="120" cy="178" rx="44" ry="38" fill="#ffe4ef"/> <circle cx="120" cy="168" r="21" fill="#ffd34d"/><path d="M120 154 l4.5 9.5 10.5 1.3 -7.7 7.2 2 10.3 -9.3 -5.1 -9.3 5.1 2 -10.3 -7.7 -7.2 10.5 -1.3Z" fill="#fff3c4"/> <g class="ms-arm-r"><path d="M182 138 Q216 118 210 82" stroke="#ffd9e8" stroke-width="27" fill="none" stroke-linecap="round"/><circle cx="209" cy="78" r="17" fill="#ffb3cc"/></g> <g class="ms-head"> <path d="M66 66 L52 22 L100 44Z" fill="#ff8fb5"/><path d="M174 66 L188 22 L140 44Z" fill="#ff8fb5"/> <path d="M69 56 L62 34 L88 46Z" fill="#ffd3e2"/><path d="M171 56 L178 34 L152 46Z" fill="#ffd3e2"/> <circle cx="120" cy="96" r="66" fill="#fff5f9"/> <ellipse cx="92" cy="58" rx="30" ry="15" fill="#fff" opacity=".85" transform="rotate(-20 92 58)"/> <rect x="114" y="24" width="12" height="22" rx="6" fill="#ff8fb5"/> <g class="ms-star"><path d="M120 2 l6 13 14 2 -10 10 2.5 14 -12.5 -7 -12.5 7 2.5 -14 -10 -10 14 -2Z" fill="#ffd34d"/></g> <g class="ms-eye"><ellipse cx="94" cy="98" rx="11" ry="15" fill="#35222e"/><circle cx="98" cy="92" r="4.5" fill="#fff"/></g> <g class="ms-eye"><ellipse cx="146" cy="98" rx="11" ry="15" fill="#35222e"/><circle cx="150" cy="92" r="4.5" fill="#fff"/></g> <ellipse cx="72" cy="120" rx="13" ry="8" fill="#ffb3cc"/><ellipse cx="168" cy="120" rx="13" ry="8" fill="#ffb3cc"/> <path d="M106 120 Q120 136 134 120" stroke="#35222e" stroke-width="6" fill="none" stroke-linecap="round"/> </g> </g></svg>'</button>';
  document.body.appendChild(root);

  var i = 0, bubble = root.querySelector("#gbotBubble");
  setInterval(function () {
    i = (i + 1) % lines.length;
    bubble.textContent = lines[i];
  }, 3600);
  root.querySelector("#gbotFace").addEventListener("click", function () {
    if (root.classList.contains("min")) { root.classList.remove("min"); return; }
    root.classList.toggle("open");
  });
  root.querySelector("#gbotClose").addEventListener("click", function (e) {
    e.stopPropagation();
    root.classList.remove("open");
    root.classList.add("min");
  });
  document.addEventListener("click", function (e) {
    if (!root.contains(e.target)) root.classList.remove("open");
  });

  // 自动漫游 v2：全视口随机点位缓慢漂移、停走、倾斜；单击提示、双击翻跟头、可拖拽
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var face = root.querySelector(".face");
  face.title = "单击提示，双击翻跟头，可拖到任意位置";
  face.addEventListener("dblclick", function () {
    face.animate([{ transform: "rotate(0)" }, { transform: "rotate(-360deg)" }],
      { duration: 700, easing: "ease-in-out" });
    bubble.textContent = "再来一个？双击我～";
  });
  var drag = null, moved = false;
  face.addEventListener("pointerdown", function (e) {
    drag = { x: e.clientX, y: e.clientY, r: root.getBoundingClientRect() }; moved = false;
  });
  addEventListener("pointermove", function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
    if (moved) {
      root.style.left = Math.max(4, Math.min(innerWidth - 90, drag.r.left + dx)) + "px";
      root.style.top = Math.max(70, Math.min(innerHeight - 110, drag.r.top + dy)) + "px";
      root.style.right = "auto"; root.style.bottom = "auto"; root.style.transform = "none";
    }
  });
  addEventListener("pointerup", function () { drag = null; });
  if (!reduce) {
    var tx = null, ty = null, pauseUntil = Date.now() + 2500, hovering = false;
    root.addEventListener("mouseenter", function () { hovering = true; });
    root.addEventListener("mouseleave", function () { hovering = false; });
    setInterval(function () {
      if (root.classList.contains("open") || root.classList.contains("min") || hovering || drag) return;
      var now = Date.now(); if (now < pauseUntil) return;
      var r = root.getBoundingClientRect();
      if (tx === null) {
        var mobile = innerWidth <= 600;
        tx = mobile ? innerWidth - 96 - Math.random() * 60
                    : 30 + Math.random() * (innerWidth - 190);
        ty = innerHeight - 150 - Math.random() * (mobile ? 60 : innerHeight * 0.38);
        if (ty < 90) ty = 90;
      }
      var dx = tx - r.left, dy = ty - r.top, d = Math.hypot(dx, dy);
      if (d < 8) { tx = null; pauseUntil = now + 2200 + Math.random() * 3000; face.style.rotate = "0deg"; return; }
      var step = Math.min(2.2, d);
      root.style.left = (r.left + dx / d * step) + "px";
      root.style.top = (r.top + dy / d * step) + "px";
      root.style.right = "auto"; root.style.bottom = "auto"; root.style.transform = "none";
      face.style.rotate = (dx > 0 ? 6 : -6) + "deg";
    }, 50);
  }
})();
