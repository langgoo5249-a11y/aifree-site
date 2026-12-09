# -*- coding: utf-8 -*-
"""Add missing head SEO (canonical + og + JSON-LD) to the six inner pages of aifree-site.
Single source of truth for page info lives here; keep in sync with index.html head.
Run: py -3.14 scripts/seo_heads.py  (or pythoncore-3.14 python.exe)
Idempotent: a page whose head already carries rel="canonical" is left untouched.
"""
import io, re, sys, json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "public"
BASE = "https://tokenfind.cn"

SITE = {
    "name": "AI算力站",
    "alt": "tokenfind.cn",
    "tagline": "免费领AI算力额度与新手教程",
}

PAGES = {
    "index.html": {
        "path": "https://tokenfind.cn/",
        "title": "AI算力站 — 免费领AI算力额度与新手教程（tokenfind.cn）",
        "desc": "各大平台免费算力额度入口与领取步骤，按国内/海外/云厂商分类找齐；新手分路线教程：写作、视频、代码、API 接入。",
        "type": "website",
    },
    "free.html": {
        "path": "https://tokenfind.cn/free.html",
        "title": "免费领算力 — AI算力站",
        "desc": "12 个平台的免费算力额度入口、领取步骤与适用人群，按国内 / 海外 / 云厂商分类整理。",
        "type": "website",
    },
    "deals.html": {
        "path": "https://tokenfind.cn/deals.html",
        "title": "算力特惠 — AI算力站",
        "desc": "各家会员与 API 的官方合规优惠渠道，价格以官网为准，不碰代充。",
        "type": "website",
    },
    "tools.html": {
        "path": "https://tokenfind.cn/tools.html",
        "title": "AI工具箱 — AI算力站",
        "desc": "AI 工具分类索引：写作、视频、代码、API 接入，按用途找齐顺手工具。",
        "type": "website",
    },
    "coins.html": {
        "path": "https://tokenfind.cn/coins.html",
        "title": "金币中心 — AI算力站",
        "desc": "打卡种菜转盘，天天攒金币；金币可换免费算力额度。",
        "type": "website",
    },
    "api.html": {
        "path": "https://tokenfind.cn/api.html",
        "title": "API 目录 — AI算力站",
        "desc": "AI API 平台目录：免费起步、计费方式与官网入口。原 TokenNexus 目录并入本站，数据分批迁移中，价格以各平台官网为准。",
        "type": "website",
    },
    "account.html": {
        "path": "https://tokenfind.cn/account.html",
        "title": "个人中心 — AI算力站",
        "desc": "登录后领取进度、金币与兑换记录都在个人中心。",
        "type": "website",
    },
}


def build_head(page, info):
    """Return the <meta>/<link>/<script> block to inject right after <head>."""
    og_img = BASE + "/hero-park.webp"
    lines = [
        f'<meta name="description" content="{info["desc"]}">',
        f'<link rel="canonical" href="{info["path"]}">',
        f'<meta property="og:type" content="{info["type"]}">',
        f'<meta property="og:site_name" content="{SITE["name"]}">',
        f'<meta property="og:title" content="{info["title"]}">',
        f'<meta property="og:description" content="{info["desc"]}">',
        f'<meta property="og:url" content="{info["path"]}">',
        f'<meta property="og:image" content="{og_img}">',
        f'<meta property="og:locale" content="zh_CN">',
        f'<meta name="twitter:card" content="summary_large_image">',
        f'<meta name="twitter:title" content="{info["title"]}">',
        f'<meta name="twitter:description" content="{info["desc"]}">',
        f'<meta name="twitter:image" content="{og_img}">',
    ]
    ld = {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "name": info["title"],
        "description": info["desc"],
        "url": info["path"],
        "isPartOf": {
            "@type": "WebSite",
            "name": SITE["name"],
            "alternateName": SITE["alt"],
            "url": BASE + "/",
            "inLanguage": "zh-CN",
            "potentialAction": {
                "@type": "SearchAction",
                "target": {"@type": "EntryPoint", "urlTemplate": BASE + "/free.html?q={search_term_string}"},
                "query-input": "required name=search_term_string",
            },
        },
    }
    blob = "\n".join(lines) + "\n<script type=\"application/ld+json\">" + json.dumps(
        ld, ensure_ascii=False
    ) + "</script>"
    return blob


def main():
    changed = []
    skipped = []
    for page, info in PAGES.items():
        p = PUB / page
        if not p.exists():
            print(f"[skip] {page}: file not found")
            skipped.append(page)
            continue
        raw = p.read_text(encoding="utf-8")
        if 'rel="canonical"' in raw:
            print(f"[skip] {page}: canonical already present")
            skipped.append(page)
            continue
        m = re.search(r"<head>", raw, re.I)
        if not m:
            print(f"[skip] {page}: no <head> tag")
            skipped.append(page)
            continue
        blob = build_head(page, info)
        pos = m.end()
        new = raw[:pos] + "\n" + blob + "\n" + raw[pos:]
        p.write_text(new, encoding="utf-8")
        changed.append(page)
        print(f"[ok] {page}: injected {len(blob.splitlines())} head lines")
    print(f"\nchanged={changed} skipped={skipped}")
    return 0 if not skipped else 1


if __name__ == "__main__":
    sys.exit(main())