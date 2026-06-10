"use client";
import { useEffect, useState, useCallback } from "react";
import AdminLayout from "@/components/AdminLayout";
import { apiFetch } from "@/lib/api";
import { RefreshCw, Plus, Truck, Package } from "lucide-react";

interface Product {
  _id: string; name: string; category: string; price: number; stock: number;
  images?: string[]; createdAt: string;
}

interface Order {
  _id: string; status: string; paymentStatus: string; totalAmount: number; createdAt: string;
  user?: { name: string; email: string };
  items?: { quantity: number; price: number; product?: { name: string } }[];
  shippingAddress?: { city?: string; state?: string };
}

const ORDER_STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"];

const ORDER_BADGE: Record<string, JSX.Element> = {
  pending:    <span className="badge badge-yellow">Pending</span>,
  processing: <span className="badge badge-purple">Processing</span>,
  shipped:    <span className="badge badge-cyan">Shipped</span>,
  delivered:  <span className="badge badge-green">Delivered</span>,
  cancelled:  <span className="badge badge-red">Cancelled</span>,
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:6313";

export default function ShopPage() {
  const [tab, setTab] = useState<"products" | "orders">("products");

  const [products, setProducts] = useState<Product[]>([]);
  const [loadingP, setLoadingP] = useState(true);

  const [orders, setOrders] = useState<Order[]>([]);
  const [totalO, setTotalO] = useState(0);
  const [loadingO, setLoadingO] = useState(true);
  const [orderStatus, setOrderStatus] = useState("");
  const [orderPage, setOrderPage] = useState(1);
  const [updatingOrder, setUpdatingOrder] = useState("");
  const LIMIT = 15;

  const loadProducts = useCallback(() => {
    setLoadingP(true);
    apiFetch<{ success: boolean; products: Product[] }>("/api/shop/products")
      .then(d => setProducts(d.products))
      .catch(console.error)
      .finally(() => setLoadingP(false));
  }, []);

  const loadOrders = useCallback(() => {
    setLoadingO(true);
    const params = new URLSearchParams({ page: String(orderPage), limit: String(LIMIT) });
    if (orderStatus) params.set("status", orderStatus);
    apiFetch<{ success: boolean; orders: Order[]; total: number }>(`/api/admin/orders?${params}`)
      .then(d => { setOrders(d.orders); setTotalO(d.total); })
      .catch(console.error)
      .finally(() => setLoadingO(false));
  }, [orderPage, orderStatus]);

  useEffect(() => { loadProducts(); }, [loadProducts]);
  useEffect(() => { loadOrders(); },  [loadOrders]);

  async function updateOrderStatus(id: string, status: string) {
    setUpdatingOrder(id);
    try {
      await apiFetch(`/api/admin/orders/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
      loadOrders();
    } catch (e) { console.error(e); }
    finally { setUpdatingOrder(""); }
  }

  async function deleteProduct(id: string) {
    if (!confirm("Delete this product?")) return;
    try {
      await apiFetch(`/api/shop/products/${id}`, { method: "DELETE" });
      loadProducts();
    } catch (e) { console.error(e); }
  }

  const totalPagesO = Math.ceil(totalO / LIMIT);

  return (
    <AdminLayout title="Astro Shop">
      <div className="page-header">
        <h1>🛒 Astro Shop</h1>
        <p>Manage products inventory and customer orders</p>
      </div>

      <div className="tab-nav mb-6">
        <button className={`tab-btn${tab === "products" ? " active" : ""}`} onClick={() => setTab("products")}>
          <Package size={13} style={{ display: "inline", marginRight: 5 }} /> Products
        </button>
        <button className={`tab-btn${tab === "orders" ? " active" : ""}`} onClick={() => setTab("orders")}>
          <Truck size={13} style={{ display: "inline", marginRight: 5 }} /> Orders ({totalO})
        </button>
      </div>

      {/* ── Products Tab ── */}
      {tab === "products" && (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <span style={{ color: "var(--text-secondary)", fontSize: 13.5 }}>{products.length} products in catalogue</span>
            <button className="btn btn-ghost" onClick={loadProducts}><RefreshCw size={14} /> Refresh</button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loadingP ? (
                  <tr><td colSpan={5} style={{ textAlign: "center", padding: 40 }}><div className="spinner" style={{ margin: "0 auto" }} /></td></tr>
                ) : products.length === 0 ? (
                  <tr><td colSpan={5} style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No products yet</td></tr>
                ) : products.map(p => (
                  <tr key={p._id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        {p.images?.[0] && <img src={`${API_URL}${p.images[0]}`} alt={p.name} style={{ width: 36, height: 36, borderRadius: 8, objectFit: "cover", background: "rgba(255,255,255,.06)" }} />}
                        <span style={{ fontWeight: 500 }}>{p.name}</span>
                      </div>
                    </td>
                    <td><span className="badge badge-purple" style={{ fontSize: 11 }}>{p.category}</span></td>
                    <td style={{ color: "var(--gold-soft)", fontWeight: 600 }}>₹{p.price}</td>
                    <td>
                      <span style={{ color: p.stock < 5 ? "var(--rose)" : "var(--emerald)", fontWeight: 600 }}>{p.stock}</span>
                    </td>
                    <td>
                      <button className="btn btn-danger btn-xs" onClick={() => deleteProduct(p._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* ── Orders Tab ── */}
      {tab === "orders" && (
        <>
          <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
            <select className="select" value={orderStatus} onChange={e => { setOrderStatus(e.target.value); setOrderPage(1); }} style={{ width: 170 }}>
              <option value="">All Statuses</option>
              {ORDER_STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
            </select>
            <button className="btn btn-ghost" onClick={loadOrders}><RefreshCw size={14} /> Refresh</button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>City</th>
                  <th>Status</th>
                  <th>Update Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {loadingO ? (
                  <tr><td colSpan={7} style={{ textAlign: "center", padding: 40 }}><div className="spinner" style={{ margin: "0 auto" }} /></td></tr>
                ) : orders.length === 0 ? (
                  <tr><td colSpan={7} style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No orders found</td></tr>
                ) : orders.map(o => (
                  <tr key={o._id}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{o.user?.name || "—"}</div>
                      <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{o.user?.email}</div>
                    </td>
                    <td style={{ color: "var(--text-secondary)" }}>
                      {o.items?.map((i, idx) => <div key={idx} style={{ fontSize: 12 }}>{i.product?.name} ×{i.quantity}</div>)}
                    </td>
                    <td style={{ color: "var(--gold-soft)", fontWeight: 600 }}>₹{o.totalAmount?.toFixed(2)}</td>
                    <td style={{ color: "var(--text-secondary)" }}>{o.shippingAddress?.city || "—"}</td>
                    <td>{ORDER_BADGE[o.status] || <span className="badge badge-gray">{o.status}</span>}</td>
                    <td>
                      <select className="select" style={{ width: 130, padding: "5px 10px", fontSize: 12 }}
                        value={o.status}
                        disabled={updatingOrder === o._id || o.status === "delivered" || o.status === "cancelled"}
                        onChange={e => updateOrderStatus(o._id, e.target.value)}>
                        {ORDER_STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                      </select>
                    </td>
                    <td style={{ color: "var(--text-muted)", fontSize: 12.5 }}>
                      {new Date(o.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPagesO > 1 && (
            <div className="pagination">
              <button className="page-btn" disabled={orderPage === 1} onClick={() => setOrderPage(p => p - 1)}>← Prev</button>
              {Array.from({ length: Math.min(totalPagesO, 7) }, (_, i) => i + 1).map(p => (
                <button key={p} className={`page-btn${orderPage === p ? " active" : ""}`} onClick={() => setOrderPage(p)}>{p}</button>
              ))}
              <button className="page-btn" disabled={orderPage === totalPagesO} onClick={() => setOrderPage(p => p + 1)}>Next →</button>
            </div>
          )}
        </>
      )}
    </AdminLayout>
  );
}
