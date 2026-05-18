// import React from 'react';
import { Trash2 } from 'lucide-react';

interface Lead {
  _id: string;
  name: string;
  email: string;
  status: 'New' | 'Contacted' | 'Qualified' | 'Lost';
  source: 'Website' | 'Instagram' | 'Referral';
  createdAt: string;
}

interface LeadTableProps {
  leads: Lead[];
  onDelete: (id: string) => void;
}

export default function LeadTable({ leads, onDelete }: LeadTableProps) {
  const statusColors: Record<string, string> = {
    New: 'bg-blue-100 text-blue-900 border-blue-200',
    Contacted: 'bg-amber-100 text-amber-900 border-amber-200',
    Qualified: 'bg-emerald-100 text-emerald-900 border-emerald-200',
    Lost: 'bg-rose-100 text-rose-900 border-rose-200',
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-xl shadow-indigo-50/10 overflow-hidden mb-10">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse table-fixed">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100 text-xs font-bold uppercase text-slate-500 tracking-wider">
              <th className="px-8 py-5 w-2/5">Lead Name / Description</th>
              <th className="px-6 py-5 w-1/4">Email Address</th>
              <th className="px-6 py-5 w-1/5 text-center">Status</th>
              <th className="px-6 py-5 w-1/6">Source Channel</th>
              <th className="px-8 py-5 w-[80px] text-center">Delete</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
            {leads.length > 0 ? (
              leads.map((lead) => (
                <tr key={lead._id} className="hover:bg-indigo-50/30 transition-colors">
                  <td className="px-8 py-5 font-semibold text-slate-950 text-base">{lead.name}</td>
                  <td className="px-6 py-5 text-slate-500">{lead.email}</td>
                  <td className="px-6 py-5 text-center">
                    <span className={`px-3 py-1.5 rounded-full text-xs font-bold border ${statusColors[lead.status] || 'border-slate-100 bg-slate-100'}`}>
                      {lead.status}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-xs font-semibold">
                      {lead.source}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-center">
                    <button 
                      onClick={() => onDelete(lead._id)}
                      className="text-slate-400 hover:text-rose-600 p-1.5 rounded-full transition-all bg-white hover:bg-rose-50 hover:shadow-md"
                      title="Delete this Lead"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="text-center py-16 text-slate-400 text-base font-medium">
                  No real lead entries in database. Use "Add New Lead" to create performance data.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}