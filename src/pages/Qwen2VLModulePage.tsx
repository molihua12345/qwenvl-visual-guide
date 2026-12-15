import React from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { QWEN2VL_MODULES } from '../data/qwen2vlSpecs';
import { QWEN2VL_MODULE_CONTENTS } from '../data/qwen2vlModuleContents';
import { QWEN2VL_INTUITION_GUIDES } from '../data/qwen2vlIntuitionGuides';
import { ModulePageShell } from '../components/ModulePageShell';
import { ModuleArchitectureDiagram } from '../components/ModuleArchitectureDiagrams';
import {
  DynamicResolutionWidget,
  PatchEmbedWidget,
  Vision2DRoPEWidget,
  PatchMergerWidget,
} from '../components/widgets/VisionWidgets';
import {
  TokenizerWidget,
  MultimodalFusionWidget,
  MRoPEWidget,
  RMSNormWidget,
  GQAAttentionWidget,
  SwiGLUDecodeWidget,
} from '../components/widgets/FusionAndLLMWidgets';

export const Qwen2VLModulePage: React.FC = () => {
  const { moduleId } = useParams<{ moduleId: string }>();
  const meta = QWEN2VL_MODULES.find((m) => m.id === moduleId);

  if (!meta || !moduleId || !QWEN2VL_MODULE_CONTENTS[moduleId]) {
    return <Navigate to="/qwen2-vl" replace />;
  }

  const content = QWEN2VL_MODULE_CONTENTS[moduleId];

  const widgetMap: Record<string, React.ReactNode> = {
    'dynamic-resolution': <DynamicResolutionWidget />,
    'tokenizer-special': <TokenizerWidget />,
    'patch-embed': <PatchEmbedWidget />,
    'vit-2drope': <Vision2DRoPEWidget />,
    'patch-merger': <PatchMergerWidget />,
    'multimodal-fusion': <MultimodalFusionWidget />,
    mrope: <MRoPEWidget />,
    'rmsnorm-residual': <RMSNormWidget />,
    'qkv-gqa-attention': <GQAAttentionWidget />,
    'swiglu-lmhead': <SwiGLUDecodeWidget />,
  };

  return (
    <ModulePageShell
      meta={meta}
      architectureDiagram={<ModuleArchitectureDiagram moduleId={moduleId} />}
      layer1Intuition={QWEN2VL_INTUITION_GUIDES[moduleId] ?? content.layer1Intuition}
      layer2Math={content.layer2Math}
      layer3Widget={widgetMap[moduleId]}
      layer4Code={content.layer4Code}
      spatialLens={content.spatialLens}
    />
  );
};
