# Qwen-VL 可视化架构教程（Qwen2-VL · Qwen3-VL · Qwen3.5-VL）

面向多模态初学者与空间推理方向研究生的互动式架构图解教科书。所有模型维度、公式与代码均严格核对自 HuggingFace `transformers` 官方源码与权重 `config.json`（完整参考文件保存在 `references/` 目录）。

## 章节概览

- **Chapter 1 · Qwen2-VL**（2B / 7B / 72B）：经典 Transformer 论文风格全景交互架构图 + 横向张量流图 + 实时维度沙盒 + 10 个细粒度组件深度精讲子页（含动态整图 3D 卷积动画、2D-RoPE 时钟、M-RoPE 三轴实验、GQA 与 KV Cache 等）。
- **Chapter 2 · Qwen3-VL**（4B / 8B / 30B-A3B / 235B-A22B）：Patch16（32px 对齐）与双模位置 ViT、DeepStack 多层原位残差注入、全频谱 Interleaved-MRoPE `[24, 20, 20]`、显式文本时间戳对齐、QK-Norm 与 128 专家 Top-8 稀疏 MoE。
- **Chapter 3 · Qwen3.5-VL**（9B / 27B / 35B-A3B / 397B-A17B）：3:1 混合注意力骨架（75% Gated DeltaNet + 25% Full Gated Attention）、长上下文显存墙对比沙盒、Output Gate 消除 Attention Sink + 25% Partial M-RoPE、Shared + 256/512 超细粒度 MoE、原生早期融合（248K 词表）与 MTP 多词预测。

## 本地运行

```bash
npm install
npm run dev
```

## 构建与部署

```bash
npm run build
```

仓库内置 `.github/workflows/deploy.yml`，推送到 `main` 分支并在 GitHub 仓库 `Settings -> Pages -> Source` 选择 **GitHub Actions** 即可自动部署为 GitHub Pages。
