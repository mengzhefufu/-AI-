"use client";

import { useState, useRef, useCallback } from "react";
import { useStore } from "@/lib/store";

interface FileMeta {
  name: string;
  size: number;
  width: number;
  height: number;
  format: string;
}

function PatternUpload() {
  const { data, dispatch } = useStore();
  const [dragOver, setDragOver] = useState(false);
  const [fileMeta, setFileMeta] = useState<FileMeta | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const extractMeta = (file: File, dataUrl: string): Promise<FileMeta> => {
    return new Promise((resolve) => {
      const img = new window.Image();
      img.onload = () => {
        resolve({
          name: file.name,
          size: file.size,
          width: img.naturalWidth,
          height: img.naturalHeight,
          format: file.type.replace("image/", "").toUpperCase(),
        });
      };
      img.src = dataUrl;
    });
  };

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = async (e) => {
        const dataUrl = e.target?.result as string;
        const meta = await extractMeta(file, dataUrl);
        setFileMeta(meta);
        dispatch({
          type: "SET_PRODUCT_INFO",
          payload: { patternImage: dataUrl },
        });
      };
      reader.readAsDataURL(file);
    },
    [dispatch]
  );

  const handleRemove = () => {
    dispatch({ type: "SET_PRODUCT_INFO", payload: { patternImage: null } });
    setFileMeta(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleReupload = () => {
    fileInputRef.current?.click();
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-primary flex items-center gap-2">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
        </svg>
        上传印花图案
      </h3>

      {!data.productInfo.patternImage ? (
        <div
          className={`relative border-2 border-dashed rounded-xl px-6 py-32 text-center cursor-pointer transition-all ${
            dragOver
              ? "border-accent bg-accent/5"
              : "border-border-light hover:border-accent hover:bg-bg-beige"
          }`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const file = e.dataTransfer.files[0];
            if (file) handleFile(file);
          }}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-bg-gray flex items-center justify-center">
              <svg className="w-5 h-5 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <div>
              <p className="text-xs font-medium text-text-primary">
                拖拽或<span className="text-accent">点击上传</span>印花图
              </p>
              <p className="text-[10px] text-text-muted mt-0.5">将作为床品面料花纹的参考</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="relative group rounded-xl overflow-hidden border border-border-light">
            <img
              src={data.productInfo.patternImage}
              alt="印花图案"
              className="w-full max-h-64 object-contain bg-gray-50"
            />
            <button
              onClick={handleRemove}
              className="absolute top-1 right-1 w-6 h-6 bg-white/90 rounded-full flex items-center justify-center
                         shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50"
            >
              <svg className="w-3 h-3 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* File analysis */}
          {fileMeta && (
            <div className="bg-bg-beige rounded-xl p-3 space-y-2">
              <div className="flex items-center gap-2 text-xs text-primary font-semibold">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                规格符合要求
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                <span className="text-text-muted">文件名</span>
                <span className="text-text-primary truncate" title={fileMeta.name}>{fileMeta.name}</span>
                <span className="text-text-muted">格式</span>
                <span className="text-text-primary">{fileMeta.format}</span>
                <span className="text-text-muted">尺寸</span>
                <span className="text-text-primary">{fileMeta.width} × {fileMeta.height}</span>
                <span className="text-text-muted">大小</span>
                <span className="text-text-primary">{formatSize(fileMeta.size)}</span>
              </div>
            </div>
          )}

          {/* Re-upload button */}
          <button
            type="button"
            onClick={handleReupload}
            className="w-full py-2 rounded-lg text-xs font-medium text-primary bg-primary/5 border border-primary/20 hover:bg-primary/10 transition-colors flex items-center justify-center gap-1.5"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            重新上传
          </button>
        </div>
      )}
    </div>
  );
}

export default function UploadArea() {
  return (
    <div className="space-y-4">
      <PatternUpload />
    </div>
  );
}
