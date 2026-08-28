'use client';

import React, { useState, useEffect } from 'react';
import { Complaint, DefectType, SeverityLevel } from '@/types';
import { MapPicker } from '../common/MapPicker';
import { MultiAgentValidationModal } from '../common/MultiAgentValidationModal';
import {
  Camera,
  Upload,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowRight,
  ShieldAlert,
  Search,
  FileCheck2,
  Copy,
  Check,
  Send,
  Loader2,
  MapPin,
  Bot,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface CitizenDashboardProps {
  complaints: Complaint[];
  onComplaintSubmitted: () => void;
}

export const CitizenDashboard: React.FC<CitizenDashboardProps> = ({
  complaints,
  onComplaintSubmitted,
}) => {
  // Form State
  const [imageUrl, setImageUrl] = useState<string>('');
  const [imageFilename, setImageFilename] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [latitude, setLatitude] = useState<number>(16.3067);
  const [longitude, setLongitude] = useState<number>(80.4365);
  const [citizenName, setCitizenName] = useState<string>('Aarav Sharma');
  const [citizenPhone, setCitizenPhone] = useState<string>('+91 98765 43210');

  // AI Pre-screen State
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [aiPreview, setAiPreview] = useState<{
    defect_type: DefectType;
    severity: SeverityLevel;
    confidence: number;
    reason: string;
    bounding_box: { x: number; y: number; width: number; height: number };
  } | null>(null);

  // Multi-Agent Animation State
  const [showAgentModal, setShowAgentModal] = useState<boolean>(false);
  const [pendingComplaintData, setPendingComplaintData] = useState<any>(null);

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [lastSubmitted, setLastSubmitted] = useState<Complaint | null>(null);
  const [copiedId, setCopiedId] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'report' | 'track'>('report');

  // Public Issue Tracker Search
  const [trackingQuery, setTrackingQuery] = useState<string>('');
  const [trackedIssue, setTrackedIssue] = useState<Complaint | null>(null);

  // Run AI Pre-screening when photo or description changes
  const runAiScreening = async (url: string, descText: string, filename?: string) => {
    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: url, description: descText, filename }),
      });
      const data = await res.json();
      if (data.success) {
        setAiPreview(data.data);
      }
    } catch (err) {
      console.error('AI preview failed:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    if (imageUrl) runAiScreening(imageUrl, description);
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFilename(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setImageUrl(base64);
        runAiScreening(base64, description, file.name);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageUrl,
          filename: imageFilename,
          description,
          latitude,
          longitude,
          citizenName,
          citizenPhone,
        }),
      });

      const json = await res.json();
      if (json.success) {
        setPendingComplaintData(json.data);
        // Trigger multi-agent validation animation
        setShowAgentModal(true);
      } else {
        alert(json.error || 'Failed to submit complaint');
        setIsSubmitting(false);
      }
    } catch (err) {
      console.error('Submission error:', err);
      alert('Error connecting to complaint engine.');
      setIsSubmitting(false);
    }
  };

  const handleAgentValidationComplete = () => {
    setShowAgentModal(false);
    setIsSubmitting(false);
    if (pendingComplaintData) {
      setLastSubmitted(pendingComplaintData);
      onComplaintSubmitted();

      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#FFE600', '#111111', '#10B981', '#FF4D4D'],
        });
      } catch {
        // ignore
      }
    }
  };

  const handleSearchTracking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingQuery.trim()) return;
    const q = trackingQuery.trim().toLowerCase();
    const found = complaints.find(
      (c) =>
        c.id.toLowerCase() === q ||
        c.id.toLowerCase().includes(q) ||
        (c.citizen_phone && c.citizen_phone.includes(q))
    );
    setTrackedIssue(found || null);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Multi-Agent Validation Animated Swarm Overlay */}
      <MultiAgentValidationModal
        isOpen={showAgentModal}
        onComplete={handleAgentValidationComplete}
        complaintData={pendingComplaintData}
      />

      {/* Navigation Header */}
      <div className="flex items-center justify-between mb-6 border-b-2 border-ink-900 pb-3">
        <div>
          <span className="neo-tag bg-brutal-yellow text-ink-900 px-2 py-0.5 text-xs">
            Public Citizen Portal
          </span>
          <h2 className="text-2xl font-black text-ink-900 tracking-tight mt-1">
            Report & Track Road Defects
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('report')}
            className={`neo-btn text-xs px-3 py-1.5 font-bold ${
              activeTab === 'report' ? 'bg-ink-900 text-white' : 'bg-white text-ink-900'
            }`}
          >
            + Report Defect
          </button>
          <button
            onClick={() => setActiveTab('track')}
            className={`neo-btn text-xs px-3 py-1.5 font-bold flex items-center gap-1.5 ${
              activeTab === 'track' ? 'bg-ink-900 text-white' : 'bg-white text-ink-900'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Public Issue Tracker</span>
          </button>
        </div>
      </div>

      {activeTab === 'report' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Submission Form */}
          <div className="lg:col-span-7 space-y-6">
            <form onSubmit={handleSubmit} className="neo-card p-5 space-y-5">
              {/* Photo Input Area */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-ink-900 mb-2">
                  1. Road Defect Photograph *
                </label>

                {/* Photo Upload Box */}
                <div className="border-2 border-dashed border-ink-900 bg-ink-100 p-4 text-center relative group">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <div className="flex flex-col items-center justify-center gap-1.5">
                    <div className="w-10 h-10 bg-white border-2 border-ink-900 shadow-brutal-sm flex items-center justify-center">
                      <Camera className="w-5 h-5 text-ink-900" />
                    </div>
                    <span className="text-xs font-bold text-ink-900">
                      Upload a real road photograph
                    </span>
                    <span className="text-[10px] text-ink-500 font-mono">
                      PNG, JPG up to 10MB • Autonomous Multi-Agent Validation
                    </span>
                  </div>
                </div>
              </div>

              {/* Location Picker */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-ink-900 mb-2">
                  2. Incident Location & GPS *
                </label>
                <MapPicker
                  latitude={latitude}
                  longitude={longitude}
                  onLocationSelect={(lat, lng) => {
                    setLatitude(lat);
                    setLongitude(lng);
                  }}
                  height="200px"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-ink-900 mb-1.5">
                  3. Description / Landmark (Optional)
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  onBlur={() => runAiScreening(imageUrl, description)}
                  placeholder="e.g. Near metro pillar 1042, sharp edge pothole in middle lane..."
                  className="w-full border-2 border-ink-900 p-2.5 text-xs font-sans focus:outline-none focus:bg-yellow-50/50"
                />
              </div>

              {/* Reporter Info */}
              <div className="grid grid-cols-2 gap-3 pt-1 border-t border-ink-300">
                <div>
                  <label className="block text-[11px] font-bold text-ink-800 mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={citizenName}
                    onChange={(e) => setCitizenName(e.target.value)}
                    className="w-full border-2 border-ink-900 p-2 text-xs font-sans"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-ink-800 mb-1">
                    Phone (Status SMS)
                  </label>
                  <input
                    type="text"
                    value={citizenPhone}
                    onChange={(e) => setCitizenPhone(e.target.value)}
                    className="w-full border-2 border-ink-900 p-2 text-xs font-sans"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting || !imageUrl}
                className="w-full neo-btn bg-brutal-yellow hover:bg-yellow-400 text-ink-900 font-black text-sm py-3 px-4 flex items-center justify-center gap-2 border-2 border-ink-900 shadow-brutal disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Launching Multi-Agent Swarm Validation...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Submit Road Complaint</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* AI Pre-Screening & Instant Receipt Column */}
          <div className="lg:col-span-5 space-y-6">
            {/* Live AI Vision Inspection Box */}
            <div className="neo-card p-4 border-2 border-ink-900 bg-white">
              <div className="flex items-center justify-between pb-2 mb-3 border-b-2 border-ink-900">
                <div className="flex items-center gap-1.5">
                  <Bot className="w-4 h-4 text-purple-600" />
                  <h3 className="font-black text-xs uppercase tracking-wide">
                    Live AI Vision Pre-Screen
                  </h3>
                </div>
                {isAnalyzing ? (
                  <span className="text-[10px] font-mono bg-yellow-100 text-yellow-800 px-2 py-0.5 border border-yellow-400 animate-pulse">
                    Scanning...
                  </span>
                ) : (
                  <span className="text-[10px] font-mono bg-emerald-100 text-emerald-800 px-2 py-0.5 border border-emerald-400 font-bold">
                    Analysis Ready
                  </span>
                )}
              </div>

              {/* Image Preview with Bounding Box Overlay */}
              <div className="relative aspect-video bg-ink-900 border-2 border-ink-900 overflow-hidden mb-3">
                {imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imageUrl}
                    alt="Road defect"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-white/50 font-mono">
                    No image uploaded
                  </div>
                )}

                {/* AI Detected Defect Bounding Box */}
                {aiPreview && aiPreview.bounding_box && (
                  <div
                    style={{
                      left: `${aiPreview.bounding_box.x}%`,
                      top: `${aiPreview.bounding_box.y}%`,
                      width: `${aiPreview.bounding_box.width}%`,
                      height: `${aiPreview.bounding_box.height}%`,
                    }}
                    className="absolute border-2 border-red-500 bg-red-500/20 shadow-sm pointer-events-none transition-all duration-300"
                  >
                    <span className="absolute -top-5 left-0 bg-red-600 text-white text-[9px] font-mono font-bold px-1.5 py-0.5 border border-ink-900">
                      {aiPreview.defect_type} ({Math.round(aiPreview.confidence * 100)}%)
                    </span>
                  </div>
                )}
              </div>

              {/* Defect Details */}
              {aiPreview && (
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-ink-500 font-mono">Detected Defect:</span>
                    <span className="font-black text-ink-900">{aiPreview.defect_type}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-ink-500 font-mono">Estimated Severity:</span>
                    <span
                      className={`neo-tag px-2 py-0.5 text-[10px] text-white ${
                        aiPreview.severity === 'HIGH'
                          ? 'bg-red-600'
                          : aiPreview.severity === 'MEDIUM'
                          ? 'bg-amber-500'
                          : 'bg-emerald-600'
                      }`}
                    >
                      {aiPreview.severity} SEVERITY
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-ink-500 font-mono">AI Confidence:</span>
                    <span className="font-mono font-bold">
                      {Math.round(aiPreview.confidence * 100)}%
                    </span>
                  </div>

                  <div className="p-2 bg-ink-100 border border-ink-900 text-[11px] leading-snug text-ink-800 mt-2 font-mono">
                    <strong>AI Rationale:</strong> {aiPreview.reason}
                  </div>
                </div>
              )}
            </div>

            {/* Submission Receipt Modal / Card (Section 2) */}
            {lastSubmitted && (
              <div className="neo-card p-4 border-3 border-ink-900 bg-brutal-yellow/20">
                <div className="flex items-center justify-between pb-2 border-b-2 border-ink-900 mb-3">
                  <div className="flex items-center gap-1.5 text-emerald-700 font-black text-xs uppercase">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Complaint Registered & Verified</span>
                  </div>
                  <span className="text-[10px] font-mono bg-white px-2 py-0.5 border border-ink-900">
                    Just Now
                  </span>
                </div>

                <div className="bg-white border-2 border-ink-900 p-3 shadow-brutal-sm space-y-2 mb-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-ink-500 font-mono">Complaint ID</span>
                    <button
                      onClick={() => copyToClipboard(lastSubmitted.id)}
                      className="flex items-center gap-1 font-mono font-black text-sm text-ink-900 hover:text-blue-600"
                    >
                      <span>{lastSubmitted.id}</span>
                      {copiedId ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-ink-500" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ink-500 font-mono">Defect / Severity</span>
                    <span className="font-bold">
                      {lastSubmitted.defect_type} • {lastSubmitted.severity}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ink-500 font-mono">Location</span>
                    <span className="font-semibold text-right truncate max-w-[180px]">
                      {lastSubmitted.ward}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ink-500 font-mono">Status</span>
                    <span className="neo-tag bg-blue-100 text-blue-800 px-1.5 py-0.5 text-[10px]">
                      {lastSubmitted.status}
                    </span>
                  </div>

                  <div className="border-t-2 border-ink-900 pt-2 mt-2 space-y-1 text-xs">
                    <div className="font-black uppercase text-[10px] text-emerald-700">Automatic GPS Assignment</div>
                    <div className="flex justify-between gap-3"><span className="text-ink-500 font-mono">Municipal Officer</span><strong className="text-right">{lastSubmitted.municipal_officer || 'Assigned by GPS'}</strong></div>
                    <div className="flex justify-between gap-3"><span className="text-ink-500 font-mono">Municipality Hub</span><strong className="text-right">{lastSubmitted.municipality_hub || 'Guntur hub'}</strong></div>
                    <div className="flex justify-between gap-3"><span className="text-ink-500 font-mono">Contractor</span><strong className="text-right">{lastSubmitted.assigned_contractor_name || lastSubmitted.recommended_contractor_name || 'Assigned by GPS'}</strong></div>
                    <div className="flex justify-between gap-3"><span className="text-ink-500 font-mono">Contractor ID</span><strong>{lastSubmitted.assigned_contractor_id || lastSubmitted.recommended_contractor_id || 'Pending'}</strong></div>
                  </div>
                </div>

                {/* Public Tracking Shortcut */}
                <button
                  onClick={() => {
                    setTrackingQuery(lastSubmitted.id);
                    setTrackedIssue(lastSubmitted);
                    setActiveTab('track');
                  }}
                  className="w-full neo-btn bg-ink-900 text-white text-xs py-2 px-3 flex items-center justify-center gap-2 font-bold"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Track Issue Progress Live</span>
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Public Issue Tracker (Section 2 Status Lifecycle & Public Search) */
        <div className="space-y-6">
          {/* Search Box */}
          <div className="neo-card p-5 bg-white space-y-3">
            <h3 className="text-base font-black text-ink-900">
              Public Road Defect Status Tracker
            </h3>
            <p className="text-xs text-ink-600 font-mono">
              Enter your Complaint ID (e.g. <span className="font-bold">#PTH-1042</span>) or phone number to view live municipal progress.
            </p>

            <form onSubmit={handleSearchTracking} className="flex gap-2">
              <div className="flex-1 relative">
                <Search className="w-4 h-4 text-ink-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Enter Complaint ID e.g. #PTH-1042..."
                  value={trackingQuery}
                  onChange={(e) => setTrackingQuery(e.target.value)}
                  className="w-full border-2 border-ink-900 pl-9 p-2.5 text-xs font-mono focus:outline-none focus:bg-yellow-50/50"
                />
              </div>
              <button
                type="submit"
                className="neo-btn bg-brutal-yellow text-ink-900 px-4 py-2 text-xs font-black border-2 border-ink-900 shadow-brutal-sm"
              >
                Track Defect
              </button>
            </form>
          </div>

          {/* Tracked Issue Detailed View */}
          {trackedIssue ? (
            <div className="neo-card p-5 bg-white space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b-2 border-ink-900">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-black text-lg text-ink-900">
                      {trackedIssue.id}
                    </span>
                    <span
                      className={`neo-tag px-2 py-0.5 text-[10px] text-white ${
                        trackedIssue.defect_type === 'Waterlogging'
                          ? 'bg-blue-600'
                          : trackedIssue.severity === 'HIGH'
                          ? 'bg-red-600'
                          : 'bg-amber-500'
                      }`}
                    >
                      {trackedIssue.defect_type} • {trackedIssue.severity}
                    </span>
                  </div>
                  <p className="text-xs text-ink-600 mt-1">{trackedIssue.address}</p>
                </div>

                <div className="text-right">
                  <span className="text-[11px] font-mono text-ink-500 block">
                    Reported on: {new Date(trackedIssue.created_at).toLocaleDateString()}
                  </span>
                  <span className="text-xs font-mono font-bold text-purple-700">
                    Priority Rating: {trackedIssue.priority_score}/100
                  </span>
                </div>
              </div>

              {/* 6-Step Lifecycle Stepper */}
              <div className="py-3 bg-ink-50 border-2 border-ink-900 p-4 shadow-brutal-sm">
                <span className="text-xs font-black font-mono text-ink-900 uppercase block mb-3">
                  Live Municipal Lifecycle Progress:
                </span>
                <div className="grid grid-cols-6 gap-1 text-center font-mono text-[10px]">
                  {[
                    { step: 'Submitted', key: 'Submitted' },
                    { step: 'Under Review', key: 'Under Review' },
                    { step: 'Approved', key: 'Approved' },
                    { step: 'Assigned', key: 'Assigned' },
                    { step: 'Repairing', key: 'Repairing' },
                    { step: 'Completed', key: 'Completed' },
                  ].map((st, index) => {
                    const stages = [
                      'Submitted',
                      'Under Review',
                      'Approved',
                      'Assigned',
                      'Repairing',
                      'Completed',
                    ];
                    const currentIndex = stages.indexOf(trackedIssue.status);
                    const isPast = index <= currentIndex;
                    const isCurrent = index === currentIndex;

                    return (
                      <div key={st.key} className="flex flex-col items-center">
                        <div
                          className={`w-7 h-7 border-2 border-ink-900 flex items-center justify-center font-bold mb-1 shadow-brutal-sm ${
                            isCurrent
                              ? 'bg-brutal-yellow text-ink-900 scale-110'
                              : isPast
                              ? 'bg-emerald-500 text-white'
                              : 'bg-ink-200 text-ink-400'
                          }`}
                        >
                          {isPast ? '✓' : index + 1}
                        </div>
                        <span
                          className={`text-[10px] ${
                            isCurrent ? 'font-black text-ink-900' : 'text-ink-600'
                          }`}
                        >
                          {st.step}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Defect Images */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="text-xs font-bold text-ink-800 font-mono block mb-1">
                    Original Citizen Photograph:
                  </span>
                  <div className="aspect-video bg-ink-900 border-2 border-ink-900 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={trackedIssue.image_url}
                      alt="Citizen report"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="space-y-2 text-xs font-mono">
                  <div className="p-3 bg-ink-100 border border-ink-900 space-y-1">
                    <span className="text-ink-500">Autonomous AI Rationale:</span>
                    <p className="text-ink-900 font-semibold">{trackedIssue.ai_reason}</p>
                  </div>

                  {trackedIssue.assigned_contractor_name && (
                    <div className="p-2.5 bg-blue-50 border border-blue-900">
                      <span className="text-blue-900 font-bold block">Assigned Contractor:</span>
                      <span className="text-ink-900">{trackedIssue.assigned_contractor_name}</span>
                    </div>
                  )}

                  {trackedIssue.status === 'Completed' && (
                    <div className="p-2.5 bg-emerald-100 border border-emerald-900 text-emerald-900 font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      <span>Defect repaired & AI surface verified closed.</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* All public complaints directory */
            <div className="space-y-4">
              <h4 className="text-xs font-black uppercase tracking-wider font-mono text-ink-700">
                Recent Public Road Complaints ({complaints.length})
              </h4>
              {complaints.length === 0 ? (
                <div className="neo-card p-8 text-center text-xs font-mono text-ink-500 bg-white">
                  No complaints submitted yet. Be the first citizen to report a road defect above!
                </div>
              ) : (
                complaints.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      setTrackedIssue(item);
                      setTrackingQuery(item.id);
                    }}
                    className="neo-card p-3 bg-white hover:bg-yellow-50/40 cursor-pointer transition-all flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-black text-sm text-ink-900">
                        {item.id}
                      </span>
                      <span
                        className={`neo-tag px-1.5 py-0.5 text-[9px] text-white ${
                          item.severity === 'HIGH' ? 'bg-red-600' : 'bg-amber-500'
                        }`}
                      >
                        {item.defect_type}
                      </span>
                      <span className="text-xs text-ink-600 truncate max-w-[200px]">
                        {item.ward}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="neo-tag bg-ink-100 text-ink-900 px-2 py-0.5 text-[10px]">
                        {item.status}
                      </span>
                      <ArrowRight className="w-4 h-4 text-ink-400" />
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
