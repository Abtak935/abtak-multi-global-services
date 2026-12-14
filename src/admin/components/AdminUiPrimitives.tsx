import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bold,
  Check,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Loader2,
  Monitor,
  Smartphone,
  Tablet,
  Underline,
  Upload,
  X,
} from 'lucide-react';
import type { MediaAsset } from '../../../shared/types';
import { sanitizeRichHtml, sanitizeUrl } from '../../../shared/sanitize';
import { useAdminAuth } from '../AdminAuthContext';

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const AUTO_COMPRESS_THRESHOLD_BYTES = 3.5 * 1024 * 1024;

export async function readApiJsonSafe(res: Response): Promise<{ ok: boolean; data: Record<string, unknown> }> {
  const text = await res.text();
  if (!text) return { ok: res.ok, data: {} };
  try {
    return { ok: res.ok, data: JSON.parse(text) as Record<string, unknown> };
  } catch {
    return {
      ok: res.ok,
      data: res.ok
        ? {}
        : { error: `Server returned an unexpected error (HTTP ${res.status}).` },
    };
  }
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(file);
  });
}

async function compressImageIfNeeded(file: File): Promise<string> {
  const rawMime = (file.type || '').toLowerCase();
  const isAnimatedGif = rawMime === 'image/gif';
  const rawDataUrl = await fileToDataUrl(file);
  if (isAnimatedGif || file.size <= AUTO_COMPRESS_THRESHOLD_BYTES) {
    if (['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif', 'image/x-png', 'image/pjpeg'].includes(rawMime) || !rawMime) {
      return rawDataUrl;
    }
  }

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Unable to decode image'));
      el.src = rawDataUrl;
    });
    const maxDim = 2200;
    let { width, height } = img;
    if (width > maxDim || height > maxDim) {
      const scale = Math.min(maxDim / width, maxDim / height);
      width = Math.max(1, Math.round(width * scale));
      height = Math.max(1, Math.round(height * scale));
    }
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return rawDataUrl;
    ctx.drawImage(img, 0, 0, width, height);
    const keepPng = rawMime === 'image/png' || rawMime === 'image/x-png';
    const candidate = canvas.toDataURL(keepPng ? 'image/png' : 'image/jpeg', keepPng ? undefined : 0.9);
    // If PNG is still huge, encode as high-quality JPEG
    if (candidate.length > 8 * 1024 * 1024) {
      return canvas.toDataURL('image/jpeg', 0.88);
    }
    return candidate.length < rawDataUrl.length || file.size > AUTO_COMPRESS_THRESHOLD_BYTES
      ? candidate
      : rawDataUrl;
  } catch {
    return rawDataUrl;
  }
}

export async function uploadImageAsset(
  adminFetch: (url: string, init?: RequestInit) => Promise<Response>,
  file: File,
  folder: MediaAsset['folder']
): Promise<{ asset?: MediaAsset; error?: string }> {
  if (file.size > MAX_UPLOAD_BYTES && file.type === 'image/gif') {
    return { error: 'Please select a GIF smaller than 10MB.' };
  }
  const dataUrl = await compressImageIfNeeded(file);
  const res = await adminFetch('/api/admin/media/upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      dataUrl,
      folder,
      filename: file.name,
      title: file.name.replace(/\.[^.]+$/, '') || 'Uploaded Image',
    }),
  });
  const { ok, data } = await readApiJsonSafe(res);
  if (!ok) {
    return {
      error: typeof data.error === 'string' ? data.error : `Upload failed (HTTP ${res.status}).`,
    };
  }
  const asset = data.asset as MediaAsset | undefined;
  if (!asset?.url) {
    return { error: 'Upload completed without returning an image URL.' };
  }
  return { asset };
}

