import { useMachine } from '@xstate/react';
import { setup, assign, assertEvent } from 'xstate';

function neueFlaeche(breite: number, objekte: string[]) {
  const reihen: Record<string, number[]> = {};
  for (const o of objekte) reihen[o] = Array(breite).fill(0);
  return { breite, reihen };
}
function istFrei(flaeche: any, objekt: string, von: number, bis: number) {
  if (von < 0 || bis > flaeche.breite) return false;
  for (let x = von; x < bis; x++) if (flaeche.reihen[objekt][x] !== 0) return false;
  return true;
}
function passt(flaeche: any, kaertchen: any) {
  return kaertchen.teile.every((t: any) => istFrei(flaeche, t.objekt, t.von, t.bis));
}
function lege(flaeche: any, kaertchen: any) {
  if (!passt(flaeche, kaertchen)) return false;
  for (const teil of kaertchen.teile)
    for (let x = teil.von; x < teil.bis; x++)
      flaeche.reihen[teil.objekt][x] = kaertchen.nr;
  return true;
}
function neuesKaertchen(nr: number, leistung: any, start: number, coiffeuse: string, stuhl: string, waschplatz: string) {
  const teile: any[] = [];
  let punkt = start;
  for (const phase of leistung.phasen) {
    if (phase.coiffeuse) teile.push({ objekt: coiffeuse, von: punkt, bis: punkt + phase.dauer });
    if (phase.stuhl) teile.push({ objekt: stuhl, von: punkt, bis: punkt + phase.dauer });
    if (phase.waschplatz) teile.push({ objekt: waschplatz, von: punkt, bis: punkt + phase.dauer });
    punkt += phase.dauer;
  }
  return { nr, teile };
}
function rechne(flaeche: any, nr: number, leistung: any, start: number, salon: any) {
  for (const c of salon.coiffeusen)
    for (const s of salon.stuehle) {
      const k = neuesKaertchen(nr, leistung, start, c, s, salon.waschplatz);
      if (passt(flaeche, k)) return k;
    }
  return neuesKaertchen(nr, leistung, start, salon.coiffeusen[0], salon.stuehle[0], salon.waschplatz);
}

const salon = { coiffeusen: ['Anna', 'Bea'], stuehle: ['Stuhl 1', 'Stuhl 2'], waschplatz: 'Waschplatz' };
const schnitt = { name: 'Schnitt', phasen: [
  { name: 'Waschen', dauer: 3, coiffeuse: true, waschplatz: true },
  { name: 'Schneiden', dauer: 5, coiffeuse: true, stuhl: true }
]};
const OBJEKTE = ['Anna', 'Bea', 'Stuhl 1', 'Stuhl 2', 'Waschplatz'];
const BREITE = 16;
const COLORS = ['#72e7ff', '#ff6ccf', '#ffd874', '#b67dff', '#7aa7ff', '#63c792'];
const farbe = (nr: number) => COLORS[(nr - 1) % COLORS.length];

