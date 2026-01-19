'use client';

import { useEffect, useRef } from 'react';
import { useSetAtom } from 'jotai';
import { gestureAtom } from '@/store/gestureAtom';

declare global {
  interface Window {
    VisionTasks: any;
  }
}

export const GestureRecognition = ({
  videoRef,
}: {
  videoRef: React.RefObject<HTMLVideoElement | null>;
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const fpsLimit = 15;

  const setGesture = useSetAtom(gestureAtom);
  const lastGestureRef = useRef<string | null>(null);

  useEffect(() => {
    let gestureRecognizer: any = null;

    const initialize = async () => {
      try {
        const { FilesetResolver, GestureRecognizer } = await import(
          '@mediapipe/tasks-vision'
        );

        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
        );

        gestureRecognizer = await GestureRecognizer.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numHands: 1,
        });

        startDetection();
      } catch (error) {
        console.error('Failed to load gesture recognition:', error);
      }
    };

    const startDetection = () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);

      const detect = async (timestamp: number) => {
        if (!videoRef.current || !gestureRecognizer || !canvasRef.current) {
          animationRef.current = requestAnimationFrame(detect);
          return;
        }

        const delta = timestamp - lastTimeRef.current;
        if (delta < 1000 / fpsLimit) {
          animationRef.current = requestAnimationFrame(detect);
          return;
        }
        lastTimeRef.current = timestamp;

        const video = videoRef.current;
        const canvas = canvasRef.current;

        if (video.readyState < 2) {
          animationRef.current = requestAnimationFrame(detect);
          return;
        }

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          animationRef.current = requestAnimationFrame(detect);
          return;
        }

        try {
          const results = gestureRecognizer.recognizeForVideo(
            video,
            Date.now()
          );

          ctx.clearRect(0, 0, canvas.width, canvas.height);

          // зеркалим координаты для совпадения с зеркальным видео
          ctx.setTransform(-1, 0, 0, 1, canvas.width, 0);

          if (results.landmarks) {
            results.landmarks.forEach((landmarks: any[]) => {
              // рисуем точки (каждую 4-ю для производительности)
              landmarks.forEach((landmark, i) => {
                if (i % 4 === 0) {
                  ctx.beginPath();
                  ctx.arc(
                    landmark.x * canvas.width,
                    landmark.y * canvas.height,
                    3,
                    0,
                    Math.PI * 2
                  );
                  ctx.fillStyle = '#00FF00';
                  ctx.fill();
                }
              });

              // минимальные соединения
              const drawConnection = (start: number, end: number) => {
                const p1 = landmarks[start];
                const p2 = landmarks[end];
                ctx.beginPath();
                ctx.moveTo(p1.x * canvas.width, p1.y * canvas.height);
                ctx.lineTo(p2.x * canvas.width, p2.y * canvas.height);
                ctx.strokeStyle = '#00FF00';
                ctx.lineWidth = 1;
                ctx.stroke();
              };

              drawConnection(0, 1); // большой палец
              drawConnection(5, 9); // ладонь
              drawConnection(9, 13);
              drawConnection(13, 17);
            });
          }

          // возвращаем нормальные координаты для текста
          ctx.setTransform(1, 0, 0, 1, 0, 0);

          let detectedGesture: string | null = null;
          if (results.gestures && results.gestures.length > 0) {
            detectedGesture = results.gestures[0][0].categoryName;

            // рисуем текст жеста
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(10, 10, 200, 30);
            ctx.font = '14px Arial';
            ctx.fillStyle = 'white';
            ctx.fillText(detectedGesture, 20, 30);
          }

          // обновляем atom только если жест изменился
          if (lastGestureRef.current !== detectedGesture) {
            lastGestureRef.current = detectedGesture;
            setGesture(detectedGesture);
          }
        } catch (error) {
          console.error('Detection error:', error);
        }

        animationRef.current = requestAnimationFrame(detect);
      };

      animationRef.current = requestAnimationFrame(detect);
    };

    initialize();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      if (gestureRecognizer) gestureRecognizer.close();
    };
  }, [videoRef, setGesture]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
};
