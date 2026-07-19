import React, { useEffect, useRef, useState } from 'react';
import { Download, Film, Palette, Sparkles, Type, Smile, RotateCcw, RotateCw, Image as ImageIcon, Heart, Info, X } from 'lucide-react';
import { CapturedShot, FrameColor, FrameStyle, PhotoFilter, Sticker } from '../types';
import { FRAME_COLORS, PHOTO_FILTERS, PRESET_MEMOS } from '../utils/config';

interface GridCustomizerProps {
  selectedShots: CapturedShot[];
  onRestart: () => void;
}

export default function GridCustomizer({ selectedShots, onRestart }: GridCustomizerProps) {
  const [style, setStyle] = useState<FrameStyle>('1x4');
  const [frameColor, setFrameColor] = useState<FrameColor>(FRAME_COLORS[0]); // white default
  const [filter, setFilter] = useState<PhotoFilter>(PHOTO_FILTERS[0]); // original
  const [footerText, setFooterText] = useState('Happy Memories');
  const [footerDate, setFooterDate] = useState(() => {
    const today = new Date();
    return `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`;
  });

  // Stickers state
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);

  // Compiling / Download progress state
  const [isCompilingVideo, setIsCompilingVideo] = useState(false);
  const [compileProgress, setCompileProgress] = useState(0);

  // Video references for real-time preview and recording
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const staticCanvasRef = useRef<HTMLCanvasElement>(null);
  const videoCanvasRef = useRef<HTMLCanvasElement>(null);

  // Keep references to loaded HTMLVideoElements
  const loadedVideoElements = useRef<HTMLVideoElement[]>([]);

  // Initialize and load videos
  useEffect(() => {
    // Cleanup old video elements
    loadedVideoElements.current.forEach((v) => {
      v.pause();
      v.src = '';
      v.load();
    });
    loadedVideoElements.current = [];

    // Preload videos for the canvas capture
    selectedShots.forEach((shot, index) => {
      if (shot.videoUrl) {
        const video = document.createElement('video');
        video.src = shot.videoUrl;
        video.crossOrigin = 'anonymous';
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.autoplay = true;
        
        video.onloadedmetadata = () => {
          video.play().catch(err => console.log('Autoplay blocked:', err));
        };
        
        loadedVideoElements.current[index] = video;
      }
    });

    return () => {
      loadedVideoElements.current.forEach((v) => {
        v.pause();
        v.src = '';
      });
    };
  }, [selectedShots]);

  // Add a cute sticker
  const addSticker = (emoji: string) => {
    const newSticker: Sticker = {
      id: Math.random().toString(36).substring(2, 9),
      emoji,
      x: 40 + Math.random() * 20, // center-ish
      y: 40 + Math.random() * 20,
      size: 48,
      rotation: 0,
    };
    setStickers((prev) => [...prev, newSticker]);
    setSelectedStickerId(newSticker.id);
  };

  // Rotate sticker by degrees
  const rotateSticker = (id: string, degrees: number) => {
    setStickers((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const currentRotation = s.rotation || 0;
          // Normalize to positive range of [0, 360)
          const newRotation = (currentRotation + degrees + 360) % 360;
          return { ...s, rotation: newRotation };
        }
        return s;
      })
    );
  };

  // Dragging stickers logic
  const dragStartOffset = useRef({ x: 0, y: 0 });
  const isDragging = useRef(false);

  const handleStickerMouseDown = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSelectedStickerId(id);
    isDragging.current = true;

    const sticker = stickers.find((s) => s.id === id);
    if (!sticker || !previewContainerRef.current) return;

    const rect = previewContainerRef.current.getBoundingClientRect();
    const clientX = e.clientX;
    const clientY = e.clientY;

    // Convert sticker current % coords to actual pixels inside container
    const currentX = (sticker.x / 100) * rect.width;
    const currentY = (sticker.y / 100) * rect.height;

    dragStartOffset.current = {
      x: clientX - currentX,
      y: clientY - currentY,
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current || !selectedStickerId || !previewContainerRef.current) return;

    const rect = previewContainerRef.current.getBoundingClientRect();
    const clientX = e.clientX;
    const clientY = e.clientY;

    // Calculate new position inside container
    let newX = clientX - dragStartOffset.current.x;
    let newY = clientY - dragStartOffset.current.y;

    // Bound checking
    newX = Math.max(0, Math.min(newX, rect.width));
    newY = Math.max(0, Math.min(newY, rect.height));

    // Convert back to percentages
    const pctX = (newX / rect.width) * 100;
    const pctY = (newY / rect.height) * 100;

    setStickers((prev) =>
      prev.map((s) => (s.id === selectedStickerId ? { ...s, x: pctX, y: pctY } : s))
    );
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  const deleteSticker = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setStickers((prev) => prev.filter((s) => s.id !== id));
    if (selectedStickerId === id) {
      setSelectedStickerId(null);
    }
  };

  // Change sticker size
  const updateStickerSize = (id: string, factor: number) => {
    setStickers((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const newSize = Math.max(24, Math.min(s.size * factor, 120));
          return { ...s, size: Math.round(newSize) };
        }
        return s;
      })
    );
  };

  const drawFrameBackground = (ctx: CanvasRenderingContext2D, width: number, height: number, color: FrameColor) => {
    ctx.save();
    
    if (color.category === 'solid') {
      ctx.fillStyle = color.hex;
      ctx.fillRect(0, 0, width, height);
    } else if (color.category === 'gradient') {
      // Programmatic High-Res Gradient
      let grad: CanvasGradient;
      if (color.id === 'aurora') {
        grad = ctx.createLinearGradient(0, 0, width, height);
        grad.addColorStop(0, '#a5b4fc');
        grad.addColorStop(0.5, '#c084fc');
        grad.addColorStop(1, '#f472b6');
      } else if (color.id === 'sunset') {
        grad = ctx.createLinearGradient(0, 0, width, height);
        grad.addColorStop(0, '#fdba74');
        grad.addColorStop(1, '#f472b6');
      } else if (color.id === 'sweet') {
        grad = ctx.createLinearGradient(0, 0, width, height);
        grad.addColorStop(0, '#a5f3fc');
        grad.addColorStop(1, '#fbcfe8');
      } else {
        // Hologram
        grad = ctx.createLinearGradient(0, 0, width, height);
        grad.addColorStop(0, '#f5f3ff');
        grad.addColorStop(0.35, '#e0e7ff');
        grad.addColorStop(0.7, '#fae8ff');
        grad.addColorStop(1, '#ecfdf5');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    } else if (color.category === 'pattern') {
      // Programmatic Repeating Patterns using canvas pattern
      const tile = document.createElement('canvas');
      
      if (color.id === 'checkerboard') {
        tile.width = 36;
        tile.height = 36;
        const tCtx = tile.getContext('2d');
        if (tCtx) {
          tCtx.fillStyle = '#f4f4f5';
          tCtx.fillRect(0, 0, 36, 36);
          tCtx.fillStyle = '#e4e4e7';
          tCtx.fillRect(0, 0, 18, 18);
          tCtx.fillRect(18, 18, 18, 18);
        }
      } else if (color.id === 'hearts') {
        tile.width = 24;
        tile.height = 24;
        const tCtx = tile.getContext('2d');
        if (tCtx) {
          tCtx.fillStyle = '#fff1f2'; // light pink
          tCtx.fillRect(0, 0, 24, 24);
          tCtx.fillStyle = '#f43f5e'; // red dot
          tCtx.beginPath();
          tCtx.arc(6, 6, 2.5, 0, Math.PI * 2);
          tCtx.arc(18, 18, 2.5, 0, Math.PI * 2);
          tCtx.fill();
        }
      } else if (color.id === 'daisy') {
        tile.width = 30;
        tile.height = 30;
        const tCtx = tile.getContext('2d');
        if (tCtx) {
          tCtx.fillStyle = '#fffbeb'; // lemon cream
          tCtx.fillRect(0, 0, 30, 30);
          tCtx.fillStyle = '#fbbf24'; // yellow dots
          tCtx.beginPath();
          tCtx.arc(8, 8, 3, 0, Math.PI * 2);
          tCtx.arc(22, 22, 3, 0, Math.PI * 2);
          tCtx.fill();
        }
      } else {
        // stars
        tile.width = 36;
        tile.height = 36;
        const tCtx = tile.getContext('2d');
        if (tCtx) {
          tCtx.fillStyle = '#0f172a'; // slate 900
          tCtx.fillRect(0, 0, 36, 36);
          tCtx.fillStyle = '#ffffff'; // stars
          tCtx.beginPath();
          tCtx.arc(9, 9, 1.2, 0, Math.PI * 2);
          tCtx.arc(27, 27, 1.0, 0, Math.PI * 2);
          tCtx.fill();
        }
      }
      
      const pattern = ctx.createPattern(tile, 'repeat');
      if (pattern) {
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, width, height);
      } else {
        ctx.fillStyle = color.hex;
        ctx.fillRect(0, 0, color.id === 'white' ? 800 : width, color.id === 'white' ? 2400 : height);
      }
    }
    
    ctx.restore();
  };

  // Render high-res STATIC image onto canvas for download
  const drawStaticImage = (): HTMLCanvasElement | null => {
    const canvas = staticCanvasRef.current;
    if (!canvas) return null;

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Dimensions: High-resolution print settings
    // 1x4: 800 x 2400
    // 2x2: 1200 x 1200
    if (style === '1x4') {
      canvas.width = 800;
      canvas.height = 2400;

      // Draw background
      drawFrameBackground(ctx, canvas.width, canvas.height, frameColor);

      // Photos layout (4 stacked)
      const paddingX = 50;
      const photoWidth = canvas.width - paddingX * 2; // 700
      const photoHeight = 466; // 3:2 aspect roughly (700 / 1.5)
      const gap = 35;
      const startY = 60;

      // Draw each selected photo
      selectedShots.forEach((shot, index) => {
        const img = new Image();
        img.src = shot.photoUrl;
        
        // Synchronous drawing for Base64 works instantly
        ctx.save();
        
        // Clip photo to slot with a subtle border
        const slotX = paddingX;
        const slotY = startY + index * (photoHeight + gap);

        ctx.strokeStyle = frameColor.borderHex;
        ctx.lineWidth = 4;
        ctx.strokeRect(slotX, slotY, photoWidth, photoHeight);

        // Filter operations
        ctx.filter = filter.canvasFilter;

        // Draw image
        ctx.drawImage(img, slotX, slotY, photoWidth, photoHeight);
        ctx.restore();
      });

      // Draw logo or footer details at the bottom area (Remaining height: 2400 - (60 + 4 * 466 + 3 * 35) = 2400 - 2029 = 371)
      ctx.fillStyle = frameColor.textColor.includes('white') || frameColor.textColor.includes('100') ? '#f4f4f5' : '#18181b';
      
      // Footer text
      ctx.font = 'bold 36px "Inter", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(footerText, canvas.width / 2, 2180);

      // Footer date
      ctx.fillStyle = frameColor.textColor.includes('white') || frameColor.textColor.includes('100') ? '#a1a1aa' : '#71717a';
      ctx.font = '500 24px "JetBrains Mono", monospace';
      ctx.fillText(footerDate, canvas.width / 2, 2240);

      // Decorative mini text "인생네컷"
      ctx.fillStyle = '#f43f5e'; // rose accent
      ctx.font = 'extrabold 22px "Inter", sans-serif';
      ctx.fillText('인생네컷 ♥ LIFE FOUR CUTS', canvas.width / 2, 2300);

      // Draw stickers
      ctx.save();
      stickers.forEach((sticker) => {
        // Convert percentage to static canvas coords
        const stickerX = (sticker.x / 100) * canvas.width;
        const stickerY = (sticker.y / 100) * canvas.height;
        // Scale sticker size for high-res canvas (preview container width is around 320px, high-res canvas is 800px => scale factor ~2.5)
        const scale = 800 / (previewContainerRef.current?.getBoundingClientRect().width || 320);
        const drawSize = sticker.size * scale;

        ctx.save();
        ctx.translate(stickerX, stickerY);
        if (sticker.rotation) {
          ctx.rotate((sticker.rotation * Math.PI) / 180);
        }
        ctx.font = `${drawSize}px "Inter", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(sticker.emoji, 0, 0);
        ctx.restore();
      });
      ctx.restore();

    } else {
      // 2x2 grid
      canvas.width = 1200;
      canvas.height = 1200;

      // Draw background
      drawFrameBackground(ctx, canvas.width, canvas.height, frameColor);

      const padding = 60;
      const gap = 40;
      const photoWidth = (canvas.width - padding * 2 - gap) / 2; // 520
      const photoHeight = 390; // 4:3 ratio (520 / 1.333)

      // Draw 2x2 photos
      selectedShots.forEach((shot, index) => {
        const row = Math.floor(index / 2);
        const col = index % 2;

        const slotX = padding + col * (photoWidth + gap);
        const slotY = padding + row * (photoHeight + gap);

        const img = new Image();
        img.src = shot.photoUrl;

        ctx.save();
        ctx.strokeStyle = frameColor.borderHex;
        ctx.lineWidth = 4;
        ctx.strokeRect(slotX, slotY, photoWidth, photoHeight);

        ctx.filter = filter.canvasFilter;
        ctx.drawImage(img, slotX, slotY, photoWidth, photoHeight);
        ctx.restore();
      });

      // Footer is drawn at the bottom (Height left: 1200 - (60 + 2*390 + 40) = 1200 - 880 = 320)
      ctx.fillStyle = frameColor.textColor.includes('white') || frameColor.textColor.includes('100') ? '#f4f4f5' : '#18181b';
      
      // Footer text
      ctx.font = 'bold 38px "Inter", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(footerText, canvas.width / 2, 1020);

      // Footer date
      ctx.fillStyle = frameColor.textColor.includes('white') || frameColor.textColor.includes('100') ? '#a1a1aa' : '#71717a';
      ctx.font = '500 24px "JetBrains Mono", monospace';
      ctx.fillText(footerDate, canvas.width / 2, 1075);

      // Decorative mini text
      ctx.fillStyle = '#f43f5e';
      ctx.font = 'extrabold 22px "Inter", sans-serif';
      ctx.fillText('★ 인생네컷 스튜디오 ★', canvas.width / 2, 1130);

      // Draw stickers
      ctx.save();
      stickers.forEach((sticker) => {
        const stickerX = (sticker.x / 100) * canvas.width;
        const stickerY = (sticker.y / 100) * canvas.height;
        const scale = 1200 / (previewContainerRef.current?.getBoundingClientRect().width || 420);
        const drawSize = sticker.size * scale;

        ctx.save();
        ctx.translate(stickerX, stickerY);
        if (sticker.rotation) {
          ctx.rotate((sticker.rotation * Math.PI) / 180);
        }
        ctx.font = `${drawSize}px "Inter", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(sticker.emoji, 0, 0);
        ctx.restore();
      });
      ctx.restore();
    }

    return canvas;
  };

  const handleDownloadPhoto = () => {
    const canvas = drawStaticImage();
    if (!canvas) return;

    try {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `인생네컷_${footerDate.replace(/\./g, '')}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to download photo:', err);
    }
  };

  // Compile and record the MOVING 4-cut video from live HTMLVideoElements playing on a canvas
  const handleDownloadVideo = async () => {
    const canvas = videoCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions
    const scaleFactor = 1.0; // scale down slightly for video encoding speed/stability
    if (style === '1x4') {
      canvas.width = 640;
      canvas.height = 1920;
    } else {
      canvas.width = 800;
      canvas.height = 800;
    }

    setIsCompilingVideo(true);
    setCompileProgress(10);

    // Stop and reset all loaded videos to beginning
    loadedVideoElements.current.forEach((v) => {
      if (v) {
        v.currentTime = 0;
        v.play().catch(e => console.log('Video error:', e));
      }
    });

    setCompileProgress(25);

    // Setup Canvas stream and recorder
    let recorder: MediaRecorder;
    const stream = canvas.captureStream(30); // 30 FPS stream
    const chunks: Blob[] = [];

    let mimeType = 'video/webm;codecs=vp9';
    if (!MediaRecorder.isTypeSupported(mimeType)) {
      mimeType = MediaRecorder.isTypeSupported('video/webm') ? 'video/webm' : 'video/mp4';
    }

    try {
      recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 2500000, // 2.5 Mbps
      });
    } catch (e) {
      // Fallback
      recorder = new MediaRecorder(stream);
    }

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        chunks.push(e.data);
      }
    };

    // Render loop function
    let animationId: number;
    const renderFrame = () => {
      // Background
      drawFrameBackground(ctx, canvas.width, canvas.height, frameColor);

      if (style === '1x4') {
        const paddingX = 40;
        const photoWidth = canvas.width - paddingX * 2;
        const photoHeight = photoWidth / 1.5; // roughly 3:2
        const gap = 28;
        const startY = 48;

        selectedShots.forEach((shot, index) => {
          const video = loadedVideoElements.current[index];
          const slotX = paddingX;
          const slotY = startY + index * (photoHeight + gap);

          ctx.save();
          // Frame border
          ctx.strokeStyle = frameColor.borderHex;
          ctx.lineWidth = 3;
          ctx.strokeRect(slotX, slotY, photoWidth, photoHeight);

          // Apply filter
          ctx.filter = filter.canvasFilter;

          if (video && video.readyState >= 2) {
            // Video is ready to draw. Webcams are mirrored, so we mirror the video!
            ctx.translate(slotX + photoWidth / 2, slotY + photoHeight / 2);
            ctx.scale(-1, 1);
            ctx.drawImage(video, -photoWidth / 2, -photoHeight / 2, photoWidth, photoHeight);
          } else {
            // Fallback to static snapshot if video hasn't loaded
            const img = new Image();
            img.src = shot.photoUrl;
            ctx.drawImage(img, slotX, slotY, photoWidth, photoHeight);
          }
          ctx.restore();
        });

        // Draw Footer text
        ctx.fillStyle = frameColor.textColor.includes('white') || frameColor.textColor.includes('100') ? '#f4f4f5' : '#18181b';
        ctx.font = 'bold 28px "Inter", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(footerText, canvas.width / 2, canvas.height - 180);

        // Date
        ctx.fillStyle = frameColor.textColor.includes('white') || frameColor.textColor.includes('100') ? '#a1a1aa' : '#71717a';
        ctx.font = '500 18px "JetBrains Mono", monospace';
        ctx.fillText(footerDate, canvas.width / 2, canvas.height - 130);

        // Subtitle
        ctx.fillStyle = '#f43f5e';
        ctx.font = 'extrabold 16px "Inter", sans-serif';
        ctx.fillText('인생네컷 ♥ LIFE FOUR CUTS', canvas.width / 2, canvas.height - 80);

        // Stickers
        ctx.save();
        stickers.forEach((sticker) => {
          const stickerX = (sticker.x / 100) * canvas.width;
          const stickerY = (sticker.y / 100) * canvas.height;
          const scale = canvas.width / (previewContainerRef.current?.getBoundingClientRect().width || 320);
          const drawSize = sticker.size * scale;

          ctx.save();
          ctx.translate(stickerX, stickerY);
          if (sticker.rotation) {
            ctx.rotate((sticker.rotation * Math.PI) / 180);
          }
          ctx.font = `${drawSize}px "Inter", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(sticker.emoji, 0, 0);
          ctx.restore();
        });
        ctx.restore();

      } else {
        // 2x2 grid style
        const padding = 40;
        const gap = 28;
        const photoWidth = (canvas.width - padding * 2 - gap) / 2;
        const photoHeight = photoWidth / 1.33; // 4:3

        selectedShots.forEach((shot, index) => {
          const video = loadedVideoElements.current[index];
          const row = Math.floor(index / 2);
          const col = index % 2;

          const slotX = padding + col * (photoWidth + gap);
          const slotY = padding + row * (photoHeight + gap);

          ctx.save();
          ctx.strokeStyle = frameColor.borderHex;
          ctx.lineWidth = 3;
          ctx.strokeRect(slotX, slotY, photoWidth, photoHeight);

          ctx.filter = filter.canvasFilter;

          if (video && video.readyState >= 2) {
            ctx.translate(slotX + photoWidth / 2, slotY + photoHeight / 2);
            ctx.scale(-1, 1);
            ctx.drawImage(video, -photoWidth / 2, -photoHeight / 2, photoWidth, photoHeight);
          } else {
            const img = new Image();
            img.src = shot.photoUrl;
            ctx.drawImage(img, slotX, slotY, photoWidth, photoHeight);
          }
          ctx.restore();
        });

        // Footer block at the bottom
        ctx.fillStyle = frameColor.textColor.includes('white') || frameColor.textColor.includes('100') ? '#f4f4f5' : '#18181b';
        ctx.font = 'bold 28px "Inter", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(footerText, canvas.width / 2, canvas.height - 140);

        ctx.fillStyle = frameColor.textColor.includes('white') || frameColor.textColor.includes('100') ? '#a1a1aa' : '#71717a';
        ctx.font = '500 18px "JetBrains Mono", monospace';
        ctx.fillText(footerDate, canvas.width / 2, canvas.height - 95);

        ctx.fillStyle = '#f43f5e';
        ctx.font = 'extrabold 16px "Inter", sans-serif';
        ctx.fillText('★ 인생네컷 스튜디오 ★', canvas.width / 2, canvas.height - 50);

        // Stickers
        ctx.save();
        stickers.forEach((sticker) => {
          const stickerX = (sticker.x / 100) * canvas.width;
          const stickerY = (sticker.y / 100) * canvas.height;
          const scale = canvas.width / (previewContainerRef.current?.getBoundingClientRect().width || 420);
          const drawSize = sticker.size * scale;

          ctx.save();
          ctx.translate(stickerX, stickerY);
          if (sticker.rotation) {
            ctx.rotate((sticker.rotation * Math.PI) / 180);
          }
          ctx.font = `${drawSize}px "Inter", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(sticker.emoji, 0, 0);
          ctx.restore();
        });
        ctx.restore();
      }

      animationId = requestAnimationFrame(renderFrame);
    };

    // Start drawing
    renderFrame();

    // Start recording
    recorder.start();
    setCompileProgress(50);

    // Progress updates over 3 seconds
    const interval = setInterval(() => {
      setCompileProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 10;
      });
    }, 300);

    // Stop recording after 3 seconds (full motion duration)
    setTimeout(() => {
      clearInterval(interval);
      cancelAnimationFrame(animationId);
      
      recorder.onstop = () => {
        const videoBlob = new Blob(chunks, { type: recorder.mimeType });
        const downloadUrl = URL.createObjectURL(videoBlob);
        
        const link = document.createElement('a');
        link.download = `인생네컷_움직이는_비디오_${footerDate.replace(/\./g, '')}.webm`;
        link.href = downloadUrl;
        link.click();

        setCompileProgress(100);
        setTimeout(() => {
          setIsCompilingVideo(false);
          setCompileProgress(0);
        }, 800);
      };

      recorder.stop();
    }, 3200); // 3.2 seconds to capture complete loop
  };

  return (
    <div className="flex flex-col lg:flex-row items-stretch justify-center min-h-[85vh] w-full max-w-6xl mx-auto gap-8 px-4 py-4" onMouseMove={handleMouseMove} onMouseUp={handleMouseUp}>
      
      {/* Hidden static printing canvas */}
      <canvas ref={staticCanvasRef} className="hidden" />
      {/* Hidden dynamic video rendering canvas */}
      <canvas ref={videoCanvasRef} className="hidden" />

      {/* Left Column: 4-Cut Frame Interactive Preview */}
      <div className="flex-1 flex flex-col items-center justify-center bg-zinc-50 border border-zinc-100 rounded-2xl p-6 relative shadow-inner min-h-[450px]">
        <div className="absolute top-4 left-4 flex items-center gap-1.5 text-xs text-zinc-400 font-medium bg-white px-3 py-1.5 rounded-full border border-zinc-100 shadow-sm">
          <Smile className="w-3.5 h-3.5 text-indigo-500 animate-bounce" />
          마음에 드는 스티커를 골라 꾸며보세요!
        </div>

        {/* Selected Frame wrapper */}
        <div
          ref={previewContainerRef}
          className={`relative shadow-2xl transition-all duration-300 ${frameColor.bgClass} ${frameColor.textColor} border border-zinc-200`}
          style={{
            width: style === '1x4' ? '280px' : '400px',
            maxWidth: '100%',
            padding: style === '1x4' ? '24px 18px 48px 18px' : '24px 24px 48px 24px',
            borderRadius: '12px',
            ...frameColor.bgStyle,
          }}
          id="photo-strip-preview"
          onClick={() => setSelectedStickerId(null)}
        >
          {style === '1x4' ? (
            /* 1x4 Vertical Strip Preview */
            <div className="flex flex-col gap-3">
              {selectedShots.map((shot, idx) => (
                <div
                  key={shot.id}
                  className={`aspect-[4/3] rounded-sm overflow-hidden relative border border-black/5 ${filter.filterClass}`}
                >
                  <video
                    ref={(el) => {
                      videoRefs.current[idx] = el;
                    }}
                    src={shot.videoUrl}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover scale-x-[-1]"
                  />
                </div>
              ))}
              
              {/* Footer details */}
              <div className="text-center pt-5 pb-1 flex flex-col gap-1 select-none">
                <span className="text-sm font-black tracking-wider uppercase block">{footerText || 'LIFE FOUR CUTS'}</span>
                <span className="text-[10px] font-mono opacity-60 font-semibold block">{footerDate}</span>
                <span className="text-[9px] font-extrabold text-rose-500 block">LIFE FOUR CUTS</span>
              </div>
            </div>
          ) : (
            /* 2x2 Square Grid Preview */
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3.5">
                {selectedShots.map((shot, idx) => (
                  <div
                    key={shot.id}
                    className={`aspect-[4/3] rounded-sm overflow-hidden relative border border-black/5 ${filter.filterClass}`}
                  >
                    <video
                      ref={(el) => {
                        videoRefs.current[idx] = el;
                      }}
                      src={shot.videoUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-full object-cover scale-x-[-1]"
                    />
                  </div>
                ))}
              </div>

              {/* Footer details */}
              <div className="text-center pt-3 pb-0 flex flex-col gap-1 select-none">
                <span className="text-sm font-black tracking-wider block">{footerText || 'LIFE FOUR CUTS'}</span>
                <span className="text-[10px] font-mono opacity-60 font-semibold block">{footerDate}</span>
                <span className="text-[9px] font-extrabold text-rose-500 block">★ 인생네컷 스튜디오 ★</span>
              </div>
            </div>
          )}

          {/* Stickers layers overlay inside container */}
          {stickers.map((sticker) => {
            const isSelected = selectedStickerId === sticker.id;
            return (
              <div
                key={sticker.id}
                onMouseDown={(e) => handleStickerMouseDown(e, sticker.id)}
                className={`absolute select-none cursor-move group transition-shadow ${
                  isSelected ? 'ring-2 ring-indigo-500 rounded p-1 bg-white/20' : ''
                }`}
                style={{
                  left: `${sticker.x}%`,
                  top: `${sticker.y}%`,
                  transform: `translate(-50%, -50%) rotate(${sticker.rotation || 0}deg)`,
                  fontSize: `${sticker.size}px`,
                  zIndex: isSelected ? 40 : 20,
                  lineHeight: 1,
                }}
              >
                {sticker.emoji}
                
                {/* Delete, resize, and rotate controllers when active */}
                {isSelected && (
                  <div className="absolute -top-7 -right-12 flex gap-1 bg-zinc-900 rounded-lg p-1 shadow-md z-50">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        updateStickerSize(sticker.id, 1.25);
                      }}
                      className="w-5 h-5 bg-zinc-800 hover:bg-zinc-700 text-white rounded text-[10px] font-bold flex items-center justify-center transition-colors"
                      title="크게"
                    >
                      +
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        updateStickerSize(sticker.id, 0.8);
                      }}
                      className="w-5 h-5 bg-zinc-800 hover:bg-zinc-700 text-white rounded text-[10px] font-bold flex items-center justify-center transition-colors"
                      title="작게"
                    >
                      -
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        rotateSticker(sticker.id, -15);
                      }}
                      className="w-5 h-5 bg-zinc-800 hover:bg-zinc-700 text-white rounded text-[10px] font-bold flex items-center justify-center transition-colors"
                      title="왼쪽 회전"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        rotateSticker(sticker.id, 15);
                      }}
                      className="w-5 h-5 bg-zinc-800 hover:bg-zinc-700 text-white rounded text-[10px] font-bold flex items-center justify-center transition-colors"
                      title="오른쪽 회전"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => deleteSticker(e, sticker.id)}
                      className="w-5 h-5 bg-rose-600 hover:bg-rose-500 text-white rounded flex items-center justify-center transition-colors"
                      title="삭제"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Column: Customizer Panel */}
      <div className="w-full lg:w-[440px] bg-white border border-zinc-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
        
        {/* Scrollable Customization Controls */}
        <div className="space-y-6 overflow-y-auto pr-1 max-h-[64vh]">
          
          {/* 1. Layout Style */}
          <div>
            <h4 className="text-xs font-bold text-zinc-400 tracking-wider uppercase mb-3 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              1. 레이아웃 형식
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setStyle('1x4')}
                className={`py-3 px-4 border-2 rounded-xl font-bold text-sm transition-all flex flex-col items-center gap-1.5 ${
                  style === '1x4'
                    ? 'border-indigo-600 bg-indigo-50/40 text-indigo-950'
                    : 'border-zinc-100 bg-zinc-50/50 text-zinc-500 hover:border-zinc-200'
                }`}
              >
                <div className="w-6 h-10 border-2 border-current rounded-sm flex flex-col justify-around p-0.5 opacity-85">
                  <div className="w-full bg-current rounded-3xs h-1.5" />
                  <div className="w-full bg-current rounded-3xs h-1.5" />
                  <div className="w-full bg-current rounded-3xs h-1.5" />
                  <div className="w-full bg-current rounded-3xs h-1.5" />
                </div>
                클래식 1x4 스트립
              </button>
              <button
                onClick={() => setStyle('2x2')}
                className={`py-3 px-4 border-2 rounded-xl font-bold text-sm transition-all flex flex-col items-center gap-1.5 ${
                  style === '2x2'
                    ? 'border-indigo-600 bg-indigo-50/40 text-indigo-950'
                    : 'border-zinc-100 bg-zinc-50/50 text-zinc-500 hover:border-zinc-200'
                }`}
              >
                <div className="w-8 h-8 border-2 border-current rounded-sm grid grid-cols-2 gap-0.5 p-0.5 opacity-85">
                  <div className="w-full bg-current rounded-3xs h-full" />
                  <div className="w-full bg-current rounded-3xs h-full" />
                  <div className="w-full bg-current rounded-3xs h-full" />
                  <div className="w-full bg-current rounded-3xs h-full" />
                </div>
                트렌디 2x2 네모형
              </button>
            </div>
          </div>

          {/* 2. Photo Filters */}
          <div>
            <h4 className="text-xs font-bold text-zinc-400 tracking-wider uppercase mb-3 flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5 text-indigo-500" />
              2. 보정 필터 선택
            </h4>
            <div className="grid grid-cols-3 gap-2">
              {PHOTO_FILTERS.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFilter(f)}
                  className={`py-2 px-1 text-center border-2 rounded-lg text-xs font-semibold transition-all ${
                    filter.id === f.id
                      ? 'border-indigo-600 bg-indigo-50/40 text-indigo-950 font-bold'
                      : 'border-zinc-100 bg-zinc-50/30 text-zinc-600 hover:border-zinc-200'
                  }`}
                >
                  {f.name}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Frame background colors */}
          <div>
            <h4 className="text-xs font-bold text-zinc-400 tracking-wider uppercase mb-3 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-indigo-500" />
              3. 프레임 테두리 및 무늬 디자인
            </h4>
            
            {/* Category: Solids */}
            <div className="mb-4">
              <h5 className="text-[10px] font-bold text-zinc-400 mb-1.5 uppercase tracking-wide">● 베이직 단색</h5>
              <div className="grid grid-cols-3 gap-2">
                {FRAME_COLORS.filter(c => c.category === 'solid').map((color) => (
                  <button
                    key={color.id}
                    onClick={() => setFrameColor(color)}
                    className={`py-2 px-1.5 rounded-xl border-2 font-medium text-[11px] flex items-center gap-1.5 transition-all cursor-pointer ${
                      frameColor.id === color.id
                        ? 'border-indigo-600 bg-indigo-50/30 font-bold text-indigo-950'
                        : 'border-zinc-100 bg-zinc-50/40 text-zinc-600 hover:border-zinc-200'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-black/10 inline-block shrink-0 shadow-inner"
                      style={{ backgroundColor: color.hex }}
                    />
                    <span className="truncate">{color.name.split(' ')[1] || color.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Category: Gradients */}
            <div className="mb-4">
              <h5 className="text-[10px] font-bold text-zinc-400 mb-1.5 uppercase tracking-wide">● 감성 그라데이션</h5>
              <div className="grid grid-cols-2 gap-2">
                {FRAME_COLORS.filter(c => c.category === 'gradient').map((color) => (
                  <button
                    key={color.id}
                    onClick={() => setFrameColor(color)}
                    className={`py-2 px-2.5 rounded-xl border-2 font-medium text-[11px] flex items-center gap-2 transition-all cursor-pointer ${
                      frameColor.id === color.id
                        ? 'border-indigo-600 bg-indigo-50/30 font-bold text-indigo-950 shadow-sm'
                        : 'border-zinc-100 bg-zinc-50/40 text-zinc-600 hover:border-zinc-200'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-black/10 inline-block shrink-0 shadow-inner"
                      style={{ ...color.bgStyle }}
                    />
                    <span className="truncate">{color.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Category: Patterns */}
            <div>
              <h5 className="text-[10px] font-bold text-zinc-400 mb-1.5 uppercase tracking-wide">● 아기자기 무늬 패턴</h5>
              <div className="grid grid-cols-2 gap-2">
                {FRAME_COLORS.filter(c => c.category === 'pattern').map((color) => (
                  <button
                    key={color.id}
                    onClick={() => setFrameColor(color)}
                    className={`py-2 px-2.5 rounded-xl border-2 font-medium text-[11px] flex items-center gap-2 transition-all cursor-pointer ${
                      frameColor.id === color.id
                        ? 'border-indigo-600 bg-indigo-50/30 font-bold text-indigo-950 shadow-sm'
                        : 'border-zinc-100 bg-zinc-50/40 text-zinc-600 hover:border-zinc-200'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-black/10 inline-block shrink-0 shadow-inner"
                      style={{ ...color.bgStyle }}
                    />
                    <span className="truncate">{color.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 4. Custom Footer Memo Text */}
          <div>
            <h4 className="text-xs font-bold text-zinc-400 tracking-wider uppercase mb-2.5 flex items-center gap-1.5">
              <Type className="w-3.5 h-3.5 text-indigo-500" />
              4. 메모 및 날짜 입력
            </h4>
            <div className="space-y-2.5">
              <input
                type="text"
                maxLength={24}
                value={footerText}
                onChange={(e) => setFooterText(e.target.value)}
                placeholder="인생네컷 문구 입력 (최대 24자)"
                className="w-full px-3.5 py-2 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
                id="footer-text-input"
              />
              <div className="flex gap-2.5">
                <input
                  type="text"
                  maxLength={12}
                  value={footerDate}
                  onChange={(e) => setFooterDate(e.target.value)}
                  placeholder="날짜 기록 (예: 2026.07.19)"
                  className="flex-1 px-3.5 py-2 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
                />
              </div>
              
              {/* Presets chips */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {PRESET_MEMOS.map((memo, idx) => (
                  <button
                    key={idx}
                    onClick={() => setFooterText(memo)}
                    className="text-[11px] font-medium bg-zinc-50 border border-zinc-100 text-zinc-500 px-2.5 py-1 rounded-full hover:bg-zinc-100 transition-colors"
                  >
                    #{memo}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 5. Cute Stickers */}
          <div>
            <h4 className="text-xs font-bold text-zinc-400 tracking-wider uppercase mb-2.5 flex items-center gap-1.5">
              <Smile className="w-3.5 h-3.5 text-indigo-500" />
              5. 스티커 추가하기
            </h4>
            <div className="flex flex-wrap gap-2 p-3 bg-zinc-50 border border-zinc-100 rounded-xl">
              {['❤️', '✨', '🌸', '📸', '🧸', '🐱', '🍀', '💡', '🥂', '🎉', '🎁', '🎀', '🎵', '☀️'].map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => addSticker(emoji)}
                  className="w-9 h-9 rounded-lg hover:bg-zinc-200/60 active:scale-95 transition-all text-xl flex items-center justify-center border border-zinc-200/30 bg-white"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Footer actions: Reset & Download buttons */}
        <div className="pt-6 border-t border-zinc-100 space-y-3.5 mt-6 shrink-0">
          
          <div className="grid grid-cols-2 gap-3">
            {/* Download Static Image Button */}
            <button
              onClick={handleDownloadPhoto}
              className="py-3.5 px-4 bg-zinc-900 hover:bg-zinc-800 active:scale-[0.98] text-white text-sm font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
              id="download-photo-btn"
            >
              <ImageIcon className="w-4 h-4 text-zinc-300" />
              사진 다운로드
            </button>

            {/* Download Moving WebM/MP4 Video Button */}
            <button
              onClick={handleDownloadVideo}
              disabled={isCompilingVideo}
              className="py-3.5 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-200 disabled:text-zinc-400 disabled:cursor-not-allowed active:scale-[0.98] text-white text-sm font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2 shadow-indigo-600/10"
              id="download-video-btn"
            >
              <Film className="w-4 h-4 text-indigo-100" />
              움직이는 인생네컷
            </button>
          </div>

          <button
            onClick={onRestart}
            className="w-full py-3 border border-zinc-200 hover:bg-zinc-50 active:scale-[0.98] text-zinc-600 hover:text-zinc-800 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            처음 단계로 돌아가서 다시 찍기
          </button>
        </div>
      </div>

      {/* Video Compiling Processing Modal Overlay */}
      {isCompilingVideo && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-white rounded-2xl p-8 max-w-sm w-full mx-4 shadow-2xl text-center border border-zinc-100 relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-1.5 bg-zinc-100">
              <div
                className="bg-indigo-600 h-full transition-all duration-300 ease-out"
                style={{ width: `${compileProgress}%` }}
              />
            </div>

            <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
              <Film className="w-8 h-8 animate-pulse" />
            </div>

            <h3 className="text-lg font-extrabold text-zinc-950 mb-1.5">움직이는 인생네컷 비디오 제작 중</h3>
            <p className="text-sm text-zinc-500 leading-relaxed mb-6">
              3초간의 CANDID 움직임 포즈 비디오를 인화하고 있습니다. 잠시만 기다려 주세요!
            </p>

            <div className="w-full bg-zinc-100 h-2 rounded-full overflow-hidden mb-2.5">
              <div
                className="bg-indigo-600 h-full transition-all duration-300"
                style={{ width: `${compileProgress}%` }}
              />
            </div>
            <span className="text-xs font-mono font-bold text-indigo-600">{compileProgress}% 완료</span>
          </div>
        </div>
      )}
    </div>
  );
}
