// import React from 'react';
import { Layers, Users, ChartPie, LogOut } from 'lucide-react';

interface SidebarProps {
  userRole: string;
}

export default function Sidebar({ userRole }: SidebarProps) {
  return (
    <aside className="w-64 bg-slate-950 text-slate-300 flex flex-col justify-between p-5 border-r border-slate-800">
      <div>
        <div className="flex items-center gap-3 px-2 py-4 mb-8 border-b border-slate-800/80">
          <Layers className="h-7 w-7 text-indigo-400" />
          <span className="text-2xl font-bold text-white tracking-wider">GigFlow</span>
        </div>
        <nav className="space-y-1.5">
          <button className="w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl bg-indigo-600 text-white font-semibold text-sm transition-all shadow-md shadow-indigo-100">
            <ChartPie className="h-4.5 w-4.5" />
            Real-time Overview
          </button>
          <button className="w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-slate-400 hover:bg-slate-800/50 hover:text-white font-medium text-sm transition-all">
            <Users className="h-4.5 w-4.5" />
            Leads Pipeline
          </button>
        </nav>
        <div className="mt-8 px-4 py-3.5 bg-slate-800/60 rounded-2xl border border-slate-700/60 text-xs">
          <p className="text-slate-400">Current Role Access:</p>
          <p className="text-indigo-300 font-bold uppercase mt-1.5 text-sm">{userRole}</p>
        </div>
      </div>
      
      <button 
        onClick={() => {
          localStorage.clear();
          window.location.replace('/login');
        }} 
        className="flex items-center gap-3.5 px-4 py-3 rounded-2xl text-slate-400 hover:bg-rose-800 hover:text-white font-semibold text-sm transition-all"
      >
        <LogOut className="h-4.5 w-4.5" />
        Logout System
      </button>
    </aside>
  );
}