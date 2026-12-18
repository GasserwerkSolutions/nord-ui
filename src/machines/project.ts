import type { NordContext } from './nordMachine';

export interface Layer {
  id: string;
  label: string;
  baseZ: number;
  isBackground?: boolean;
}

export interface Projected {
  id: string;
  label: string;
  x: number;
  y: number;
  scale: number;
  opacity: number;
  z: number;
  isBackground: boolean;
  selected: boolean;
}

export function project(layers: Layer[], context: NordContext, now = performance.now()): Projected[] {
  const { depth, hub, wellen, art, ohne, selection, waveStart } = context;

  return layers
    .filter(layer => !layer.isBackground || !ohne)
    .map(layer => {
      const selected = layer.id === selection;
      let z = layer.baseZ;

      if (selected && hub > 0) {
        z += hub * 40;
      }

      if (selection && wellen > 0 && waveStart > 0) {
        const t = (now - waveStart) / 1000;
        const selectedBase = layers.find(l => l.id === selection)?.baseZ ?? 0;
        const dist = Math.abs(layer.baseZ - selectedBase);
        let wave = 0;
        if (art === 'tiefe' || art === 'beides') wave += Math.sin(t * 3 - dist * 0.15) * wellen * 18;
        if (art === 'seite' || art === 'beides') wave += Math.cos(t * 2.5 - dist * 0.1) * wellen * 12;
        z += wave;
      }

      const scale = 1 - depth * 0.35 * (layer.baseZ / 200);
      const y = layer.baseZ * (0.4 + depth * 0.3);

      return {
        id: layer.id,
        label: layer.label,
        x: 0,
        y,
        scale: Math.max(0.4, scale),
        opacity: layer.isBackground ? 0.35 : 1,
        z,
        isBackground: !!layer.isBackground,
        selected
      };
    })
    .sort((a, b) => a.z - b.z);
}

export const exampleLayers: Layer[] = [
  { id: 'bg', label: 'Hintergrund', baseZ: 0, isBackground: true },
  { id: 'boden', label: 'Boden', baseZ: 20 },
  { id: 'wand', label: 'Wand', baseZ: 80 },
  { id: 'decke', label: 'Decke', baseZ: 140 },
  { id: 'objekt', label: 'Objekt', baseZ: 60 }
];
