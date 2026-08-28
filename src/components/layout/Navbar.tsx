'use client';

import React from 'react';
import { UserRole } from '@/types';
import {
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  Shield,
  HardHat,
  User,
  Lock,
  LogOut,
  UserCheck,
} from 'lucide-react';

interface NavbarProps {
  currentRole: UserRole;
  onRoleSelect: (role: UserRole) => void;
  onResetDemo: () => void;
  isResetting: boolean;
  totalComplaints: number;
  isMuniAuth: boolean;
  isContractorAuth: boolean;
  muniUser?: any;
  contractorUser?: any;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  onRoleSelect,
  onResetDemo,
  isResetting,
  totalComplaints,
  isMuniAuth,
  isContractorAuth,
  muniUser,
  contractorUser,
}) => {
  return (
    <header className="sticky top-0 z-50 bg-white border-b-2 border-ink-900 shadow-sm">
      {/* Top Civic Banner */}
      <div className="bg-ink-900 text-white text-xs px-4 py-1.5 flex justify-between items-center font-mono">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-semibold tracking-wide">
            SMART CITY ROAD DEFECT & LIFECYCLE PLATFORM
          </span>
          <span className="bg-ink-800 text-yellow-300 px-1.5 py-0.5 rounded text-[10px] font-bold border border-yellow-300/30">
            GUNTUR MUNICIPAL PILOT
          </span>
        </div>
        <div className="hidden sm:flex items-center gap-4 text-ink-300 text-[11px]">
          <span>Ward Cluster: Central Zone</span>
          <span>•</span>
          <span>Multi-Agent AI Swarm Active</span>
        </div>
      </div>

      {/* Main Nav Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        {/* Logo & Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brutal-yellow border-2 border-ink-900 shadow-brutal-sm flex items-center justify-center font-black text-xl text-ink-900">
            UL
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-ink-900 leading-tight">
              UrbanLens
            </h1>
            <p className="text-xs text-ink-500 font-mono">Lifecycle Engine • v1.0</p>
          </div>
        </div>

        {/* Role Switcher Tabs with Authentication Guards */}
        <div className="flex items-center bg-ink-100 p-1 border-2 border-ink-900 shadow-brutal-sm w-full md:w-auto overflow-x-auto">
          {/* Public Citizen Portal */}
          <button
            onClick={() => onRoleSelect('citizen')}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${
              currentRole === 'citizen'
                ? 'bg-brutal-yellow text-ink-900 border border-ink-900 shadow-brutal-sm'
                : 'text-ink-700 hover:text-ink-900 hover:bg-white/60'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>1. Citizen Portal</span>
          </button>

          {/* Municipality Hub */}
          <button
            onClick={() => onRoleSelect('municipality')}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${
              currentRole === 'municipality'
                ? 'bg-ink-900 text-white border border-ink-900 shadow-brutal-sm'
                : 'text-ink-700 hover:text-ink-900 hover:bg-white/60'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>2. Municipality Hub</span>
            {!isMuniAuth && <Lock className="w-3 h-3 text-amber-500 ml-0.5" />}
          </button>

          {/* Contractor Hub */}
          <button
            onClick={() => onRoleSelect('contractor')}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${
              currentRole === 'contractor'
                ? 'bg-brutal-amber text-ink-900 border border-ink-900 shadow-brutal-sm'
                : 'text-ink-700 hover:text-ink-900 hover:bg-white/60'
            }`}
          >
            <HardHat className="w-3.5 h-3.5" />
            <span>3. Contractor Hub</span>
            {!isContractorAuth && <Lock className="w-3 h-3 text-amber-500 ml-0.5" />}
          </button>
        </div>

        {/* Demo Controls & Stats */}
        <div className="hidden lg:flex items-center gap-3">
          <div className="border border-ink-900 bg-white px-2.5 py-1 text-xs font-mono font-bold flex items-center gap-1.5 shadow-brutal-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Live Reports: {totalComplaints}</span>
          </div>

          <button
            onClick={onResetDemo}
            disabled={isResetting}
            title="Reset to clean initial state"
            className="neo-btn bg-white hover:bg-ink-100 text-ink-900 text-xs px-2.5 py-1 flex items-center gap-1.5 disabled:opacity-50"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
            <span>Clean Data</span>
          </button>
        </div>
      </div>
    </header>
  );
};
