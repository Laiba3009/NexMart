import { useRef, useState } from "react";
import { Upload, Link as LinkIcon, X, Loader2 } from "lucide-react";
import { uploadToMedia } from "@/lib/upload";
import { toast } from "sonner";

interface Props {
  values: string[];
  onChange: (urls: string[]) => void;
  max?: number;
  folder?: string;
}

export function MultiImageInput({ values, onChange, max = 4, folder = "products" }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [showUrl, setShowUrl] = useState(false);

  const remaining = max - values.length;

  const onFiles = async (files: FileList) => {
    if (remaining <= 0) { toast.error(`Max ${max} images`); return; }
    setBusy(true);
    try {
      const toUpload = Array.from(files).slice(0, remaining);
      const urls = await Promise.all(toUpload.map((f) => uploadToMedia(f, folder)));
      onChange([...values, ...urls]);
      toast.success(`Uploaded ${urls.length}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  const removeAt = (i: number) => onChange(values.filter((_, idx) => idx !== i));

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {values.map((url, i) => (
          <div key={i} className="relative rounded-lg overflow-hidden border bg-secondary">
            <img src={url} alt={`img-${i}`} className="h-24 w-24 object-cover" />
            <button type="button" onClick={() => removeAt(i)} className="absolute top-1 right-1 bg-background/90 hover:bg-destructive hover:text-destructive-foreground rounded-full p-1">
              <X className="h-3 w-3" />
            </button>
            {i === 0 && <span className="absolute bottom-0 left-0 right-0 bg-primary/80 text-primary-foreground text-[10px] text-center py-0.5">Cover</span>}
          </div>
        ))}
      </div>
      {remaining > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs hover:bg-secondary disabled:opacity-50">
            {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />} Upload ({remaining} left)
          </button>
          <button type="button" onClick={() => setShowUrl(!showUrl)} className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs hover:bg-secondary">
            <LinkIcon className="h-3 w-3" /> Paste URL
          </button>
          <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => e.target.files && onFiles(e.target.files)} />
        </div>
      )}
      {showUrl && remaining > 0 && (
        <div className="flex gap-2">
          <input value={urlInput} onChange={(e) => setUrlInput(e.target.value)} placeholder="https://..." className="flex-1 rounded-lg border bg-background px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-accent" />
          <button type="button" onClick={() => { if (urlInput.trim()) { onChange([...values, urlInput.trim()]); setUrlInput(""); setShowUrl(false); } }} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">Add</button>
        </div>
      )}
    </div>
  );
}
