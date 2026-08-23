import React, { useEffect, useState } from "react";
import Layout from "../components/Layout.jsx";
import OrderCard from "../components/OrderCard.jsx";
import { api } from "../services/api.js";
import { createSocket } from "../services/socket.js";
import { useAuth } from "../context/AuthContext.jsx";
import { BarChart3, ClipboardList, IndianRupee, MousePointerClick, ShoppingCart, Users } from "lucide-react";

const emptyAnalytics = { orders: {}, visits: 0, clicks: 0, daily: [] };

export default function AdminDashboard() {
  const [tab, setTab] = useState("queue");
  const [orders, setOrders] = useState([]);
  const [pricing, setPricing] = useState({});
  const [error, setError] = useState("");
  const [analytics, setAnalytics] = useState(emptyAnalytics);
  const { session } = useAuth();

  async function load() {
    try {
      if (tab === "analytics") setAnalytics(await api.analytics());
      else {
        setOrders(await api.adminOrders(tab === "previous" ? "previous" : "active"));
        setPricing(await api.pricing());
      }
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, [tab]);

  useEffect(() => {
    const socket = createSocket(session.token);
    socket.on("queue:updated", load);
    return () => socket.disconnect();
  }, [session.token, tab]);

  async function savePricing(event) {
    event.preventDefault();
    setPricing(await api.updatePricing(pricing));
  }

  return (
    <Layout title="Admin Queue" subtitle="Approve orders, control print status, update pricing, and talk to students from the operator dashboard.">
      <div className="mb-6 inline-flex rounded-full border border-silver bg-white p-1">
        {["queue", "pricing", "previous", "analytics"].map((item) => (
          <button key={item} onClick={() => setTab(item)} className={`rounded-full px-5 py-2 text-sm font-semibold ${tab === item ? "bg-ocean text-white" : "text-slate-600"}`}>
            {item === "queue" ? "Active Queue" : item === "pricing" ? "Pricing" : item === "previous" ? "Previous Orders" : "Analytics"}
          </button>
        ))}
      </div>
      {error && <p className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {tab === "analytics" ? (
        <AnalyticsPanel data={analytics} />
      ) : tab === "pricing" ? (
        <form onSubmit={savePricing} className="grid max-w-2xl gap-4 rounded-[28px] bg-white p-5 shadow-soft sm:grid-cols-2">
          {Object.entries(pricing).map(([key, value]) => (
            <label key={key} className="text-sm font-semibold text-slate-600">
              {key}
              <input className="focus-ring mt-2 w-full rounded-2xl border border-silver px-4 py-3" type="number" step="0.1" value={value} onChange={(e) => setPricing({ ...pricing, [key]: e.target.value })} />
            </label>
          ))}
          <button className="rounded-full bg-ocean px-5 py-3 font-semibold text-white sm:col-span-2">Save prices</button>
        </form>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {orders.map((order) => (
            <OrderCard key={order._id} order={order} to={`/aman/orders/${order.orderId}`} admin />
          ))}
        </div>
      )}
    </Layout>
  );
}

function AnalyticsPanel({ data }) {
  const cards = [
    ["Orders", data.orders.total || 0, ClipboardList],
    ["Site visits", data.visits || 0, Users],
    ["Clicks", data.clicks || 0, MousePointerClick],
    ["Payments", data.orders.paid || 0, ShoppingCart],
    ["Amount paid", `₹${data.orders.amountPaid || 0}`, IndianRupee]
  ];
  const statuses = [["Approved", data.orders.approved], ["Printed", data.orders.printed], ["Declined", data.orders.declined]];
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map(([label, value, Icon]) => <div key={label} className="rounded-[24px] bg-white p-5 shadow-soft"><div className="flex items-center justify-between text-slate-500"><span className="text-sm font-semibold">{label}</span><Icon size={18} /></div><p className="mt-4 text-3xl font-semibold text-ink">{value}</p></div>)}
      </div>
      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-[24px] bg-white p-5 shadow-soft"><div className="flex items-center gap-2"><BarChart3 size={18} className="text-ocean" /><h2 className="text-lg font-semibold">Order outcomes</h2></div><div className="mt-5 space-y-4">{statuses.map(([label, value]) => <div key={label}><div className="mb-1 flex justify-between text-sm"><span>{label}</span><strong>{value || 0}</strong></div><div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-ocean" style={{ width: `${data.orders.total ? ((value || 0) / data.orders.total) * 100 : 0}%` }} /></div></div>)}</div></section>
        <section className="rounded-[24px] bg-white p-5 shadow-soft"><h2 className="text-lg font-semibold">Last 7 days</h2><div className="mt-5 grid grid-cols-7 gap-2 text-center">{(data.daily || []).map((day) => <div key={day._id} className="min-w-0"><div className="flex h-32 flex-col justify-end gap-1"><div className="rounded-t bg-ocean" style={{ height: `${Math.max(day.visits * 8, 4)}px` }} title={`${day.visits} visits`} /><div className="rounded-t bg-ink" style={{ height: `${Math.max(day.clicks * 8, 4)}px` }} title={`${day.clicks} clicks`} /></div><p className="mt-2 truncate text-[10px] text-slate-500">{day._id.slice(5)}</p></div>)}{!data.daily?.length && <p className="col-span-7 py-10 text-sm text-slate-500">Activity will appear here as visitors use the site.</p>}</div><div className="mt-4 flex gap-4 text-xs text-slate-500"><span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-ocean" />Visits</span><span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-ink" />Clicks</span></div></section>
      </div>
    </div>
  );
}
