import React, { useEffect, useState } from "react";
import { Loader2, X } from "lucide-react";
import { api } from "../services/api.js";

const initialReqs = {
  printType: "bw",
  copies: 1,
  paperSize: "A4",
  sides: "single",
  binding: false,
  passportPhoto: false,
  pages: 1
};

export default function UploadModal({ open, onClose, onCreated }) {
  const [form, setForm] = useState({ title: "", description: "", roomNumber: "", files: [] });
  const [requirements, setRequirements] = useState(initialReqs);
  const [price, setPrice] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    api.estimate(requirements).then((data) => setPrice(data.price)).catch(() => setPrice(0));
  }, [requirements, open]);

  if (!open) return null;

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = new FormData();
      [...form.files].forEach((file) => data.append("files", file));
      data.append("title", form.title);
      data.append("description", form.description);
      data.append("roomNumber", form.roomNumber.toUpperCase());
      data.append("requirements", JSON.stringify(requirements));
      await api.createOrder(data);
      onCreated();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-40 grid place-items-end bg-ink/30 p-3 sm:place-items-center">
      <form onSubmit={submit} className="w-full max-w-2xl rounded-[30px] bg-white p-5 shadow-soft">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">New print order</h2>
            <p className="text-sm text-slate-500">Upload up to 6 files, 10MB each.</p>
          </div>
          <button type="button" onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full bg-frost">
            <X size={18} />
          </button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <input className="focus-ring w-full rounded-2xl border border-silver px-4 py-3" placeholder="Order title" required onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <input className="focus-ring w-full rounded-2xl border border-silver px-4 py-3" type="file" multiple required onChange={(e) => setForm({ ...form, files: e.target.files })} />
          </div>
          <div className="sm:col-span-2">
            <textarea className="focus-ring min-h-24 w-full rounded-2xl border border-silver px-4 py-3" placeholder="Description" onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-600" htmlFor="room-number">Delivery room</label>
            <input id="room-number" className="focus-ring w-full rounded-2xl border border-silver px-4 py-3 uppercase" placeholder="D123" pattern="[ABCEFGabcefg][0-9]{3}" title="Use a room like A123, B123, C123, E123, F123, or G123" required value={form.roomNumber} onChange={(e) => setForm({ ...form, roomNumber: e.target.value.toUpperCase() })} />
            <p className="mt-1 text-xs text-slate-500">Allowed: A, B, C, E, F, or G followed by 3 digits.</p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">Print type</label>
            <select className="focus-ring w-full rounded-2xl border border-silver px-4 py-3" value={requirements.printType} onChange={(e) => setRequirements({ ...requirements, printType: e.target.value })}>
              <option value="bw">Black & White</option>
              <option value="color">Color</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">Copies</label>
            <input className="focus-ring w-full rounded-2xl border border-silver px-4 py-3" type="number" min="1" value={requirements.copies} onChange={(e) => setRequirements({ ...requirements, copies: e.target.value })} />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">Pages</label>
            <input className="focus-ring w-full rounded-2xl border border-silver px-4 py-3" type="number" min="1" value={requirements.pages} onChange={(e) => setRequirements({ ...requirements, pages: e.target.value })} />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">Paper size</label>
            <select className="focus-ring w-full rounded-2xl border border-silver px-4 py-3" value={requirements.paperSize} onChange={(e) => setRequirements({ ...requirements, paperSize: e.target.value })}>
              <option>A4</option>
              <option>A3</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">Sides</label>
            <select className="focus-ring w-full rounded-2xl border border-silver px-4 py-3" value={requirements.sides} onChange={(e) => setRequirements({ ...requirements, sides: e.target.value })}>
              <option value="single">Single side</option>
              <option value="double">Double side</option>
            </select>
          </div>

          <label className="flex items-center gap-3 rounded-2xl border border-silver px-4 py-3"><input type="checkbox" checked={requirements.binding} onChange={(e) => setRequirements({ ...requirements, binding: e.target.checked })} /> Binding</label>
          <label className="flex items-center gap-3 rounded-2xl border border-silver px-4 py-3"><input type="checkbox" checked={requirements.passportPhoto} onChange={(e) => setRequirements({ ...requirements, passportPhoto: e.target.checked })} /> Passport photo</label>
        </div>

        {error && <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        <div className="mt-5 flex items-center justify-between rounded-2xl bg-frost p-4">
          <p className="text-sm text-slate-500">Estimated total</p>
          <p className="text-2xl font-semibold text-ink">₹{price}</p>
        </div>
        <button disabled={busy} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 font-semibold text-white disabled:opacity-60">
          {busy && <Loader2 className="animate-spin" size={18} />} Create order
        </button>
      </form>
    </div>
  );
}
