"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import type { Platform, ExportFormat, TextFormat } from "@/lib/types";

const PLATFORM_SIZES: Record<Platform, { width: number; height: number; label: string }> = {
  淘宝: { width: 800, height: 800, label: "淘宝主图 · 800×800px" },
  京东: { width: 1200, height: 1200, label: "京东主图 · 1200×1200px" },
  亚马逊: { width: 1600, height: 1600, label: "亚马逊主图 · 1600×1600px" },
};

export default function ExportPanel() {
  const { data, dispatch } = useStore();
  const { exportConfig, sceneImages } = data;
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);

  const selectedImages = sceneImages.filter((img) => img.selected);
  const currentSize = PLATFORM_SIZES[exportConfig.platform];

  const handleExport = async () => {
    setExporting(true);
    setProgress(0);

    // Simulate export with progress
    const steps = [
      { label: "正在裁切图片...", pct: 30 },
      { label: "正在格式化文案...", pct: 60 },
      { label: "正在打包压缩...", pct: 90 },
      { label: "导出完成", pct: 100 },
    ];

    for (const step of steps) {
      setProgress(step.pct);
      await new Promise((r) => setTimeout(r, 600));
    }

    // Simulate download
    const dummyContent = `产品名称_${exportConfig.platform}_${new Date().toISOString().slice(0, 10)}`;
    const blob = new Blob([dummyContent], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${dummyContent}.zip`;
    a.click();
    URL.revokeObjectURL(url);

    setTimeout(() => {
      setExporting(false);
      setProgress(0);
    }, 1000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-primary flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          多平台适配导出
        </h2>
        <span className="text-xs text-text-muted">
          已选 {selectedImages.length} 张素材
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Configuration */}
        <div className="space-y-4">
          {/* Platform selection */}
          <div>
            <label className="label-text">目标平台</label>
            <div className="space-y-1.5">
              {(Object.keys(PLATFORM_SIZES) as Platform[]).map((p) => (
                <button
                  key={p}
                  onClick={() => dispatch({ type: "SET_EXPORT_CONFIG", payload: { platform: p } })}
                  className={`w-full text-left p-3 rounded-lg border-2 transition-all text-sm ${
                    exportConfig.platform === p
                      ? "border-primary bg-primary/5"
                      : "border-border-light hover:border-primary/30"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-text-primary">{p}</span>
                    <span className="text-xs text-text-muted">
                      {PLATFORM_SIZES[p].width}×{PLATFORM_SIZES[p].height}px
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Format selection */}
          <div>
            <label className="label-text">图片格式</label>
            <div className="flex gap-2">
              {(["JPG", "PNG", "WebP"] as ExportFormat[]).map((f) => (
                <button
                  key={f}
                  onClick={() => dispatch({ type: "SET_EXPORT_CONFIG", payload: { imageFormat: f } })}
                  className={`flex-1 py-2 text-xs rounded-lg border transition-all ${
                    exportConfig.imageFormat === f
                      ? "border-primary bg-primary/5 text-primary font-medium"
                      : "border-border-light text-text-secondary"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Text format */}
          <div>
            <label className="label-text">文案格式</label>
            <div className="flex gap-2">
              {(["TXT", "Markdown"] as TextFormat[]).map((f) => (
                <button
                  key={f}
                  onClick={() => dispatch({ type: "SET_EXPORT_CONFIG", payload: { textFormat: f } })}
                  className={`flex-1 py-2 text-xs rounded-lg border transition-all ${
                    exportConfig.textFormat === f
                      ? "border-primary bg-primary/5 text-primary font-medium"
                      : "border-border-light text-text-secondary"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Include options */}
          <div className="space-y-2">
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={exportConfig.includeCopy}
                onChange={(e) => dispatch({ type: "SET_EXPORT_CONFIG", payload: { includeCopy: e.target.checked } })}
                className="mr-2 w-4 h-4 accent-primary"
              />
              <span className="text-sm text-text-primary">打包文案</span>
            </label>
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={exportConfig.includeDetail}
                onChange={(e) => dispatch({ type: "SET_EXPORT_CONFIG", payload: { includeDetail: e.target.checked } })}
                className="mr-2 w-4 h-4 accent-primary"
              />
              <span className="text-sm text-text-primary">打包详情页</span>
            </label>
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={exportConfig.includeVideo}
                onChange={(e) => dispatch({ type: "SET_EXPORT_CONFIG", payload: { includeVideo: e.target.checked } })}
                className="mr-2 w-4 h-4 accent-primary"
              />
              <span className="text-sm text-text-primary">打包视频</span>
            </label>
          </div>
        </div>

        {/* Center: Crop preview */}
        <div>
          <label className="label-text">
            裁切预览 ({currentSize.width}×{currentSize.height}px)
          </label>
          <div className="border border-border-light rounded-xl overflow-hidden bg-bg-gray">
            <div
              className="relative mx-auto bg-white flex items-center justify-center"
              style={{
                width: "100%",
                aspectRatio: `${currentSize.width}/${currentSize.height}`,
                maxHeight: "300px",
              }}
            >
              {selectedImages.length > 0 ? (
                <img
                  src={selectedImages[0].url}
                  alt="裁切预览"
                  className="w-full h-full object-cover"
                />
              ) : sceneImages.length > 0 ? (
                <img
                  src={sceneImages[0].url}
                  alt="裁切预览"
                  className="w-full h-full object-cover opacity-50"
                />
              ) : (
                <div className="text-center text-text-muted text-xs">
                  <svg className="w-10 h-10 mx-auto mb-2 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  请先在场景图中选择素材
                </div>
              )}
            </div>
            {/* Platform size indicator */}
            <div className="px-3 py-1.5 bg-bg-beige border-t border-border-light">
              <p className="text-xs text-text-secondary text-center">
                {currentSize.label}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Export action */}
        <div className="space-y-4">
          <label className="label-text">导出操作</label>

          {/* Progress */}
          {exporting && (
            <div className="space-y-2 animate-fade-in">
              <div className="progress-bar">
                <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
              </div>
              <p className="text-xs text-text-secondary text-center">
                {progress < 30 ? "正在裁切图片..." :
                 progress < 60 ? "正在格式化文案..." :
                 progress < 90 ? "正在打包压缩..." :
                 "导出完成！"}
              </p>
            </div>
          )}

          <button
            className="btn-accent w-full flex items-center justify-center gap-2"
            onClick={handleExport}
            disabled={exporting}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            {exporting ? "导出中..." : "一键导出"}
          </button>

          <p className="text-xs text-text-muted text-center">
            文件命名：产品名称_平台_导出时间.zip
          </p>

          {/* Export info */}
          <div className="p-3 rounded-lg bg-bg-beige text-xs text-text-secondary space-y-1">
            <p>导出内容预览：</p>
            <ul className="list-disc list-inside space-y-0.5">
              <li>场景图 ×{selectedImages.length || sceneImages.length} ({exportConfig.imageFormat})</li>
              {exportConfig.includeCopy && <li>电商文案 ({exportConfig.textFormat})</li>}
              {exportConfig.includeDetail && <li>详情页 HTML</li>}
              {exportConfig.includeVideo && <li>短视频 MP4</li>}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
