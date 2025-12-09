
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { FinancialItem } from '../types';

interface CategoryChartProps {
  transactions: FinancialItem[];
}

const CategoryChart: React.FC<CategoryChartProps> = ({ transactions }) => {
  
  // Aggregate data by category
  const dataMap = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, curr) => {
      if (!acc[curr.category]) {
        acc[curr.category] = { name: curr.category, value: 0, color: curr.color };
      }
      acc[curr.category].value += curr.amount;
      return acc;
    }, {} as Record<string, { name: string; value: number; color: string }>);

  const data = Object.values(dataMap).sort((a, b) => b.value - a.value);
  
  // Fallback colors if not defined in item (though they should be)
  const COLORS = ['#00F0FF', '#FF003C', '#0AFF64', '#BC13FE', '#F7931A', '#E6007A'];

  return (
    <div className="h-full w-full flex flex-col">
      <h3 className="text-sm font-bold text-slate-400 mb-4 tracking-wider uppercase flex items-center gap-2">
        GASTOS POR CATEGORIA
      </h3>
      <div className="flex-1 min-h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
              nameKey="name"
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#05050A', 
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                color: '#fff'
              }}
              itemStyle={{ color: '#fff' }}
              formatter={(value: number, name: string) => [`R$${value.toLocaleString()}`, name]}
            />
            <Legend 
              layout="vertical" 
              verticalAlign="middle" 
              align="right"
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: '10px', fontFamily: 'JetBrains Mono', color: '#94a3b8' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default CategoryChart;
