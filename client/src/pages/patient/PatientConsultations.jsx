import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Search, Filter, ArrowRight } from 'lucide-react';
import { patientService } from '../../services/patientService';
import { Card, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { EmptyState } from '../../components/ui/EmptyState';
import { Avatar } from '../../components/ui/Avatar';
import { formatDateTime, formatRelativeTime } from '../../utils/formatters';

export function PatientConsultations() {
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const fetchConsultations = async () => {
      try {
        const response = await patientService.getConsultations();
        setConsultations(response.consultations || []);
      } catch (err) {
        console.error('Failed to fetch consultations:', err);
      }
      setLoading(false);
    };
    fetchConsultations();
  }, []);

  const filteredConsultations = consultations.filter(c => {
    const matchesSearch = search === '' || 
      `${c.clinician_first_name} ${c.clinician_last_name}`.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    const variants = {
      'IN_PROGRESS': { variant: 'primary', label: 'In Progress' },
      'PENDING_REVIEW': { variant: 'warning', label: 'Pending Review' },
      'COMPLETED': { variant: 'success', label: 'Completed' },
    };
    const config = variants[status] || { variant: 'default', label: status };
    return <Badge variant={config.variant} dot>{config.label}</Badge>;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Consultations</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          View and manage all your consultation records
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <Input
            placeholder="Search by doctor name..."
            leftIcon={<Search className="w-5 h-5" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {['all', 'IN_PROGRESS', 'PENDING_REVIEW', 'COMPLETED'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                statusFilter === status
                  ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700'
              }`}
            >
              {status === 'all' ? 'All' : status.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Consultations List */}
      {loading ? (
        <div className="grid gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-24 rounded-2xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
          ))}
        </div>
      ) : filteredConsultations.length > 0 ? (
        <div className="grid gap-4">
          {filteredConsultations.map((consultation, index) => (
            <motion.div
              key={consultation.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link to={`/consultation/${consultation.id}`}>
                <Card hover className="group">
                  <CardContent className="flex items-center gap-4">
                    <Avatar
                      name={`${consultation.clinician_first_name} ${consultation.clinician_last_name}`}
                      size="lg"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 dark:text-white truncate">
                        Dr. {consultation.clinician_first_name} {consultation.clinician_last_name}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {formatDateTime(consultation.started_at)}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                        {formatRelativeTime(consultation.started_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      {getStatusBadge(consultation.status)}
                      <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Calendar}
          title="No consultations found"
          description={search || statusFilter !== 'all' 
            ? "Try adjusting your search or filters" 
            : "Your consultations will appear here"}
        />
      )}
    </div>
  );
}