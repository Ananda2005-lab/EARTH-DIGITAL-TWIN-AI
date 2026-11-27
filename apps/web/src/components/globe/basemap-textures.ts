/**
 * Equirectangular texture for each basemap id in `@edt/shared`'s `BASEMAPS`.
 *
 * `LayerDefinition.urlTemplate` is an XYZ tile template meant for a 2D map
 * (MapLibre); the 3D globe instead wraps one whole-earth equirectangular texture
 * around the sphere. Textures are bundled under `public/textures/` so basemaps
 * load instantaneously and never break due to flaky external CDN servers.
 */
const EARTH_ATMOS = '/textures/earth-atmos.jpg';
const EARTH_DAY = '/textures/earth-day.jpg';
const EARTH_NIGHT = '/textures/earth-night.jpg';
const EARTH_LIGHTS = '/textures/earth-lights.png';

export const EARTH_NORMAL_TEXTURE = '/textures/earth-normal.jpg';

export const GLOBE_TEXTURES: Record<string, string> = {
  satellite: EARTH_ATMOS,
  hybrid: EARTH_ATMOS,
  street: EARTH_DAY,
  light: EARTH_DAY,
  dark: EARTH_NIGHT,
  terrain: EARTH_DAY,
  ocean: EARTH_ATMOS,
  night_lights: EARTH_LIGHTS,
};

export const DEFAULT_GLOBE_TEXTURE = EARTH_ATMOS;

export function textureForBasemap(basemapId: string): string {
  return GLOBE_TEXTURES[basemapId] ?? DEFAULT_GLOBE_TEXTURE;
}
