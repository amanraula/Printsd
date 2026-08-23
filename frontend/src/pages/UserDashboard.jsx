import React, { useEffect, useState } from "react";
import { HelpCircle, Plus, X } from "lucide-react";
import Layout from "../components/Layout.jsx";
import OrderCard from "../components/OrderCard.jsx";
import UploadModal from "../components/UploadModal.jsx";
import { api } from "../services/api.js";
import { createSocket } from "../services/socket.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function UserDashboard() {
  const [tab, setTab] = useState("active");
  const [orders, setOrders] = useState([]);
  const [modal, setModal] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [error, setError] = useState("");
  const { session } = useAuth();

  async function load() {
    try {
      setOrders(await api.myOrders(tab === "active" ? "active" : "previous"));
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

  async function deleteOrder(orderId) {
    await api.deleteOrder(orderId);
    load();
  }

  return (
    <Layout title="My Orders" subtitle="Upload files, track queue position, and chat with the print operator from one clean dashboard.">
      <div className="mb-6 inline-flex rounded-full border border-silver bg-white p-1">
        {["active", "previous"].map((item) => (
          <button key={item} onClick={() => setTab(item)} className={`rounded-full px-5 py-2 text-sm font-semibold ${tab === item ? "bg-ink text-white" : "text-slate-600"}`}>
            {item === "active" ? "Active Orders" : "Previous Orders"}
          </button>
        ))}
      </div>
      {error && <p className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        {orders.map((order) => (
          <OrderCard key={order._id} order={order} to={`/app/orders/${order.orderId}`} onDelete={deleteOrder} />
        ))}
      </div>
      {!orders.length && <div className="rounded-[28px] border border-dashed border-silver bg-white p-10 text-center text-slate-500">No orders here yet.</div>}

      {helpOpen && (
        <div className="fixed bottom-28 right-6 z-30 w-72 rounded-3xl border border-silver bg-white p-4 shadow-soft">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold text-ink">Need help?</p>
            <button onClick={() => setHelpOpen(false)} className="grid h-8 w-8 place-items-center rounded-full text-slate-500 hover:bg-slate-100" title="Close help">
              <X size={16} />
            </button>
          </div>
          <p className="text-base font-semibold text-ink">+91 7653 924 978</p>
          <p className="mt-2 text-sm text-slate-600">Contact Aman for Tech issues.</p>
        </div>
      )}

      <button
        onClick={() => setHelpOpen((open) => !open)}
        className="fixed bottom-28 right-6 z-30 grid h-14 w-14 place-items-center rounded-full bg-ocean text-white shadow-soft transition hover:scale-105"
        title="Help"
      >
        <HelpCircle size={26} />
      </button>

      <button onClick={() => setModal(true)} className="fixed bottom-6 right-6 grid h-16 w-16 place-items-center rounded-full bg-ink text-white shadow-soft" title="Create order">
        <Plus size={28} />
      </button>
      <UploadModal open={modal} onClose={() => setModal(false)} onCreated={load} />
    </Layout>
  );
}
