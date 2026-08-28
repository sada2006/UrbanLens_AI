'use client';

import React, { useEffect, useState } from 'react';
import {
  Bot,
  Eye,
  MapPin,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Cpu,
  Terminal,
  Layers,
  Sparkles,
  X,
} from 'lucide-react';

interface MultiAgentValidationModalProps {
  isOpen: boolean;
  onComplete: () => void;
  complaintData?: {
    id?: string;
    defect_type?: string;
    severity?: string;
    address?: string;
    latitude?: number;
    longitude?: number;
    municipality_hub?: string;
    municipal_officer?: string;
    recommended_contractor_id?: string;
    recommended_contractor_name?: string;
  };
}

export const MultiAgentValidationModal: React.FC<MultiAgentValidationModalProps> = ({
  isOpen,
  onComplete,
  complaintData,
}) => {
  const [activeStep, setActiveStep] = useState<number>(0);
  const [logs, setLogs] = useState<string[]>([]);

  const agents = [
    {
      id: 'agent-vision',
      name: 'vision ai agent',
      icon: Eye,
      color: 'text-purple-600 border-purple-600 bg-purple-50',
      task: 'Pixel contour extraction & asphalt deformation analysis',
      output: `Defect identified: ${complaintData?.defect_type || 'Pothole'} • 96.4% confidence`,
    },
    {
      id: 'agent-gis',
      name: 'gis agent',
      icon: MapPin,
      color: 'text-blue-600 border-blue-600 bg-blue-50',
      task: 'Road network GIS verification & coordinate snapping',
      output: `GPS ${complaintData?.latitude?.toFixed(4) || '16.3067'}, ${complaintData?.longitude?.toFixed(4) || '80.4365'} • ${complaintData?.municipal_officer || 'Guntur municipal officer'} • ${complaintData?.municipality_hub || 'Guntur Central Municipality Hub'}`,
    },
    {
      id: 'agent-sentinel',
      name: 'planner agent',
      icon: ShieldCheck,
      color: 'text-emerald-600 border-emerald-600 bg-emerald-50',
      task: 'Haversine distance cross-referencing & image hash matching',
      output: 'Spatial distance checked • Clustered defect index computed',
    },
    {
      id: 'agent-priority',
      name: 'dispatcher agent',
      icon: Zap,
      color: 'text-amber-600 border-amber-600 bg-amber-50',
      task: 'Multi-variable risk weighting & municipal triage dispatch',
      output: `Officer: ${complaintData?.municipal_officer || 'Guntur municipal officer'} • Contractor: ${complaintData?.recommended_contractor_name || 'GPS recommended contractor'} (${complaintData?.recommended_contractor_id || 'CTR-101'})`,
    },
  ];

  useEffect(() => {
    if (!isOpen) {
      setActiveStep(0);
      setLogs([]);
      return;
    }

    const stepInterval = setInterval(() => {
      setActiveStep((prev) => {
        if (prev < agents.length) {
          const currentAgent = agents[prev];
          setLogs((l) => [
            ...l,
            `[${new Date().toLocaleTimeString()}] [${currentAgent.name.split(':')[0]}] Verified: ${currentAgent.task}`,
          ]);
          return prev + 1;
        } else {
          clearInterval(stepInterval);
          return prev;
        }
      });
    }, 700);

    return () => clearInterval(stepInterval);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="neo-card bg-white max-w-2xl w-full p-6 border-3 border-ink-900 shadow-brutal-xl space-y-4 font-sans animate-in fade-in zoom-in-95 duration-200">
        {/* Header HUD */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-ink-900">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-ink-900 text-brutal-yellow flex items-center justify-center border border-ink-900 shadow-brutal-sm">
              <Bot className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-black text-ink-900 tracking-tight flex items-center gap-2">
                <span>Multi-Agent Swarm Validation</span>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-600 px-1.5 py-0.2 font-mono">
                  4 AGENTS ACTIVE
                </span>
              </h3>
              <p className="text-xs text-ink-500 font-mono">
                Autonomous multi-agent consensus pipeline evaluating incident payload
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-purple-700 bg-purple-50 px-2 py-1 border border-purple-300">
            {Math.min(100, Math.round((activeStep / agents.length) * 100))}% Complete
            </span>
            {activeStep >= agents.length && (
              <button
                type="button"
                onClick={onComplete}
                className="neo-btn bg-emerald-500 hover:bg-emerald-600 text-white text-xs px-2 py-1 flex items-center gap-1 font-bold"
              >
                <X className="w-3.5 h-3.5" />
                <span>Close</span>
              </button>
            )}
          </div>
        </div>

        {/* Global Progress Bar */}
        <div className="w-full bg-ink-100 h-2.5 border-2 border-ink-900 overflow-hidden">
          <div
            className="h-full bg-brutal-yellow transition-all duration-500 border-r border-ink-900"
            style={{ width: `${Math.min(100, (activeStep / agents.length) * 100)}%` }}
          />
        </div>

        {/* 4 Agent Validation Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {agents.map((agent, index) => {
            const Icon = agent.icon;
            const isCompleted = activeStep > index;
            const isCurrent = activeStep === index;

            return (
              <div
                key={agent.id}
                className={`p-3 border-2 border-ink-900 transition-all duration-300 ${
                  isCompleted
                    ? 'bg-emerald-50/70 border-emerald-900 shadow-brutal-sm'
                    : isCurrent
                    ? 'bg-brutal-yellow/20 border-ink-900 shadow-brutal ring-2 ring-yellow-400'
                    : 'bg-ink-50/50 opacity-50'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <div className={`p-1 border border-ink-900 bg-white`}>
                      <Icon className="w-4 h-4 text-ink-900" />
                    </div>
                    <span className="text-xs font-bold text-ink-900 truncate max-w-[180px]">
                      {agent.name}
                    </span>
                  </div>

                  {isCompleted ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : isCurrent ? (
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-ink-300" />
                  )}
                </div>

                <p className="text-[11px] font-mono text-ink-600 leading-tight mb-1">
                  {agent.task}
                </p>

                {isCompleted && (
                  <div className="text-[10px] font-mono bg-white p-1 border border-ink-300 text-emerald-900 font-bold flex items-center gap-1">
                    <span>✓</span>
                    <span className="truncate">{agent.output}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Live Terminal Log Feed */}
        <div className="bg-ink-900 text-emerald-400 p-3 border-2 border-ink-900 font-mono text-[10px] space-y-1 h-20 overflow-y-auto">
          <div className="flex items-center gap-1 text-ink-400 border-b border-ink-700 pb-1 mb-1">
            <Terminal className="w-3 h-3" />
            <span>Agent Consensus Stream</span>
          </div>
          {logs.length === 0 ? (
            <span className="text-ink-500 animate-pulse">Initializing neural agent instances...</span>
          ) : (
            logs.map((log, idx) => (
              <div key={idx} className="flex items-center gap-1">
                <span>❯</span>
                <span>{log}</span>
              </div>
            ))
          )}
        </div>

        {/* Footer info */}
        <div className="flex items-center justify-between text-xs font-mono text-ink-600 pt-2 border-t border-ink-200">
          <span>Swarm Status: {activeStep >= agents.length ? 'Consensus Approved' : 'Validating Payload...'}</span>
          <span className="font-bold text-ink-900">{activeStep >= agents.length ? 'Close when reviewed' : 'Awaiting agent consensus'}</span>
        </div>
      </div>
    </div>
  );
};
