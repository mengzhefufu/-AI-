"use client";

import { useState, useRef } from "react";
import { useStore } from "@/lib/store";

export default function VideoSection() {
  const { data, dispatch } = useStore();
  const { videoConfig, videoUrl, sceneImages, productInfo } = data;
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("");
  const modelInputRef = useRef<HTMLInputElement>(null);
  const heroImage = sceneImages.length > 0 ? sceneImages[0] : null;

  const handleModelImageUpload = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      dispatch({
        type: "SET_VIDEO_CONFIG",
        payload: { modelImage: e.target?.result as string },
      });
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveModelImage = () => {
    dispatch({ type: "SET_VIDEO_CONFIG", payload: { modelImage: null } });
    if (modelInputRef.current) modelInputRef.current.value = "";
  };

  const handleGenerateVideo = async () => {
    if (!heroImage) return;
    setGenerating(true);
    setProgress(0);
    setStatusText("正在提交视频生成任务...");

    try {
      // Step 1: Submit task
      const submitRes = await fetch("/api/generate-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          heroImageUrl: heroImage.url,
          fabricMaterial: productInfo.fabricMaterial || "100%长绒棉",
          yarnDensity: productInfo.yarnDensity || "60S",
          style: productInfo.creativeOptions?.style || "轻奢典雅",
          patternDesc: productInfo.patternImage ? "花卉水彩印花" : null,
          modelDesc: videoConfig.modelImage ? "时尚模特卧室展示" : null,
          referenceVideoDesc: videoConfig.referenceVideoDesc || null,
        }),
      });

      if (!submitRes.ok) {
        const err = await submitRes.json();
        throw new Error(err.error || "提交任务失败");
      }

      const { taskId } = await submitRes.json();
      if (!taskId) throw new Error("未获取到任务 ID");

      setStatusText("任务已提交，正在生成视频...");

      // Step 2: Poll until complete
      const startTime = Date.now();
      const maxWait = 360000; // 6 minutes max

      const poll = async (): Promise<string> => {
        const elapsed = Date.now() - startTime;
        if (elapsed > maxWait) throw new Error("视频生成超时，请稍后重试");

        // Simulate progress bar (0-90% based on elapsed time, 90% max until success)
        const fakeProgress = Math.min(90, Math.round((elapsed / 180000) * 90));
        setProgress(fakeProgress);

        const pollRes = await fetch(`/api/generate-video?taskId=${taskId}`);
        const pollData = await pollRes.json();

        if (pollData.status === "SUCCEEDED") {
          setProgress(100);
          return pollData.videoUrl;
        }

        if (pollData.status === "FAILED") {
          throw new Error(pollData.message || "视频生成失败");
        }

        setStatusText(`视频生成中... ${Math.round(elapsed / 1000)}s`);
        await new Promise((r) => setTimeout(r, 5000));
        return poll();
      };

      const resultUrl = await poll();
      dispatch({ type: "SET_VIDEO_URL", payload: resultUrl });
      setStatusText("视频生成完成！");
    } catch (err: unknown) {
        const error = err as Error;
      console.error("Video generation failed:", err);
      setStatusText(`生成失败: ${error.message}`);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-primary flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          短视频生成
        </h2>
        {heroImage && (
          <span className="text-xs text-green-600 font-medium">已自动选择头图</span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Config & Uploads */}
        <div className="space-y-4">
          {/* Hero image preview (auto-selected) */}
          {heroImage && (
            <div>
              <label className="label-text">生成头图（自动选用）</label>
              <div className="relative rounded-lg overflow-hidden aspect-video bg-bg-gray border-2 border-accent">
                <img src={heroImage.url} alt="头图" className="w-full h-full object-cover" />
                <div className="absolute top-2 left-2 bg-accent text-white text-[10px] px-2 py-0.5 rounded-full">
                  视频首帧
                </div>
              </div>
            </div>
          )}

          {/* Model image upload */}
          <div>
            <label className="label-text">模特图参考（可选）</label>
            {videoConfig.modelImage ? (
              <div className="relative group rounded-lg overflow-hidden border border-border-light">
                <img
                  src={videoConfig.modelImage}
                  alt="模特图"
                  className="w-full h-28 object-cover"
                />
                <button
                  onClick={handleRemoveModelImage}
                  className="absolute top-1 right-1 w-5 h-5 bg-white/90 rounded-full flex items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <svg className="w-3 h-3 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ) : (
              <div
                className="border-2 border-dashed border-border-light rounded-lg py-8 px-4 text-center cursor-pointer hover:border-accent hover:bg-bg-beige transition-all"
                onClick={() => modelInputRef.current?.click()}
              >
                <input
                  ref={modelInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleModelImageUpload(file);
                  }}
                />
                <svg className="w-6 h-6 text-text-muted mx-auto mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                <p className="text-xs text-text-muted">上传模特展示图</p>
              </div>
            )}
          </div>

          {/* Reference video style */}
          <div>
            <label className="label-text">模仿爆款视频风格</label>
            <textarea
              className="input-field text-xs h-20 resize-none"
              placeholder="描述你想模仿的爆款视频风格，例如：小红书爆款好物分享、抖音快节奏卡点、ins风慢镜头特写..."
              value={videoConfig.referenceVideoDesc}
              onChange={(e) =>
                dispatch({
                  type: "SET_VIDEO_CONFIG",
                  payload: { referenceVideoDesc: e.target.value },
                })
              }
            />
          </div>

          {/* Generate button */}
          <button
            className="btn-primary w-full flex items-center justify-center gap-2"
            disabled={!heroImage || generating}
            onClick={handleGenerateVideo}
          >
            {generating ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                生成中...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                {videoUrl ? "重新生成视频" : "生成 5s 短视频"}
              </>
            )}
          </button>

          {/* Progress bar */}
          {generating && (
            <div className="space-y-2">
              <div className="progress-bar">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-xs text-text-muted text-center">{statusText}</p>
            </div>
          )}

          {!generating && statusText && !statusText.includes("失败") && (
            <p className="text-xs text-green-600 text-center font-medium">{statusText}</p>
          )}
          {!generating && statusText && statusText.includes("失败") && (
            <p className="text-xs text-red-500 text-center font-medium">{statusText}</p>
          )}

          <p className="text-xs text-text-muted text-center">
            基于头图 + 印花图 + 参考素材，通过万相 wanx2.1-i2v-turbo 生成 5s 短视频
          </p>
        </div>

        {/* Right: Video player */}
        <div className="lg:col-span-2">
          {videoUrl ? (
            <div className="space-y-4">
              <div className="relative rounded-xl overflow-hidden bg-black">
                <video
                  controls
                  className="w-full aspect-video"
                  src={videoUrl}
                  poster={heroImage?.url}
                >
                  您的浏览器不支持视频播放
                </video>
              </div>
              <button
                className="btn-accent w-full flex items-center justify-center gap-2"
                onClick={() => window.open(videoUrl, "_blank")}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                下载 / 查看视频
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-text-muted bg-bg-beige rounded-xl">
              <svg className="w-16 h-16 mb-4 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              {generating ? (
                <>
                  <p className="text-sm font-medium text-primary mb-3">正在生成视频...</p>
                  <div className="w-64 progress-bar">
                    <div
                      className="progress-bar-fill"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-xs mt-2">{statusText}</p>
                </>
              ) : heroImage ? (
                <>
                  <p className="text-sm">上传模特图和模仿爆款视频描述后，点击生成</p>
                  <p className="text-xs mt-1">头图已自动选用，生成约需 2-5 分钟</p>
                </>
              ) : (
                <>
                  <p className="text-sm">请先在头图生成模块生成场景图</p>
                  <p className="text-xs mt-1">头图将自动作为视频首帧</p>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
