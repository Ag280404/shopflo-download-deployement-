
import React from 'react';

interface KPIProps {
  label: string;
  value: string | number;
  change?: number;
  prefix?: string;
  suffix?: string;
  subtext?: string;
}

const KPI: React.FC<KPIProps> = ({ label, value, change, prefix, suffix, subtext }) => {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-2">
        <p className="text-slate-500 text-sm font-medium">{label}</p>
        {change !== undefined && (
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${change >= 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
            {change >= 0 ? '+' : ''}{change}%
          </span>
        )}
      </div>
      <div className="flex items-baseline space-x-1">
        {prefix && <span className="text-slate-400 text-lg font-medium">{prefix}</span>}
        <h3 className="text-3xl font-bold text-slate-900">{value}</h3>
        {suffix && <span className="text-slate-400 text-lg font-medium">{suffix}</span>}
      </div>
      {subtext && <p className="text-xs text-slate-400 mt-2">{subtext}</p>}
    </div>
  );
};

export default KPI;
