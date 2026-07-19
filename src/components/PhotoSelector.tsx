import { useState } from 'react';
import { Check, Info, Sparkles, ArrowRight, Play } from 'lucide-react';
import { CapturedShot } from '../types';

interface PhotoSelectorProps {
  shots: CapturedShot[];
  onComplete: (selectedShots: CapturedShot[]) => void;
  onCancel: () => void;
}

export default function PhotoSelector({ shots, onComplete, onCancel }: PhotoSelectorProps) {
  // Ordered selection of up to 4 shots
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  const handleSelect = (id: number) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        // Deselect
        return prev.filter((item) => item !== id);
      } else {
        // Select (limit to 4)
        if (prev.length < 4) {
          return [...prev, id];
        } else {
          // If already 4, replace the oldest one or notify
          return [...prev.slice(1), id];
        }
      }
    });
  };

  const isSelected = (id: number) => selectedIds.includes(id);
  const getSelectOrder = (id: number) => selectedIds.indexOf(id) + 1;

  const handleNext = () => {
    if (selectedIds.length !== 4) return;
    
    // Map selected IDs back to ordered CapturedShot array
    const orderedSelectedShots = selectedIds.map(
      (id) => shots.find((shot) => shot.id === id)!
    );
    onComplete(orderedSelectedShots);
  };

  return (
    <div className="flex flex-col items-center justify-between min-h-[80vh] w-full max-w-5xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="w-full flex items-center justify-between mb-4 border-b border-zinc-100 pb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-600" />
          <h2 className="text-xl font-bold text-zinc-900 tracking-tight">
            포즈 선택하기
            <span className="ml-2 text-xs font-semibold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">
              4장 선택 필수
            </span>
          </h2>
        </div>
        <button
          onClick={onCancel}
          className="text-sm font-medium text-zinc-500 hover:text-zinc-800 transition-colors"
        >
          다시 촬영하기
        </button>
      </div>

      {/* Info Notice */}
      <div className="w-full bg-indigo-50/50 border border-indigo-100 rounded-xl p-3.5 mb-6 text-sm text-indigo-800 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong>팁:</strong> 사진을 선택하는 <strong>순서(1~4)대로</strong> 최종 네컷 프레임에 배치됩니다!
          <br />사진 위에 마우스를 올리면(또는 탭하면) 촬영 당시의 <strong>3초 움직임 비디오</strong>가 재생됩니다.
        </div>
      </div>

      {/* 6 Shots Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-6 w-full flex-1">
        {shots.map((shot) => {
          const selected = isSelected(shot.id);
          const order = getSelectOrder(shot.id);
          const isHovered = hoveredId === shot.id;

          return (
            <div
              key={shot.id}
              onClick={() => handleSelect(shot.id)}
              onMouseEnter={() => setHoveredId(shot.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={`group aspect-[4/3] rounded-2xl overflow-hidden relative cursor-pointer border-3 bg-zinc-100 transition-all duration-300 transform hover:scale-[1.02] ${
                selected
                  ? 'border-indigo-600 shadow-md shadow-indigo-600/10'
                  : 'border-zinc-200 hover:border-zinc-400 shadow-sm'
              }`}
            >
              {/* Image or Hover Loop Video */}
              {isHovered && shot.videoUrl ? (
                <video
                  src={shot.videoUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover scale-x-[-1]"
                />
              ) : (
                <img
                  src={shot.photoUrl}
                  alt={`Shot ${shot.id}`}
                  className="w-full h-full object-cover scale-x-[-1]"
                  referrerPolicy="no-referrer"
                />
              )}

              {/* Indicator of Hover Loop Playback */}
              {!isHovered && shot.videoUrl && (
                <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-[2px] rounded-full p-1 text-white opacity-80 group-hover:opacity-100 transition-opacity">
                  <Play className="w-3 h-3 fill-current" />
                </div>
              )}

              {/* Selection Checkbox & Badge Overlay */}
              <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors" />

              {/* Shot Index Label */}
              <div className="absolute top-3 left-3 bg-zinc-900/80 backdrop-blur-md text-white font-bold text-xs px-2 py-0.5 rounded-full border border-zinc-700/50 shadow-sm">
                #{shot.id}
              </div>

              {/* Selected State overlay */}
              {selected ? (
                <div className="absolute inset-0 bg-indigo-900/20 backdrop-blur-[0.5px] flex items-center justify-center transition-all">
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-lg transform scale-110 border-2 border-white animate-fade-in-down">
                      <Check className="w-6 h-6 stroke-[3]" />
                    </div>
                    <span className="bg-indigo-950/90 text-white text-xs font-extrabold px-3 py-1 rounded-full border border-indigo-700/30">
                      {order}번째 컷
                    </span>
                  </div>
                </div>
              ) : (
                <div className="absolute top-3 right-3 w-6 h-6 rounded-full border-2 border-white bg-black/40 group-hover:bg-black/60 transition-colors flex items-center justify-center">
                  <div className="w-2.5 h-2.5 rounded-full bg-white opacity-0 group-hover:opacity-50 transition-opacity" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Selected Shots Bar / Footer Actions */}
      <div className="w-full mt-8 border-t border-zinc-100 pt-6 flex flex-col md:flex-row items-center justify-between gap-5">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-zinc-500">선택한 구성:</span>
          <div className="flex gap-2">
            {Array.from({ length: 4 }).map((_, i) => {
              const selectedId = selectedIds[i];
              const shot = selectedId ? shots.find((s) => s.id === selectedId) : null;

              return (
                <div
                  key={i}
                  className={`w-14 h-14 md:w-16 md:h-16 rounded-xl border-2 overflow-hidden relative bg-zinc-50 flex items-center justify-center text-xs font-bold ${
                    shot ? 'border-indigo-600 shadow-inner' : 'border-dashed border-zinc-200 text-zinc-300'
                  }`}
                >
                  {shot ? (
                    <>
                      <img
                        src={shot.photoUrl}
                        alt="Thumbnail"
                        className="w-full h-full object-cover scale-x-[-1]"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-indigo-900/10" />
                      <div className="absolute bottom-0 inset-x-0 bg-indigo-600 text-[10px] text-white font-extrabold text-center py-0.5">
                        {i + 1}
                      </div>
                    </>
                  ) : (
                    <span>{i + 1}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <button
          onClick={handleNext}
          disabled={selectedIds.length !== 4}
          className="w-full md:w-auto py-3 px-8 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-200 disabled:text-zinc-400 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-indigo-600/15 flex items-center justify-center gap-2"
        >
          네컷 프레임 만들기
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
