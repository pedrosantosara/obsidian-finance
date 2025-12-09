import React from 'react';
import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { MonthlyForecast } from '../types';

interface FinanceChartProps {
  data: MonthlyForecast[];
}

const FinanceChart: React.FC<FinanceChartProps> = ({ data }) => {
  return (
    <div className="h-full w-full relative z-10">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 20, right: 40, left: 10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
          <XAxis 
            dataKey="month" 
            stroke="#64748b" 
            fontSize={10} 
            tickLine={false} 
            axisLine={false}
          />
          <YAxis 
            hide={true}
            yAxisId="left"
          />
          <YAxis 
            hide={true}
            yAxisId="right"
            orientation="right"
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'rgba(5, 5, 10, 0.95)', 
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '12px',
              boxShadow: '0 0 20px rgba(0,0,0,0.6)',
              color: '#e2e8f0'
            }}
            formatter={(value: number, name: string) => [`R$${value.toLocaleString()}`, name]}
            labelStyle={{ color: '#94a3b8', marginBottom: '0.5rem', fontFamily: 'JetBrains Mono' }}
          />
          <Legend iconType="circle" />
          
          <Bar 
            yAxisId="left"
            dataKey="income" 
            name="Receita"
            fill="#00F0FF" 
            radius={[4, 4, 0, 0]}
            barSize={12}
            fillOpacity={0.8}
          />
          <Bar 
            yAxisId="left"
            dataKey="totalExpenses" 
            name="Despesas"
            fill="#FF003C" 
            radius={[4, 4, 0, 0]}
            barSize={12}
            fillOpacity={0.8}
          />
          <Line 
            yAxisId="right"
            type="monotone" 
            dataKey="accumulatedWealth" 
            name="Saldo Acumulado"
            stroke="#0AFF64" 
            strokeWidth={3}
            dot={{ r: 4, fill: '#05050A', stroke: '#0AFF64', strokeWidth: 2 }}
            activeDot={{ r: 6, fill: '#0AFF64' }}
          />
          <Line 
            yAxisId="right"
            type="monotone" 
            dataKey="balance" 
            name="Sobrou (Mensal)"
            stroke="#22c55e" 
            strokeWidth={2}
            dot={{ r: 3, fill: '#05050A', stroke: '#22c55e', strokeWidth: 2 }}
            activeDot={{ r: 5, fill: '#22c55e' }}
          />
          <Line 
            yAxisId="right"
            type="monotone"
            dataKey="owedRemaining"
            name="Devendo (Parcelas)"
            stroke="#FF003C"
            strokeDasharray="4 4"
            strokeWidth={2}
            dot={{ r: 3, fill: '#05050A', stroke: '#FF003C', strokeWidth: 2 }}
            activeDot={{ r: 5, fill: '#FF003C' }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

export default FinanceChart;
