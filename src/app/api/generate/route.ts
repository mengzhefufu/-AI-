import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const DASHSCOPE_API_KEY = process.env.DASHSCOPE_API_KEY;
const DASHSCOPE_BASE = "https://dashscope.aliyuncs.com/api/v1";

// Prompt mappings for each creative preset
const SCENE_PROMPTS: Record<string, string> = {
  轻奢主卧:
    "轻奢风格主卧，天鹅绒床头板，床头柜上水晶台灯散发暖光，落地米色窗帘，暖金色调氛围",
  极简次卧:
    "极简北欧风格次卧，白色墙面，浅橡木地板，白色床头柜上简约陶瓷花瓶，纯白纱帘，自然日光充盈",
  日式民宿:
    "日式侘寂风民宿卧室，浅色实木地台床，纸质吊灯，矮床头柜上摆放陶瓷茶具，柔和的晨光透过障子纸窗洒入",
};

const COMPOSITION_PROMPTS: Record<string, string> = {
  居中平铺:
    "相机正对床铺居中构图，被套平整展开覆盖床面，两只枕套整齐排列于床头，画面左右对称",
  斜角透视:
    "45度角俯拍透视构图，从床尾上方拍摄，展现床品从床头到床尾的垂坠感和空间层次，画面有纵深感",
  近景特写:
    "近距离特写构图，聚焦于枕套和被套上半部分，突出面料纹理、印花细节和织物光泽，浅景深虚化背景",
};

const LIGHTING_PROMPTS: Record<string, string> = {
  柔窗侧光:
    "柔和的窗光从侧面照入，在面料褶皱处形成自然的高光与阴影过渡，立体感强",
  暖灯氛围:
    "台灯暖黄色光芒为主光源，营造温馨舒适的入睡氛围，光影柔和温暖",
  晨光洒入:
    "清晨明亮的日光从窗户斜射入室，光线通透清新，在被套上形成清晰的光影交界",
};

const STYLE_PROMPTS: Record<string, string> = {
  轻奢典雅:
    "轻奢典雅风格，金色点缀细节，高级质感面料光泽，华丽精致的酒店式美学",
  极简现代:
    "极简现代风格，大面积留白美学，纯净线条，克制优雅，无多余装饰",
  自然质朴:
    "自然质朴风格，棉麻混纺质感，原木元素点缀，温暖治愈手作感",
};

function toBase64DataUrl(filePath: string, mimeType: string): string {
  const buffer = fs.readFileSync(filePath);
  return `data:${mimeType};base64,${buffer.toString("base64")}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { fabricMaterial, yarnDensity, creativeOptions, patternImage } = body;

    const materialDesc = fabricMaterial || "100%长绒棉";
    const yarnDesc = yarnDensity || "60S高支高密";

    // Only style preset affects the bedding fabric; scene/composition/lighting
    // describe the room which is already fixed by the base image.
    const stylePrompt =
      STYLE_PROMPTS[creativeOptions?.style] || STYLE_PROMPTS["轻奢典雅"];

    // Build promo text (≤6 chars) from style + material
    const styleShort: Record<string, string> = {
      轻奢典雅: "轻奢", 极简现代: "极简", 自然质朴: "自然",
    };
    const materialShort = materialDesc.includes("长绒棉") ? "长绒棉"
      : materialDesc.includes("棉麻") ? "棉麻"
      : materialDesc.includes("天丝") ? "天丝"
      : materialDesc.slice(0, 4);
    const promoText = `${styleShort[creativeOptions?.style] || "高端"}${materialShort}`.slice(0, 6);

    // Read base scene image
    const publicDir = path.join(process.cwd(), "public");
    const baseImageUrl = toBase64DataUrl(
      path.join(publicDir, "base-scene.jpg"),
      "image/jpeg"
    );

    // Use uploaded pattern image if provided, otherwise fall back to default file
    const patternImageUrl = patternImage
      ? (() => {
          // Accept both raw base64 and data URL format
          if (patternImage.startsWith("data:")) return patternImage;
          return `data:image/png;base64,${patternImage}`;
        })()
      : toBase64DataUrl(
          path.join(publicDir, "pattern-print.png"),
          "image/png"
        );

    console.log("Pattern source:", patternImage ? "用户上传" : "默认文件");

    // Edit prompt: ONLY modify bedding fabric, preserve EVERYTHING else
    // Scene/composition/lighting presets describe the room and are excluded —
    // the base image already provides the fixed room structure.
    const editPrompt = `将图1中被套和两个枕套的素色面料替换为图2的印花图案。花纹、配色、色调、花型大小与图2完全一致。印花随面料褶皱产生自然光影变化。在画面空白处（墙壁或床品角落）添加一行白色艺术字体宣传标语"${promoText}"，字体为优雅的手写艺术体或瘦金体风格，笔画纤细流畅，带有艺术签名感，半透明若隐若现，如设计师水印般融入画面，不喧宾夺主。严格保持图1中除被套枕套花色及宣传文字外的所有内容不变，包括房间结构、床架、床头板、床头柜、台灯、窗帘、地板、墙壁——这些元素必须与图1完全一致，不做任何修改。面料：${materialDesc}，${yarnDesc}，缎纹光泽。${stylePrompt}。超写实电商画册品质，无水印无文字`;

    console.log("调用 qwen-image-edit-max 多图编辑...");
    console.log("风格:", creativeOptions?.style);
    console.log("Prompt length:", editPrompt.length);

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
                content: [
                  { image: baseImageUrl },
                  { image: patternImageUrl },
                  { text: editPrompt },
                ],
              },
            ],
          },
          parameters: {
            n: 1,
            size: "1024*1024",
            watermark: false,
            prompt_extend: false,
            negative_prompt: "被套枕套保持素色无花纹，印花图案与图2不一致，印花配色偏离原图，花型大小与原图不同，房间结构改变，家具改变，窗帘改变，床头板改变，台灯改变，地板改变，墙壁改变，床架改变，构图改变，光影改变",
          },
        }),
      }
    );

    if (!res.ok) {
      const err = await res.text();
      console.error("qwen-image-edit-max 调用失败:", err);
      throw new Error(`图片生成失败 (${res.status}): ${err}`);
    }

    const data = await res.json();
    console.log("Response keys:", Object.keys(data.output || {}));

    // Extract image URL from response
    const imageUrl =
      data.output?.choices?.[0]?.message?.content?.[0]?.image;

    if (!imageUrl) {
      console.error(
        "Unexpected response structure:",
        JSON.stringify(data).slice(0, 1000)
      );
      throw new Error("未获取到生成的图片 URL");
    }

    console.log("生成成功:", imageUrl.slice(0, 120) + "...");
    return NextResponse.json({ imageUrl });

  } catch (error: any) {
    console.error("Generation error:", error);
    return NextResponse.json(
      { error: error.message || "生成失败" },
      { status: 500 }
    );
  }
}
