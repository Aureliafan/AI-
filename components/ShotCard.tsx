
import React, { useState } from 'react';
import { ShotData } from '../types';
import { 
  Clock, Camera, Film, Copy, Check, Move, Maximize, 
  Sparkles, Video, Music, Mic2, ArrowRightCircle, Clapperboard
} from 'lucide-react';

interface Props {
  shot: ShotData;
  onJumpToTime: (time: string) => void;
}

const ShotCard: React.FC<Props> = ({ shot, onJumpToTime }) => {
  const [copied, setCopied] = useState<string | null>(null);
  const [tab, setTab] = useState<'visual' | 'prompts' | 'audio'>('visual');

  const copy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const Tag = ({ icon: Icon, label, value, color }: any) => (
    <div className={`flex items-center space-x-1.5 px-2 py-1 rounded bg-slate-900/50 border border-slate-700/50 ${color}`}>
      <Icon size={11} />
      <span className="text-[10px] uppercase opacity-50 font-bold">{label}:</span>
      <span className="text-[10px] font-bold">{value}</span>
    </div>
  );

  return (
    <div className="bg-slate-800/80 border border-slate-700 rounded-xl overflow-hidden hover:border-slate-500 transition-all shadow-lg">
      {/* 顶部状态栏 */}
      <div className="bg-slate-900/60 px-4 py-2 border-b border-slate-700 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => onJumpToTime(shot.startTime)}
            className="flex items-center space-x-1 px-2 py-0.5 bg-blue-600/20 text-blue-400 rounded text-xs font-mono border border-blue-500/30 hover:bg-blue-600/30"
          >
            <Clock size={12} />
            <span>{shot.startTime} - {shot.endTime}</span>
          </button>
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">Shot #{shot.id}</span>
        </div>
        <div className="flex bg-slate-800 rounded p-0.5">
          {['visual', 'prompts', 'audio'].map(t => (
            <button 
              key={t} onClick={() => setTab(t as any)}
              className={`px-3 py-1 text-[10px] font-bold uppercase rounded transition-all ${tab === t ? 'bg-slate-700 text-white' : 'text-slate-500 hover:text-slate-300'}`}
            >
              {t === 'visual' ? '影视分析' : t === 'prompts' ? 'AI指令' : '音频'}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4">
        {tab === 'visual' && (
          <div className="space-y-4 animate-fade-in">
            <div className="grid grid-cols-2 gap-2">
              <Tag icon={Maximize} label="景别" value={shot.shotSize} color="text-emerald-400" />
              <Tag icon={Move} label="运镜" value={shot.cameraMovement} color="text-purple-400" />
              <Tag icon={Camera} label="角度" value={shot.cameraAngle || 'Standard'} color="text-blue-400" />
              <Tag icon={Sparkles} label="氛围" value={shot.mood || 'Default'} color="text-amber-400" />
            </div>
            
            <div className="space-y-3">
              <div>
                <h4 className="text-[10px] font-bold text-slate-500 uppercase mb-1.5 flex items-center">
                  <Film size={12} className="mr-1"/> 画面基础描述
                </h4>
                <p className="text-sm text-slate-300 bg-slate-900/30 p-2.5 rounded-lg border border-slate-700/30">
                  {shot.description}
                </p>
              </div>

              {/* 新增：专业画面视频描述词 */}
              <div className="relative group">
                <h4 className="text-[10px] font-bold text-blue-400 uppercase mb-1.5 flex items-center justify-between">
                  <div className="flex items-center">
                    <Clapperboard size={12} className="mr-1"/> 专业视听综合描述词
                  </div>
                  <button 
                    onClick={() => copy(shot.professionalVideoDescription, 'pro')}
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-500 hover:text-white"
                  >
                    {copied === 'pro' ? <Check size={10} className="text-green-500"/> : <Copy size={10}/>}
                  </button>
                </h4>
                <p className="text-xs text-slate-200 bg-blue-600/5 p-3 rounded-lg border border-blue-500/20 leading-relaxed italic border-l-4 border-l-blue-500">
                  {shot.professionalVideoDescription}
                </p>
              </div>
            </div>

            <div className="bg-indigo-900/10 border border-indigo-500/20 p-2.5 rounded-lg">
              <h4 className="text-[10px] font-bold text-indigo-400 uppercase mb-1 flex items-center"><ArrowRightCircle size={12} className="mr-1"/> 转场/衔接动作 (Transition)</h4>
              <p className="text-xs text-indigo-200/80 italic">{shot.transitionAction}</p>
            </div>
          </div>
        )}

        {tab === 'prompts' && (
          <div className="space-y-3 animate-fade-in">
            <div className="bg-slate-900 rounded-lg p-3 border border-slate-700 relative group">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] font-bold text-slate-500 flex items-center uppercase"><Sparkles size={11} className="mr-1"/> AI 生图词 (EN)</span>
                <button onClick={() => copy(shot.aiPromptEn, 'en')} className="text-slate-500 hover:text-white">
                  {copied === 'en' ? <Check size={12} className="text-green-500"/> : <Copy size={12}/>}
                </button>
              </div>
              <p className="text-[11px] font-mono text-slate-300 leading-relaxed select-all">{shot.aiPromptEn}</p>
            </div>
            <div className="bg-slate-900 rounded-lg p-3 border border-blue-900/30 relative group">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] font-bold text-blue-400 flex items-center uppercase"><Video size={11} className="mr-1"/> 图生视频指令 (I2V)</span>
                <button onClick={() => copy(shot.imageToVideoPrompt, 'i2v')} className="text-slate-500 hover:text-white">
                  {copied === 'i2v' ? <Check size={12} className="text-green-500"/> : <Copy size={12}/>}
                </button>
              </div>
              <p className="text-[11px] font-mono text-blue-100/70 italic leading-relaxed select-all">{shot.imageToVideoPrompt}</p>
            </div>
          </div>
        )}

        {tab === 'audio' && (
          <div className="space-y-3 animate-fade-in">
            <div className="grid grid-cols-1 gap-2">
              <div className="bg-slate-900/40 p-2 rounded-lg border border-slate-700 flex items-start space-x-3">
                <Mic2 size={14} className="text-rose-400 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-[11px] text-slate-300"><span className="opacity-40">对白:</span> {shot.dialogue || '无'}</p>
                  <p className="text-[11px] text-slate-300"><span className="opacity-40">旁白:</span> {shot.narration || '无'}</p>
                </div>
              </div>
              <div className="bg-slate-900/40 p-2 rounded-lg border border-slate-700 flex items-center space-x-3">
                <Music size={14} className="text-cyan-400" />
                <p className="text-[11px] text-slate-300"><span className="opacity-40 uppercase mr-1">BGM:</span> {shot.music || '无'}</p>
              </div>
              <div className="bg-slate-900/40 p-2 rounded-lg border border-slate-700 flex items-center space-x-3">
                <Music size={14} className="text-amber-400 opacity-50" />
                <p className="text-[11px] text-slate-300"><span className="opacity-40 uppercase mr-1">SFX:</span> {shot.soundEffects || '无'}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShotCard;
