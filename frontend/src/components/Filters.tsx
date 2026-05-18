// import React from 'react';

interface FiltersProps {
  statusFilter: string;
  setStatusFilter: (val: string) => void;
  sourceFilter: string;
  setSourceFilter: (val: string) => void;
  sortBy: string;
  setSortBy: (val: string) => void;
}

export default function Filters({
  statusFilter, setStatusFilter,
  sourceFilter, setSourceFilter,
  sortBy, setSortBy
}: FiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-full text-sm font-semibold text-slate-600 focus:outline-none">
        <option value="">All Statuses</option>
        <option value="New">New</option>
        <option value="Contacted">Contacted</option>
        <option value="Qualified">Qualified</option>
        <option value="Lost">Lost</option>
      </select>

      <select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-full text-sm font-semibold text-slate-600 focus:outline-none">
        <option value="">All Sources</option>
        <option value="Website">Website</option>
        <option value="Instagram">Instagram</option>
        <option value="Referral">Referral</option>
      </select>

      <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-full text-sm font-semibold text-slate-600 focus:outline-none">
        <option value="Latest First">Latest First</option>
        <option value="Oldest First">Oldest First</option>
      </select>
    </div>
  );
}