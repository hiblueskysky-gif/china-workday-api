# QA 记录 2026-12-26（真跑，非模拟）

- `npm test`：39 条断言全过（调休周六、春节假期、周末、非法/不支持年份、next-workday 跨春节、count、add 正负、holidays、next-holiday、静态 JSON、CORS、API-Key 门 401/200）。
- 本地服务 `node scripts/serve.mjs 8787` + curl 全端点：/health、is-workday、next-workday、count、add、holidays、next-holiday、calendar/2026.json 均 200 且数值正确（如 2026-02-14 周六 makeup_workday；count 2026-09-25..10-10 workingDays=6）；非法日期 400；落地页 200。
- 落地页截图回看：`landing-390x844.png`（手机：标题/演示卡/全宽按钮可见，演示自动跑出 ✓ Working day）、`landing-1280x900.png`（桌面：同，含 JSON 输出）。无裁切、无横向溢出。
- 未验：Cloudflare 真部署（需父代理浏览器注册/登录）、Creem/RapidAPI（同上）。
