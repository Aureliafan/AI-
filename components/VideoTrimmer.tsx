import React, { useState, useEffect, useRef } from 'react';
import { Clock } from 'lucide-react';

interface VideoTrimmerProps {
  duration: number;
  startTime: number;
  endTime: number;
  onChange: (start: number, end: number) => void;
}

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

const VideoTrimmer: React.FC<VideoTrimmerProps> = ({ duration, startTime, endTime, onChange }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState<'start' | 'end' | null>(null);

  // Helper to calculate percentage position
  const getPercent = (time: number) => (time / duration) * 100;

  const handleMouseDown = (type: 'start' | 'end') => (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    setIsDragging(type);
  };

  useEffect(() => {
    const handleMove = (clientX: number) => {
      if (!isDragging || !trackRef.current) return;

      const rect = trackRef.current.getBoundingClientRect();
      const percent = Math.min(Math.max(0, (clientX - rect.left) / rect.width), 1);
      const newTime = percent * duration;

      if (isDragging === 'start') {
        // Ensure start doesn't overlap end (min 1 second gap)
        const validStart = Math.min(newTime, endTime - 1);
        onChange(validStart, endTime);
      } else {
        // Ensure end doesn't overlap start (min 1 second gap)
        const validEnd = Math.max(newTime, startTime + 1);
        onChange(startTime, validEnd);
      }
    };

    const handleMouseMove = (e: MouseEvent) => handleMove(e.clientX);
    const handleTouchMove = (e: TouchEvent) => handleMove(e.touches[0].clientX);

    const handleUp = () => setIsDragging(null);

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleUp);
      document.addEventListener('touchmove', handleTouchMove);
      document.addEventListener('touchend', handleUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleUp);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleUp);
    };
  }, [isDragging, duration, startTime, endTime, onChange]);

  return (
    <div className="w-full bg-slate-800/80 p-4 rounded-xl border border-slate-700 select-none">
      <div className="flex justify-between items-center mb-3 text-xs font-mono text-slate-400">
        <div className="flex items-center space-x-2">
          <span className="text-blue-400 font-bold">{formatTime(startTime)}</span>
          <span>起始</span>
        </div>
        <div className="flex items-center space-x-1 text-slate-500">
          <Clock size={12} />
          <span>选定长度: {Math.max(0, Math.floor(endTime - startTime))}s</span>
        </div>
        <div className="flex items-center space-x-2">
          <span>结束</span>
          <span className="text-blue-400 font-bold">{formatTime(endTime)}</span>
        </div>
      </div>

      <div className="relative h-10 flex items-center" ref={trackRef}>
        {/* Track Background */}
        <div className="absolute left-0 right-0 h-2 bg-slate-700 rounded-full"></div>

        {/* Selected Range Fill */}
        <div 
          className="absolute h-2 bg-gradient-to-r from-blue-600 to-blue-400 rounded-full"
          style={{ 
            left: `${getPercent(startTime)}%`, 
            width: `${getPercent(endTime) - getPercent(startTime)}%` 
          }}
        ></div>

        {/* Start Handle */}
        <div 
          className="absolute w-6 h-6 bg-white rounded-full shadow-lg shadow-black/50 cursor-ew-resize flex items-center justify-center hover:scale-110 transition-transform z-10 group"
          style={{ left: `${getPercent(startTime)}%`, transform: 'translateX(-50%)' }}
          onMouseDown={handleMouseDown('start')}
          onTouchStart={handleMouseDown('start')}
        >
          <div className="w-1 h-3 bg-slate-400 rounded-full group-hover:bg-blue-500"></div>
          {/* Tooltip */}
          {isDragging === 'start' && (
            <div className="absolute -top-8 bg-blue-600 text-white text-[10px] px-2 py-1 rounded font-mono">
              {formatTime(startTime)}
            </div>
          )}
        </div>

        {/* End Handle */}
        <div 
          className="absolute w-6 h-6 bg-white rounded-full shadow-lg shadow-black/50 cursor-ew-resize flex items-center justify-center hover:scale-110 transition-transform z-10 group"
          style={{ left: `${getPercent(endTime)}%`, transform: 'translateX(-50%)' }}
          onMouseDown={handleMouseDown('end')}
          onTouchStart={handleMouseDown('end')}
        >
          <div className="w-1 h-3 bg-slate-400 rounded-full group-hover:bg-blue-500"></div>
           {/* Tooltip */}
           {isDragging === 'end' && (
            <div className="absolute -top-8 bg-blue-600 text-white text-[10px] px-2 py-1 rounded font-mono">
              {formatTime(endTime)}
            </div>
          )}
        </div>
      </div>
      
      <p className="text-[10px] text-slate-500 text-center mt-2">
        拖动滑块截取需要分析的片段
      </p>
    </div>
  );
};

export default VideoTrimmer;