import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Product = {
  id: string;
  sku: string;
  name: string;
  category: string;
  unit: string;
  quantity: number;
  minQuantity: number;
  locationId: string;
};

type Shelf = {
  id: string;
  name: string;
  area: string;
  capacity: number;
};

type Location = {
  id: string;
  code: string;
  shelfId: string;
  capacity: number;
};

type ProductForm = Omit<Product, "id" | "quantity" | "minQuantity"> & {
  quantity: string;
  minQuantity: string;
};

type LocationForm = Omit<Location, "id" | "capacity"> & {
  capacity: string;
};

const initialShelves: Shelf[] = [
  { id: "s1", name: "A 区主货架", area: "原料仓", capacity: 800 },
  { id: "s2", name: "B 区周转架", area: "成品仓", capacity: 520 },
  { id: "s3", name: "C 区高位架", area: "备件仓", capacity: 360 },
];

const initialLocations: Location[] = [
  { id: "l1", code: "A-01-01", shelfId: "s1", capacity: 160 },
  { id: "l2", code: "A-01-02", shelfId: "s1", capacity: 180 },
  { id: "l3", code: "B-02-01", shelfId: "s2", capacity: 120 },
  { id: "l4", code: "C-03-04", shelfId: "s3", capacity: 90 },
];

const initialProducts: Product[] = [
  { id: "p1", sku: "SKU-10001", name: "不锈钢螺丝 M6", category: "紧固件", unit: "盒", quantity: 148, minQuantity: 60, locationId: "l1" },
  { id: "p2", sku: "SKU-10021", name: "工业传感器 X2", category: "电子件", unit: "个", quantity: 27, minQuantity: 30, locationId: "l3" },
  { id: "p3", sku: "SKU-20018", name: "包装纸箱 40cm", category: "包材", unit: "捆", quantity: 86, minQuantity: 40, locationId: "l2" },
  { id: "p4", sku: "SKU-30007", name: "液压密封圈", category: "备件", unit: "包", quantity: 16, minQuantity: 20, locationId: "l4" },
];

const emptyProduct: ProductForm = {
  sku: "",
  name: "",
  category: "",
  unit: "个",
  quantity: "0",
  minQuantity: "0",
  locationId: "l1",
};

