
export interface ShotData {
  id: number;
  startTime: string; 
  endTime: string;   
  description: string;
  professionalVideoDescription: string; // 新增：专业视听综合描述词
  // 专业影视字段
  cameraMovement: string;   // 运镜方式
  shotSize: string;         // 景别
  aiPromptEn: string;       // AI生图提示词 (EN)
  aiPromptZh: string;       // AI生图提示词 (ZH)
  imageToVideoPrompt: string; // AI图生视频提示词
  transitionAction: string;   // 切换至下一帧的动作/转场提示
  dialogue?: string;        // 对白
  narration?: string;       // 旁白
  music?: string;           // 音乐
  soundEffects?: string;    // 音效
  cameraAngle?: string;
  mood?: string;
  imageUrl?: string;        // AI 生成的分镜预览图
}

export interface AnalysisResult {
  shots: ShotData[];
  summary: string;
}

export interface VideoFile {
  file: File;
  previewUrl: string;
  base64Data?: string;
  mimeType: string;
}

export type AnalysisSensitivity = 'low' | 'medium' | 'high';

export interface ModelParameters {
  temperature: number;
  topP: number;
  sensitivity: AnalysisSensitivity;
  targetStyle: string;
}

export enum ProcessingStatus {
  IDLE = 'IDLE',
  READING = 'READING',
  ANALYZING = 'ANALYZING',
  STORYBOARDING = 'STORYBOARDING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}
