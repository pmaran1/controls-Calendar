
import React, { useState, useEffect } from 'react';
import { ComplianceItem, Frequency, EvidenceType } from '../types';
import { Plus, Trash2, Edit3, ClipboardList, X, Copy } from 'lucide-react';

interface ChecklistManagerProps {
  items: ComplianceItem[];
  addItem: (item: ComplianceItem) => void;
  updateItem: (item: ComplianceItem) => void;
  deleteItem: (id: string) => void;
  locations: string[];
}

const ChecklistManager: React.FC<ChecklistManagerProps> = ({ items, addItem, updateItem, deleteItem, locations }) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<ComplianceItem>>({
    title: '',
    description: '',
    frequency: Frequency.MONTHLY,
    location: locations[0],
    evidenceType: EvidenceType.IMAGE,
    baselineRequirement: '',
    steps: [''],
  });

  // Keep location updated if locations prop changes
  useEffect(() => {
    if (!formData.location || !locations.includes(formData.location as string)) {
      setFormData(prev => ({ ...prev, location: locations[0] }));
    }
  }, [locations]);

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      frequency: Frequency.MONTHLY,
      location: locations[0],
      evidenceType: EvidenceType.IMAGE,
      baselineRequirement: '',
      steps: [''],
    });
    setEditingId(null);
    setIsFormOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newItem: ComplianceItem = {
      id: editingId || crypto.randomUUID(),
      title: formData.title || 'Untitled Check',
      description: formData.description || '',
      frequency: formData.frequency as Frequency,
      location: formData.location as string,
      evidenceType: formData.evidenceType as EvidenceType,
      baselineRequirement: formData.baselineRequirement || '',
      steps: formData.steps?.filter(s => s.trim() !== '') || [],
    };

    if (editingId) {
      updateItem(newItem);
    } else {
      addItem(newItem);
    }
    resetForm();
  };

  const handleEdit = (item: ComplianceItem) => {
    setFormData({ ...item });
    setEditingId(item.id);
    setIsFormOpen(true);
  };

  const handleDuplicate = (item: ComplianceItem) => {
    setFormData({ 
      ...item, 
      title: `${item.title} (Copy)`
    });
    setEditingId(null); // Clear ID so it saves as a new item
    setIsFormOpen(true);
  };

  const handleStepChange = (index: number, value: string) => {
    const newSteps = [...(formData.steps || [])];
    newSteps[index] = value;
    setFormData({ ...formData, steps: newSteps });
  };

  const addStep = () => {
    setFormData({ ...formData, steps: [...(formData.steps || []), ''] });
  };

  const removeStep = (index: number) => {
    const newSteps = (formData.steps || []).filter((_, i) => i !== index);
    setFormData({ ...formData, steps: newSteps.length > 0 ? newSteps : [''] });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Checklist Configuration</h2>
          <p className="text-slate-500">Define your compliance requirements and baseline evidence.</p>
        </div>
        <button
          onClick={() => isFormOpen ? resetForm() : setIsFormOpen(true)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-colors font-semibold ${
            isFormOpen 
              ? 'bg-slate-200 text-slate-700 hover:bg-slate-300' 
              : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}
        >
          {isFormOpen ? <ClipboardList size={20} /> : <Plus size={20} />}
          {isFormOpen ? 'View Checklist' : 'Add Requirement'}
        </button>
      </div>

      {isFormOpen ? (
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-4">
            <h3 className="text-lg font-bold text-slate-800">
              {editingId ? 'Edit Compliance Requirement' : 'New Compliance Requirement'}
            </h3>
            <button type="button" onClick={resetForm} className="text-slate-400 hover:text-slate-600">
              <X size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Check Title</label>
              <input
                type="text"
                required
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="e.g., Fire Safety Inspection"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Location</label>
              <select
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              >
                {locations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Frequency</label>
              <select
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                value={formData.frequency}
                onChange={(e) => setFormData({ ...formData, frequency: e.target.value as Frequency })}
              >
                {Object.values(Frequency).map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Evidence Type Required</label>
              <select
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                value={formData.evidenceType}
                onChange={(e) => setFormData({ ...formData, evidenceType: e.target.value as EvidenceType })}
              >
                {Object.values(EvidenceType).map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Description</label>
            <textarea
              className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none min-h-[100px]"
              placeholder="Detailed description of why this check is needed..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-sm font-semibold text-slate-700">Compliance Steps</label>
              <button type="button" onClick={addStep} className="text-indigo-600 text-sm font-semibold hover:underline">+ Add Step</button>
            </div>
            {formData.steps?.map((step, idx) => (
              <div key={idx} className="flex gap-3 group">
                <span className="bg-slate-100 w-8 h-8 rounded-full flex items-center justify-center text-slate-500 font-bold text-xs flex-shrink-0">{idx + 1}</span>
                <input
                  type="text"
                  className="flex-1 px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder={`Step ${idx + 1}...`}
                  value={step}
                  onChange={(e) => handleStepChange(idx, e.target.value)}
                />
                <button 
                  type="button" 
                  onClick={() => removeStep(idx)}
                  className="p-2 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Baseline Evidence Requirement (for AI Validation)</label>
            <textarea
              required
              className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none min-h-[100px]"
              placeholder="Describe what the perfect evidence looks like..."
              value={formData.baselineRequirement}
              onChange={(e) => setFormData({ ...formData, baselineRequirement: e.target.value })}
            />
          </div>

          <div className="pt-4 flex gap-4">
            <button
              type="button"
              onClick={resetForm}
              className="flex-1 bg-slate-100 text-slate-700 py-3 rounded-xl font-bold hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-slate-800 transition-colors"
            >
              {editingId ? 'Update Requirement' : 'Create Requirement'}
            </button>
          </div>
        </form>
      ) : (
        <div className="grid gap-4">
          {items.length === 0 ? (
            <div className="bg-white border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center">
              <div className="inline-flex p-4 bg-slate-50 text-slate-400 rounded-full mb-4">
                <ClipboardList size={32} />
              </div>
              <p className="text-slate-600 font-medium">No requirements defined yet.</p>
              <button onClick={() => setIsFormOpen(true)} className="mt-4 text-indigo-600 font-bold hover:underline">
                Create your first requirement
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex justify-between items-start">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <h4 className="font-bold text-lg text-slate-900">{item.title}</h4>
                    <span className="px-2 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-md uppercase tracking-wider">{item.frequency}</span>
                    <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded-md uppercase tracking-wider">{item.location}</span>
                  </div>
                  <p className="text-slate-500 text-sm max-w-2xl">{item.description}</p>
                  <div className="flex items-center gap-4 pt-2">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-tight">Steps: {item.steps.length}</span>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-tight">Evidence: {item.evidenceType}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleDuplicate(item)}
                    className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                    title="Duplicate requirement"
                  >
                    <Copy size={18} />
                  </button>
                  <button 
                    onClick={() => handleEdit(item)}
                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                    title="Edit requirement"
                  >
                    <Edit3 size={18} />
                  </button>
                  <button 
                    onClick={() => deleteItem(item.id)} 
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                    title="Delete requirement"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default ChecklistManager;
