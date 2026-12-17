
import React from 'react';
import { ShotData } from '../types';
import { Image as ImageIcon, Loader2, Camera, Clock, Maximize, Move } from 'lucide-react';

interface Props {
  shots: ShotData[];
  onJump: (time: string) => void;
}

const StoryboardGrid: React.FC<Props> = ({ shots, onJump }) => {
  // 仅显示前9个分镜
  const gridShots = shots.slice(0, 9);
  const placeholders = Array.from({ length: Math.max(0, 9 - gridShots.length) });

  return (
    <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6 shadow-2xl backdrop-blur-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-white text-lg font-black flex items-center tracking-tight">
            <ImageIcon className="mr-2.5 text-blue-500" size={20} />
            AI 九宫格分镜墙 (Concept Board)
          </h3>
          <p className="text-[10px] text-slate-500 mt-1 uppercase font-bold tracking-widest">Pre-visualization based on analyzed shots</p>
        </div>
        <div className="flex items-center space-x-2">
           <span className="text-[10px] font-black text-blue-400 bg-blue-400/10 px-2 py-1 rounded border border-blue-400/20">3x3 GRID</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
        {gridShots.map((shot) => (
          <div 
            key={shot.id} 
            onClick={() => onJump(shot.startTime)}
            className="group relative aspect-video bg-slate-950 rounded-2xl overflow-hidden border border-slate-700/50 cursor-pointer hover:border-blue-500 hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-300"
          >
            {/* 背景图或加载状态 */}
            {shot.imageUrl ? (
              <img 
                src={shot.imageUrl} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                alt={`shot-${shot.id}`} 
              />
            ) : shot.imageError ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center space-y-2 bg-slate-900/80 p-4 text-center">
                <ImageIcon className="text-red-400" size={24} />
                <span className="text-[10px] text-red-300">分镜图生成失败</span>
                <span className="text-[9px] text-slate-500">{shot.imageError}</span>
              </div>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center space-y-3 bg-slate-900/50 backdrop-blur-sm">
                <Loader2 className="animate-spin text-blue-400/40" size={24} />
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Rendering AI Frame...</span>
              </div>
            )}
            
            {/* 顶部标签 - 镜头编号 & 时间 */}
            <div className="absolute top-0 left-0 right-0 p-3 flex justify-between items-start opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-[-10px] group-hover:translate-y-0 bg-gradient-to-b from-black/80 to-transparent">
               <span className="bg-blue-600 text-white text-[10px] font-black px-2 py-0.5 rounded shadow-lg">SHOT #{shot.id}</span>
               <div className="flex items-center text-[10px] font-mono text-white/80 bg-black/40 px-1.5 py-0.5 rounded backdrop-blur-md">
                 <Clock size={10} className="mr-1"/>
                 {shot.startTime}
               </div>
            </div>

            {/* 底部详细影视信息面板 */}
            <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/95 via-black/60 to-transparent transition-all duration-300">
              <div className="flex flex-wrap gap-1.5 mb-2">
                <div className="flex items-center text-[9px] font-black text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-1.5 py-0.5 rounded uppercase">
                  <Maximize size={9} className="mr-1"/> {shot.shotSize || 'Standard'}
                </div>
                <div className="flex items-center text-[9px] font-black text-purple-400 bg-purple-400/10 border border-purple-400/20 px-1.5 py-0.5 rounded uppercase">
                  <Move size={9} className="mr-1"/> {shot.cameraMovement || 'Fixed'}
                </div>
              </div>
              <p className="text-[11px] text-slate-200 line-clamp-1 group-hover:line-clamp-none transition-all duration-300 font-medium">
                {shot.description}
              </p>
            </div>

            {/* Hover 扫光效果 */}
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-tr from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </div>
        ))}
        
        {/* 空白占位符 */}
        {placeholders.map((_, i) => (
          <div 
            key={`placeholder-${i}`} 
            className="aspect-video bg-slate-900/30 border-2 border-slate-800 border-dashed rounded-2xl flex flex-col items-center justify-center text-slate-800"
          >
            <ImageIcon size={28} className="opacity-10" />
            <span className="text-[9px] mt-2 font-black uppercase tracking-widest opacity-20">Pending Analysis</span>
          </div>
        ))}
      </div>

      <div className="mt-5 pt-4 border-t border-slate-700/50 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center text-[10px] text-slate-500 font-bold">
            <div className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5"></div>
            自动景别识别
          </div>
          <div className="flex items-center text-[10px] text-slate-500 font-bold">
            <div className="w-2 h-2 rounded-full bg-purple-500 mr-1.5"></div>
            动态运镜解构
          </div>
        </div>
        <p className="text-[9px] text-slate-600 font-bold uppercase italic">
          * Storyboard frames are AI-hallucinated based on shot descriptions
        </p>
      </div>
    </div>
  );
};

export default StoryboardGrid;
