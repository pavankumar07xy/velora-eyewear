export type Landmark = { x: number; y: number; z: number };
export type FramePose = { x: number; y: number; eyeDistance: number; roll: number; yaw: number; pitch: number };
const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n));
export function framePose(points: Landmark[], width: number, height: number, matrix?: number[]): FramePose | null {
  if (points.length < 468) return null;
  const left = points[468] ?? { x: (points[33].x + points[133].x) / 2, y: (points[33].y + points[133].y) / 2, z: (points[33].z + points[133].z) / 2 };
  const right = points[473] ?? { x: (points[263].x + points[362].x) / 2, y: (points[263].y + points[362].y) / 2, z: (points[263].z + points[362].z) / 2 };
  const bridge = points[168];
  if (![left, right, bridge].every(p => p && Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z))) return null;
  const dx = (right.x - left.x) * width;
  const dy = (right.y - left.y) * height;
  const eyeDistance = Math.hypot(dx, dy);
  if (dx <= 0 || eyeDistance < width * .035 || eyeDistance > width * .6) return null;
  const yaw = matrix?.length === 16 ? Math.atan2(matrix[8], matrix[10]) : Math.atan2((left.z - right.z) * width, eyeDistance);
  const pitch = matrix?.length === 16 ? Math.atan2(-matrix[9], Math.hypot(matrix[8], matrix[10])) : 0;
  if (Math.abs(yaw) > 1 || Math.abs(pitch) > .85) return null;
  return { x: ((left.x + right.x) * .4 + bridge.x * .2) * width, y: (left.y + right.y) / 2 * height, eyeDistance, roll: Math.atan2(dy, dx), yaw: clamp(yaw, -.9, .9), pitch: clamp(pitch, -.8, .8) };
}
export function smoothPose(previous: FramePose | null, next: FramePose, elapsed: number): FramePose {
  if (!previous) return next;
  const alpha = 1 - Math.exp(-clamp(elapsed, 1, 200) / 65);
  const blend = (a: number, b: number) => a + (b - a) * alpha;
  const angle = (a: number, b: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * alpha;
  return { x: blend(previous.x, next.x), y: blend(previous.y, next.y), eyeDistance: blend(previous.eyeDistance, next.eyeDistance), roll: angle(previous.roll, next.roll), yaw: angle(previous.yaw, next.yaw), pitch: angle(previous.pitch, next.pitch) };
}
