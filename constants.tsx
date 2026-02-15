
import React from 'react';
import { 
  LayoutDashboard, 
  ClipboardCheck, 
  MapPin, 
  Settings, 
  PlusCircle, 
  CheckCircle2, 
  XCircle, 
  Clock,
  AlertCircle
} from 'lucide-react';

export const INITIAL_LOCATIONS = ['SANAND', 'FTM -TH', 'Ford Vietnam', 'SILVERTON - SA'];

export const NAVIGATION_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
  { id: 'checklist', label: 'Checklist Config', icon: <Settings size={20} /> },
  { id: 'submissions', label: 'My Tasks', icon: <ClipboardCheck size={20} /> },
  { id: 'reports', label: 'Location Reports', icon: <MapPin size={20} /> },
];

export const STATUS_COLORS = {
  PENDING: 'text-amber-600 bg-amber-50 border-amber-200',
  AWAITING_APPROVAL: 'text-indigo-600 bg-indigo-50 border-indigo-200',
  APPROVED: 'text-emerald-600 bg-emerald-50 border-emerald-200',
  REJECTED: 'text-rose-600 bg-rose-50 border-rose-200',
};

export const STATUS_ICONS = {
  PENDING: <Clock size={16} />,
  AWAITING_APPROVAL: <Clock size={16} className="animate-pulse" />,
  APPROVED: <CheckCircle2 size={16} />,
  REJECTED: <XCircle size={16} />,
};
