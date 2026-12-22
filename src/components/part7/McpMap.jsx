import { useState } from 'preact/hooks';
import { Seg, Slider } from '../ui.jsx';

const APPS = ['Chat app', 'Code editor', 'Voice assistant', 'Help desk bot', 'Phone app', 'Research tool'];
const SERVICES = ['Calendar', 'Files', 'Database', 'Email', 'Payments', 'Code host', 'Maps', 'Library'];
const y = (i, n) => 172 + (i - (n - 1) / 2) * 43;

export default function McpMap() {
  const [a, setA] = useState(4);
  const [s, setS] = useState(6);
  const [mcp, setMcp] = useState('no');
  const on = mcp === 'yes';
  const apps = APPS.slice(0, a);
  const services = SERVICES.slice(0, s);
  const box = (x, yy, t, k) => <g key={t} class={k}><rect x={x} y={yy - 17} width="128" height="34" rx="7" /><text x={x + 64} y={yy + 5} text-anchor="middle">{t}</text></g>;
  return (
    <figure class="lab p7-fig not-content">
      <Seg label="How they connect" value={mcp} onChange={setMcp} options={[{ value: 'no', label: 'A connector for every pair' }, { value: 'yes', label: 'One shared protocol' }]} />
      <div class="sliders">
        <Slider label="AI apps" value={a} min={1} max={6} step={1} onInput={setA} />
        <Slider label="Services" value={s} min={1} max={8} step={1} onInput={setS} />
      </div>
      <svg class="p7-map" viewBox="0 0 440 344" role="img" aria-label={`${a} apps and ${s} services joined by ${on ? a + s : a * s} connectors`}>
        {on ? <>
          {apps.map((t, i) => <path key={t} d={`M136 ${y(i, a)} C 165 ${y(i, a)} 160 172 200 172`} />)}
          {services.map((t, i) => <path key={t} d={`M304 ${y(i, s)} C 275 ${y(i, s)} 280 172 240 172`} />)}
          <g class="hub"><rect x="182" y="150" width="76" height="44" rx="9" /><text x="220" y="178" text-anchor="middle">MCP</text></g>
        </> : apps.map((t, i) => services.map((u, j) => <path key={t + u} d={`M136 ${y(i, a)} L304 ${y(j, s)}`} />))}
        {apps.map((t, i) => box(8, y(i, a), t, 'app'))}
        {services.map((t, i) => box(304, y(i, s), t, 'svc'))}
      </svg>
      <p class="case" aria-live="polite">{on ? `${a} apps + ${s} services = ${a + s} pieces to build. Each app gets one client, and each service gets one server.` : `${a} apps × ${s} services = ${a * s} connectors to build and keep working.`}</p>
    </figure>
  );
}
