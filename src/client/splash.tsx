import './index.css';
import { requestExpandedMode } from '@devvit/web/client';
import { createRoot } from 'react-dom/client';
createRoot(document.getElementById('root')!).render(<main className="splash">
  <span className="eyebrow">A DAILY REDDIT PUZZLE</span><h1>Murmur<span>.</span></h1>
  <p>One whisper. A room full of listeners.</p>
  <button className="primary" onClick={e=>requestExpandedMode(e.nativeEvent,'game')}>Play today’s room</button>
</main>);
