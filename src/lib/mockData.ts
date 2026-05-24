import type { PlatformCopy, SceneImage, DetailModule, SubtitleItem, DetailImageItem } from "./types";

export const SCENE_IMAGES: SceneImage[] = [
  {
    id: "scene-1",
    url: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&h=800&fit=crop",
    style: "轻奢",
    label: "轻奢卧室场景",
    selected: false,
  },
  {
    id: "scene-2",
    url: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600&h=800&fit=crop",
    style: "极简",
    label: "极简客厅场景",
    selected: false,
  },
  {
    id: "scene-3",
    url: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=600&h=800&fit=crop",
    style: "日式",
    label: "日式民宿场景",
    selected: false,
  },
];

export const DETAIL_IMAGES: DetailImageItem[] = [
  {
    id: "detail-1",
    url: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=600&h=800&fit=crop",
    title: "60支长绒棉 · 亲肤裸感",
    subtitle: "精选埃及长绒棉，60S高支高密织造",
    features: ["100%长绒棉", "60S高支", "200×98密度", "贡缎工艺"],
  },
  {
    id: "detail-2",
    url: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e6?w=600&h=800&fit=crop",
    title: "A类婴童级安全标准",
    subtitle: "无荧光剂 · 零甲醛 · 宝宝可啃咬的面料",
    features: ["A类婴童级", "无荧光剂", "零甲醛", "母婴安心"],
  },
  {
    id: "detail-3",
    url: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&h=800&fit=crop",
    title: "进口刺绣工艺",
    subtitle: "精细绣花，针脚细密平整，轻奢质感",
    features: ["进口绣花", "针脚细密", "色泽饱满", "耐洗不掉色"],
  },
  {
    id: "detail-4",
    url: "https://images.unsplash.com/photo-1616627547584-bf28cee262db?w=600&h=800&fit=crop",
    title: "贡缎光泽 · 丝绸触感",
    subtitle: "贡缎织造工艺，面料光泽如丝，垂坠感十足",
    features: ["贡缎织造", "光泽如丝", "垂坠感好", "抗皱免烫"],
  },
  {
    id: "detail-5",
    url: "https://images.unsplash.com/photo-1584589167171-541ce45f1eea?w=600&h=800&fit=crop",
    title: "贴心细节 · 品质生活",
    subtitle: "信封式枕套 + 隐藏式拉链 + 四角绑带固定",
    features: ["信封枕套", "隐藏拉链", "四角绑带", "被芯固定"],
  },
];

export const PLATFORM_COPY: PlatformCopy = {
  淘宝: {
    title: "60支长绒棉四件套 裸睡级质感 A类婴童标准 轻奢刺绣婚庆床品",
    description:
      "【核心卖点】\n★ 60支埃及长绒棉，比普通40支更细腻柔软，裸睡级亲肤体验\n★ A类婴童级安全标准，无荧光剂零甲醛，宝宝可啃咬的面料\n★ 进口绣花工艺，针脚细密平整，轻奢卧室首选\n★ 贡缎织造工艺，面料光泽如丝，垂坠感十足\n★ 信封式枕套设计，正反两用，拆洗方便\n\n【产品参数】\n材质：100%长绒棉 | 纱支：60S | 密度：200×98\n工艺：贡缎 | 安全等级：A类婴童级 | 规格：被套200×230cm/床单245×250cm/枕套48×74cm×2",
    keywords: [
      "60支长绒棉四件套",
      "A类婴童级床品",
      "裸睡级四件套",
      "轻奢刺绣床品",
      "贡缎四件套",
      "婚庆床品套装",
      "高端家纺",
    ],
  },
  京东: {
    title: "【60支长绒棉】轻奢刺绣四件套 A类婴童级 贡缎工艺 裸睡亲肤 全棉床品套装",
    description:
      "【核心卖点】\n★ 60支埃及长绒棉 | 比40支更细腻柔软 | 裸睡级亲肤体验\n★ A类婴童级安全标准 | 无荧光剂零甲醛 | 母婴安心之选\n★ 进口绣花工艺 | 针脚细密平整 | 轻奢卧室首选\n★ 贡缎织造 | 光泽如丝 | 垂坠感十足\n★ 信封式枕套 | 正反两用 | 拆洗方便\n\n【产品参数】\n材质：100%长绒棉 | 纱支：60S | 密度：200×98\n工艺：贡缎 | 安全等级：A类婴童级 | 规格：被套200×230cm/床单245×250cm/枕套48×74cm×2",
    keywords: [
      "60支长绒棉四件套",
      "A类婴童家纺",
      "贡缎四件套",
      "轻奢刺绣床品",
      "高端家纺",
      "京东家纺节",
      "品质床品",
    ],
  },
  亚马逊: {
    title: "60S Long-Staple Cotton Bedding Set, Luxury Embroidered Duvet Cover, A-Class Baby-Safe Standard, Sateen Weave, 4-Piece Home Textile",
    description:
      "【Key Features】\n★ 60S Egyptian Long-Staple Cotton — noticeably softer than standard 40S cotton\n★ A-Class Baby-Safe Certification — zero formaldehyde, no fluorescent agents\n★ Imported Embroidery Craft — fine stitching with elegant lustrous finish\n★ Sateen Weave — silky sheen and excellent drape, comparable to silk\n★ Envelope-Style Pillowcase — reversible design, easy to remove and wash\n\n【Specifications】\nMaterial: 100% Long-Staple Cotton | Yarn Count: 60S | Thread Density: 200×98\nWeave: Sateen | Safety: A-Class | Size: Duvet 200×230cm / Sheet 245×250cm / Pillowcase 48×74cm×2",
    keywords: [
      "long staple cotton bedding",
      "60S cotton duvet cover",
      "luxury bedding set",
      "baby safe bedding",
      "sateen bedding",
      "home textile",
      "embroidered duvet",
    ],
  },
};

