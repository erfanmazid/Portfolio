"use client";

import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import type { ManagedContent } from "@/lib/content/management";
import { saveManagedContent, updateArticlePublication } from "./actions";

const inputClass = "w-full rounded-lg border border-light-gray bg-dark-black p-3 text-white";
const buttonClass = "rounded-lg border border-light-gray px-3 py-2 disabled:opacity-40";
const tabs = { profile: "معرفی و تماس", services: "خدمات", skills: "مهارت‌ها", resume: "رزومه", articles: "وبلاگ" } as const;

function Field({ label, value, change, multiline = false, ltr = false }: {
  label: string; value: string; change: (value: string) => void; multiline?: boolean; ltr?: boolean;
}) {
  const props = { value, className: inputClass, dir: ltr ? "ltr" as const : "auto" as const };
  return (
    <label className="grid gap-2 text-sm">
      {label}
      {multiline ? <textarea {...props} rows={5} onChange={(event) => change(event.target.value)} />
        : <input {...props} onChange={(event) => change(event.target.value)} />}
    </label>
  );
}

function Order({ order, change }: { order: number; change: (order: number) => void }) {
  return (
    <label className="grid gap-2 text-sm">ترتیب نمایش
      <input className={inputClass} type="number" min={0} max={9999} value={order}
        onChange={(event) => change(Number(event.target.value))} />
    </label>
  );
}

function Rows<T extends { id: string }>({ items, change, add, title, limit, canRemove, children }: {
  items: T[]; change: (items: T[]) => void; add: () => T; title: string; limit: number;
  canRemove?: (item: T) => boolean;
  children: (item: T, update: (item: T) => void) => ReactNode;
}) {
  return (
    <div className="grid gap-3">
      {items.map((item) => (
        <section key={item.id} className="grid gap-3 rounded-xl border border-light-gray p-4">
          {children(item, (next) => change(items.map((entry) => entry.id === item.id ? next : entry)))}
          {(!canRemove || canRemove(item)) && (
            <button type="button" className="justify-self-start text-sm text-red-300" onClick={() => change(items.filter((entry) => entry.id !== item.id))}>حذف ردیف</button>
          )}
        </section>
      ))}
      <button type="button" disabled={items.length >= limit} className={buttonClass + " justify-self-start"} onClick={() => change([...items, add()])}>{title}</button>
    </div>
  );
}

const profileFields = {
  name: "نام", role: "عنوان شغلی", location: "موقعیت", email: "ایمیل تماس",
  phone: "تلفن", githubUrl: "لینک گیت‌هاب", linkedinUrl: "لینک لینکدین",
  siteDescription: "توضیح سایت برای موتورهای جست‌وجو",
} as const;