// ================= CONFIRMATION DIALOG =================

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm Delete',
  danger = true,
  busy = false,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[70] bg-[#03174E]/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl border border-[#E3E9F4] shadow-2xl p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              danger ? 'bg-red-50 text-red-600' : 'bg-[#EEF3FF] text-[#062575]'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display text-lg font-extrabold text-[#041B58]">{title}</h3>
            <p className="text-sm text-[#51607F] mt-1 leading-relaxed">{message}</p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="h-10 px-4 rounded-lg border border-[#D4DEEF] text-sm font-semibold text-[#233256] hover:bg-[#F7F9FC]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`h-10 px-4 rounded-lg text-sm font-bold text-white flex items-center gap-2 ${
              danger
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-[#062575] hover:bg-[#0B38A4]'
            }`}
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ================= MEDIA PICKER MODAL =================

export function MediaPickerModal({
  open,
  defaultFolder = 'general',
  onClose,
  onSelect,
}: {
  open: boolean;
  defaultFolder?: MediaAsset['folder'];
  onClose: () => void;
  onSelect: (url: string, asset?: MediaAsset) => void;
}) {
  const { adminFetch } = useAdminAuth();
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [folderFilter, setFolderFilter] = useState<string>('all');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    adminFetch(`/api/admin/media?folder=${encodeURIComponent(folderFilter)}`, {
      cache: 'no-store',
    })
      .then((r) => (r.ok ? r.json() : { media: [] }))
      .then((d) => setAssets(d.media || []))
      .finally(() => setLoading(false));
  }, [open, folderFilter, adminFetch]);

  const handleUploadFile = async (file: File) => {
    setUploadError('');
    setUploading(true);
    try {
      const result = await uploadImageAsset(adminFetch, file, defaultFolder);
      if (result.error || !result.asset) {
        setUploadError(result.error || 'Upload failed.');
      } else {
        setAssets((prev) => [result.asset!, ...prev]);
        onSelect(result.asset.url, result.asset);
        onClose();
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to upload image.');
    } finally {
      setUploading(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] bg-[#03174E]/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] bg-white rounded-2xl border border-[#E3E9F4] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-[#041B58] text-white flex items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base sm:text-lg font-extrabold text-[#F6C300]">
              Media Library &amp; Image Upload
            </h3>
            <p className="text-xs text-white/80">
              Upload a new photo from your device or choose an existing image.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media picker"
            className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 border-b border-[#E3E9F4] bg-[#F7F9FC] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {['all', 'banners', 'flyers', 'products', 'categories', 'services', 'testimonials', 'branding'].map(
              (f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFolderFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors ${
                    folderFilter === f
                      ? 'bg-[#062575] text-white'
                      : 'bg-white border border-[#D4DEEF] text-[#233256] hover:bg-[#EEF3FF]'
                  }`}
                >
                  {f}
                </button>
              )
            )}
          </div>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUploadFile(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] font-extrabold text-xs sm:text-sm transition-colors"
            >
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
            </button>
          </div>
        </div>

        {uploadError && (
          <div className="mx-4 mt-3 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
            {uploadError}
          </div>
        )}

        <div className="p-4 overflow-y-auto flex-1">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="aspect-[4/3] rounded-xl bg-[#F7F9FC] animate-pulse" />
              ))}
            </div>
          ) : assets.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#51607F]">
              No images in this folder yet. Click &ldquo;Upload Image&rdquo; above to add one.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {assets.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => {
                    onSelect(asset.url, asset);
                    onClose();
                  }}
                  className="group text-left rounded-xl border border-[#E3E9F4] hover:border-[#062575] overflow-hidden bg-white transition-all hover:shadow-md flex flex-col"
                >
                  <div className="aspect-[4/3] bg-[#F7F9FC] overflow-hidden w-full">
                    <img
                      src={asset.url}
                      alt={asset.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <div className="p-2.5">
                    <p className="text-xs font-bold text-[#041B58] truncate">{asset.title}</p>
                    <p className="text-[11px] text-[#51607F] capitalize">{asset.folder}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ================= IMAGE PICKER FIELD =================

export function ImagePickerField({
  label,
  value,
  folder = 'general',
  onChange,
  helperText,
}: {
  label: string;
  value: string;
  folder?: MediaAsset['folder'];
  onChange: (nextUrl: string) => void;
  helperText?: string;
}) {
  const { adminFetch } = useAdminAuth();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [previewBroken, setPreviewBroken] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPreviewBroken(false);
  }, [value]);

  const handleQuickUpload = async (file: File) => {
    setError('');
    setSuccessMsg('');
    setUploading(true);
    try {
      const result = await uploadImageAsset(adminFetch, file, folder);
      if (result.error || !result.asset?.url) {
        setError(result.error || 'Upload failed.');
      } else {
        onChange(result.asset.url);
        setSuccessMsg('Image uploaded! Click "Publish Changes" at the top bar to show it on the live website.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const fitContain = folder === 'flyers' || folder === 'branding';

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold text-[#233256]">{label}</label>
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="w-24 h-24 rounded-lg border border-[#D4DEEF] bg-[#F7F9FC] overflow-hidden shrink-0 flex items-center justify-center p-1">
          {value && !previewBroken ? (
            <img
              src={value}
              alt={label}
              onError={() => setPreviewBroken(true)}
              className={`w-full h-full ${fitContain ? 'object-contain' : 'object-cover rounded'}`}
            />
          ) : (
            <ImageIcon className="w-6 h-6 text-[#6B7A99]" />
          )}
        </div>
        <div className="flex-1 w-full space-y-2">
          <input
            type="text"
            value={value}
            onChange={(e) => {
              setSuccessMsg('');
              setError('');
              onChange(e.target.value);
            }}
            placeholder="/uploads/... or /src/assets/images/..."
            className="w-full h-10 px-3 rounded-lg border border-[#D4DEEF] bg-white text-xs sm:text-sm text-[#0B1736] focus:outline-none focus:border-[#062575]"
          />
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleQuickUpload(f);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#062575] hover:bg-[#0B38A4] text-white text-xs font-bold transition-colors disabled:opacity-60"
            >
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
            </button>
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#D4DEEF] bg-[#F7F9FC] hover:bg-[#EEF3FF] text-[#041B58] text-xs font-bold transition-colors"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Choose from Library</span>
            </button>
          </div>
          {helperText && <p className="text-[11px] text-[#51607F]">{helperText}</p>}
          {previewBroken && value && (
            <p className="text-[11px] text-amber-700 font-semibold">
              Preview could not load from this URL. Try uploading the photo again or picking one from the Library.
            </p>
          )}
          {successMsg && (
            <p className="text-[11px] text-emerald-700 font-bold flex items-center gap-1">
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>{successMsg}</span>
            </p>
          )}
          {error && <p className="text-[11px] text-red-600 font-semibold">{error}</p>}
        </div>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        defaultFolder={folder}
        onClose={() => setPickerOpen(false)}
        onSelect={(url) => {
          setError('');
          onChange(url);
          setSuccessMsg('Image selected! Click "Publish Changes" at the top bar to show it on the live website.');
        }}
      />
    </div>
  );
}

// ================= RICH TEXT VISUAL CONTENT EDITOR =================

export function RichTextEditor({
  label,
  value,
  onChange,
  minHeight = 160,
}: {
  label: string;
  value: string;
  onChange: (html: string) => void;
  minHeight?: number;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('https://');
  const lastExternalRef = useRef<string>(value);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (value !== lastExternalRef.current) {
      el.innerHTML = sanitizeRichHtml(value);
      lastExternalRef.current = value;
    }
  }, [value]);

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = sanitizeRichHtml(value);
    }
    // Initial hydration only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sync = () => {
    if (!editorRef.current) return;
    const clean = sanitizeRichHtml(editorRef.current.innerHTML);
    lastExternalRef.current = clean;
    onChange(clean);
  };

  const exec = (cmd: string, arg?: string) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, arg);
    sync();
  };

  const applyLink = () => {
    const clean = sanitizeUrl(linkUrl, '');
    if (clean) {
      exec('createLink', clean);
    }
    setLinkOpen(false);
    setLinkUrl('https://');
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-bold text-[#233256]">{label}</label>
      <div className="rounded-xl border border-[#D4DEEF] overflow-hidden bg-white">
        <div className="flex flex-wrap items-center gap-1 p-2 bg-[#F7F9FC] border-b border-[#E3E9F4]">
          <button
            type="button"
            title="Heading 2"
            onClick={() => exec('formatBlock', 'h2')}
            className="h-8 px-2 rounded-md hover:bg-[#EEF3FF] text-[#041B58] flex items-center gap-1 text-xs font-bold"
          >
            <Heading2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Heading 3"
            onClick={() => exec('formatBlock', 'h3')}
            className="h-8 px-2 rounded-md hover:bg-[#EEF3FF] text-[#041B58] flex items-center gap-1 text-xs font-bold"
          >
            <Heading3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Paragraph"
            onClick={() => exec('formatBlock', 'p')}
            className="h-8 px-2 rounded-md hover:bg-[#EEF3FF] text-[#041B58] text-xs font-bold"
          >
            P
          </button>
          <span className="w-px h-5 bg-[#D4DEEF] mx-1" />
          <button
            type="button"
            title="Bold"
            onClick={() => exec('bold')}
            className="w-8 h-8 rounded-md hover:bg-[#EEF3FF] text-[#041B58] flex items-center justify-center"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Italic"
            onClick={() => exec('italic')}
            className="w-8 h-8 rounded-md hover:bg-[#EEF3FF] text-[#041B58] flex items-center justify-center"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Underline"
            onClick={() => exec('underline')}
            className="w-8 h-8 rounded-md hover:bg-[#EEF3FF] text-[#041B58] flex items-center justify-center"
          >
            <Underline className="w-4 h-4" />
          </button>
          <span className="w-px h-5 bg-[#D4DEEF] mx-1" />
          <button
            type="button"
            title="Bullet List"
            onClick={() => exec('insertUnorderedList')}
            className="w-8 h-8 rounded-md hover:bg-[#EEF3FF] text-[#041B58] flex items-center justify-center"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Numbered List"
            onClick={() => exec('insertOrderedList')}
            className="w-8 h-8 rounded-md hover:bg-[#EEF3FF] text-[#041B58] flex items-center justify-center"
          >
            <ListOrdered className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Add Link"
            onClick={() => setLinkOpen((p) => !p)}
            className="w-8 h-8 rounded-md hover:bg-[#EEF3FF] text-[#041B58] flex items-center justify-center"
          >
            <LinkIcon className="w-4 h-4" />
          </button>
          <span className="w-px h-5 bg-[#D4DEEF] mx-1" />
          {[
            { color: '#041B58', name: 'Deep Blue' },
            { color: '#D9A400', name: 'Gold' },
            { color: '#0B1736', name: 'Ink' },
            { color: '#51607F', name: 'Muted Slate' },
          ].map((c) => (
            <button
              key={c.color}
              type="button"
              title={`Text colour: ${c.name}`}
              onClick={() => exec('foreColor', c.color)}
              className="w-6 h-6 rounded-full border border-[#D4DEEF] mx-0.5"
              style={{ backgroundColor: c.color }}
            />
          ))}
        </div>

        {linkOpen && (
          <div className="p-2 bg-[#EEF3FF] border-b border-[#D4DEEF] flex items-center gap-2">
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://... or /shop"
              className="flex-1 h-8 px-2.5 rounded-md border border-[#D4DEEF] bg-white text-xs"
            />
            <button
              type="button"
              onClick={applyLink}
              className="h-8 px-3 rounded-md bg-[#062575] text-white text-xs font-bold flex items-center gap-1"
            >
              <Check className="w-3.5 h-3.5" />
              Apply
            </button>
          </div>
        )}

        <div
          ref={editorRef}
          contentEditable
          onInput={sync}
          style={{ minHeight }}
          className="p-3.5 text-sm text-[#0B1736] leading-relaxed focus:outline-none prose prose-sm max-w-none [&_h2]:font-display [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-[#041B58] [&_h3]:font-display [&_h3]:text-base [&_h3]:font-bold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-[#062575] [&_a]:underline"
        />
      </div>
    </div>
  );
}

