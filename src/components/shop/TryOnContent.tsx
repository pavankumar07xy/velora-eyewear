import Link from 'next/link';
export default function TryOnContent() {
  return <div className="empty"><h3>Your next look is in sight.</h3><p>Explore the real-time, locally tracked 2D eyewear preview. Camera access starts only when you choose.</p><Link className="button primary" href="/virtual-try-on">Open eyewear studio →</Link></div>;
}
