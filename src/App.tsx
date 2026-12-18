import { useState } from 'react';
import { NordView } from './views/NordView';
import { FlaecheView } from './views/FlaecheView';

type View = 'nord' | 'flaeche';

export function App() {
  const [view, setView] = useState<View>('nord');

  return (
    <div className="app">
      <header>
        <h1>Nord · Experimente</h1>
        <p className="lead">Eine Oberfläche. Die Maschinen bleiben die Quelle der Wahrheit.</p>
      </header>

      <nav>
        <button className={view === 'nord' ? 'active' : ''} onClick={() => setView('nord')}>Nord</button>
        <button className={view === 'flaeche' ? 'active' : ''} onClick={() => setView('flaeche')}>Fläche</button>
      </nav>

      {view === 'nord' && <NordView />}
      {view === 'flaeche' && <FlaecheView />}
    </div>
  );
}
