import { CheckCircle2, Star } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

export default function Pricing() {
  return (
    <div className="min-h-screen bg-zinc-50 py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-20">
          <h1 className="text-4xl md:text-6xl font-extrabold text-zinc-900 tracking-tight mb-6">
            Simple, transparent pricing.
          </h1>
          <p className="text-xl text-zinc-600 max-w-2xl mx-auto">
            Choose the plan that's right for you and start your learning journey today.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Free Plan */}
          <div className="bg-white rounded-3xl p-8 border border-zinc-200 shadow-sm flex flex-col">
            <div className="mb-8">
              <h3 className="text-xl font-bold text-zinc-900 mb-2">Free</h3>
              <p className="text-zinc-500 text-sm">Perfect for getting started.</p>
            </div>
            <div className="mb-8">
              <span className="text-4xl font-extrabold text-zinc-900">$0</span>
              <span className="text-zinc-500 text-sm ml-2">/ month</span>
            </div>
            <ul className="space-y-4 mb-10 flex-1">
              {['Access to free courses', 'Community forum access', 'Basic progress tracking'].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-sm text-zinc-600">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  {item}
                </li>
              ))}
            </ul>
            <Link to="/signup" className="w-full py-4 bg-zinc-900 text-white font-bold rounded-xl text-center hover:bg-zinc-800 transition-all">
              Get Started
            </Link>
          </div>

          {/* Pro Plan */}
          <div className="bg-white rounded-3xl p-8 border-2 border-indigo-600 shadow-xl relative flex flex-col scale-105 z-10">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-4 py-1 bg-indigo-600 text-white text-xs font-bold uppercase tracking-widest rounded-full">
              Most Popular
            </div>
            <div className="mb-8">
              <h3 className="text-xl font-bold text-zinc-900 mb-2">Pro</h3>
              <p className="text-zinc-500 text-sm">For serious learners.</p>
            </div>
            <div className="mb-8">
              <span className="text-4xl font-extrabold text-zinc-900">$29</span>
              <span className="text-zinc-500 text-sm ml-2">/ month</span>
            </div>
            <ul className="space-y-4 mb-10 flex-1">
              {[
                'Access to all courses',
                'Priority support',
                'Certificates of completion',
                'Offline viewing',
                'Exclusive Discord channel'
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-sm text-zinc-600">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                  {item}
                </li>
              ))}
            </ul>
            <Link to="/signup" className="w-full py-4 bg-indigo-600 text-white font-bold rounded-xl text-center hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200">
              Go Pro
            </Link>
          </div>

          {/* Enterprise Plan */}
          <div className="bg-white rounded-3xl p-8 border border-zinc-200 shadow-sm flex flex-col">
            <div className="mb-8">
              <h3 className="text-xl font-bold text-zinc-900 mb-2">Team</h3>
              <p className="text-zinc-500 text-sm">For organizations.</p>
            </div>
            <div className="mb-8">
              <span className="text-4xl font-extrabold text-zinc-900">$99</span>
              <span className="text-zinc-500 text-sm ml-2">/ month</span>
            </div>
            <ul className="space-y-4 mb-10 flex-1">
              {[
                'Up to 10 team members',
                'Team progress reports',
                'Dedicated account manager',
                'Custom learning paths'
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-sm text-zinc-600">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  {item}
                </li>
              ))}
            </ul>
            <Link to="/signup" className="w-full py-4 bg-zinc-900 text-white font-bold rounded-xl text-center hover:bg-zinc-800 transition-all">
              Contact Sales
            </Link>
          </div>
        </div>

        <div className="mt-20 text-center">
          <p className="text-zinc-500 flex items-center justify-center gap-2">
            <Star className="w-4 h-4 text-amber-400 fill-current" />
            Trusted by teams at Google, Meta, and Netflix.
          </p>
        </div>
      </div>
    </div>
  );
}
