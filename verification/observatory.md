# 1.18.0 本地验收 · 2026-12-14

从项目根目录运行「银河系漫游模拟器.exe」。请保留同目录下的 resources 和运行库。桌面宿主文件版本为 1.18.0.0。

| 场景 | 复测要点 |
| --- | --- |
| [银河全景](review-map.jpg) | 左栏列出 33 个目标。切换科学航图、目录和 H 隐藏界面，检查标签避让 |
| [搜索](review-search.jpg) | 输入「星团」跨区域查找。输入 Proxima 后按 Enter 定位，Esc 清空搜索 |
| [比邻星](review-proxima.jpg) | 旋转视角，检查星斑与球面是否一起运动，轨道标签是否可读 |
| [昴星团](review-pleiades.jpg) | 对比中央亮星和背景暗星的星芒、光晕与蓝色反射云 |
| [鹰状星云](review-eagle.jpg) | 查看气柱边缘受光与背光尘埃，再对照[窄屏](review-mobile.jpg) |
| [地球](review-earth.jpg) | 切换晨昏线、夜间面和大气开关，检查云层与城市灯光 |
| [太阳系](review-solar.jpg) → [土星](review-saturn.jpg) | 太阳系目录单击即可飞临。双击时展开的卫星列表可能接收到第二次点击 |

已完成 Windows x64 构建、三项模型回归、搜索匹配与 Enter 定位测试，以及上表中的本地浏览器截图。表中旋转、开关等操作供人工复核。

## 实现范围

星斑、星芒、气体分层和大气散射均为实时艺术化表现。近邻星系在原有程序化纹理上加入星协亮斑，调整尘带和高光过渡。没有改变星源坐标、旋臂参数、行星轨道或观测原图。

## 复测命令

在根目录运行下列命令。截图脚本需本机可加载 Playwright 且安装 Chrome，使用本地文件响应浏览器请求。截图来自浏览器 WebGL 画面，桌面 WebView2 的触控、音频和帧率需另行实机验收。

```powershell
node verification/black-hole.cjs
node verification/spiral-model.cjs
node verification/rainy-position.cjs
node verification/review.cjs map search proxima pleiades eagle mobile
node verification/review.cjs solar earth saturn
```
