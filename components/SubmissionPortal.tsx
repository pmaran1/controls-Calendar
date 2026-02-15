
import React, { useState } from 'react';
import { ComplianceItem, Submission, SubmissionStatus, EvidenceType } from '../types';
import { STATUS_COLORS, STATUS_ICONS } from '../constants';
import SubmissionForm from './SubmissionForm';
import { Search, ChevronRight, CheckCircle2, Eye, Calendar, MapPin, Info, Check, X, Filter } from 'lucide-react';

interface SubmissionPortalProps {
  items: ComplianceItem[];
  submissions: Submission[];
  addSubmission: (submission: Submission) => void;
}

const SubmissionPortal: React.FC<SubmissionPortalProps> = ({ items, submissions, addSubmission }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedItem, setSelectedItem] = useState<ComplianceItem | null>(null);
  const [viewingSubmission, setViewingSubmission] = useState<{ item: ComplianceItem, sub: Submission } | null>(null);

  const getSubmission = (itemId: string) => {
    return submissions.find(s => s.itemId === itemId);
  };

  const filteredItems = items.filter(item => {
    const submission = getSubmission(item.id);
    const status = submission ? submission.status : SubmissionStatus.PENDING;
    
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLocation = locationFilter === 'all' || item.location === locationFilter;
    const matchesStatus = statusFilter === 'all' || status === statusFilter;
    
    return matchesSearch && matchesLocation && matchesStatus;
  });

  const uniqueLocations = Array.from(new Set(items.map(item => item.location)));

  const handleSuccess = (status: SubmissionStatus, feedback: string, evidenceData: string) => {
    if (selectedItem) {
      addSubmission({
        id: crypto.randomUUID(),
        itemId: selectedItem.id,
        submittedAt: new Date().toISOString(),
        evidenceData,
        status,
        aiFeedback: feedback,
      });
      setSelectedItem(null);
    }
  };

  const handleManagerDecision = (status: SubmissionStatus) => {
    if (viewingSubmission) {
      addSubmission({
        ...viewingSubmission.sub,
        status: status,
        submittedAt: new Date().toISOString()
      });
      setViewingSubmission(null);
    }
  };

  if (viewingSubmission) {
    const { item, sub } = viewingSubmission;
    return (
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 md:p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-50 gap-4">
            <div>
              <button onClick={() => setViewingSubmission(null)} className="text-indigo-600 text-sm font-bold hover:underline mb-2 block">← Back to Tasks</button>
              <h3 className="text-lg md:text-xl font-bold text-slate-900">{item.title}</h3>
              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1">
                <span className="flex items-center gap-1 text-slate-500 text-sm"><MapPin size={14} /> {item.location}</span>
                <span className="flex items-center gap-1 text-slate-500 text-sm"><Calendar size={14} /> {new Date(sub.submittedAt).toLocaleDateString()}</span>
              </div>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 self-start sm:self-center ${STATUS_COLORS[sub.status as keyof typeof STATUS_COLORS]}`}>
              {STATUS_ICONS[sub.status as keyof typeof STATUS_ICONS]}
              {sub.status.replace('_', ' ')}
            </span>
          </div>
          
          <div className="p-4 md:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <section>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Submitted Evidence</h4>
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 md:p-4 overflow-hidden">
                  {item.evidenceType === EvidenceType.IMAGE ? (
                    <img src={sub.evidenceData} alt="Submitted evidence" className="w-full h-auto rounded-lg shadow-sm border border-slate-200" />
                  ) : (
                    <div className="bg-white p-4 rounded-lg border border-slate-200 text-slate-700 whitespace-pre-wrap italic text-sm md:text-base">
                      "{sub.evidenceData}"
                    </div>
                  )}
                </div>
              </section>

              {sub.status === SubmissionStatus.AWAITING_APPROVAL && (
                <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-slate-100">
                  <button 
                    onClick={() => handleManagerDecision(SubmissionStatus.APPROVED)}
                    className="flex-1 bg-emerald-600 text-white py-3 px-4 rounded-xl font-bold hover:bg-emerald-700 flex items-center justify-center gap-2 transition-colors text-sm"
                  >
                    <Check size={18} /> Approve
                  </button>
                  <button 
                    onClick={() => handleManagerDecision(SubmissionStatus.REJECTED)}
                    className="flex-1 bg-white text-rose-600 border border-rose-200 py-3 px-4 rounded-xl font-bold hover:bg-rose-50 flex items-center justify-center gap-2 transition-colors text-sm"
                  >
                    <X size={18} /> Reject
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <section>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">AI Verification</h4>
                <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 md:p-5 text-indigo-900">
                  <div className="flex gap-3 items-start">
                    <div className="p-2 bg-white rounded-lg text-indigo-600 shadow-sm flex-shrink-0">
                      <Info size={16} />
                    </div>
                    <p className="text-sm leading-relaxed">{sub.aiFeedback || "Verified by system baseline matching."}</p>
                  </div>
                </div>
              </section>

              <section>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Original Requirements</h4>
                <div className="space-y-4">
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Baseline</p>
                    <p className="text-sm text-slate-700 leading-relaxed">{item.baselineRequirement}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Required Steps</p>
                    <ul className="mt-2 space-y-1.5">
                      {item.steps.map((step, idx) => (
                        <li key={idx} className="text-sm text-slate-600 flex gap-2">
                          <span className="font-bold text-indigo-400 shrink-0">{idx + 1}.</span> {step}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Active Compliance Tasks</h2>
          <p className="text-slate-500 mt-1">View and complete pending checks for your locations.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-sm shadow-sm"
              placeholder="Search tasks or locations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex-1 sm:flex-none flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 shadow-sm min-w-[140px]">
              <Filter size={14} className="text-slate-400" />
              <select 
                value={locationFilter} 
                onChange={(e) => setLocationFilter(e.target.value)}
                className="bg-transparent border-none outline-none text-xs font-bold text-slate-600 cursor-pointer w-full"
              >
                <option value="all">All Locations</option>
                {uniqueLocations.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>

            <div className="flex-1 sm:flex-none flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 shadow-sm min-w-[140px]">
              <select 
                value={statusFilter} 
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-transparent border-none outline-none text-xs font-bold text-slate-600 cursor-pointer w-full"
              >
                <option value="all">All Statuses</option>
                <option value={SubmissionStatus.PENDING}>Pending</option>
                <option value={SubmissionStatus.AWAITING_APPROVAL}>Awaiting Approval</option>
                <option value={SubmissionStatus.APPROVED}>Approved</option>
                <option value={SubmissionStatus.REJECTED}>Rejected</option>
              </select>
            </div>
          </div>
        </div>
      </header>

      {selectedItem ? (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 md:p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-50 gap-4">
            <div>
              <button onClick={() => setSelectedItem(null)} className="text-indigo-600 text-sm font-bold hover:underline mb-2 block">← Back to Tasks</button>
              <h3 className="text-lg md:text-xl font-bold text-slate-900">{selectedItem.title}</h3>
              <p className="text-slate-500 text-xs md:text-sm font-medium">{selectedItem.location} • {selectedItem.frequency}</p>
            </div>
          </div>
          <div className="p-4 md:p-8">
            <SubmissionForm item={selectedItem} onSuccess={handleSuccess} />
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredItems.map(item => {
            const submission = getSubmission(item.id);
            const status = submission ? submission.status : SubmissionStatus.PENDING;
            const isCompleted = status === SubmissionStatus.APPROVED;
            
            return (
              <div 
                key={item.id} 
                className={`bg-white border border-slate-200 p-4 md:p-6 rounded-2xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between group transition-all gap-4 ${isCompleted ? 'bg-slate-50/50' : 'hover:border-indigo-300'}`}
              >
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center transition-colors shrink-0 ${isCompleted ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600'}`}>
                    {isCompleted ? <CheckCircle2 size={24} /> : <div className="font-bold text-lg">{item.title[0]}</div>}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-bold text-slate-900 text-sm md:text-base truncate">{item.title}</h4>
                    <p className="text-slate-500 text-xs md:text-sm truncate">{item.location} • {item.frequency}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] md:text-xs font-bold border flex items-center gap-1 ${STATUS_COLORS[status as keyof typeof STATUS_COLORS]}`}>
                    {STATUS_ICONS[status as keyof typeof STATUS_ICONS]}
                    {status.replace('_', ' ')}
                  </span>
                  
                  <div className="flex gap-2">
                    {(status === SubmissionStatus.PENDING || status === SubmissionStatus.REJECTED) && (
                      <button
                        onClick={() => setSelectedItem(item)}
                        className="bg-indigo-600 text-white px-3 py-1.5 md:px-4 md:py-2 rounded-xl text-xs md:text-sm font-bold hover:bg-indigo-700 transition-all flex items-center gap-1 shadow-sm"
                      >
                        {status === SubmissionStatus.REJECTED ? 'Retry' : 'Start'} <ChevronRight size={14} />
                      </button>
                    )}

                    {submission && (
                      <button
                        onClick={() => setViewingSubmission({ item, sub: submission })}
                        className="bg-white text-slate-700 border border-slate-200 px-3 py-1.5 md:px-4 md:py-2 rounded-xl text-xs md:text-sm font-bold hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center gap-1.5 shadow-sm"
                      >
                        <Eye size={14} className="text-indigo-600" />
                        <span className="hidden xs:inline">Details</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {filteredItems.length === 0 && (
            <div className="p-12 text-center text-slate-500 border-2 border-dashed border-slate-200 rounded-2xl bg-white">
              <Info className="mx-auto mb-2 text-slate-300" size={32} />
              <p className="text-sm font-medium">No tasks found matching your filters.</p>
              <button 
                onClick={() => {setSearchTerm(''); setLocationFilter('all'); setStatusFilter('all');}}
                className="mt-2 text-indigo-600 text-xs font-bold hover:underline"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SubmissionPortal;