function App() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [shelves] = useState<Shelf[]>(initialShelves);
  const [locations, setLocations] = useState<Location[]>(initialLocations);
  const [query, setQuery] = useState("");
  const [selectedLocation, setSelectedLocation] = useState<string>("全部货位");
  const [productForm, setProductForm] = useState<ProductForm>(emptyProduct);
  const [locationForm, setLocationForm] = useState<LocationForm>({ code: "", shelfId: "s1", capacity: "100" });

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesQuery = [product.sku, product.name, product.category].some((value) =>
        value.toLowerCase().includes(query.toLowerCase()),
      );
      const matchesLocation = selectedLocation === "全部货位" || product.locationId === selectedLocation;
      return matchesQuery && matchesLocation;
    });
  }, [products, query, selectedLocation]);

  const locationUsage = useMemo(() => locations.map((location) => {
    const stock = products.filter((product) => product.locationId === location.id).reduce((sum, product) => sum + product.quantity, 0);
    const shelf = shelves.find((item) => item.id === location.shelfId);
    return { ...location, shelfName: shelf?.name ?? "未分配货架", stock, rate: Math.round((stock / location.capacity) * 100) };
  }), [locations, products, shelves]);

  const totalQuantity = products.reduce((sum, product) => sum + product.quantity, 0);
  const lowStockCount = products.filter((product) => product.quantity < product.minQuantity).length;
  const totalCapacity = locations.reduce((sum, location) => sum + location.capacity, 0);

  function addProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const quantity = Math.max(0, Number(productForm.quantity));
    const minQuantity = Math.max(0, Number(productForm.minQuantity));

    if (!productForm.sku.trim() || !productForm.name.trim()) {
      return;
    }

    setProducts((current) => [
      ...current,
      {
        ...productForm,
        id: crypto.randomUUID(),
        sku: productForm.sku.trim(),
        name: productForm.name.trim(),
        category: productForm.category.trim() || "未分类",
        quantity,
        minQuantity,
      },
    ]);
    setProductForm({ ...emptyProduct, locationId: locations[0]?.id ?? "" });
  }

  function addLocation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const capacity = Math.max(1, Number(locationForm.capacity));
    const duplicated = locations.some((location) => location.code.toLowerCase() === locationForm.code.trim().toLowerCase());

    if (!locationForm.code.trim() || duplicated) {
      return;
    }

    setLocations((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        code: locationForm.code.trim().toUpperCase(),
        shelfId: locationForm.shelfId,
        capacity,
      },
    ]);
    setLocationForm({ ...locationForm, code: "", capacity: "100" });
  }

  function adjustStock(productId: string, change: number) {
    setProducts((current) => current.map((product) => (
      product.id === productId ? { ...product, quantity: Math.max(0, product.quantity + change) } : product
    )));
  }

  function deleteProduct(productId: string) {
    setProducts((current) => current.filter((product) => product.id !== productId));
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Badge className="mb-3 border-blue-200 bg-blue-50 text-blue-700">Cloudflare Workers + React</Badge>
            <h1 className="text-3xl font-bold tracking-tight text-slate-950">库存管理系统</h1>
            <p className="mt-2 max-w-2xl text-slate-500">支持产品新增、库存调整、货位新增、货架与容量查看，可部署到 Cloudflare Workers。</p>
          </div>
          <div className="rounded-lg border bg-slate-50 px-4 py-3 text-sm text-slate-600">
            当前为前端内存数据原型，后续可接入 D1/KV 持久化。
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-6 py-8 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard icon={<span>📦</span>} label="库存总量" value={`${totalQuantity}`} hint="所有产品当前数量" />
        <MetricCard icon={<span>⚠️</span>} label="低库存 SKU" value={`${lowStockCount}`} hint="低于最低库存阈值" tone="warning" />
        <MetricCard icon={<span>🏬</span>} label="货位使用率" value={`${Math.round((totalQuantity / totalCapacity) * 100)}%`} hint={`${totalQuantity}/${totalCapacity} 容量`} />
        <MetricCard icon={<span>🗄️</span>} label="货位数量" value={`${locations.length}`} hint="已配置可用货位" />
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-6 pb-10 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>产品管理</CardTitle>
            <CardDescription>新增产品、搜索库存、按货位筛选，并可快速入库/出库。</CardDescription>
            <div className="flex flex-col gap-3 pt-4 sm:flex-row">
              <div className="relative flex-1">
                <span className="search-icon">⌕</span>
                <Input className="pl-9" placeholder="搜索 SKU / 产品 / 分类" value={query} onChange={(event) => setQuery(event.target.value)} />
              </div>
              <select className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm" value={selectedLocation} onChange={(event) => setSelectedLocation(event.target.value)}>
                <option>全部货位</option>
                {locations.map((location) => <option key={location.id} value={location.id}>{location.code}</option>)}
              </select>
            </div>
          </CardHeader>
          <CardContent>
            <form className="mb-5 grid gap-3 rounded-lg border bg-slate-50 p-4 md:grid-cols-4" onSubmit={addProduct}>
              <Input required placeholder="SKU" value={productForm.sku} onChange={(event) => setProductForm({ ...productForm, sku: event.target.value })} />
              <Input required placeholder="产品名称" value={productForm.name} onChange={(event) => setProductForm({ ...productForm, name: event.target.value })} />
              <Input placeholder="分类" value={productForm.category} onChange={(event) => setProductForm({ ...productForm, category: event.target.value })} />
              <Input placeholder="单位" value={productForm.unit} onChange={(event) => setProductForm({ ...productForm, unit: event.target.value })} />
              <Input type="number" min="0" placeholder="库存" value={productForm.quantity} onChange={(event) => setProductForm({ ...productForm, quantity: event.target.value })} />
              <Input type="number" min="0" placeholder="最低库存" value={productForm.minQuantity} onChange={(event) => setProductForm({ ...productForm, minQuantity: event.target.value })} />
              <select className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm" value={productForm.locationId} onChange={(event) => setProductForm({ ...productForm, locationId: event.target.value })}>
                {locations.map((location) => <option key={location.id} value={location.id}>{location.code}</option>)}
              </select>
              <Button type="submit">新增产品</Button>
            </form>

            <div className="overflow-hidden rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU</TableHead>
                    <TableHead>产品名称</TableHead>
                    <TableHead>分类</TableHead>
                    <TableHead>货位</TableHead>
                    <TableHead>库存</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.map((product) => {
                    const location = locations.find((item) => item.id === product.locationId);
                    const isLow = product.quantity < product.minQuantity;
                    return (
                      <TableRow key={product.id}>
                        <TableCell className="font-medium">{product.sku}</TableCell>
                        <TableCell>{product.name}</TableCell>
                        <TableCell>{product.category}</TableCell>
                        <TableCell>{location?.code}</TableCell>
                        <TableCell>{product.quantity} {product.unit}</TableCell>
                        <TableCell>
                          <Badge className={isLow ? "border-amber-200 bg-amber-50 text-amber-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"}>{isLow ? "低库存" : "正常"}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-2">
                            <Button type="button" variant="secondary" onClick={() => adjustStock(product.id, 1)}>入库</Button>
                            <Button type="button" variant="outline" onClick={() => adjustStock(product.id, -1)}>出库</Button>
                            <Button type="button" variant="destructive" onClick={() => deleteProduct(product.id)}>删除</Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>新增货位</CardTitle>
              <CardDescription>维护货位编码、所属货架和容量。</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="grid gap-3" onSubmit={addLocation}>
                <Input required placeholder="货位编码，如 D-01-01" value={locationForm.code} onChange={(event) => setLocationForm({ ...locationForm, code: event.target.value })} />
                <select className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm" value={locationForm.shelfId} onChange={(event) => setLocationForm({ ...locationForm, shelfId: event.target.value })}>
                  {shelves.map((shelf) => <option key={shelf.id} value={shelf.id}>{shelf.name}</option>)}
                </select>
                <Input type="number" min="1" placeholder="容量" value={locationForm.capacity} onChange={(event) => setLocationForm({ ...locationForm, capacity: event.target.value })} />
                <Button type="submit">保存货位</Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>货架管理</CardTitle>
              <CardDescription>按仓区维护货架容量。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {shelves.map((shelf) => (
                <div key={shelf.id} className="rounded-lg border p-4">
                  <div className="flex items-center justify-between">
                    <div className="font-medium">{shelf.name}</div>
                    <Badge>{shelf.area}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-slate-500">容量：{shelf.capacity}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>货位使用情况</CardTitle>
              <CardDescription>查看每个货位容量和占用率。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {locationUsage.map((location) => (
                <div key={location.id}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-medium">{location.code}</span>
                    <span className="text-slate-500">{location.stock}/{location.capacity}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100">
                    <div className="h-2 rounded-full bg-slate-950" style={{ width: `${Math.min(location.rate, 100)}%` }} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{location.shelfName}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}

function MetricCard({ icon, label, value, hint, tone = "default" }: { icon: ReactNode; label: string; value: string; hint: string; tone?: "default" | "warning" }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 pt-6">
        <div className={tone === "warning" ? "rounded-lg bg-amber-100 p-3 text-amber-700" : "rounded-lg bg-slate-100 p-3 text-slate-700"}>{icon}</div>
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-xs text-slate-400">{hint}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export default App;