// ================= LIVE PREVIEW MODAL =================

export function LivePreviewModal({
  open,
  previewPath = '/',
  onClose,
  onPublish,
  publishing = false,
}: {
  open: boolean;
  previewPath?: string;
  onClose: () => void;
  onPublish?: () => void;
  publishing?: boolean;
}) {
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [iframeKey, setIframeKey] = useState(0);

  useEffect(() => {
    if (open) setIframeKey((k) => k + 1);
  }, [open, previewPath]);

  if (!open) return null;

  const separator = previewPath.includes('?') ? '&' : '?';
  const src = `${previewPath}${separator}preview=draft&_v=${iframeKey}`;

  return (
    <div className="fixed inset-0 z-[75] bg-[#03174E]/80 backdrop-blur-xs flex flex-col">
      <div className="bg-[#041B58] text-white px-4 py-3 border-b border-[#F6C300]/40 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-xs sm:text-sm font-extrabold text-[#F6C300] uppercase tracking-wider">
            Live Draft Preview
          </span>
          <span className="text-xs text-white/75 hidden sm:inline">
            Showing unpublished changes on {previewPath}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#03174E] p-1 rounded-lg border border-white/15">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              aria-label="Desktop preview"
              className={`px-2.5 py-1.5 rounded-md text-xs font-bold flex items-center gap-1 ${
                viewport === 'desktop' ? 'bg-[#F6C300] text-[#041B58]' : 'text-white/80'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setViewport('tablet')}
              aria-label="Tablet preview"
              className={`px-2.5 py-1.5 rounded-md text-xs font-bold flex items-center gap-1 ${
                viewport === 'tablet' ? 'bg-[#F6C300] text-[#041B58]' : 'text-white/80'
              }`}
            >
              <Tablet className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tablet</span>
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              aria-label="Mobile preview"
              className={`px-2.5 py-1.5 rounded-md text-xs font-bold flex items-center gap-1 ${
                viewport === 'mobile' ? 'bg-[#F6C300] text-[#041B58]' : 'text-white/80'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Mobile</span>
            </button>
          </div>

          {onPublish && (
            <button
              type="button"
              disabled={publishing}
              onClick={onPublish}
              className="h-9 px-4 rounded-lg bg-[#F6C300] hover:bg-[#FFD21F] text-[#041B58] font-extrabold text-xs sm:text-sm"
            >
              {publishing ? 'Publishing...' : 'Publish Live'}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-3 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1"
          >
            <X className="w-4 h-4" />
            <span>Close</span>
          </button>
        </div>
      </div>

      <div className="flex-1 bg-[#14203F] p-2 sm:p-4 flex justify-center overflow-hidden">
        <iframe
          key={iframeKey}
          src={src}
          title="ABTAK Draft Live Preview"
          className="bg-white rounded-xl shadow-2xl border border-white/20 h-full transition-all duration-200"
          style={{
            width:
              viewport === 'desktop'
                ? '100%'
                : viewport === 'tablet'
                ? '768px'
                : '390px',
            maxWidth: '100%',
          }}
        />
      </div>
    </div>
  );
}
