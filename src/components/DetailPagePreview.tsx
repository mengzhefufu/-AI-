"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { DETAIL_IMAGES } from "@/lib/mockData";
import type { DetailTemplate, Platform, DetailModule, DetailImageItem } from "@/lib/types";

function DetailImages() {
  const { data } = useStore();
  const images: DetailImageItem[] =
    data.detailImages.length > 0 ? data.detailImages : DETAIL_IMAGES;

  return (
    <div className="space-y-2">
      {images.map((detail, idx) =>
        detail.placeholder ? (
          <div
            key={detail.id}
            className="relative rounded-lg overflow-hidden aspect-[3/4] bg-bg-beige flex flex-col items-center justify-center border-2 border-dashed border-border-light"
          >
            <svg className="w-8 h-8 text-text-muted/50 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-sm text-text-muted font-medium">待更新</span>
            <span className="text-[10px] text-text-muted/60 mt-0.5">重新生成后此图不变</span>
          </div>
        ) : (
          <div key={detail.id} className="relative rounded-lg overflow-hidden aspect-[3/4] bg-bg-gray group">
            <img src={detail.url} alt={detail.title} className="w-full h-full object-cover" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <h4 className="text-white text-sm font-bold mb-1">{detail.title}</h4>
              <p className="text-white/70 text-xs mb-2">{detail.subtitle}</p>
              <div className="flex flex-wrap gap-1">
                {detail.features.map((f, i) => (
                  <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-white/15 text-white/90 border border-white/20">
                    {f}
                  </span>
                ))}
              </div>
            </div>
            <div className="absolute top-3 left-3 w-6 h-6 rounded-full bg-accent text-white text-xs font-bold flex items-center justify-center">
              {idx + 1}
            </div>
          </div>
        )
      )}
    </div>
  );
}

const TEMPLATES: { value: DetailTemplate; label: string; desc: string }[] = [
  { value: "标准版", label: "标准版", desc: "头图+卖点+参数+详情图+售后" },
  { value: "简约版", label: "简约版", desc: "头图+卖点+详情图+售后" },
  { value: "营销版", label: "营销版", desc: "头图+促销+卖点+详情图+种草+售后" },
];

const PLATFORMS: { value: Platform; width: number; label: string }[] = [
  { value: "淘宝", width: 790, label: "淘宝 790px" },
  { value: "京东", width: 990, label: "京东 990px" },
  { value: "亚马逊", width: 1500, label: "亚马逊 1500px" },
];

const MODULE_LABELS: Record<string, string> = {
  header: "头图",
  "selling-points": "卖点",
  "params-table": "参数",
  "detail-images": "详情图",
  "after-sales": "售后",
  promotion: "促销",
  recommendation: "种草",
};

