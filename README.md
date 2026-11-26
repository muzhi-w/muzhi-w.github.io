# muzhi

[技术笔记](https://muzhi-w.github.io/)使用 VitePress，首页收录 P4、DPDK、FPGA、ns-3、RDMA、C++ 和工具。

## 本地预览

使用 Node.js 24，在仓库根目录运行：

```sh
npm ci
npm run dev
```

在浏览器里打开 [http://127.0.0.1:5173/](http://127.0.0.1:5173/)。

## 写笔记

文章放在 `docs/posts/<topic>/`，文件夹名对应 `docs/topics/<topic>/`。每个专题里的文章从 `01` 开始编号。

```text
docs/posts/
├── cpp/    C++ 基础与工程实践
├── dpdk/
├── fpga/
├── ns3/    ns-3 源码阅读
├── p4/
├── rdma/   RDMA 与 DCQCN
└── tools/  Git、WSL 和开发工具
```

- 新文章按 `序号-短名.md` 命名。例如 `docs/posts/ns3/06-ns3-tracing.md` 的网址是 `/posts/ns3-tracing/`。短名在所有专题中保持唯一。在文章开头填写标题和日期。
- 把文章加到相应的 `docs/topics/<topic>/index.md`，并在 `.vitepress/navigation.json` 加入侧栏链接。
- 首页专题入口在 `docs/index.md`，颜色在 `.vitepress/theme/style.css`。

## 构建与发布

运行 `npm run build` 验证文章和链接。静态站点输出到 `.vitepress/dist/`。推送到 `main` 或 `master` 后，GitHub Actions 会重新构建并部署到 GitHub Pages。

本仓库使用 [MIT 许可证](LICENSE)。
