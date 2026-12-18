# Nord UI

Vite + React + TypeScript + XState v5.

## Starten

```bash
cd nord-ui
pnpm install   # oder npm install / yarn
pnpm dev
```

Öffnet http://localhost:5173

## Struktur

- `src/machines/nordMachine.ts` – Zustandsmaschine
- `src/machines/project.ts` – pure Projektion
- `src/views/NordView.tsx` – Ansicht
- `src/views/FlaecheView.tsx` – Fläche-Demo
- `src/App.tsx` – Navigation

Keine CDN-Abhängigkeiten. Alles lokal gebündelt.
