'use client';
import Image from 'next/image';
import { useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';

interface Props {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}

const inputClass = 'mt-1.5 w-full rounded-xl border border-divider bg-background px-3 py-2.5 text-sm outline-none focus:border-primary';
const dataImage = (value: string) => /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(value) && value.length <= 3_000_000;

async function processImage(file: File) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('Choose a JPG, PNG, or WebP image.');
  if (file.size > 10 * 1024 * 1024) throw new Error('Choose an image smaller than 10 MB.');
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not process this image.');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const image = canvas.toDataURL('image/jpeg', 0.82);
    if (!dataImage(image)) throw new Error('The processed image is too large. Choose another image.');
    return image;
  } finally {
    bitmap.close();
  }
}

export default function ImageUrlField({ id, label, value, onChange }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const isUploaded = value.startsWith('data:image/');
  const hasPreview = isUploaded || /^https:\/\//i.test(value) || (value.startsWith('/') && !value.startsWith('//'));

  const upload = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      onChange(await processImage(file));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not process image.');
    } finally {
      setBusy(false);
    }
  };

  return <div>
    <label htmlFor={id} className="block text-sm font-medium">{label}</label>
    <input id={id} type="text" inputMode="url" autoComplete="url" placeholder="Paste an HTTPS image URL" value={isUploaded ? '' : value} onChange={(event) => { setError(''); onChange(event.target.value); }} className={inputClass} />
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <label className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-divider bg-surface px-3 text-sm font-medium transition hover:bg-beige ${busy ? 'cursor-wait opacity-60' : ''}`}>
        <ImagePlus size={16} aria-hidden="true" />{busy ? 'Preparing image…' : isUploaded ? 'Replace uploaded image' : 'Upload image'}
        <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(event) => { void upload(event.currentTarget.files?.[0]); event.currentTarget.value = ''; }} className="sr-only" />
      </label>
      {value && <button type="button" onClick={() => { onChange(''); setError(''); }} className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm font-medium text-error hover:bg-error/10"><Trash2 size={15} aria-hidden="true" /> Remove image</button>}
      <span className="text-xs text-muted">JPG, PNG, or WebP · up to 10 MB before compression</span>
    </div>
    {error && <p role="alert" className="mt-2 text-xs font-medium text-error">{error}</p>}
    {hasPreview && <div className="relative mt-3 h-40 overflow-hidden rounded-xl border border-divider bg-background"><Image src={value} alt="Selected image preview" fill unoptimized sizes="(max-width: 640px) 100vw, 640px" className="object-contain" /></div>}
  </div>;
}
