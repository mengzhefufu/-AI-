"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";

export default function SceneGallery() {
  const { data, dispatch } = useStore();
  const { sceneImages, productInfo } = data;
  const [showOriginal, setShowOriginal] = useState(false);
  const [activeStyle, setActiveStyle] = useState("全部");
  const [zoomedImg, setZoomedImg] = useState<string | null>(null);

  const filteredImages =
    activeStyle === "全部"
      ? sceneImages
      : sceneImages.filter((img) => img.style === activeStyle);

  const toggleSelect = (id: string) => {
    dispatch({ type: "TOGGLE_SCENE_IMAGE", payload: id });
  };

  const handleRegenerate = () => {
    const newImages = sceneImages.map((img) => ({
      ...img,
      url: img.url.replace(/\?.*$/, "") + "?random=" + Math.random(),
    }));
    dispatch({ type: "SET_SCENE_IMAGES", payload: newImages });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-primary flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          场景图预览
        </h2>

        <button
          onClick={() => setShowOriginal(!showOriginal)}
          className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
            showOriginal
              ? "border-primary text-primary bg-primary/5"
              : "border-border-light text-text-secondary hover:text-primary"
          }`}
        >
          原图对比
        </button>
      </div>

      {/* Style filter */}
      <div className="flex items-center gap-2">
        {["全部", "轻奢", "极简", "日式"].map((s) => (
          <button
            key={s}
            onClick={() => setActiveStyle(s)}
            className={`text-xs px-3 py-1.5 rounded-lg transition-all ${
              activeStyle === s
                ? "bg-primary text-white"
                : "bg-bg-gray text-text-secondary hover:bg-primary/10 hover:text-primary"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Image grid - vertical 3:4 portrait */}
      {sceneImages.length === 0 ? (
        <div className="text-center py-12 text-text-muted text-sm">
          暂无场景图
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {filteredImages.map((img) => (
            <div
              key={img.id}
              className={`relative group rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                img.selected ? "border-accent shadow-md ring-1 ring-accent" : "border-transparent hover:border-primary/30"
              }`}
              onClick={() => toggleSelect(img.id)}
            >
              {/* Vertical 3:4 aspect ratio */}
              <div className="aspect-[3/4] bg-bg-gray overflow-hidden relative">
                <img
                  src={showOriginal && productInfo.originalImage ? productInfo.originalImage : img.url}
                  alt={img.label}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />

                {/* Product info text overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <p className="text-white/70 text-[10px] uppercase tracking-wider mb-1">
                    {img.style}系列
                  </p>
                  <p className="text-white text-sm font-semibold leading-tight">
                    {productInfo.name || "60支长绒棉轻奢刺绣四件套"}
                  </p>
                  <p className="text-white/80 text-xs mt-1">{img.label}</p>
                  {productInfo.fabricMaterial && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20 text-white">
                        {productInfo.fabricMaterial}
                      </span>
                      {productInfo.yarnDensity && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20 text-white">
                          {productInfo.yarnDensity}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Hover zoom button */}
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={(e) => { e.stopPropagation(); setZoomedImg(img.url); }}
                  className="w-8 h-8 bg-white/90 rounded-full flex items-center justify-center shadow-md hover:bg-white"
                >
                  <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                  </svg>
                </button>
              </div>

              {/* Select checkbox */}
              <div className="absolute top-2 left-2">
                <div
                  className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                    img.selected ? "bg-accent border-accent" : "bg-white/80 border-white"
                  }`}
                >
                  {img.selected && (
                    <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Zoom modal */}
      {zoomedImg && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center cursor-zoom-out"
          onClick={() => setZoomedImg(null)}
        >
          <img src={zoomedImg} alt="放大预览" className="max-w-[90vw] max-h-[90vh] object-contain rounded-lg" />
          <button
            className="absolute top-4 right-4 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg"
            onClick={() => setZoomedImg(null)}
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* Style adjustment and regenerate */}
      <div className="flex items-center gap-3 pt-2 border-t border-border-light">
        <div className="flex items-center gap-2 flex-1">
          <label className="text-xs text-text-secondary flex-shrink-0">风格调整</label>
          <div className="relative flex-1">
            <select className="select-field text-xs py-1.5" defaultValue="">
              <option value="" disabled>切换场景风格</option>
              <option value="light-luxury">轻奢卧室</option>
              <option value="minimalist">极简客厅</option>
              <option value="japanese">日式民宿</option>
            </select>
          </div>
        </div>
        <button onClick={handleRegenerate} className="btn-primary text-xs py-1.5 px-4 flex-shrink-0">
          重新生成
        </button>
      </div>
    </div>
  );
}
