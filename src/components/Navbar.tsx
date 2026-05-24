"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import HistoryModal from "./HistoryModal";

export default function Navbar() {
  const { data, dispatch } = useStore();
  const [showHistory, setShowHistory] = useState(false);

  const handleReset = () => {
    dispatch({ type: "RESET" });
  };

  return (
    <>
      <nav className="sticky top-0 z-40 bg-primary text-white shadow-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={handleReset} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <div className="w-9 h-9 bg-accent rounded-lg flex items-center justify-center text-primary font-bold text-lg">
                纺
              </div>
              <span className="text-lg font-semibold tracking-wide">
                家纺AI智能电商平台
              </span>
            </button>
          </div>

          <div className="flex items-center gap-4">
            <button className="btn-ghost text-white/80 hover:text-white hover:bg-white/10 text-sm">
              使用引导
            </button>
            <button
              onClick={() => setShowHistory(true)}
              className="btn-ghost text-white/80 hover:text-white hover:bg-white/10 text-sm flex items-center gap-1.5"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              历史记录
              {data.history.length > 0 && (
                <span className="bg-accent text-primary text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
                  {data.history.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </nav>

      {showHistory && <HistoryModal onClose={() => setShowHistory(false)} />}
    </>
  );
}
