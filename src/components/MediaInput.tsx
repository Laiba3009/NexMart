import { useRef, useState } from "react";
import { Upload, Link as LinkIcon, X, Loader2 } from "lucide-react";
import { uploadToMedia } from "@/lib/upload";
import { toast } from "sonner";

interface Props {
  value: string | null;
  onChange: (url: string | null) => void;
  folder?: string;
  accept?: string;
  label?: string;
  isVideo?: boolean;
}

export function MediaInput({ value, onChange, folder = "misc", accept = "image/*", label = "Image", isVideo = false }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [showUrl, setShowUrl] = useState(false);
  const [urlInput, setUrlInput] = useState("");

  const onFile = async (f: File) => {
    setBusy(true);
    try {
      const url = await uploadToMedia(f, folder);
      onChange(url);
      toast.success("Uploaded");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      {value ? (
        <div className="relative inline-block rounded-lg overflow-hidden border bg-secondary">
          {isVideo ? (
            <video src={value} className="h-28 w-28 object-cover" controls />
          ) : (
            <img src={value} alt={label} className="h-28 w-28 object-cover" />
          )}
          <button type="button" onClick={() => onChange(null)} className="absolute top-1 right-1 bg-background/90 hover:bg-destructive hover:text-destructive-foreground rounded-full p-1">
            <X className="h-3 w-3" />
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs hover:bg-secondary disabled:opacity-50">
            {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />} Upload {label}
          </button>
          <button type="button" onClick={() => setShowUrl(!showUrl)} className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs hover:bg-secondary">
            <LinkIcon className="h-3 w-3" /> Paste URL
          </button>
          <input ref={fileRef} type="file" accept={accept} className="hidden" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
        </div>
      )}
      {showUrl && !value && (
        <div className="flex gap-2">
          <input value={urlInput} onChange={(e) => setUrlInput(e.target.value)} placeholder="https://..." className="flex-1 rounded-lg border bg-background px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-accent" />
          <button type="button" onClick={() => { if (urlInput.trim()) { onChange(urlInput.trim()); setUrlInput(""); setShowUrl(false); } }} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">Use</button>
        </div>
      )}
    </div>
  );
}
