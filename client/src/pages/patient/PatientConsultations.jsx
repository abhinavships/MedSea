import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { consultationService } from '../../services/consultationService';
import {
  Calendar,
  Clock,
  FileText,
  Search,
  Filter,
  ChevronRight,
  Activity,
  User,
  Download
} from 'lucide-react';

export function PatientConsultations() {
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchConsultations();
  }, []);

  const fetchConsultations = async () => {
    try {
      const response = await consultationService.getMyConsultations();
      setConsultations(response.consultations || []);
    } catch (err) {
      console.error('Failed to fetch consultations:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredConsultations = consultations.filter(c => {
    const matchesSearch = 
      c.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.clinician_first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.clinician_last_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    const config = {
      'IN_PROGRESS': { bg: 'badge-blue', label: 'In Progress' },
      'PENDING_REVIEW': { bg: 'badge-amber', label: 'Pending Review' },
      'PROCESSING': { bg: 'badge-blue', label: 'Processing' },
      'COMPLETED': { bg: 'badge-green', label: 'Completed' },
      'FAILED': { bg: 'badge-red', label: 'Failed' },
    };
    const c = config[status] || { bg: 'badge-blue', label: status };
    return <span className={`badge ${c.bg}`}>{c.label}</span>;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getConsultationType = (type) => {
    return type === 'SELF_CONSULTATION' ? 'Self Consultation' : 'Clinician Led';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          My Consultations
        </h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          View and manage your consultation history
        </p>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search consultations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-10"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input w-full sm:w-48"
          >
            <option value="all">All Status</option>
            <option value="COMPLETED">Completed</option>
            <option value="PENDING_REVIEW">Pending Review</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="PROCESSING">Processing</option>
          </select>
        </div>
      </div>

      {/* Consultations List */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-slate-500 dark:text-slate-400">Loading consultations...</p>
          </div>
        ) : filteredConsultations.length === 0 ? (
          <div className="p-8 text-center">
            <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-3">
              <Calendar className="w-6 h-6 text-slate-400" />
            </div>
            <p className="text-slate-500 dark:text-slate-400 mb-1">No consultations found</p>
            <p className="text-sm text-slate-400 dark:text-slate-500">
              {searchTerm || statusFilter !== 'all' 
                ? 'Try adjusting your filters' 
                : 'Start a new consultation to see it here'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredConsultations.map((consultation) => (
              <Link
                key={consultation.id}
                to={`/consultation/${consultation.id}`}
                className="flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white flex-shrink-0">
                    {consultation.type === 'SELF_CONSULTATION' ? (
                      <Activity className="w-6 h-6" />
                    ) : (
                      <User className="w-6 h-6" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">
                      {getConsultationType(consultation.type)}
                    </p>
                    {consultation.clinician_first_name && (
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Dr. {consultation.clinician_first_name} {consultation.clinician_last_name}
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {formatDate(consultation.started_at || consultation.created_at)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {getStatusBadge(consultation.status)}
                  <ChevronRight className="w-5 h-5 text-slate-300 dark:text-slate-600" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-4">
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            {consultations.length}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Total</p>
        </div>
        <div className="card p-4">
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {consultations.filter(c => c.status === 'COMPLETED').length}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Completed</p>
        </div>
        <div className="card p-4">
          <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">
            {consultations.filter(c => c.status === 'PENDING_REVIEW').length}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Pending</p>
        </div>
        <div className="card p-4">
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {consultations.filter(c => c.status === 'IN_PROGRESS' || c.status === 'PROCESSING').length}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">In Progress</p>
        </div>
      </div>
    </div>
  );
}

export default PatientConsultations;