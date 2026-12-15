import React from 'react';
import { IntuitionGuide } from '../components/IntuitionVisualWalkthrough';

export const QWEN2VL_INTUITION_GUIDES: Record<string, React.ReactNode> = {
  /* ====================================================================== */
  /* 01. Dynamic Resolution                                                 */
  /* ====================================================================== */
  'dynamic-resolution': (
    <IntuitionGuide
      analogyTitle="像人眼一样按原图比例看世界，而不是硬塞进正方形相框"
      analogyBody="传统视觉编码器要求每张图片都必须是固定正方形（如 336×336）。Qwen2-VL 的动态分辨率预处理只把图片长宽微调到 28 的整数倍，像用 28×28 的透明方格纸盖在原图上——图片越大、方格越多，细节越多；长宽比原封不动。"
      oldWayTitle="CLIP / LLaVA-1.5 固定缩放或粗暴切图"
      oldWayDesc="直接把 640×480 或 1920×1080 的图压扁成 336×336 正方形：圆杯子被压成椭圆、远处的标签糊成马赛克，空间透视与长宽比严重失真。"
      qwenWayTitle="Naive Dynamic Resolution（28px 对齐 + 2×2 预分组）"
      qwenWayDesc="仅把高宽对齐到 28（14×2）的最近倍数；仅当总像素超标时才等比缩放。同时在切块时提前把 2×2 相邻小块排在一起，为后面的 PatchMerger 做好零拷贝铺垫。"
      steps={[
        {
          step: 1,
          title: '微调尺寸到 28 的整数倍（smart_resize）',
          desc: '输入一张 640×480 的桌面照片（红杯子在左前，笔记本在右后）。高 480÷28≈17.14 → 取 17×28 = 476；宽 640÷28≈22.86 → 取 23×28 = 644。长宽比从 1.333 变为 1.353，肉眼几乎零变形！',
          visual: (
            <div className="flex flex-wrap items-center justify-around gap-4 text-center font-mono text-xs">
              <div className="space-y-1">
                <div className="mx-auto flex h-16 w-24 items-center justify-center rounded-lg border-2 border-slate-400 bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  640 × 480
                </div>
                <div className="text-[10px] text-slate-400">原始照片 (4:3)</div>
              </div>
              <div className="text-lg font-bold text-amber-500">→</div>
              <div className="space-y-1">
                <div className="mx-auto flex h-16 w-24 items-center justify-center rounded-lg border-2 border-amber-500 bg-amber-50 font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
                  644 × 476
                </div>
                <div className="text-[10px] text-amber-600 dark:text-amber-400">28 的整数倍 (23×28, 17×28)</div>
              </div>
              <div className="text-lg font-bold text-rose-400">≠</div>
              <div className="space-y-1 opacity-65">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-lg border-2 border-dashed border-rose-400 bg-rose-50 text-[10px] text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                  336×336
                </div>
                <div className="text-[10px] text-rose-500">传统压扁变形</div>
              </div>
            </div>
          ),
        },
        {
          step: 2,
          title: '划分 14×14 像素小块，并按 2×2 邻域重新编号',
          desc: '476×644 切成 34 行 × 46 列 = 1,564 个 14×14 小块。注意：patchify() 不是按普通「从左到右逐行扫描」编号，而是把同一个 28×28 大格里的 4 个小块（左上、右上、左下、右下）编为连续序号 #0,#1,#2,#3！',
          visual: (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg bg-slate-50 p-2.5 text-center dark:bg-slate-900">
                <div className="mb-1.5 text-[10px] font-semibold text-slate-500">普通行优先顺序（相邻 2×2 被打散）</div>
                <div className="mx-auto grid w-36 grid-cols-4 gap-1 font-mono text-[10px]">
                  {[0, 1, 2, 3, 46, 47, 48, 49].map((n) => (
                    <span key={n} className="rounded bg-slate-200 py-1 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {n}
                    </span>
                  ))}
                </div>
              </div>
              <div className="rounded-lg bg-amber-50/70 p-2.5 text-center dark:bg-amber-950/30">
                <div className="mb-1.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">Qwen2-VL 2×2 分组重排（同色紧邻！）</div>
                <div className="mx-auto grid w-36 grid-cols-4 gap-1 font-mono text-[10px]">
                  {[
                    { n: 0, c: 'bg-amber-400 text-white' },
                    { n: 1, c: 'bg-amber-400 text-white' },
                    { n: 4, c: 'bg-violet-500 text-white' },
                    { n: 5, c: 'bg-violet-500 text-white' },
                    { n: 2, c: 'bg-amber-400 text-white' },
                    { n: 3, c: 'bg-amber-400 text-white' },
                    { n: 6, c: 'bg-violet-500 text-white' },
                    { n: 7, c: 'bg-violet-500 text-white' },
                  ].map((item) => (
                    <span key={item.n} className={`rounded py-1 font-bold ${item.c}`}>
                      #{item.n}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ),
        },
        {
          step: 3,
          title: '单图沿时间维复制成 2 帧，展平为 1176 维向量',
          desc: '因为后面用的是 3D 卷积（一次吃 2 帧），预处理会把单张照片复制一份拼成 2 帧。每个小块包含 RGB 3通道 × 2帧 × 14高 × 14宽 = 1,176 个归一化浮点数。',
          visual: (
            <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs">
              <span className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 dark:bg-amber-950/50">
                Patch #0 (3×14×14)
              </span>
              <span className="font-bold text-slate-400">+</span>
              <span className="rounded-lg border border-dashed border-amber-400 bg-amber-50/50 px-2.5 py-1.5 dark:bg-amber-950/30">
                复制帧 (3×14×14)
              </span>
              <span className="font-bold text-indigo-500">⇒</span>
              <span className="rounded-lg bg-indigo-600 px-3 py-1.5 font-bold text-white">
                pixel_values: [1564, 1176]
              </span>
              <span className="rounded-lg bg-violet-600 px-3 py-1.5 font-bold text-white">
                grid_thw: [1, 34, 46]
              </span>
            </div>
          ),
        },
      ]}
      takeaway="动态分辨率预处理 = 「按 28 的倍数保比例微调」+「按 2×2 邻域分组切块」+「单图复制为 2 帧展平为 1176 维」，让任意尺寸图片以零变形、零填充的方式进入 ViT。"
    />
  ),

  /* ====================================================================== */
  /* 02. Tokenizer & Vision Placeholders                                    */
  /* ====================================================================== */
  'tokenizer-special': (
    <IntuitionGuide
      analogyTitle="给电影院提前买好 391 张连座票，等视觉特征入场对号入座"
      analogyBody="文本分词器（Tokenizer）只认识文字和数字 ID，根本处理不了图片像素。Qwen2-VL 的办法是：先算清这张图经过压缩后需要几个座位（391 个），在文字序列里提前插入 391 个 <|image_pad|> 占位符把坑占好。"
      oldWayTitle="固定视觉长度硬编码（如始终占 256 或 576 格）"
      oldWayDesc="无论输入是 100×100 小图标还是 4K 图表，都塞进固定数量的视觉坑位——小图浪费大量算力，大图严重丢信息。"
      qwenWayTitle="按 grid_thw 动态展开占位符 + 显式视觉起止边界"
      qwenWayDesc="根据每张图自己的 grid_thw 动态算出 N_vis = (T·H·W)/4，精准展开对应数量的 <|image_pad|>，并用 <|vision_start|> 和 <|vision_end|> 包裹，天然支持任意数量的多图和视频混排。"
      steps={[
        {
          step: 1,
          title: '拿到带对话模板和单个图像标记的原始文本',
          desc: '用户提问「图中红杯子在笔记本电脑的左前方还是右后方？」，经 Chat Template 包装后，图片位置暂时只用 1 个占位标记表示。',
          visual: (
            <div className="rounded-lg bg-slate-100 p-2.5 font-mono text-[11px] leading-relaxed text-slate-700 dark:bg-slate-900 dark:text-slate-300">
              <span className="text-slate-400">&lt;|im_start|&gt;user\n</span>
              <span className="rounded bg-violet-200 px-1 font-bold text-violet-900 dark:bg-violet-900 dark:text-violet-200">
                &lt;|vision_start|&gt;&lt;|image_pad|&gt;&lt;|vision_end|&gt;
              </span>
              <span>图中红杯子在笔记本电脑的左前方还是右后方？</span>
              <span className="text-slate-400">&lt;|im_end|&gt;\n&lt;|im_start|&gt;assistant\n</span>
            </div>
          ),
        },
        {
          step: 2,
          title: '根据预处理传来的 grid_thw=[1, 34, 46] 计算所需座位数',
          desc: '因为 PatchMerger 会把 2×2=4 个小块合并为 1 个视觉 Token，所以 Processor 立刻算出：N_vis = (1 × 34 × 46) ÷ 4 = 391 个座位！',
          visual: (
            <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs">
              <span className="rounded bg-amber-100 px-2.5 py-1 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
                grid_thw = [1, 34, 46]
              </span>
              <span>→</span>
              <span className="rounded bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
                1564 ÷ 4
              </span>
              <span>=</span>
              <span className="rounded bg-violet-600 px-3 py-1 font-bold text-white">
                需要展开 391 个 &lt;|image_pad|&gt;
              </span>
            </div>
          ),
        },
        {
          step: 3,
          title: '把单个 <|image_pad|> 展开为 391 个连续占位符，再 BPE 编码为整数 ID',
          desc: 'BPE 分词器查 151K 词表，把整段对话变成一条一维整数数组 input_ids。所有 391 个视觉坑位暂时都填同一个 ID：151655。',
          visual: (
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
              <span className="rounded border border-slate-300 bg-slate-100 px-2 py-1 dark:border-slate-700 dark:bg-slate-800">
                151644 <span className="text-slate-400">im_start</span>
              </span>
              <span className="rounded border border-violet-400 bg-violet-100 px-2 py-1 font-bold text-violet-800 dark:bg-violet-950/60 dark:text-violet-200">
                151652 <span className="opacity-70">v_start</span>
              </span>
              <span className="rounded border border-amber-400 bg-amber-100 px-2.5 py-1 font-bold text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
                151655 × 391 个 &lt;|image_pad|&gt;
              </span>
              <span className="rounded border border-violet-400 bg-violet-100 px-2 py-1 font-bold text-violet-800 dark:bg-violet-950/60 dark:text-violet-200">
                151653 <span className="opacity-70">v_end</span>
              </span>
              <span className="rounded border border-sky-300 bg-sky-100 px-2 py-1 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200">
                104321 红杯子
              </span>
              <span className="rounded border border-sky-300 bg-sky-100 px-2 py-1 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200">
                ... (共 L=429)
              </span>
            </div>
          ),
        },
      ]}
      takeaway="Tokenizer 阶段并没有处理任何像素——它只是算出图片需要 N_vis 个座位，用特殊 ID 151655 在文本序列里精准占好坑，等待后续视觉特征原位替换。"
    />
  ),

  /* ====================================================================== */
  /* 03. 3D Conv PatchEmbed                                                 */
  /* ====================================================================== */
  'patch-embed': (
    <IntuitionGuide
      analogyTitle="把 14×14 的彩色像素方块，翻译成 ViT 听得懂的 1280 维视觉词向量"
      analogyBody="就像文本要先查词表把「红」变成向量一样，图像也要把每个 14×14 像素小块投影成一个 1280 维特征向量。Qwen2-VL 用 3D 卷积一次打包 2 帧，让图片和视频共用同一把「翻译尺子」。"
      oldWayTitle="图像用 Conv2d，视频另起炉灶或逐帧编码"
      oldWayDesc="如果只用 2D 卷积，处理 16 帧视频就会产生 16 倍的视觉 Token，显存瞬间爆炸，而且底层无法直接捕捉相邻两帧之间的物体运动。"
      qwenWayTitle="统一 Conv3d(kernel=(2,14,14), stride=(2,14,14))"
      qwenWayDesc="视频每 2 帧合并成 1 个时空 Patch，时间维度直接省一半 Token；单张图片复制成 2 帧送进去，在数学上严格等价于 2D 卷积，一套权重通吃图文与视频！"
      steps={[
        {
          step: 1,
          title: '取出红杯子边缘的一个 14×14 像素小块，还原为 5D 时空立方体',
          desc: 'pixel_values 里的第 #420 行（1176 个数）通过 .view(-1, 3, 2, 14, 14) 还原为 RGB 3 通道 × 2 帧 × 14×14 的小立方体。',
          visual: (
            <div className="flex flex-wrap items-center justify-center gap-3 font-mono text-xs">
              <div className="rounded-lg border border-slate-300 bg-slate-100 px-3 py-2 dark:border-slate-700 dark:bg-slate-800">
                行向量 [1176]
              </div>
              <span className="font-bold text-amber-500">→ view →</span>
              <div className="flex items-center gap-1.5 rounded-lg border-2 border-rose-400 bg-rose-50 px-3 py-2 dark:bg-rose-950/50">
                <span className="inline-block h-5 w-5 rounded bg-red-500 shadow-inner" />
                <span className="inline-block h-5 w-5 rounded border border-dashed border-red-400 bg-red-500/80" />
                <span className="ml-1 font-bold text-rose-800 dark:text-rose-200">
                  红杯子 Patch (3, 2, 14, 14)
                </span>
              </div>
            </div>
          ),
        },
        {
          step: 2,
          title: '1,280 个 3D 卷积滤波器同时扫描这个时空立方体',
          desc: '每个滤波器都是一个 (3, 2, 14, 14) 的权重模板：有的专门检测红色色块，有的检测垂直边缘，有的检测弧形杯口或帧间位移。因为 stride = kernel，块与块互不重叠。',
          visual: (
            <div className="grid grid-cols-3 gap-2 text-center font-mono text-[10px]">
              <div className="rounded-lg border border-rose-300 bg-rose-50 p-2 dark:bg-rose-950/40">
                <div className="font-bold text-rose-700 dark:text-rose-300">Filter #0 (红色响应)</div>
                <div className="mt-1 text-sm font-extrabold text-rose-600">+0.84</div>
              </div>
              <div className="rounded-lg border border-amber-300 bg-amber-50 p-2 dark:bg-amber-950/40">
                <div className="font-bold text-amber-700 dark:text-amber-300">Filter #1 (水平边)</div>
                <div className="mt-1 text-sm font-extrabold text-amber-600">-0.31</div>
              </div>
              <div className="rounded-lg border border-indigo-300 bg-indigo-50 p-2 dark:bg-indigo-950/40">
                <div className="font-bold text-indigo-700 dark:text-indigo-300">Filter #1279 (弧线)</div>
                <div className="mt-1 text-sm font-extrabold text-indigo-600">+0.92</div>
              </div>
            </div>
          ),
        },
        {
          step: 3,
          title: '得到 1,564 个 1280 维视觉 Token，整整齐齐排成矩阵',
          desc: '全图 1,564 个 Patch 并行完成 3D 卷积，输出 [1564, 1280] 张量。现在每个小块都拥有了 1280 维的初始局部视觉特征，准备进入 32 层 ViT 互相交流！',
          visual: (
            <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs">
              <span className="rounded bg-amber-100 px-2.5 py-1.5 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
                [1564, 3, 2, 14, 14]
              </span>
              <span className="font-bold text-orange-500">× Conv3d (1.51M参数) →</span>
              <span className="rounded bg-emerald-600 px-3 py-1.5 font-bold text-white">
                hidden_states: [1564, 1280]
              </span>
            </div>
          ),
        },
      ]}
      takeaway="PatchEmbed 本质是一次无重叠 3D 线性投影（1176 → 1280），巧妙地用「单图复制为 2 帧」让图像和视频无缝共享同一套视觉底层卷积核。"
    />
  ),

  /* ====================================================================== */
  /* 04. ViT & Axial 2D-RoPE                                                */
  /* ====================================================================== */
  'vit-2drope': (
    <IntuitionGuide
      analogyTitle="给每个孤立的马赛克块发一张 2D 坐标罗盘，再让它们开 32 轮全局圆桌会议"
      analogyBody="刚走出 PatchEmbed 的每个小块都是「井底之蛙」——红杯子把手的小块根本不知道自己左边是杯身、右上方有一台笔记本电脑。32 层 ViT 编码器就是让全图 1564 个小块互相交换信息，同时用 2D-RoPE 告诉它们彼此精确的上下左右距离。"
      oldWayTitle="固定大小的可学习绝对位置编码（Learned 2D Abs-Pos）"
      oldWayDesc="传统 ViT 预先学死 24×24 = 576 个位置向量。一旦换成 34×46 的高分辨率图，只能硬做双三次插值，位置精度下降、边缘空间感模糊。"
      qwenWayTitle="轴向 2D-RoPE + 675M 共享 ViT + cu_seqlens 零填充打包"
      qwenWayDesc="把每头 80 维拆成「前 40 维按行 h 旋转、后 40 维按列 w 旋转」，任意长宽都能零插值外推！同时用 cu_seqlens 打包不同分辨率图片，彻底消灭 Padding 显存浪费。"
      steps={[
        {
          step: 1,
          title: '为 1,564 个小块贴上各自的二维网格坐标 (h, w)',
          desc: '红杯子所在的某个 Patch 坐标是 (h=24, w=10)，笔记本屏幕中心是 (h=12, w=32)。此时它们只是孤立的局部纹理向量。',
          visual: (
            <div className="grid grid-cols-2 gap-3 font-mono text-xs">
              <div className="rounded-lg border border-rose-300 bg-rose-50 p-2.5 dark:bg-rose-950/40">
                <div className="font-bold text-rose-700 dark:text-rose-300">Patch A（红杯子）</div>
                <div className="mt-1 text-[11px]">坐标 (h=24, w=10) · 局部语义：红色曲面</div>
              </div>
              <div className="rounded-lg border border-sky-300 bg-sky-50 p-2.5 dark:bg-sky-950/40">
                <div className="font-bold text-sky-700 dark:text-sky-300">Patch B（笔记本）</div>
                <div className="mt-1 text-[11px]">坐标 (h=12, w=32) · 局部语义：银灰边框</div>
              </div>
            </div>
          ),
        },
        {
          step: 2,
          title: '轴向 2D-RoPE 旋转 Q 与 K，把相对方位刻进点积里',
          desc: '在 16 个注意力头中（每头 80 维），前 40 维按 h 旋转、后 40 维按 w 旋转。当红杯子(24,10) 与笔记本(12,32) 做注意力点积时，结果自动只依赖相对位移 (Δh=+12 下方, Δw=-22 左侧)！',
          visual: (
            <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs">
              <div className="flex overflow-hidden rounded-lg text-[11px] font-bold text-white">
                <span className="bg-amber-500 px-3 py-1.5">前 40 维：由 h=24 旋转</span>
                <span className="bg-sky-500 px-3 py-1.5">后 40 维：由 w=10 旋转</span>
              </div>
              <span className="font-bold text-violet-500">⇒</span>
              <span className="rounded-lg border border-violet-300 bg-violet-50 px-2.5 py-1.5 font-bold text-violet-800 dark:bg-violet-950/50 dark:text-violet-200">
                相对偏移 (Δh=+12, Δw=−22)
              </span>
            </div>
          ),
        },
        {
          step: 3,
          title: '连续经过 32 层全注意力 + QuickGELU MLP，局部块进化为全局语义',
          desc: '浅层（1~10 层）聚合杯口、杯身与阴影识别出「这是一个红杯子」；深层（20~32 层）结合桌面透视线与笔记本的位置，让每个视觉 Token 都携带了全局场景上下文。',
          visual: (
            <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
              <div className="rounded-lg bg-slate-100 p-2 dark:bg-slate-900">
                <div className="font-mono font-bold text-slate-500">Layer 1–8</div>
                <div className="mt-0.5 font-semibold">边缘 / 颜色 / 纹理</div>
              </div>
              <div className="rounded-lg bg-amber-100/70 p-2 dark:bg-amber-950/40">
                <div className="font-mono font-bold text-amber-700 dark:text-amber-300">Layer 9–20</div>
                <div className="mt-0.5 font-semibold">部件聚合：杯子 / 电脑</div>
              </div>
              <div className="rounded-lg bg-emerald-100/70 p-2 dark:bg-emerald-950/40">
                <div className="font-mono font-bold text-emerald-700 dark:text-emerald-300">Layer 21–32</div>
                <div className="mt-0.5 font-semibold">全局关系与深度线索</div>
              </div>
            </div>
          ),
        },
      ]}
      takeaway="675M 共享 ViT 用 32 层全局注意力把 14×14 局部像素块升华为高层物体语义，并用轴向 2D-RoPE 原生编码了任意分辨率下的二维相对空间偏移。"
    />
  ),

  /* ====================================================================== */
  /* 05. 2x2 PatchMerger                                                    */
  /* ====================================================================== */
  'patch-merger': (
    <IntuitionGuide
      analogyTitle="把 4 张相邻的小拼图合订成 1 张高清大图，同时把语言翻译成 LLM 频道"
      analogyBody="ViT 输出了 1,564 个 1280 维视觉向量，直接塞进大模型不仅太长（注意力计算量是长度的平方！），而且维度（1280）和大模型（7B 为 3584）也对不上。PatchMerger 一箭双雕：把相邻 2×2 的 4 个 Token 打包成 1 个，再通过两层 MLP 翻译到 3584 维。"
      oldWayTitle="Q-Former / Resampler（固定 32~64 个抽象 Query 交叉注意力）"
      oldWayDesc="老式投影器强行把整张图压缩成固定 32 或 64 个抽象向量，虽然省算力，但彻底打乱了二维网格拓扑结构——高分辨率细节和精确空间坐标大面积丢失。"
      qwenWayTitle="局部 2×2 空间拼接 + 两层 GELU MLP（保拓扑 4 倍压缩）"
      qwenWayDesc="只合并物理位置紧挨着的 2×2=4 个 Patch，不跨区域打乱网格！序列长度立减 75%（1564 → 391），同时完美保留「谁在谁左边、谁在谁上面」的二维网格结构。"
      steps={[
        {
          step: 1,
          title: '先做 LayerNorm(1280)，稳定 32 层 ViT 输出的数值分布',
          desc: '对全部 1,564 个 1280 维视觉向量分别做层归一化，消除不同图片亮度或纹理差异带来的数值漂移。',
          visual: (
            <div className="flex items-center justify-center gap-3 font-mono text-xs">
              <span className="rounded bg-amber-100 px-2.5 py-1 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
                [1564, 1280]
              </span>
              <span>→ LayerNorm →</span>
              <span className="rounded bg-yellow-100 px-2.5 py-1 font-bold text-yellow-900 dark:bg-yellow-950/60 dark:text-yellow-200">
                均值0 方差1 的 [1564, 1280]
              </span>
            </div>
          ),
        },
        {
          step: 2,
          title: '零拷贝 .view(-1, 5120)：把 2×2 的 4 个相邻红杯子 Patch 首尾拼接',
          desc: '还记得 Module 01 里 patchify() 提前把 2×2 小块排成了连续序号吗？现在只需一行 .view(-1, 5120)，就把左上、右上、左下、右下 4 个 1280 维向量瞬间拼成一个 5120 维超级向量，Token 数量瞬间除以 4！',
          visual: (
            <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-[11px]">
              <div className="grid grid-cols-2 gap-1">
                {['左上 1280', '右上 1280', '左下 1280', '右下 1280'].map((t) => (
                  <span key={t} className="rounded bg-amber-100 px-2 py-1 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
                    {t}
                  </span>
                ))}
              </div>
              <span className="font-bold text-violet-500">⇒ view ⇒</span>
              <div className="rounded-lg border-2 border-violet-500 bg-violet-50 px-3 py-2 font-bold text-violet-900 dark:bg-violet-950/50 dark:text-violet-200">
                1 个 5120 维合并向量<br />
                <span className="text-[10px] font-normal">总行数 1564 → 391</span>
              </div>
            </div>
          ),
        },
        {
          step: 3,
          title: '两层 GELU MLP 提炼并映射到 LLM 维度（7B 为 3584）',
          desc: '先用 Linear(5120→5120) + GELU 融合 4 个子块之间的局部交互特征，再用 Linear(5120→3584) 精准对齐到 Qwen2-7B 的词向量空间。',
          visual: (
            <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs">
              <span className="rounded bg-violet-100 px-2.5 py-1 text-violet-900 dark:bg-violet-950/60 dark:text-violet-200">
                [391, 5120]
              </span>
              <span>→ Linear+GELU →</span>
              <span className="rounded bg-indigo-100 px-2.5 py-1 text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-200">
                [391, 5120]
              </span>
              <span>→ Linear →</span>
              <span className="rounded bg-sky-600 px-3 py-1 font-bold text-white">
                [391, 3584]
              </span>
            </div>
          ),
        },
      ]}
      takeaway="PatchMerger 用最简洁的「2×2 拼接 + 2层 MLP」将视觉 Token 压缩 4 倍并映射到 LLM 维度，既大幅降显存，又 100% 保留了二维空间网格拓扑。"
    />
  ),

  /* ====================================================================== */
  /* 06. Multimodal Sequence Fusion                                         */
  /* ====================================================================== */
  'multimodal-fusion': (
    <IntuitionGuide
      analogyTitle="「对号入座」：把 391 个占位空壳，原位替换成真正的视觉向量"
      analogyBody="现在文本路径和视觉路径终于会师了！文本路径刚查完词嵌入表，得到了一条长 429、宽 3584 的矩阵，但中间 391 个位置全是毫无意义的占位符向量 E[151655]。masked_scatter 就像精准的「填空器」，把 391 个真正的视觉向量严丝合缝地填进这 391 个槽位。"
      oldWayTitle="在 LLM 内部每层外挂 Cross-Attention（如 Flamingo / Llama-3.2-Vision）"
      oldWayDesc="需要在预训练好的 LLM 内部插入大量新的交叉注意力参数层，架构更复杂、推理框架（如 vLLM）适配成本高。"
      qwenWayTitle="输入层原位替换（Early Token Injection via masked_scatter）"
      qwenWayDesc="不需要改写 LLM 解码器的任何一行注意力结构！图文融合后就是一条标准的 [1, 429, 3584] 序列，纯文本 LLM 的所有优化算子（FlashAttention、PagedAttention）开箱即用。"
      steps={[
        {
          step: 1,
          title: '文本路径查 embed_tokens 词表，得到含空壳的 [1, 429, 3584]',
          desc: '第 15~405 号位置因为 Token ID 都是 151655，所以查出来的 391 行向量一模一样，全是等待覆盖的「占位空壳」。',
          visual: (
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
              <span className="rounded bg-sky-100 px-2 py-1 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200">E[v_start]</span>
              <span className="rounded border border-dashed border-slate-400 bg-slate-100 px-2 py-1 text-slate-400 dark:bg-slate-800">空壳 E[151655]</span>
              <span className="rounded border border-dashed border-slate-400 bg-slate-100 px-2 py-1 text-slate-400 dark:bg-slate-800">空壳 E[151655]</span>
              <span className="text-slate-400">... ×391 ...</span>
              <span className="rounded bg-sky-100 px-2 py-1 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200">E[v_end]</span>
              <span className="rounded bg-sky-100 px-2 py-1 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200">E[红杯子]</span>
            </div>
          ),
        },
        {
          step: 2,
          title: '生成布尔掩码 image_mask = (input_ids == 151655) 并校验数量',
          desc: '系统检查 True 的总数是否严格等于视觉特征数（391 == 391）。若不匹配立即报错，杜绝隐蔽的图文错位 Bug。',
          visual: (
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
              <span className="rounded bg-slate-200 px-2 py-1 text-slate-500 dark:bg-slate-800">False</span>
              <span className="rounded bg-emerald-500 px-2 py-1 font-bold text-white">True</span>
              <span className="rounded bg-emerald-500 px-2 py-1 font-bold text-white">True</span>
              <span className="text-emerald-600 font-bold">... (共 391 个 True) ...</span>
              <span className="rounded bg-slate-200 px-2 py-1 text-slate-500 dark:bg-slate-800">False</span>
              <span className="rounded bg-slate-200 px-2 py-1 text-slate-500 dark:bg-slate-800">False</span>
            </div>
          ),
        },
        {
          step: 3,
          title: '执行 masked_scatter 原位写入，红杯子与文字提问正式同台',
          desc: '所有 True 位置瞬间换成 PatchMerger 输出的 3584 维视觉特征。现在这条序列里既有「红杯子/笔记本的画面」，又有「左前方还是右后方？」的文字提问。',
          visual: (
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
              <span className="rounded bg-sky-100 px-2 py-1 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200">E[v_start]</span>
              <span className="rounded bg-amber-500 px-2 py-1 font-bold text-white">Vis(桌壁)</span>
              <span className="rounded bg-amber-500 px-2 py-1 font-bold text-white">Vis(笔记本)</span>
              <span className="rounded bg-rose-500 px-2 py-1 font-bold text-white">Vis(红杯子)</span>
              <span className="rounded bg-sky-100 px-2 py-1 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200">E[v_end]</span>
              <span className="rounded bg-sky-100 px-2 py-1 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200">E[红杯子]</span>
            </div>
          ),
        },
      ]}
      takeaway="多模态融合没有黑魔法——就是「先查文本词表」+「用 masked_scatter 按掩码把视觉向量原位填进 <|image_pad|> 槽位」，产出统一张量 [1, L, D_llm]。"
    />
  ),

  /* ====================================================================== */
  /* 07. M-RoPE                                                             */
  /* ====================================================================== */
  mrope: (
    <IntuitionGuide
      analogyTitle="给被拉直成一维队列的图像 Token，重新装回「时间 T · 高度 H · 宽度 W」三维 GPS"
      analogyBody="把 17×23 的二维图像网格展平成 391 个一维序列塞进 LLM 后，原本紧挨着的「上下邻居」在序列里被硬生生隔开了 23 步！M-RoPE 把每个注意力头的 128 维拆成三段 [16对 T | 24对 H | 24对 W]，让 LLM 哪怕读着一维序列，脑子里也能瞬间还原出三维时空网格。"
      oldWayTitle="传统 1D-RoPE（把视觉 Token 当普通文字顺着排 0, 1, 2, ..., 390）"
      oldWayDesc="第一行第 0 列的像素编号是 0，它正下方紧挨着的像素编号却是 23！大模型被迫靠死记硬背去猜「隔了 23 个词原来是在正下方」，长宽比一变就彻底晕菜。"
      qwenWayTitle="三维分解 M-RoPE（文本三轴合一，视觉各司其职）"
      qwenWayDesc="文本 Token 三轴填同一个数 (p,p,p) 无损兼容纯文本；图像 Token 填真实网格坐标 (t,h,w)；视频 Token 让 t 随帧推进。且视觉块结束后，后续文本从 max(T,H,W)+1 接着编号，极大节省位置编码跨度！"
      steps={[
        {
          step: 1,
          title: '给前缀文本、图像网格和后缀提问分别分配 (T, H, W) 三维编号',
          desc: '假设前面有 15 个前缀 Token（含 <|vision_start|>，编号 0~14）。那么 17×23 的桌面图从 15 起算：左上角是 (15, 15, 15)，右下角是 (15, 31, 37)！',
          visual: (
            <div className="grid gap-2 font-mono text-[11px] sm:grid-cols-3">
              <div className="rounded-lg bg-sky-50 p-2.5 dark:bg-sky-950/40">
                <div className="font-bold text-sky-700 dark:text-sky-300">前缀文本 (0..14)</div>
                <div className="mt-1">T = H = W = 0, 1, ..., 14</div>
              </div>
              <div className="rounded-lg bg-amber-50 p-2.5 dark:bg-amber-950/40">
                <div className="font-bold text-amber-700 dark:text-amber-300">图像 17×23 网格</div>
                <div className="mt-1">T=15, H∈[15..31], W∈[15..37]</div>
              </div>
              <div className="rounded-lg bg-violet-50 p-2.5 dark:bg-violet-950/40">
                <div className="font-bold text-violet-700 dark:text-violet-300">后续提问 (&lt;|v_end|&gt;起)</div>
                <div className="mt-1">从 max+1 = <strong>38</strong> 起算！(非406)</div>
              </div>
            </div>
          ),
        },
        {
          step: 2,
          title: '把 128 维 head_dim 按 [16, 24, 24] 切给 T / H / W 三个频段',
          desc: '红杯子 (15, 27, 20) 和笔记本 (15, 21, 31) 的旋转角度互不干扰：前 32 维反映时间差 ΔT=0，中间 48 维反映上下差 ΔH=+6（更靠前/下），后 48 维反映左右差 ΔW=−11（更靠左）！',
          visual: (
            <div className="space-y-2 font-mono text-[11px]">
              <div className="flex h-8 w-full overflow-hidden rounded-lg text-center font-bold text-white">
                <div style={{ width: '25%' }} className="flex items-center justify-center bg-rose-500">
                  T 段 (32维) · ΔT=0
                </div>
                <div style={{ width: '37.5%' }} className="flex items-center justify-center bg-amber-500">
                  H 段 (48维) · ΔH=+6 (靠下/前)
                </div>
                <div style={{ width: '37.5%' }} className="flex items-center justify-center bg-sky-500">
                  W 段 (48维) · ΔW=−11 (靠左)
                </div>
              </div>
            </div>
          ),
        },
        {
          step: 3,
          title: '位置预算大瘦身：429 长的序列，最大位置 ID 仅用到 60！',
          desc: '传统 1D-RoPE 会把位置 ID 消耗到 428，而 M-RoPE 因为把 391 个视觉 Token 折叠进了 17×23 的二维坐标里，最大位置编号仅到 60——极大延长了模型处理多图和长视频的外推寿命！',
          visual: (
            <div className="flex flex-wrap items-center justify-around gap-3 font-mono text-xs">
              <div className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                1D-RoPE 最大位置：<strong>428</strong>
              </div>
              <div className="font-bold text-emerald-500">vs</div>
              <div className="rounded-lg border border-emerald-400 bg-emerald-50 px-3 py-1.5 font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                M-RoPE 最大位置：<strong>60</strong>（省 86% 位置跨度！）
              </div>
            </div>
          ),
        },
      ]}
      takeaway="M-RoPE 把 128 维旋转位置编码拆成 T(16对)/H(24对)/W(24对) 三轴：纯文本无缝退化为 1D-RoPE，图文视频获得原生 3D 相对空间坐标与极省位置跨度的双重红利。"
    />
  ),

  /* ====================================================================== */
  /* 08. RMSNorm & Residual Stream                                          */
  /* ====================================================================== */
  'rmsnorm-residual': (
    <IntuitionGuide
      analogyTitle="给深层神经网络装上「稳压器（RMSNorm）」和「直达电梯（残差连接）」"
      analogyBody="28 层甚至 80 层的矩阵连乘就像玩 80 轮传话游戏：数值稍微大一点就会指数爆炸（NaN），稍微小一点就会梯度消失。RMSNorm 负责在每层干活前把向量音量统一调回标准分贝；残差连接（x + SubLayer(x)）则保证原始信息有一条无损直通主干道。"
      oldWayTitle="Post-Norm + LayerNorm（早期 Transformer 做法）"
      oldWayDesc="LayerNorm 既要算均值又要算方差，GPU 访存开销更大；且 Post-Norm 把归一化卡在残差主干道上，超过 24 层时训练极易不稳定。"
      qwenWayTitle="Pre-Norm RMSNorm (FP32 计算) + 双残差流"
      qwenWayDesc="省去减均值步骤，只按均方根缩放（速度提升 ~15~30%），并强制转 FP32 防止 BF16 下溢。归一化放在分支内部，主干残差流始终畅通无阻。"
      steps={[
        {
          step: 1,
          title: '刚进入第 0 层时，视觉向量和文本向量的「音量」可能相差悬殊',
          desc: '比如红杯子的视觉 Token 向量幅度可能是 [8.0, -6.0, 4.0, 10.0]（RMS=7.35），而文字「红杯子」的词嵌入只有 [0.4, -0.3, 0.2, 0.5]（RMS=0.37）。直接算点积会被视觉向量霸屏！',
          visual: (
            <div className="grid gap-2 font-mono text-[11px] sm:grid-cols-2">
              <div className="rounded-lg bg-amber-50 p-2.5 dark:bg-amber-950/40">
                <div className="font-bold text-amber-700 dark:text-amber-300">视觉 Token（幅度大）</div>
                <div className="mt-1">[8.0, -6.0, 4.0, 10.0] → RMS = 7.35</div>
              </div>
              <div className="rounded-lg bg-sky-50 p-2.5 dark:bg-sky-950/40">
                <div className="font-bold text-sky-700 dark:text-sky-300">文本 Token（幅度小）</div>
                <div className="mt-1">[0.4, -0.3, 0.2, 0.5] → RMS = 0.37</div>
              </div>
            </div>
          ),
        },
        {
          step: 2,
          title: 'RMSNorm 各自除以自己的均方根，再乘可学习权重 γ',
          desc: '两个向量除以各自的 RMS 后，瞬间都变成了同一尺度的 [1.09, -0.82, 0.54, 1.36]！跨模态向量立刻处于完全公平的竞争起跑线上。',
          visual: (
            <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs">
              <span className="rounded bg-amber-100 px-2.5 py-1 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
                视觉 ÷ 7.35 = [1.09, -0.82, 0.54, 1.36]
              </span>
              <span className="font-bold text-emerald-500">≈</span>
              <span className="rounded bg-sky-100 px-2.5 py-1 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200">
                文本 ÷ 0.37 = [1.09, -0.82, 0.54, 1.36]
              </span>
            </div>
          ),
        },
        {
          step: 3,
          title: '子层算完增量 Δh，加回未经改动的残差主干道',
          desc: 'Attention 或 SwiGLU 只负责算出「本层新推理出的增量信息 Δh」，然后做 h_new = h_old + Δh。即便某一层暂时没学到新东西，原信息也不会丢失。',
          visual: (
            <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs">
              <span className="rounded bg-slate-100 px-2.5 py-1 dark:bg-slate-800">h_old (原特征)</span>
              <span className="font-bold text-indigo-500">+</span>
              <span className="rounded bg-indigo-100 px-2.5 py-1 text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-200">
                Δh (本层增量推理)
              </span>
              <span className="font-bold text-indigo-500">=</span>
              <span className="rounded bg-emerald-600 px-3 py-1 font-bold text-white">h_new</span>
            </div>
          ),
        },
      ]}
      takeaway="Pre-Norm RMSNorm 统一跨模态向量尺度且比 LayerNorm 更快，配合双残差流让 28~80 层深度解码器稳如磐石。"
    />
  ),

  /* ====================================================================== */
  /* 09. QKV / GQA / KV Cache                                               */
  /* ====================================================================== */
  'qkv-gqa-attention': (
    <IntuitionGuide
      analogyTitle="图书检索室：提问词拿着检索单（Q），去扫视所有图像与前文书签（K）并抄回内容（V）"
      analogyBody="在自注意力层，文本提问里的每个词都会生成 Query（我在找什么），而前面 391 个视觉 Token 和前文词都有各自的 Key（我是谁、我在哪）和 Value（我的具体语义）。当最后一个词准备回答「左前方还是右后方」时，它的 Q 会精准点亮红杯子和笔记本对应的视觉 K，读出两者的位置关系！"
      oldWayTitle="传统多头注意力 MHA（28 个 Q 头配 28 个 KV 头）"
      oldWayDesc="在长图文或多帧视频推理时，每个层都要缓存全部历史 Token 的 K 和 V。28 个 KV 头会让 KV Cache 显存暴涨 7 倍，显卡很快 OOM，Decode 生成速度被显存带宽卡死。"
      qwenWayTitle="分组查询注意力 GQA（28Q / 4KV，7:1 共享）+ QKV Bias"
      qwenWayDesc="保留 28 个 Q 头维持多样化视角（有的头盯颜色、有的头盯左右关系、有的头盯前后遮挡），但让每 7 个 Q 头共享 1 组 KV，KV Cache 显存直降 85.7%！同时保留 QKV 偏置提升长文本稳定性。"
      steps={[
        {
          step: 1,
          title: '投影出 Q / K / V 并注入 M-RoPE 坐标，进入因果注意力打分',
          desc: '提问末尾 Token 发出 Q，与前面所有 429 个位置的 K 做点积。由于因果掩码（Causal Mask），每个词只能看「自己及之前」的图像和文字，不能偷看未来答案。',
          visual: (
            <div className="space-y-1.5 font-mono text-[11px]">
              <div className="text-[10px] text-slate-500">末位 Token 对关键视觉区域的注意力权重示意：</div>
              {[
                { label: 'Vis(红杯子 · 坐标 27,20)', score: 42, color: 'bg-rose-500' },
                { label: 'Vis(笔记本 · 坐标 21,31)', score: 34, color: 'bg-sky-500' },
                { label: 'Text("左前方还是右后方")', score: 16, color: 'bg-violet-500' },
                { label: 'Vis(其他背景墙/桌面)', score: 8, color: 'bg-slate-400' },
              ].map((row) => (
                <div key={row.label} className="flex items-center gap-2">
                  <span className="w-44 shrink-0 truncate">{row.label}</span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div className={`h-full rounded-full ${row.color}`} style={{ width: `${row.score * 2}%` }} />
                  </div>
                  <span className="w-9 text-right font-bold">{row.score}%</span>
                </div>
              ))}
            </div>
          ),
        },
        {
          step: 2,
          title: 'Prefill 阶段把 429 个 K/V 存入 KV Cache；Decode 阶段只算 1 个新词！',
          desc: '生成第 1 个字「左」时，模型已完成 429 个 Token 的 Prefill 并缓存了全部视觉+文本 KV。生成第 2 个字「前」时，只需把「左」这 1 个新 Token 算一次 Q，直接去查缓存里 430 个 KV，不用重跑 ViT 也不用重算前文！',
          visual: (
            <div className="grid gap-2 font-mono text-[11px] sm:grid-cols-2">
              <div className="rounded-lg border border-sky-300 bg-sky-50 p-2.5 dark:bg-sky-950/40">
                <div className="font-bold text-sky-700 dark:text-sky-300">Prefill（首次并行）</div>
                <div className="mt-1">Q: [1, 28, <strong>429</strong>, 128] → 写入 KV Cache (24.6 MB)</div>
              </div>
              <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-2.5 dark:bg-emerald-950/40">
                <div className="font-bold text-emerald-700 dark:text-emerald-300">Decode（逐词极速生成）</div>
                <div className="mt-1">Q: [1, 28, <strong>1</strong>, 128] × Cached KV [1, 4, 430, 128]</div>
              </div>
            </div>
          ),
        },
      ]}
      takeaway="GQA 让文本提问跨模态检索图像中的物体与三维相对位置；通过 7:1 共享 KV 头与 KV Cache 复用，让高分辨率多模态对话既精准又飞快。"
    />
  ),

  /* ====================================================================== */
  /* 10. SwiGLU & LM Head                                                   */
  /* ====================================================================== */
  'swiglu-lmhead': (
    <IntuitionGuide
      analogyTitle="双阀门「过滤提纯车间（SwiGLU）」+ 15 万词表「投票打分板（LM Head）」"
      analogyBody="Attention 刚把红杯子和笔记本的信息都汇总到了末位 Token 向量里，现在轮到 SwiGLU 独立消化这些信息、激活大脑里关于「透视近大远小 = 前方、坐标更小 = 左方」的世界知识；28 层走完后，LM Head 把 3584 维思考结果翻译成 152,064 个候选词的得分，选出最合理的下一个字！"
      oldWayTitle="传统两层 ReLU FFN"
      oldWayDesc="ReLU 简单把负数一刀切为 0，表达能力较弱且容易产生「死亡神经元」；在同等参数量下，语言与推理能力明显弱于门控前馈网络。"
      qwenWayTitle="SwiGLU 双路门控（SiLU Gate ⊗ Up）+ 152K LM Head"
      qwenWayDesc="用 gate_proj 经 SiLU 生成平滑阀门，逐通道控制 up_proj 特征的通过比例；最后经 Final RMSNorm 与 LM Head 输出词表概率，完成自回归解码。"
      steps={[
        {
          step: 1,
          title: 'SwiGLU 双路门控：up_proj 提取 18,944 维特征，gate_proj 当阀门筛选',
          desc: '假设 up_proj 提出了 3 个候选念头：「红杯子在左侧」「笔记本是银色」「桌面是木纹」，而问题只问方位。gate_proj + SiLU 会给「左侧」开大阀门（×0.95），把无关的「木纹」关小阀门（×0.04）！',
          visual: (
            <div className="grid gap-2 font-mono text-[11px] sm:grid-cols-3">
              <div className="rounded-lg border border-emerald-400 bg-emerald-50 p-2 text-center dark:bg-emerald-950/40">
                <div className="font-bold text-emerald-700 dark:text-emerald-300">方位特征 (左前)</div>
                <div className="mt-1">Up(2.4) × Gate(0.95) = <strong>+2.28</strong></div>
              </div>
              <div className="rounded-lg border border-slate-300 bg-slate-50 p-2 text-center dark:border-slate-700 dark:bg-slate-900">
                <div className="font-bold text-slate-600 dark:text-slate-300">颜色特征 (银色)</div>
                <div className="mt-1">Up(1.8) × Gate(0.15) = 0.27</div>
              </div>
              <div className="rounded-lg border border-slate-300 bg-slate-50 p-2 text-center opacity-70 dark:border-slate-700 dark:bg-slate-900">
                <div className="font-bold text-slate-500">背景特征 (木纹)</div>
                <div className="mt-1">Up(1.5) × Gate(0.04) = 0.06</div>
              </div>
            </div>
          ),
        },
        {
          step: 2,
          title: '走完 28 层后，LM Head 把末位向量投影到 152,064 维词表打分',
          desc: '第 28 层的末位 Token 向量 [1, 1, 3584] 经过 Final RMSNorm 和 lm_head 矩阵乘法，立刻算出词表中 152,064 个词各自的原始分数（Logits）。',
          visual: (
            <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs">
              <span className="rounded bg-indigo-100 px-2.5 py-1 text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-200">
                h_28[-1]: [1, 1, 3584]
              </span>
              <span>× W_lm →</span>
              <span className="rounded bg-rose-600 px-3 py-1 font-bold text-white">
                logits: [1, 1, 152,064]
              </span>
            </div>
          ),
        },
        {
          step: 3,
          title: 'Softmax 转为概率并采样输出，循环拼出完整空间推理解答',
          desc: '「左前方」拿下最高概率 84.2% 被选中输出！随后把它追加到输入末尾继续下一轮 Decode，直到生成 <|im_end|>（151645）停止。',
          visual: (
            <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs">
              <span className="rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white">
                「左前方」 84.2% ✓
              </span>
              <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                「左边」 8.6%
              </span>
              <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-slate-400 dark:bg-slate-800">
                「右后方」 0.0%
              </span>
            </div>
          ),
        },
      ]}
      takeaway="SwiGLU 用「双路门控」提纯跨模态推理特征，LM Head + Softmax 则完成从 3584 维隐藏向量到自然语言答案的最后一公里。"
    />
  ),
};
