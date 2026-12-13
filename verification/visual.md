# v1.17.0 天体近景本地验收 · 2026-12-13

基线为 4a51dd2。运行项目根目录的银河系漫游模拟器.exe，打开「探索目录 → 银河系中心」，双击「人马座 A*」。按 H 隐藏界面，再按一次恢复。可切换「掠盘」「斜上方」「极轴」，再拖动观察盘面上下两侧并滚轮缩放。

![人马座 A* 掠盘近景](visual-sgr.png)

| 天体 | 原版 | 当前版本 | 观察重点 |
| --- | --- | --- | --- |
| 人马座 A* | [原图](visual-before-sgr.png) | [新图](visual-sgr.png) | 远侧盘面绕向暗影上方，下方可见较暗的次级像 |
| 天鹅座 X-1 | [原图](visual-before-cygnus.png) | [新图](visual-cygnus.png) | 冷色盘面与双向喷流 |
| 蟹状星云脉冲星 | [原图](visual-before-crab.png) | [新图](visual-crab.png) | 旋转热点与粒子喷流 |
| 盾牌座 UY | [原图](visual-before-uy.png) | [新图](visual-uy.png) | 表面对流和边缘气体 |
| 天狼星 B | [原图](visual-before-sirius.png) | [新图](visual-sirius.png) | 收窄光晕，保留白矮星轮廓 |

其他近景见[船帆座脉冲星](visual-vela.png)、[参宿四](visual-betelgeuse.png)、[大犬座 VY](visual-vy.png)。[太阳](visual-sun.png)用于回归检查。

## 光路与边界

参考 Bruneton 的[非旋转黑洞实时渲染研究](https://ebruneton.github.io/black_hole_shader/paper.pdf)，用 RK4 预计算史瓦西光线轨迹。两个黑洞按需共享 1025 × 513 查找表和 256 × 256 气体噪声纹理，含噪声 mipmap 约 2.34 MiB。着色器按视角求前两次薄盘相交，同一气体场产生主像与次级像。采用远距观察近似，未计算自旋和完整辐射传输。盘色、亮度和喷流均为视觉示意。

## 检查记录

- Windows x64 构建通过。实际启动桌面版，从目录打开人马座 A* 档案并飞抵近景，确认黑洞、档案及三个视角按钮可见。
- Chrome 软件 WebGL 实测 1200 × 760 和 390 × 844，查看[掠盘](visual-sgr-ui.png)、[斜上方](visual-oblique-ui.png)、[极轴](visual-pole-ui.png)、[盘下](visual-below.png)及[竖屏界面](visual-mobile-ui.png)。复测窄屏档案遮挡修复、动画和减少动态效果、星源及返回操作，未出现页面或控制台错误。未测独显帧率。
- node verification/black-hole.cjs 检查临界轨道、捕获、逃逸与弱偏折。node verification/rainy-position.cjs 和 node verification/spiral-model.cjs 回归通过。
- resources 根目录脚本通过 node --check。TypeScript 5.9.3 严格检查覆盖 black-hole.js、galaxy-targets.js 和 spiral-model.js，使用 verification/atlas-three.d.ts。
