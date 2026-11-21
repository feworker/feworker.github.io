# 圆的几何专题 · 交付与自检记录

交付：9个专题、33题、18个独立教学HTML文件、统一目录与29幅可编辑SVG。所有图形在HTML内亦为矢量图。

## 内容调整

- 硬币半径1 cm在纸板外侧相切滚动：扫过带宽2r＝2 cm，外侧扫过面积76.56 cm²。原资料35.14 cm²是向外扩展1 cm的面积，含义不同。
- 圆环与三角形代换题明确为两个完整三角形面积差（上下两块阴影共50 cm²），圆环面积157 cm²。若仅上半块给定50 cm²则为314 cm²，答案册已说明。
- 60°半圆旋转题补给等边三角形面积约3.897 cm²，以小学面积差解法求约13.32 cm²。
- 油桶滚动图将中段明确断开示意，两端圆与墙相切；其他给定尺寸的图形保持对应比例。

## 专题与独立文件

|专题|题数|题目卷|答案册|
|---|---:|---|---|
|半圆弧长与周长|2|[题目卷](math-semicircle-perimeter-worksheet.html)|[答案册](math-semicircle-perimeter-answers.html)|
|半圆面积与围建|4|[题目卷](math-semicircle-area-worksheet.html)|[答案册](math-semicircle-area-answers.html)|
|半径、直径、周长与面积的关系|7|[题目卷](math-circle-relationships-worksheet.html)|[答案册](math-circle-relationships-answers.html)|
|外圆内方与外方内圆|3|[题目卷](math-circle-square-worksheet.html)|[答案册](math-circle-square-answers.html)|
|图形面积的整体代换|4|[题目卷](math-area-substitution-worksheet.html)|[答案册](math-area-substitution-answers.html)|
|圆柱捆扎与最短绳长|2|[题目卷](math-circle-bundling-worksheet.html)|[答案册](math-circle-bundling-answers.html)|
|割补法与面积转化|3|[题目卷](math-area-rearrangement-worksheet.html)|[答案册](math-area-rearrangement-answers.html)|
|叶形、花瓣与共同活动范围|3|[题目卷](math-leaf-overlap-worksheet.html)|[答案册](math-leaf-overlap-answers.html)|
|圆的滚动、轨迹与旋转|5|[题目卷](math-circle-motion-worksheet.html)|[答案册](math-circle-motion-answers.html)|

## 自动检查证据

- 精确计算：33题，每题用 `fractions.Fraction` 运算与已编写结果逐项核对。
- 几何：20项解析约束，涵盖圆群相切、圆与方形内外接、轨迹偏移、尺寸比例、扇形端点及旋转长度不变量。
- 页面：18个文件在1440、1280、1024、768、375五种宽度下检查；题卡数正确，零横向溢出，零浏览器脚本错误。
- 答案册：真实内联Lit挂载，启动提示移除；默认收起，Enter可展开，全部展开/收起有效，浏览器打印事件自动展开。
- 离线：关闭网络后打开所有文件，零HTTP请求。
- 主题：真实按钮切换后刷新保持；首个动画帧已使用保存主题；无效存储值与存储异常可回退。
- 对比度：共用文字角色在浅色下最低4.51:1、深色下最低5.51:1。
- 视觉：逐页查看题目卷与展开答案册的整页截图；另查看375宽移动版、深色版、29图总览及A4打印栅格图。

## Self-check summary

1. density/radius/spacing — pass — 卡片半径4px来自共享令牌；桌面按钮32px、窄屏触控44px；页眉填写线与得分框可见。
2. tokens — pass — 样式复用 tokens/icons/layout-kit/worksheet.body/sprite 五个资产；新增样式以语义变量取色。浅色品牌文字加深后重新核对对比度。
3. layered surfaces/theme persistence — pass — 深色页面→工具条→题卡明度递增；保存偏好刷新、首帧、显式模式、无效值、存储异常检查通过。
4. primitive boundary — applicable standalone exception — 按用户指定 homework-math 交付原生单文件题卷与内联Lit答案册，沿用技能生成器；无需React/shadcn构建链。
5. responsive — measured/visual pass — 五档宽度均无溢出；滚动有效，根 overscroll-behavior:none，透明滚动条。真实触控板弹性与强制颜色等OS专有模式未验证。
6. icons/tab identity — static pass — 复用lucide SVG sprite，展开用check＋持久背景；中文title、zh-CN和内联半圆favicon。独立浏览器标签栏的OS主题截图未验证。
7. interactive states — pass — 原生button、可见焦点、hover/active/disabled/busy样式；真实Enter与主题按钮验证。无异步提交或应用弹层。
8. locale — scoped pass — 中文课程专用，题干/讲解来自同一内容数据、运行文案来自UI/COPY；单位与几何字母按数学标准保留。无多语模式。
9. keyboard — pass — Tab焦点顺序与可见轮廓检查；Enter展开答案。无需弹层Escape行为。
10. contrast — pass — 共享正文/标签/按钮/解析角色最低浅色4.51:1、深色5.51:1；SVG边界与阴影均可辨。
11. patterns — pass — 文档式题卡、原生按钮与有序步骤；打印填写区域为纸张横线，不是输入表单。
12. reduced motion — pass — reduce模式下scroll-behavior:auto、transition/animation关闭。
13. no emoji — pass — 图标为SVG，课程内保留数学运算符及编号。
14. generation/build — pass — Python生成器成功，18个HTML的浏览器解析及Lit执行零错误；不适用TypeScript检查。
15. entrypoint agreement — pass — 统一目录直接链接这18个成品；所有验证均打开同一成品的file URL，无本地服务或额外预览实现。
16. visual acceptance — pass — 18个文件整页与图册、移动端、深色和打印图已查看；题卡、边框、横线、阴影与公式未出现塌陷或截断。

未验证项仅为上述OS/标签栏检查；未声称跨所有浏览器和平台验证。
