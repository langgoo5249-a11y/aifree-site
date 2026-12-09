# -*- coding: utf-8 -*-
"""index.html 尾部 20 层历史补丁合并重构：一次执行产出去重后的最终层。
安全点：run() 中途异常则整文件原样写回，绝不留半截文件。
"""
import io, re, sys

PATH = "public/index.html"
with io.open(PATH, "r", encoding="utf-8") as f:
    src = f.read()

orig_len = len(src)
log = []

def run(s):
    # ---------- A. HEAD：meta/OG/JSON-LD/sitemap ----------
    m = re.search(r"[ \t]*<title>[^<]*</title>\n", s)
    if not m:
        raise SystemExit("title not found")
    head_block = (
        '<title>AI算力站 — 免费领AI算力额度与新手教程（tokenfind.cn）</title>\n'
        '<meta name="description" content="免费领AI算力一站看清：12家平台免费额度入口与领取步骤、新手路线、'
        '教程文章、金币任务与合规会员/API购买指引。先领免费的，用顺手了再花钱。">\n'
        '<link rel="canonical" href="https://tokenfind.cn/">\n'
        '<meta property="og:type" content="website">\n'
        '<meta property="og:site_name" content="AI算力站">\n'
        '<meta property="og:title" content="AI算力站 — 免费领AI算力额度与新手教程">\n'
        '<meta property="og:description" content="12家平台免费额度入口与领取步骤、新手路线、教程、金币任务与合规购买指引，一站整理清楚。">\n'
        '<meta property="og:url" content="https://tokenfind.cn/">\n'
        '<meta property="og:image" content="https://tokenfind.cn/hero-park.webp">\n'
        '<meta property="og:locale" content="zh_CN">\n'
        '<meta name="twitter:card" content="summary_large_image">\n'
        '<meta name="twitter:title" content="AI算力站 — 免费领AI算力额度与新手教程">\n'
        '<meta name="twitter:description" content="免费额度入口与领取步骤、新手路线、金币任务与合规购买指引，一站整理清楚。">\n'
        '<meta name="twitter:image" content="https://tokenfind.cn/hero-park.webp">\n'
        '<script type="application/ld+json">\n'
        '{\n'
        '  "@context": "https://schema.org",\n'
        '  "@type": "WebSite",\n'
        '  "name": "AI算力站",\n'
        '  "alternateName": "tokenfind.cn",\n'
        '  "url": "https://tokenfind.cn/",\n'
        '  "description": "免费领AI算力额度目录、新手路线、教程与合规会员/API购买指引。",\n'
        '  "inLanguage": "zh-CN",\n'
        '  "potentialAction": {\n'
        '    "@type": "SearchAction",\n'
        '    "target": "https://tokenfind.cn/free.html?q={search_term_string}",\n'
        '    "query-input": "required name=search_term_string"\n'
        '  }\n'
        '}\n'
        '</script>\n'
    )
    s = s[:m.start()] + head_block + s[m.end():]
    log.append("head: title/description/canonical/og/twitter/JSON-LD 写入")

    # ---------- B. 站内动态条 DOM 移除（脚本重建） ----------
    m = re.search(r"[ \t]*<div class=\"ticker\"[^>]*>.*?</div></div>\n", s, re.S)
    if not m:
        raise SystemExit("ticker div not found")
    s = s[:m.start()] + s[m.end():]
    log.append("dom: 静态 ticker 移除（主脚本重建）")

    # ---------- C. 主脚本：迁移 tickerItems，删除本地死段 ----------
    m = re.search(r"  // ---- 滚动字幕条 ----\n"
                  r"  var tickerItems = \[(.*?)\];\n"
                  r"  var half = tickerItems\.map\(function\(t\)\{ return '<span>' \+ t \+ '</span><i>✦</i>'; \}\)\.join\(''\);\n"
                  r"  document\.getElementById\('marqueeTrack'\)\.innerHTML = half \+ half;\n", s, re.S)
    if not m:
        raise SystemExit("ticker js not found")
    items = m.group(1)
    s = s[:m.start()] + s[m.end():]
    log.append("js: 首脚本 ticker 段删除，内容迁移至合并层")

    dead_js = [
        r"\n<script>\n// 主页机器人互动：瞳孔跟随鼠标、点击跳跃冒爱心、气泡轮换台词\n.*?\}\)\(\);\n</script>\n",
        r"\n<script>\ndocument\.querySelectorAll\('\.logo-hero-item'\).*?\n\}\);\n</script>\n",
        r"\n<script>\n\(function\(\)\{\n var park=document\.querySelector\('\.hero-park'\).*?\}\)\(\);\n</script>\n",
        r"\n<script>\n\(function\(\)\{var fx=document\.querySelector\('\.park-fx'\).*?\}\)\(\);\n</script>\n",
        r"\n<script>\n\(function\(\)\{\n var stage=document\.querySelector\('\.stage'\).*?\}\)\(\);\n</script>\n",
        r"\n<script>\n\(function\(\)\{var h=document\.querySelector\('\.hero'\);if\(!h\|\|h\.querySelector\('\.balloon-fx'\)\).*?\}\)\(\);\n</script>\n",
        r"\n<script>\n\(function\(\)\{var h=document\.querySelector\('\.hero'\);if\(!h\|\|h\.querySelector\('\.scene'\)\).*?\}\)\(\);\n</script>\n",
        r"\n<script>\n\(function\(\)\{var sc=document\.querySelector\('\.scene'\).*?\}\)\(\);\n</script>\n",
        r"\n<script>\n\(function\(\)\{var h=document\.querySelector\('\.hero'\);if\(!h\|\|h\.querySelector\('\.aiscene'\)\).*?\}\)\(\);\n</script>\n",
        r"\n<script>\n\(function\(\)\{var sc=document\.querySelector\('\.aiscene'\);if\(!sc\)return;\nfor\(var i=0;i<5;i\+\+\).*?\}\)\(\);\n</script>\n",
        r"\n<script>\n\(function\(\)\{document\.querySelectorAll\('\.aiscene \.coin3'\).*?\}\)\(\);\n</script>\n",
        r"\n<script>\n\(function\(\)\{var sc=document\.querySelector\('\.aiscene'\);if\(!sc\)return;\nsc\.querySelectorAll\('\.stream'\).*?\}\)\(\);\n</script>\n",
        r"\n<script>\n\(function\(\)\{var h=document\.querySelector\('\.hero'\);if\(!h\|\|h\.querySelector\('\.bot-role'\)\).*?\}\)\(\);\n</script>\n",
        r"\n<script>\n\(function\(\)\{\n var sc=document\.querySelector\('\.aiscene'\);\n if\(sc&&!sc\.querySelector\('\.panel'\)\).*?\}\)\(\);\n</script>\n",
        r"\n<script>\n\(function\(\)\{var h=document\.querySelector\('\.hero'\);if\(!h\|\|h\.querySelector\('\.entry-strip'\)\).*?\}\)\(\);\n</script>\n",
        r"\n<script>\n\(function\(\)\{\n var bots=\[\]\.slice\.call\(document\.querySelectorAll\('\.bot-role'\)\);\n var zones.*?\}\)\(\);\n</script>\n",
        r"\n<script>\n\(function\(\)\{\n var bots=\[\]\.slice\.call\(document\.querySelectorAll\('\.bot-role'\)\);\n bots\.forEach\(function\(b,i\)\{ if\(i>=6\).*?\}\)\(\);\n</script>\n",
        r"\n<script>\n\(function\(\)\{\n var bots=\[\]\.slice\.call\(document\.querySelectorAll\('\.bot-role'\)\);\n bots\.forEach\(function\(b,i\)\{ if\(i>=5\).*?\}\)\(\);\n</script>\n",
    ]
    for pat in dead_js:
        s2 = re.sub(pat, "\n", s, flags=re.S)
        if s2 == s:
            raise SystemExit("dead js pattern not matched: " + pat[:70])
        s = s2
    log.append("js: 18 段被覆盖/死代码脚本删除")

    dead_css = [
        r"\n<style>\n\.park-fx\{.*?\n</style>\n",
        r"\n<style>\n/\* 设计部严肃整改：方案四还原，大尺寸主视觉\+明显动态 \*/\n\.hero-in\{.*?\n</style>\n",
        r"\n<style>\n/\* 方案四整图首屏背景 \*/\n\.hero\{background:linear-gradient\(100deg.*?\n</style>\n",
        r"\n<style>\n\.hero\{background:linear-gradient\(100deg,rgba\(43,25,110,\.88\).*?\n</style>\n",
        r"\n<style>\n/\* 重做：首屏整屏乐园完整呈现 \*/\n\.hero\{background:linear-gradient\(90deg,#3b1d8f 0%,#5b3df0 34%.*?\n</style>\n",
        r"\n<style>\n\.hero\{background:linear-gradient\(90deg,#3b1d8f 0%,#5b3df0 30%.*?\n</style>\n",
        r"\n<style>\n/\* 动态分层乐园背景：无静态图无色差 \*/\n\.hero\{background:linear-gradient\(180deg,#7ec8ff.*?\n</style>\n",
        r"\n<style>\n\.scene \.rainbow\{.*?\n</style>\n",
        r"\n<style>\n/\* 主题化动态背景：AI算力乐园 \*/\n\.hero\{background:linear-gradient\(160deg,#1b0f4d.*?\n</style>\n",
        r"\n<style>\n/\* 精致化：色彩融合\+疏密平衡 \*/\nbody\{background:#1b0f4d\}.*?\n</style>\n",
        r"\n<style>\n\.aiscene \.grid-bg\{animation-duration:4s !important.*?\n</style>\n",
        r"\n<style>\n\.aiscene \.stream\{transform:rotate\(-14deg\).*?\n</style>\n",
        r"\n<style>\n/\* 强科技感重设计：大模型小机器人 \*/\n\.aiscene \.orbit,\.aiscene \.token\{display:none !important\}.*?\n</style>\n",
        r"\n<style>\n/\* 高级科技感重做 \*/\n\.ticker\{display:none !important\}.*?\n</style>\n",
        r"\n<style>\n/\* 对标学习落地：明亮活力\+入口条 \*/\n\.hero\{background:linear-gradient\(135deg,#dbeafe.*?\n</style>\n",
        r"\n<style>\n/\* 硬伤整改：对比度/防碰撞/单一动线 \*/\nheader\.top\{background:rgba\(255,255,255,\.55\).*?\n</style>\n",
        r"\n<style>\n\.hero h1 \.hl\{color:#e65100 !important.*?\n</style>\n",
        r"\n<style>\nsection h2,\.sec-title\{color:#1d1145 !important\}.*?\n</style>\n",
    ]
    for pat in dead_css:
        s2 = re.sub(pat, "\n", s, flags=re.S)
        if s2 == s:
            raise SystemExit("dead css pattern not matched: " + pat[:70])
        s = s2
    log.append("css: 18 段历史覆盖样式删除")

    # ---------- E. 合并层：唯一权威 style+script ----------
    merged = (
        "\n<style>\n"
        "/* ===== 合并重构层：最终生效样式（唯一权威，历史补丁已并入删除） ===== */\n"
        "header.top{background:rgba(255,255,255,.55) !important;backdrop-filter:blur(10px)}\n"
        ".ticker{display:block !important}\n"
        ".hero{background:linear-gradient(135deg,#dbeafe 0%,#e9e4ff 38%,#ffe4f1 72%,#fff3d6 100%) !important}\n"
        ".hero h1,.hero p.lead{color:#241457 !important}\n"
        ".hero h1 .hl{color:#e65100 !important;text-decoration-color:rgba(230,81,0,.45) !important}\n"
        ".hero .hp,.hero .hp b,.hero .hp span{color:#241457 !important;background:rgba(255,255,255,.85) !important}\n"
        ".hero .btn{color:#fff !important;background:linear-gradient(90deg,#ff7a18,#ff4d8d) !important;border:none !important}\n"
        ".hero .btn-glass{color:#241457 !important;background:#fff !important}\n"
        ".preview-note,.preview-note b{color:#4a3a7a !important}\n"
        ".hero-cta .btn:not(:first-child){display:none !important}\n"
        ".hero-in{grid-template-columns:.9fr 1.25fr !important;gap:26px !important;padding:44px 0 48px !important}\n"
        ".stage{height:560px !important}\n"
        "section h2,.sec-title{color:#1d1145 !important}\n"
        ".dark-sec h2,.dark h2{color:#fff !important}\n"
        ".hero-points .hp b,.bot-role .name{white-space:nowrap}\n"
        ".aiscene .grid-bg{background-image:linear-gradient(rgba(90,120,255,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(90,120,255,.12) 1px,transparent 1px) !important;animation-duration:2.6s !important}\n"
        ".aiscene .stream{transform:rotate(-14deg);height:3px !important;opacity:.28 !important;box-shadow:none !important}\n"
        ".aiscene .orbit,.aiscene .token{display:none !important}\n"
        ".bot-role{transition:left 2.8s ease-in-out,top 2.8s ease-in-out}\n"
        ".bot-role .say{display:none !important}\n"
        ".bot-role .arm{position:absolute;top:30px;width:13px;height:34px;background:#cfe6ff;border-radius:9px;box-shadow:inset 0 -6px 0 rgba(90,140,255,.35)}\n"
        ".bot-role .arm.l{left:-13px;transform-origin:50% 6px;animation:armswing 1.15s ease-in-out infinite}\n"
        ".bot-role .arm.r{right:-13px;transform-origin:50% 6px;animation:armswing 1.15s ease-in-out infinite reverse}\n"
        "@keyframes armswing{0%,100%{transform:rotate(24deg)}50%{transform:rotate(-26deg)}}\n"
        ".bot-role .leg{position:absolute;bottom:-17px;width:14px;height:19px;background:#9fc6ff;border-radius:7px}\n"
        ".bot-role .leg.l{left:13px;animation:legstep 1.15s ease-in-out infinite}\n"
        ".bot-role .leg.r{right:13px;animation:legstep 1.15s ease-in-out infinite reverse}\n"
        "@keyframes legstep{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}\n"
        ".park-fx,.entry-strip,.hero-park{display:none !important}\n"
        "@media (max-width:900px){.hero-in{grid-template-columns:1fr !important}.stage{height:400px !important}}\n"
        "</style>\n"
        "<script>\n"
        "/* ===== 合并重构层：最终行为（唯一权威） ===== */\n"
        "(function(){\n"
        "  var tickerItems = [" + items + "];\n"
        "  var half = tickerItems.map(function(t){ return '<span>' + t + '</span><i>✦</i>'; }).join('');\n"
        "  var track = document.getElementById('marqueeTrack');\n"
        "  if(track) track.innerHTML = half + half;\n"
        "})();\n"
        "(function(){\n"
        "  var h=document.querySelector('.hero'); if(!h) return;\n"
        "  var brands=[['deepseek','DeepSeek'],['doubao','豆包'],['kimi','Kimi'],['qwen','通义千问'],['chatgpt','ChatGPT'],['claude','Claude']];\n"
        "  var zones=[[.64,.30],[.52,.12],[.84,.14],[.54,.66],[.86,.64],[.74,.78]];\n"
        "  var bots=brands.map(function(b,i){\n"
        "    var el=document.createElement('div'); el.className='bot-role';\n"
        "    el.innerHTML='<div class=\"body\"><span class=\"eyes\">● ●</span><span class=\"badge\"><img src=\"/logos/'+b[0]+'.svg\" alt=\"'+b[1]+'\"></span></div><span class=\"name\">'+b[1]+'</span>';\n"
        "    h.appendChild(el);\n"
        "    el.addEventListener('click',function(){var cards=[].slice.call(document.querySelectorAll('#free [class*=card]'));var hit=cards.find(function(c){return c.textContent.indexOf(b[1])>-1;});(hit||document.querySelector('#free')).scrollIntoView({behavior:'smooth',block:'center'});if(hit){hit.style.outline='4px solid #ffd34d';setTimeout(function(){hit.style.outline='';},3200);}});\n"
        "    var z=zones[i%zones.length]; el.style.left=(z[0]*100)+'%'; el.style.top=(z[1]*100)+'%';\n"
        "    if(i===0){ el.style.transform='scale(1.9)'; el.style.zIndex=8; }\n"
        "    return el;\n"
        "  });\n"
        "  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;\n"
        "  if(!reduced){ setInterval(function(){ var b=bots[Math.floor(Math.random()*bots.length)]; b.classList.add('show'); setTimeout(function(){ b.classList.remove('show'); },2200); },3000); }\n"
        "})();\n"
        "</script>\n"
    )
    anchor = "\n</body>\n</html>\n"
    idx = s.find(anchor)
    if idx < 0:
        raise SystemExit("</body> anchor not found")
    s = s[:idx] + merged + s[idx:]
    log.append("merge: 合并层(1 style + 1 script)写入 </body> 前")
    return s

try:
    out = run(src)
except SystemExit as e:
    with io.open(PATH, "w", encoding="utf-8") as f:
        f.write(src)
    print("ABORTED, file restored:", e)
    sys.exit(1)

with io.open(PATH, "w", encoding="utf-8") as f:
    f.write(out)

for l in log:
    print(l)
print("chars: %d -> %d" % (orig_len, len(out)))
print("style blocks:", out.count("<style>"), " script blocks:", out.count("<script"))
