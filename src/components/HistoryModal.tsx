"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { v4 as uuidv4 } from "uuid";
import type { HistoryRecord } from "@/lib/types";

export default function HistoryModal({ onClose }: { onClose: () => void }) {
  const { data, dispatch } = useStore();
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("全部");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const filteredHistory = data.history.filter((h) => {
    const matchSearch =
      !search || h.productName.toLowerCase().includes(search.toLowerCase());
    const matchCategory =
      filterCategory === "全部" || h.category === filterCategory;
    return matchSearch && matchCategory;
  });

  const handleDelete = (id: string) => {
    dispatch({ type: "DELETE_HISTORY", payload: id });
    setConfirmDelete(null);
  };

  const handleClearAll = () => {
    if (window.confirm("确定要清空所有历史记录吗？此操作不可恢复。")) {
      dispatch({ type: "CLEAR_HISTORY" });
    }
  };

  const handleLoadRecord = (record: HistoryRecord) => {
    // Load record data back into the app
    dispatch({ type: "SET_SCENE_IMAGES", payload: record.sceneImages });
    dispatch({ type: "SET_PLATFORM_COPY", payload: record.copy });
    dispatch({ type: "SET_DETAIL_TEMPLATE", payload: record.detailConfig.template });
    dispatch({ type: "SET_DETAIL_PLATFORM", payload: record.detailConfig.platform });
    if (record.videoUrl) {
      dispatch({ type: "SET_VIDEO_URL", payload: record.videoUrl });
    }
    dispatch({ type: "SET_STATE", payload: "result" });
    onClose();
  };

  const handleSaveCurrent = () => {
    const record: HistoryRecord = {
      id: uuidv4(),
      productName: data.productInfo.name || "未命名产品",
      category: data.productInfo.category || "未分类",
      thumbnail: data.sceneImages[0]?.url || data.productInfo.originalImage || "",
      platform: data.detailConfig.platform,
      createdAt: new Date().toLocaleString("zh-CN"),
      sceneImages: data.sceneImages,
      copy: data.platformCopy,
      detailConfig: data.detailConfig,
      videoUrl: data.videoUrl,
    };
    dispatch({ type: "ADD_HISTORY", payload: record });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl mx-4 max-h-[80vh] flex flex-col animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border-light">
          <div>
            <h2 className="text-xl font-bold text-primary">历史记录</h2>
            <p className="text-xs text-text-muted mt-1">
              所有记录仅保存在本地浏览器，不上传至服务器
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-bg-gray flex items-center justify-center transition-colors"
          >
            <svg className="w-5 h-5 text-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Search and filter */}
        <div className="flex items-center gap-3 px-6 py-3 border-b border-border-light">
          <div className="relative flex-1">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              className="input-field pl-9 text-sm"
              placeholder="搜索产品名称..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="select-field w-32 text-sm"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="全部">全部品类</option>
            <option value="床品">床品</option>
            <option value="窗帘">窗帘</option>
            <option value="抱枕">抱枕</option>
            <option value="地垫">地垫</option>
          </select>

          {data.state === "result" && (
            <button onClick={handleSaveCurrent} className="btn-primary text-xs py-2 flex-shrink-0">
              保存当前
            </button>
          )}
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto scrollbar-thin p-6">
          {filteredHistory.length === 0 ? (
            <div className="text-center py-16">
              <svg className="w-16 h-16 mx-auto mb-4 text-text-muted opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-text-secondary font-medium">暂无历史记录</p>
              <p className="text-text-muted text-sm mt-1">生成素材后可保存到历史记录中</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredHistory.map((record) => (
                <div
                  key={record.id}
                  className="card p-4 hover:shadow-md transition-shadow group"
                >
                  <div className="flex items-center gap-4">
                    {/* Thumbnail */}
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-bg-gray flex-shrink-0">
                      {record.thumbnail ? (
                        <img
                          src={record.thumbnail}
                          alt={record.productName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-text-muted">
                          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary truncate">
                        {record.productName}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="tag bg-primary/5 text-primary text-[10px]">{record.category}</span>
                        <span className="tag bg-accent/10 text-accent text-[10px]">{record.platform}</span>
                        <span className="text-xs text-text-muted">{record.createdAt}</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleLoadRecord(record)}
                        className="w-8 h-8 rounded-lg hover:bg-primary/10 flex items-center justify-center transition-colors"
                        title="编辑复用"
                      >
                        <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleLoadRecord(record)}
                        className="w-8 h-8 rounded-lg hover:bg-accent/10 flex items-center justify-center transition-colors"
                        title="重新导出"
                      >
                        <svg className="w-4 h-4 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </button>
                      {confirmDelete === record.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleDelete(record.id)}
                            className="text-xs px-2 py-1 bg-red-500 text-white rounded"
                          >
                            确认
                          </button>
                          <button
                            onClick={() => setConfirmDelete(null)}
                            className="text-xs px-2 py-1 border rounded"
                          >
                            取消
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDelete(record.id)}
                          className="w-8 h-8 rounded-lg hover:bg-red-50 flex items-center justify-center transition-colors"
                          title="删除"
                        >
                          <svg className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {data.history.length > 0 && (
          <div className="flex items-center justify-between px-6 py-3 border-t border-border-light">
            <p className="text-xs text-text-muted">
              共 {data.history.length} 条记录（上限 20 条）
            </p>
            <button
              onClick={handleClearAll}
              className="text-xs text-red-400 hover:text-red-500 transition-colors"
            >
              清空全部
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
