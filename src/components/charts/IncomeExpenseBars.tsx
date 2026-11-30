import { formatINR } from '@/data/sampleData';

export interface BarDatum {
  label: string;
  income: number;
  expense: number;
}

export default function IncomeExpenseBars({ data }: { data: BarDatum[] }) {
  const max = Math.max(...data.map((d) => Math.max(d.income, d.expense)), 1);

  return (
    <div className="w-full">
      <div className="flex items-end justify-between gap-2 sm:gap-4 h-48 sm:h-56 px-1">
        {data.map((d) => (
          <div key={d.label} className="flex-1 flex flex-col items-center gap-2 group">
            <div className="w-full flex items-end justify-center gap-1 h-full">
              <div
                className="w-1/2 max-w-[18px] rounded-t-md bg-accent-500 group-hover:bg-accent-600 transition-colors relative"
                style={{ height: `${(d.income / max) * 100}%`, minHeight: d.income > 0 ? 4 : 2 }}
              >
                <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-semibold text-accent-700 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap bg-accent-50 px-1.5 py-0.5 rounded">
                  {formatINR(d.income)}
                </span>
              </div>
              <div
                className="w-1/2 max-w-[18px] rounded-t-md bg-navy-200 group-hover:bg-navy-300 transition-colors relative"
                style={{ height: `${(d.expense / max) * 100}%`, minHeight: d.expense > 0 ? 4 : 2 }}
              >
                <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-semibold text-navy-700 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap bg-navy-50 px-1.5 py-0.5 rounded">
                  {formatINR(d.expense)}
                </span>
              </div>
            </div>
            <span className="text-[11px] font-medium text-navy-400">{d.label}</span>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-center gap-6 mt-4">
        <span className="flex items-center gap-2 text-xs font-medium text-navy-500">
          <span className="w-3 h-3 rounded bg-accent-500" /> Income
        </span>
        <span className="flex items-center gap-2 text-xs font-medium text-navy-500">
          <span className="w-3 h-3 rounded bg-navy-200" /> Expense
        </span>
      </div>
    </div>
  );
}
