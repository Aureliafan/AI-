
import React, { useState, useRef, useEffect } from 'react';
import { VideoFile, AnalysisResult, ProcessingStatus, ModelParameters, AnalysisSensitivity, ShotData } from './types';
import VideoUploader from './components/VideoUploader';
import ShotCard from './components/ShotCard';
import VideoTrimmer from './components/VideoTrimmer';
import StoryboardGrid from './components/StoryboardGrid';
import { analyzeVideoContent, generateStoryboardFrame } from './services/geminiService';
import { Settings, Sparkles, Video, PlayCircle, AlertTriangle, RotateCcw, Film, Sliders, X, Upload, Scissors, Trash2, Layers, Zap, Eye, Download, FileVideo, Palette, ChevronDown, BrainCircuit, LayoutGrid, Loader2 } from 'lucide-react';

const STYLE_GROUPS = [
  {
    label: "影视风格 (Cinematic)",
    options: [
      { id: 'Original', label: '原画质感 (Original)', value: 'Realistic, 8k resolution, raw footage, cinematic atmosphere' },
      { id: 'WesAnderson', label: '韦斯·安德森 (Wes Anderson)', value: 'Wes Anderson style, symmetrical composition, pastel colors, whimsical' },
      { id: 'WongKarWai', label: '王家卫 (Wong Kar-wai)', value: 'Wong Kar-wai style, motion blur, neon moody lighting, nostalgic' }
    ]
  },
  {
    label: "二次元 & 动漫 (Anime)",
    options: [
      { id: 'Ghibli', label: '吉卜力 (Studio Ghibli)', value: 'Studio Ghibli hand-painted style, peaceful nature' },
      { id: 'Makoto', label: '新海诚 (Makoto Shinkai)', value: 'Makoto Shinkai style, vibrant sky, dramatic lens flares' },
      { id: 'SpiderVerse', label: '平行宇宙 (Spider-Verse)', value: 'Spider-Verse style, halftone dots, chromatic aberration, comic book aesthetic' }
    ]
  },
  {
    label: "3D & 艺术 (Art)",
    options: [
      { id: 'Unreal', label: '虚幻引擎5 (UE5)', value: 'Unreal Engine 5 render, cinematic lighting, hyper-realistic' },
      { id: 'OilPainting', label: '油画 (Oil Painting)', value: 'Classic oil painting style, thick brush strokes, impressionistic' }
    ]
  }
];

const DEFAULT_STYLE = STYLE_GROUPS[0].options[0].value;

