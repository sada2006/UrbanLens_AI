'use client';

import React, { useState } from 'react';
import { Contractor, RepairVerification, WorkOrder } from '@/types';
import {
  HardHat,
  Camera,
  CheckCircle2,
  AlertOctagon,
  ArrowRight,
  MapPin,
  Clock,
  Sparkles,
  ShieldCheck,
  Check,
  X,
  Play,
  RotateCcw,
  Loader2,
  Eye,
  LogOut,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ContractorDashboardProps {
  contractors: Contractor[];
  workOrders: (WorkOrder & { complaint?: any; verification?: RepairVerification })[];
  onOrderUpdated: () => void;
  onLogout?: () => void;
  contractorUser?: any;
}

export const ContractorDashboard: React.FC<ContractorDashboardProps> = ({
  contractors,
  workOrders,
  onOrderUpdated,
  onLogout,
  contractorUser,
}) => {
  // Active Contractor switcher
  const [selectedContractorId, setSelectedContractorId] = useState<string>(
    contractorUser?.contractorId || contractors[0]?.id || 'CTR-101'
  );

  // Tab filter
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'COMPLETED'>('ALL');

  // Active repair upload modal
  const [activeUploadOrder, setActiveUploadOrder] = useState<any>(null);
  const [completionImage, setCompletionImage] = useState<string>('');
  const [completionFilename, setCompletionFilename] = useState<string>('');
  const [contractorNotes, setContractorNotes] = useState<string>('');
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [verificationResult, setVerificationResult] = useState<RepairVerification | null>(null);

  const activeContractor =
    contractors.find((c) => c.id === selectedContractorId) || contractors[0];

  // Filter orders for active contractor
  const contractorOrders = workOrders.filter((wo) => {
    const matchesContractor = wo.contractor_id === selectedContractorId;
    if (!matchesContractor) return false;

    if (statusFilter === 'ACTIVE') {
      return wo.status === 'Assigned' || wo.status === 'Accepted' || wo.status === 'Repairing';
    }
    if (statusFilter === 'COMPLETED') {
      return wo.status === 'Completed';
    }
    return true;
  });

  const handleOrderAction = async (workOrderId: string, action: string) => {
    try {
      const res = await fetch(`/api/work-orders/${encodeURIComponent(workOrderId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (data.success) {
        onOrderUpdated();
      }
    } catch (err) {
      console.error('Error updating work order:', err);
    }
  };

  const handleOpenUploadModal = (order: any) => {
    setActiveUploadOrder(order);
    setCompletionImage('');
    setCompletionFilename('');
    setContractorNotes('');
    setVerificationResult(null);
  };

  const handleCustomUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCompletionFilename(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setCompletionImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitVerification = async () => {
    if (!activeUploadOrder || !completionImage) return;

    setIsVerifying(true);
    try {
      const res = await fetch(
        `/api/work-orders/${encodeURIComponent(activeUploadOrder.id)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'SUBMIT_COMPLETION',
            completionImage,
            completionFilename,
            notes: contractorNotes,
          }),
        }
      );
      const data = await res.json();
      if (data.success) {
        setVerificationResult(data.data.verification);
        onOrderUpdated();

        if (data.data.verification.verification_result === 'VERIFIED') {
          try {
            confetti({
              particleCount: 70,
              spread: 60,
              origin: { y: 0.6 },
              colors: ['#10B981', '#FFE600', '#111111'],
            });
          } catch {
            // ignore
          }
        }
      }
    } catch (err) {
      console.error('Error submitting completion verification:', err);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header Banner & Contractor Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-2 border-ink-900 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="neo-tag bg-brutal-amber text-ink-900 px-2 py-0.5 text-xs">
              Contractor Dispatch Portal
            </span>
            <span className="text-xs font-mono text-emerald-800 bg-emerald-100 px-2 py-0.5 border border-emerald-500 font-bold">
              Authenticated Session
            </span>
          </div>
          <h2 className="text-2xl font-black text-ink-900 tracking-tight mt-1">
            Assigned Field Work Orders
          </h2>
        </div>

        {/* Contractor Profile Switcher & Logout */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-ink-700 font-mono">Contractor:</label>
            <select
              value={selectedContractorId}
              onChange={(e) => setSelectedContractorId(e.target.value)}
              className="border-2 border-ink-900 bg-white p-2 text-xs font-bold shadow-brutal-sm focus:outline-none"
            >
              {contractors.map((ctr) => (
                <option key={ctr.id} value={ctr.id}>
                  {ctr.id} - {ctr.name} ({ctr.gender})
                </option>
              ))}
            </select>
          </div>

          {onLogout && (
            <button
              onClick={onLogout}
              className="neo-btn bg-white hover:bg-red-50 text-red-700 text-xs px-2.5 py-1.5 flex items-center gap-1 font-bold border-2 border-ink-900 shadow-brutal-sm"
              title="Logout from Contractor Portal"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          )}
        </div>
      </div>

      {/* Contractor Information Card */}
      {activeContractor && (
        <div className="neo-card p-4 bg-amber-50/60 border-2 border-ink-900 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brutal-amber border-2 border-ink-900 shadow-brutal-sm flex items-center justify-center">
              <HardHat className="w-5 h-5 text-ink-900" />
            </div>
            <div>
              <h3 className="text-sm font-black text-ink-900">{activeContractor.name}</h3>
              <p className="text-xs text-ink-600 font-mono">
                {activeContractor.id} • {activeContractor.gender} • Assigned Zone: {activeContractor.area} • Contact: {activeContractor.contact}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            <div className="bg-white px-2.5 py-1 border border-ink-900 shadow-brutal-sm">
              <span className="text-ink-500">Active Work: </span>
              <strong className="text-amber-700">{activeContractor.active_jobs}</strong>
            </div>
            <div className="bg-white px-2.5 py-1 border border-ink-900 shadow-brutal-sm">
              <span className="text-ink-500">Completed: </span>
              <strong className="text-emerald-700">{activeContractor.completed_jobs}</strong>
            </div>
            <div className="bg-white px-2.5 py-1 border border-ink-900 shadow-brutal-sm">
              <span className="text-ink-500">Rating: </span>
              <strong className="text-ink-900">★ {activeContractor.rating}</strong>
            </div>
          </div>
        </div>
      )}

      {/* Work Orders Filter Tabs */}
      <div className="flex items-center justify-between border-b-2 border-ink-900 pb-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setStatusFilter('ALL')}
            className={`neo-btn text-xs px-3 py-1 font-bold ${
              statusFilter === 'ALL' ? 'bg-ink-900 text-white' : 'bg-white text-ink-900'
            }`}
          >
            All Orders ({contractorOrders.length})
          </button>
          <button
            onClick={() => setStatusFilter('ACTIVE')}
            className={`neo-btn text-xs px-3 py-1 font-bold ${
              statusFilter === 'ACTIVE' ? 'bg-ink-900 text-white' : 'bg-white text-ink-900'
            }`}
          >
            Active Repairs
          </button>
          <button
            onClick={() => setStatusFilter('COMPLETED')}
            className={`neo-btn text-xs px-3 py-1 font-bold ${
              statusFilter === 'COMPLETED' ? 'bg-ink-900 text-white' : 'bg-white text-ink-900'
            }`}
          >
            Completed & Verified
          </button>
        </div>

        <span className="text-xs font-mono text-ink-500">
          Showing {contractorOrders.length} work orders
        </span>
      </div>

      {/* Work Orders List (Section 4 Assigned Work) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {contractorOrders.length === 0 ? (
          <div className="col-span-2 neo-card p-10 text-center space-y-2 bg-white">
            <HardHat className="w-8 h-8 text-ink-400 mx-auto" />
            <p className="text-sm font-bold text-ink-700">No work orders currently assigned.</p>
            <p className="text-xs font-mono text-ink-500">
              When the municipal engineer assigns citizen complaints, work orders will dispatch here live.
            </p>
          </div>
        ) : (
          contractorOrders.map((wo) => {
            const complaint = wo.complaint;
            const isCompleted = wo.status === 'Completed';
            const isRepairing = wo.status === 'Repairing';
            const isAccepted = wo.status === 'Accepted';

            return (
              <div
                key={wo.id}
                className="neo-card p-5 bg-white border-3 border-ink-900 shadow-brutal flex flex-col justify-between"
              >
                <div>
                  {/* Top Work Order Banner */}
                  <div className="flex items-center justify-between pb-3 border-b-2 border-ink-900 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-sm bg-ink-900 text-white px-2 py-0.5">
                        WORK ORDER {wo.complaint_id}
                      </span>
                    </div>

                    <span
                      className={`neo-tag px-2 py-0.5 text-[10px] text-white ${
                        isCompleted
                          ? 'bg-emerald-600'
                          : isRepairing
                          ? 'bg-blue-600 animate-pulse'
                          : 'bg-amber-600'
                      }`}
                    >
                      {wo.status}
                    </span>
                  </div>

                  {/* Defect Summary & Photo */}
                  <div className="flex gap-4 mb-4">
                    <div className="w-28 h-20 bg-ink-900 border-2 border-ink-900 shrink-0 overflow-hidden">
                      {complaint?.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={complaint.image_url}
                          alt="Defect"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-white">
                          No Photo
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <strong className="text-sm text-ink-900">
                          {complaint?.defect_type || 'Road Defect'}
                        </strong>
                        <span
                          className={`neo-tag px-1.5 py-0.2 text-[9px] text-white ${
                            complaint?.severity === 'HIGH'
                              ? 'bg-red-600'
                              : 'bg-amber-500'
                          }`}
                        >
                          {complaint?.severity} SEVERITY
                        </span>
                      </div>

                      <p className="text-xs text-ink-600 flex items-start gap-1">
                        <MapPin className="w-3.5 h-3.5 text-ink-900 shrink-0 mt-0.5" />
                        <span>{complaint?.address || 'Municipal Roadway'}</span>
                      </p>

                      <span className="text-[11px] font-mono text-ink-500 block">
                        Assigned: {new Date(wo.assigned_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Instructions / Notes */}
                  {wo.notes && (
                    <div className="bg-ink-100 p-2.5 border border-ink-900 text-xs font-mono text-ink-800 mb-4">
                      <strong>Remarks:</strong> {wo.notes}
                    </div>
                  )}

                  {/* Verification Result Badge if already verified */}
                  {wo.verification && (
                    <div className="p-3 bg-emerald-50 border-2 border-emerald-800 text-emerald-900 text-xs mb-4 shadow-brutal-sm">
                      <div className="flex items-center gap-1.5 font-bold mb-1">
                        <ShieldCheck className="w-4 h-4 text-emerald-700" />
                        <span>AI Repair Verification: VERIFIED</span>
                      </div>
                      <p className="font-mono text-[11px]">
                        Smoothness: {wo.verification.surface_smoothness_score}% • Confidence:{' '}
                        {Math.round(wo.verification.verification_confidence * 100)}%
                      </p>
                    </div>
                  )}
                </div>

                {/* Workflow Actions (Section 4 Workflow) */}
                <div className="pt-3 border-t-2 border-ink-900 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-ink-500">Order Ref: {wo.id}</span>

                  <div className="flex items-center gap-2">
                    {wo.status === 'Assigned' && (
                      <button
                        onClick={() => handleOrderAction(wo.id, 'ACCEPT')}
                        className="neo-btn bg-ink-900 text-white text-xs px-3 py-1.5 flex items-center gap-1.5 font-bold"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Accept Work Order</span>
                      </button>
                    )}

                    {(wo.status === 'Assigned' || wo.status === 'Accepted') && (
                      <button
                        onClick={() => handleOrderAction(wo.id, 'START_REPAIR')}
                        className="neo-btn bg-brutal-yellow text-ink-900 text-xs px-3 py-1.5 flex items-center gap-1.5 font-black"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Start Repair</span>
                      </button>
                    )}

                    {wo.status === 'Repairing' && (
                      <button
                        onClick={() => handleOpenUploadModal(wo)}
                        className="neo-btn bg-emerald-500 hover:bg-emerald-600 text-white text-xs px-3 py-1.5 flex items-center gap-1.5 font-black"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>Upload Completion Photo</span>
                      </button>
                    )}

                    {wo.status === 'Completed' && (
                      <button
                        onClick={() => handleOpenUploadModal(wo)}
                        className="neo-btn bg-white hover:bg-ink-100 text-ink-900 text-xs px-3 py-1.5 flex items-center gap-1.5 font-bold"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect Verification</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Completion Photo & AI Verification Modal (Section 4 & 5) */}
      {activeUploadOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="neo-card bg-white max-w-2xl w-full p-6 border-3 border-ink-900 shadow-brutal-xl space-y-4 my-8">
            <div className="flex items-center justify-between pb-3 border-b-2 border-ink-900">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <h3 className="text-base font-black text-ink-900">
                  Repair Verification & Quality Inspection
                </h3>
              </div>
              <button
                onClick={() => setActiveUploadOrder(null)}
                className="p-1 hover:bg-ink-100 border border-ink-900"
              >
                <X className="w-4 h-4 text-ink-900" />
              </button>
            </div>

            {/* Side-by-Side Comparison: Before vs After (Section 4) */}
            <div className="grid grid-cols-2 gap-4">
              {/* Before Photo */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-black uppercase tracking-wider text-red-600 font-mono">
                    Before: Defect Report
                  </span>
                  <span className="text-[10px] font-mono bg-ink-100 px-1.5 py-0.5 border border-ink-900">
                    Original
                  </span>
                </div>
                <div className="aspect-video bg-ink-900 border-2 border-ink-900 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeUploadOrder.complaint?.image_url}
                    alt="Before Repair"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* After Photo */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-black uppercase tracking-wider text-emerald-600 font-mono">
                    After: Completion Photo
                  </span>
                  <span className="text-[10px] font-mono bg-ink-100 px-1.5 py-0.5 border border-ink-900">
                    Field Photo
                  </span>
                </div>
                <div className="aspect-video bg-ink-900 border-2 border-ink-900 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      activeUploadOrder.verification?.after_image ||
                      completionImage ||
                      activeUploadOrder.complaint?.image_url
                    }
                    alt="After Repair"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Completion upload and AI verification input */}
            {activeUploadOrder.status !== 'Completed' && (
              <div className="space-y-2 pt-2 border-t border-ink-200">
                <span className="text-xs font-mono font-bold text-ink-800 block">
                  Upload the field completion photo for AI before/after verification:
                </span>
                <div className="pt-2 flex items-center justify-between text-xs font-mono">
                  <span>Re-upload repaired road image:</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCustomUpload}
                    className="text-xs"
                  />
                </div>

                {/* Contractor Repair Method Notes */}
                <div>
                  <label className="block text-xs font-bold text-ink-800 mb-1">
                    Repair Methodology & Asphalt Mix Specification
                  </label>
                  <textarea
                    rows={2}
                    value={contractorNotes}
                    onChange={(e) => setContractorNotes(e.target.value)}
                    className="w-full border-2 border-ink-900 p-2 text-xs font-sans"
                  />
                </div>
              </div>
            )}

            {/* AI Verification Assessment Result Display (Section 4 & 5) */}
            {(verificationResult || activeUploadOrder.verification) && (
              <div
                className={`p-4 border-3 border-ink-900 shadow-brutal space-y-2 ${
                  (verificationResult || activeUploadOrder.verification).verification_result ===
                  'VERIFIED'
                    ? 'bg-emerald-50'
                    : 'bg-red-50'
                }`}
              >
                <div className="flex items-center justify-between pb-2 border-b border-ink-900">
                  <div className="flex items-center gap-2">
                    <Sparkles
                      className={`w-5 h-5 ${
                        (verificationResult || activeUploadOrder.verification)
                          .verification_result === 'VERIFIED'
                          ? 'text-emerald-700'
                          : 'text-red-700'
                      }`}
                    />
                    <strong className="text-xs uppercase tracking-wider font-mono">
                      AI Surface Inspection Assessment
                    </strong>
                  </div>

                  <span
                    className={`neo-tag px-2.5 py-0.5 text-xs text-white ${
                      (verificationResult || activeUploadOrder.verification)
                        .verification_result === 'VERIFIED'
                        ? 'bg-emerald-600'
                        : 'bg-red-600'
                    }`}
                  >
                    {(verificationResult || activeUploadOrder.verification).verification_result}
                  </span>
                </div>

                <p className="text-xs font-mono font-bold text-ink-900">
                  {(verificationResult || activeUploadOrder.verification).ai_assessment}
                </p>

                <p className="text-[11px] font-mono text-ink-700">
                  {(verificationResult || activeUploadOrder.verification).reason}
                </p>

                <div className="flex items-center gap-4 text-xs font-mono pt-2 border-t border-ink-300">
                  <span>
                    Confidence:{' '}
                    <strong>
                      {Math.round(
                        (verificationResult || activeUploadOrder.verification)
                          .verification_confidence * 100
                      )}
                      %
                    </strong>
                  </span>
                  <span>
                    Surface Smoothness Score:{' '}
                    <strong>
                      {(verificationResult || activeUploadOrder.verification)
                        .surface_smoothness_score}
                      /100
                    </strong>
                  </span>
                </div>
              </div>
            )}

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t-2 border-ink-900">
              <button
                onClick={() => setActiveUploadOrder(null)}
                className="neo-btn bg-white hover:bg-ink-100 text-ink-900 text-xs py-2 px-3"
              >
                Close
              </button>

              {activeUploadOrder.status !== 'Completed' && (
                <button
                  onClick={handleSubmitVerification}
                  disabled={isVerifying || !completionImage}
                  className="neo-btn bg-emerald-500 hover:bg-emerald-600 text-white text-xs py-2 px-4 flex items-center gap-1.5 font-black border-2 border-ink-900 shadow-brutal-sm disabled:opacity-50"
                >
                  {isVerifying ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Comparing Surfaces with AI...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Run AI Verification & Close Work Order</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
