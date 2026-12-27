import type { FaceLandmarker } from '@mediapipe/tasks-vision';
export type Detector = Pick<FaceLandmarker, 'detectForVideo' | 'close'>;
export async function createDetector(signal: AbortSignal): Promise<Detector> {
  const { FaceLandmarker, FilesetResolver } = await import('@mediapipe/tasks-vision');
  const [files, response] = await Promise.all([FilesetResolver.forVisionTasks('/try-on/wasm'), fetch('/try-on/face_landmarker.task', { signal })]);
  if (!response.ok) throw new Error('The face tracking model could not be loaded.');
  const modelAssetBuffer = new Uint8Array(await response.arrayBuffer());
  signal.throwIfAborted();
  // CPU/WASM also works on devices without a compatible GPU delegate.
  const detector = await FaceLandmarker.createFromOptions(files, { baseOptions: { modelAssetBuffer, delegate: 'CPU' }, runningMode: 'VIDEO', numFaces: 1, minFaceDetectionConfidence: .6, minFacePresenceConfidence: .6, minTrackingConfidence: .6, outputFaceBlendshapes: false, outputFacialTransformationMatrixes: true });
  if (signal.aborted) { detector.close(); signal.throwIfAborted(); }
  return detector;
}
