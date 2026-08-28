'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Complaint, Contractor, DashboardStats, UserRole, WorkOrder } from '@/types';
import { Navbar } from '@/components/layout/Navbar';
import { CitizenDashboard } from '@/components/citizen/CitizenDashboard';
import { MunicipalityDashboard } from '@/components/municipality/MunicipalityDashboard';
import { ContractorDashboard } from '@/components/contractor/ContractorDashboard';
import { LoginModal } from '@/components/auth/LoginModal';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const [currentRole, setCurrentRole] = useState<UserRole>('citizen');
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [contractors, setContractors] = useState<Contractor[]>([]);
  const [workOrders, setWorkOrders] = useState<any[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalComplaints: 0,
    pendingReview: 0,
    highSeverity: 0,
    inRepair: 0,
    completedRepairs: 0,
    avgResolutionDays: 1.8,
    waterloggingIncidents: 0,
  });

  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isResetting, setIsResetting] = useState<boolean>(false);

  // Authentication States
  const [isMuniAuth, setIsMuniAuth] = useState<boolean>(false);
  const [isContractorAuth, setIsContractorAuth] = useState<boolean>(false);
  const [muniUser, setMuniUser] = useState<any>(null);
  const [contractorUser, setContractorUser] = useState<any>(null);
  const [authModalTarget, setAuthModalTarget] = useState<'municipality' | 'contractor' | null>(
    null
  );

  // Fetch all core system data
  const fetchData = useCallback(async () => {
    try {
      const [compRes, ctrRes, woRes, statsRes] = await Promise.all([
        fetch('/api/complaints'),
        fetch('/api/contractors'),
        fetch('/api/work-orders'),
        fetch('/api/stats'),
      ]);

      const [compData, ctrData, woData, statsData] = await Promise.all([
        compRes.json(),
        ctrRes.json(),
        woRes.json(),
        statsRes.json(),
      ]);

      if (compData.success) setComplaints(compData.data);
      if (ctrData.success) setContractors(ctrData.data);
      if (woData.success) setWorkOrders(woData.data);
      if (statsData.success) setStats(statsData.data);
    } catch (error) {
      console.error('Error loading engine data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRoleSelect = (role: UserRole) => {
    if (role === 'citizen') {
      setCurrentRole('citizen');
      return;
    }

    if (role === 'municipality') {
      if (isMuniAuth) {
        setCurrentRole('municipality');
      } else {
        setAuthModalTarget('municipality');
      }
      return;
    }

    if (role === 'contractor') {
      if (isContractorAuth) {
        setCurrentRole('contractor');
      } else {
        setAuthModalTarget('contractor');
      }
      return;
    }
  };

  const handleAuthSuccess = (role: 'municipality' | 'contractor', user: any) => {
    if (role === 'municipality') {
      setIsMuniAuth(true);
      setMuniUser(user);
      setCurrentRole('municipality');
    } else {
      setIsContractorAuth(true);
      setContractorUser(user);
      setCurrentRole('contractor');
    }
    setAuthModalTarget(null);
  };

  const handleMuniLogout = () => {
    setIsMuniAuth(false);
    setMuniUser(null);
    setCurrentRole('citizen');
  };

  const handleContractorLogout = () => {
    setIsContractorAuth(false);
    setContractorUser(null);
    setCurrentRole('citizen');
  };

  const handleResetDemo = async () => {
    setIsResetting(true);
    try {
      const res = await fetch('/api/seed', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        await fetchData();
        setSelectedComplaintId(null);
      }
    } catch (err) {
      console.error('Failed to clean database:', err);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink-900 font-sans">
      {/* Global Navigation Header */}
      <Navbar
        currentRole={currentRole}
        onRoleSelect={handleRoleSelect}
        onResetDemo={handleResetDemo}
        isResetting={isResetting}
        totalComplaints={complaints.length}
        isMuniAuth={isMuniAuth}
        isContractorAuth={isContractorAuth}
        muniUser={muniUser}
        contractorUser={contractorUser}
      />

      {/* Login Authentication Modal */}
      {authModalTarget && (
        <LoginModal
          targetRole={authModalTarget}
          isOpen={Boolean(authModalTarget)}
          onSuccess={handleAuthSuccess}
          onCancel={() => setAuthModalTarget(null)}
        />
      )}

      {/* Main Lifecycle View */}
      <main className="flex-1">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-ink-900" />
            <p className="text-xs font-mono font-bold text-ink-700">
              Initializing Autonomous Multi-Agent Engine...
            </p>
          </div>
        ) : (
          <>
            {currentRole === 'citizen' && (
              <CitizenDashboard
                complaints={complaints}
                onComplaintSubmitted={fetchData}
              />
            )}

            {currentRole === 'municipality' && isMuniAuth && (
              <MunicipalityDashboard
                complaints={complaints}
                contractors={contractors}
                stats={stats}
                selectedComplaintId={selectedComplaintId}
                onSelectComplaint={(c) => setSelectedComplaintId(c ? c.id : null)}
                onStatusUpdate={fetchData}
                onLogout={handleMuniLogout}
                officerName={muniUser?.name}
              />
            )}

            {currentRole === 'contractor' && isContractorAuth && (
              <ContractorDashboard
                contractors={contractors}
                workOrders={workOrders}
                onOrderUpdated={fetchData}
                onLogout={handleContractorLogout}
                contractorUser={contractorUser}
              />
            )}
          </>
        )}
      </main>

      {/* Modern Brutalist Civic Footer */}
      <footer className="bg-white border-t-2 border-ink-900 py-4 px-6 text-center text-xs font-mono text-ink-600 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            <strong>UrbanLens</strong>{'\u200B\u200C\u200D\u200B\u200C\u200B\u200D\u200C'} — Autonomous Multi-Agent Defect Triage
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span>Citizen (Public) ➔ Municipality (Auth) ➔ Contractor (Auth) ➔ AI Verification</span>
            <span>•</span>
             <span>Guntur Municipal Road Operations</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
