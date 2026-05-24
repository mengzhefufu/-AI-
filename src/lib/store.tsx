"use client";

import React, { createContext, useContext, useReducer, type Dispatch } from "react";
import type { AppData, ProductInfo, SceneImage, DetailImageItem, PlatformCopy, DetailPageConfig, VideoConfig, ExportConfig, HistoryRecord, Platform } from "./types";
import { PLATFORM_COPY, DETAIL_MODULES, DEFAULT_SUBTITLES } from "./mockData";

const initialProductInfo: ProductInfo = {
  name: "",
  category: "",
  style: "",
  fabricMaterial: "",
  yarnDensity: "",
  craftStandard: "",
  safetyLevel: "",
  originalImage: null,
  patternImage: null,
  creativeOptions: {
    scene: "轻奢主卧",
    composition: "居中平铺",
    lighting: "柔窗侧光",
    style: "轻奢典雅",
  },
};

const initialPlatformCopy: PlatformCopy = {
  淘宝: { title: "", description: "", keywords: [] },
  京东: { title: "", description: "", keywords: [] },
  亚马逊: { title: "", description: "", keywords: [] },
};

const initialDetailConfig: DetailPageConfig = {
  template: "标准版",
  platform: "淘宝",
  modules: DETAIL_MODULES["标准版"],
};

const initialExportConfig: ExportConfig = {
  platform: "淘宝",
  imageFormat: "JPG",
  textFormat: "TXT",
  includeCopy: true,
  includeDetail: true,
  includeVideo: false,
  cropX: 0,
  cropY: 0,
  cropWidth: 800,
  cropHeight: 800,
};

const initialVideoConfig: VideoConfig = {
  duration: 5,
  musicStyle: "轻奢",
  transitionSpeed: "标准",
  selectedImages: [],
  subtitles: DEFAULT_SUBTITLES,
  modelImage: null,
  referenceVideoDesc: "",
};

const initialState: AppData = {
  state: "upload",
  productInfo: initialProductInfo,
  sceneImages: [],
  detailImages: [],
  platformCopy: initialPlatformCopy,
  detailConfig: initialDetailConfig,
  videoConfig: initialVideoConfig,
  videoUrl: null,
  exportConfig: initialExportConfig,
  progress: { sceneImages: false, copy: false, detailPage: false, video: false },
  history: [],
};

type Action =
  | { type: "SET_STATE"; payload: AppData["state"] }
  | { type: "SET_PRODUCT_INFO"; payload: Partial<ProductInfo> }
  | { type: "SET_SCENE_IMAGES"; payload: SceneImage[] }
  | { type: "SET_DETAIL_IMAGES"; payload: DetailImageItem[] }
  | { type: "TOGGLE_SCENE_IMAGE"; payload: string }
  | { type: "SET_PLATFORM_COPY"; payload: PlatformCopy }
  | { type: "UPDATE_COPY"; payload: { platform: Platform; field: "title" | "description"; value: string } }
  | { type: "SET_DETAIL_TEMPLATE"; payload: DetailPageConfig["template"] }
  | { type: "SET_DETAIL_PLATFORM"; payload: Platform }
  | { type: "REORDER_DETAIL_MODULES"; payload: DetailPageConfig["modules"] }
  | { type: "SET_VIDEO_URL"; payload: string | null }
  | { type: "SET_VIDEO_CONFIG"; payload: Partial<VideoConfig> }
  | { type: "SET_SUBTITLES"; payload: VideoConfig["subtitles"] }
  | { type: "SET_EXPORT_CONFIG"; payload: Partial<ExportConfig> }
  | { type: "SET_PROGRESS"; payload: Partial<AppData["progress"]> }
  | { type: "ADD_HISTORY"; payload: HistoryRecord }
  | { type: "DELETE_HISTORY"; payload: string }
  | { type: "CLEAR_HISTORY" }
  | { type: "RESET" };

function reducer(state: AppData, action: Action): AppData {
  switch (action.type) {
    case "SET_STATE":
      return { ...state, state: action.payload };
    case "SET_PRODUCT_INFO":
      return { ...state, productInfo: { ...state.productInfo, ...action.payload } };
    case "SET_SCENE_IMAGES":
      return { ...state, sceneImages: action.payload };
    case "SET_DETAIL_IMAGES":
      return { ...state, detailImages: action.payload };
    case "TOGGLE_SCENE_IMAGE":
      return {
        ...state,
        sceneImages: state.sceneImages.map((img) =>
          img.id === action.payload ? { ...img, selected: !img.selected } : img
        ),
      };
    case "SET_PLATFORM_COPY":
      return { ...state, platformCopy: action.payload };
    case "UPDATE_COPY":
      return {
        ...state,
        platformCopy: {
          ...state.platformCopy,
          [action.payload.platform]: {
            ...state.platformCopy[action.payload.platform],
            [action.payload.field]: action.payload.value,
          },
        },
      };
    case "SET_DETAIL_TEMPLATE":
      return {
        ...state,
        detailConfig: {
          ...state.detailConfig,
          template: action.payload,
          modules: DETAIL_MODULES[action.payload],
        },
      };
    case "SET_DETAIL_PLATFORM":
      return {
        ...state,
        detailConfig: { ...state.detailConfig, platform: action.payload },
      };
    case "REORDER_DETAIL_MODULES":
      return {
        ...state,
        detailConfig: { ...state.detailConfig, modules: action.payload },
      };
    case "SET_VIDEO_URL":
      return { ...state, videoUrl: action.payload };
    case "SET_VIDEO_CONFIG":
      return { ...state, videoConfig: { ...state.videoConfig, ...action.payload } };
    case "SET_SUBTITLES":
      return { ...state, videoConfig: { ...state.videoConfig, subtitles: action.payload } };
    case "SET_EXPORT_CONFIG":
      return { ...state, exportConfig: { ...state.exportConfig, ...action.payload } };
    case "SET_PROGRESS":
      return { ...state, progress: { ...state.progress, ...action.payload } };
    case "ADD_HISTORY":
      return { ...state, history: [action.payload, ...state.history].slice(0, 20) };
    case "DELETE_HISTORY":
      return { ...state, history: state.history.filter((h) => h.id !== action.payload) };
    case "CLEAR_HISTORY":
      return { ...state, history: [] };
    case "RESET":
      return {
        ...initialState,
        history: state.history,
        videoConfig: { ...initialVideoConfig, subtitles: DEFAULT_SUBTITLES.map(s => ({...s})) },
      };
    default:
      return state;
  }
}

interface StoreContextType {
  data: AppData;
  dispatch: Dispatch<Action>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, dispatch] = useReducer(reducer, initialState);
  return <StoreContext.Provider value={{ data, dispatch }}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
