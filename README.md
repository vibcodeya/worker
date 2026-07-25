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

## 功能清单与实现目标

| 模块 | 功能项 | 目标说明 | 当前原型状态 | 后续增强方向 |
| --- | --- | --- | --- | --- |
| 仪表盘 | 库存总览 | 汇总库存总量、低库存 SKU、货位使用率和货位数量，帮助仓库人员快速判断库存健康度。 | 已实现前端动态统计。 | 接入 D1 后按仓库、分类、时间范围聚合。 |
| 产品管理 | 产品新增 | 录入 SKU、名称、分类、单位、库存数量、最低库存和默认货位。 | 已实现前端表单新增。 | 增加 SKU 唯一性后端校验、条码、图片、规格参数。 |
| 产品管理 | 产品查询与筛选 | 支持通过 SKU、产品名称、分类关键字搜索，并按货位筛选。 | 已实现前端搜索与货位筛选。 | 增加分页、排序、分类筛选、服务端查询。 |
| 产品管理 | 库存状态 | 根据当前库存与最低库存阈值展示正常/低库存状态。 | 已实现状态标签。 | 增加缺货、超储、临期、冻结库存等状态。 |
| 产品管理 | 产品删除 | 从当前产品列表删除不再维护的产品。 | 已实现前端删除。 | 增加软删除、操作确认、删除审计记录。 |
| 库存操作 | 入库 | 对指定产品增加库存数量。 | 已实现单次 +1 快捷入库。 | 增加入库单、批量入库、供应商、采购单关联。 |
| 库存操作 | 出库 | 对指定产品减少库存数量，且不允许扣为负数。 | 已实现单次 -1 快捷出库。 | 增加出库单、领用部门、订单关联、库存锁定。 |
| 货架管理 | 货架列表 | 展示货架名称、所属仓区和容量。 | 已实现静态货架展示。 | 增加货架新增、编辑、停用、容量校验。 |
| 货位管理 | 货位新增 | 录入货位编码、所属货架和容量。 | 已实现前端新增与编码去重。 | 增加后端唯一索引、货位状态、货位类型。 |
| 货位管理 | 货位占用 | 展示每个货位当前库存占用、容量和占用率。 | 已实现动态占用率。 | 增加容量超限拦截、多产品混放规则。 |
| 部署运维 | Worker 静态资源托管 | 通过 Cloudflare Workers Assets 托管 Vite 构建产物。 | 已配置 `wrangler.jsonc` 和 Worker 入口。 | 增加环境变量、预览环境、生产环境分离。 |
| 数据持久化 | 数据存储 | 将当前前端内存数据升级为持久化数据。 | 尚未实现。 | 推荐使用 Cloudflare D1 保存主数据，KV/R2 保存缓存或附件。 |

## 数据表结构设计

> 当前代码是前端内存原型。以下表结构用于后续接入 Cloudflare D1 或其他 SQL 数据库时落地实现。

### `warehouses` 仓库表

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PRIMARY KEY | 仓库 ID，建议使用 UUID。 |
| `code` | TEXT | NOT NULL UNIQUE | 仓库编码，如 `WH-SH-01`。 |
| `name` | TEXT | NOT NULL | 仓库名称。 |
| `address` | TEXT | NULL | 仓库地址。 |
| `status` | TEXT | NOT NULL DEFAULT 'active' | 状态：`active` / `inactive`。 |
| `created_at` | TEXT | NOT NULL | 创建时间，ISO 8601。 |
| `updated_at` | TEXT | NOT NULL | 更新时间，ISO 8601。 |

### `shelves` 货架表

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PRIMARY KEY | 货架 ID。 |
| `warehouse_id` | TEXT | NOT NULL REFERENCES `warehouses(id)` | 所属仓库。 |
| `code` | TEXT | NOT NULL | 货架编码，如 `A-01`。 |
| `name` | TEXT | NOT NULL | 货架名称，如 `A 区主货架`。 |
| `area` | TEXT | NOT NULL | 所属仓区，如原料仓、成品仓、备件仓。 |
| `capacity` | INTEGER | NOT NULL DEFAULT 0 | 货架总容量。 |
| `status` | TEXT | NOT NULL DEFAULT 'active' | 状态：`active` / `inactive` / `maintenance`。 |
| `created_at` | TEXT | NOT NULL | 创建时间。 |
| `updated_at` | TEXT | NOT NULL | 更新时间。 |

