
import React from 'react';
import { APP_NAME, APP_TAGLINE } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-neutral-950 text-neutral-100 selection:bg-yellow-500 selection:text-black">
      <header className="sticky top-0 z-50 bg-neutral-900/80 backdrop-blur-xl border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-yellow-500/20">
              <span className="text-black font-bold text-xl font-heading">M</span>
            </div>
            <div>
              <h1 className="text-lg font-bold font-heading tracking-tight leading-tight">{APP_NAME}</h1>
              <p className="text-[10px] text-neutral-500 uppercase tracking-widest font-medium">{APP_TAGLINE}</p>
            </div>
          </div>
          
          <nav className="hidden md:flex items-center gap-6">
            <a href="#" className="text-sm font-medium text-neutral-400 hover:text-white transition-colors">Documentation</a>
            <a href="#" className="text-sm font-medium text-neutral-400 hover:text-white transition-colors">Showcase</a>
            <button className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-sm font-medium rounded-full transition-all">
              Nano-Image v2.5
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        {children}
      </main>

      <footer className="border-t border-neutral-900 py-12 bg-neutral-950">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="text-center md:text-left">
            <h2 className="text-xl font-bold font-heading mb-2">The Future of Nano-Imaging</h2>
            <p className="text-neutral-500 text-sm max-w-sm">Powered by Gemini 2.5 Flash, bringing instantaneous high-fidelity creativity to your fingertips.</p>
          </div>
          <div className="flex gap-8 text-neutral-500 text-sm">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
