export type ProductCategory = "床品" | "窗帘" | "抱枕" | "地垫";
export type ProductStyle = "轻奢" | "极简" | "日式" | "民宿";
export type Platform = "淘宝" | "京东" | "亚马逊";
export type DetailTemplate = "标准版" | "简约版" | "营销版";
export type VideoDuration = 5 | 15 | 20 | 30;
export type MusicStyle = "轻奢" | "温馨" | "时尚";
export type TransitionSpeed = "慢速" | "标准" | "快速";
export type ExportFormat = "JPG" | "PNG" | "WebP";
export type TextFormat = "TXT" | "Markdown";
export type AppState = "upload" | "generating" | "result";
export type DetailModuleType = "header" | "selling-points" | "params-table" | "detail-images" | "after-sales" | "promotion" | "recommendation";

// Creative direction presets
export type ScenePreset = "轻奢主卧" | "极简次卧" | "日式民宿";
export type CompositionPreset = "居中平铺" | "斜角透视" | "近景特写";
export type LightingPreset = "柔窗侧光" | "暖灯氛围" | "晨光洒入";
export type StylePreset = "轻奢典雅" | "极简现代" | "自然质朴";

export interface CreativeOptions {
  scene: ScenePreset;
  composition: CompositionPreset;
  lighting: LightingPreset;
  style: StylePreset;
}

// Preset definition for the form UI
export interface PresetOption<T = string> {
  value: T;
  label: string;
  desc: string;
  icon: string; // emoji or svg identifier
}

export interface ProductInfo {
  name: string;
  category: ProductCategory | "";
  style: ProductStyle | "";
  fabricMaterial: string;
  yarnDensity: string;
  craftStandard: string;
  safetyLevel: string;
  originalImage: string | null;
  patternImage: string | null;
  creativeOptions: CreativeOptions;
}

export interface SceneImage {
  id: string;
  url: string;
  style: string;
  label: string;
  selected: boolean;
}

export interface DetailImageItem {
  id: string;
  url: string;
  title: string;
  subtitle: string;
  features: string[];
  placeholder?: boolean;
}

export interface CopyText {
  title: string;
  description: string;
  keywords: string[];
}

export interface PlatformCopy {
  淘宝: CopyText;
  京东: CopyText;
  亚马逊: CopyText;
}

export interface SubtitleItem {
  id: string;
  text: string;
  startTime: number;
  endTime: number;
}

export interface VideoConfig {
  duration: VideoDuration;
  musicStyle: MusicStyle;
  transitionSpeed: TransitionSpeed;
  selectedImages: string[];
  subtitles: SubtitleItem[];
  modelImage: string | null;
  referenceVideoDesc: string;
}

export interface DetailModule {
  id: string;
  type: DetailModuleType;
  title: string;
  content: string;
  image?: string;
}

export interface DetailPageConfig {
  template: DetailTemplate;
  platform: Platform;
  modules: DetailModule[];
}

export interface ExportConfig {
  platform: Platform;
  imageFormat: ExportFormat;
  textFormat: TextFormat;
  includeCopy: boolean;
  includeDetail: boolean;
  includeVideo: boolean;
  cropX: number;
  cropY: number;
  cropWidth: number;
  cropHeight: number;
}

export interface HistoryRecord {
  id: string;
  productName: string;
  category: string;
  thumbnail: string;
  platform: Platform;
  createdAt: string;
  sceneImages: SceneImage[];
  copy: PlatformCopy;
  detailConfig: DetailPageConfig;
  videoUrl: string | null;
}

export interface GenerationProgress {
  sceneImages: boolean;
  copy: boolean;
  detailPage: boolean;
  video: boolean;
}

export interface AppData {
  state: AppState;
  productInfo: ProductInfo;
  sceneImages: SceneImage[];
  detailImages: DetailImageItem[];
  platformCopy: PlatformCopy;
  detailConfig: DetailPageConfig;
  videoConfig: VideoConfig;
  videoUrl: string | null;
  exportConfig: ExportConfig;
  progress: GenerationProgress;
  history: HistoryRecord[];
}
