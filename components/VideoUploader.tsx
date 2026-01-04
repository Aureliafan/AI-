import React, { useCallback } from 'react';
import { VideoFile } from '../types';
import { Upload, FileVideo, AlertCircle } from 'lucide-react';

interface VideoUploaderProps {
  onVideoSelected: (video: VideoFile) => void;
  isLoading: boolean;
}

const MAX_SIZE_MB = 100; // Increased limit to 100MB
const MAX_DURATION_SEC = 180; // 3 minutes limit

const VideoUploader: React.FC<VideoUploaderProps> = ({ onVideoSelected, isLoading }) => {
  const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // 1. Check File Size
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      alert(`为了确保浏览器性能，本演示应用限制视频大小为 ${MAX_SIZE_MB}MB 以内。`);
      return;
    }

    // 2. Check Video Duration
    const url = URL.createObjectURL(file);
    const tempVideo = document.createElement('video');
    tempVideo.preload = 'metadata';
    tempVideo.src = url;

    tempVideo.onloadedmetadata = () => {
      const duration = tempVideo.duration;
      
      if (duration > MAX_DURATION_SEC) {
        alert(`上传失败：视频时长限制为 3 分钟以内。\n当前视频时长：${Math.floor(duration)} 秒。`);
        URL.revokeObjectURL(url); // Clean up invalid URL
        return;
      }

      // 3. Duration is valid, proceed to read file content
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        // Extract pure Base64 (remove data:video/mp4;base64, prefix)
        const base64Data = result.split(',')[1];
        
        onVideoSelected({
          file,
          previewUrl: url, // Use the already created URL
          base64Data,
          mimeType: file.type
        });
      };
      reader.readAsDataURL(file);
    };

    tempVideo.onerror = () => {
      alert("无法解析视频文件，请检查文件是否损坏。");
      URL.revokeObjectURL(url);
    };

  }, [onVideoSelected]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-700 rounded-2xl bg-slate-800/50 hover:bg-slate-800/80 transition-all cursor-pointer relative group">
      <input
        type="file"
        accept="video/*"
        onChange={handleFileChange}
        disabled={isLoading}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed z-10"
      />
      
      <div className="flex flex-col items-center space-y-4 text-slate-400 group-hover:text-slate-200 transition-colors">
        {isLoading ? (
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        ) : (
          <div className="p-4 bg-slate-700/50 rounded-full group-hover:bg-blue-600/20 group-hover:text-blue-400 transition-all">
            <Upload size={32} />
          </div>
        )}
        
        <div className="text-center">
          <p className="text-lg font-medium">点击或拖拽上传视频</p>
          <p className="text-sm text-slate-500 mt-1">
            支持 MP4, WebM, MOV <br/>
            (最大 {MAX_SIZE_MB}MB, 时长 &lt; 3分钟)
          </p>
        </div>
      </div>
    </div>
  );
};

export default VideoUploader;