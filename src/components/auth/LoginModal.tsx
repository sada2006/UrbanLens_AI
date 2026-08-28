'use client';

import React, { useEffect, useState } from 'react';
import { OFFICIAL_CREDENTIALS } from '@/lib/auth';
import { Lock, Shield, HardHat, AlertCircle, Check, ArrowRight, UserCheck, Navigation, Loader2 } from 'lucide-react';

interface LoginModalProps {
  targetRole: 'municipality' | 'contractor';
  isOpen: boolean;
  onSuccess: (role: 'municipality' | 'contractor', user: any) => void;
  onCancel: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  targetRole,
  isOpen,
  onSuccess,
  onCancel,
}) => {
  const isMuni = targetRole === 'municipality';
  const creds = isMuni ? OFFICIAL_CREDENTIALS.municipality : OFFICIAL_CREDENTIALS.contractor;

  const [id, setId] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [gpsStatus, setGpsStatus] = useState<string>('Detecting municipal zone...');
  const [detectedZone, setDetectedZone] = useState<string>('Guntur municipal area');
  const [detectedOfficer, setDetectedOfficer] = useState<string>(creds.name);

  useEffect(() => {
    if (!isOpen || !isMuni) return;
    if (!navigator.geolocation) {
      setGpsStatus('GPS unavailable; Guntur officer directory selected');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
          setDetectedZone(`Guntur GPS ${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`);
          fetch('/api/geocode', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ latitude: position.coords.latitude, longitude: position.coords.longitude }),
          })
            .then((response) => response.json())
            .then((result) => {
              if (result.success && result.data.assignment?.officer) {
                setDetectedOfficer(result.data.assignment.officer);
              }
              setGpsStatus('Municipal officer zone detected');
            })
            .catch(() => setGpsStatus('GPS zone detected; Guntur officer selected'));
      },
      () => setGpsStatus('GPS permission unavailable; Guntur officer directory selected'),
      { timeout: 8000 }
    );
  }, [isOpen, isMuni]);

  if (!isOpen) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      (id.trim().toLowerCase() === creds.id.toLowerCase() || id.trim().toLowerCase() === (isMuni ? 'officer' : 'contractor') || id.trim().toLowerCase() === 'admin') &&
      password.trim() === creds.password
    ) {
      setError('');
      onSuccess(targetRole, isMuni ? { ...creds, name: detectedOfficer, detectedZone } : creds);
    } else {
      setError(`Invalid credentials. Please use official municipal ID & password.`);
    }
  };

  const handleAutoFill = () => {
    setId(creds.id);
    setPassword(creds.password);
    setError('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
      <div className="neo-card bg-white max-w-md w-full p-6 border-3 border-ink-900 shadow-brutal-xl space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-ink-900">
          <div className="flex items-center gap-2">
            <div
              className={`w-9 h-9 border-2 border-ink-900 flex items-center justify-center shadow-brutal-sm ${
                isMuni ? 'bg-ink-900 text-white' : 'bg-brutal-amber text-ink-900'
              }`}
            >
              {isMuni ? <Shield className="w-5 h-5" /> : <HardHat className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-black text-ink-900">
                {isMuni ? 'Municipal Officer Login' : 'Contractor Portal Access'}
              </h3>
              <p className="text-xs text-ink-500 font-mono">
                {isMuni ? 'Restricted government triage portal' : 'Authorized road contractor dispatch'}
              </p>
            </div>
          </div>
        </div>

        {/* Security Warning Notice */}
        <div className="bg-amber-50 border-2 border-ink-900 p-2.5 text-xs font-mono flex items-start gap-2">
          <Lock className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" />
          <span className="text-ink-800">
            Public citizen access is restricted. Authorized government officials & registered contractors only.
          </span>
        </div>

        {isMuni && (
          <div className="bg-blue-50 border-2 border-blue-700 p-2.5 text-xs font-mono flex items-center gap-2">
            {gpsStatus === 'Detecting municipal zone...' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Navigation className="w-4 h-4" />}
            <span><strong>{gpsStatus}</strong><br />{detectedOfficer}<br />{detectedZone}</span>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="bg-red-100 border-2 border-red-800 text-red-900 p-2 text-xs font-mono flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-700 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-ink-900 uppercase font-mono mb-1">
              Official Email / User ID
            </label>
            <input
              type="text"
              value={id}
              onChange={(e) => setId(e.target.value)}
              placeholder={isMuni ? 'officer@gunturmunicipal.gov.in' : 'contractor@gunturroadcare.in'}
              className="w-full border-2 border-ink-900 p-2 text-xs font-mono focus:outline-none focus:bg-yellow-50"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-ink-900 uppercase font-mono mb-1">
              Security Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full border-2 border-ink-900 p-2 text-xs font-mono focus:outline-none focus:bg-yellow-50"
              required
            />
          </div>

          {/* Quick Demo Autofill Banner for Judges */}
          <div className="p-2 bg-ink-100 border border-ink-900 flex items-center justify-between text-xs font-mono">
            <span className="text-ink-600">
              Demo Credentials: <strong>{creds.id.split('@')[0]}</strong> / <strong>{creds.password}</strong>
            </span>
            <button
              type="button"
              onClick={handleAutoFill}
              className="text-[10px] bg-white border border-ink-900 px-2 py-0.5 font-bold hover:bg-yellow-200"
            >
              Autofill
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-ink-200">
            <button
              type="button"
              onClick={onCancel}
              className="neo-btn bg-white hover:bg-ink-100 text-ink-900 text-xs py-2 px-3"
            >
              Return to Citizen Portal
            </button>
            <button
              type="submit"
              className={`neo-btn text-xs py-2 px-4 flex items-center gap-1.5 font-bold border-2 border-ink-900 shadow-brutal-sm ${
                isMuni ? 'bg-ink-900 text-white' : 'bg-brutal-amber text-ink-900'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>Authenticate & Enter</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
