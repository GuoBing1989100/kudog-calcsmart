# CalcSmart 智算

> 22 个日常计算工具，一个纯静态页面就够了。全部在浏览器本地计算，**不上传、不记录、不追踪**。

在线站点：<https://calc.148668.xyz/>（自行部署时改这一个域名即可）

作者：**kudogxy** · <https://github.com/GuoBing1989100>

---

## 它是什么

一套零依赖的纯静态计算器集合：22 个 `.html` 工具页 + 首页导航，共享一份 `style.css`（暗色科技风设计系统）、一份 `i18n.js`（中英切换）、一份 `app.js`（交互增强层）。没有框架、没有构建步骤、没有第三方统计脚本，双击 `index.html` 就能跑，扔到任何一个静态托管上也一样。

## 工具清单（22 个）

| 分类 | 工具 | 入口 |
| --- | --- | --- |
| 财务 | 房贷计算器（等额本息 / 等额本金 + 还款表） | `mortgage.html` |
| 财务 | 个税计算器（七级累进 + 专项附加扣除） | `tax.html` |
| 财务 | 税后工资（五险一金 + 个税） | `salary.html` |
| 财务 | 利息计算器（单利 / 复利对照） | `interest.html` |
| 财务 | 汇率换算（12 币种，ECB 基准 + 离线兜底） | `currency.html` |
| 财务 | 百分比计算器 | `percentage.html` |
| 财务 | 折扣计算器 | `discount.html` |
| 财务 | AA 分账 / 小费 | `tip.html` |
| 健康 | BMI 计算器（带刻度定位） | `bmi.html` |
| 健康 | 热量 / 基础代谢 BMR + TDEE | `bmr.html` |
| 换算 | 单位换算（长度/重量/温度/面积/体积/速度） | `unit.html` |
| 换算 | 面积计算器 | `area-calc.html` |
| 换算 | 进制转换（2/8/10/16） | `converter.html` |
| 换算 | 电费计算器 | `power.html` |
| 时间 | 倒计时 / 纪念日 | `countdown.html` |
| 时间 | 年龄计算器 | `age.html` |
| 时间 | 日期差 | `date-diff.html` |
| 时间 | Unix 时间戳转换 | `timestamp.html` |
| 日常 | 随机数生成 | `random.html` |
| 日常 | 密码生成器（本地 CSPRNG + 强度评估） | `password.html` |
| 日常 | Base64 编解码（UTF-8 安全） | `base64.html` |
| 日常 | 文本字数统计 | `textcount.html` |

## 设计说明

- **暗色科技风**：`#05070d` 底 + 极光渐变 + 细网格，玻璃拟态卡片，青→蓝→紫渐变主按钮带扫光。
- **结果优先**：结果区用渐变数字突出，计算后自动追加「复制结果」，不用手选文本。
- **少点一次**：表单里按 `Enter` 直接触发主按钮；首页按 `/` 聚焦搜索、`Esc` 清空。
- **记得上次**：每页把输入存在 `localStorage`（键 `kd.calc.<页面>`），回来接着算，不上传。
- **无障碍与省流**：`prefers-reduced-motion` 下自动关闭动效；不加载任何字体、图标库。
- **移动端**：720px 断点收起导航为汉堡菜单，卡片单列。

## 目录结构

```
.
├── index.html          # 首页：搜索 + 分类筛选 + 22 张工具卡 + 其他作品
├── *.html              # 22 个工具页（结构与算法各自内联）
├── style.css           # 全局设计系统（唯一的样式文件）
├── app.js              # 交互增强层：Toast / 回车计算 / 复制 / 输入记忆 / 数字滚动
├── i18n.js             # 中英切换字典 + header/footer 渲染
├── favicon.svg         # ∑ 标志
├── og-image.svg        # 社交分享图
├── sitemap.xml
├── robots.txt
└── _headers            # Cloudflare Pages 缓存与安全响应头
```

## 本地预览

```bash
git clone https://github.com/GuoBing1989100/kudog-calcsmart.git
cd kudog-calcsmart
python3 -m http.server 8080
# 打开 http://localhost:8080
```

也可以用任意静态服务器（`npx serve`、`caddy file-server` 都行），不需要 Node/构建。

## 部署到 Cloudflare Pages

1. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**，选本仓库。
2. 构建设置：Framework preset 选 **None**，Build command 留空，Build output directory 填 `/`（仓库根目录）。
3. 部署完成后在 **Custom domains** 绑定 `calc.148668.xyz`，Cloudflare 会自动签发证书。
4. `_headers` 会被 Pages 自动识别，无需额外配置。

> 也可以用 `wrangler pages deploy . --project-name=calcsmart` 直接推。

## 数据准确性

房贷、个税、汇率等结果按通用规则与公开基准计算，可用于估算与比较；涉及银行实际放款、税务申报、跨境结算时，请以银行、税务机关或支付平台的最终结果为准。

## 许可

MIT License © 2026 kudogxy
