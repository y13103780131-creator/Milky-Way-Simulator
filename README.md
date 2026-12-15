# 银河系漫游模拟器 · Milky Way Explorer

> **WebGL2 + Three.js 实时三维银河系漫游与内嵌太阳系探索程序**  
> **Real-time 3D Milky Way & Embedded Solar System Explorer**

[![Live Demo](https://img.shields.io/badge/在线体验-Cloudflare_Pages-f38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://milky-way-simulator.pages.dev/)
[![Version](https://img.shields.io/badge/Version-v1.19.0-e2bd88?style=for-the-badge)](#)
[![Tech](https://img.shields.io/badge/Three.js-WebGL2-049ef4?style=for-the-badge&logo=three.js&logoColor=white)](#)
[![Platform](https://img.shields.io/badge/Web_%26_Windows_x64-WebView2-0078d4?style=for-the-badge)](#)

> 🚀 **免下载直接体验 / Live Web App：** [**https://milky-way-simulator.pages.dev/**](https://milky-way-simulator.pages.dev/)  
> 支持桌面浏览器与手机端触控浏览（首次加载后全场景本地 GPU 实时渲染）。

---

## 一、项目简介

**银河系漫游模拟器（Milky Way Explorer）** 是一款支持网页端直接访问、也可打包为可离线运行的 Windows x64 桌面应用的三维宇宙观赏与探索程序。

你可以从银河系全景出发，观察棒旋银心、矩尺、盾牌—半人马、人马—船底、猎户、英仙和外臂六个拟合段、暗尘丝带以及球状星团银晕；点选旋臂或天体阅读带观测出处的双语图文档案；进一步飞临黑洞、脉冲星、红特超巨星、白矮星、疏散星团和三维雕刻星云查看专属特写；飞往太阳后，还可以一键切入内嵌的**太阳系漫游模块**，探索八大行星、卫星系统、小行星带、柯伊伯带与深空探测器。

---

## 外盘与球状星团 · v1.19.0

2026 年 12 月 15 日通过验收。[银河全景](verification/review-expanded.jpg)的探索目录从 33 项增至 54 项，新增 12 个球状星团、8 个恒星形成区和麒麟座 V838。距太阳超过 3 万光年的银河系目标从 2 个增至 14 个。打开科学航图可对照米黄色星团与粉色恒星形成区。搜索 M75、NGC 6101 或 Sh2-269，单击读档案，双击飞临。高度以太阳为参照，俯视位置图不显示高度。

星团坐标、距离与综合星等采用 [Harris 2010 星表整理版](https://github.com/bersavosh/GC_cat)。恒星形成区和 V838 采用 [Reid 等 2019 年表 1](https://arxiv.org/pdf/1910.03357) 的旋臂分类及视差，以视差倒数估距。参照 [Roman 星座边界表](https://raw.githubusercontent.com/astropy/astropy/main/astropy/coordinates/data/constellation_data_roman87.dat)核对天区。特写中的[星团](verification/review-ngc6101.jpg)采用截断的 Plummer 球形分布，[气体](verification/review-g7529.jpg)采用程序化体积模型，[V838](verification/review-v838.jpg)仅展示中心星的艺术推演。光回声背景见 [NASA 哈勃观测记录](https://assets.science.nasa.gov/content/dam/science/missions/hubble/multimedia/e-books/hubble-science-highlights-20250124-v14.pdf#page=37)。

## 天体与观测界面 · v1.18.0

在「探索目录」输入中文名、英文名、编号或类型，例如「星团」、Proxima 或 M31。分组旁的数字显示匹配数量。按 Enter 定位首个结果，按 Esc 清空搜索。桌面端双击天体可直接飞临，窄屏选中后可从档案继续飞临。

本轮调整了恒星星斑、星团亮星、星云气体和近邻星系尘带。太阳系的行星边缘会随光照变化。详见[本地验收说明](verification/observatory.md)。线上演示仍以已发布版本为准。

## 天体特写 · v1.17.0

双击「银河系中心」目录下的「人马座 A*」，进入暖金色吸积盘。右侧「掠盘」「斜上方」「极轴」可切换观察方向，按 H 切换界面。猎户支臂目录下的天鹅座 X-1 保留蓝色喷流。参见[本地实拍与模型说明](verification/visual.md)。

## 旋臂校准与科学航图 · v1.16.0

点击左侧「科学航图」，选择任意旋臂色标查看拟合参数。银心网格、旋转方向、恒星形成区和太阳至星源连线可随镜头旋转。实线对应视差样本覆盖的方位角范围，虚线显示推算延伸。[查看校准说明、实测偏差与截图](verification/spiral.md)。

## 星源 · Rainy's Adopted Pixel

在「我的宇宙坐标」中飞往 Gum 31，或单击全景淡金色标签阅读档案，双击飞临。选择「从太阳系出发」沿太阳到星源的方向接近。档案包含 [NASA Roman 活动](https://your-pixel-in-roman.sciencecloud.nasa.gov/)入口、认领证书和 84″ 定位图。金环标记的是发光气体的位置，约 250 AU 是像素投影尺度。

[查看全景](verification/rainy-overview.png) · [查看星源](verification/rainy-close.png) · [坐标与验收说明](verification/rainy.md)

## 二、核心特性

### 1. 电影级银河全景与离线后处理
- **WebGL2 电影级渲染管线**（[`resources/post-fx.js`](resources/post-fx.js)）：零外部依赖实现离屏渲染、4 级 Dual-Kawase HDR 星光辉光、Narkowicz ACES 电影色调映射与柔和宇宙暗角，支持在界面实时调节曝光、暗尘对比度与星光辉光强度。
- **体积银河与银晕尺度**（[`resources/galaxy-volume.js`](resources/galaxy-volume.js)、[`resources/galaxy.js`](resources/galaxy.js)）：基于域扭曲多尺度噪声塑造絮状旋臂、银心棒状金辉、暗尘丝带与 H II 恒星形成区；结合约 9.65 万颗光谱恒星与 175 个三维银晕球状星团，呈现强烈立体纵深感。
- **近邻星系远景**（[`resources/galaxy-neighbors.js`](resources/galaxy-neighbors.js)）：离线绘制 512² 仙女座星系（M31 含伴星系 M32 / M110）、三角座星系（M33）与大小麦哲伦云。

### 2. 全系天体三维特写与雕刻体积星云
- **纯三维雕刻体积星云引擎**（[`resources/nebula-view.js`](resources/nebula-view.js)）：本地生成常驻显存的 64³ 四通道无缝三维噪声纹理，通过三倍频域扭曲采样、光电离金边逆光光照与自适应分辨率体积通道，驱动 **12 个星云视景**（星源、创生之柱、猎户座大星云、船底座宇宙峭壁、海山二、北美洲星云、欧米茄星云、W3、NGC 7538、W43、W49A、G007）实现 360° 真三维浏览。
- **致密天体与恒星特写**（[`resources/target-view.js`](resources/target-view.js)）：
  - **黑洞**（人马座 A*、天鹅座 X-1）：黑体温度梯度湍流吸积盘、相对论多普勒增亮、爱因斯坦光子环与引力透镜光弧（天鹅座 X-1 附带微类星体极区喷流）。
  - **脉冲星**（蟹状星云脉冲星、船帆座脉冲星）：中子星核、三维发光偶极磁力线、极区喷流与青紫同步辐射风环面。
  - **恒星与星团**：红特超巨星（盾牌座 UY、大犬座 VY）沸腾光球与尘埃抛射弧、白矮星（天狼星 B）、近距恒星（比邻星、波江座 ε、毕宿五、参宿四）及疏散星团（昴星团、野鸭星团 M11 等）。

### 3. 内嵌太阳系漫游模块
- 集成于 [`resources/solar/`](resources/solar/)，在银河系中飞往太阳点击**「进入太阳系」**即可无缝切换，返回后回到太阳特写视野。
- 涵盖太阳与日冕日珥、八大行星及主要卫星、冥王星／谷神星等矮行星与小天体、哈雷彗星，以及旅行者 1/2 号、新视野号、欧罗巴快船、JUICE、Psyche、Lucy 等探测器。
- 支持展示比例 / 真实比例切换、明暗高对比 / 全球体高亮光照模式、实时模拟时钟与倍率调节、高清截图保存等。

### 4. 导航、双语与共享音频
- **中英文双语切换**（`EN / 中文`），支持银河银经/距离环坐标网格与动态比例尺。
- **共享音乐与音效系统**（[`resources/galaxy-audio.js`](resources/galaxy-audio.js)）：内置视频音乐、程序合成原创太空氛围音乐、作者推荐曲目与本地音频导入，切换进入太阳系时保持播放不断。
- **桌面与网页双形态**：纯静态零后端架构，既可在 Cloudflare Pages 免费托管并在手机/桌面浏览器运行，也能由 `WinForms + WebView2` 封装为独立 Windows 桌面程序。

---

## 三、操控指南

| 操作方式 | 银河场景操控 |
| --- | --- |
| **鼠标左键拖动** | 绕目标旋转视角（水平 360° 环视） |
| **鼠标右键 / 中键 / Shift + 左键** | 平移镜头 |
| **鼠标滚轮** | 拉近 / 拉远镜头 |
| **W / A / S / D** | 按当前屏幕方向上 / 左 / 下 / 右持续平移 |
| **方向键 / `+` / `-`** | 旋转视角 / 缩放（聚焦画布后） |
| **Home / 底栏预设** | 恢复开场斜视，或切换「斜视 / 俯视 / 盘面 / 银心」 |
| **H / F11** | 隐藏或显示界面 / 切换全屏 |
| **Esc / B / Backspace** | 关闭弹窗或返回上一级视野 |
| **手机触屏** | 单指拖动旋转视角、双指捏合缩放或平移；窄屏自动折叠目录与星体资料面板 |

---

## 四、在线部署与本地构建

### 1. 纯静态网页部署（Cloudflare Pages）
所有网页运行资源均位于 [`resources/`](resources/) 目录，无任何构建步骤与后端依赖：
- **Framework preset**：`None`
- **Build command**：留空
- **Build output directory**：`resources`

### 2. 本地网页预览
因为加载纹理与 Web Worker 需要 HTTP 同源环境，请勿直接双击 `file://` 打开 `index.html`，可在 [`resources/`](resources/) 目录下启动任意静态 HTTP 服务后通过 `http://localhost:<port>` 访问。

### 3. 编译 Windows x64 桌面版
运行环境要求：64 位 Windows 10 / 11、.NET Framework 4.7.2+、Microsoft Edge WebView2 Runtime、支持 WebGL 的显卡与驱动。

在项目根目录执行：
```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\build-desktop.ps1
```
编译通过后会在根目录生成可双击启动的 `银河系漫游模拟器.exe`。

---

## 五、目录结构

```text
.
├── resources/                  # 网页端与桌面端共用的纯静态运行资源（Cloudflare Pages 输出目录）
│   ├── index.html              # 银河系主页面
│   ├── styles.css              # 主界面与移动端响应式样式
│   ├── galaxy.js               # 银河主控、相机漫游、航图与双语逻辑
│   ├── galaxy-volume.js        # 体积银河盘与尘埃场着色器
│   ├── galaxy-neighbors.js     # 近邻星系（M31 / M33 / 麦哲伦云）512² 绘制
│   ├── galaxy-targets.js       # 银河天体与旋臂档案数据
│   ├── atlas-overlay.js        # 坐标网格与结构示意图绘制
│   ├── nebula-view.js          # 三维雕刻体积星云引擎
│   ├── target-view.js          # 黑洞 / 恒星 / 脉冲星 / 星团三维特写
│   ├── post-fx.js              # WebGL2 Dual-Kawase HDR 辉光与 ACES 色调映射
│   ├── galaxy-audio.js         # 共享音乐与音效系统
│   ├── observations/           # 天文观测影像与示意图
│   ├── textures/               # 恒星表面贴图
│   ├── audio/ & music/         # 音频资源与曲目介绍资料
│   └── solar/                  # 内嵌太阳系漫游模拟器完整资源
├── desktop.cs                  # Windows WebView2 桌面宿主源码
├── build-desktop.ps1           # Windows x64 桌面程序构建脚本与资源完整性检查
├── app.manifest                # PerMonitorV2 DPI 与程序清单
├── 程序说明.md                  # 详细架构与版本演进日志
└── 程序及使用说明.txt            # 桌面版完整使用说明
```

---

## 六、作者与参考资料

- **作者**：Rainy Yang
- **知乎主页**：[Rainy Yang 的知乎](https://www.zhihu.com/profile/yang-jian-hui-57-71)
- **邮箱**：`yj0928230@gmail.com`
- **相关项目**：[Solar-System-Simulator（太阳系漫游模拟器）](https://github.com/y13103780131-creator/Solar-System-Simulator)

银河系结构、天体距离及观测配图引用自 NASA、ESA / Hubble、JWST、Chandra、ESO、Herschel 等公开天文科学资料，详细署名与来源见程序内各天体档案、[`resources/solar/素材与项目说明.md`](resources/solar/素材与项目说明.md) 与 [`程序说明.md`](程序说明.md)。相关影像与音乐版权归各自权利人所有。
