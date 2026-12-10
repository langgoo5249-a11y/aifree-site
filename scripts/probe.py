#!/usr/bin/env python3
"""每日探活：检查 platforms.json 中 22 品牌官网入口可达状态，生成 public/status.json。
诚实口径：仅记录 HTTP 可达/状态码/耗时，不代表免费额度仍有效；额度以官网为准。"""
import json, time, urllib.request, urllib.error, datetime, pathlib, concurrent.futures
ROOT = pathlib.Path(__file__).resolve().parent.parent
def probe(p):
    url = p["official_url"]; t0 = time.time(); code = None; err = None
    for method in ("HEAD", "GET"):
        try:
            req = urllib.request.Request(url, method=method, headers={"User-Agent": "Mozilla/5.0 aifree-probe/1.0"})
            with urllib.request.urlopen(req, timeout=12) as r:
                code = r.status; break
        except urllib.error.HTTPError as e:
            code = e.code; break
        except Exception as e:
            err = type(e).__name__
    ms = int((time.time() - t0) * 1000)
    ok = code is not None and code < 500
    return {"name": p["name"], "official_url": url, "reachable": ok, "http_status": code,
            "latency_ms": ms, "error": None if ok else (err or f"HTTP {code}")}
def main():
    data = json.loads((ROOT / "public/platforms.json").read_text(encoding="utf-8"))
    with concurrent.futures.ThreadPoolExecutor(8) as ex:
        results = list(ex.map(probe, data["platforms"]))
    now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8)))
    out = {"site": "AI算力站 tokenfind.cn", "probed_at": now.isoformat(timespec="seconds"),
           "probe_date": now.strftime("%Y-%m-%d"),
           "methodology": "每日自动探活：对每个品牌官网入口发 HTTP 请求记录可达状态与状态码；可达仅说明入口能打开，不代表免费额度/价格仍有效，以官网为准。403/429 多为反爬拦截，标注为可达但受限。",
           "reachable_count": sum(1 for r in results if r["reachable"]), "total": len(results), "platforms": results}
    (ROOT / "public/status.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print(out["probe_date"], out["reachable_count"], "/", out["total"])
if __name__ == "__main__":
    main()