export function ContentEditor({ initial, initialRevision }: { initial: ManagedContent; initialRevision: string | null }) {
  const [values, setValues] = useState(initial);
  const [revision, setRevision] = useState(initialRevision);
  const [tab, setTab] = useState<keyof ManagedContent>("profile");
  const [dirty, setDirty] = useState(false);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const { profile, resume } = values;

  function update<K extends keyof ManagedContent>(key: K, value: ManagedContent[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setDirty(true);
    setNotice("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError("");
    setNotice("");
    try {
      const result = await saveManagedContent(values, revision);
      if ("error" in result) {
        setError(result.error ?? "ذخیره انجام نشد.");
        return;
      }
      setRevision(result.revision);
      setValues((current) => ({
        ...current,
        articles: current.articles.map((item) => ({ ...item, slug: item.slug.trim().toLowerCase() })),
      }));
      setDirty(false);
      setNotice("تغییرات ذخیره شد.");
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setPending(false);
    }
  }

  async function upload(file: File | undefined, target: "avatar" | "pdf") {
    if (!file || pending) return;
    setPending(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/admin/media/upload/?kind=${target === "pdf" ? "pdf" : "image"}`, { method: "POST", body: file });
      const result = await response.json();
      if (!response.ok || typeof result.id !== "string") {
        setError(result.error ?? "بارگذاری انجام نشد.");
        return;
      }
      if (target === "pdf") update("resume", { ...resume, pdfId: result.id });
      else update("profile", { ...profile, avatar: { id: result.id, alt: profile.name, caption: "" } });
    } catch {
      setError("بارگذاری انجام نشد.");
    } finally {
      setPending(false);
    }
  }

  async function publish(id: string, operation: "publish" | "archive") {
    if (pending || dirty || !revision) return;
    setPending(true);
    setError("");
    setNotice("");
    try {
      const result = await updateArticlePublication(id, revision, operation);
      if ("error" in result) {
        setError(result.error ?? "تغییر وضعیت انجام نشد.");
        return;
      }
      setRevision(result.revision);
      setValues((current) => ({ ...current, articles: current.articles.map((item) => item.id === id ? result.article : item) }));
      setNotice(operation === "publish" ? "مقاله منتشر شد." : "مقاله بایگانی شد.");
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="grid gap-5 rounded-2xl border border-light-gray bg-light-black p-5">
      <h1 className="text-2xl font-bold">محتوای سایت</h1>
      <nav aria-label="بخش‌های محتوا" className="flex flex-wrap gap-2">
        {(Object.keys(tabs) as (keyof ManagedContent)[]).map((key) => (
          <button type="button" key={key} aria-pressed={tab === key} onClick={() => setTab(key)}
            className={buttonClass + (tab === key ? " bg-orenge-yellow text-black" : "")}>{tabs[key]}</button>
        ))}
      </nav>
      <form className="grid gap-4" onSubmit={save}>
        <fieldset disabled={pending} className="min-w-0 grid gap-4">
          {tab === "profile" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                {(Object.keys(profileFields) as (keyof typeof profileFields)[]).map((key) => (
                  <Field key={key} label={profileFields[key]} value={profile[key] ?? ""}
                    ltr={key.endsWith("Url") || key === "email" || key === "phone"}
                    change={(value) => update("profile", { ...profile, [key]: key.endsWith("Url") ? value || null : value })} />
                ))}
              </div>
              <Field label="معرفی (پاراگراف‌ها را با یک خط خالی جدا کنید)" value={profile.bio.join("\n\n")}
                change={(value) => update("profile", { ...profile, bio: value.split("\n\n") })} multiline />
              <label className="grid gap-2 text-sm">تصویر پروفایل
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => {
                  void upload(event.currentTarget.files?.[0], "avatar");
                  event.currentTarget.value = "";
                }} />
              </label>
              {profile.avatar && (
                <div className="flex flex-wrap gap-4">
                  <a className="text-orenge-yellow underline" href={`/admin/media/${profile.avatar.id}/`}>مشاهدهٔ تصویر</a>
                  <button type="button" className="text-red-300" onClick={() => update("profile", { ...profile, avatar: null })}>برداشتن تصویر</button>
                </div>
              )}
            </>
          )}
          {tab === "services" && (
            <Rows items={values.services} change={(items) => update("services", items)} limit={30} title="افزودن خدمت"
              add={() => ({ id: crypto.randomUUID(), title: "", description: "", order: values.services.length })}>
              {(item, change) => (
                <>
                  <Field label="عنوان خدمت" value={item.title} change={(title) => change({ ...item, title })} />
                  <Field label="توضیحات" value={item.description} change={(description) => change({ ...item, description })} multiline />
                  <Order order={item.order} change={(order) => change({ ...item, order })} />
                </>
              )}
            </Rows>
          )}
          {tab === "skills" && (
            <Rows items={values.skills} change={(items) => update("skills", items)} limit={50} title="افزودن مهارت"
              add={() => ({ id: crypto.randomUUID(), title: "", order: values.skills.length })}>
              {(item, change) => (
                <>
                  <Field label="نام مهارت" value={item.title} change={(title) => change({ ...item, title })} />
                  <Order order={item.order} change={(order) => change({ ...item, order })} />
                </>
              )}
            </Rows>
          )}
          {tab === "resume" && (
            <>
              <label className="grid gap-2 text-sm">فایل PDF رزومه
                <input type="file" accept="application/pdf" onChange={(event) => {
                  void upload(event.currentTarget.files?.[0], "pdf");
                  event.currentTarget.value = "";
                }} />
              </label>
              {resume.pdfId && (
                <div className="flex flex-wrap gap-4">
                  <a className="text-orenge-yellow underline" href={`/admin/media/${resume.pdfId}/`}>دانلود فایل فعلی</a>
                  <button type="button" className="text-red-300" onClick={() => update("resume", { ...resume, pdfId: null })}>برداشتن PDF</button>
                </div>
              )}
              <Rows items={resume.entries} change={(entries) => update("resume", { ...resume, entries })} limit={100} title="افزودن سابقه"
                add={() => ({ id: crypto.randomUUID(), title: "", organization: "", type: "work" as const, period: "", description: "", order: resume.entries.length })}>
                {(item, change) => (
                  <>
                    <label className="grid gap-2 text-sm">نوع سابقه
                      <select className={inputClass} value={item.type} onChange={(event) => change({ ...item, type: event.target.value === "education" ? "education" : "work" })}>
                        <option value="work">کاری</option><option value="education">تحصیلی</option>
                      </select>
                    </label>
                    <Field label="عنوان" value={item.title} change={(title) => change({ ...item, title })} />
                    <Field label="سازمان" value={item.organization} change={(organization) => change({ ...item, organization })} />
                    <Field label="بازهٔ زمانی" value={item.period} change={(period) => change({ ...item, period })} />
                    <Field label="توضیحات" value={item.description} change={(description) => change({ ...item, description })} multiline />
                    <Order order={item.order} change={(order) => change({ ...item, order })} />
                  </>
                )}
              </Rows>
            </>
          )}
          {tab === "articles" && (
            <Rows items={values.articles} change={(items) => update("articles", items)} limit={100} title="افزودن مقاله"
              add={() => ({ id: crypto.randomUUID(), slug: "", draft: { title: "", summary: "", body: "" },
                publication: null, archived: false, updatedAt: new Date().toISOString() })}
              canRemove={(item) => !item.publication}>
              {(item, change) => (
                <>
                  <p className="text-sm text-gray-300">{item.archived ? "بایگانی‌شده" : item.publication ? "منتشرشده" : "پیش‌نویس"}</p>
                  <Field label="عنوان مقاله" value={item.draft.title} change={(title) => change({ ...item, draft: { ...item.draft, title } })} />
                  {item.publication ? <p dir="ltr" className="text-right text-sm text-gray-300">{item.slug}</p> : (
                    <Field label="شناسهٔ آدرس (مثل my-article)" value={item.slug} change={(slug) => change({ ...item, slug })} ltr />
                  )}
                  <Field label="خلاصه" value={item.draft.summary} change={(summary) => change({ ...item, draft: { ...item.draft, summary } })} />
                  <Field label="متن مقاله" value={item.draft.body} change={(body) => change({ ...item, draft: { ...item.draft, body } })} multiline />
                  {!dirty && (
                    <div className="flex flex-wrap gap-3">
                      <Link className={buttonClass} href={`/admin/content/preview/${item.id}/`}>پیش‌نمایش</Link>
                      <button type="button" className={buttonClass} onClick={() => void publish(item.id, "publish")}>انتشار مقاله</button>
                      {item.publication && !item.archived && <button type="button" className={buttonClass} onClick={() => void publish(item.id, "archive")}>بایگانی</button>}
                    </div>
                  )}
                </>
              )}
            </Rows>
          )}
          <button disabled={!dirty} className="justify-self-start rounded-lg bg-orenge-yellow px-4 py-2 font-semibold text-black disabled:opacity-40">ذخیرهٔ تغییرات</button>
        </fieldset>
        {pending && <p role="status" className="text-gray-300">در حال پردازش…</p>}
        {dirty && !pending && <p className="text-sm text-gray-300">تغییرات ذخیره‌نشده دارید.</p>}
        {notice && <p role="status" className="text-green-300">{notice}</p>}
        {error && <p role="alert" className="text-red-300">{error}</p>}
      </form>
    </section>
  );
}
