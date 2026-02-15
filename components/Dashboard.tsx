
import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';
import { ComplianceItem, Submission, SubmissionStatus, Frequency } from '../types';
import { ClipboardCheck, CheckCircle2, AlertCircle, Clock } from 'lucide-react';

interface DashboardProps {
  items: ComplianceItem[];
  submissions: Submission[];
}

const Dashboard: React.FC<DashboardProps> = ({ items, submissions }) => {
  const completedCount = submissions.filter(s => s.status === SubmissionStatus.APPROVED).length;
  const pendingCount = items.length - completedCount;
  
  // Mock data for charts
  const monthlyData = [
    { name: 'Jan', due: 4, completed: 3 },
    { name: 'Feb', due: 5, completed: 4 },
    { name: 'Mar', due: 8, completed: 2 },
  ];

  const statusData = [
    { name: 'Completed', value: completedCount },
    { name: 'Pending', value: pendingCount },
  ];

  const COLORS = ['#10b981', '#f59e0b'];

  const stats = [
    { label: 'Total Tasks', value: items.length, icon: <ClipboardCheck />, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Completed', value: completedCount, icon: <CheckCircle2 />, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Pending', value: pendingCount, icon: <Clock />, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'High Priority', value: items.filter(i => i.frequency === Frequency.MONTHLY).length, icon: <AlertCircle />, color: 'text-rose-600', bg: 'bg-rose-50' },
  ];

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-3xl font-bold text-slate-900">Compliance Overview</h2>
        <p className="text-slate-500 mt-1">Real-time status of multi-location compliance checks.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">{stat.label}</p>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Completion Progress (Monthly)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="completed" fill="#4f46e5" radius={[4, 4, 0, 0]} name="Completed" />
                <Bar dataKey="due" fill="#e2e8f0" radius={[4, 4, 0, 0]} name="Total Due" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Overall Status Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
