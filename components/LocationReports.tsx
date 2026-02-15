
import React, { useState } from 'react';
import { ComplianceItem, Submission, SubmissionStatus } from '../types';
import { STATUS_COLORS } from '../constants';
import { MapPin, CheckCircle2, XCircle, Clock, Plus, Trash2, Edit3, Check, X } from 'lucide-react';

interface LocationReportsProps {
  items: ComplianceItem[];
  submissions: Submission[];
  locations: string[];
  onAddLocation: (loc: string) => void;
  onUpdateLocation: (oldName: string, newName: string) => void;
  onDeleteLocation: (loc: string) => void;
}

const LocationReports: React.FC<LocationReportsProps> = ({ 
  items, 
  submissions, 
  locations, 
  onAddLocation, 
  onUpdateLocation,
  onDeleteLocation 
}) => {
  const [newLocationName, setNewLocationName] = useState('');
  const [editingLoc, setEditingLoc] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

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

  const startEditing = (loc: string) => {
    setEditingLoc(loc);
    setEditValue(loc);
  };

  const handleUpdate = (oldName: string) => {
    if (editValue.trim() && editValue !== oldName) {
      onUpdateLocation(oldName, editValue.trim());
    }
    setEditingLoc(null);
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
          const isEditing = editingLoc === loc;

          return (
            <div key={loc} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm group hover:shadow-md transition-shadow relative">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-3 w-full">
                  <div className="p-2 bg-slate-50 text-slate-600 rounded-lg shrink-0">
                    <MapPin size={20} />
                  </div>
                  <div className="w-full pr-2">
                    {isEditing ? (
                      <div className="flex items-center gap-1 w-full">
                        <input 
                          autoFocus
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleUpdate(loc)}
                          className="font-bold text-slate-900 border-b border-indigo-500 outline-none w-full bg-slate-50 px-1"
                        />
                        <button onClick={() => handleUpdate(loc)} className="p-1 text-emerald-600 hover:bg-emerald-50 rounded">
                          <Check size={16} />
                        </button>
                        <button onClick={() => setEditingLoc(null)} className="p-1 text-slate-400 hover:bg-slate-50 rounded">
                          <X size={16} />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 group/title">
                        <h3 className="font-bold text-slate-900 truncate">{loc}</h3>
                        <button 
                          onClick={() => startEditing(loc)}
                          className="p-1 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded opacity-0 group-hover/title:opacity-100 transition-opacity"
                        >
                          <Edit3 size={14} />
                        </button>
                      </div>
                    )}
                    <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">{stats.total} Requirements Total</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right">
                    <span className="text-2xl font-black text-slate-900">{stats.rate}%</span>
                    <p className="text-xs font-bold text-slate-400 uppercase">Score</p>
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
                    <span className="text-[10px] font-bold uppercase">Done</span>
                  </div>
                  <p className="text-xl font-bold text-emerald-900">{stats.completed}</p>
                </div>
                <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
                  <div className="flex items-center gap-2 text-amber-600 mb-1">
                    <Clock size={16} />
                    <span className="text-[10px] font-bold uppercase">Pending</span>
                  </div>
                  <p className="text-xl font-bold text-amber-900">{stats.pending}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2 text-slate-500 mb-1">
                    <XCircle size={16} />
                    <span className="text-[10px] font-bold uppercase">Due</span>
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
