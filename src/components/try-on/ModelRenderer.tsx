"use client";

import { Component, useEffect, useRef, useState, type MutableRefObject, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Group, Mesh, Texture, OrthographicCamera, type Object3D, type Material } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { ModelAsset } from '@/lib/try-on/assets';
import type { FramePose } from '@/lib/try-on/tracking';

type Props = { asset: ModelAsset; pose: MutableRefObject<FramePose | null>; dimensions: { width: number; height: number }; onError: () => void };
function release(root: Object3D) {
  root.traverse(node => {
    if (!(node instanceof Mesh)) return;
    node.geometry?.dispose();
    const materials: Material[] = Array.isArray(node.material) ? node.material : [node.material];
    for (const material of materials) { for (const value of Object.values(material)) if (value instanceof Texture) value.dispose(); material.dispose(); }
  });
}
function Model({ asset, pose, dimensions, onError }: Props) {
  const group = useRef<Group>(null);
  const [object, setObject] = useState<Object3D | null>(null);
  useEffect(() => {
    let disposed = false;
    let scene: Object3D | null = null;
    const loader = new GLTFLoader();
    loader.load(asset.src, gltf => {
      if (disposed) { release(gltf.scene); return; }
      scene = gltf.scene; setObject(scene);
    }, undefined, () => { if (!disposed) onError(); });
    return () => { disposed = true; if (scene) release(scene); };
  }, [asset.src, onError]);
  useFrame(() => {
    const target = group.current, current = pose.current;
    if (!target) return;
    target.visible = Boolean(current && object);
    if (!current) return;
    target.position.set(current.x - dimensions.width / 2, dimensions.height / 2 - current.y, 0);
    target.rotation.set(-current.pitch, current.yaw, -current.roll);
    // widthUnits is the measured interpupillary width in the calibrated model.
    target.scale.setScalar(current.eyeDistance / asset.widthUnits);
  });
  return <group ref={group} visible={false}><group position={asset.bridgeOffset} rotation={asset.rotation}>{object && <primitive object={object} dispose={null} />}</group></group>;
}
class ModelBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}
export default function ModelRenderer(props: Props) {
  return <ModelBoundary onError={props.onError}><div className="tryon-model-layer"><Canvas orthographic camera={{ position: [0, 0, 1000], zoom: 1, manual: true, near: .1, far: 3000 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }} onCreated={({ camera, gl }) => {
    // Keep the model projection in source-video pixels, independent of CSS size.
    if (camera instanceof OrthographicCamera) { camera.left = -props.dimensions.width / 2; camera.right = props.dimensions.width / 2; camera.top = props.dimensions.height / 2; camera.bottom = -props.dimensions.height / 2; camera.updateProjectionMatrix(); }
    gl.setClearColor(0x000000, 0);
  }}><ambientLight intensity={1.8} /><directionalLight position={[0, 200, 500]} intensity={2} /><Model {...props} /></Canvas></div></ModelBoundary>;
}
