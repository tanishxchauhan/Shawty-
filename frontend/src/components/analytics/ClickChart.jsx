import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useTheme } from '../../context/ThemeContext';

const ClickChart = ({ data = [] }) => {
  const { theme } = useTheme();

  const isDark = theme === 'dark';
  const textColor = isDark ? '#A8A29E' : '#57534E';
  const gridColor = isDark ? '#292524' : '#E7E5E4';
  const barColor = 'var(--accent)';

  return (
    <div
      className="precision-card"
      style={{
        padding: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        backgroundColor: 'var(--surface)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 className="mono-label" style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>
          CLICK STATISTICS (LAST 7 DAYS)
        </h3>
        <span className="mono-label" style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
          BAR CHART
        </span>
      </div>

      <div style={{ width: '100%', height: 260, marginTop: '0.5rem' }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis
              dataKey="day"
              stroke={textColor}
              fontSize={12}
              tickLine={false}
              axisLine={{ stroke: gridColor }}
            />
            <YAxis
              stroke={textColor}
              fontSize={12}
              tickLine={false}
              axisLine={{ stroke: gridColor }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--surface-dark)',
                borderColor: 'var(--border-card)',
                color: 'var(--text-inverse)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.8rem',
                borderRadius: '4px',
              }}
              cursor={{ fill: 'rgba(180, 83, 9, 0.1)' }}
            />
            <Bar
              dataKey="clicks"
              fill={barColor}
              radius={[4, 4, 0, 0]}
              maxBarSize={45}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ClickChart;
