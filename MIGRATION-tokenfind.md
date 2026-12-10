# tokenfind.cn 数据文章迁移清单（2026-12-10）
旧站盘点：sitemap 443 URL；博客 121 篇；平台详情 309 页；根信息页 14；数据 data/platforms.json
迁移：同路径复制到 public/（blog/ platform/ 信息页 images/ logos/ js/ data/），共 761 文件
处理：剔除广告脚本 nap5k/n6wxm；保留 canonical(www.tokenfind.cn)/百度统计/GTM/结构化数据
301：public/_redirects 沿用旧站合并规则（/blog->/blog/guides、/platform/kimi->月之暗面-kimi 等）
sitemap：旧 443 + 新站 13 = 456 URL，统一 www.tokenfind.cn
llms.txt：新增 TokenNexus 迁移内容板块
核验：预览站抽测博客/平台/目录/信息页/数据均 200，301 生效，sitemap 456
域名切换（老大点头后）：CF 将 www.tokenfind.cn 与 tokenfind.cn 自定义域绑到 aifree-site Worker，
裸域 301 到 www；旧站项目保留一周回滚；站长平台提交新 sitemap 观察收录
