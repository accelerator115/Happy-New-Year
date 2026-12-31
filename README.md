# 🎆 数字烟花祈愿池

<div align="center">

[![Live Demo](https://img.shields.io/badge/🌐_Live_Demo-fireworkwish.cmlover.cn-brightgreen?style=for-the-badge)](https://fireworkwish.cmlover.cn/)
[![Vue](https://img.shields.io/badge/Vue-3.4-4FC08D?style=for-the-badge&logo=vue.js&logoColor=white)](https://vuejs.org/)
[![Vite](https://img.shields.io/badge/Vite-7.3-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](./LICENSE)
[![PWA](https://img.shields.io/badge/PWA-Ready-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white)](https://fireworkwish.cmlover.cn/)

**一个基于 Vue 3 + Vite + Canvas 的交互式烟花祈愿应用**

[✨ 在线演示](https://fireworkwish.cmlover.cn/) | [📖 技术文档](./docs) | [🚀 快速开始](#快速开始)

</div>

---

## 📚 文档导航

- **[项目架构](./docs/ARCHITECTURE.md)** - 技术栈和架构设计
- **[跨年更新计划](./docs/UPDATE-PLAN.md)** - 功能进度和真机验收记录
- **[PWA 配置](./docs/PWA-SETUP.md)** - PWA 离线支持配置
- **[ESLint 配置](./docs/ESLINT-SETUP.md)** - 代码质量检查
- **[Git Hooks](./docs/GIT-HOOKS-GUIDE.md)** - 提交前自动检查
- **[部署指南](./docs/DEPLOYMENT.md)** - 生产环境部署
- **[更多文档...](./docs/README.md)** - 完整文档索引

---

## 功能特性

- **多彩烟花** - 7种绚丽颜色可选（红、橙、金、绿、蓝、紫、粉）
- **祝福语系统** - 10个默认新年祝福 + 自定义祝福语
- **点击交互** - 点击屏幕任意位置燃放烟花
- **触摸支持** - 完整支持移动端触摸操作
- **可收起面板** - 控制面板可以收起/展开，移动端默认收起
- **动画效果** - 烟花炸开时显示随机祝福语并渐隐
- **美观界面** - Glassmorphism 毛玻璃设计、星空渐变背景
- **响应式设计** - 完美适配手机、平板、桌面端
- **无障碍访问** - 支持键盘导航和屏幕阅读器
- **性能优化** - 尊重用户的减少动画偏好设置
- **PWA支持** - 可安装为独立应用，支持离线访问

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 使用方法

### 燃放烟花

1. 点击或轻触夜空燃放烟花。底部「自动」可连续燃放，再点「暂停」即可停止。
2. 点击「颜色」选择随机或固定颜色。
3. 点击「写祝福」，输入文字后点「燃放祝福」，让祝福随爱心烟花出现。
4. 右上角「设置」可开关祝福语、调整画质和查看帧率。

### 音效与祝福链接

- 右上角扬声器按钮控制升空声和爆炸声。每次打开网页时默认静音。
- 点击底部「分享」，填写祝福语和可选昵称。检查预览后复制链接。接收者打开链接即可看到祝福。

### 更换跨年年份

在 [useCountdown.js](./src/composables/useCountdown.js) 中修改 `TARGET_YEAR`。目标时间为访客设备当地时间的该年 1 月 1 日 00:00。倒计时、跨年祝福和粒子文字都使用这个年份。

运行 `npm run test -- --run src/__tests__/composables/newYear.spec.js`，用模拟时钟验证零点触发、后台返回和刷新后的表现。手动预览时可临时将目标改为几秒后的日期，检查标题、粒子文字、跳过和重播。发布前恢复正式目标并重建。

### 验证 PWA 更新

将新版 `dist/` 部署到旧版网站的同一地址。在安装过旧版的浏览器中联网重新打开或刷新，待新版 Service Worker 接管后再次打开，确认新版功能可见。随后切换离线模式并刷新，确认新版仍能加载。缓存与部署配置见 [PWA 配置指南](./docs/PWA-SETUP.md)。

## 响应式断点

- 宽度不超过 540px 时，工具栏图标和文字上下排列，面板从底部打开。
- 更宽屏幕使用横向工具栏和居中弹窗。高度不超过 500px 时压缩纵向间距。

## 移动端优化

### 触摸体验
- 所有触摸目标最小 44x44px（符合 Apple HIG 和 Material Design）
- 防止 iOS 自动缩放（input font-size >= 16px）
- 禁用触摸高亮（tap-highlight-color）
- 触摸防抖和事件优化

### 界面适配
- 控制面板响应式宽度
- 移动端默认收起面板
- 平滑的展开/收起动画
- 祝福文字自动缩放
- 底部提示文字自适应

## 技术栈

- **Vue 3** - 渐进式 JavaScript 框架（Composition API）
- **Vite** - 下一代前端构建工具
- **Canvas API** - 2D 图形绘制
- **Lucide Vue** - 专业 SVG 图标库
- **Glassmorphism UI** - 现代毛玻璃设计风格

## 项目结构

```
Happy-New-Year/
├── src/
│   ├── components/
│   │   ├── ControlPanel.vue      # 控制面板组件
│   │   └── BlessingText.vue      # 祝福语文字组件
│   ├── utils/
│   │   └── firework.js           # 烟花粒子类
│   ├── App.vue                   # 主应用组件
│   ├── main.js                   # 应用入口
│   └── style.css                 # 全局样式
├── index.html                     # HTML 入口
├── vite.config.js                # Vite 配置
└── package.json                  # 项目配置
```
## 设计特点

### Glassmorphism 设计
- 半透明背景（rgba 0.12）
- 16px 背景模糊效果
- 精细的边框和阴影
- 平滑的过渡动画

### 无障碍访问
- ARIA 标签支持
- 键盘导航友好
- 支持 prefers-reduced-motion
- 良好的色彩对比度

### 性能优化（GPU 加速）
- Canvas desynchronized 模式（低延迟渲染）
- 高分辨率屏幕适配（Retina、4K）
- CSS GPU 加速（transform3d、will-change）
- 帧率控制（稳定 60 FPS）
- 批量渲染减少状态切换
- 简化绘制算法优化性能

### 交互优化
- 点击控制面板不会触发烟花
- 收起按钮固定在面板中央右侧
- 防止误触发优化

## 颜色主题

| 颜色 | RGB | 用途 |
|------|-----|------|
| 红色 | [255, 50, 50] | 喜庆吉祥 |
| 橙色 | [255, 165, 0] | 活力四射 |
| 金色 | [255, 215, 0] | 富贵荣华 |
| 绿色 | [50, 255, 50] | 生机勃勃 |
| 蓝色 | [50, 200, 255] | 清新明快 |
| 紫色 | [200, 100, 255] | 高贵典雅 |
| 粉色 | [255, 105, 180] | 浪漫温馨 |

## 性能指标

### 目标性能
- **帧率**: 稳定 60 FPS
- **延迟**: < 16.67ms per frame
- **GPU 使用**: < 70%
- **浏览器支持**: Chrome 65+, Firefox 105+, Safari 16+, Edge 79+

### 优化特性
- Canvas desynchronized 渲染模式
- 自动适配设备像素比（DPR）
- GPU 合成层加速
- 批量粒子渲染
- 智能帧率控制

## PWA 支持

本应用已配置为 Progressive Web App (PWA)，支持以下功能：

### 安装应用
在支持PWA的浏览器中访问应用时，可以将其安装到设备：

#### 桌面端（Chrome/Edge）
1. 访问应用网址
2. 点击地址栏右侧的"安装"图标
3. 或点击浏览器菜单 → "安装数字烟花祈愿池"

#### 移动端（Android）
1. 在Chrome中打开应用
2. 点击右上角菜单 → "添加到主屏幕"
3. 应用图标将出现在主屏幕上

#### 移动端（iOS）
1. 在Safari中打开应用
2. 点击分享按钮
3. 选择"添加到主屏幕"

### PWA 特性
- ✅ **离线访问** - 首次访问后，即使没有网络也能使用
- ✅ **快速加载** - Service Worker缓存提供秒开体验
- ✅ **独立应用** - 安装后作为独立应用运行，无浏览器UI
- ✅ **自动更新** - 检测到新版本时自动提示更新
- ✅ **全屏体验** - 移动端全屏展示，沉浸式体验

### 测试PWA
```bash
# 构建生产版本
npm run build

# 预览（测试PWA功能）
npm run preview
```

然后在浏览器中：
1. 打开 DevTools (F12)
2. 切换到 Application 标签
3. 检查 Manifest 和 Service Workers 是否正常
4. 使用 Lighthouse 测试 PWA 评分

## 🌟 Star History

如果这个项目对你有帮助，请给个 ⭐️ Star 支持一下！

## 🤝 Contributing

欢迎提交 Issue 和 Pull Request！

## 📄 License

本项目采用 [MIT](./LICENSE) 许可证。

## 💖 致谢

- [Vue.js](https://vuejs.org/) - 渐进式 JavaScript 框架
- [Vite](https://vitejs.dev/) - 下一代前端构建工具
- [Lucide Icons](https://lucide.dev/) - 精美的开源图标库
- [RealFaviconGenerator](https://realfavicongenerator.net/) - Favicon 生成工具

---

<div align="center">

**Made with ❤️ by [accelerator115](https://github.com/accelerator115)**

[⬆ 回到顶部](#-数字烟花祈愿池)

</div>
