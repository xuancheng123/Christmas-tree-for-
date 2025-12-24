
import React, { useState, useRef } from 'react';
import { HandData, TreeState, PhotoData } from '../types';

interface OverlayProps {
  photos: PhotoData[];
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handData: HandData;
  treeState: TreeState;
  focusedPhotoId: string | null;
}

const Overlay: React.FC<OverlayProps> = ({ photos, onUpload, handData, treeState, focusedPhotoId }) => {
  const [panelOpen, setPanelOpen] = useState(true);
  const [musicUrl, setMusicUrl] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const handleMusicSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (audioRef.current) {
        audioRef.current.src = musicUrl;
        audioRef.current.play();
        setIsPlaying(true);
    }
  };

  const toggleMusic = () => {
    if (audioRef.current) {
        if (isPlaying) audioRef.current.pause();
        else audioRef.current.play();
        setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-between py-6 px-10">
      {/* Top Title Section - Reduced size and increased tracking */}
      <div className="text-center w-full mt-2">
        <h1 className="text-2xl md:text-3xl tracking-[0.4em] whitespace-nowrap font-cursive bg-gradient-to-b from-[#fceabb] via-[#d4af37] to-[#fceabb] bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(212,175,55,0.4)]">
          Merry Christmas for 小蝶
        </h1>
        <div className="h-[1px] w-64 bg-gradient-to-r from-transparent via-[#d4af37] to-transparent mx-auto opacity-30 mt-1" />
      </div>

      <audio ref={audioRef} loop />

      {/* Right Side Memory Panel */}
      <div className={`fixed right-8 top-1/2 -translate-y-1/2 transition-all duration-700 ${panelOpen ? 'translate-x-0' : 'translate-x-[calc(100%+2rem)]'} pointer-events-auto`}>
          <div className="relative group">
              <button 
                onClick={() => setPanelOpen(!panelOpen)}
                className="absolute -left-10 top-1/2 -translate-y-1/2 w-8 h-20 bg-[#111]/80 backdrop-blur-md border border-[#d4af37]/30 rounded-l-xl flex items-center justify-center text-[#d4af37] hover:bg-[#d4af37]/10 transition-colors"
              >
                {panelOpen ? '›' : '‹'}
              </button>

              <div className="w-80 glass-panel rounded-2xl p-8 border-[#d4af37]/40 shadow-[0_0_40px_rgba(0,0,0,0.5)]">
                <div className="text-center mb-8">
                    <h2 className="text-[#d4af37] font-serif tracking-[0.15em] text-xl uppercase border-b border-[#d4af37]/20 pb-4">
                        Memory Panel
                    </h2>
                </div>

                <div className="space-y-6">
                    <label className="block group/btn">
                        <div className="w-full bg-transparent border border-[#d4af37]/40 text-[#d4af37] py-4 rounded-xl flex items-center justify-center gap-3 cursor-pointer group-hover/btn:bg-[#d4af37]/10 transition-all font-serif italic text-lg shadow-inner">
                            <span>添加照片</span>
                            <input type="file" multiple accept="image/*" className="hidden" onChange={onUpload} />
                        </div>
                    </label>

                    <div className="pt-4 border-t border-[#d4af37]/10">
                        <p className="text-[#d4af37] text-xs uppercase tracking-widest mb-3 text-center">自定义音乐</p>
                        <form onSubmit={handleMusicSubmit} className="flex flex-col gap-2">
                            <input 
                                type="text"
                                placeholder="输入音频链接 (mp3/wav)"
                                value={musicUrl}
                                onChange={(e) => setMusicUrl(e.target.value)}
                                className="w-full bg-black/40 border border-[#d4af37]/20 rounded-lg px-3 py-2 text-[10px] text-[#d4af37] focus:outline-none focus:border-[#d4af37]/50"
                            />
                            <div className="flex gap-2">
                                <button type="submit" className="flex-1 bg-[#d4af37]/20 text-[#d4af37] text-[10px] py-2 rounded-lg hover:bg-[#d4af37]/30 transition-colors uppercase tracking-widest">
                                    导入并播放
                                </button>
                                <button 
                                    type="button" 
                                    onClick={toggleMusic}
                                    className="px-3 bg-[#d4af37]/20 text-[#d4af37] rounded-lg hover:bg-[#d4af37]/30"
                                >
                                    {isPlaying ? '⏸' : '▶'}
                                </button>
                            </div>
                        </form>
                    </div>

                    <div className="text-center space-y-2 pt-4">
                        <p className="text-[#d4af37]/60 text-xs tracking-widest uppercase">
                            创造属于你的圣诞记忆
                        </p>
                        <div className="h-[1px] w-12 bg-[#d4af37]/30 mx-auto" />
                        <p className="text-[#d4af37] text-[10px] tracking-widest uppercase font-light">
                            {photos.length} 记忆已存
                        </p>
                    </div>
                </div>
              </div>
          </div>
      </div>

      {/* Hand Gesture Status Indicator */}
      <div className="w-full flex justify-between items-end">
          <div className="flex flex-col gap-4">
              <div className="glass-panel px-6 py-4 rounded-full text-[10px] text-[#d4af37] flex items-center gap-4 tracking-[0.2em] uppercase pointer-events-auto border-[#d4af37]/20 shadow-lg">
                  <div className={`w-2 h-2 rounded-full ${handData.detected ? 'bg-green-400 shadow-[0_0_12px_rgba(74,222,128,0.8)]' : 'bg-red-500 animate-pulse shadow-[0_0_12px_rgba(239,68,68,0.8)]'}`} />
                  {handData.detected ? 'Visual Link Active' : 'Seeking Hands...'}
              </div>
          </div>

          <div className="glass-panel p-4 rounded-3xl flex gap-6 border-[#d4af37]/10 pointer-events-auto">
            {[
                { icon: '✊', active: handData.isFist },
                { icon: '🖐️', active: handData.isOpen },
                { icon: '👌', active: handData.isGrabbing }
            ].map((g, i) => (
                <div key={i} className={`text-2xl transition-all duration-500 ${g.active ? 'scale-125 brightness-150' : 'opacity-20 grayscale scale-90'}`}>
                    {g.icon}
                </div>
            ))}
          </div>
      </div>

      {focusedPhotoId && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-md pointer-events-auto flex flex-col items-center justify-center z-50">
            <div className="text-[#d4af37] font-cursive text-5xl mb-12 tracking-widest animate-pulse">
                Captured Memory
            </div>
            <button 
                onClick={() => window.location.reload()}
                className="text-[#d4af37] border border-[#d4af37]/40 px-12 py-4 rounded-full hover:bg-[#d4af37]/10 transition-all uppercase tracking-[0.3em] text-xs shadow-xl"
            >
                Return to Tree
            </button>
        </div>
      )}
    </div>
  );
};

export default Overlay;
