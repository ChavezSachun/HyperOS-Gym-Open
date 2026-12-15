import React, { useState } from 'react';
import { User, X, Check, ShieldCheck } from 'lucide-react';
import type { UserProfile, UserGender, ExperienceLevel, UnitSystem } from '../../types';
import { db } from '../../db';

interface ProfileSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile | null;
  onProfileUpdated: (updated: UserProfile) => void;
}

export const ProfileSettingsModal: React.FC<ProfileSettingsModalProps> = ({
  isOpen,
  onClose,
  profile,
  onProfileUpdated
}) => {
  const [name, setName] = useState(profile?.name || '');
  const [gender, setGender] = useState<UserGender>(profile?.gender || 'male');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>(profile?.experienceLevel || 'intermediate');
  const [unit, setUnit] = useState<UnitSystem>(profile?.unit || 'kg');

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated: UserProfile = {
      ...profile,
      id: profile?.id || 'local-user',
      name: name.trim() || (gender === 'male' ? 'Atleta' : 'Atleta'),
      gender,
      experienceLevel,
      unit,
      createdAt: profile?.createdAt || Date.now()
    };

    try {
      await db.profile.put(updated);
      onProfileUpdated(updated);
      onClose();
    } catch (err) {
      console.error('Error al actualizar perfil:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-5 overflow-hidden">
        
        {/* Cabecera */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-bold text-zinc-100">Perfil de Atleta & Anatomía</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-zinc-300">Nombre o Alias:</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full mt-1 bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-zinc-300">Morfología Anatómica Base:</label>
            <p className="text-[10px] text-zinc-500 mb-1.5">Define el mapa de músculos en toda la app</p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setGender('male')}
                className={`p-2.5 rounded-xl border flex items-center justify-center gap-2 transition-all font-bold text-xs ${
                  gender === 'male'
                    ? 'bg-emerald-950/40 border-emerald-500 text-emerald-300'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                }`}
              >
                <span>♂</span> Masculino
              </button>

              <button
                type="button"
                onClick={() => setGender('female')}
                className={`p-2.5 rounded-xl border flex items-center justify-center gap-2 transition-all font-bold text-xs ${
                  gender === 'female'
                    ? 'bg-emerald-950/40 border-emerald-500 text-emerald-300'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                }`}
              >
                <span>♀</span> Femenino
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-zinc-300">Nivel de Experiencia:</label>
            <div className="grid grid-cols-3 gap-2 mt-1">
              {(['beginner', 'intermediate', 'advanced'] as ExperienceLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setExperienceLevel(lvl)}
                  className={`py-1.5 rounded-xl text-xs font-semibold border capitalize transition-all ${
                    experienceLevel === lvl
                      ? 'bg-zinc-100 text-zinc-950 border-zinc-100 font-bold'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                  }`}
                >
                  {lvl === 'beginner' ? 'Principiante' : lvl === 'intermediate' ? 'Intermedio' : 'Avanzado'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-zinc-300">Unidad de Carga:</label>
            <div className="grid grid-cols-2 gap-2.5 mt-1">
              <button
                type="button"
                onClick={() => setUnit('kg')}
                className={`py-1.5 rounded-xl text-xs font-mono font-bold border transition-all ${
                  unit === 'kg'
                    ? 'bg-emerald-500 text-zinc-950 border-emerald-500'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                }`}
              >
                Kilogramos (kg)
              </button>
              <button
                type="button"
                onClick={() => setUnit('lbs')}
                className={`py-1.5 rounded-xl text-xs font-mono font-bold border transition-all ${
                  unit === 'lbs'
                    ? 'bg-emerald-500 text-zinc-950 border-emerald-500'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                }`}
              >
                Libras (lbs)
              </button>
            </div>
          </div>

          <div className="pt-1 flex items-center gap-1.5 text-[11px] text-zinc-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Perfil 100% privado en IndexedDB sin envío a la nube.</span>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-md transition-all"
            >
              <Check className="w-4 h-4" /> Guardar Cambios
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
