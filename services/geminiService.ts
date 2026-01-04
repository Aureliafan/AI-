
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult, ModelParameters } from "../types";

// 定义多维度影视解构 Schema
const shotSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    startTime: { type: Type.STRING, description: "开始时间 (MM:SS)" },
    endTime: { type: Type.STRING, description: "结束时间 (MM:SS)" },
    description: { type: Type.STRING, description: "画面基础内容中文描述" },
    professionalVideoDescription: { 
      type: Type.STRING, 
      description: "【核心】专业画面视频描述词。这是一个综合性的段落，必须包含：运镜方式、景别、AI生图风格、I2V动态描述、对白旁白要点、音乐及音效质感。语言需极其专业且富有电影感。" 
    },
    cameraMovement: { type: Type.STRING, description: "运镜 (如: Dolly In, Pan Left, Tilt Up)" },
    shotSize: { type: Type.STRING, description: "景别 (如: Extreme Close-up, Wide Shot, Medium Shot)" },
    aiPromptEn: { type: Type.STRING, description: "专业 AI 生图提示词 (English)" },
    aiPromptZh: { type: Type.STRING, description: "AI 生图提示词 (中文)" },
    imageToVideoPrompt: { type: Type.STRING, description: "图生视频动态描述，包含物理运动和光影变化" },
    transitionAction: { type: Type.STRING, description: "与下镜的动作衔接逻辑" },
    dialogue: { type: Type.STRING, description: "对白" },
    narration: { type: Type.STRING, description: "旁白" },
    music: { type: Type.STRING, description: "BGM 风格" },
    soundEffects: { type: Type.STRING, description: "SFX 音效" },
    cameraAngle: { type: Type.STRING, description: "机位角度" },
    mood: { type: Type.STRING, description: "画面氛围" }
  },
  required: [
    "startTime", "endTime", "description", "professionalVideoDescription", "cameraMovement", "shotSize", 
    "aiPromptEn", "aiPromptZh", "imageToVideoPrompt", "transitionAction"
  ]
};

const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING, description: "视频全片视听风格总结" },
    shots: { type: Type.ARRAY, items: shotSchema }
  },
  required: ["summary", "shots"]
};

const formatTimePrompt = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
};

export const analyzeVideoContent = async (
  base64Data: string,
  mimeType: string,
  modelName: string,
  parameters: ModelParameters,
  timeRange?: { start: number; end: number }
): Promise<AnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const systemInstruction = `你是一位世界级的影视总监和 AI 导演。
你的任务是深度拆解视频，并为每一个镜头生成一份极致专业的“画面视频描述词”。

这个“画面视频描述词”必须是一个高度凝练的段落，严谨地包含以下视角分析：
1. 运镜方式：如“推、拉、摇、移”的物理轨迹。
2. 景别：如“特写、全景”的画幅控制。
3. AI提示词风格：描述其艺术流派与视觉质感。
4. AI图生视频提示词：描述画面内的动态物理变化规律。
5. 音轨要素：对白、旁白、背景音乐(BGM)及环境音效(SFX)的质感。

请确保输出的文字具有电影工业级的严谨性，若用户指定了特定风格，请在描述词中重点体现该风格。`;

  let userPrompt = "开始全维度深度分析。";
  if (parameters.targetStyle) {
    userPrompt += ` 风格要求: "${parameters.targetStyle}"。`;
  }
  if (timeRange) {
    userPrompt += ` 分析片段: ${formatTimePrompt(timeRange.start)} - ${formatTimePrompt(timeRange.end)}。`;
  }

  const response = await ai.models.generateContent({
    model: modelName,
    contents: {
      parts: [
        { inlineData: { mimeType, data: base64Data } },
        { text: userPrompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: analysisSchema,
      temperature: parameters.temperature,
      topP: parameters.topP,
      systemInstruction
    }
  });

  const result = JSON.parse(response.text) as AnalysisResult;
  result.shots = result.shots.map((s, i) => ({ ...s, id: i + 1 }));
  return result;
};

export const generateStoryboardFrame = async (prompt: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts: [{ text: `Cinematic storyboard, professional concept art, high resolution, film grain: ${prompt}` }] },
    config: { imageConfig: { aspectRatio: "16:9" } }
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
  }
  throw new Error("Generation failed");
};
