# Cloudflare Workers React 库存管理系统

这是一个基于 **Cloudflare Workers + React + Vite** 的全站库存管理系统示例，前端组件风格参考 shadcn/ui，使用 Tailwind CSS CDN 构建界面。

## 功能

- 库存仪表盘：库存总量、低库存 SKU、货位使用率、货位数量。
- 产品管理：支持新增产品、按 SKU/产品名称/分类搜索、按货位筛选、入库、出库和删除。
- 货架管理：展示仓区、货架名称与容量。
- 货位管理：支持新增货位，展示货位编码、绑定货架、容量和当前占用率。
- Cloudflare Workers 部署：通过 Worker 入口托管 Vite 构建后的静态资源。

## 技术栈

- Cloudflare Workers
- Vite
- React
- TypeScript
- Tailwind CSS CDN
- shadcn/ui 风格基础组件

## 本地开发

```bash
npm install
npm run dev
```

## 构建

```bash
npm run build
```

## 部署到 Cloudflare Workers

```bash
npm run deploy
```

部署前请确保已经登录 Wrangler：

```bash
npx wrangler login
```

## 项目结构

```text
worker/index.ts          # Cloudflare Worker 入口
src/main.tsx             # React 应用入口
src/App.tsx              # 库存系统主页面
src/components/ui/*      # shadcn/ui 风格基础组件
src/lib/utils.ts         # className 合并工具
vite.config.ts           # Vite 配置和路径别名
wrangler.jsonc           # Cloudflare Workers 配置
```
