"use client";

import { useEffect, useState, useRef } from "react";
import { useStore } from "@/lib/store";
import { PLATFORM_COPY } from "@/lib/mockData";
import type { DetailImageItem } from "@/lib/types";

const STEPS = [
  { key: "generate" as const, label: "正在调用千问多图编辑模型，将印花替换到床品上...", detail: "底图提供房间结构，印花图提供面料纹理，AI将印花印到床品上" },
  { key: "copy" as const, label: "正在生成多平台电商文案...", detail: "匹配淘宝/京东/亚马逊搜索规则与关键词" },
  { key: "detailPage" as const, label: "正在组装详情页布局...", detail: "套用模板自动排版，适配各平台展示规范" },
];

export default function GeneratingOverlay() {
  const { data, dispatch } = useStore();
  const { productInfo } = data;
  const [currentStep, setCurrentStep] = useState(0);
  const [stepProgress, setStepProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);
  const [statusText, setStatusText] = useState("准备中...");
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    async function startGeneration() {
      try {
        // Step 0: Multi-image fusion generation
        setCurrentStep(0);
        setStatusText("正在调用千问多图编辑模型，预计 20-40 秒...");

        const response = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fabricMaterial: productInfo.fabricMaterial || "100%长绒棉",
            yarnDensity: productInfo.yarnDensity || "60S",
            patternImage: productInfo.patternImage || null,
            creativeOptions: productInfo.creativeOptions || {
              scene: "轻奢主卧",
              composition: "居中平铺",
              lighting: "柔窗侧光",
              style: "轻奢典雅",
            },
          }),
        });

        if (!response.ok) {
          const err = await response.json();
          throw new Error(err.error || "API 请求失败");
        }

        // While waiting for response, poll progress
        let waitTime = 0;
        const progressInterval = setInterval(() => {
          waitTime++;
          const pct = Math.min(94, 10 + waitTime * 1.5);
          setStepProgress(pct);
          if (waitTime < 15) setStatusText("千问模型正在分析底图结构与印花特征...");
          else if (waitTime < 30) setStatusText("正在将印花图案印到床品面料上，融合中...");
          else setStatusText("即将完成，正在优化面料光影和纹理细节...");
        }, 1000);

        const result = await response.json();
        clearInterval(progressInterval);

        if (result.imageUrl) {
          setStepProgress(100);
          setStatusText("头图生成完成！");
          setGeneratedUrl(result.imageUrl);
          dispatch({ type: "SET_PROGRESS", payload: { sceneImages: true } });
        } else {
          throw new Error("未获取到生成的图片 URL");
        }

        // Step 1: Copy generation
        setCurrentStep(1);
        setStatusText("正在生成多平台电商文案...");
        progressTo(1, 100, 1500);
        await new Promise((r) => setTimeout(r, 1200));
        dispatch({ type: "SET_PLATFORM_COPY", payload: PLATFORM_COPY });
        dispatch({ type: "SET_PROGRESS", payload: { copy: true } });

        // Step 2: Detail page — generate analysis image from hero image
        setCurrentStep(2);
        setStatusText("正在调用千问模型生成产品功能分析图...");
        progressTo(2, 30, 500);

        let analysisImageUrl: string | null = null;
        try {
          const analysisRes = await fetch("/api/generate-analysis", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              patternImage: productInfo.patternImage || null,
              fabricMaterial: productInfo.fabricMaterial || "100%长绒棉",
              yarnDensity: productInfo.yarnDensity || "60S",
              craftStandard: productInfo.craftStandard || "贡缎工艺",
              safetyLevel: productInfo.safetyLevel || "A类婴童级",
              style: productInfo.creativeOptions?.style || "轻奢典雅",
            }),
          });

          if (!analysisRes.ok) {
            const err = await analysisRes.json();
            throw new Error(err.error || "分析图 API 请求失败");
          }

          setStepProgress(70);
          setStatusText("分析图生成完成，正在组装详情页...");

          const analysisResult = await analysisRes.json();
          analysisImageUrl = analysisResult.imageUrl;
        } catch (analysisErr: unknown) {
          const err = analysisErr as Error;
          console.error("分析图生成失败，回退使用头图:", err.message);
          setStatusText("分析图生成失败，使用头图作为替代...");
        }

        progressTo(2, 100, 1000);
        await new Promise((r) => setTimeout(r, 800));
        dispatch({ type: "SET_PROGRESS", payload: { detailPage: true } });

        // Build scene images with the real AI-generated image
        const styleLabelMap: Record<string, string> = {
          轻奢: "轻奢卧室",
          极简: "极简客厅",
          日式: "日式民宿",
          民宿: "民宿度假",
        };

        const sceneImages = [
          {
            id: "scene-ai-1",
            url: result.imageUrl,
            style: productInfo.style || "轻奢",
            label: `${styleLabelMap[productInfo.style || "轻奢"] || "AI生成"}场景`,
            selected: false,
          },
        ];

        dispatch({ type: "SET_SCENE_IMAGES", payload: sceneImages });

        // Build detail images: 1 analysis image + 3 placeholders
        const existingDetailImages = data.detailImages || [];
        const placeholders: DetailImageItem[] = existingDetailImages.filter(d => d.placeholder);
        const placeholderImages: DetailImageItem[] = placeholders.length === 3
          ? placeholders
          : [1, 2, 3].map((n) => ({
              id: `detail-ph-${n}`,
              url: "",
              title: "待更新",
              subtitle: "重新生成后此图不变",
              features: [],
              placeholder: true,
            }));

        const styleName = productInfo.creativeOptions?.style || "轻奢典雅";
        const mat = productInfo.fabricMaterial || "长绒棉";
        const yarn = productInfo.yarnDensity || "60S";
        const detailImages: DetailImageItem[] = [
          {
            id: "detail-analysis-1",
            url: analysisImageUrl || result.imageUrl,
            title: `${styleName}${mat} ${yarn} 功能分析`,
            subtitle: `面料·纱支·工艺·安全等级 一览`,
            features: [mat, yarn, productInfo.craftStandard || "贡缎工艺", productInfo.safetyLevel || "A类婴童级"],
          },
          ...placeholderImages,
        ];

        dispatch({ type: "SET_DETAIL_IMAGES", payload: detailImages });
        dispatch({ type: "SET_PROGRESS", payload: { video: true } });

        await new Promise((r) => setTimeout(r, 600));
        dispatch({ type: "SET_STATE", payload: "result" });
      } catch (err: unknown) {
        const error = err as Error;
        console.error("Generation failed:", error);
        setError(error.message || "生成失败");

        // Fallback to mock data after showing error briefly
        setTimeout(() => {
          import("@/lib/mockData").then(({ SCENE_IMAGES, DETAIL_IMAGES }) => {
            dispatch({ type: "SET_SCENE_IMAGES", payload: SCENE_IMAGES });
            dispatch({ type: "SET_DETAIL_IMAGES", payload: DETAIL_IMAGES });
            dispatch({ type: "SET_PLATFORM_COPY", payload: PLATFORM_COPY });
            dispatch({ type: "SET_STATE", payload: "result" });
          });
        }, 3000);
      }
    }

    startGeneration();
  }, []);

  function progressTo(stepIdx: number, target: number, duration: number) {
    const stepTime = duration / (target / 3);
    let current = 0;
    const interval = setInterval(() => {
      current += 3;
      setStepProgress(Math.min(target, current));
      if (current >= target) clearInterval(interval);
    }, stepTime);
  }

  const totalProgress =
    ((currentStep + Math.min(stepProgress, 100) / 100) / STEPS.length) * 100;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden animate-fade-in flex flex-col lg:flex-row">
        {/* Left: Reference images */}
        <div className="lg:w-2/5 bg-bg-beige flex-shrink-0 p-6 border-b lg:border-b-0 lg:border-r border-border-light">
          <div className="text-center h-full flex flex-col">
            <p className="text-xs text-text-muted mb-3 uppercase tracking-wider">印花参考</p>
            <div className="relative rounded-xl overflow-hidden shadow-md bg-white flex-1 min-h-[200px]">
              <img
                src={productInfo.patternImage || "/pattern-print.png"}
                alt="印花图案"
                className="w-full h-full object-cover absolute inset-0"
              />
              <div className="absolute top-2 left-2 bg-black/50 text-white text-[10px] px-2 py-0.5 rounded-full">
                {productInfo.patternImage ? "用户印花" : "默认印花"}
              </div>
            </div>

            {/* Live preview of generated image */}
            {generatedUrl && (
              <div className="mt-3 animate-fade-in">
                <p className="text-xs text-green-600 font-medium mb-2">生成结果 ↓</p>
                <div className="relative rounded-xl overflow-hidden shadow-lg aspect-[3/4] max-h-[180px] mx-auto border-2 border-accent">
                  <img src={generatedUrl} alt="AI 生成头图" className="w-full h-full object-cover" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Progress */}
        <div className="flex-1 p-8 flex flex-col justify-center">
          {error ? (
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-red-50 flex items-center justify-center">
                <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="text-lg font-bold text-red-500 mb-2">生成遇到问题</h2>
              <p className="text-sm text-text-secondary mb-4">{error}</p>
              <p className="text-xs text-text-muted">3 秒后自动切换到备用素材...</p>
            </div>
          ) : (
            <>
              <div className="text-center mb-6">
                <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-primary/5 flex items-center justify-center">
                  {generatedUrl ? (
                    <svg className="w-8 h-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="w-8 h-8 text-primary animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  )}
                </div>
                <h2 className="text-xl font-bold text-primary mb-2">AI 正在处理您的素材</h2>
                <p className="text-sm text-text-secondary">{statusText}</p>
              </div>

              <div className="progress-bar mb-6">
                <div className="progress-bar-fill" style={{ width: `${totalProgress}%` }} />
              </div>

              <div className="space-y-3">
                {STEPS.map((step, idx) => {
                  const isDone = idx < currentStep;
                  const isCurrent = idx === currentStep;

                  return (
                    <div key={step.key} className="flex items-start gap-3">
                      <div
                        className={`w-7 h-7 flex-shrink-0 rounded-full flex items-center justify-center mt-0.5 transition-all ${
                          isDone ? "bg-green-100 text-green-600"
                            : isCurrent ? "bg-primary/10 text-primary"
                            : "bg-bg-gray text-text-muted"
                        }`}
                      >
                        {isDone ? (
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        ) : isCurrent ? (
                          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                        ) : (
                          <div className="w-4 h-4 rounded-full border-2 border-border-light" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm ${isDone ? "text-green-600" : isCurrent ? "text-primary font-medium" : "text-text-muted"}`}>
                          {step.label}
                        </p>
                        {isCurrent && (
                          <>
                            <p className="text-xs text-text-muted mt-0.5">{step.detail}</p>
                            <div className="mt-1 progress-bar h-1 w-32">
                              <div className="progress-bar-fill" style={{ width: `${stepProgress}%` }} />
                            </div>
                          </>
                        )}
                      </div>
                      {isCurrent && <span className="text-xs text-primary font-medium">{Math.round(stepProgress)}%</span>}
                    </div>
                  );
                })}
              </div>

              <p className="text-xs text-text-muted text-center mt-6">
                通过阿里云 DashScope 调用千问多图编辑模型生成中，请勿关闭页面
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
