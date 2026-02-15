
import React, { useState } from 'react';
import { ComplianceItem, Submission, SubmissionStatus } from '../types';
import { STATUS_COLORS } from '../constants';
import { MapPin, CheckCircle2, XCircle, Clock, Plus, Trash2 } from 'lucide-react';

interface LocationReportsProps {
  items: ComplianceItem[];
  submissions: Submission[];
  locations: string[];
  onAddLocation: (loc: string) => void;
  onDeleteLocation: (loc: string) => void;
}

const LocationReports: React.FC<LocationReportsProps> = ({ items, submissions, locations, onAddLocation, onDeleteLocation }) => {
  const [newLocationName, setNewLocationName] = useState('');

  const getStatsByLocation = (loc: string) => {
    const locItems = items.filter(i => i.location === loc);
    const locItemIds = locItems.map(i => i.id);
    const locSubmissions = submissions.filter(s => locItemIds.includes(s.itemId));
    
    const completed = locSubmissions.filter(s => s.status === SubmissionStatus.APPROVED).length;
    const pending = locItems.length - completed;
    const completionRate = locItems.length > 0 ? (completed / locItems.length) * 100 : 0;

    return { total: locItems.length, completed, pending, rate: Math.round(completionRate) };
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newLocationName.trim()) {
      onAddLocation(newLocationName.trim());
      setNewLocationName('');
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Location Performance</h2>
          <p className="text-slate-500">Detailed breakdown of compliance status across all regions.</p>
        </div>
        
        <form onSubmit={handleAdd} className="flex gap-2 bg-white p-2 border border-slate-200 rounded-xl shadow-sm">
          <input 
            type="text" 
            placeholder="New location name..." 
            className="px-3 py-1.5 outline-none text-sm w-48"
            value={newLocationName}
            onChange={(e) => setNewLocationName(e.target.value)}
          />
          <button 
            type="submit"
            className="bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-sm font-bold flex items-center gap-1.5 hover:bg-indigo-700 transition-colors"
          >
            <Plus size={16} /> Add Location
          </button>
        </form>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {locations.map(loc => {
          const stats = getStatsByLocation(loc);
          return (
            <div key={loc} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm group hover:shadow-md transition-shadow relative">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-50 text-slate-600 rounded-lg">
                    <MapPin size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{loc}</h3>
                    <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">{stats.total} Requirements Total</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-2xl font-black text-slate-900">{stats.rate}%</span>
                    <p className="text-xs font-bold text-slate-400 uppercase">Compliance Score</p>
                  </div>
                  {locations.length > 1 && (
                    <button 
                      onClick={() => onDeleteLocation(loc)}
                      className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                      title="Delete location"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              </div>

              <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden mb-6">
                <div 
                  className="bg-indigo-600 h-full transition-all duration-1000" 
                  style={{ width: `${stats.rate}%` }}
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                  <div className="flex items-center gap-2 text-emerald-600 mb-1">
                    <CheckCircle2 size={16} />
                    <span className="text-xs font-bold uppercase">Done</span>
                  </div>
                  <p className="text-xl font-bold text-emerald-900">{stats.completed}</p>
                </div>
                <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
                  <div className="flex items-center gap-2 text-amber-600 mb-1">
                    <Clock size={16} />
                    <span className="text-xs font-bold uppercase">Pending</span>
                  </div>
                  <p className="text-xl font-bold text-amber-900">{stats.pending}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2 text-slate-500 mb-1">
                    <XCircle size={16} />
                    <span className="text-xs font-bold uppercase">Due</span>
                  </div>
                  <p className="text-xl font-bold text-slate-900">{stats.total}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LocationReports;
