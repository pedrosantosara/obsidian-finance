import React from 'react';
import { Hexagon, LayoutDashboard, CreditCard, PieChart, Settings, Target } from 'lucide-react';

const Sidebar: React.FC = () => {
  const navItems = [
    { name: 'Painel', icon: LayoutDashboard, active: true },
    { name: 'Transações', icon: CreditCard, active: false },
    { name: 'Planejamento', icon: Target, active: false },
    { name: 'Análises', icon: PieChart, active: false },
  ];

  return (
    <div className="h-screen w-20 lg:w-64 bg-obsidian border-r border-white/5 flex flex-col fixed left-0 top-0 z-50">
      {/* Logo */}
      <div className="h-20 flex items-center justify-center lg:justify-start lg:px-8 border-b border-white/5">
        <Hexagon className="w-8 h-8 text-neon-cyan" />
        <span className="hidden lg:block ml-3 font-bold text-xl tracking-widest text-white">OBSIDIAN</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-8 flex flex-col gap-2 px-3">
        {navItems.map((item) => (
          <button
            key={item.name}
            className={`
              flex items-center justify-center lg:justify-start lg:px-4 py-3 rounded-xl transition-all duration-300 group relative overflow-hidden
              ${item.active ? 'text-white bg-white/5' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'}
            `}
          >
            {item.active && (
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-neon-cyan" />
            )}
            <item.icon className={`w-6 h-6 ${item.active ? 'text-neon-cyan' : ''}`} />
            <span className="hidden lg:block ml-4 font-medium text-sm">{item.name}</span>
          </button>
        ))}
      </nav>

      {/* Bottom */}
      <div className="p-4 border-t border-white/5">
        <button className="w-full flex items-center justify-center lg:justify-start lg:px-4 py-3 text-slate-500 hover:text-neon-pink transition-colors">
          <Settings className="w-6 h-6" />
          <span className="hidden lg:block ml-4 text-sm font-medium">Configurações</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;