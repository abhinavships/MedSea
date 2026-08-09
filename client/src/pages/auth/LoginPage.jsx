import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { Mail, Lock, Activity, ArrowRight } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

// This is a sleek, dark wavy background generated via SVG data URI
const waveBackground = `url("data:image/svg+xml,%3Csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' stop-color='%23022c22' /%3E%3Cstop offset='100%25' stop-color='%230f766e' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23g)' /%3E%3Cpath d='M0,400 C200,300 400,500 600,400 C800,300 1000,500 1200,400 L1200,1000 L0,1000 Z' fill='%23115e59' opacity='0.3'/%3E%3Cpath d='M0,550 C250,450 450,650 700,550 C950,450 1150,650 1400,550 L1400,1000 L0,1000 Z' fill='%230d9488' opacity='0.2'/%3E%3Cpath d='M0,700 C300,600 500,800 800,700 C1100,600 1300,800 1600,700 L1600,1000 L0,1000 Z' fill='%2314b8a6' opacity='0.1'/%3E%3C/svg%3E")`;

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    const result = await login(data.email, data.password);
    setLoading(false);
    
    if (result.success) {
      toast.success('Welcome back!');
      const role = result.user?.role;
      if (role === 'SUPER_ADMIN') {
        navigate('/admin/dashboard', { replace: true });
      } else if (role === 'CLINICIAN') {
        navigate('/clinician/dashboard', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } else {
      toast.error(result.error || 'Login failed. Please check your credentials.');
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
            Elevate your standard of care.
          </h2>
          <p className="text-lg text-teal-100/80 font-light leading-relaxed">
            Access your intelligent clinical workspace. Seamlessly document, analyze, and review patient interactions with state-of-the-art AI.
          </p>
        </motion.div>
      </div>

      {/* Right Side - Sleek Form */}
      <div className="flex-1 flex items-center justify-center p-8 sm:p-12 lg:p-16">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="w-full max-w-md"
        >
          <div className="lg:hidden mb-10">
            <Link to="/" className="flex items-center gap-3">
              <span className="text-2xl font-extrabold tracking-tight text-slate-900">Medi<span className="text-teal-600">Sea</span></span>
            </Link>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-2 tracking-tight">
            Welcome back
          </h1>
          <p className="text-slate-500 mb-10 font-light text-lg">
            Please enter your details to sign in.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-5">
              <Input
                label="Email Address"
                type="email"
                placeholder="doctor@clinic.com"
                leftIcon={<Mail className="w-5 h-5 text-slate-400" />}
                error={errors.email?.message}
                className="bg-slate-50 border-transparent focus:bg-white focus:border-teal-500 transition-colors"
                {...register('email', { 
                  required: 'Email is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email address'
                  }
                })}
              />

              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                leftIcon={<Lock className="w-5 h-5 text-slate-400" />}
                error={errors.password?.message}
                className="bg-slate-50 border-transparent focus:bg-white focus:border-teal-500 transition-colors"
                {...register('password', { 
                  required: 'Password is required',
                  minLength: { value: 8, message: 'Password must be at least 8 characters' }
                })}
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500 transition-colors cursor-pointer"
                />
                <span className="text-sm font-medium text-slate-600 group-hover:text-slate-900 transition-colors">Remember for 30 days</span>
              </label>
              <Link 
                to="/forgot-password" 
                className="text-sm font-bold text-teal-600 hover:text-teal-700 transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            <Button type="submit" loading={loading} className="w-full bg-teal-600 hover:bg-teal-700 text-white rounded-xl py-4 text-base font-bold shadow-lg shadow-teal-600/20 mt-4">
              Sign In
            </Button>
          </form>

          <p className="mt-10 text-center text-slate-500 font-medium">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-teal-600 hover:text-teal-700 transition-colors">
              Create account
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}