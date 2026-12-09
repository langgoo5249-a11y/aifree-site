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
    '<svg viewBox="0 0 200 200" width="100%" height="100%">' +
    '<line x1="100" y1="16" x2="100" y2="40" stroke="#ffd34d" stroke-width="10" stroke-linecap="round"/>' +
    '<circle cx="100" cy="14" r="12" fill="#ffd34d"/>' +
    '<rect x="26" y="40" width="148" height="122" rx="44" fill="#7c5cff"/>' +
    '<ellipse cx="68" cy="56" rx="40" ry="15" fill="#fff" opacity=".28" transform="rotate(-18 68 56)"/>' +
    '<rect x="46" y="60" width="108" height="78" rx="28" fill="#241457"/>' +
    '<circle cx="79" cy="96" r="11" fill="#7dfce8"/><circle cx="121" cy="96" r="11" fill="#7dfce8"/>' +
    '<circle cx="83" cy="92" r="3.5" fill="#fff"/><circle cx="125" cy="92" r="3.5" fill="#fff"/>' +
    '<circle cx="60" cy="118" r="7" fill="#ff8fb5"/><circle cx="140" cy="118" r="7" fill="#ff8fb5"/>' +
    '<path d="M86 118 Q100 132 114 118" stroke="#7dfce8" stroke-width="6" fill="none" stroke-linecap="round"/>' +
    '<circle cx="100" cy="180" r="13" fill="#ffd34d"/>' +
    "</svg></button>";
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
})();
