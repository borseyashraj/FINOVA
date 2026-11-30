import { formatINR } from '@/data/sampleData';

export interface LineDatum {
  label: string;
  value: number;
}

export default function TrendArea({ data, color = '#10b981' }: { data: LineDatum[]; color?: string }) {
  const w = 600;
  const h = 200;
  const pad = 8;
  const max = Math.max(...data.map((d) => d.value), 1);
  const step = (w - pad * 2) / Math.max(data.length - 1, 1);

  const pts = data.map((d, i) => ({
    x: pad + i * step,
    y: h - pad - (d.value / max) * (h - pad * 3),
  }));

  const path = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
  const area = `${path} L${pts[pts.length - 1].x},${h} L${pts[0].x},${h} Z`;

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-44 sm:h-52" preserveAspectRatio="none">
        <defs>
          <linearGradient id={`grad-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.25" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill={`url(#grad-${color.replace('#', '')})`} />
        <path d={path} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {pts.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="4" fill="#fff" stroke={color} strokeWidth="2.5">
            <title>{`${data[i].label}: ${formatINR(data[i].value)}`}</title>
          </circle>
        ))}
      </svg>
      <div className="flex justify-between px-1 mt-1">
        {data.map((d) => (
          <span key={d.label} className="text-[11px] font-medium text-navy-400">
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
}
