import React, { useRef } from 'react';
import { UploadCloud, X, Image as ImageIcon } from 'lucide-react';

export default function ImageUpload({
  label = 'Upload Image',
  value,
  onChange,
  onFileSelect,
  onRemoveIndex,
  multiple = false,
  error,
  hint = 'PNG, JPG, WebP or SVG up to 5MB',
}) {
  const inputRef = useRef(null);

  const readFileAsDataUrl = (file) =>
    new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve({ url: reader.result, name: file.name });
      reader.readAsDataURL(file);
    });

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;
    const results = await Promise.all(files.map(readFileAsDataUrl));
    if (multiple) {
      const current = Array.isArray(value) ? value : [];
      onChange([...current, ...results.map((r) => r.url)]);
      onFileSelect?.(files);
    } else {
      onChange(results[0].url);
      onFileSelect?.(files[0]);
    }
  };

  const previews = multiple ? (Array.isArray(value) ? value : []) : value ? [value] : [];

  return (
    <div>
      {label && <label className="admin-label">{label}</label>}

      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        className={`border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-all ${
          error
            ? 'border-red-300 bg-red-50/40 hover:border-red-400'
            : 'border-slate-200 bg-slate-50/60 hover:border-[#269A91] hover:bg-[#E8F5F1]/60'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple={multiple}
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <div className="w-11 h-11 rounded-2xl bg-[#E8F5F1] text-[#123C46] flex items-center justify-center mx-auto mb-2.5">
          <UploadCloud className="w-5 h-5" />
        </div>
        <p className="text-sm font-semibold text-slate-800">
          Click to upload {multiple ? 'images' : 'an image'} or drag and drop
        </p>
        <p className="text-xs text-slate-500 mt-1">{hint}</p>
      </div>

      {error && <p className="text-xs text-red-600 mt-1.5 font-medium">{error}</p>}

      {previews.length > 0 && (
        <div className={`mt-3 grid gap-3 ${multiple ? 'grid-cols-3 sm:grid-cols-4' : 'grid-cols-1'}`}>
          {previews.map((src, index) => (
            <div
              key={`${index}-${src.slice(0, 24)}`}
              className={`relative group rounded-xl overflow-hidden border border-slate-200 bg-slate-50 ${
                multiple ? 'aspect-square' : 'h-36 w-full sm:w-48'
              }`}
            >
              <img src={src} alt="Preview" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (multiple) {
                    onChange(previews.filter((_, idx) => idx !== index));
                    onRemoveIndex?.(index);
                  } else {
                    onChange('');
                    onFileSelect?.(null);
                  }
                }}
                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-slate-900/75 text-white flex items-center justify-center opacity-90 hover:bg-red-600 transition-colors cursor-pointer"
                aria-label="Remove image"
              >
                <X className="w-3.5 h-3.5" />
              </button>
              {!multiple && (
                <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-slate-900/65 text-white text-[10px] font-medium flex items-center gap-1">
                  <ImageIcon className="w-3 h-3" /> Preview
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
