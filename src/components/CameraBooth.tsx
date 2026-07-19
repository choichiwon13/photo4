import { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, RefreshCw, Sparkles, Video, HelpCircle, Palette, Layers, Sliders, Check } from 'lucide-react';
import { CapturedShot } from '../types';
import { playBeep, playShutterSound } from '../utils/sound';
import { VIRTUAL_BACKGROUNDS } from '../utils/config';
import { drawScenicBackground, drawScenicOverlay, drawUserSilhouette, drawVirtualAvatar } from '../utils/backdrop';
import { useSelfieSegmentation } from '../hooks/useSelfieSegmentation';

interface CameraBoothProps {
  onComplete: (shots: CapturedShot[]) => void;
  onCancel: () => void;
}

type TabType = 'guide' | 'bg';
type BgMode = 'ai' | 'chromakey' | 'frame';

// Simple Helper Component to render the scenic background visually inside selection buttons
function BackgroundPreviewCanvas({ bgId }: { bgId: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 160;
    canvas.height = 100;

    const time = 1000; // static preview time
    if (bgId === 'none') {
      // Draw actual camera mockup
      ctx.fillStyle = '#18181b';
      ctx.fillRect(0, 0, 160, 100);
      
      // Draw camera icon
      ctx.fillStyle = '#ffffff';
      ctx.font = '22px "Inter", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('📸', 80, 50);
    } else {
      drawScenicBackground(ctx, 160, 100, bgId, time);
      drawScenicOverlay(ctx, 160, 100, bgId, time);
    }
  }, [bgId]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-24 object-cover rounded-lg border border-zinc-200 shadow-sm"
    />
  );
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, width, height, radius);
  } else {
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }
}