建议索引：

```sql
CREATE UNIQUE INDEX idx_shelves_warehouse_code ON shelves (warehouse_id, code);
CREATE INDEX idx_shelves_area ON shelves (area);
```

### `locations` 货位表

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PRIMARY KEY | 货位 ID。 |
| `shelf_id` | TEXT | NOT NULL REFERENCES `shelves(id)` | 所属货架。 |
| `code` | TEXT | NOT NULL UNIQUE | 货位编码，如 `A-01-01`。 |
| `capacity` | INTEGER | NOT NULL DEFAULT 0 | 货位容量。 |
| `location_type` | TEXT | NOT NULL DEFAULT 'standard' | 货位类型：`standard` / `cold` / `fragile` / `oversized`。 |
| `status` | TEXT | NOT NULL DEFAULT 'available' | 状态：`available` / `locked` / `disabled`。 |
| `created_at` | TEXT | NOT NULL | 创建时间。 |
| `updated_at` | TEXT | NOT NULL | 更新时间。 |

建议索引：

```sql
CREATE INDEX idx_locations_shelf_id ON locations (shelf_id);
CREATE INDEX idx_locations_status ON locations (status);
```

### `product_categories` 产品分类表

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PRIMARY KEY | 分类 ID。 |
| `name` | TEXT | NOT NULL UNIQUE | 分类名称。 |
| `description` | TEXT | NULL | 分类说明。 |
| `created_at` | TEXT | NOT NULL | 创建时间。 |
| `updated_at` | TEXT | NOT NULL | 更新时间。 |

### `products` 产品表

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PRIMARY KEY | 产品 ID。 |
| `sku` | TEXT | NOT NULL UNIQUE | SKU 编码。 |
| `name` | TEXT | NOT NULL | 产品名称。 |
| `category_id` | TEXT | NULL REFERENCES `product_categories(id)` | 产品分类。 |
| `unit` | TEXT | NOT NULL DEFAULT '个' | 计量单位。 |
| `barcode` | TEXT | NULL UNIQUE | 条码。 |
| `specification` | TEXT | NULL | 规格型号。 |
| `min_quantity` | INTEGER | NOT NULL DEFAULT 0 | 最低库存阈值。 |
| `status` | TEXT | NOT NULL DEFAULT 'active' | 状态：`active` / `inactive`。 |
| `created_at` | TEXT | NOT NULL | 创建时间。 |
| `updated_at` | TEXT | NOT NULL | 更新时间。 |

建议索引：

```sql
CREATE INDEX idx_products_name ON products (name);
CREATE INDEX idx_products_category_id ON products (category_id);
```

### `inventory_balances` 库存余额表

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PRIMARY KEY | 库存余额 ID。 |
| `product_id` | TEXT | NOT NULL REFERENCES `products(id)` | 产品。 |
| `location_id` | TEXT | NOT NULL REFERENCES `locations(id)` | 货位。 |
| `quantity` | INTEGER | NOT NULL DEFAULT 0 | 当前库存数量。 |
| `reserved_quantity` | INTEGER | NOT NULL DEFAULT 0 | 已预留库存数量。 |
| `updated_at` | TEXT | NOT NULL | 更新时间。 |

建议约束与索引：

```sql
CREATE UNIQUE INDEX idx_inventory_balances_product_location ON inventory_balances (product_id, location_id);
CREATE INDEX idx_inventory_balances_location_id ON inventory_balances (location_id);
```

业务规则：

- `quantity` 不应小于 0。
- `reserved_quantity` 不应大于 `quantity`。
- 同一产品在同一货位只能有一条库存余额记录。

