import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  FileText, 
  Clock, 
  Activity,
  ArrowRight,
  TrendingUp,
  Mic
} from 'lucide-react';
import { patientService } from '../../services/patientService';
import { useAuth } from '../../context/AuthContext';
import { StatsCard } from '../../components/ui/StatsCard';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatRelativeTime, formatDate } from '../../utils/formatters';

export function PatientDashboard() {
  const { user } = useAuth();
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await patientService.getConsultations();
        setConsultations(response.consultations || []);
      } catch (err) {
        console.error('Failed to fetch consultations:', err);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  const recentConsultations = consultations.slice(0, 5);
  const completedCount = consultations.filter(c => c.status === 'COMPLETED').length;
  const pendingCount = consultations.filter(c => c.status === 'PENDING_REVIEW').length;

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
    <div className="space-y-8">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Welcome back, {user?.firstName || 'Patient'}! 👋
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Here's an overview of your health records and recent consultations.
        </p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Consultations"
          value={consultations.length}
          icon={Calendar}
          iconColor="primary"
          delay={0}
        />
        <StatsCard
          title="Completed"
          value={completedCount}
          change="+2 this month"
          changeType="increase"
          icon={FileText}
          iconColor="teal"
          delay={0.1}
        />
        <StatsCard
          title="Pending Review"
          value={pendingCount}
          icon={Clock}
          iconColor="amber"
          delay={0.2}
        />
        <StatsCard
          title="Health Score"
          value="85%"
          change="+5%"
          changeType="increase"
          icon={Activity}
          iconColor="purple"
          delay={0.3}
        />
      </div>

      {/* Recent Consultations */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Consultations</CardTitle>
            <Link to="/consultations">
              <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
                View All
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-20 rounded-xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
              ))}
            </div>
          ) : recentConsultations.length > 0 ? (
            <div className="space-y-4">
              {recentConsultations.map((consultation, index) => (
                <motion.div
                  key={consultation.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link
                    to={`/consultation/${consultation.id}`}
                    className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-medical-teal flex items-center justify-center text-white">
                        <Calendar className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          Dr. {consultation.clinician_first_name} {consultation.clinician_last_name}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {formatRelativeTime(consultation.started_at)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {getStatusBadge(consultation.status)}
                      <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-primary-500 transition-colors" />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Calendar}
              title="No consultations yet"
              description="Your consultation history will appear here once you have your first appointment."
            />
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card hover className="cursor-pointer group">
          <Link to="/medical-history">
            <CardContent className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                <FileText className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Medical History</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">View your complete health records</p>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400 ml-auto group-hover:text-primary-500 transition-colors" />
            </CardContent>
          </Link>
        </Card>

        <Card hover className="cursor-pointer group">
          <Link to="/profile">
            <CardContent className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                <TrendingUp className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Health Profile</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Update your personal information</p>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400 ml-auto group-hover:text-primary-500 transition-colors" />
            </CardContent>
          </Link>
        </Card>

        {/* Quick Action - Record Consultation */}
        <Link
          to="/record"
          className="bg-gradient-to-r from-red-500 to-red-600 rounded-2xl p-6 text-white hover:shadow-xl transition-all group"
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <Mic className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Record Symptoms</h3>
              <p className="text-red-100 text-sm">Describe how you're feeling for AI analysis</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}