import { NextRequest, NextResponse } from "next/server";

const DASHSCOPE_API_KEY = process.env.DASHSCOPE_API_KEY;
const DASHSCOPE_BASE = "https://dashscope.aliyuncs.com/api/v1";

// GET: poll task status
export async function GET(req: NextRequest) {
  try {
    const taskId = req.nextUrl.searchParams.get("taskId");
    if (!taskId) {
      return NextResponse.json({ error: "缺少 taskId" }, { status: 400 });
    }

    const res = await fetch(`${DASHSCOPE_BASE}/tasks/${taskId}`, {
      headers: { Authorization: `Bearer ${DASHSCOPE_API_KEY}` },
    });

    if (!res.ok) {
      return NextResponse.json(
        { status: "PENDING" as const }
      );
    }

    const data = await res.json();
    const status = data.output?.task_status;
    console.log(`GET task ${taskId}: status=${status}`);

    if (status === "SUCCEEDED") {
      const videoUrl =
        data.output?.video_url ||
        data.output?.results?.video_url ||
        data.output?.video;
      return NextResponse.json({ status: "SUCCEEDED" as const, videoUrl });
    }

    if (status === "FAILED") {
      console.error(`任务失败: ${taskId}, message:`, data.output?.message);
      return NextResponse.json({
        status: "FAILED" as const,
        message: data.output?.message || "视频生成失败",
      });
    }

    return NextResponse.json({ status: status || "PENDING" as const });
  } catch (error: unknown) {
    console.error("GET task status error:", error);
    return NextResponse.json({ status: "PENDING" as const });
  }
}

// POST: submit async task
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      heroImageUrl,
      fabricMaterial,
      yarnDensity,
      style,
      patternDesc,
      modelDesc,
      referenceVideoDesc,
    } = body;

    const mat = fabricMaterial || "100%长绒棉";
    const yarn = yarnDensity || "60S高支高密";
    const styleName = style || "轻奢典雅";

    const parts: string[] = [];
    parts.push(`电商短视频，展示${styleName}风格的床品四件套，面料为${mat}、${yarn}`);

    if (patternDesc) {
      parts.push(`床品印花图案为${patternDesc}`);
    }

    if (modelDesc) {
      parts.push(`参考模特展示风格：${modelDesc}`);
    }

    if (referenceVideoDesc) {
      parts.push(`视频风格参考：${referenceVideoDesc}`);
    }

    parts.push("镜头从床品整体缓慢推进到面料细节，展现印花纹理和光泽质感，柔和光影变化，高端电商画册质感，5秒时长，无水印无logo");

    const videoPrompt = parts.join("。");

    console.log("提交 wanx2.1-i2v-turbo 异步任务...");
    console.log("Prompt:", videoPrompt);

    const res = await fetch(
      `${DASHSCOPE_BASE}/services/aigc/video-generation/video-synthesis`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${DASHSCOPE_API_KEY}`,
          "Content-Type": "application/json",
          "X-DashScope-Async": "enable",
        },
        body: JSON.stringify({
          model: "wanx2.1-i2v-turbo",
          input: {
            prompt: videoPrompt,
            img_url: heroImageUrl,
          },
          parameters: {
            duration: 5,
            size: "1280*720",
          },
        }),
      }
    );

    if (!res.ok) {
      const err = await res.text();
      console.error("提交任务失败:", err);
      throw new Error(`提交任务失败 (${res.status}): ${err}`);
    }

    const data = await res.json();
    console.log("Task submission:", JSON.stringify(data).slice(0, 300));

    const taskId = data.output?.task_id;
    if (!taskId) {
      console.error("未获取到 task_id:", JSON.stringify(data));
      throw new Error("未获取到任务 ID");
    }

    console.log(`任务已提交，task_id: ${taskId}`);
    return NextResponse.json({ taskId });

  } catch (err: unknown) {
    const error = err as Error;
    console.error("Video generation error:", error);
    return NextResponse.json(
      { error: error.message || "视频生成失败" },
      { status: 500 }
    );
  }
}
