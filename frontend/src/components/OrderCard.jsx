import React from "react";
import { Clock, FileText, IndianRupee, MessageCircle, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

const statusTone = {
  Queued: "bg-skysoft text-ocean",
  Approved: "bg-blue-100 text-blue-800",
  Printing: "bg-slate-900 text-white",
  Printed: "bg-emerald-100 text-emerald-800",
  Delivered: "bg-slate-100 text-slate-700",
  Declined: "bg-red-100 text-red-700"
};

export default function OrderCard({ order, to, onDelete, admin }) {
  const phone = order.userId?.phoneNumber || order.phoneNumber;
  return (
    <article className="glass rounded-[28px] p-5 shadow-soft transition hover:-translate-y-0.5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{order.orderId}</p>
          <h3 className="mt-1 text-lg font-semibold text-ink">{order.title}</h3>
          {phone && <p className="mt-1 text-sm text-slate-500">{phone}</p>}
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusTone[order.status] || statusTone.Queued}`}>
          {order.status}
        </span>
      </div>

      <div className="mt-4 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
        <div className="flex items-center gap-2">
          <FileText size={16} />
          <span>{order.files?.map((file) => file.originalName).join(", ")}</span>
        </div>
        <div className="flex items-center gap-2">
          <IndianRupee size={16} />
          <span>{order.price}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock size={16} />
          <span>Queue #{order.queueNumber} · {order.estimatedTime || "9pm"}</span>
        </div>
        <div className="text-slate-500">
          {order.requirements?.printType === "color" ? "Color" : "Black & White"} · {order.requirements?.copies} copies ·{" "}
          {order.requirements?.paperSize}
        </div>
      </div>

      <div className="mt-5 flex items-center gap-3">
        <Link
          to={to}
          className="focus-ring inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white"
        >
          <MessageCircle size={16} /> Open
        </Link>
        {!admin && order.status === "Queued" && (
          <button
            onClick={() => onDelete(order.orderId)}
            className="focus-ring grid h-10 w-10 place-items-center rounded-full border border-silver bg-white text-red-600"
            title="Delete queued order"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>
    </article>
  );
}
