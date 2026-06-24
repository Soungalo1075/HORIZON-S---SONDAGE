import React from 'react';
import { Lightbulb } from 'lucide-react';
import poodleLogo from '../assets/images/poodle_logo_1782216595017.jpg';

interface NavbarProps {
  onOpenAbout: () => void;
  onGoHome: () => void;
  isAdmin?: boolean;
  logoImage?: string;
  logoText?: string;
}

export default function Navbar({ onOpenAbout, onGoHome, isAdmin = false, logoImage = '', logoText = 'Horizon S' }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left Brand Container */}
        <button 
          onClick={onGoHome}
          id="nav-logo-btn"
          className="flex items-center space-x-3 group cursor-pointer text-left focus:outline-none"
        >
          <div className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg bg-[#0D1B2A] border border-slate-200/50 shadow-sm transition-all duration-300 group-hover:scale-105">
            <img 
              src={logoImage || poodleLogo} 
              alt="Brand Logo" 
              className="h-full w-full object-cover rounded-lg"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="font-display text-xl font-semibold tracking-tight text-[#1A1A1A]">{logoText || "Horizon S"}</span>
              {isAdmin && (
                <span className="inline-flex items-center rounded-md bg-indigo-50 px-1.5 py-0.5 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-700/10">
                  Admin
                </span>
              )}
            </div>
            <p className="text-[10px] text-slate-500 font-medium tracking-wider uppercase">Validation de projets</p>
          </div>
        </button>

        {/* Right Actions */}
        <div className="flex items-center space-x-4">
          <button
            id="nav-about-btn"
            onClick={onOpenAbout}
            className="inline-flex items-center space-x-2 rounded-full border border-slate-100 bg-white px-5 py-2 text-sm font-medium text-slate-600 shadow-xs hover:border-indigo-100 hover:text-[#6D5DF6] transition-all duration-200 cursor-pointer"
          >
            <Lightbulb className="h-4 w-4 text-indigo-500" />
            <span>À propos du sondage</span>
          </button>
        </div>
      </div>
    </header>
  );
}
