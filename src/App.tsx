import { useState } from 'react';
import { Camera, Heart, Sparkles, Star, Smile, Video, ArrowRight, ArrowLeft } from 'lucide-react';
import { CapturedShot } from './types';
import CameraBooth from './components/CameraBooth';
import PhotoSelector from './components/PhotoSelector';
import GridCustomizer from './components/GridCustomizer';

type AppStep = 'intro' | 'shooting' | 'selecting' | 'customizing';

export default function App() {
  const [step, setStep] = useState<AppStep>('intro');
  const [shots, setShots] = useState<CapturedShot[]>([]);
  const [selectedShots, setSelectedShots] = useState<CapturedShot[]>([]);

  // Sound enablement click-through handler
  const handleStartShooting = () => {
    // Resume AudioContext context via a user-gesture triggers standard playbacks
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        const tempCtx = new AudioContextClass();
        tempCtx.resume();
      }
    } catch (e) {
      console.log('Audio init skipped');
    }
    setStep('shooting');
  };

  const handleShootingComplete = (completedShots: CapturedShot[]) => {
    setShots(completedShots);
    setStep('selecting');
  };

  const handleSelectionComplete = (selected: CapturedShot[]) => {
    setSelectedShots(selected);
    setStep('customizing');
  };

  const handleRestart = () => {
    // Revoke old object URLs to release memory leaks
    shots.forEach((shot) => {
      if (shot.videoUrl) {
        URL.revokeObjectURL(shot.videoUrl);
      }
    });
    
    setShots([]);
    setSelectedShots([]);
    setStep('intro');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50/40 via-stone-50/60 to-indigo-50/40 text-zinc-800 flex flex-col items-center justify-between font-sans selection:bg-rose-100 selection:text-rose-900">
      
      {/* Global Header */}
      <header className="w-full bg-white/80 backdrop-blur-md border-b border-rose-100/40 sticky top-0 z-40 transition-all duration-300 shadow-sm shadow-rose-100/10">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={handleRestart}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-rose-400 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-rose-400/20">
              <Camera className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h1 className="text-sm font-black text-zinc-900 tracking-tight flex items-center gap-1">
                인생네컷 스튜디오
                <span className="text-[9px] font-black tracking-widest text-rose-500 bg-rose-50 border border-rose-100 px-1.5 py-0.5 rounded-md uppercase">
                  LIVE
                </span>
              </h1>
              <p className="text-[9px] font-extrabold text-indigo-400 tracking-widest">MEMORIES IN MOTION</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-zinc-500 bg-white/90 border border-zinc-100 px-3 py-1 rounded-full hidden sm:inline-block shadow-sm">
              오늘의 날씨: 설렘 가득 🌸
            </span>
            <div className="flex items-center gap-1.5 text-xs font-bold text-rose-500 bg-rose-50 px-3 py-1 rounded-full border border-rose-100 shadow-sm animate-pulse">
              <Heart className="w-3.5 h-3.5 fill-current" />
              움직이는 기록
            </div>
          </div>
        </div>
      </header>

      {/* Main Screen Content Router */}
      <main className="w-full flex-1 flex items-center justify-center py-8">
        
        {step === 'intro' && (
          <div className="w-full max-w-4xl mx-auto px-4 flex flex-col md:flex-row items-center gap-10 py-4 animate-fadeIn">
            
            {/* Intro Details Panel */}
            <div className="flex-1 space-y-6 text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 bg-rose-50 border border-rose-100/80 text-rose-600 px-3 py-1.5 rounded-full text-xs font-bold tracking-wider shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-rose-400 animate-spin" />
                웹캠 기반 4컷 셀프 스튜디오 (가상 촬영 지원 🧸)
              </div>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-zinc-900 tracking-tight leading-[1.18]">
                가장 소중한 순간을<br />
                <span className="bg-gradient-to-r from-rose-500 to-indigo-600 bg-clip-text text-transparent underline decoration-rose-200/80 decoration-wavy decoration-2">움직이는 네컷</span>으로.
              </h2>

              <p className="text-zinc-500 text-sm sm:text-base leading-relaxed max-w-lg font-medium">
                간편하게 웹캠을 활용해 소중한 이 순간의 감성을 남겨보세요.<br />
                단순한 사진을 넘어, 셔터를 누르기 전 <strong>3초 동안의 따뜻한 움직임</strong>까지 생생한 비디오 파일로 소장할 수 있습니다.
              </p>

              {/* Progress Stepper cards */}
              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="bg-white/80 border border-rose-100/50 p-4 rounded-2xl shadow-md shadow-rose-100/5 text-center backdrop-blur-sm">
                  <div className="w-8 h-8 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center font-black text-xs mx-auto mb-2.5">1</div>
                  <h4 className="text-xs font-bold text-zinc-800">3초 모션 촬영</h4>
                  <p className="text-[10px] text-zinc-400 mt-1 leading-tight font-medium">포즈마다 3초 모션 녹화</p>
                </div>
                <div className="bg-white/80 border border-rose-100/50 p-4 rounded-2xl shadow-md shadow-rose-100/5 text-center backdrop-blur-sm">
                  <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center font-black text-xs mx-auto mb-2.5">2</div>
                  <h4 className="text-xs font-bold text-zinc-800">최고의 4장 선택</h4>
                  <p className="text-[10px] text-zinc-400 mt-1 leading-tight font-medium">6장 촬영 후 4장 픽</p>
                </div>
                <div className="bg-white/80 border border-rose-100/50 p-4 rounded-2xl shadow-md shadow-rose-100/5 text-center backdrop-blur-sm">
                  <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center font-black text-xs mx-auto mb-2.5">3</div>
                  <h4 className="text-xs font-bold text-zinc-800">테두리 & 비디오</h4>
                  <p className="text-[10px] text-zinc-400 mt-1 leading-tight font-medium">커스텀 인화 & 영상 다운</p>
                </div>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-center md:justify-start gap-3">
                <button
                  onClick={handleStartShooting}
                  className="px-8 py-4 bg-gradient-to-r from-rose-400 to-indigo-500 hover:from-rose-500 hover:to-indigo-600 text-white font-bold rounded-xl transition-all shadow-lg shadow-rose-400/20 hover:shadow-rose-400/30 flex items-center justify-center gap-2 group transform active:scale-95 text-base cursor-pointer"
                >
                  무료로 촬영 입장하기
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>

            {/* Premium Booth Mockup Display Card */}
            <div className="w-full max-w-[340px] md:max-w-none md:w-[320px] shrink-0">
              <div className="bg-white border border-rose-100/60 rounded-3xl p-5 shadow-xl relative overflow-hidden flex flex-col items-center">
                
                {/* Simulated Lens Ring Accent */}
                <div className="w-14 h-14 rounded-full border-4 border-rose-50 bg-stone-900 flex items-center justify-center mb-6 shadow-inner relative">
                  <div className="w-5 h-5 rounded-full bg-zinc-800 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                  </div>
                  <div className="absolute top-1 right-2 w-1.5 h-1.5 rounded-full bg-white/20" />
                </div>

                {/* Simulated Photo Strip on Home screen with beautiful warm frames */}
                <div className="w-full bg-amber-50/50 text-zinc-800 p-4 rounded-xl shadow-md border border-amber-100/50 flex flex-col gap-2.5">
                  <div className="aspect-[4/3] rounded-lg bg-gradient-to-tr from-pink-100 to-amber-100 flex items-center justify-center relative overflow-hidden border border-white">
                    <span className="text-[9px] font-bold tracking-widest text-zinc-500 uppercase">🧸 WELCOME</span>
                    <Heart className="w-4 h-4 text-rose-400 absolute bottom-2 right-2 fill-current opacity-80" />
                  </div>
                  <div className="aspect-[4/3] rounded-lg bg-gradient-to-tr from-sky-100 to-rose-100 flex items-center justify-center relative overflow-hidden border border-white">
                    <span className="text-[9px] font-bold tracking-widest text-zinc-500 uppercase">🌸 SMILE</span>
                    <Smile className="w-4 h-4 text-amber-500 absolute bottom-2 right-2 fill-current opacity-80" />
                  </div>
                  <div className="aspect-[4/3] rounded-lg bg-gradient-to-tr from-violet-100 to-sky-100 flex items-center justify-center relative overflow-hidden border border-white">
                    <span className="text-[9px] font-bold tracking-widest text-zinc-500 uppercase">✨ TOGETHER</span>
                    <Star className="w-4 h-4 text-indigo-400 absolute bottom-2 right-2 fill-current opacity-80" />
                  </div>
                  <div className="aspect-[4/3] rounded-lg bg-gradient-to-tr from-rose-100 to-orange-100 flex items-center justify-center relative overflow-hidden border border-white">
                    <span className="text-[9px] font-bold tracking-widest text-zinc-500 uppercase">💖 MEMORIES</span>
                    <Video className="w-4 h-4 text-rose-400 absolute bottom-2 right-2 animate-pulse" />
                  </div>
                  <div className="text-center pt-2 pb-0.5 font-bold text-[9px] tracking-widest text-zinc-400 select-none uppercase">
                    ♥ Our Pastel Studio ♥
                  </div>
                </div>

                {/* Absolute sparkle details */}
                <div className="absolute top-12 -left-4 w-10 h-10 bg-rose-200 rounded-full blur-xl opacity-40 animate-pulse" />
                <div className="absolute bottom-16 -right-6 w-14 h-14 bg-indigo-200 rounded-full blur-xl opacity-40 animate-pulse" />
              </div>
            </div>

          </div>
        )}

        {step === 'shooting' && (
          <CameraBooth
            onComplete={handleShootingComplete}
            onCancel={handleRestart}
          />
        )}

        {step === 'selecting' && (
          <PhotoSelector
            shots={shots}
            onComplete={handleSelectionComplete}
            onCancel={handleRestart}
          />
        )}

        {step === 'customizing' && (
          <GridCustomizer
            selectedShots={selectedShots}
            onRestart={handleRestart}
          />
        )}

      </main>

      {/* Global Footer */}
      <footer className="w-full bg-white/60 border-t border-rose-100/30 py-4.5 text-center mt-12 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 text-xs text-zinc-400 font-medium">
          <p>© 2026 인생네컷 스튜디오. All rights reserved.</p>
          <p className="mt-1 text-[9px] text-zinc-300">웹캠 스트림 및 녹화 데이터는 서버로 절대 전송되지 않으며, 완전히 브라우저 내에서 안전하게 실시간 처리됩니다.</p>
        </div>
      </footer>

    </div>
  );
}