const flaecheMachine = setup({
  types: {
    context: {} as { flaeche: any; letzte: { text: string; ok: boolean } | null; naechsteNr: number },
    events: {} as { type: 'RESET' } | { type: 'BUCHE'; start: number } | { type: 'SZENARIO1' } | { type: 'SZENARIO2' }
  },
  actions: {
    reset: assign(() => ({ flaeche: neueFlaeche(BREITE, OBJEKTE), letzte: null, naechsteNr: 1 })),
    buche: assign(({ context, event }) => {
      assertEvent(event, 'BUCHE');
      const nr = context.naechsteNr;
      const k = rechne(context.flaeche, nr, schnitt, event.start, salon);
      const ok = lege(context.flaeche, k);
      return { flaeche: context.flaeche, letzte: { text: ok ? `Nr ${nr} bei ${event.start} eingetragen` : `Nr ${nr} bei ${event.start} vergeben`, ok }, naechsteNr: ok ? nr + 1 : nr };
    }),
    szenario1: assign(() => {
      const f = neueFlaeche(BREITE, OBJEKTE);
      lege(f, neuesKaertchen(1, schnitt, 2, 'Anna', 'Stuhl 1', 'Waschplatz'));
      const meins = rechne(f, 2, schnitt, 6, salon);
      const ok = lege(f, meins);
      return { flaeche: f, letzte: { text: ok ? 'Szenario 1: eingetragen' : 'Szenario 1: vergeben', ok }, naechsteNr: 3 };
    }),
    szenario2: assign(() => {
      const f = neueFlaeche(BREITE, OBJEKTE);
      lege(f, neuesKaertchen(1, schnitt, 2, 'Anna', 'Stuhl 1', 'Waschplatz'));
      const a = rechne(f, 2, schnitt, 6, salon);
      const b = rechne(f, 3, schnitt, 6, salon);
      const okA = lege(f, a);
      const okB = lege(f, b);
      return { flaeche: f, letzte: { text: `A: ${okA ? 'eingetragen' : 'vergeben'}, B: ${okB ? 'eingetragen' : 'vergeben'}`, ok: okA || okB }, naechsteNr: 4 };
    })
  }
}).createMachine({
  id: 'salonFlaeche',
  context: { flaeche: neueFlaeche(BREITE, OBJEKTE), letzte: null, naechsteNr: 1 },
  on: {
    RESET: { actions: 'reset' },
    BUCHE: { actions: 'buche' },
    SZENARIO1: { actions: 'szenario1' },
    SZENARIO2: { actions: 'szenario2' }
  }
});

export function FlaecheView() {
  const [snapshot, send] = useMachine(flaecheMachine);
  const f = snapshot.context.flaeche;
  const letzte = snapshot.context.letzte;

  const cell = 46;
  const labelW = 90;
  const top = 32;
  const h = OBJEKTE.length * cell + top + 16;

  return (
    <div className="panel">
      <div style={{ marginBottom: 12 }}>
        <button onClick={() => send({ type: 'RESET' })}>Zurücksetzen</button>
        <button onClick={() => send({ type: 'SZENARIO1' })}>Eine Kundin</button>
        <button onClick={() => send({ type: 'SZENARIO2' })}>Zwei Kundinnen</button>
        <button onClick={() => send({ type: 'BUCHE', start: 0 })}>Buche bei 0</button>
        <button onClick={() => send({ type: 'BUCHE', start: 10 })}>Buche bei 10</button>
      </div>
      <div style={{ marginBottom: 12 }}>
        {letzte
          ? <span className={letzte.ok ? 'ok' : 'bad'}>{letzte.text}</span>
          : 'Bereit.'}
        {' · nächste Nr '}{snapshot.context.naechsteNr}
      </div>

      <svg viewBox={`0 0 ${labelW + BREITE * cell + 16} ${h}`}>
        {Array.from({ length: BREITE }, (_, x) => (
          <text key={x} x={labelW + x * cell + cell / 2} y={20} textAnchor="middle" fill="rgba(223,232,255,.5)" fontSize="12">{x}</text>
        ))}
        {OBJEKTE.map((name, i) => {
          const y = top + i * cell;
          return (
            <g key={name}>
              <text x={8} y={y + cell / 2 + 4} fill="#dfe8ff" fontSize="13" fontWeight="600">{name}</text>
              {Array.from({ length: BREITE }, (_, x) => {
                const nr = f.reihen[name][x];
                return (
                  <g key={x}>
                    <rect
                      x={labelW + x * cell + 2}
                      y={y + 2}
                      width={cell - 4}
                      height={cell - 4}
                      rx="6"
                      fill={nr === 0 ? 'rgba(255,255,255,.04)' : farbe(nr)}
                      stroke={nr === 0 ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.25)'}
                      opacity={nr === 0 ? 1 : 0.92}
                    />
                    {nr !== 0 && (
                      <text x={labelW + x * cell + cell / 2} y={y + cell / 2 + 5} textAnchor="middle" fill="#05070d" fontSize="13" fontWeight="700">{nr}</text>
                    )}
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
