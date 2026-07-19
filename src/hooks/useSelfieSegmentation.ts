import { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    SelfieSegmentation: any;
  }
}

export function useSelfieSegmentation() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  
  const segmenterRef = useRef<any>(null);
  const resultsRef = useRef<any>(null);

  useEffect(() => {
    let active = true;

    async function initSegmenter() {
      if (window.SelfieSegmentation) {
        setIsLoaded(true);
        return;
      }

      setIsLoading(true);
      try {
        // 1. Dynamic Load script
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation/selfie_segmentation.js';
          script.async = true;
          script.onload = () => resolve();
          script.onerror = (err) => reject(err);
          document.head.appendChild(script);
        });

        if (!active) return;

        // 2. Instantiate MediaPipe Selfie Segmentation
        if (window.SelfieSegmentation) {
          const segmenter = new window.SelfieSegmentation({
            locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation/${file}`,
          });

          segmenter.setOptions({
            modelSelection: 1, // 1 is landscape (faster/lighter)
          });

          segmenter.onResults((results: any) => {
            resultsRef.current = results;
          });

          segmenterRef.current = segmenter;
          setIsLoaded(true);
        } else {
          throw new Error('SelfieSegmentation not found on window');
        }
      } catch (err) {
        console.warn('Failed to load MediaPipe Selfie Segmentation:', err);
        if (active) {
          setLoadError(true);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    initSegmenter();

    return () => {
      active = false;
      if (segmenterRef.current) {
        try {
          segmenterRef.current.close();
        } catch (e) {
          console.warn('Error closing segmenter:', e);
        }
      }
    };
  }, []);

  const sendFrame = async (videoElement: HTMLVideoElement) => {
    if (segmenterRef.current && isLoaded) {
      try {
        await segmenterRef.current.send({ image: videoElement });
      } catch (e) {
        console.warn('Segmentation error on frame:', e);
      }
    }
  };

  return {
    isLoaded,
    isLoading,
    loadError,
    sendFrame,
    resultsRef,
  };
}
