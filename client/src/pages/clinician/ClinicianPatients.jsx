import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useClinician } from '../../context/ClinicianContext';
import { clinicianService } from '../../services/clinicianService';
import {
  Search,
  User,
  Calendar,
  FileText,
  ChevronRight,
  Phone,
  Mail,
  Filter,
  SortAsc,
  SortDesc
} from 'lucide-react';

export function ClinicianPatients() {
  const { patients, fetchPatients, loading } = useClinician();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  const filteredPatients = patients
    .filter(patient => {
      const fullName = `${patient.first_name} ${patient.last_name}`.toLowerCase();
      const email = patient.email?.toLowerCase() || '';
      const phone = patient.emergency_contact || '';
      const search = searchTerm.toLowerCase();
      
      return fullName.includes(search) || email.includes(search) || phone.includes(search);
    })
    .sort((a, b) => {
      let comparison = 0;
      
      if (sortBy === 'name') {
        comparison = `${a.first_name} ${a.last_name}`.localeCompare(`${b.first_name} ${b.last_name}`);
      } else if (sortBy === 'consultations') {
        comparison = (b.consultation_count || 0) - (a.consultation_count || 0);
      } else if (sortBy === 'lastVisit') {
        comparison = new Date(b.last_consultation || 0) - new Date(a.last_consultation || 0);
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No visits';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return null;
    const today = new Date();
    const birth = new Date(dateOfBirth);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Patients
        </h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          Search and manage your patient records
        </p>
      </div>

      {/* Search and Filters */}
      <div className="card p-4">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-10"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => toggleSort('name')}
              className={`btn-secondary flex items-center gap-2 ${sortBy === 'name' ? 'ring-2 ring-blue-500' : ''}`}
            >
              Name
              {sortBy === 'name' && (sortOrder === 'asc' ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />)}
            </button>
            <button
              onClick={() => toggleSort('consultations')}
              className={`btn-secondary flex items-center gap-2 ${sortBy === 'consultations' ? 'ring-2 ring-blue-500' : ''}`}
            >
              Visits
              {sortBy === 'consultations' && (sortOrder === 'asc' ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />)}
            </button>
            <button
              onClick={() => toggleSort('lastVisit')}
              className={`btn-secondary flex items-center gap-2 ${sortBy === 'lastVisit' ? 'ring-2 ring-blue-500' : ''}`}
            >
              Last Visit
              {sortBy === 'lastVisit' && (sortOrder === 'asc' ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />)}
            </button>
          </div>
        </div>
      </div>

      {/* Patient Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-4">
          <p className="text-2xl font-bold text-slate-900 dark:text-white">{patients.length}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Total Patients</p>
        </div>
        <div className="card p-4">
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {filteredPatients.length}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Showing</p>
        </div>
        <div className="card p-4">
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {patients.filter(p => p.last_consultation && new Date(p.last_consultation) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).length}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Active (30d)</p>
        </div>
        <div className="card p-4">
          <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">
            {patients.reduce((acc, p) => acc + (p.consultation_count || 0), 0)}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Total Visits</p>
        </div>
      </div>

      {/* Patients List */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-slate-500 dark:text-slate-400">Loading patients...</p>
          </div>
        ) : filteredPatients.length === 0 ? (
          <div className="p-8 text-center">
            <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-3">
              <User className="w-6 h-6 text-slate-400" />
            </div>
            <p className="text-slate-500 dark:text-slate-400 mb-1">No patients found</p>
            <p className="text-sm text-slate-400 dark:text-slate-500">
              {searchTerm ? 'Try a different search term' : 'Patients will appear here after consultations'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredPatients.map((patient) => (
              <Link
                key={patient.id}
                to={`/clinician/patients/${patient.id}`}
                className="flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white font-semibold flex-shrink-0">
                    {patient.first_name?.[0]}{patient.last_name?.[0]}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">
                      {patient.first_name} {patient.last_name}
                    </p>
                    <div className="flex items-center gap-3 mt-1">
                      {patient.date_of_birth && (
                        <span className="text-sm text-slate-500 dark:text-slate-400">
                          {calculateAge(patient.date_of_birth)} yrs
                        </span>
                      )}
                      {patient.email && (
                        <span className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5" />
                          {patient.email}
                        </span>
                      )}
                      {patient.emergency_contact && (
                        <span className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5" />
                          {patient.emergency_contact}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right hidden sm:block">
                    <div className="flex items-center gap-1 text-sm text-slate-600 dark:text-slate-300">
                      <FileText className="w-4 h-4" />
                      {patient.consultation_count || 0} visits
                    </div>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                      Last: {formatDate(patient.last_consultation)}
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-300 dark:text-slate-600" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ClinicianPatients;