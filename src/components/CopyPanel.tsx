"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import type { Platform } from "@/lib/types";

const PLATFORMS: { value: Platform; label: string; rules: string }[] = [
  { value: "淘宝", label: "淘宝", rules: "标题≤60字节 · 30字以内" },
  { value: "京东", label: "京东", rules: "标题≤100字符 · 50字以内" },
  { value: "亚马逊", label: "亚马逊", rules: "标题≤200字符 · 英文优先" },
];

export default function CopyPanel() {
  const { data, dispatch } = useStore();
  const [activePlatform, setActivePlatform] = useState<Platform>("淘宝");
  const [activeTab, setActiveTab] = useState<"edit" | "preview">("edit");
  const [copied, setCopied] = useState("");

  const currentCopy = data.platformCopy[activePlatform];

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(label);
      setTimeout(() => setCopied(""), 2000);
    });
  };

  const handleRegenerate = () => {
    // Simulate regeneration by modifying text slightly
    const newTitle = currentCopy.title + " [新版]";
    dispatch({
      type: "UPDATE_COPY",
      payload: { platform: activePlatform, field: "title", value: newTitle },
    });
  };

  if (!currentCopy.title && !currentCopy.description) {
    return (
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-primary flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          电商文案
        </h2>
        <div className="text-center py-12 text-text-muted text-sm">文案生成中...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-primary flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          电商文案
        </h2>

        {/* Tab switch */}
        <div className="flex bg-bg-gray rounded-lg p-0.5">
          <button
            className={`px-3 py-1 text-xs rounded-md transition-all ${
              activeTab === "edit" ? "bg-white shadow-sm text-primary font-medium" : "text-text-secondary"
            }`}
            onClick={() => setActiveTab("edit")}
          >
            编辑
          </button>
          <button
            className={`px-3 py-1 text-xs rounded-md transition-all ${
              activeTab === "preview" ? "bg-white shadow-sm text-primary font-medium" : "text-text-secondary"
            }`}
            onClick={() => setActiveTab("preview")}
          >
            预览
          </button>
        </div>
      </div>

      {/* Platform tabs */}
      <div className="flex items-center gap-1 bg-bg-gray rounded-lg p-1">
        {PLATFORMS.map((p) => (
          <button
            key={p.value}
            onClick={() => setActivePlatform(p.value)}
            className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all ${
              activePlatform === p.value
                ? "bg-white text-primary shadow-sm"
                : "text-text-secondary hover:text-primary"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
      <p className="text-xs text-text-muted -mt-2">
        {PLATFORMS.find((p) => p.value === activePlatform)?.rules}
      </p>

      {activeTab === "edit" ? (
        <div className="space-y-4">
          {/* Title */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-medium text-text-primary">商品标题</label>
              <span className="text-xs text-text-muted">{currentCopy.title.length} 字符</span>
            </div>
            <textarea
              className="input-field min-h-[60px] resize-none text-sm"
              value={currentCopy.title}
              onChange={(e) =>
                dispatch({
                  type: "UPDATE_COPY",
                  payload: { platform: activePlatform, field: "title", value: e.target.value },
                })
              }
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-sm font-medium text-text-primary mb-1.5 block">卖点详情</label>
            <textarea
              className="input-field min-h-[160px] resize-none text-sm"
              value={currentCopy.description}
              onChange={(e) =>
                dispatch({
                  type: "UPDATE_COPY",
                  payload: { platform: activePlatform, field: "description", value: e.target.value },
                })
              }
            />
          </div>

          {/* Keywords */}
          <div>
            <label className="text-sm font-medium text-text-primary mb-1.5 block">搜索关键词</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {currentCopy.keywords.map((kw, idx) => (
                <span key={idx} className="tag bg-primary/5 text-primary border border-primary/20">
                  {kw}
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Title preview */}
          <div className="p-4 rounded-lg bg-bg-beige">
            <p className="text-xs text-text-muted mb-1">商品标题</p>
            <p className="text-sm font-medium text-text-primary leading-relaxed">{currentCopy.title}</p>
          </div>

          {/* Description preview */}
          <div className="p-4 rounded-lg bg-bg-beige">
            <p className="text-xs text-text-muted mb-1">卖点详情</p>
            <pre className="text-sm text-text-primary leading-relaxed whitespace-pre-wrap font-sans">
              {currentCopy.description}
            </pre>
          </div>

          {/* Keywords */}
          <div className="p-4 rounded-lg bg-bg-beige">
            <p className="text-xs text-text-muted mb-1">搜索关键词</p>
            <div className="flex flex-wrap gap-1.5">
              {currentCopy.keywords.map((kw, idx) => (
                <span key={idx} className="tag bg-primary/5 text-primary border border-primary/20">
                  {kw}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex items-center gap-2 pt-2 border-t border-border-light">
        <button
          onClick={() => handleCopy(currentCopy.title + "\n\n" + currentCopy.description + "\n\n" + currentCopy.keywords.join(" "), "all")}
          className="btn-primary text-xs flex items-center gap-1.5 py-1.5"
        >
          {copied === "all" ? (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              已复制
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              一键复制全部
            </>
          )}
        </button>
        <button
          onClick={() => handleCopy(currentCopy.title, "title")}
          className="btn-ghost text-xs py-1.5"
        >
          复制标题
        </button>
        <button
          onClick={() => handleCopy(currentCopy.keywords.join(", "), "keywords")}
          className="btn-ghost text-xs py-1.5"
        >
          复制关键词
        </button>
        <button onClick={handleRegenerate} className="btn-ghost text-xs py-1.5 ml-auto">
          重新生成
        </button>
      </div>
    </div>
  );
}
