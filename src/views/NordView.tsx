import { useEffect, useState } from 'react';
import { useMachine } from '@xstate/react';
import { nordMachine } from '../machines/nordMachine';
import { project, exampleLayers } from '../machines/project';

export function NordView() {
  const [snapshot, send] = useMachine(nordMachine, { input: {} });
  const ctx = snapshot.context;

  const [, setTick] = useState(0);
  useEffect(() => {
    if (!ctx.selection || ctx.wellen === 0) return;
    const id = setInterval(() => setTick(t => t + 1), 50);
    return () => clearInterval(id);
  }, [ctx.selection, ctx.wellen]);

  const projected = project(exampleLayers, ctx);

  return (
    <div className="panel">
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <label>Tiefe <input type="range" min="0" max="1" step="0.01" value={ctx.depth} onChange={e => send({ type: 'DEPTH', value: +e.target.value })} /></label>
        <label>Hub <input type="range" min="0" max="3" step="0.1" value={ctx.hub} onChange={e => send({ type: 'HUB', value: +e.target.value })} /></label>
        <label>Wellen <input type="range" min="0" max="1" step="0.01" value={ctx.wellen} onChange={e => send({ type: 'WELLEN', value: +e.target.value })} /></label>
        <select
          value={ctx.art}
          onChange={e => {
            const value = e.target.value as 'tiefe' | 'seite' | 'beides';
            send({ type: 'ART', value });
          }}
        >
          <option value="tiefe">Tiefe</option>
          <option value="seite">Seite</option>
          <option value="beides">Beides</option>
        </select>
        <button onClick={() => send({ type: 'OHNE' })}>{ctx.ohne ? 'Hintergrund wieder' : 'Hintergrund entfernen'}</button>
        <button onClick={() => send({ type: 'INSPECT' })}>{ctx.inspect ? 'Inspect aus' : 'Inspect ein'}</button>
        <button onClick={() => send({ type: 'RESET' })}>Zurücksetzen</button>
      </div>

      <div className="scene">
        {projected.map(p => (
          <div
            key={p.id}
            className={`layer ${p.isBackground ? 'bg' : ''} ${p.selected ? 'sel' : ''}`}
            onClick={() => ctx.inspect && send({ type: 'SELECT', id: p.id })}
            style={{
              top: 40 + p.y,
              transform: `translateX(-50%) scale(${p.scale})`,
              cursor: ctx.inspect ? 'pointer' : 'default'
            }}
          >
            {p.label}
          </div>
        ))}
      </div>

      <pre style={{ marginTop: 16 }}>
        {JSON.stringify({ ...ctx, waveStart: ctx.waveStart ? Math.round(ctx.waveStart) : 0 }, null, 2)}
      </pre>
    </div>
  );
}
