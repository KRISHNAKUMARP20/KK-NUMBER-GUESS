import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Volume2, VolumeX, Music, Moon, Sun, Globe, RotateCcw, Download, Upload } from 'lucide-react';
import { PlayerProfile } from '../types';
import { soundFx } from '../utils/audio';
import { AppLanguage, LANGUAGE_LABELS, t } from '../utils/i18n';
import { exportProfileBackup, importProfileBackup } from '../utils/storage';

interface SettingsViewProps {
  profile: PlayerProfile;
  onUpdateSettings: (settings: {
    soundEnabled?: boolean;
    musicEnabled?: boolean;
    darkMode?: boolean;
    language?: AppLanguage;
  }) => void;
  onImportProfile?: (profile: PlayerProfile) => void;
  onResetData: () => void;
  onBack: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  profile,
  onUpdateSettings,
  onImportProfile,
  onResetData,
  onBack,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [backupMsg, setBackupMsg] = useState<string | null>(null);

  const handleExportBackup = () => {
    soundFx.playClick(650);
    const json = exportProfileBackup(profile);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kk-mindforge-backup-${(profile.name || 'player').toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg('Backup file exported!');
    setTimeout(() => setBackupMsg(null), 2500);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onImportProfile) return;
    try {
      const text = await file.text();
      const restored = importProfileBackup(text);
      if (!restored) {
        setBackupMsg('Invalid or corrupted backup file.');
        return;
      }
      soundFx.playCorrect();
      onImportProfile(restored);
      setBackupMsg('Progress restored from backup!');
    } catch {
      setBackupMsg('Failed to read backup file.');
    } finally {
      e.target.value = '';
      setTimeout(() => setBackupMsg(null), 3000);
    }
  };

  const toggleSound = () => {
    const nextVal = !profile.soundEnabled;
    onUpdateSettings({ soundEnabled: nextVal });
    soundFx.configure(nextVal, 0.8, profile.musicEnabled, 0.4);
    if (nextVal) soundFx.playClick(600);
  };

  const toggleMusic = () => {
    const nextVal = !profile.musicEnabled;
    onUpdateSettings({ musicEnabled: nextVal });
    soundFx.configure(profile.soundEnabled, 0.8, nextVal, 0.4);
    if (nextVal) {
      soundFx.startAmbientBgm();
    } else {
      soundFx.stopAmbientBgm();
    }
  };

  const toggleDark = () => {
    onUpdateSettings({ darkMode: !profile.darkMode });
    soundFx.playClick(500);
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const lang = e.target.value as AppLanguage;
    onUpdateSettings({ language: lang });
    soundFx.playClick(500);
  };

  const lang = profile.language;

  const handleReset = () => {
    if (window.confirm('Are you sure you want to delete all stars, coins, and levels? This cannot be undone.')) {
      onResetData();
      alert('Data reset completed.');
    }
  };

  return (
    <div className="w-full max-w-md mx-auto px-4 py-8 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => {
            soundFx.playClick(500);
            onBack();
          }}
          className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-bold text-sm cursor-pointer"
        >
          ← {t(lang, 'dashboard')}
        </button>
        <h2 className="text-xl font-black text-white">⚙️ {t(lang, 'appSettings')}</h2>
      </div>

      <div className="p-6 rounded-3xl bg-slate-900 border border-white/10 flex flex-col gap-5 shadow-xl">
        {/* Sound FX */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-white">{t(lang, 'soundEffects')}</h3>
            <p className="text-xs text-slate-400 mt-0.5">{t(lang, 'soundDesc')}</p>
          </div>
          <button
            onClick={toggleSound}
            className={`p-3 rounded-xl border transition-all cursor-pointer ${
              profile.soundEnabled ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300' : 'bg-white/5 border-white/10 text-slate-400'
            }`}
          >
            {profile.soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
        </div>

        {/* Music */}
        <div className="flex items-center justify-between border-t border-white/5 pt-4">
          <div>
            <h3 className="text-sm font-extrabold text-white">{t(lang, 'ambientMusic')}</h3>
            <p className="text-xs text-slate-400 mt-0.5">{t(lang, 'musicDesc')}</p>
          </div>
          <button
            onClick={toggleMusic}
            className={`p-3 rounded-xl border transition-all cursor-pointer ${
              profile.musicEnabled ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300' : 'bg-white/5 border-white/10 text-slate-400'
            }`}
          >
            <Music className="w-5 h-5" />
          </button>
        </div>

        {/* Theme mode */}
        <div className="flex items-center justify-between border-t border-white/5 pt-4">
          <div>
            <h3 className="text-sm font-extrabold text-white">{t(lang, 'interfaceStyling')}</h3>
            <p className="text-xs text-slate-400 mt-0.5">{t(lang, 'themeDesc')}</p>
          </div>
          <button
            onClick={toggleDark}
            className="p-3 rounded-xl border bg-white/5 border-white/10 text-slate-300 hover:text-white transition cursor-pointer"
          >
            {profile.darkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </button>
        </div>

        {/* Language select */}
        <div className="flex items-center justify-between border-t border-white/5 pt-4 gap-3">
          <div>
            <h3 className="text-sm font-extrabold text-white">{t(lang, 'appLanguage')}</h3>
            <p className="text-xs text-slate-400 mt-0.5">{t(lang, 'langDesc')}</p>
          </div>
          <div className="flex items-center gap-1.5 bg-black/40 border border-white/10 px-3 py-1.5 rounded-xl text-xs font-bold text-white shrink-0">
            <Globe className="w-4 h-4 text-slate-400" />
            <select
              value={profile.language}
              onChange={handleLanguageChange}
              className="bg-transparent border-none text-white focus:outline-none cursor-pointer"
            >
              {(Object.keys(LANGUAGE_LABELS) as AppLanguage[]).map(code => (
                <option key={code} value={code} className="bg-slate-900">
                  {LANGUAGE_LABELS[code]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Backup & Restore */}
        <div className="border-t border-white/5 pt-4 flex flex-col gap-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleExportBackup}
              className="py-3 px-3 rounded-xl border border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition"
            >
              <Download className="w-3.5 h-3.5" /> Export Backup
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="py-3 px-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition"
            >
              <Upload className="w-3.5 h-3.5" /> Restore Backup
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
          {backupMsg && (
            <p className="text-xs font-bold text-center text-cyan-300">{backupMsg}</p>
          )}
        </div>

        {/* Data Reset */}
        <div className="border-t border-white/5 pt-4">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleReset}
            className="w-full py-3.5 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 font-extrabold text-xs uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <RotateCcw className="w-4 h-4" /> {t(lang, 'resetProgress')}
          </motion.button>
        </div>
      </div>
    </div>
  );
};
export default SettingsView;
