import { NextRequest, NextResponse } from "next/server";

const DASHSCOPE_API_KEY = process.env.DASHSCOPE_API_KEY;
const DASHSCOPE_BASE = "https://dashscope.aliyuncs.com/api/v1";

// Reference template images — close-up fabric shots used as layout templates
const REFERENCE_TEMPLATES = [
  "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=600&h=800&fit=crop",
  "https://images.unsplash.com/photo-1584100936595-c0654b55a2e6?w=600&h=800&fit=crop",
  "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&h=800&fit=crop",
];

async function urlToBase64(url: string): Promise<string> {
  const res = await fetch(url);
  const buffer = Buffer.from(await res.arrayBuffer());
  const contentType = res.headers.get("content-type") || "image/jpeg";
  return `data:${contentType};base64,${buffer.toString("base64")}`;
}

function parseBase64(patternImage: string): string {
  if (patternImage.startsWith("data:")) return patternImage;
  return `data:image/png;base64,${patternImage}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      patternImage,
      fabricMaterial,
      yarnDensity,
      craftStandard,
      safetyLevel,
      style,
    } = body;

    const mat = fabricMaterial || "100%长绒棉";
    const yarn = yarnDensity || "60S高支高密";
    const craft = craftStandard || "贡缎工艺";
    const safety = safetyLevel || "A类婴童级";
    const styleName = style || "轻奢典雅";

    // Pick a reference template (rotate to get variety on re-generations)
    const templateIdx = Math.floor(Math.random() * REFERENCE_TEMPLATES.length);
    const referenceUrl = REFERENCE_TEMPLATES[templateIdx];

    console.log("Downloading reference template:", referenceUrl);
    const referenceBase64 = await urlToBase64(referenceUrl);

    // Parse user's pattern image
    const patternBase64 = patternImage
      ? parseBase64(patternImage)
      : null;

    console.log("Pattern source:", patternImage ? "用户上传" : "无印花图，仅文描");

    // Build prompt: replace fabric in reference with user's pattern
    const analysisPrompt = patternBase64
      ? `将图1中床上用品的面料替换为图2的印花图案。花型、配色、色调与图2完全一致，印花随面料褶皱产生自然光影。保持图1的构图、拍摄角度和整体氛围不变。在画面留白处叠加产品功能分析标注，用优雅细线框和简约图标标注：1）面料：${mat}；2）纱支：${yarn}；3）工艺：${craft}；4）安全等级：${safety}；5）风格：${styleName}。标注文字为白色，排版精致有设计感，类似高端品牌的产品分析页。无水印无logo。`
      : `在此床品特写图基础上，生成一张专业的电商详情页产品功能分析图。在画面留白处叠加产品功能标注，用优雅细线框和简约图标标注：1）面料：${mat}；2）纱支：${yarn}；3）工艺：${craft}；4）安全等级：${safety}；5）风格：${styleName}。标注文字为白色，排版精致有设计感，类似高端品牌的产品分析页。保持原图床品场景完整可见。无水印无logo。`;

    console.log("调用 qwen-image-edit-max 生成分析图...");
    console.log("Prompt length:", analysisPrompt.length);

    // Build content array
    const content: Array<{ image: string } | { text: string }> = [
      { image: referenceBase64 },
    ];
    if (patternBase64) {
      content.push({ image: patternBase64 });
    }
    content.push({ text: analysisPrompt });

    const res = await fetch(
      `${DASHSCOPE_BASE}/services/aigc/multimodal-generation/generation`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${DASHSCOPE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "qwen-image-edit-max",
          input: {
            messages: [
              {
                role: "user",
                content,
              },
            ],
          },
          parameters: {
            n: 1,
            size: "1024*1024",
            watermark: false,
            prompt_extend: false,
            negative_prompt: "面料保持素色未替换为印花，印花与图2不一致，配色偏离原图，花型大小不同，构图改变，文字模糊不清，排版混乱，遮挡床品主体，低端廉价感",
          },
        }),
      }
    );

    if (!res.ok) {
      const err = await res.text();
      console.error("分析图生成失败:", err);
      throw new Error(`分析图生成失败 (${res.status}): ${err}`);
    }

    const data = await res.json();
    const imageUrl =
      data.output?.choices?.[0]?.message?.content?.[0]?.image;

    if (!imageUrl) {
      console.error(
        "Unexpected response:",
        JSON.stringify(data).slice(0, 1000)
      );
      throw new Error("未获取到分析图 URL");
    }

    console.log("分析图生成成功:", imageUrl.slice(0, 120) + "...");
    return NextResponse.json({ imageUrl });

  } catch (err: unknown) {
    const error = err as Error;
    console.error("Analysis generation error:", error);
    return NextResponse.json(
      { error: error.message || "分析图生成失败" },
      { status: 500 }
    );
  }
}
