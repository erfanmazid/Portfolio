"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { editorValues, projectFields, projectStatus, type ProjectImage } from "@/lib/content/projects";
import type { SiteContent } from "@/lib/content/schema";
import { changeProjectPublication, saveProject } from "./actions";

type Project = SiteContent["projects"][number];

const fieldStyle = "w-full rounded-lg border border-light-gray bg-dark-black p-3 text-white";
const buttonStyle = "rounded-lg border border-light-gray px-4 py-2 disabled:opacity-40";
const multiline = new Set(["description", "problem", "role", "solution", "result"]);

function ImageFields({ title, image, change, disabled, onUpload, remove }: {
  title: string; image?: ProjectImage; change: (image: ProjectImage | null) => void; disabled: boolean;
  onUpload: (active: boolean) => void; remove?: () => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  async function upload(file?: File) {
    if (!file) return;
    setUploading(true);
    onUpload(true);
    setError("");
    try {
      const response = await fetch("/admin/media/upload/", { method: "POST", body: file });
      const result = await response.json();
      if (!response.ok || typeof result.id !== "string") throw new Error(result.error);
      change({ id: result.id, alt: image?.alt ?? "", caption: image?.caption ?? "" });
    } catch (error) {
      setError(error instanceof Error && error.message ? error.message : "بارگذاری تصویر انجام نشد.");
    } finally {
      setUploading(false);
      onUpload(false);
    }
  }

  return (
    <fieldset disabled={disabled || uploading} className="grid gap-3 rounded-xl border border-light-gray p-4">
      <legend>{title}</legend>
      <label className="grid gap-2 text-sm">
        {uploading ? "در حال بارگذاری…" : "انتخاب تصویر"}
        <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => {
          void upload(event.currentTarget.files?.[0]);
          event.currentTarget.value = "";
        }} />
      </label>
      {image && (
        <>
          <a className="text-sm text-orenge-yellow underline" href={`/admin/media/${image.id}/`} target="_blank" rel="noreferrer">مشاهدهٔ تصویر</a>
          <label className="grid gap-2 text-sm">متن جایگزین
            <input className={fieldStyle} required maxLength={160} value={image.alt} onChange={(event) => change({ ...image, alt: event.target.value })} />
          </label>
          <label className="grid gap-2 text-sm">توضیح تصویر
            <input className={fieldStyle} maxLength={500} value={image.caption} onChange={(event) => change({ ...image, caption: event.target.value })} />
          </label>
        </>
      )}
      {(image || remove) && <button type="button" className="justify-self-start text-red-300" onClick={remove ?? (() => change(null))}>برداشتن تصویر</button>}
      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
    </fieldset>
  );
}

