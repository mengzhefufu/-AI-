"use client";

import { useStore } from "@/lib/store";
import UploadArea from "@/components/UploadArea";
import ProductForm from "@/components/ProductForm";
import SceneGallery from "@/components/SceneGallery";
import CopyPanel from "@/components/CopyPanel";
import DetailPagePreview from "@/components/DetailPagePreview";
import VideoSection from "@/components/VideoSection";
import ExportPanel from "@/components/ExportPanel";
import GeneratingOverlay from "@/components/GeneratingOverlay";
import SideNav from "@/components/SideNav";

export default function Home() {
  const { data } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      {data.state === "upload" && <UploadPage />}
      {data.state === "generating" && <GeneratingOverlay />}
      {data.state === "result" && <ResultPage />}
    </div>
  );
}

function UploadPage() {
  return (
    <div className="animate-fade-in">
      {/* Hero section */}
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-primary mb-3">
          家纺产品 AI 智能电商辅助平台
        </h1>
        <p className="text-text-secondary max-w-2xl mx-auto leading-relaxed">
          上传印花图案，选择创意方向，即可生成场景头图、多平台电商文案、详情页和短视频
          <br />
          一站式解决从素材到全平台上架的全流程
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Upload Area */}
        <div className="card p-6">
          <UploadArea />
        </div>

        {/* Right: Product Form */}
        <div className="card p-6">
          <ProductForm />
        </div>
      </div>

      {/* Bottom: Value proposition for interviewers */}
      <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            icon: (
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            ),
            title: "AI 场景图生成",
            desc: "家纺面料肌理专项优化，3种家居风格一键切换，商拍级出图效果",
          },
          {
            icon: (
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            ),
            title: "多平台文案生成",
            desc: "覆盖淘宝/京东/亚马逊搜索规则，家纺行业关键词库驱动高转化文案",
          },
          {
            icon: (
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            ),
            title: "短视频 + 详情页",
            desc: "图转5秒产品展示视频，一键生成完整详情页，全链路覆盖",
          },
        ].map((item, idx) => (
          <div key={idx} className="card p-6 text-center hover:shadow-md transition-shadow">
            <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-bg-beige flex items-center justify-center text-primary">
              {item.icon}
            </div>
            <h3 className="font-semibold text-primary mb-2">{item.title}</h3>
            <p className="text-sm text-text-secondary leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ResultPage() {
  const { dispatch } = useStore();

  return (
    <div className="animate-fade-in">
      {/* Fixed left sidebar navigation */}
      <SideNav />

      {/* Main content */}
      <div className="ml-48 space-y-6">
        {/* Top bar */}
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-primary">生成结果</h1>
          <button
            className="btn-outline text-sm flex items-center gap-1.5"
            onClick={() => dispatch({ type: "RESET" })}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            重新上传
          </button>
        </div>

        {/* Scene images + Copy panel */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="section-scene">
          <div className="card p-6">
            <SceneGallery />
          </div>
          <div className="card p-6" id="section-copy">
            <CopyPanel />
          </div>
        </div>

        {/* Detail page section */}
        <div className="card p-6" id="section-detail">
          <DetailPagePreview />
        </div>

        {/* Video section */}
        <div className="card p-6" id="section-video">
          <VideoSection />
        </div>

        {/* Export section */}
        <div className="card p-6" id="section-export">
          <ExportPanel />
        </div>
      </div>
    </div>
  );
}