export const DETAIL_MODULES: Record<string, DetailModule[]> = {
  标准版: [
    { id: "dm-1", type: "header", title: "头图展示", content: "60支长绒棉轻奢刺绣四件套", image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&h=800&fit=crop" },
    { id: "dm-2", type: "selling-points", title: "核心卖点", content: "60支长绒棉 · 裸睡级质感 · A类婴童级安全标准 · 贡缎工艺 · 轻奢刺绣" },
    { id: "dm-3", type: "params-table", title: "产品参数", content: "材质：100%长绒棉 | 纱支：60S | 密度：200×98 | 工艺：贡缎 | 安全等级：A类" },
    { id: "dm-4", type: "detail-images", title: "产品详情图", content: "5张产品细节图" },
    { id: "dm-5", type: "after-sales", title: "售后服务", content: "7天无理由退换 · 30天质量问题包换 · 终身免费清洗指导" },
  ],
  简约版: [
    { id: "dm-6", type: "header", title: "头图展示", content: "60支长绒棉轻奢刺绣四件套", image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&h=800&fit=crop" },
    { id: "dm-7", type: "selling-points", title: "核心卖点", content: "60支长绒棉 · 裸睡级质感 · A类婴童级安全标准" },
    { id: "dm-8", type: "detail-images", title: "产品详情图", content: "5张产品细节图" },
    { id: "dm-9", type: "after-sales", title: "售后服务", content: "7天无理由退换 · 30天质量问题包换" },
  ],
  营销版: [
    { id: "dm-10", type: "header", title: "头图展示", content: "60支长绒棉轻奢刺绣四件套", image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&h=800&fit=crop" },
    { id: "dm-11", type: "promotion", title: "限时活动", content: "新品首发 · 前100名下单送真丝眼罩 · 满299减50" },
    { id: "dm-12", type: "selling-points", title: "核心卖点", content: "60支长绒棉 · 裸睡级质感 · A类婴童级安全标准 · 贡缎工艺 · 轻奢刺绣" },
    { id: "dm-13", type: "detail-images", title: "产品详情图", content: "5张产品细节图" },
    { id: "dm-14", type: "recommendation", title: "达人种草", content: "\"睡了这款四件套，才知道什么叫裸睡级的舒服！60支长绒棉的触感真的绝了～\" —— 家居博主@小懒猫" },
    { id: "dm-15", type: "after-sales", title: "售后服务", content: "7天无理由退换 · 30天质量问题包换 · 终身免费清洗指导" },
  ],
};

export const DEFAULT_SUBTITLES: SubtitleItem[] = [
  { id: "sub-1", text: "60支长绒棉，裸睡级亲肤体验", startTime: 0, endTime: 5 },
  { id: "sub-2", text: "A类婴童级安全标准，母婴安心", startTime: 5, endTime: 10 },
  { id: "sub-3", text: "进口绣花工艺，轻奢卧室首选", startTime: 10, endTime: 15 },
  { id: "sub-4", text: "多场景百搭，点亮你的家居生活", startTime: 15, endTime: 20 },
];
