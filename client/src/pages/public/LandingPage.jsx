import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Activity, 
  Stethoscope, 
  UserCircle, 
  Shield, 
  ArrowRight,
  Mic,
  FileText,
  Brain,
  CheckCircle2,
  Star,
  Users,
  Clock
} from 'lucide-react';
import { Button } from '../../components/ui/Button';

const features = [
  {
    icon: Mic,
    title: 'Voice Recording',
    description: 'Real-time audio capture during consultations with automatic, highly-accurate transcription.'
  },
  {
    icon: Brain,
    title: 'AI Analysis',
    description: 'Advanced ML models analyze conversations for symptoms, conditions, and insights.'
  },
  {
    icon: FileText,
    title: 'Auto Documentation',
    description: 'Automatically generated, structured medical records ready for your review.'
  },
  {
    icon: Shield,
    title: 'HIPAA Compliant',
    description: 'Enterprise-grade, end-to-end encrypted security ensuring absolute data protection.'
  },
];


const roleCards = [
  {
    role: 'PATIENT',
    title: 'Patient Portal',
    description: 'Access your medical history, view consultation records, and track your health journey securely.',
    icon: UserCircle,
    gradient: 'from-teal-400 to-teal-500',
    features: ['View medical records', 'Track consultations', 'Secure messaging'],
  },
  {
    role: 'CLINICIAN',
    title: 'Clinician Dashboard',
    description: 'Streamline your practice with AI-powered documentation and seamless patient management.',
    icon: Stethoscope,
    gradient: 'from-teal-500 to-teal-600',
    features: ['AI transcription', 'Auto-documentation', 'Patient analytics'],
  },
  {
    role: 'ADMIN',
    title: 'System Administration',
    description: 'Manage users, monitor system health, and configure organizational settings with ease.',
    icon: Shield,
    gradient: 'from-teal-600 to-teal-800',
    features: ['User management', 'System analytics', 'Configuration'],
  },
];

export function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white text-slate-900 relative overflow-hidden font-sans">
      
      {/* Ambient Background Elements for that "Masterpiece" feel */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-teal-50/60 blur-[120px]" />
        <div className="absolute top-[20%] right-[-5%] w-[30%] h-[30%] rounded-full bg-teal-100/40 blur-[100px]" />
      </div>

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/70 backdrop-blur-2xl border-b border-slate-100 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
              <span className="text-2xl font-extrabold tracking-tight text-slate-900">Medi<span className="text-teal-600">Consult</span></span>
            </div>
            <div className="flex items-center gap-6">
              <button onClick={() => navigate('/login')} className="text-sm font-semibold text-slate-600 hover:text-teal-600 transition-colors">
                Sign In
              </button>
              <Button onClick={() => navigate('/register')} className="bg-teal-600 hover:bg-teal-700 text-white shadow-md shadow-teal-600/20 rounded-full px-6">
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-40 pb-24 px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-teal-50 border border-teal-100 text-teal-700 text-xs font-bold tracking-widest uppercase mb-8 shadow-sm">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
                </span>
                Next-Gen Healthcare AI
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
              className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-slate-900 leading-[1.1] tracking-tight"
            >
              Master Your{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-teal-400">
                Medical Practice
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
              className="mt-6 text-xl text-slate-500 max-w-2xl mx-auto font-light leading-relaxed"
            >
              Revolutionize patient consultations with real-time AI transcription, 
              impeccable medical documentation, and intelligent clinical insights.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
              className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-5"
            >
              <Button size="lg" onClick={() => navigate('/register')} className="bg-teal-600 hover:bg-teal-700 text-white rounded-full px-8 py-4 shadow-xl shadow-teal-600/20 text-lg group">
                Start Free Trial
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button variant="outline" size="lg" onClick={() => navigate('/login')} className="rounded-full px-8 py-4 border-slate-200 text-slate-700 hover:bg-slate-50 text-lg">
                Watch Demo
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-32 px-4 sm:px-6 lg:px-8 bg-slate-50/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight"
            >
              Engineered for Excellence
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="mt-6 text-xl text-slate-500 font-light max-w-2xl mx-auto"
            >
              Every tool you need to streamline patient care, beautifully designed.
            </motion.p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="p-8 rounded-3xl bg-white border border-slate-100 hover:border-teal-200 transition-all duration-300 hover:shadow-xl hover:shadow-teal-900/5 group"
              >
                <div className="w-14 h-14 rounded-2xl bg-teal-50 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-teal-600 transition-all duration-300">
                  <feature.icon className="w-7 h-7 text-teal-600 group-hover:text-white transition-colors" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-slate-500 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Role Selection Section */}
      <section className="py-32 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight"
            >
              Select Your Workspace
            </motion.h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {roleCards.map((card, index) => (
              <motion.div
                key={card.role}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -8 }}
                className="relative p-10 rounded-[2.5rem] bg-white border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-teal-900/10 overflow-hidden group cursor-pointer transition-all duration-300"
                onClick={() => navigate('/register', { state: { role: card.role } })}
              >
                {/* Subtle Teal Gradient Overlay */}
                <div className={`absolute inset-0 bg-gradient-to-br ${card.gradient} opacity-0 group-hover:opacity-[0.03] transition-opacity duration-300`} />
                
                {/* Icon */}
                <div className={`w-16 h-16 rounded-3xl bg-gradient-to-br ${card.gradient} shadow-lg shadow-teal-500/20 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-300`}>
                  <card.icon className="w-8 h-8 text-white" />
                </div>

                {/* Content */}
                <h3 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">
                  {card.title}
                </h3>
                <p className="text-slate-500 mb-8 leading-relaxed">
                  {card.description}
                </p>

                {/* Features List */}
                <ul className="space-y-4 mb-10">
                  {card.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-3 text-sm font-medium text-slate-600">
                      <div className="w-5 h-5 rounded-full bg-teal-50 flex items-center justify-center flex-shrink-0">
                        <CheckCircle2 className="w-3 h-3 text-teal-600" />
                      </div>
                      {feature}
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <div className="flex items-center gap-2 text-teal-600 font-bold group-hover:gap-4 transition-all uppercase tracking-wide text-sm">
                  Access Portal <ArrowRight className="w-4 h-4" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 mb-12">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative px-8 py-20 md:p-24 rounded-[3rem] bg-gradient-to-br from-teal-600 to-teal-800 overflow-hidden shadow-2xl shadow-teal-900/20"
          >
            {/* Elegant Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute inset-0" style={{
                backgroundImage: 'radial-gradient(circle at 2px 2px, white 2px, transparent 0)',
                backgroundSize: '48px 48px'
              }} />
            </div>

            <div className="relative text-center z-10">
              <h2 className="text-4xl sm:text-5xl font-extrabold text-white mb-6 tracking-tight">
                Ready to elevate your standard of care?
              </h2>
              <p className="text-xl text-teal-50 mb-10 max-w-2xl mx-auto font-light">
                Join elite healthcare providers who are saving hours on documentation while delivering superior patient experiences.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
                <Button
                  size="lg"
                  onClick={() => navigate('/register')}
                  className="bg-white text-teal-700 hover:bg-slate-50 rounded-full px-10 py-4 text-lg font-bold shadow-xl"
                >
                  Start Free Trial
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => navigate('/login')}
                  className="border-teal-400/50 text-white hover:bg-white/10 rounded-full px-10 py-4 text-lg font-medium backdrop-blur-sm"
                >
                  Schedule Demo
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="font-bold text-slate-900 tracking-tight">MediSea</span>
            </div>
            <p className="text-sm text-slate-400 font-medium">
              © 2026 MediSea Inc. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}