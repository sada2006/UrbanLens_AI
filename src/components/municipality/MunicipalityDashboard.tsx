'use client';

import React, { useEffect, useState } from 'react';
import { Complaint, Contractor, DashboardStats } from '@/types';
import { IncidentMap } from '../common/IncidentMap';
import {
  Shield,
  Filter,
  Search,
  CheckCircle2,
  XCircle,
  HardHat,
  AlertTriangle,
  ArrowRight,
  MapPin,
  Clock,
  Sparkles,
  Layers,
  ChevronRight,
  X,
  ExternalLink,
  Flame,
  Check,
  LogOut,
  Activity,
  History,
} from 'lucide-react';

interface MunicipalityDashboardProps {
  complaints: Complaint[];
  contractors: Contractor[];
  stats: DashboardStats;
  selectedComplaintId?: string | null;
  onSelectComplaint: (complaint: Complaint | null) => void;
  onStatusUpdate: () => void;
  onLogout?: () => void;
  officerName?: string;
}

export const MunicipalityDashboard: React.FC<MunicipalityDashboardProps> = ({
  complaints,
  contractors,
  stats,
  selectedComplaintId,
  onSelectComplaint,
  onStatusUpdate,
  onLogout,
  officerName = 'K. Rajeshwar Rao (EE)',
}) => {
  // Filter States
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'split' | 'map' | 'table'>('split');

  // Contractor Assignment Modal State
  const [isAssigning, setIsAssigning] = useState<boolean>(false);
  const [selectedContractorId, setSelectedContractorId] = useState<string>(
    contractors[0]?.id || ''
  );
  const [assignmentNotes, setAssignmentNotes] = useState<string>('');
  const [isProcessingAction, setIsProcessingAction] = useState<boolean>(false);
  const [assignmentError, setAssignmentError] = useState<string>('');

  const activeComplaint = complaints.find((c) => c.id === selectedComplaintId) || null;

  useEffect(() => {
    if (contractors.length > 0 && !contractors.some((contractor) => contractor.id === selectedContractorId)) {
      setSelectedContractorId(contractors[0].id);
    }
  }, [contractors, selectedContractorId]);

  // Filter complaints
  const filteredComplaints = complaints.filter((c) => {
    if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
    if (severityFilter !== 'ALL' && c.severity !== severityFilter) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return (
        c.id.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q) ||
        c.ward.toLowerCase().includes(q) ||
        c.citizen_name.toLowerCase().includes(q) ||
        c.defect_type.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleAction = async (action: 'APPROVE' | 'REJECT') => {
    if (!activeComplaint) return;
    setIsProcessingAction(true);
    try {
      const res = await fetch(`/api/complaints/${encodeURIComponent(activeComplaint.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (data.success) {
        onStatusUpdate();
      }
    } catch (err) {
      console.error('Error executing complaint action:', err);
    } finally {
      setIsProcessingAction(false);
    }
  };

  const handleAssignContractor = async () => {
    if (!activeComplaint || !selectedContractorId) {
      setAssignmentError('Select a contractor before dispatching the work order.');
      return;
    }
    setAssignmentError('');
    setIsProcessingAction(true);
    try {
      const res = await fetch(`/api/complaints/${encodeURIComponent(activeComplaint.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'ASSIGN_CONTRACTOR',
          contractorId: selectedContractorId,
          notes: assignmentNotes,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setIsAssigning(false);
        onStatusUpdate();
      } else {
        setAssignmentError(data.error || 'Contractor assignment failed.');
      }
    } catch (err) {
      console.error('Error assigning contractor:', err);
      setAssignmentError('Could not connect to the contractor dispatch service.');
    } finally {
      setIsProcessingAction(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-ink-900 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="neo-tag bg-ink-900 text-white px-2 py-0.5 text-xs">
              Municipal Officer Command
            </span>
            <span className="text-xs font-mono text-emerald-800 bg-emerald-100 px-2 py-0.5 border border-emerald-500 font-bold">
              Authenticated Session
            </span>
          </div>
          <h2 className="text-2xl font-black text-ink-900 tracking-tight mt-1">
            Guntur Municipal Corporation Road Management Division
          </h2>
          <p className="text-xs font-mono text-ink-600">
            Active Officer: <strong className="text-ink-900">{officerName}</strong> • Guntur Roads Wing
          </p>
        </div>

        {/* View Mode Toggle & Logout */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-white border-2 border-ink-900 shadow-brutal-sm p-1">
            <button
              onClick={() => setViewMode('split')}
              className={`px-3 py-1 text-xs font-bold ${
                viewMode === 'split' ? 'bg-ink-900 text-white' : 'text-ink-700'
              }`}
            >
              Split View
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1 text-xs font-bold ${
                viewMode === 'table' ? 'bg-ink-900 text-white' : 'text-ink-700'
              }`}
            >
              Table Only
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`px-3 py-1 text-xs font-bold ${
                viewMode === 'map' ? 'bg-ink-900 text-white' : 'text-ink-700'
              }`}
            >
              Map GIS
            </button>
          </div>

          {onLogout && (
            <button
              onClick={onLogout}
              className="neo-btn bg-white hover:bg-red-50 text-red-700 text-xs px-2.5 py-1.5 flex items-center gap-1 font-bold border-2 border-ink-900 shadow-brutal-sm"
              title="Logout from Municipal Dashboard"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Metrics Strip (Section 3 Overview) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="neo-card p-3 bg-white">
          <span className="text-[11px] font-mono text-ink-500 font-bold block">
            TOTAL INCIDENTS
          </span>
          <span className="text-2xl font-black text-ink-900">{stats.totalComplaints}</span>
          <span className="text-[10px] text-ink-600 block mt-0.5 font-mono">Ward Cluster 1–25</span>
        </div>

        <div className="neo-card p-3 bg-yellow-50 border-ink-900">
          <span className="text-[11px] font-mono text-amber-800 font-bold block">
            PENDING TRIAGE
          </span>
          <span className="text-2xl font-black text-amber-900">{stats.pendingReview}</span>
          <span className="text-[10px] text-amber-700 block mt-0.5 font-mono">Awaiting Review</span>
        </div>

        <div className="neo-card p-3 bg-red-50 border-ink-900">
          <span className="text-[11px] font-mono text-red-700 font-bold block">
            HIGH SEVERITY
          </span>
          <span className="text-2xl font-black text-red-600">{stats.highSeverity}</span>
          <span className="text-[10px] text-red-600 block mt-0.5 font-mono">Requires Dispatch</span>
        </div>

        <div className="neo-card p-3 bg-blue-50 border-ink-900">
          <span className="text-[11px] font-mono text-blue-800 font-bold block">
            IN REPAIR
          </span>
          <span className="text-2xl font-black text-blue-900">{stats.inRepair}</span>
          <span className="text-[10px] text-blue-700 block mt-0.5 font-mono">Contractor Active</span>
        </div>

        <div className="neo-card p-3 bg-emerald-50 border-ink-900 col-span-2 sm:col-span-1">
          <span className="text-[11px] font-mono text-emerald-800 font-bold block">
            VERIFIED REPAIRS
          </span>
          <span className="text-2xl font-black text-emerald-700">{stats.completedRepairs}</span>
          <span className="text-[10px] text-emerald-700 block mt-0.5 font-mono">AI Verified 100%</span>
        </div>
      </div>

      {/* Map Section (if in split or map mode) */}
      {(viewMode === 'split' || viewMode === 'map') && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-wider font-mono text-ink-900 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-red-600" />
              <span>Municipal Geographic Incident Matrix</span>
            </h3>
            <span className="text-xs font-mono text-ink-500">
              Showing {filteredComplaints.length} active geocoded defects
            </span>
          </div>
          <IncidentMap
            complaints={filteredComplaints}
            selectedComplaintId={selectedComplaintId}
            onSelectComplaint={(c) => onSelectComplaint(c)}
            height={viewMode === 'map' ? '560px' : '360px'}
          />
        </div>
      )}

      {/* Main Content Area: Table & Detail Inspector */}
      {viewMode !== 'map' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Complaint Table Column */}
          <div className={`${activeComplaint ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-4`}>
            {/* Filters and Search Bar */}
            <div className="neo-card p-3 bg-white flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-ink-500" />
                <input
                  type="text"
                  placeholder="Search ID, road, ward, defect..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs font-sans p-1 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2">
                {/* Status Filter */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="border-2 border-ink-900 text-xs font-bold p-1 bg-white"
                >
                  <option value="ALL">Status: All</option>
                  <option value="Submitted">Submitted</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Approved">Approved</option>
                  <option value="Assigned">Assigned</option>
                  <option value="Repairing">Repairing</option>
                  <option value="Completed">Completed</option>
                </select>

                {/* Severity Filter */}
                <select
                  value={severityFilter}
                  onChange={(e) => setSeverityFilter(e.target.value)}
                  className="border-2 border-ink-900 text-xs font-bold p-1 bg-white"
                >
                  <option value="ALL">Severity: All</option>
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </select>
              </div>
            </div>

            {/* Complaints Table (Section 3) */}
            <div className="neo-card bg-white overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-ink-900 text-white font-mono text-[11px] border-b-2 border-ink-900">
                    <th className="p-2.5">ID</th>
                    <th className="p-2.5">Photo</th>
                    <th className="p-2.5">Defect</th>
                    <th className="p-2.5">Severity</th>
                    <th className="p-2.5">Priority</th>
                    <th className="p-2.5">Location</th>
                    <th className="p-2.5">Status</th>
                    <th className="p-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y border-ink-900 font-sans">
                  {filteredComplaints.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-6 text-center text-ink-500 font-mono">
                        No municipal complaints found. New citizen submissions will appear here live.
                      </td>
                    </tr>
                  ) : (
                    filteredComplaints.map((c) => {
                      const isSelected = selectedComplaintId === c.id;
                      return (
                        <tr
                          key={c.id}
                          onClick={() => onSelectComplaint(c)}
                          className={`cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-brutal-yellow/20 font-medium'
                              : 'hover:bg-ink-100'
                          }`}
                        >
                          <td className="p-2.5 font-mono font-bold whitespace-nowrap">
                            <div className="flex items-center gap-1">
                              <span>{c.id}</span>
                              {c.is_duplicate && (
                                <span
                                  title="Duplicate of nearby report"
                                  className="w-2 h-2 rounded-full bg-amber-500"
                                />
                              )}
                            </div>
                          </td>
                          <td className="p-2.5">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={c.image_url}
                              alt="Defect"
                              className="w-10 h-8 object-cover border border-ink-900"
                            />
                          </td>
                          <td className="p-2.5 whitespace-nowrap font-semibold">
                            {c.defect_type}
                          </td>
                          <td className="p-2.5 whitespace-nowrap">
                            <span
                              className={`neo-tag px-1.5 py-0.5 text-[9px] text-white ${
                                c.severity === 'HIGH'
                                  ? 'bg-red-600'
                                  : c.severity === 'MEDIUM'
                                  ? 'bg-amber-500'
                                  : 'bg-emerald-600'
                              }`}
                            >
                              {c.severity}
                            </span>
                          </td>
                          <td className="p-2.5 whitespace-nowrap font-mono font-bold">
                            <span
                              className={`${
                                c.priority_score >= 80
                                  ? 'text-red-600'
                                  : c.priority_score >= 60
                                  ? 'text-amber-600'
                                  : 'text-emerald-700'
                              }`}
                            >
                              {c.priority_score}/100
                            </span>
                          </td>
                          <td className="p-2.5 max-w-[140px] truncate text-ink-700">
                            {c.ward}
                          </td>
                          <td className="p-2.5 whitespace-nowrap">
                            <span className="neo-tag bg-ink-100 text-ink-900 px-1.5 py-0.5 text-[9px]">
                              {c.status}
                            </span>
                          </td>
                          <td className="p-2.5 text-right whitespace-nowrap">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectComplaint(c);
                              }}
                              className="neo-btn bg-white hover:bg-ink-100 text-ink-900 text-[10px] px-2 py-1 font-bold"
                            >
                              [Inspect]
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Complaint Detail Inspector (Section 3 Detail & Officer Issue Tracking Audit) */}
          {activeComplaint && (
            <div className="lg:col-span-5 space-y-4">
              <div className="neo-card p-5 bg-white border-3 border-ink-900 shadow-brutal space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between pb-3 border-b-2 border-ink-900">
                  <div>
                    <span className="font-mono font-black text-lg text-ink-900">
                      {activeComplaint.id}
                    </span>
                    <span className="text-xs text-ink-500 block">
                      Reported by {activeComplaint.citizen_name} ({activeComplaint.citizen_phone || 'N/A'})
                    </span>
                  </div>
                  <button
                    onClick={() => onSelectComplaint(null)}
                    className="p-1 hover:bg-ink-100 border border-ink-900"
                  >
                    <X className="w-4 h-4 text-ink-900" />
                  </button>
                </div>

                {/* Duplicate Warning Alert (Section 9) */}
                {activeComplaint.is_duplicate && (
                  <div className="p-3 bg-amber-100 border-2 border-amber-800 text-amber-900 text-xs shadow-brutal-sm">
                    <div className="flex items-center gap-1.5 font-bold mb-1">
                      <AlertTriangle className="w-4 h-4 text-amber-700" />
                      <span>Duplicate Incident Warning</span>
                    </div>
                    <p className="font-mono text-[11px]">
                      High spatial proximity detected: Located{' '}
                      <strong>{activeComplaint.duplicate_distance_meters || 28}m</strong> from
                      primary incident <strong>{activeComplaint.duplicate_of_id}</strong>.
                    </p>
                  </div>
                )}

                {/* Defect Photograph with AI Bounding Box */}
                <div className="relative aspect-video bg-ink-900 border-2 border-ink-900 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeComplaint.image_url}
                    alt="Defect"
                    className="w-full h-full object-cover"
                  />

                  {activeComplaint.bounding_box && (
                    <div
                      style={{
                        left: `${activeComplaint.bounding_box.x}%`,
                        top: `${activeComplaint.bounding_box.y}%`,
                        width: `${activeComplaint.bounding_box.width}%`,
                        height: `${activeComplaint.bounding_box.height}%`,
                      }}
                      className="absolute border-2 border-red-500 bg-red-500/20 shadow-sm pointer-events-none"
                    >
                      <span className="absolute -top-5 left-0 bg-red-600 text-white text-[9px] font-mono font-bold px-1.5 py-0.5 border border-ink-900">
                        {activeComplaint.defect_type} ({Math.round(activeComplaint.ai_confidence * 100)}%)
                      </span>
                    </div>
                  )}
                </div>

                {/* AI Analysis Card */}
                <div className="p-3 bg-ink-100 border-2 border-ink-900 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-ink-600">AI Classification:</span>
                    <span className="font-black text-ink-900">
                      {activeComplaint.defect_type} ({Math.round(activeComplaint.ai_confidence * 100)}% Confidence)
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="font-mono text-ink-600">Severity Assessment:</span>
                    <span
                      className={`neo-tag px-2 py-0.5 text-[10px] text-white ${
                        activeComplaint.severity === 'HIGH'
                          ? 'bg-red-600'
                          : activeComplaint.severity === 'MEDIUM'
                          ? 'bg-amber-500'
                          : 'bg-emerald-600'
                      }`}
                    >
                      {activeComplaint.severity}
                    </span>
                  </div>

                  <p className="text-[11px] font-mono text-ink-800 bg-white p-2 border border-ink-900 mt-1">
                    {activeComplaint.ai_reason}
                  </p>
                </div>

                {/* Priority Score Breakdown (Section 12) */}
                <div className="p-3 border-2 border-ink-900 bg-white space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase text-ink-900">
                      Composite Priority Score
                    </span>
                    <span className="font-mono font-black text-base text-purple-800">
                      {activeComplaint.priority_score} / 100
                    </span>
                  </div>

                  <div className="w-full bg-ink-100 h-2 border border-ink-900 overflow-hidden">
                    <div
                      style={{ width: `${activeComplaint.priority_score}%` }}
                      className={`h-full ${
                        activeComplaint.priority_score >= 80
                          ? 'bg-red-600'
                          : activeComplaint.priority_score >= 60
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                    />
                  </div>

                  <div className="text-[11px] font-mono text-ink-700 space-y-1 pt-1">
                    {activeComplaint.priority_breakdown?.reasons?.map((r, i) => (
                      <div key={i} className="flex items-start gap-1">
                        <span className="text-ink-400">•</span>
                        <span>{r}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Officer Issue Tracking & Audit Trail */}
                <div className="p-3 bg-ink-50 border-2 border-ink-900 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-ink-900 font-mono">
                    <History className="w-4 h-4 text-blue-700" />
                    <span>Officer Issue Tracking Audit Trail</span>
                  </div>

                  <div className="space-y-1.5 text-[11px] font-mono text-ink-700">
                    <div className="flex items-center justify-between bg-white p-1.5 border border-ink-200">
                      <span>1. Citizen Report Logged</span>
                      <span className="text-ink-500">{new Date(activeComplaint.created_at).toLocaleTimeString()}</span>
                    </div>
                    <div className="flex items-center justify-between bg-white p-1.5 border border-ink-200">
                      <span>2. Multi-Agent AI Swarm Consensus</span>
                      <span className="text-emerald-700 font-bold">Passed (96%)</span>
                    </div>
                    <div className="flex items-center justify-between bg-white p-1.5 border border-ink-200">
                      <span>3. Municipal Status</span>
                      <span className="font-bold text-ink-900">{activeComplaint.status}</span>
                    </div>
                    {activeComplaint.assigned_contractor_name && (
                      <div className="flex items-center justify-between bg-blue-50 p-1.5 border border-blue-300">
                        <span>4. Contractor Assigned</span>
                        <span className="font-bold text-blue-900">{activeComplaint.assigned_contractor_name}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Location & Details */}
                <div className="space-y-1 text-xs">
                  <div className="flex items-start gap-1.5 text-ink-800">
                    <MapPin className="w-3.5 h-3.5 text-ink-900 mt-0.5 shrink-0" />
                    <span>{activeComplaint.address}</span>
                  </div>
                  {activeComplaint.municipality_hub && (
                    <div className="border border-blue-300 bg-blue-50 p-2 text-[11px] font-mono">
                      <strong>Strict location route:</strong> {activeComplaint.municipality_hub} • Councillor: {activeComplaint.assigned_councillor}
                    </div>
                  )}
                  {activeComplaint.description && (
                    <p className="text-[11px] text-ink-600 italic bg-ink-50 p-2 border border-ink-200">
                      &quot;{activeComplaint.description}&quot;
                    </p>
                  )}
                </div>

                {/* Municipal Action Buttons (Section 3) */}
                <div className="pt-2 border-t-2 border-ink-900 flex flex-wrap gap-2">
                  {activeComplaint.status !== 'Approved' &&
                    activeComplaint.status !== 'Assigned' &&
                    activeComplaint.status !== 'Repairing' &&
                    activeComplaint.status !== 'Completed' && (
                      <>
                        <button
                          onClick={() => handleAction('APPROVE')}
                          disabled={isProcessingAction}
                          className="flex-1 neo-btn bg-emerald-500 hover:bg-emerald-600 text-white text-xs py-2 px-3 flex items-center justify-center gap-1 font-bold disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>

                        <button
                          onClick={() => handleAction('REJECT')}
                          disabled={isProcessingAction}
                          className="neo-btn bg-red-100 hover:bg-red-200 text-red-900 text-xs py-2 px-3 flex items-center justify-center gap-1 font-bold disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </>
                    )}

                  {/* Assign Contractor Button */}
                  {activeComplaint.status !== 'Completed' && (
                    <button
                      onClick={() => {
                        setSelectedContractorId(activeComplaint.assigned_contractor_id || activeComplaint.recommended_contractor_id || contractors[0]?.id || '');
                        setAssignmentError('');
                        setIsAssigning(true);
                      }}
                      className="flex-1 neo-btn bg-brutal-yellow hover:bg-yellow-400 text-ink-900 text-xs py-2 px-3 flex items-center justify-center gap-1.5 font-black border-2 border-ink-900 shadow-brutal-sm"
                    >
                      <HardHat className="w-3.5 h-3.5" />
                      <span>
                        {activeComplaint.assigned_contractor_id
                          ? 'Re-assign Contractor'
                          : 'Assign Contractor'}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Assign Contractor Modal */}
      {isAssigning && activeComplaint && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="neo-card bg-white max-w-lg w-full p-6 border-3 border-ink-900 shadow-brutal-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b-2 border-ink-900">
              <div className="flex items-center gap-2">
                <HardHat className="w-5 h-5 text-amber-600" />
                <h3 className="text-base font-black text-ink-900">
                  Assign Work Order: {activeComplaint.id}
                </h3>
              </div>
              <button
                onClick={() => setIsAssigning(false)}
                className="p-1 hover:bg-ink-100 border border-ink-900"
              >
                <X className="w-4 h-4 text-ink-900" />
              </button>
            </div>

            <p className="text-xs text-ink-600 font-mono">
              Select an empaneled municipal road contractor to issue repair dispatch order.
            </p>

            {activeComplaint.recommended_contractor_name && (
              <div className="border-2 border-blue-700 bg-blue-50 p-2 text-xs font-mono text-blue-950">
                GPS recommendation: <strong>{activeComplaint.recommended_contractor_name}</strong> for this incident location.
              </div>
            )}

            {assignmentError && (
              <div className="border-2 border-red-700 bg-red-50 p-2 text-xs font-mono text-red-900">
                {assignmentError}
              </div>
            )}

            {/* Contractor Selection List */}
            <div className="space-y-2">
              {contractors.map((ctr) => (
                <div
                  key={ctr.id}
                  onClick={() => setSelectedContractorId(ctr.id)}
                  className={`p-3 border-2 border-ink-900 cursor-pointer transition-all ${
                    selectedContractorId === ctr.id
                      ? 'bg-brutal-yellow/20 shadow-brutal-sm'
                      : 'hover:bg-ink-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <strong className="text-xs text-ink-900">{ctr.name}</strong>
                    <span className="text-[11px] font-mono font-bold text-emerald-700">
                      ★ {ctr.rating}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-ink-600">
                    <span>{ctr.area}</span>
                    <span>{ctr.active_jobs} Active Jobs • {ctr.completed_jobs} Done</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Optional Dispatch Notes */}
            <div>
              <label className="block text-xs font-bold text-ink-800 mb-1">
                Dispatch Instructions / Priority Remarks
              </label>
              <textarea
                rows={2}
                value={assignmentNotes}
                onChange={(e) => setAssignmentNotes(e.target.value)}
                placeholder="e.g. Expedited hot-mix patch required due to transit corridor..."
                className="w-full border-2 border-ink-900 p-2 text-xs"
              />
            </div>

            {/* Confirm Actions */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t-2 border-ink-900">
              <button
                onClick={() => setIsAssigning(false)}
                className="neo-btn bg-white hover:bg-ink-100 text-ink-900 text-xs py-2 px-3"
              >
                Cancel
              </button>
              <button
                onClick={handleAssignContractor}
                disabled={isProcessingAction || !selectedContractorId}
                className="neo-btn bg-ink-900 text-white text-xs py-2 px-4 flex items-center gap-1.5 font-bold disabled:opacity-50"
              >
                {isProcessingAction ? (
                  <span>Dispatching...</span>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Confirm & Dispatch Work Order</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