const App: React.FC = () => {
  const [modelName, setModelName] = useState<string>('gemini-3-pro-preview');
  const [modelParams, setModelParams] = useState<ModelParameters>({
    temperature: 0.1,
    topP: 0.8,        
    sensitivity: 'high',
    targetStyle: DEFAULT_STYLE
  });
  const [showSettings, setShowSettings] = useState(false);
  const [video, setVideo] = useState<VideoFile | null>(null);
  const [duration, setDuration] = useState(0);
  const [trimRange, setTrimRange] = useState({ start: 0, end: 0 });
  const [status, setStatus] = useState<ProcessingStatus>(ProcessingStatus.IDLE);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);

  const handleLoadedMetadata = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const d = e.currentTarget.duration;
    setDuration(d);
    setTrimRange({ start: 0, end: d });
  };

  const handleStartAnalysis = async () => {
    if (!video) return;
    setStatus(ProcessingStatus.ANALYZING);
    setErrorMsg(null);
    setResult(null);

    try {
      const data = await analyzeVideoContent(video.file, video.mimeType, modelName, modelParams, trimRange);
      setResult(data);
      setStatus(ProcessingStatus.STORYBOARDING);
      
      const topShots = data.shots.slice(0, 9);
      const imageFailures: string[] = [];
      for (let i = 0; i < topShots.length; i += 3) {
        await Promise.all(topShots.slice(i, i + 3).map(async shot => {
          try {
            const imageUrl = await generateStoryboardFrame(shot.aiPromptEn);
            setResult(prev => prev ? {
              ...prev,
              shots: prev.shots.map(s => s.id === shot.id ? { ...s, imageUrl } : s)
            } : null);
          } catch (error) {
            const message = error instanceof Error ? error.message : "未知错误";
            imageFailures.push(`镜头 ${shot.id}: ${message}`);
            setResult(prev => prev ? {
              ...prev,
              shots: prev.shots.map(s => s.id === shot.id ? { ...s, imageError: message } : s)
            } : null);
          }
        }));
      }
      if (imageFailures.length) {
        setErrorMsg(`视频分析已完成，但 ${imageFailures.length} 张分镜图生成失败：${imageFailures.join("；")}`);
      }

      setStatus(ProcessingStatus.COMPLETED);
    } catch (err: unknown) {
      setStatus(ProcessingStatus.ERROR);
      setErrorMsg(err instanceof Error ? err.message : "分析出错。");
    }
  };

  const handleExport = () => {
    if (!result) return;
    let txt = `【专业影视视听分析报告 - 全维度版】\n`;
    txt += `文件名: ${video?.file.name}\n`;
    txt += `生成时间: ${new Date().toLocaleString()}\n`;
    txt += `目标风格: ${modelParams.targetStyle}\n`;
    txt += `------------------------------------------------\n\n`;

    result.shots.forEach(s => {
      txt += `镜头 #${s.id} [时码: ${s.startTime} - ${s.endTime}]\n`;
      txt += `[基础描述] ${s.description}\n`;
      txt += `[专业视听描述] ${s.professionalVideoDescription}\n`;
      txt += `[技术拆解] 景别:${s.shotSize} | 运镜:${s.cameraMovement} | 氛围:${s.mood}\n`;
      txt += `[AI指令] 生图(EN): ${s.aiPromptEn}\n`;
      txt += `[AI指令] I2V词: ${s.imageToVideoPrompt}\n`;
      txt += `[动作衔接] ${s.transitionAction}\n`;
      txt += `[音频分析] 对白:${s.dialogue} | 旁白:${s.narration} | 音乐:${s.music} | 音效:${s.soundEffects}\n`;
      txt += `------------------------------------------------\n\n`;
    });
    const blob = new Blob([txt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `professional_storyboard_report_${Date.now()}.txt`; a.click();
  };

  const jumpToTime = (timeStr: string) => {
    if (videoRef.current) {
      const [m, s] = timeStr.split(':').map(Number);
      videoRef.current.currentTime = m * 60 + s;
      videoRef.current.play();
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200">
      <header className="fixed top-0 left-0 right-0 h-16 bg-[#1e293b]/80 backdrop-blur-md border-b border-slate-700 z-50 flex items-center justify-between px-6">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white"><Video size={18} /></div>
          <h1 className="text-xl font-bold text-white tracking-tight">AI 影视导演助手</h1>
        </div>
        <div className="flex items-center space-x-4">
          <div className="hidden md:flex items-center space-x-2 bg-slate-800 rounded-lg px-3 py-1.5 border border-slate-700 shadow-inner">
            <BrainCircuit size={14} className="text-purple-400" />
            <input type="text" value={modelName} onChange={e => setModelName(e.target.value)} className="bg-transparent text-xs text-white outline-none w-44 font-mono" />
          </div>
          <button onClick={() => setShowSettings(!showSettings)} className="p-2 bg-slate-800 rounded-lg border border-slate-700 hover:bg-slate-700 transition-colors shadow-lg"><Sliders size={18} /></button>
        </div>
      </header>

      <main className="pt-24 pb-12 px-6 max-w-7xl mx-auto flex flex-col">
        {!video ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-8 animate-fade-in py-20">
            <div className="text-center space-y-4">
              <h2 className="text-5xl font-black text-white bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400">深度解构，视听如神</h2>
              <p className="text-slate-400 text-lg max-w-2xl">搭载 Gemini 3 Pro 引擎。深度拆解镜头运镜、景别及音轨，生成专业 I2V 指令及九宫格概念分镜图。</p>
            </div>
            <div className="w-full max-w-xl h-64 shadow-2xl"><VideoUploader onVideoSelected={setVideo} isLoading={false} /></div>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="lg:w-5/12 space-y-6">
              <div className="sticky top-24">
                <div className="rounded-2xl overflow-hidden bg-black border border-slate-700 aspect-video shadow-2xl relative">
                  <video ref={videoRef} src={video.previewUrl} controls className="w-full h-full" onLoadedMetadata={handleLoadedMetadata} />
                </div>
                <div className="mt-4">
                  {duration > 0 && <VideoTrimmer duration={duration} startTime={trimRange.start} endTime={trimRange.end} onChange={(s, e) => setTrimRange({ start: s, end: e })} />}
                </div>
                
                <div className="mt-4 bg-slate-800 p-5 rounded-2xl border border-slate-700 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                       <FileVideo size={16} className="text-blue-400" />
                       <span className="text-xs font-bold text-slate-300 truncate max-w-[200px]">{video.file.name}</span>
                    </div>
                    <button onClick={() => setVideo(null)} className="p-1.5 hover:bg-red-500/10 rounded-lg text-slate-500 hover:text-red-400 transition-all"><Trash2 size={16}/></button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-900/50 p-2.5 rounded-xl border border-slate-700/50">
                      <label className="text-[10px] text-slate-500 uppercase font-black block mb-1">目标画风</label>
                      <select value={modelParams.targetStyle} onChange={e => setModelParams({...modelParams, targetStyle: e.target.value})} className="w-full bg-transparent text-xs text-white outline-none cursor-pointer">
                        {STYLE_GROUPS.flatMap(g => g.options).map(o => <option key={o.id} value={o.value}>{o.label}</option>)}
                      </select>
                    </div>
                    <div className="bg-slate-900/50 p-2.5 rounded-xl border border-slate-700/50">
                      <label className="text-[10px] text-slate-500 uppercase font-black block mb-1">拆解精度</label>
                      <select value={modelParams.sensitivity} onChange={e => setModelParams({...modelParams, sensitivity: e.target.value as any})} className="w-full bg-transparent text-xs text-white outline-none cursor-pointer">
                        <option value="low">概览 (Low)</option><option value="medium">标准 (Med)</option><option value="high">极致 (High)</option>
                      </select>
                    </div>
                  </div>
                  <button 
                    onClick={handleStartAnalysis} disabled={status === ProcessingStatus.ANALYZING || status === ProcessingStatus.STORYBOARDING}
                    className="w-full py-4 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white rounded-xl font-black text-sm shadow-xl flex items-center justify-center space-x-2 transition-all transform active:scale-95 active:shadow-inner"
                  >
                    {status === ProcessingStatus.ANALYZING ? (
                      <><Loader2 className="animate-spin" size={18}/><span>正在深度解构影视语言...</span></>
                    ) : status === ProcessingStatus.STORYBOARDING ? (
                      <><Loader2 className="animate-spin" size={18}/><span>正在绘制 AI 分镜概念图...</span></>
                    ) : (
                      <><Sparkles size={18}/><span>开启专业级解构分析</span></>
                    )}
                  </button>
                  {errorMsg && <div className="text-red-400 text-xs text-center flex items-center justify-center bg-red-400/10 p-2 rounded-lg border border-red-400/20"><AlertTriangle size={14} className="mr-1.5" />{errorMsg}</div>}
                </div>
              </div>
            </div>

            <div className="lg:w-7/12 flex flex-col space-y-6">
              {/* 分镜图九宫格 - 置顶展示 */}
              {(result || status === ProcessingStatus.ANALYZING || status === ProcessingStatus.STORYBOARDING) && (
                <StoryboardGrid shots={result?.shots || []} onJump={jumpToTime} />
              )}
              
              {result && (
                <div className="flex-1 bg-slate-900/40 rounded-2xl border border-slate-700 overflow-hidden flex flex-col shadow-2xl">
                  <div className="p-4 border-b border-slate-700 bg-slate-800/50 flex justify-between items-center">
                    <h3 className="font-bold text-white flex items-center tracking-tight"><LayoutGrid className="mr-2 text-green-400" size={18}/> 详细视听分镜清单 (Total: {result.shots.length})</h3>
                    <button onClick={handleExport} className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-[10px] font-bold rounded-lg flex items-center transition-colors shadow-sm"><Download size={14} className="mr-1.5"/>导出全维度报告</button>
                  </div>
                  <div className="p-4 space-y-4 overflow-y-auto max-h-[1000px]">
                    {result.shots.map(s => <ShotCard key={s.id} shot={s} onJumpToTime={jumpToTime} />)}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