export default function DetailPagePreview() {
  const { data, dispatch } = useStore();
  const { detailConfig, productInfo, sceneImages } = data;
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const currentPlatform = PLATFORMS.find((p) => p.value === detailConfig.platform)!;

  const headerImage =
    sceneImages.length > 0
      ? sceneImages[0].url
      : "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&h=800&fit=crop";

  const handleTemplateChange = (t: DetailTemplate) => {
    dispatch({ type: "SET_DETAIL_TEMPLATE", payload: t });
  };

  const handleDragStart = (idx: number) => setDragIdx(idx);

  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    if (dragIdx === null || dragIdx === idx) return;
    const newModules = [...detailConfig.modules];
    const [removed] = newModules.splice(dragIdx, 1);
    newModules.splice(idx, 0, removed);
    dispatch({ type: "REORDER_DETAIL_MODULES", payload: newModules });
    setDragIdx(idx);
  };

  const renderModuleContent = (mod: DetailModule) => {
    switch (mod.type) {
      case "header":
        return (
          <div className="relative rounded-lg overflow-hidden aspect-[3/4] bg-bg-gray">
            <img src={headerImage} alt={mod.content} className="w-full h-full object-cover" loading="lazy" />
          </div>
        );

      case "selling-points":
        return (
          <div className="p-4 bg-bg-beige rounded-lg">
            <div className="flex flex-wrap gap-2">
              {mod.content.split(" · ").map((point, idx) => (
                <div key={idx} className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full shadow-sm">
                  <svg className="w-3.5 h-3.5 text-accent flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-xs font-medium text-text-primary">{point}</span>
                </div>
              ))}
            </div>
          </div>
        );

      case "params-table":
        return (
          <div className="overflow-hidden rounded-lg border border-border-light">
            <table className="w-full text-xs">
              <tbody>
                {mod.content.split(" | ").map((row, idx) => {
                  const colonIdx = row.indexOf("：");
                  const key = colonIdx > -1 ? row.slice(0, colonIdx) : row;
                  const val = colonIdx > -1 ? row.slice(colonIdx + 1) : "";
                  return (
                    <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-bg-beige"}>
                      <td className="px-4 py-2.5 font-medium text-text-secondary w-24 bg-bg-gray/50">{key}</td>
                      <td className="px-4 py-2.5 text-text-primary">{val}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );

      case "detail-images":
        return (
          <DetailImages />
        );

      case "promotion":
        return (
          <div className="p-4 rounded-lg bg-gradient-to-r from-accent/10 to-accent/5 border border-accent/30">
            <p className="text-sm font-bold text-accent">{mod.content}</p>
          </div>
        );

      case "recommendation":
        return (
          <div className="p-4 rounded-lg bg-bg-beige border border-border-light">
            <p className="text-xs text-text-secondary italic leading-relaxed">{mod.content}</p>
          </div>
        );

      case "after-sales":
        return (
          <div className="p-4 rounded-lg bg-bg-beige border border-border-light">
            <p className="text-xs text-text-secondary">{mod.content}</p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-primary flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
          </svg>
          详情页生成
        </h2>

        <div className="flex bg-bg-gray rounded-lg p-0.5">
          {PLATFORMS.map((p) => (
            <button
              key={p.value}
              onClick={() => dispatch({ type: "SET_DETAIL_PLATFORM", payload: p.value })}
              className={`px-3 py-1 text-xs rounded-md transition-all ${
                detailConfig.platform === p.value
                  ? "bg-white shadow-sm text-primary font-medium"
                  : "text-text-secondary"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left: Template + module sort */}
        <div className="space-y-4">
          <div>
            <label className="label-text">选择模板</label>
            <div className="space-y-2">
              {TEMPLATES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => handleTemplateChange(t.value)}
                  className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                    detailConfig.template === t.value
                      ? "border-accent bg-accent/5 shadow-sm"
                      : "border-border-light hover:border-primary/30"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-text-primary">{t.label}</span>
                    {detailConfig.template === t.value && (
                      <svg className="w-4 h-4 text-accent" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                  <p className="text-xs text-text-muted mt-0.5">{t.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label-text">模块排序（可拖拽）</label>
            <div className="space-y-1.5">
              {detailConfig.modules.map((mod, idx) => (
                <div
                  key={mod.id}
                  draggable
                  onDragStart={() => handleDragStart(idx)}
                  onDragOver={(e) => handleDragOver(e, idx)}
                  onDragEnd={() => setDragIdx(null)}
                  className={`flex items-center gap-2 p-2.5 rounded-lg border cursor-move transition-all text-xs ${
                    dragIdx === idx
                      ? "border-primary bg-primary/5 shadow-md"
                      : "border-border-light hover:border-primary/30 bg-white"
                  }`}
                >
                  <svg className="w-4 h-4 text-text-muted flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M7 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM13 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM13 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM13 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" />
                  </svg>
                  <span className="tag bg-primary/5 text-primary">{MODULE_LABELS[mod.type]}</span>
                  <span className="text-text-primary flex-1 truncate">{mod.title}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-border-light">
            <button
              className="btn-primary w-full text-xs py-2 flex items-center justify-center gap-1.5"
              onClick={() => {
                const htmlContent = document.getElementById("detail-preview-content")?.innerHTML;
                if (htmlContent) {
                  const blob = new Blob([`<html><body style="margin:0">${htmlContent}</body></html>`], { type: "text/html" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "详情页.html";
                  a.click();
                  URL.revokeObjectURL(url);
                }
              }}
            >
              导出 HTML
            </button>
            <button className="btn-outline w-full text-xs py-2 flex items-center justify-center gap-1.5">
              导出长图
            </button>
          </div>
        </div>

        {/* Right: Preview */}
        <div className="lg:col-span-3 flex flex-col">
          <label className="label-text">详情页预览</label>
          <div
            className="border border-border-light rounded-xl overflow-hidden bg-white shadow-sm flex-1 flex flex-col"
            style={{ maxWidth: `${currentPlatform.width}px`, margin: "0 auto", width: "100%" }}
          >
            {/* Mock platform header */}
            <div className="bg-bg-gray px-4 py-2 flex items-center gap-2 border-b border-border-light flex-shrink-0">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
              </div>
              <span className="text-xs text-text-muted ml-2">{detailConfig.platform} 详情页预览</span>
            </div>

            <div id="detail-preview-content" className="overflow-y-auto scrollbar-thin flex-1">
              <div className="space-y-0">
                {detailConfig.modules.map((mod, idx) => (
                  <div key={mod.id} className="animate-fade-in" style={{ animationDelay: `${idx * 80}ms` }}>
                    <div className="px-4 pt-4 pb-1 flex items-center gap-2">
                      <span className="text-[10px] px-2 py-0.5 rounded bg-primary/10 text-primary font-medium">
                        {MODULE_LABELS[mod.type]}
                      </span>
                      <span className="text-xs text-text-muted">{mod.title}</span>
                    </div>
                    <div className="px-4 pb-4">{renderModuleContent(mod)}</div>
                    {idx < detailConfig.modules.length - 1 && (
                      <div className="border-b border-border-light mx-4" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
