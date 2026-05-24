"use client";

import { useStore } from "@/lib/store";
import type { ProductCategory, ScenePreset, CompositionPreset, LightingPreset, StylePreset } from "@/lib/types";

const CATEGORIES: { value: ProductCategory; label: string }[] = [
  { value: "床品", label: "床品" },
  { value: "窗帘", label: "窗帘" },
  { value: "抱枕", label: "抱枕" },
  { value: "地垫", label: "地垫" },
];

const SCENE_PRESETS: { value: ScenePreset; label: string; desc: string }[] = [
  { value: "轻奢主卧", label: "轻奢主卧", desc: "天鹅绒床头 · 水晶台灯 · 落地窗帘 · 暖金色调" },
  { value: "极简次卧", label: "极简次卧", desc: "白墙浅橡木地板 · 陶瓷花瓶 · 纯白纱帘 · 自然日光" },
  { value: "日式民宿", label: "日式民宿", desc: "实木地台床 · 纸质吊灯 · 榻榻米 · 柔和晨光" },
];

const COMPOSITION_PRESETS: { value: CompositionPreset; label: string; desc: string }[] = [
  { value: "居中平铺", label: "居中平铺", desc: "相机正对床铺 · 被套平整展开 · 枕套整齐排列" },
  { value: "斜角透视", label: "斜角透视", desc: "45度角俯拍 · 展现床品垂坠感与空间层次" },
  { value: "近景特写", label: "近景特写", desc: "聚焦枕套和被套局部 · 突出面料纹理与印花细节" },
];

const LIGHTING_PRESETS: { value: LightingPreset; label: string; desc: string }[] = [
  { value: "柔窗侧光", label: "柔窗侧光", desc: "侧面窗户自然光 · 面料褶皱呈现立体光影" },
  { value: "暖灯氛围", label: "暖灯氛围", desc: "台灯暖黄光为主 · 营造温馨舒适的就寝氛围" },
  { value: "晨光洒入", label: "晨光洒入", desc: "清晨日光从窗户斜射 · 明亮清新通透" },
];

const STYLE_PRESETS: { value: StylePreset; label: string; desc: string }[] = [
  { value: "轻奢典雅", label: "轻奢典雅", desc: "金色点缀 · 高级质感 · 华丽精致" },
  { value: "极简现代", label: "极简现代", desc: "留白美学 · 纯净线条 · 克制优雅" },
  { value: "自然质朴", label: "自然质朴", desc: "棉麻质感 · 原木元素 · 温暖治愈" },
];

interface PresetGroupProps<T extends string> {
  label: string;
  icon: string;
  presets: { value: T; label: string; desc: string }[];
  selected: T;
  onChange: (value: T) => void;
}

function PresetGroup<T extends string>({ label, icon, presets, selected, onChange }: PresetGroupProps<T>) {
  return (
    <div>
      <label className="label-text flex items-center gap-1.5 mb-2">
        <span>{icon}</span>
        {label}
      </label>
      <div className="grid grid-cols-3 gap-2">
        {presets.map((p) => {
          const isSelected = selected === p.value;
          return (
            <button
              key={p.value}
              type="button"
              onClick={() => onChange(p.value)}
              className={`text-left p-3 rounded-xl border-2 transition-all ${
                isSelected
                  ? "border-accent bg-accent/5 shadow-sm"
                  : "border-border-light bg-white hover:border-primary/30 hover:bg-bg-beige"
              }`}
            >
              <span
                className={`text-xs font-semibold block mb-0.5 ${
                  isSelected ? "text-primary" : "text-text-primary"
                }`}
              >
                {p.label}
              </span>
              <span className="text-[10px] text-text-muted leading-relaxed line-clamp-2">
                {p.desc}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function ProductForm() {
  const { data, dispatch } = useStore();
  const { productInfo } = data;
  const co = productInfo.creativeOptions;

  const isFormValid = productInfo.patternImage && productInfo.category;

  const updateField = (field: string, value: string) => {
    dispatch({ type: "SET_PRODUCT_INFO", payload: { [field]: value } });
  };

  const updateCreative = (field: string, value: string) => {
    dispatch({
      type: "SET_PRODUCT_INFO",
      payload: {
        creativeOptions: { ...co, [field]: value },
      },
    });
  };

  return (
    <div className="space-y-5">
      <h2 className="text-lg font-semibold text-primary flex items-center gap-2">
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
        </svg>
        创意方向
      </h2>

      <div className="space-y-5">
        {/* Category */}
        <div>
          <label className="label-text">产品品类</label>
          <div className="relative">
            <select
              className="select-field"
              value={productInfo.category}
              onChange={(e) => updateField("category", e.target.value)}
            >
              <option value="">请选择品类</option>
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
            <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>

        {/* Scene */}
        <PresetGroup
          label="场景设定"
          icon="🛏️"
          presets={SCENE_PRESETS}
          selected={co.scene}
          onChange={(v) => updateCreative("scene", v)}
        />

        {/* Composition */}
        <PresetGroup
          label="构图方式"
          icon="📐"
          presets={COMPOSITION_PRESETS}
          selected={co.composition}
          onChange={(v) => updateCreative("composition", v)}
        />

        {/* Lighting */}
        <PresetGroup
          label="光影氛围"
          icon="💡"
          presets={LIGHTING_PRESETS}
          selected={co.lighting}
          onChange={(v) => updateCreative("lighting", v)}
        />

        {/* Style */}
        <PresetGroup
          label="视觉风格"
          icon="🎨"
          presets={STYLE_PRESETS}
          selected={co.style}
          onChange={(v) => updateCreative("style", v)}
        />
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-3 pt-2">
        <button
          className="btn-primary flex-1 flex items-center justify-center gap-2"
          disabled={!isFormValid}
          onClick={() => dispatch({ type: "SET_STATE", payload: "generating" })}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          开始生成
        </button>
        <button
          className="btn-outline"
          onClick={() =>
            dispatch({
              type: "SET_PRODUCT_INFO",
              payload: {
                name: "",
                category: "",
                fabricMaterial: "",
                yarnDensity: "",
                craftStandard: "",
                safetyLevel: "",
                originalImage: null,
                creativeOptions: {
                  scene: "轻奢主卧",
                  composition: "居中平铺",
                  lighting: "柔窗侧光",
                  style: "轻奢典雅",
                },
              },
            })
          }
        >
          重置
        </button>
      </div>
      {!isFormValid && (
        <p className="text-xs text-text-muted text-center">
          请上传印花图案并选择品类和创意方向后开始生成
        </p>
      )}
    </div>
  );
}
