import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Eye, Settings, Clock, BarChart2, CheckSquare, Sparkles, Globe, Laptop, Check } from 'lucide-react';
import { PlayerProfile } from '../types';
import { soundFx } from '../utils/audio';
import { detectBrowser } from '../utils/browser';
import { hashPin, isWeakPin, verifyParentPin } from '../utils/storage';

interface ParentModeViewProps {
  profile: PlayerProfile;
  onUpdateLimit: (minutes: number) => void;
  onUpdatePin: (newPin: string) => void;
  onUpdateParentSettings: (settings: {
    allowedBrowsers: string[];
    restrictedBrowserAccess: boolean;
  }) => void;
  onBack: () => void;
}

export const ParentModeView: React.FC<ParentModeViewProps> = ({
  profile,
  onUpdateLimit,
  onUpdatePin,
  onUpdateParentSettings,
  onBack,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<boolean>(false);
  
  // Settings modification state
  const [newPin, setNewPin] = useState<string>('');
  const [limitMinutes, setLimitMinutes] = useState<number>(profile.screenTimeLimitMinutes || 60);
  const [restrictedBrowserAccess, setRestrictedBrowserAccess] = useState<boolean>(
    profile.restrictedBrowserAccess ?? false
  );
  const [allowedBrowsers, setAllowedBrowsers] = useState<string[]>(
    profile.allowedBrowsers || ['Chrome', 'Firefox', 'Safari', 'Edge', 'Opera', 'Other']
  );

  const currentBrowser = detectBrowser();

  const hasConfiguredPin = Boolean(profile.parentPin);

  const checkPin = () => {
    if (!hasConfiguredPin) {
      if (!isWeakPin(pinInput)) {
        soundFx.playCorrect();
        onUpdatePin(hashPin(pinInput));
        setIsAuthenticated(true);
        setPinError(false);
      } else {
        soundFx.playHeartLoss();
        setPinError(true);
        setTimeout(() => setPinError(false), 800);
      }
      return;
    }
    if (verifyParentPin(pinInput, profile.parentPin)) {
      soundFx.playCorrect();
      setIsAuthenticated(true);
      setPinError(false);
    } else {
      soundFx.playHeartLoss();
      setPinError(true);
      setPinInput('');
      setTimeout(() => setPinError(false), 800);
    }
  };

  const handleToggleBrowser = (browser: string) => {
    soundFx.playClick(600);
    if (allowedBrowsers.includes(browser)) {
      // Don't allow deselecting all browsers
      if (allowedBrowsers.length > 1) {
        setAllowedBrowsers(allowedBrowsers.filter(b => b !== browser));
      }
    } else {
      setAllowedBrowsers([...allowedBrowsers, browser]);
    }
  };

  const handleSaveSettings = () => {
    soundFx.playClick(800);
    onUpdateLimit(limitMinutes);
    if (newPin.length === 4) {
      if (isWeakPin(newPin)) {
        alert('Please choose a stronger 4-digit PIN (avoid 1234 or repeated digits).');
        return;
      }
      onUpdatePin(hashPin(newPin));
      setNewPin('');
    }
    onUpdateParentSettings({
      allowedBrowsers,
      restrictedBrowserAccess,
    });
    alert('Parental settings updated successfully!');
  };

  const BROWSERS = ['Chrome', 'Firefox', 'Safari', 'Edge', 'Opera', 'Other'];

  return (
    <div className="w-full max-w-xl mx-auto px-4 py-8 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => {
            soundFx.playClick(500);
            onBack();
          }}
          className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-bold text-sm cursor-pointer"
        >
          ← Main Menu
        </button>
        <span className="text-sm font-black text-rose-400 flex items-center gap-1">
          <Shield className="w-4 h-4" /> Parent Controls
        </span>
      </div>

      <AnimatePresence mode="wait">
        {!isAuthenticated ? (
          /* Lock screen PIN Gate */
          <motion.div
            key="lock"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="p-8 rounded-3xl bg-slate-900 border border-rose-500/20 text-center flex flex-col gap-6 shadow-2xl"
          >
            <div>
              <Shield className="w-12 h-12 mx-auto text-rose-400 animate-pulse" />
              <h3 className="text-xl font-black text-white mt-3">
                {hasConfiguredPin ? 'Parental Verification' : 'Create Parent PIN'}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                {hasConfiguredPin
                  ? 'Enter your 4-digit PIN to access parent controls.'
                  : 'Set a private 4-digit PIN to protect parent controls.'}
              </p>
            </div>

            <div className="flex flex-col gap-4">
              <input
                type="password"
                maxLength={4}
                value={pinInput}
                onChange={e => setPinInput(e.target.value.replace(/\D/g, ''))}
                placeholder="••••"
                className={`w-full max-w-[160px] mx-auto px-4 py-3.5 rounded-2xl bg-black border text-white font-mono font-bold text-center text-3xl focus:outline-none ${
                  pinError ? 'border-rose-500 animate-shake' : 'border-white/10 focus:border-rose-500'
                }`}
              />
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={checkPin}
                className="w-full py-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-sm uppercase tracking-widest cursor-pointer shadow-lg shadow-rose-900/20"
              >
                Access controls
              </motion.button>
            </div>
          </motion.div>
        ) : (
          /* Controls & Stats Dashboard */
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-6"
          >
            {/* Quick Stats Summary */}
            <div className="p-6 rounded-3xl bg-slate-900 border border-white/10 flex flex-col gap-4 shadow-xl">
              <h4 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-1.5">
                <BarChart2 className="w-4 h-4 text-rose-400" /> Student Profile Verification
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-black/40 border border-white/5">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Student Name</span>
                  <p className="text-lg font-black text-white mt-1">{profile.name || 'Not Registered'}</p>
                </div>
                <div className="p-4 rounded-2xl bg-black/40 border border-white/5">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Date of Birth</span>
                  <p className="text-lg font-black text-white mt-1">{profile.dateOfBirth || 'Not Provided'}</p>
                </div>
                <div className="p-4 rounded-2xl bg-black/40 border border-white/5">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Level Reached</span>
                  <p className="text-lg font-black text-white mt-1">Level {profile.level}</p>
                </div>
                <div className="p-4 rounded-2xl bg-black/40 border border-white/5">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Current Browser</span>
                  <p className="text-lg font-black text-indigo-400 mt-1 flex items-center gap-1.5">
                    <Laptop className="w-4 h-4" /> {currentBrowser}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-black/40 border border-white/5 col-span-2 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Storage Mode</span>
                    <p className="text-sm font-black mt-1 text-emerald-400">
                      🟢 Local Storage Active
                    </p>
                  </div>
                  <span className="text-[10px] bg-white/5 border border-white/10 px-2 py-1 rounded-lg text-slate-400 font-mono">
                    Local
                  </span>
                </div>
              </div>
            </div>

            {/* Browser Controls */}
            <div className="p-6 rounded-3xl bg-slate-900 border border-white/10 flex flex-col gap-5 shadow-xl">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <h4 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-rose-400" /> Browser Restrictions
                </h4>
                <button
                  onClick={() => {
                    soundFx.playClick(600);
                    setRestrictedBrowserAccess(!restrictedBrowserAccess);
                  }}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none ${
                    restrictedBrowserAccess ? 'bg-rose-500' : 'bg-slate-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300 ${
                      restrictedBrowserAccess ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {restrictedBrowserAccess && (
                <div className="flex flex-col gap-3">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Allowed Browsers:</span>
                  <div className="grid grid-cols-2 gap-3">
                    {BROWSERS.map(browser => {
                      const isAllowed = allowedBrowsers.includes(browser);
                      const isCurrent = browser === currentBrowser;
                      return (
                        <button
                          key={browser}
                          onClick={() => handleToggleBrowser(browser)}
                          className={`p-3 rounded-xl border flex items-center justify-between transition-all text-xs font-bold cursor-pointer ${
                            isAllowed
                              ? 'bg-rose-500/10 border-rose-500/40 text-rose-300'
                              : 'bg-white/5 border-white/10 text-slate-400'
                          }`}
                        >
                          <span className="flex items-center gap-1.5">
                            {browser} {isCurrent && <span className="text-[10px] text-indigo-400 font-extrabold">(Active)</span>}
                          </span>
                          {isAllowed && <Check className="w-4 h-4 text-rose-400" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Screen Limit / Controls */}
            <div className="p-6 rounded-3xl bg-slate-900 border border-white/10 flex flex-col gap-5 shadow-xl">
              <h4 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-rose-400" /> Practice Limits
              </h4>
              
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 flex justify-between">
                  <span>Daily Screen Time limit: {limitMinutes} minutes</span>
                </label>
                <input
                  type="range"
                  min="15"
                  max="180"
                  step="15"
                  value={limitMinutes}
                  onChange={e => setLimitMinutes(parseInt(e.target.value))}
                  className="w-full accent-rose-500"
                />
              </div>

              {/* Pin setting */}
              <div className="border-t border-white/5 pt-4">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                  Change Parental PIN
                </label>
                <input
                  type="password"
                  maxLength={4}
                  value={newPin}
                  onChange={e => setNewPin(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter new 4-digit PIN"
                  className="w-full px-4 py-3 rounded-xl bg-black border border-white/10 text-white font-mono focus:outline-none focus:border-rose-500"
                />
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSaveSettings}
                className="w-full py-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs uppercase tracking-widest cursor-pointer shadow-lg"
              >
                Apply Constraints
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
export default ParentModeView;