### `inventory_transactions` 库存流水表

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PRIMARY KEY | 流水 ID。 |
| `transaction_no` | TEXT | NOT NULL UNIQUE | 流水单号，如 `IN-20260725-0001`。 |
| `product_id` | TEXT | NOT NULL REFERENCES `products(id)` | 产品。 |
| `location_id` | TEXT | NOT NULL REFERENCES `locations(id)` | 货位。 |
| `type` | TEXT | NOT NULL | 类型：`inbound` / `outbound` / `adjustment` / `transfer`。 |
| `quantity` | INTEGER | NOT NULL | 本次变动数量，入库为正，出库为负。 |
| `before_quantity` | INTEGER | NOT NULL | 变动前库存。 |
| `after_quantity` | INTEGER | NOT NULL | 变动后库存。 |
| `reason` | TEXT | NULL | 变动原因。 |
| `operator` | TEXT | NULL | 操作人。 |
| `created_at` | TEXT | NOT NULL | 创建时间。 |

建议索引：

```sql
CREATE INDEX idx_inventory_transactions_product_id ON inventory_transactions (product_id);
CREATE INDEX idx_inventory_transactions_location_id ON inventory_transactions (location_id);
CREATE INDEX idx_inventory_transactions_created_at ON inventory_transactions (created_at);
```

### `stock_transfers` 移库单表

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | TEXT | PRIMARY KEY | 移库单 ID。 |
| `transfer_no` | TEXT | NOT NULL UNIQUE | 移库单号。 |
| `product_id` | TEXT | NOT NULL REFERENCES `products(id)` | 产品。 |
| `from_location_id` | TEXT | NOT NULL REFERENCES `locations(id)` | 原货位。 |
| `to_location_id` | TEXT | NOT NULL REFERENCES `locations(id)` | 目标货位。 |
| `quantity` | INTEGER | NOT NULL | 移库数量。 |
| `status` | TEXT | NOT NULL DEFAULT 'draft' | 状态：`draft` / `confirmed` / `cancelled`。 |
| `operator` | TEXT | NULL | 操作人。 |
| `created_at` | TEXT | NOT NULL | 创建时间。 |
| `confirmed_at` | TEXT | NULL | 确认时间。 |

## 推荐接口设计

| 方法 | 路径 | 用途 |
| --- | --- | --- |
| `GET` | `/api/dashboard` | 获取库存总览指标。 |
| `GET` | `/api/products` | 查询产品列表，支持 `q`、`categoryId`、`locationId`、分页参数。 |
| `POST` | `/api/products` | 新增产品。 |
| `PATCH` | `/api/products/:id` | 编辑产品基础信息。 |
| `DELETE` | `/api/products/:id` | 删除或停用产品。 |
| `GET` | `/api/shelves` | 查询货架列表。 |
| `POST` | `/api/shelves` | 新增货架。 |
| `GET` | `/api/locations` | 查询货位列表和占用情况。 |
| `POST` | `/api/locations` | 新增货位。 |
| `POST` | `/api/inventory/inbound` | 入库。 |
| `POST` | `/api/inventory/outbound` | 出库。 |
| `POST` | `/api/inventory/transfer` | 移库。 |
| `GET` | `/api/inventory/transactions` | 查询库存流水。 |

## 分阶段实现目标

### 第 1 阶段：前端可交互原型

- 使用 React state 管理产品、货架、货位和库存数据。
- 完成仪表盘、产品列表、产品新增、库存入库/出库、货位新增和货位占用展示。
- 使用 shadcn/ui 风格组件统一按钮、卡片、输入框、表格和标签样式。

### 第 2 阶段：Cloudflare D1 持久化

- 新增 D1 数据库迁移脚本，落地上述核心表结构。
- 将前端内存数据替换为 Worker API 请求。
- 实现产品、货架、货位、库存余额和库存流水的 CRUD。
- 所有库存变动必须写入 `inventory_transactions`，并同步更新 `inventory_balances`。

### 第 3 阶段：库存业务约束

- SKU、货架编码、货位编码唯一性校验。
- 出库时校验可用库存，避免库存扣为负数。
- 入库和移库时校验目标货位容量，避免超过容量。
- 低库存预警列表和仪表盘提醒。

### 第 4 阶段：生产化能力

- 增加登录、角色权限和操作审计。
- 增加导入/导出 CSV 或 Excel。
- 增加扫码录入、批次管理、供应商和客户关联。
- 增加 CI 检查、自动化测试和 Cloudflare 预览/生产环境分离。
