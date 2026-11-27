'use client';

import * as React from 'react';
import * as THREE from 'three';

import { EARTH_NORMAL_TEXTURE } from './basemap-textures';
import { GLOBE_RADIUS } from './geo';

const NORMAL_SCALE = new THREE.Vector2(0.35, 0.35);

/**
 * The base planet: a lit sphere textured with the active basemap plus a thin
 * additive-blended shell for the atmosphere glow. Both live in one component
 * because the atmosphere's radius is derived from the sphere's, and keeping
 * them coupled avoids a second source of truth for `GLOBE_RADIUS`.
 */
export function GlobeSphere({ textureUrl }: { textureUrl: string }) {
  const texture = useSafeTexture(textureUrl, true);
  const normalMap = useSafeTexture(EARTH_NORMAL_TEXTURE, false);

  return (
    <group>
      <mesh renderOrder={0}>
        <sphereGeometry args={[GLOBE_RADIUS, 96, 96]} />
        {texture ? (
          <meshStandardMaterial
            key={`textured-${texture.uuid}`}
            map={texture}
            normalMap={normalMap ?? undefined}
            normalScale={NORMAL_SCALE}
            roughness={0.85}
            metalness={0.04}
          />
        ) : (
          <meshStandardMaterial key="fallback" color="#0b1a2e" roughness={1} />
        )}
      </mesh>

      {/* Backface-rendered shell lit from inside-out reads as a limb glow. */}
      <mesh scale={1.018} renderOrder={3}>
        <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
        <meshBasicMaterial
          color="#38bdf8"
          transparent
          opacity={0.14}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/**
 * Module-level cache of loaded GPU textures keyed by URL so switching basemaps
 * is instant with zero white-flash or premature disposal during StrictMode.
 */
const textureCache = new Map<string, THREE.Texture>();

/**
 * Loads a texture without throwing the whole scene into React Three Fiber's
 * `useTexture` suspense boundary. Basemap swaps cross-fade rather than
 * suspending the canvas, and failures fall back cleanly to `#0b1a2e`.
 */
function useSafeTexture(url: string, srgb: boolean): THREE.Texture | null {
  const [texture, setTexture] = React.useState<THREE.Texture | null>(
    () => textureCache.get(`${url}:${srgb ? 'srgb' : 'lin'}`) ?? null,
  );

  React.useEffect(() => {
    const cacheKey = `${url}:${srgb ? 'srgb' : 'lin'}`;
    const hit = textureCache.get(cacheKey);
    if (hit) {
      setTexture(hit);
      return;
    }

    let disposed = false;
    const loader = new THREE.TextureLoader();
    loader.load(
      url,
      (loaded) => {
        if (disposed) {
          loaded.dispose();
          return;
        }
        loaded.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        loaded.anisotropy = 4;
        loaded.needsUpdate = true;
        textureCache.set(cacheKey, loaded);
        setTexture(loaded);
      },
      undefined,
      () => {
        if (!disposed) setTexture(null);
      },
    );
    return () => {
      disposed = true;
    };
  }, [url, srgb]);

  return texture;
}
