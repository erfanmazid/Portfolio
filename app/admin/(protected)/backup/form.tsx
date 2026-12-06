"use client";

import { useState, type FormEvent } from "react";
import { importBackup } from "./actions";

export function BackupForm({ initialRevision }: { initialRevision: string | null }) {
  const [revision, setRevision] = useState(initialRevision);
  const [file, setFile] = useState<File | null>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || pending) return;
    if (file.size > 512 * 1024) {
      setError("حداکثر حجم فایل پشتیبان ۵۱۲ کیبی‌بایت است.");
      return;
    }
    const form = event.currentTarget;
    setPending(true);
    setError("");
    setMessage("");
    try {
      const result = await importBackup(await file.text(), revision);
      if ("error" in result) {
        setError(result.error ?? "بازیابی انجام نشد.");
        return;
      }
      setRevision(result.revision);
      form.reset();
      setFile(null);
      setMessage("محتوای پشتیبان بازیابی شد.");
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="grid gap-3 border-t border-light-gray pt-5" onSubmit={submit}>
      <label className="grid gap-2">
        فایل پشتیبان JSON
        <input required disabled={pending} type="file" accept=".json,application/json" onChange={(event) => {
          setFile(event.currentTarget.files?.[0] ?? null);
          setError("");
          setMessage("");
        }} />
      </label>
      <button disabled={pending || !file} className="justify-self-start rounded-lg bg-orenge-yellow px-4 py-2 font-semibold text-black disabled:opacity-40">
        {pending ? "در حال بازیابی…" : "جایگزینی محتوا با فایل پشتیبان"}
      </button>
      {message && <p role="status" className="text-green-300">{message}</p>}
      {error && <p role="alert" className="text-red-300">{error}</p>}
    </form>
  );
}
