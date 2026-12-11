export const media = (file) => `${import.meta.env.BASE_URL}media/${file}`
export const preview = (image, width) => media(`optimized/${image.split('/').pop().replace('.webp', '')}-${width}.avif`)

// Shared with the HTML preload so the browser fetches just the selected resolution.
export const coverSizes = '(max-width: 760px) min(89vw, 37vh), (orientation: portrait) min(56vw, 47vh), min(43vw, 59vh, 799px)'

export const profile = {
  name: '宋彪',
  email: '18822047132@163.com',
  disciplines: ['视觉设计', 'AI 设计', '品牌设计', '三维动画'],
  introduction: '我叫宋彪，毕业于天津城建大学艺术与科技专业。我为产品搭建模型、布置灯光，也为新品发布制作主视觉、宣传册和动态影像。',
  practice: '从一张静帧到一组连续镜头，我喜欢观察光线怎样改变物体的质感，也用 AI 探索新的构图和光色。',
}

export const metrics = [
  { value: '4', unit: '年', label: '设计工作经验' },
  { value: '95', unit: '%+', label: '客户满意度' },
  { value: '30', unit: '%+', label: '活动点击提升' },
]

export const heroFilm = {
  title: 'Aero Shards',
  english: 'REACT BITS',
  meta: 'Amethyst　/　动态背景',
  description: '紫水晶色的玻璃碎片随光线翻转，在不同景深之间汇成流动的弧线。背景设计来自 React Bits。',
  frames: [{ video: 'optimized/aero-1280.mp4', compact: 'optimized/aero-800.mp4', poster: 'aero-shards-poster.webp', label: 'Aero Shards · 循环片段' }],
}

export const projects = [
  // 三维动画/1.mp4
  {
    id: 'nothing-phone',
    title: '透明背板与光带',
    english: 'NOTHING PHONE (1)',
    meta: '三维产品动画 · 片长 46 秒',
    description: '镜头从紫花屏幕转到背部光带，再从双摄镜片的特写拉远到颗粒飞溅的整机。',
    width: 1696,
    height: 720,
    frames: [
      { image: 'stills/nothing-display.webp', time: '00:07.64', label: '紫花屏幕', alt: '手机斜悬在岩面上，白色屏幕中央是一朵紫花' },
      { image: 'stills/nothing-glyph.webp', time: '00:18.60', label: 'Glyph 光带', alt: '手机背面的白色弧形灯带亮起，两侧散开蓝白色粒子' },
      { image: 'stills/nothing-lenses.webp', time: '00:23.88', label: '双摄镜片', alt: '双摄镜片的近景，绿色反光映在两枚镜片中央' },
      { image: 'stills/nothing-body.webp', time: '00:32.32', label: '整机轮廓', alt: '黑色手机斜立在冷光下，颗粒在机身四周飞溅' },
    ],
  },
  // 三维动画/2.mp4
  {
    id: 'nubank',
    title: '紫色卡片与支付界面',
    english: 'NUBANK',
    meta: '三维产品动画 · 片长 50 秒',
    description: '银色金属滑落，露出紫色卡面。相同的颜色也出现在玻璃球、层叠色带和手机界面里。',
    width: 1920,
    height: 1080,
    frames: [
      { image: 'stills/nubank-metal.webp', time: '00:04.48', label: '金属卡面', alt: '液态银色沿着紫色银行卡的边缘退去，露出芯片' },
      { image: 'stills/nubank-glass.webp', time: '00:12.20', label: '玻璃球体', alt: '紫色卡片立在透明球体与玻璃柱之间' },
      { image: 'stills/nubank-ribbons.webp', time: '00:17.12', label: '层叠色带', alt: '蓝紫色带环绕成层，中央立着一张紫色卡片' },
      { image: 'stills/nubank-mobile.webp', time: '00:25.92', label: '手机界面', alt: '手机平放在紫色台面，屏幕里显示虚拟卡片与支付选项' },
    ],
  },
]

