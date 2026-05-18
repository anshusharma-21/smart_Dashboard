import React, { useState, useEffect } from 'react';
import { Download, Plus, Search, X, ChartPie, TrendingUp, Target, Zap } from 'lucide-react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import LeadTable from '../components/LeadTable';
import Filters from '../components/Filters';
import { useDebounce } from '../hooks/useDebounce';
import { exportLeadsToCSV } from '../services/csvService';

interface Stats {
  totalLeads: number;
  leadsThisMonth: number;
  conversionRate: number;
  activeFunnel: number;
}

export default function Dashboard() {
  const [leads, setLeads] = useState<any[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [sortBy, setSortBy] = useState('Latest First');
  const [page] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newStatus, setNewStatus] = useState<'New' | 'Contacted' | 'Qualified' | 'Lost'>('New');
  const [newSource, setNewSource] = useState<'Website' | 'Instagram' | 'Referral'>('Website');

  const userRole = localStorage.getItem('role') || 'Sales';
  const debouncedSearch = useDebounce<string>(search, 500);

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (isLoggedIn !== 'true') {
      window.location.replace('/login');
    }
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/leads/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(response.data);
    } catch (error) {
      console.error("Error fetching stats", error);
    }
  };

  const fetchLeads = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/leads?status=${statusFilter}&source=${sourceFilter}&search=${debouncedSearch}&sortBy=${sortBy}&page=${page}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data && response.data.data) {
        setLeads(response.data.data);
      } else {
        setLeads([]);
      }
    } catch (error) {
      console.error("Error fetching leads", error);
    }
  };

  useEffect(() => {
    fetchLeads();
    fetchStats();
  }, [statusFilter, sourceFilter, debouncedSearch, sortBy, page]);

  const handleAddLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newEmail) {
      alert("Please fill name and email fields!");
      return;
    }
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/leads', {
        name: newName,
        email: newEmail,
        status: newStatus,
        source: newSource
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNewName('');
      setNewEmail('');
      setIsModalOpen(false);
      fetchLeads(); 
      fetchStats();
    } catch (error) {
      alert("Error adding lead row!");
    }
  };

  const handleDeleteLead = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this lead?")) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/leads/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchLeads();
      fetchStats();
    } catch (error: any) {
      alert(error.response?.data?.message || "Error deleting lead.");
    }
  };

  const StatCard = ({ title, value, unit, icon: Icon, color }: { title: string; value: number | string; unit?: string; icon: any; color: string }) => (
    <div className={`bg-white p-6 rounded-3xl border border-slate-100 shadow-lg shadow-indigo-50/20 flex items-start gap-4 ${color}`}>
      <div className="p-3.5 rounded-full bg-white">
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <p className="text-sm font-semibold text-slate-500">{title}</p>
        <p className="text-3xl font-extrabold text-slate-900 mt-1.5">{value}<span className='text-xl ml-1 font-medium text-slate-400'>{unit}</span></p>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      <Sidebar userRole={userRole} />

      <main className="flex-1 flex flex-col overflow-y-auto">
        <header className="bg-white border-b border-slate-100 px-10 py-5 flex items-center justify-between shadow-sm sticky top-0 z-10">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Smart Leads Dashboard</h1>
            <p className="text-sm text-slate-500 mt-1">Monitor, manage, and filter track your performance.</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-6 py-3 rounded-full transition-all shadow-lg shadow-indigo-100"
          >
            <Plus className="h-4.5 w-4.5" />
            Add New Lead Entry
          </button>
        </header>

        {stats && (
          <section className="px-10 pt-10 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            <StatCard title="Total Contacts" value={stats.totalLeads} icon={ChartPie} color="text-blue-600 border-blue-100 shadow-blue-50/20" />
            <StatCard title="Leads This Month" value={stats.leadsThisMonth} icon={TrendingUp} color="text-amber-600 border-amber-100 shadow-amber-50/20" />
            <StatCard title="Conversion Percentage" value={stats.conversionRate} unit="%" icon={Target} color="text-emerald-600 border-emerald-100 shadow-emerald-50/20" />
            <StatCard title="Active Funnel" value={stats.activeFunnel} icon={Zap} color="text-rose-600 border-rose-100 shadow-rose-50/20" />
          </section>
        )}

        <section className="px-10 pt-8 pb-4">
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-lg shadow-indigo-50/10 space-y-4 lg:space-y-0 lg:flex lg:items-center lg:gap-5 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Real-time debounced lead search (0.5s)..."
                className="w-full pl-12 pr-5 py-3 rounded-full border border-slate-200 text-sm focus:outline-none bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Filters 
                statusFilter={statusFilter} setStatusFilter={setStatusFilter}
                sourceFilter={sourceFilter} setSourceFilter={setSourceFilter}
                sortBy={sortBy} setSortBy={setSortBy}
              />

              <button onClick={() => exportLeadsToCSV(leads)} className="flex items-center gap-2.5 border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-sm font-semibold px-5 py-3 rounded-full transition-all">
                <Download className="h-4.5 w-4.5" />
                Data Portability (CSV)
              </button>
            </div>
          </div>
        </section>

        <section className="px-10 py-5 flex-1">
          <LeadTable leads={leads} onDelete={handleDeleteLead} />
        </section>
      </main>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-100">
              <h3 className="text-2xl font-bold text-slate-950 tracking-tight">Create New Production Lead</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full">
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleAddLeadSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Full Name or Description</label>
                <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} className="w-full px-5 py-3 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 outline-none transition-all" placeholder="e.g. Navgurukul Enterprise" required />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Email ID</label>
                <input type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} className="w-full px-5 py-3 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 outline-none transition-all" placeholder="e.g. project@navgurukul.com" required />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Current Status</label>
                  <select value={newStatus} onChange={(e) => setNewStatus(e.target.value as any)} className="w-full px-5 py-3 rounded-xl border border-slate-200 text-sm bg-slate-50 font-semibold">
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Qualified">Qualified</option>
                    <option value="Lost">Lost</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Acquisition Source</label>
                  <select value={newSource} onChange={(e) => setNewSource(e.target.value as any)} className="w-full px-5 py-3 rounded-xl border border-slate-200 text-sm bg-slate-50 font-semibold">
                    <option value="Website">Website</option>
                    <option value="Instagram">Instagram</option>
                    <option value="Referral">Referral</option>
                  </select>
                </div>
              </div>

              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3.5 rounded-xl transition-all text-sm shadow-lg shadow-indigo-100 mt-4">
                Save Real-time to Database
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}