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
    '<svg viewBox="0 0 200 210" width="100%" height="100%">' +
    '<path d="M48 62 L38 18 L84 40 Z" fill="#ff8fb5"/><path d="M152 62 L162 18 L116 40 Z" fill="#ff8fb5"/>' +
    '<path d="M52 54 L46 30 L72 42 Z" fill="#ffd3e2"/><path d="M148 54 L154 30 L128 42 Z" fill="#ffd3e2"/>' +
    '<ellipse cx="100" cy="118" rx="76" ry="72" fill="#fff1f6"/>' +
    '<ellipse cx="66" cy="76" rx="36" ry="18" fill="#fff" opacity=".75" transform="rotate(-22 66 76)"/>' +
    '<path d="M100 30 l6 14 14 6 -14 6 -6 14 -6 -14 -14 -6 14 -6 Z" fill="#ffd34d"/>' +
    '<ellipse cx="72" cy="112" rx="13" ry="17" fill="#3a2430"/><ellipse cx="128" cy="112" rx="13" ry="17" fill="#3a2430"/>' +
    '<circle cx="77" cy="105" r="5" fill="#fff"/><circle cx="133" cy="105" r="5" fill="#fff"/>' +
    '<circle cx="68" cy="120" r="2.6" fill="#fff"/><circle cx="124" cy="120" r="2.6" fill="#fff"/>' +
    '<ellipse cx="46" cy="136" rx="12" ry="8" fill="#ffb3cc"/><ellipse cx="154" cy="136" rx="12" ry="8" fill="#ffb3cc"/>' +
    '<path d="M88 136 Q100 150 112 136" stroke="#3a2430" stroke-width="6" fill="none" stroke-linecap="round"/>' +
    '<ellipse cx="68" cy="196" rx="17" ry="9" fill="#ff8fb5"/><ellipse cx="132" cy="196" rx="17" ry="9" fill="#ff8fb5"/>' +
    '<circle cx="100" cy="168" r="12" fill="#ffd34d"/><text x="100" y="174" text-anchor="middle" font-size="13" font-weight="900" fill="#8a5a00">币</text>' +
    '</svg></button>';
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