// 三维动画/3.mp4 · 25 fps
export const brandProject = {
  title: 'TALLOW+ASH',
  english: 'BRAND DESIGN',
  meta: '洗衣液系列 · 三维品牌短片 · 片长 46 秒',
  description: '六款洗衣液共用同一套瓶型和字标。每款香型搭配不同的瓶身颜色，镜头再用鲜花、果实和香料呈现气味。',
  frames: [
    { image: 'stills/tallow-collection.webp', time: '00:02.16', label: '系列包装', alt: '六款洗衣液在圆形镜面展台上排开' },
    { image: 'stills/tallow-wordmark.webp', time: '00:07.20', label: '品牌字标', alt: '紫色瓶身上的白色字标与透明玻璃器皿' },
    { image: 'stills/tallow-spiral.webp', time: '00:09.00', label: '色彩阵列', alt: '不同配色的瓶身沿螺旋轨迹向远处延伸' },
    { image: 'stills/tallow-odyssey.webp', time: '00:12.40', label: 'Odyssey', alt: '西柚切片和薰衣草环绕深蓝色瓶身' },
    { image: 'stills/tallow-celestial.webp', time: '00:20.64', label: 'Celestial', alt: '石榴、白花与八角衬托紫色包装' },
    { image: 'stills/tallow-reflections.webp', time: '00:22.56', label: '光影与材质', alt: '玻璃器皿的投影掠过蓝色瓶身和银色台面' },
    { image: 'stills/tallow-bahama.webp', time: '00:39.20', label: 'Bahama Vibes', alt: '椰子和紫色花穗从海蓝色瓶身后探出' },
    { image: 'stills/tallow-aurora.webp', time: '00:40.16', label: 'Aurora', alt: '玫瑰与白花簇拥粉色瓶身，绿叶向四周散开' },
  ],
}

export const showcase = {
  english: 'VISUAL STUDIES',
  title: '作品速览',
  frames: [
    { image: 'reel/geometry.webp', label: '几何律动', alt: '浅黄色空间里，方块在蓝色圆球四周翻转' },
    { image: 'reel/marble.webp', label: '雕塑之手', alt: '分割成几何块面的手部雕塑，背景为墨绿与灰白色' },
    { image: 'reel/bubble.webp', label: '泡泡星球', alt: '白色球体之间透出粉色和珊瑚红' },
    { image: 'reel/glow.webp', label: '微光菌落', alt: '一簇暖橙色的蘑菇从暗处生长出来' },
    { image: 'reel/data.webp', label: '光点数据', alt: '蓝色立体数据面板与金色柱状图' },
    { image: 'reel/desert.webp', label: '沙海遗迹', alt: '晴空下的沙丘中，半埋着一件金属残骸' },
    { image: 'reel/cabin.webp', label: '冒险小屋', alt: '绿野中的卡通小屋，屋顶铺着层叠的橙色瓦片' },
    { image: 'reel/orbit.webp', label: '悬浮星轨', alt: '冷光从圆形开口落下，照亮悬浮在水面上方的球体' },
    { image: 'reel/lily.webp', label: '花与金属', alt: '浅色花朵与银色曲面交织的静物构图' },
    { image: 'reel/ice.webp', label: '冰中花', alt: '深绿背景上，一段带花的枝叶封存在透明冰块中' },
    { image: 'reel/terrain.webp', label: '粉色山谷', alt: '从深色窗框望向绒毛质感的粉色山丘' },
    { image: 'reel/grove.webp', label: '树与玻璃', alt: '玻璃与金属几何结构中的一棵树' },
  ],
}

export const capabilities = [
  { mark: 'visual', english: 'VISUAL', title: '视觉设计', text: '从产品渲染到宣传物料，用色彩、构图与信息层级把产品特点讲清楚。' },
  { mark: 'ai', english: 'GENERATIVE', title: 'AI 创意设计', text: '在概念阶段探索不同的光线、材质与场景，再筛选与主题相符的视觉方向。' },
  { mark: 'brand', english: 'IDENTITY', title: '品牌设计', text: '从新品主视觉出发，把品牌语言延展到宣传册、官网与电商页面。' },
  { mark: 'motion', english: '3D & MOTION', title: '三维动画', text: '用 C4D、Blender 搭建模型和场景，结合 AE、PR 完成镜头、合成与剪辑。' },
]
