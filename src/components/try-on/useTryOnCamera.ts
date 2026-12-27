"use client";

import { useCallback, useEffect, useRef, useState } from 'react';
import type { EyewearAsset } from '@/lib/try-on/assets';
import { PngRenderer } from '@/lib/try-on/PngRenderer';
import { framePose, smoothPose, type FramePose } from '@/lib/try-on/tracking';
import type { Detector } from '@/lib/try-on/detector';

type Phase = 'idle' | 'requesting' | 'loading' | 'running' | 'stopped' | 'error';
export function useTryOnCamera(asset: EyewearAsset) {
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pose = useRef<FramePose | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const detector = useRef<Detector | null>(null);
  const renderer = useRef<PngRenderer | null>(null);
  const frame = useRef(0);
  const session = useRef(0);
  const abort = useRef<AbortController | null>(null);
  const mounted = useRef(false);
  const statusKey = useRef('');
  const [status, setStatus] = useState<{ phase: Phase; message: string }>({ phase: 'idle', message: 'Your camera is off. Explore the product preview or start your camera.' });
  const [dimensions, setDimensions] = useState({ width: 640, height: 480 });
  const report = useCallback((phase: Phase, message: string) => {
    const key = phase + message;
    if (!mounted.current || statusKey.current === key) return;
    statusKey.current = key;
    setStatus({ phase, message });
  }, []);
  const stop = useCallback((message = 'Camera stopped. You can continue exploring the product preview.', phase: Phase = 'stopped') => {
    session.current++;
    abort.current?.abort(); abort.current = null;
    cancelAnimationFrame(frame.current);
    stream.current?.getTracks().forEach(track => track.stop()); stream.current = null;
    if (video.current) { video.current.pause(); video.current.srcObject = null; }
    detector.current?.close(); detector.current = null;
    pose.current = null;
    renderer.current?.draw(null);
    report(phase, message);
  }, [report]);
  useEffect(() => {
    mounted.current = true;
    if (canvas.current) renderer.current = new PngRenderer(canvas.current);
    const leave = () => stop();
    const hidden = () => { if (document.hidden) stop('Camera stopped because the page was hidden.'); };
    window.addEventListener('pagehide', leave);
    document.addEventListener('visibilitychange', hidden);
    return () => {
      mounted.current = false; stop(); renderer.current?.dispose(); renderer.current = null;
      window.removeEventListener('pagehide', leave); document.removeEventListener('visibilitychange', hidden);
    };
  }, [stop]);
  useEffect(() => {
    pose.current = null;
    if (asset.kind === 'png') void renderer.current?.setAsset(asset).catch(() => stop('The preview image could not load. Please reload the page.', 'error'));
    else renderer.current?.draw(null);
  }, [asset, stop]);

  const start = useCallback(async () => {
    stop();
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia || !window.WebAssembly) {
      report('error', 'Live try-on needs a supported browser on HTTPS or localhost. The product-only preview is still available.'); return;
    }
    const token = session.current;
    const controller = new AbortController(); abort.current = controller;
    report('requesting', 'Waiting for camera permission. Audio is never requested.');
    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 640, max: 960 }, height: { ideal: 480, max: 720 }, frameRate: { ideal: 24, max: 30 } } });
      if (token !== session.current || !mounted.current) { media.getTracks().forEach(track => track.stop()); return; }
      stream.current = media;
      media.getVideoTracks().forEach(track => track.addEventListener('ended', () => { if (token === session.current) stop('Your camera disconnected. You can restart it or use the product preview.', 'error'); }, { once: true }));
      const element = video.current!;
      element.srcObject = media;
      await element.play();
      if (token !== session.current) return;
      report('loading', 'Camera is on. Loading local face tracking…');
      const { createDetector } = await import('@/lib/try-on/detector');
      if (token !== session.current) return;
      const tracker = await createDetector(controller.signal);
      if (token !== session.current || !mounted.current) { tracker.close(); return; }
      detector.current = tracker;
      const width = element.videoWidth, height = element.videoHeight;
      if (!width || !height) throw new Error('Camera dimensions unavailable');
      canvas.current!.width = width; canvas.current!.height = height;
      setDimensions({ width, height });
      let previousTime = -1, previousInference = 0;
      const tick = (now: number) => {
        if (token !== session.current) return;
        if (element.readyState >= 2 && element.currentTime !== previousTime && now - previousInference >= 1000 / 15) {
          const elapsed = now - previousInference;
          previousTime = element.currentTime; previousInference = now;
          try {
            const result = tracker.detectForVideo(element, now);
            const landmarks = result.faceLandmarks[0];
            const next = landmarks ? framePose(landmarks, width, height, result.facialTransformationMatrixes[0]?.data) : null;
            pose.current = next ? smoothPose(elapsed > 300 ? null : pose.current, next, elapsed) : null;
            renderer.current?.draw(pose.current);
            report('running', next ? 'Tracking your face · 2D style preview' : 'Face the camera in good light. Keep both eyes visible.');
          } catch { stop('Face tracking stopped unexpectedly. Restart your camera or use the product preview.', 'error'); return; }
        }
        frame.current = requestAnimationFrame(tick);
      };
      frame.current = requestAnimationFrame(tick);
    } catch (error) {
      if (token !== session.current) return;
      const name = error instanceof Error ? error.name : '';
      const message = name === 'NotAllowedError' || name === 'SecurityError' ? 'Camera permission was denied. You can allow access in browser settings and try again, or explore the product-only preview.' : name === 'NotFoundError' ? 'No camera was found. The product-only preview is available.' : name === 'NotReadableError' ? 'Your camera is busy or unavailable. Close other camera apps and try again.' : 'Camera or local face tracking could not start. Try a supported browser or explore the product-only preview.';
      stop(message, 'error');
    }
  }, [stop, report]);
  const reset = useCallback(() => { pose.current = null; renderer.current?.draw(null); }, []);
  return { video, canvas, pose, status, dimensions, start, stop, reset };
}