export default function CameraBooth({ onComplete, onCancel }: CameraBoothProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isReady, setIsReady] = useState(false);
  const [virtualCameraMode, setVirtualCameraMode] = useState<boolean>(false);

  // Shooting State
  const [isShooting, setIsShooting] = useState(false);
  const [currentShotIndex, setCurrentShotIndex] = useState(0); // 0 to 5
  const [countdown, setCountdown] = useState(3);
  const [flashActive, setFlashActive] = useState(false);
  const [capturedShots, setCapturedShots] = useState<CapturedShot[]>([]);
  const [isCountingDown, setIsCountingDown] = useState(false);
  const [showGrid, setShowGrid] = useState(true);

  // Sidebar Controls State
  const [activeTab, setActiveTab] = useState<TabType>('bg'); // default to backgrounds tab to let user know it exists
  const [selectedBg, setSelectedBg] = useState<string>('none');
  const [bgMode, setBgMode] = useState<BgMode>('frame');
  const [chromaPreset, setChromaPreset] = useState<'green' | 'blue' | 'magenta'>('green');
  const [chromaColor, setChromaColor] = useState<{ r: number; g: number; b: number }>({ r: 0, g: 177, b: 64 });
  const [chromaTolerance, setChromaTolerance] = useState<number>(75);

  // Load AI segmentation hook
  const { isLoaded, isLoading: isAiLoading, loadError: isAiError, sendFrame, resultsRef } = useSelfieSegmentation();

  // Initialize camera
  useEffect(() => {
    let active = true;

    async function setupCamera() {
      try {
        setErrorMsg('');
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: 'user',
          },
          audio: false, // Video only to avoid microphone prompt and feedback
        });

        if (!active) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          // Explicitly call play to handle browsers and iframes that suspend autoplaying videos
          videoRef.current.play().catch(err => {
            console.warn('Video play failed:', err);
          });
        }
        setHasPermission(true);
        setIsReady(true);
        setVirtualCameraMode(false);
      } catch (err: any) {
        console.error('Camera access error, falling back to super cute simulation mode:', err);
        if (active) {
          // Fallback immediately to interactive Virtual Simulator instead of showing error block
          setHasPermission(true);
          setIsReady(true);
          setVirtualCameraMode(true);
          setErrorMsg('실제 웹캠을 찾지 못해 더욱 신나고 귀여운 🧸 가상 아바타 모델 촬영 모드로 자동 전환되었습니다!');
        }
      }
    }

    setupCamera();

    return () => {
      active = false;
      stopCamera();
    };
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  // Decoupled AI processing loop to prevent frame lockups and black screens
  useEffect(() => {
    let active = true;
    let processing = false;

    const processLoop = async () => {
      if (!active) return;

      const video = videoRef.current;
      if (video && video.readyState >= 2 && selectedBg !== 'none' && bgMode === 'ai' && isLoaded) {
        if (!processing) {
          processing = true;
          try {
            await sendFrame(video);
          } catch (e) {
            console.warn('AI segmentation processing failed:', e);
          } finally {
            processing = false;
          }
        }
      }

      // Schedule next frame in 40ms (~25 FPS processing speed is perfect)
      setTimeout(processLoop, 40);
    };

    if (isReady && selectedBg !== 'none' && bgMode === 'ai' && isLoaded) {
      processLoop();
    }

    return () => {
      active = false;
    };
  }, [isReady, selectedBg, bgMode, isLoaded]);

  // Continuous Canvas Rendering Loop with Background Replacement
  useEffect(() => {
    let active = true;
    let animId: number;

    const renderLoop = () => {
      if (!active) return;

      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          // Standard resolution for consistent WYSIWYG snapshots
          const w = 800;
          const h = 600;

          // Sync canvas dimensions
          if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
          }

          const time = performance.now();

          if (virtualCameraMode) {
            // --- 🧸 Virtual Camera Simulator Mode (Mascot Sandbox) ---
            // 1. Draw Background
            if (selectedBg !== 'none') {
              drawScenicBackground(ctx, w, h, selectedBg, time);
            } else {
              // Cute soft pastel gradient background for standard virtual studio
              const gradient = ctx.createLinearGradient(0, 0, w, h);
              gradient.addColorStop(0, '#fffbeb'); // warm lemon cream
              gradient.addColorStop(1, '#ffe4e6'); // soft peach pink
              ctx.fillStyle = gradient;
              ctx.fillRect(0, 0, w, h);
            }

            // 2. Draw Avatar mascot (Animated pose matches the current shot index!)
            const poseIdx = isShooting ? currentShotIndex : 0;
            drawVirtualAvatar(ctx, w, h, time, poseIdx, isCountingDown, countdown);

            // 3. Foreground Overlay
            if (selectedBg !== 'none') {
              drawScenicOverlay(ctx, w, h, selectedBg, time);
            }
          } else {
            // --- 🎥 Real Webcam Mode ---
            if (!video || video.readyState < 2) {
              // Camera frame not ready yet, draw background immediately so user has visual feedback!
              if (selectedBg !== 'none') {
                drawScenicBackground(ctx, w, h, selectedBg, time);
                drawScenicOverlay(ctx, w, h, selectedBg, time);
              } else {
                // Bright, cozy soft cream color instead of dark grey
                const gradient = ctx.createLinearGradient(0, 0, w, h);
                gradient.addColorStop(0, '#fafaf9');
                gradient.addColorStop(1, '#f5f5f4');
                ctx.fillStyle = gradient;
                ctx.fillRect(0, 0, w, h);
              }
              // drawUserSilhouette is a no-op as requested by user
            } else {
              // 1. Draw Background (if active)
              if (selectedBg !== 'none') {
                drawScenicBackground(ctx, w, h, selectedBg, time);
              } else {
                // Default plain light-grey background for standard
                ctx.fillStyle = '#fafaf9';
                ctx.fillRect(0, 0, w, h);
              }

              // 2. Draw webcam video frame based on mode
              if (selectedBg === 'none') {
                // Standard raw video (Mirrored)
                ctx.save();
                ctx.translate(w, 0);
                ctx.scale(-1, 1);
                ctx.drawImage(video, 0, 0, w, h);
                ctx.restore();
              } else if (bgMode === 'ai' && isLoaded) {
                // AI segmentation mode (Decoupled, read from cache)
                ctx.save();
                if (resultsRef.current) {
                  const results = resultsRef.current;
                  const tempCanvas = document.createElement('canvas');
                  tempCanvas.width = w;
                  tempCanvas.height = h;
                  const tempCtx = tempCanvas.getContext('2d');

                  if (tempCtx) {
                    // Draw mask on temp canvas
                    tempCtx.drawImage(results.segmentationMask, 0, 0, w, h);
                    // Keep only masked pixels
                    tempCtx.globalCompositeOperation = 'source-in';
                    // Draw mirrored video
                    tempCtx.translate(w, 0);
                    tempCtx.scale(-1, 1);
                    tempCtx.drawImage(results.image, 0, 0, w, h);

                    // Overlay onto main canvas
                    ctx.drawImage(tempCanvas, 0, 0, w, h);
                  }
                }
                ctx.restore();

                // Overlay decorative scenic stencils
                drawScenicOverlay(ctx, w, h, selectedBg, time);
              } else {
                // Fallback: Frame overlay mode (User raw view is drawn inside a beautiful center card frame, with the realistic scenic photo filling the background)
                ctx.save();
                
                // 1. Draw a stylish Polaroid-style card background in the center
                const cardW = 560;
                const cardH = 420;
                const cardX = (w - cardW) / 2;
                const cardY = (h - cardH) / 2 - 25;
                
                // Draw soft elegant card shadow
                ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
                ctx.shadowBlur = 25;
                ctx.shadowOffsetX = 0;
                ctx.shadowOffsetY = 8;
                
                // Draw white photo frame card base with rounded corners
                ctx.fillStyle = '#ffffff';
                drawRoundedRect(ctx, cardX - 15, cardY - 15, cardW + 30, cardH + 65, 16);
                ctx.fill();
                
                // Reset shadow for subsequent drawings
                ctx.shadowBlur = 0;
                ctx.shadowColor = 'transparent';
                
                // 2. Draw modern inner dark stroke for the camera viewport
                ctx.strokeStyle = '#f4f4f5';
                ctx.lineWidth = 4;
                drawRoundedRect(ctx, cardX - 2, cardY - 2, cardW + 4, cardH + 4, 10);
                ctx.stroke();

                // 3. Clip and draw mirrored webcam video inside the center viewport
                ctx.save();
                ctx.beginPath();
                drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 8);
                ctx.clip();

                // Draw video (mirrored inside the clipped rect)
                ctx.translate(cardX + cardW, cardY);
                ctx.scale(-1, 1);
                ctx.drawImage(video, 0, 0, cardW, cardH);
                ctx.restore();
                
                // 4. Draw a neat "PHOTO STUDIO" or minimal watermark text on the bottom of the card
                ctx.font = 'bold 12px "Inter", sans-serif';
                ctx.fillStyle = '#71717a';
                ctx.textAlign = 'center';
                ctx.fillText('📷 MEMORY STUDIO', w / 2, cardY + cardH + 28);

                ctx.restore();

                // Draw decorative stencils
                drawScenicOverlay(ctx, w, h, selectedBg, time);
              }
            }
          }
        }
      }

      animId = requestAnimationFrame(renderLoop);
    };

    renderLoop();

    return () => {
      active = false;
      cancelAnimationFrame(animId);
    };
  }, [selectedBg, bgMode, isLoaded, chromaColor, chromaTolerance, virtualCameraMode, isShooting, currentShotIndex, isCountingDown, countdown]);

  // Update Chroma Preset Color
  useEffect(() => {
    if (chromaPreset === 'green') {
      setChromaColor({ r: 0, g: 177, b: 64 });
    } else if (chromaPreset === 'blue') {
      setChromaColor({ r: 0, g: 71, b: 187 });
    } else if (chromaPreset === 'magenta') {
      setChromaColor({ r: 208, g: 28, b: 139 });
    }
  }, [chromaPreset]);

  // Start the entire 6-photo taking session
  const startSession = () => {
    if (!isReady || isShooting) return;
    setIsShooting(true);
    setCapturedShots([]);
    setCurrentShotIndex(0);
    startSingleCapture(0);
  };

  // Helper to start the capture for a specific index
  const startSingleCapture = (index: number) => {
    setCurrentShotIndex(index);
    setCountdown(3);
    setIsCountingDown(true);
    chunksRef.current = [];

    // Start video recording for this shot
    if (streamRef.current) {
      try {
        // Record from canvas if background active, otherwise record from raw camera track
        let captureStream: MediaStream;
        if (selectedBg !== 'none' && canvasRef.current) {
          captureStream = canvasRef.current.captureStream(30);
        } else {
          captureStream = new MediaStream(streamRef.current.getVideoTracks());
        }

        let mimeType = 'video/webm';
        if (MediaRecorder.isTypeSupported('video/webm;codecs=vp9')) {
          mimeType = 'video/webm;codecs=vp9';
        } else if (MediaRecorder.isTypeSupported('video/webm;codecs=vp8')) {
          mimeType = 'video/webm;codecs=vp8';
        } else if (MediaRecorder.isTypeSupported('video/mp4')) {
          mimeType = 'video/mp4';
        }

        const mediaRecorder = new MediaRecorder(captureStream, { mimeType });
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) {
            chunksRef.current.push(e.data);
          }
        };

        // Start recording immediately with the countdown
        mediaRecorder.start(100); // chunk every 100ms
      } catch (e) {
        console.warn('MediaRecorder error or not supported:', e);
      }
    }

    playBeep(800, 0.1);
  };

  // Handle countdown ticks
  useEffect(() => {
    if (!isCountingDown || !isShooting) return;

    if (countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown((prev) => {
          if (prev === 1) {
            // About to take photo, play a higher pitch beep
            playBeep(1200, 0.2);
            return 0;
          }
          playBeep(800, 0.1);
          return prev - 1;
        });
      }, 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      // Countdown finished! Trigger Photo Capture & Stop Recorder
      captureSnapshot();
    }
  }, [countdown, isCountingDown, isShooting]);

  const captureSnapshot = () => {
    if (!videoRef.current) return;

    // 1. Play shutter sound & trigger flash
    playShutterSound();
    setFlashActive(true);
    setTimeout(() => setFlashActive(false), 200);

    // 2. Capture frame directly from rendering canvas (Perfect WYSIWYG)
    let photoUrl: string;
    if (canvasRef.current) {
      // Direct clone of current canvas state to snapshot high resolution
      const snapCanvas = document.createElement('canvas');
      snapCanvas.width = canvasRef.current.width;
      snapCanvas.height = canvasRef.current.height;
      const snapCtx = snapCanvas.getContext('2d');
      if (snapCtx) {
        snapCtx.drawImage(canvasRef.current, 0, 0);
      }
      photoUrl = snapCanvas.toDataURL('image/jpeg', 0.95);
    } else {
      photoUrl = '';
    }

    // 3. Stop recording the 3-second video
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.onstop = () => {
        const videoBlob = new Blob(chunksRef.current, { type: recorder.mimeType || 'video/webm' });
        const videoUrl = URL.createObjectURL(videoBlob);

        const newShot: CapturedShot = {
          id: currentShotIndex + 1,
          photoUrl,
          videoBlob,
          videoUrl,
        };

        setCapturedShots((prev) => {
          const updated = [...prev, newShot];

          // Check if session complete
          if (updated.length === 6) {
            setTimeout(() => {
              stopCamera();
              onComplete(updated);
            }, 1000);
          } else {
            // Wait 1.8 seconds, then take the next photo
            setTimeout(() => {
              startSingleCapture(currentShotIndex + 1);
            }, 1800);
          }

          return updated;
        });
      };

      recorder.stop();
    } else {
      // Fallback if mediaRecorder is not supported
      const emptyBlob = new Blob([], { type: 'video/webm' });
      const newShot: CapturedShot = {
        id: currentShotIndex + 1,
        photoUrl,
        videoBlob: emptyBlob,
        videoUrl: '',
      };

      setCapturedShots((prev) => {
        const updated = [...prev, newShot];
        if (updated.length === 6) {
          setTimeout(() => {
            stopCamera();
            onComplete(updated);
          }, 1000);
        } else {
          setTimeout(() => {
            startSingleCapture(currentShotIndex + 1);
          }, 1800);
        }
        return updated;
      });
    }

    setIsCountingDown(false);
  };

  return (
    <div className="flex flex-col items-center justify-between min-h-[85vh] w-full max-w-6xl mx-auto px-4 py-4">
      {/* Top Title Bar */}
      <div className="w-full flex items-center justify-between mb-4 border-b border-zinc-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-indigo-500 animate-pulse" />
          <h2 className="text-xl font-bold text-zinc-900 tracking-tight flex items-center gap-2">
            인생네컷 촬영 스튜디오
            <span className="text-xs font-semibold bg-indigo-50 text-indigo-600 px-2.5 py-0.5 rounded-full">
              6장 촬영 진행
            </span>
          </h2>
        </div>
        <button
          onClick={onCancel}
          className="text-sm font-semibold text-zinc-500 hover:text-zinc-800 transition-colors"
        >
          뒤로 가기
        </button>
      </div>

      {/* Main Area: Camera + Sidebar */}
      <div className="w-full flex flex-col lg:flex-row gap-6 items-stretch justify-center flex-1">
        
        {/* Left Side: Live Preview Frame */}
        <div className="flex-1 flex flex-col items-center justify-center bg-gradient-to-br from-rose-50/30 via-white to-indigo-50/30 rounded-2xl shadow-lg overflow-hidden relative border border-zinc-100 aspect-video min-h-[320px]">
          {hasPermission === null && (
            <div className="flex flex-col items-center justify-center p-8 text-center text-zinc-400 gap-3">
              <RefreshCw className="w-8 h-8 animate-spin text-indigo-500" />
              <p className="font-semibold text-zinc-600">스튜디오 카메라를 정밀히 연결하는 중입니다...</p>
            </div>
          )}

          {hasPermission === false && (
            <div className="flex flex-col items-center justify-center p-8 text-center max-w-md gap-4">
              <CameraOff className="w-12 h-12 text-rose-500 animate-bounce" />
              <h3 className="text-lg font-bold text-zinc-800">카메라 연결 실패</h3>
              <p className="text-sm text-zinc-500 leading-relaxed">{errorMsg}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-lg transition-colors shadow-md shadow-indigo-600/10"
                >
                  페이지 새로고침
                </button>
                <button
                  onClick={() => {
                    setHasPermission(true);
                    setIsReady(true);
                    setVirtualCameraMode(true);
                  }}
                  className="px-4 py-2 bg-rose-500 hover:bg-rose-400 text-white text-sm font-semibold rounded-lg transition-colors shadow-md shadow-rose-500/10"
                >
                  🧸 가상 아바타로 촬영해보기
                </button>
              </div>
            </div>
          )}

          {hasPermission === true && (
            <div className="w-full h-full flex items-center justify-center relative bg-zinc-50">
              {/* Offscreen Webcam Video - styled with absolute and opacity-0 instead of display:none (hidden) to prevent browser-specific stream blackouts in iframes */}
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="absolute top-0 left-0 w-1 h-1 opacity-0 pointer-events-none"
              />

              {/* Live Preview Canvas with virtual background */}
              <canvas
                ref={canvasRef}
                className="w-full h-full object-cover"
                id="camera-preview-canvas"
              />

              {/* Composition Grid Lines Overlay */}
              {showGrid && !isCountingDown && (
                <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none opacity-25">
                  <div className="border-r border-b border-dashed border-zinc-400"></div>
                  <div className="border-r border-b border-dashed border-zinc-400"></div>
                  <div className="border-b border-dashed border-zinc-400"></div>
                  <div className="border-r border-b border-dashed border-zinc-400"></div>
                  <div className="border-r border-b border-dashed border-zinc-400"></div>
                  <div className="border-b border-dashed border-zinc-400"></div>
                  <div className="border-r border-dashed border-zinc-400"></div>
                  <div className="border-r border-dashed border-zinc-400"></div>
                  <div></div>
                </div>
              )}

              {/* Visual Flash Trigger Overlay */}
              <div
                className={`absolute inset-0 bg-white transition-opacity duration-75 pointer-events-none z-30 ${
                  flashActive ? 'opacity-100' : 'opacity-0'
                }`}
              />

              {/* Big Circular Countdown Overlays */}
              {isCountingDown && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/50 backdrop-blur-[2px] z-20">
                  <div className="flex flex-col items-center justify-center">
                    <div className="w-28 h-28 md:w-36 md:h-36 rounded-full border-4 border-indigo-600 flex items-center justify-center bg-indigo-50/90 text-indigo-600 font-extrabold text-5xl md:text-7xl animate-ping absolute opacity-30" />
                    <div className="w-28 h-28 md:w-36 md:h-36 rounded-full border-4 border-white flex items-center justify-center bg-gradient-to-br from-indigo-500 to-indigo-600 shadow-xl shadow-indigo-500/20 text-white font-extrabold text-5xl md:text-7xl z-10 transition-transform transform scale-110">
                      {countdown}
                    </div>
                    <div className="mt-6 px-4 py-2 bg-white/95 text-zinc-700 rounded-full text-xs font-bold tracking-wider flex items-center gap-1.5 backdrop-blur-sm z-10 border border-indigo-100 shadow-md">
                      <Video className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
                      3초 숏폼 모션 녹화 진행 중
                    </div>
                  </div>
                </div>
              )}

              {/* Status HUD when shooting */}
              {isShooting && !isCountingDown && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/75 backdrop-blur-[2px] z-10">
                  <div className="text-center p-6 bg-white/95 rounded-2xl border border-rose-100 shadow-xl max-w-xs transform scale-100 transition-all">
                    <p className="text-indigo-600 font-extrabold text-xs mb-1 tracking-wider uppercase">Next Shot</p>
                    <p className="text-zinc-800 font-black text-xl tracking-tight">
                      {currentShotIndex + 1}번째 컷 준비하세요!
                    </p>
                    <p className="text-[11px] text-zinc-500 mt-2 leading-relaxed">
                      곧 3초 움직임 녹화와 스냅샷 촬영이 시작됩니다. 준비한 깜찍한 포즈를 취해보세요!
                    </p>
                    <div className="mt-4 flex justify-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}

              {/* Active Background Name Tag overlay */}
              {selectedBg !== 'none' && (
                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-zinc-100 text-xs font-semibold text-zinc-700 z-10 flex items-center gap-1.5 shadow-sm">
                  <Palette className="w-3.5 h-3.5 text-indigo-500" />
                  배경: {VIRTUAL_BACKGROUNDS.find(b => b.id === selectedBg)?.name}
                </div>
              )}

              {/* Top Right Simulation / Webcam Switcher */}
              <div className="absolute top-4 right-4 z-10">
                <button
                  onClick={() => setVirtualCameraMode(!virtualCameraMode)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer ${
                    virtualCameraMode
                      ? 'bg-rose-500 hover:bg-rose-600 text-white border-rose-400'
                      : 'bg-white hover:bg-zinc-50 text-zinc-700 border-zinc-200'
                  }`}
                >
                  {virtualCameraMode ? '🧸 가상 아바타 모드 온' : '📷 웹캠 모드 온'}
                </button>
              </div>

              {/* Bottom HUD bar */}
              {hasPermission === true && (
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between bg-white/90 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/80 text-zinc-800 z-10 text-xs shadow-md shadow-zinc-200/50">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full animate-pulse ${virtualCameraMode ? 'bg-rose-500' : 'bg-emerald-500'}`} />
                    <span className="font-bold text-zinc-700">
                      {virtualCameraMode ? '🧸 가상 아바타 스튜디오 체험 중' : '📷 스튜디오 카메라 연결 완료'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setShowGrid(!showGrid)}
                      className={`px-2.5 py-1 rounded-md border text-[11px] font-bold transition-colors cursor-pointer ${
                        showGrid
                          ? 'bg-zinc-100 text-zinc-700 border-zinc-200'
                          : 'bg-transparent text-zinc-400 border-zinc-200 hover:text-zinc-600'
                      }`}
                    >
                      안내선 {showGrid ? '숨기기' : '표시'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Side: Tabbed Controls Frame */}
        <div className="w-full lg:w-[360px] flex flex-col bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
          {/* Tab Headers */}
          <div className="flex border-b border-zinc-100 bg-zinc-50/50">
            <button
              onClick={() => setActiveTab('bg')}
              className={`flex-1 py-3 text-center text-xs font-bold transition-all border-b-2 flex items-center justify-center gap-1.5 ${
                activeTab === 'bg'
                  ? 'border-indigo-600 text-indigo-600 bg-white'
                  : 'border-transparent text-zinc-500 hover:text-zinc-800'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              배경 및 합성 설정
            </button>
            <button
              onClick={() => setActiveTab('guide')}
              className={`flex-1 py-3 text-center text-xs font-bold transition-all border-b-2 flex items-center justify-center gap-1.5 ${
                activeTab === 'guide'
                  ? 'border-indigo-600 text-indigo-600 bg-white'
                  : 'border-transparent text-zinc-500 hover:text-zinc-800'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              촬영 방식 안내
            </button>
          </div>

          {/* Tab Contents */}
          <div className="flex-1 p-5 overflow-y-auto max-h-[380px] lg:max-h-none">
            {activeTab === 'guide' && (
              <div className="space-y-5 animate-fadeIn">
                <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  인생네컷 촬영 프로세스
                </h3>
                
                <ul className="space-y-4 text-xs text-zinc-600">
                  <li className="flex gap-2.5 items-start">
                    <span className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">1</span>
                    <span className="leading-relaxed">
                      <strong>총 6회</strong>의 사진과 3초 모션 비디오가 연속해서 촬영됩니다.
                    </span>
                  </li>
                  <li className="flex gap-2.5 items-start">
                    <span className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">2</span>
                    <span className="leading-relaxed">
                      카운트다운 3초 동안의 <strong>움직임 모션</strong>이 그대로 숏폼 영상으로 기록됩니다!
                    </span>
                  </li>
                  <li className="flex gap-2.5 items-start">
                    <span className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">3</span>
                    <span className="leading-relaxed">
                      마지막 카운트 0초 시점에 플래시와 함께 고화질 <strong>스냅샷 사진</strong>이 찍힙니다.
                    </span>
                  </li>
                  <li className="flex gap-2.5 items-start">
                    <span className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">4</span>
                    <span className="leading-relaxed">
                      6장의 사진 중 마음에 드는 <strong>4장</strong>을 직접 선택하여 네컷 그리드로 커스텀해보세요!
                    </span>
                  </li>
                </ul>

                <div className="bg-amber-50 border border-amber-100 p-3 rounded-xl text-[11px] text-amber-800 leading-relaxed flex gap-2">
                  <HelpCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p>
                    사운드 피드백(카운트다운 비프음, 셔터음)이 지원됩니다. 스피커 볼륨을 적절히 조절해두시면 더욱 즐거운 몰입감을 선사합니다!
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'bg' && (
              <div className="space-y-5 animate-fadeIn">
                <div>
                  <h3 className="text-xs font-bold text-zinc-400 mb-2.5 uppercase tracking-wider">
                    실시간 합성 배경 선택
                  </h3>
                  {/* Visual Background Options Grid */}
                  <div className="grid grid-cols-2 gap-3">
                    {VIRTUAL_BACKGROUNDS.map((bg) => (
                      <button
                        key={bg.id}
                        disabled={isShooting}
                        onClick={() => setSelectedBg(bg.id)}
                        className={`p-1.5 rounded-xl border-2 text-left transition-all flex flex-col gap-2 cursor-pointer ${
                          selectedBg === bg.id
                            ? 'border-indigo-600 bg-indigo-50/40 shadow-sm ring-1 ring-indigo-500/20'
                            : 'border-zinc-200 hover:border-zinc-300 bg-white'
                        } ${isShooting ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        <BackgroundPreviewCanvas bgId={bg.id} />
                        <div className="px-1 pb-1">
                          <div className="text-[12px] font-bold text-zinc-900 truncate">
                            {bg.name}
                          </div>
                          <div className="text-[10px] text-zinc-400 truncate leading-tight mt-0.5">
                            {bg.description}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {selectedBg !== 'none' && (
                  <div className="space-y-4 pt-3 border-t border-zinc-100 animate-slideDown">
                    <div>
                      <h4 className="text-xs font-bold text-zinc-500 mb-2 uppercase tracking-wider flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                        실사 폴라로이드 액자 모드
                      </h4>
                      <p className="text-[11px] text-zinc-500 leading-relaxed mb-2.5">
                        선택하신 아름답고 현실적인 배경사진 위에 나의 웹캠 생화면이 뽀샤시한 화이트 폴라로이드 감성 액자로 얹어져 완벽하게 촬영됩니다!
                      </p>

                      <div className="p-2.5 rounded-xl border border-emerald-100 text-[11px] leading-relaxed bg-emerald-50/50 text-emerald-800 font-medium">
                        <p className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                          액자 프레임 렌더링 활성화 완료 (속도 최대, 무손실 웹캠)
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Shooting Status and CTA Action Button */}
          <div className="p-5 border-t border-zinc-100 bg-zinc-50/40 space-y-4">
            {isShooting && (
              <div className="bg-white border border-zinc-100 p-3 rounded-xl flex items-center justify-between shadow-sm">
                <div className="flex flex-col">
                  <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">촬영 진행</span>
                  <span className="text-sm font-bold text-zinc-800">
                    {capturedShots.length} / 6 완료
                  </span>
                </div>
                <div className="w-20 bg-zinc-200 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-indigo-600 h-full transition-all duration-300"
                    style={{ width: `${(capturedShots.length / 6) * 100}%` }}
                  />
                </div>
              </div>
            )}

            {!isShooting ? (
              <button
                onClick={startSession}
                disabled={!isReady}
                className="w-full py-3.5 px-6 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-200 disabled:text-zinc-400 disabled:cursor-not-allowed text-white font-bold text-sm rounded-xl transition-all shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                id="start-capture-btn"
              >
                <Camera className="w-4 h-4" />
                촬영 시작하기 (총 6회)
              </button>
            ) : (
              <div className="text-center text-xs font-bold text-indigo-600 animate-pulse py-3 bg-indigo-50 border border-indigo-100 rounded-xl">
                📸 스튜디오 촬영 연속 촬영 진행 중...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Thumbnail Tracker: Show taken pictures */}
      <div className="w-full mt-6 bg-zinc-50 border border-zinc-100 p-4 rounded-2xl shadow-inner">
        <h4 className="text-[10px] font-bold text-zinc-500 mb-2.5 uppercase tracking-wider">
          실시간 스냅샷 기록 ({capturedShots.length} / 6)
        </h4>
        <div className="grid grid-cols-6 gap-3">
          {Array.from({ length: 6 }).map((_, i) => {
            const shot = capturedShots[i];
            return (
              <div
                key={i}
                className={`aspect-[4/3] rounded-xl border-2 overflow-hidden relative bg-zinc-100 flex items-center justify-center transition-all ${
                  currentShotIndex === i && isCountingDown
                    ? 'border-indigo-600 ring-2 ring-indigo-600/20 scale-102 bg-white'
                    : shot
                    ? 'border-emerald-400 shadow-sm bg-white'
                    : 'border-zinc-200 border-dashed bg-zinc-50'
                }`}
              >
                {shot ? (
                  <>
                    <img
                      src={shot.photoUrl}
                      alt={`Shot ${i + 1}`}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-1.5 right-1.5 bg-emerald-500 text-white text-[9px] px-1 py-0.5 rounded font-extrabold shadow">
                      #{i + 1}
                    </div>
                  </>
                ) : (
                  <span className="text-zinc-400 text-xs font-extrabold">#{i + 1}</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
