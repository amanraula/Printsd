import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Send } from "lucide-react";
import Layout from "../components/Layout.jsx";
import { api, API_URL } from "../services/api.js";
import { createSocket } from "../services/socket.js";
import { useAuth } from "../context/AuthContext.jsx";

const statuses = ["Queued", "Approved", "Printing", "Printed", "Delivered", "Declined"];

export default function OrderDetails({ mode }) {
  const { orderId } = useParams();
  const { session } = useAuth();
  const [order, setOrder] = useState(null);
  const [chat, setChat] = useState([]);
  const [message, setMessage] = useState("");
  const [draft, setDraft] = useState({ status: "", price: "", estimatedTime: "", paymentStatus: "Pending", paidAmount: "" });
  const token = session?.token;
  const socket = useMemo(() => (token ? createSocket(token) : null), [token]);

  async function load() {
    const data = mode === "admin" ? await api.adminOrder(orderId) : await api.myOrder(orderId);
    setOrder(data.order);
    setChat(data.chat || []);
    setDraft({ status: data.order.status, price: data.order.price, estimatedTime: data.order.estimatedTime || "9pm", paymentStatus: data.order.paymentStatus || "Pending", paidAmount: data.order.paidAmount || data.order.price });
  }

  useEffect(() => {
    if (!token || !socket || !orderId) return undefined;

    load();
    socket.emit("order:join", { orderId }, (reply) => reply?.messages && setChat(reply.messages));
    socket.on("chat:message", (msg) => setChat((rows) => [...rows, msg]));
    socket.on("order:updated", (next) => setOrder(next));

    return () => socket.disconnect();
  }, [orderId, socket, token]);

  async function send(event) {
    event.preventDefault();
    socket.emit("chat:send", { orderId, message });
    setMessage("");
  }

  async function updateAdmin(event) {
    event.preventDefault();
    const next = await api.updateOrder(orderId, draft);
    setOrder(next);
  }

  if (!token) return <Layout title="Order">Please log in to view this order.</Layout>;
  if (!order) return <Layout title="Order">Loading...</Layout>;

  return (
    <Layout title={order.orderId} subtitle={order.title}>
      <Link to={mode === "admin" ? "/aman/dashboard" : "/app/dashboard"} className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-ocean">
        <ArrowLeft size={16} /> Back
      </Link>
      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-[28px] bg-white p-5 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold">{order.title}</h2>
            <span className="rounded-full bg-skysoft px-4 py-2 text-sm font-semibold text-ocean">{order.status}</span>
          </div>
          <div className="mt-5 grid gap-4 text-sm text-slate-600 sm:grid-cols-2">
            <p>Price: ₹{order.price}</p>
            <p>Delivery room: {order.roomNumber || "Not provided"}</p>
            <p>Payment: {order.paymentStatus || "Pending"}{order.paymentStatus === "Paid" ? ` · ₹${order.paidAmount}` : ""}</p>
            <p>Queue: #{order.queueNumber}</p>
            <p>Estimated wait: {order.estimatedTime || "9pm"}</p>
            <p>{order.requirements.printType === "color" ? "Color" : "Black & White"} · {order.requirements.copies} copies · {order.requirements.paperSize} · {order.requirements.sides}</p>
          </div>
          <p className="mt-5 rounded-2xl bg-frost p-4 text-sm text-slate-600">{order.description || "No description"}</p>
          <div className="mt-5">
            <h3 className="font-semibold">Files</h3>
            <div className="mt-3 grid gap-2">
              {order.files.map((file) => (
                <a key={file.filename} className="rounded-2xl border border-silver px-4 py-3 text-sm text-ocean" href={`${API_URL}${file.url}`} target="_blank" rel="noreferrer">
                  {file.originalName}
                </a>
              ))}
            </div>
          </div>
          <div className="mt-5">
            <h3 className="font-semibold">Status history</h3>
            <div className="mt-3 space-y-2">
              {order.statusHistory.map((item, index) => (
                <div key={`${item.status}-${index}`} className="rounded-2xl bg-frost px-4 py-3 text-sm text-slate-600">
                  {item.status} · {new Date(item.at).toLocaleString()}
                </div>
              ))}
            </div>
          </div>
          {mode === "admin" && (
            <form onSubmit={updateAdmin} className="mt-5 grid gap-3 rounded-2xl border border-silver p-4 sm:grid-cols-3">
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">Status</label>
                <select className="focus-ring w-full rounded-2xl border border-silver px-3 py-2" value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })}>
                  {statuses.map((status) => <option key={status}>{status}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">Price (₹)</label>
                <input className="focus-ring w-full rounded-2xl border border-silver px-3 py-2" type="number" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">Time</label>
                <input className="focus-ring w-full rounded-2xl border border-silver px-3 py-2" type="text" value={draft.estimatedTime || "9pm"} onChange={(e) => setDraft({ ...draft, estimatedTime: e.target.value })} placeholder="9pm or 10:30pm" />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">Payment</label>
                <select className="focus-ring w-full rounded-2xl border border-silver px-3 py-2" value={draft.paymentStatus} onChange={(e) => setDraft({ ...draft, paymentStatus: e.target.value })}>
                  <option>Pending</option><option>Paid</option>
                </select>
              </div>
              {draft.paymentStatus === "Paid" && <div className="space-y-2"><label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">Paid amount (₹)</label><input className="focus-ring w-full rounded-2xl border border-silver px-3 py-2" type="number" min="0" value={draft.paidAmount} onChange={(e) => setDraft({ ...draft, paidAmount: e.target.value })} /></div>}

              <button className="rounded-full bg-ocean px-4 py-2 font-semibold text-white sm:col-span-3">Save order updates</button>
            </form>
          )}
        </section>
        <section className="flex min-h-[520px] flex-col rounded-[28px] bg-white p-5 shadow-soft">
          <h2 className="text-xl font-semibold">Chat</h2>
          <div className="mt-4 flex-1 space-y-3 overflow-y-auto rounded-2xl bg-frost p-4">
            {chat.length === 0 ? (
              <div className="flex h-full items-center justify-center text-center text-sm text-slate-500">
                No messages yet. Start the conversation.
              </div>
            ) : (
              chat.map((item, index) => (
                <div key={index} className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${item.sender === mode ? "ml-auto bg-ink text-white" : "bg-white text-slate-700"}`}>
                  <p>{item.message}</p>
                  <p className="mt-1 text-[11px] opacity-70">{new Date(item.timestamp).toLocaleTimeString()}</p>
                </div>
              ))
            )}
          </div>
          <form onSubmit={send} className="mt-4 flex gap-2">
            <input className="focus-ring min-w-0 flex-1 rounded-full border border-silver px-4 py-3" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Type a message" />
            <button className="grid h-12 w-12 place-items-center rounded-full bg-ink text-white"><Send size={18} /></button>
          </form>
        </section>
      </div>
    </Layout>
  );
}
