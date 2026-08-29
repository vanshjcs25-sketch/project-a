import { Link } from 'react-router-dom';
import { Building2, CheckCircle, Zap, Shield, BarChart3, Bot, ArrowRight } from 'lucide-react';

const features = [
  { icon: Zap, title: 'Smart Approval Discovery', desc: 'Deterministic rules engine identifies every applicable approval for your specific industry profile — no guesswork.' },
  { icon: BarChart3, title: 'Compliance Dashboard', desc: 'Track your compliance score, upcoming filings, and overdue tasks in one unified dashboard.' },
  { icon: Bot, title: 'AI Regulatory Assistant', desc: 'Ask questions about regulations and get grounded answers with exact citations from official government documents.' },
  { icon: Shield, title: 'Document Intelligence', desc: 'Upload and manage all required documents. The system tracks status and flags discrepancies.' },
];

const steps = [
  { step: '01', title: 'Build Your Profile', desc: 'Tell us about your industry, location, scale, and environmental characteristics.' },
  { step: '02', title: 'Get Your Roadmap', desc: 'Our rules engine instantly generates your personalized list of required approvals with explanations.' },
  { step: '03', title: 'Track & Comply', desc: 'Manage applications, upload documents, and never miss a compliance deadline again.' },
];

const LandingPage = () => (
  <div className="min-h-screen bg-white">
    {/* Nav */}
    <nav className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto border-b border-gray-100">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
          <Building2 size={18} className="text-white" />
        </div>
        <span className="font-bold text-gray-900">IndustryClear</span>
      </div>
      <div className="flex items-center gap-3">
        <Link to="/login" className="text-sm text-gray-600 hover:text-gray-900 font-medium px-3 py-2">Sign in</Link>
        <Link to="/register" className="btn-primary text-sm">Get Started</Link>
      </div>
    </nav>

    {/* Hero */}
    <section className="max-w-7xl mx-auto px-6 pt-20 pb-16 text-center">
      <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-1.5 rounded-full text-sm font-medium mb-6 border border-blue-100">
        <Zap size={14} />
        Built for Smart India Hackathon 2024
      </div>
      <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
        Navigate Industrial<br />
        <span className="text-blue-600">Compliance with Clarity</span>
      </h1>
      <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
        From approvals to renewals — get your personalized regulatory roadmap, track applications, and stay compliant with AI-powered guidance.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <Link to="/register" className="btn-primary flex items-center gap-2 px-6 py-3 text-base">
          Start for Free <ArrowRight size={18} />
        </Link>
        <Link to="/login" className="btn-secondary flex items-center gap-2 px-6 py-3 text-base">
          Sign In
        </Link>
      </div>
    </section>

    {/* Features */}
    <section className="bg-gray-50 py-20">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">Everything you need to stay compliant</h2>
        <p className="text-gray-500 text-center mb-12 max-w-xl mx-auto">One platform to replace the confusion of navigating government portals, regulatory handbooks, and legal consultants.</p>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card p-6 hover:shadow-md transition-shadow">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <Icon size={20} className="text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* How it works */}
    <section className="py-20">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">How it works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {steps.map(({ step, title, desc }) => (
            <div key={step} className="text-center">
              <div className="text-5xl font-black text-blue-100 mb-4">{step}</div>
              <h3 className="font-bold text-gray-900 text-lg mb-2">{title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* CTA */}
    <section className="bg-blue-600 py-16">
      <div className="max-w-3xl mx-auto px-6 text-center">
        <h2 className="text-3xl font-bold text-white mb-4">Ready to clear the compliance fog?</h2>
        <p className="text-blue-100 mb-8">Join entrepreneurs who are using IndustryClear to manage their regulatory obligations intelligently.</p>
        <Link to="/register" className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors inline-flex items-center gap-2">
          Create Free Account <ArrowRight size={18} />
        </Link>
      </div>
    </section>

    {/* Footer */}
    <footer className="border-t border-gray-100 py-8 text-center text-gray-400 text-sm">
      <p>© 2024 IndustryClear — Built for Smart India Hackathon. MIT License.</p>
    </footer>
  </div>
);

export default LandingPage;