export function ProjectEditor({ project, revision: initialRevision }: { project?: Project; revision: string | null }) {
  const router = useRouter();
  const [fields, setFields] = useState(() => editorValues(project));
  const [cover, setCover] = useState<ProjectImage | null>(project?.draft.cover ?? null);
  const [gallery, setGallery] = useState<(ProjectImage | null)[]>(project?.draft.gallery ?? []);
  const [revision, setRevision] = useState(initialRevision);
  const [dirty, setDirty] = useState(false);
  const [pending, setPending] = useState(false);
  const [uploads, setUploads] = useState(0);
  const busy = pending || uploads > 0;
  const trackUpload = (active: boolean) => setUploads((count) => count + (active ? 1 : -1));
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const id = project?.id ?? null;

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setPending(true);
    setError("");
    setNotice("");
    try {
      const outcome = await saveProject(id, revision, { ...fields, cover, gallery: gallery.filter(Boolean) });
      if ("error" in outcome) {
        setError(outcome.error ?? "ذخیره انجام نشد.");
        return;
      }
      setRevision(outcome.revision);
      setFields((current) => ({ ...current, slug: current.slug.trim().toLowerCase() }));
      setDirty(false);
      if (!id) {
        router.replace(`/admin/projects/${outcome.id}/`);
      } else {
        setNotice("پیش‌نویس ذخیره شد.");
        router.refresh();
      }
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setPending(false);
    }
  }

  async function publish(command: "publish" | "archive") {
    if (!id || !revision || dirty || busy) return;
    setPending(true);
    setError("");
    setNotice("");
    try {
      const outcome = await changeProjectPublication(id, revision, command);
      if ("error" in outcome) {
        setError(outcome.error ?? "تغییر وضعیت انجام نشد.");
        return;
      }
      setRevision(outcome.revision);
      setNotice(command === "publish" ? "پروژه منتشر شد." : "پروژه بایگانی شد.");
      router.refresh();
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="grid gap-5 rounded-2xl border border-light-gray bg-light-black p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{id ? "ویرایش پروژه" : "پروژهٔ جدید"}</h1>
        {project && <span className="text-sm text-gray-300">{projectStatus(project)}</span>}
      </div>
      <form onSubmit={save} className="grid gap-5">
        <fieldset disabled={pending} className="grid gap-4 sm:grid-cols-2">
          {(Object.keys(projectFields) as (keyof typeof fields)[]).map((field) => {
            const props = {
              className: fieldStyle,
              value: fields[field],
              onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                const value = event.target.value;
                setFields((current) => ({ ...current, [field]: value }));
                setDirty(true);
              },
            };
            return (
              <label key={field} className={multiline.has(field) ? "grid gap-2 sm:col-span-2" : "grid gap-2"}>
                <span>{projectFields[field]}</span>
                {multiline.has(field) ? <textarea {...props} rows={field === "description" ? 6 : 3} maxLength={20000} /> : (
                  <input {...props} dir={["slug", "liveUrl", "sourceUrl", "order"].includes(field) ? "ltr" : "auto"}
                    readOnly={field === "slug" && Boolean(project?.publication)}
                    required={["title", "slug", "summary", "order"].includes(field)}
                    inputMode={field === "order" ? "numeric" : undefined}
                    type={["liveUrl", "sourceUrl"].includes(field) ? "url" : "text"} />
                )}
              </label>
            );
          })}
        </fieldset>
        <ImageFields title="تصویر کاور" image={cover ?? undefined} disabled={busy} onUpload={trackUpload} change={(image) => {
          setCover(image);
          setDirty(true);
        }} />
        <div className="grid gap-3">
          {gallery.map((image, index) => (
            <ImageFields key={index} title={`تصویر گالری ${index + 1}`} image={image ?? undefined} disabled={busy} onUpload={trackUpload} remove={() => {
              setGallery((current) => current.filter((_, row) => row !== index));
              setDirty(true);
            }} change={(next) => {
              setGallery((current) => next ? current.map((item, row) => row === index ? next : item) : current.filter((_, row) => row !== index));
              setDirty(true);
            }} />
          ))}
          <button type="button" disabled={busy || gallery.length >= 20} className={buttonStyle + " justify-self-start"} onClick={() => {
            setGallery((current) => [...current, null]);
          }}>افزودن تصویر به گالری</button>
        </div>
        <button disabled={busy} className="justify-self-start rounded-lg bg-orenge-yellow px-4 py-2 font-semibold text-black disabled:opacity-40">ذخیرهٔ پیش‌نویس</button>
      </form>
      {id && (
        <div className="flex flex-wrap items-center gap-3 border-t border-light-gray pt-4">
          {!dirty && !busy && <Link className={buttonStyle} href={`/admin/projects/${id}/preview/`}>پیش‌نمایش پیش‌نویس</Link>}
          <button type="button" className={buttonStyle} disabled={dirty || busy} onClick={() => void publish("publish")}>انتشار</button>
          {project?.publication && !project.archived && <button type="button" className={buttonStyle} disabled={dirty || busy} onClick={() => void publish("archive")}>بایگانی</button>}
          {dirty && <p className="text-sm text-gray-300">ابتدا تغییرات را ذخیره کنید.</p>}
        </div>
      )}
      {notice && <p role="status" className="text-green-300">{notice}</p>}
      {error && <p role="alert" className="text-red-300">{error}</p>}
    </section>
  );
}
