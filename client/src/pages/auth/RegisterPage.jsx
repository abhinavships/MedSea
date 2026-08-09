import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { Mail, Lock, User, Activity, ArrowRight, Stethoscope, UserCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { cn } from '../../utils/cn';

const waveBackground = `url("data:image/svg+xml,%3Csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' stop-color='%23022c22' /%3E%3Cstop offset='100%25' stop-color='%230f766e' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23g)' /%3E%3Cpath d='M0,400 C200,300 400,500 600,400 C800,300 1000,500 1200,400 L1200,1000 L0,1000 Z' fill='%23115e59' opacity='0.3'/%3E%3Cpath d='M0,550 C250,450 450,650 700,550 C950,450 1150,650 1400,550 L1400,1000 L0,1000 Z' fill='%230d9488' opacity='0.2'/%3E%3Cpath d='M0,700 C300,600 500,800 800,700 C1100,600 1300,800 1600,700 L1600,1000 L0,1000 Z' fill='%2314b8a6' opacity='0.1'/%3E%3C/svg%3E")`;

const roles = [
  { value: 'PATIENT', label: 'Patient', icon: UserCircle, description: 'Access health records' },
  { value: 'CLINICIAN', label: 'Clinician', icon: Stethoscope, description: 'Manage consultations' },
];

export function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { register: registerUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState(location.state?.role || 'PATIENT');
  
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const password = watch('password');

  const onSubmit = async (data) => {
    setLoading(true);
    const result = await registerUser({ ...data, role: selectedRole });
    setLoading(false);
    if (result.success) {
      toast.success('Account created successfully!');
      const role = result.user?.role || selectedRole;
      if (role === 'SUPER_ADMIN') {
        navigate('/admin/dashboard', { replace: true });
      } else if (role === 'CLINICIAN') {
        navigate('/clinician/dashboard', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } else {
      toast.error(result.error || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex font-sans bg-white">
      {/* Left Side - Dark Wavy Masterpiece */}
      <div 
        className="hidden lg:flex flex-1 flex-col justify-between p-16 relative overflow-hidden"
        style={{ backgroundImage: waveBackground, backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-3 w-fit hover:opacity-80 transition-opacity">
            <span className="text-2xl font-extrabold tracking-tight text-white">Medi<span className="text-teal-400">Sea</span></span>
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          className="relative z-10 max-w-lg"
        >
          <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6 leading-tight tracking-tight">
            Join the future of healthcare.
          </h2>
          <p className="text-lg text-teal-100/80 font-light leading-relaxed">
            Create your account today and experience AI-driven medical documentation that saves hours while improving patient outcomes.
          </p>
        </motion.div>
      </div>

      {/* Right Side - Sleek Form */}
      <div className="flex-1 flex items-center justify-center p-8 sm:p-12 lg:p-16 h-screen overflow-y-auto scrollbar-hide">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="w-full max-w-md py-12"
        >
          <div className="lg:hidden mb-10">
            <Link to="/" className="flex items-center gap-3">
              <span className="text-2xl font-extrabold tracking-tight text-slate-900">Medi<span className="text-teal-600">Sea</span></span>
            </Link>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-2 tracking-tight">
            Create account
          </h1>
          <p className="text-slate-500 mb-8 font-light text-lg">
            Start your journey with us today.
          </p>

          {/* Elegant Role Selection */}
          <div className="grid grid-cols-2 gap-4 mb-8">
            {roles.map((role) => {
              const isActive = selectedRole === role.value;
              return (
                <button
                  key={role.value}
                  type="button"
                  onClick={() => setSelectedRole(role.value)}
                  className={cn(
                    'p-5 rounded-2xl border transition-all duration-300 text-left group relative overflow-hidden',
                    isActive 
                      ? 'border-teal-500 bg-teal-50/50 shadow-md shadow-teal-500/10' 
                      : 'border-slate-200 hover:border-teal-200 hover:bg-slate-50'
                  )}
                >
                  <role.icon className={cn(
                    'w-6 h-6 mb-3 transition-colors duration-300',
                    isActive ? 'text-teal-600' : 'text-slate-400 group-hover:text-teal-500'
                  )} />
                  <div className={cn(
                    'font-bold tracking-tight mb-1 transition-colors duration-300',
                    isActive ? 'text-teal-900' : 'text-slate-900'
                  )}>
                    {role.label}
                  </div>
                  <div className={cn(
                    'text-xs font-medium transition-colors duration-300',
                    isActive ? 'text-teal-700/70' : 'text-slate-500'
                  )}>{role.description}</div>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-2 gap-5">
              <Input
                label="First Name"
                placeholder="John"
                error={errors.firstName?.message}
                className="bg-slate-50 border-transparent focus:bg-white focus:border-teal-500"
                {...register('firstName', { required: 'Required' })}
              />
              <Input
                label="Last Name"
                placeholder="Doe"
                error={errors.lastName?.message}
                className="bg-slate-50 border-transparent focus:bg-white focus:border-teal-500"
                {...register('lastName', { required: 'Required' })}
              />
            </div>

            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              leftIcon={<Mail className="w-5 h-5 text-slate-400" />}
              error={errors.email?.message}
              className="bg-slate-50 border-transparent focus:bg-white focus:border-teal-500"
              {...register('email', { 
                required: 'Email is required',
                pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'Invalid email' }
              })}
            />

            <AnimatePresence mode="wait">
              {selectedRole === 'CLINICIAN' && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                  <Input
                    label="Medical Specialty"
                    placeholder="e.g., General Practice"
                    error={errors.specialty?.message}
                    className="bg-slate-50 border-transparent focus:bg-white focus:border-teal-500"
                    {...register('specialty', { required: 'Specialty is required for clinicians' })}
                  />
                </motion.div>
              )}
              {selectedRole === 'PATIENT' && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                  <Input
                    label="Date of Birth"
                    type="date"
                    error={errors.dateOfBirth?.message}
                    className="bg-slate-50 border-transparent focus:bg-white focus:border-teal-500"
                    {...register('dateOfBirth', { required: 'Date of birth is required' })}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              leftIcon={<Lock className="w-5 h-5 text-slate-400" />}
              error={errors.password?.message}
              className="bg-slate-50 border-transparent focus:bg-white focus:border-teal-500"
              {...register('password', { 
                required: 'Password is required',
                minLength: { value: 8, message: 'Min 8 characters' }
              })}
            />

            <Button type="submit" loading={loading} className="w-full bg-teal-600 hover:bg-teal-700 text-white rounded-xl py-4 text-base font-bold shadow-lg shadow-teal-600/20 mt-6">
              Create Account
            </Button>
          </form>

          <p className="mt-8 text-center text-slate-500 font-medium">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-teal-600 hover:text-teal-700 transition-colors">
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}