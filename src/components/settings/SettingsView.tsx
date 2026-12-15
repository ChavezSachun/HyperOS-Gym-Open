import { BackupControls } from './BackupControls';
import { version as appVersion } from '../../../package.json';
import projectLicense from '../../../LICENSE?raw';
import thirdPartyNotices from '../../../THIRD_PARTY_NOTICES.txt?raw';
import React, { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { 
  Settings, 
  User, 
  Volume2, 
  VolumeX, 
  Vibrate, 
  RotateCcw, 
  Trash2, 
  ShieldCheck, 
  Sparkles, 
  Check, 
  Scale, 
  Clock, 
  Eye,
  Maximize2
} from 'lucide-react';
import type { UserProfile, UnitSystem, UserGender, ExperienceLevel, ThemeId, ComplexityMode, LayoutMode } from '../../types';
import { 
  db, 
  resetDatabaseToDefaults,
  getStorageQuotaInfo,
  techniquePhotos,
  techniqueVideos,
  ensurePersistentStorage,
  type StorageQuotaDiagnostics
} from '../../db';
import { soundFx } from '../../utils/audio';
import { ThemeComplexitySelector } from './ThemeComplexitySelector';
import { OfflineMediaSettings } from './OfflineMediaSettings';
import { applyAppTheme } from '../../utils/theme';
import { applyImmersiveFullscreen, isAndroidNativeEnv, syncNativeSafeInsets } from '../../utils/fullscreen';

interface SettingsViewProps {
  userProfile: UserProfile | null;
  onProfileUpdated: (profile: UserProfile) => void;
  onTriggerTransition?: (theme: ThemeId, layout: LayoutMode, complexity: ComplexityMode) => void;
}

const SETTINGS_TABS = [
  { id: 'profile', label: 'Perfil' },
  { id: 'display', label: 'Pantalla' },
  { id: 'training', label: 'Entreno' },
  { id: 'data', label: 'Datos' }
] as const;

type SettingsTab = typeof SETTINGS_TABS[number]['id'];

function formatStorage(bytes?: number): string {
  if (bytes === undefined) return 'Sin estimación';
  const gibibyte = 1024 ** 3;
  const scale = bytes >= gibibyte ? gibibyte : 1024 ** 2;
  const value = (bytes / scale).toLocaleString('es', { maximumFractionDigits: 2 });
  return `${value} ${scale === gibibyte ? 'GiB' : 'MiB'}`;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  userProfile,
  onProfileUpdated,
  onTriggerTransition
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');

  // Estado del Perfil
  const [name, setName] = useState(userProfile?.name || 'Atleta');
  const [gender, setGender] = useState<UserGender>(userProfile?.gender || 'male');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>(userProfile?.experienceLevel || 'intermediate');
  const [unit, setUnit] = useState<UnitSystem>(userProfile?.unit || 'kg');
  const [theme, setTheme] = useState<ThemeId>(userProfile?.theme || 'emerald');
  const [complexityMode, setComplexityMode] = useState<ComplexityMode>(userProfile?.complexityMode || 'normal');
  const [layoutMode, setLayoutMode] = useState<LayoutMode>(userProfile?.layoutMode || 'ergonomic_deck');
  const [immersiveMode, setImmersiveMode] = useState<boolean>(Boolean(userProfile?.immersiveMode));

  // Estado de Configuraciones de App
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [autoPlayHover, setAutoPlayHover] = useState(true);
  const [animationSpeedMs, setAnimationSpeedMs] = useState(650);
  const [defaultRestCompoundSec, setDefaultRestCompoundSec] = useState(120);
  const [defaultRestAccessorySec, setDefaultRestAccessorySec] = useState(90);
  const [oneRmFormula, setOneRmFormula] = useState<'brzycki' | 'epley' | 'lombardi'>('brzycki');
  const [weightIncrement, setWeightIncrement] = useState(2.5);

  const [savedSuccess, setSavedSuccess] = useState(false);

  // Diagnóstico de Capacidad Móvil & Caché Offline
  const [storageInfo, setStorageInfo] = useState<StorageQuotaDiagnostics | null>(null);
  const techniqueMediaUsage = useLiveQuery(async () => {
    const [photos, videos] = await Promise.all([techniquePhotos.toArray(), techniqueVideos.toArray()]);
    return {
      photos: photos.length,
      videos: videos.length,
      bytes: [...photos, ...videos].reduce((total, entry) => total + entry.file.size, 0)
    };
  }, []);

  // Cargar configuraciones guardadas
  useEffect(() => {
    async function loadSettings() {
      try {
        const quota = await getStorageQuotaInfo();
        setStorageInfo(quota);

        const soundSetting = await db.settings.get('sound_enabled');
        if (soundSetting) setSoundEnabled(soundSetting.value);

        const vibSetting = await db.settings.get('vibration_enabled');
        if (vibSetting) setVibrationEnabled(vibSetting.value);

        const hoverSetting = await db.settings.get('autoplay_hover');
        if (hoverSetting) setAutoPlayHover(hoverSetting.value);

        const speedSetting = await db.settings.get('animation_speed_ms');
        if (speedSetting) setAnimationSpeedMs(speedSetting.value);

        const restCompSetting = await db.settings.get('default_rest_compound');
        if (restCompSetting) setDefaultRestCompoundSec(restCompSetting.value);

        const restAccSetting = await db.settings.get('default_rest_accessory');
        if (restAccSetting) setDefaultRestAccessorySec(restAccSetting.value);

        const oneRmSetting = await db.settings.get('onerm_formula');
        if (oneRmSetting) setOneRmFormula(oneRmSetting.value);

        const weightIncSetting = await db.settings.get('weight_increment');
        if (weightIncSetting) setWeightIncrement(weightIncSetting.value);

        const themeSetting = await db.settings.get('app_theme');
        if (themeSetting) {
          setTheme(themeSetting.value);
          applyAppTheme(themeSetting.value);
        }

        const compSetting = await db.settings.get('complexity_mode');
        if (compSetting) setComplexityMode(compSetting.value);

        const layoutSetting = await db.settings.get('layout_mode');
        if (layoutSetting) setLayoutMode(layoutSetting.value);

        const immersiveSetting = await db.settings.get('immersive_mode');
        if (immersiveSetting !== undefined) {
          setImmersiveMode(Boolean(immersiveSetting.value));
        } else if (userProfile?.immersiveMode !== undefined) {
          setImmersiveMode(Boolean(userProfile.immersiveMode));
        }
      } catch (err) {
        console.error('Error al cargar ajustes:', err);
      }
    }
    loadSettings();
  }, []);

  const handleSaveProfileAndSettings = async () => {
    try {
      const updatedProfile: UserProfile = {
        id: userProfile?.id || 'default_user',
        name: name.trim() || 'Atleta',
        gender,
        experienceLevel,
        unit,
        theme,
        complexityMode,
        layoutMode,
        immersiveMode,
        createdAt: userProfile?.createdAt || Date.now()
      };

      await db.profile.put(updatedProfile);
      onProfileUpdated(updatedProfile);
      applyAppTheme(theme);
      applyImmersiveFullscreen(immersiveMode);

      if (onTriggerTransition) {
        onTriggerTransition(theme, layoutMode, complexityMode);
      }

      // Guardar ajustes en IndexedDB
      await db.settings.bulkPut([
        { key: 'sound_enabled', value: soundEnabled },
        { key: 'vibration_enabled', value: vibrationEnabled },
        { key: 'autoplay_hover', value: autoPlayHover },
        { key: 'animation_speed_ms', value: animationSpeedMs },
        { key: 'default_rest_compound', value: defaultRestCompoundSec },
        { key: 'default_rest_accessory', value: defaultRestAccessorySec },
        { key: 'onerm_formula', value: oneRmFormula },
        { key: 'weight_increment', value: weightIncrement },
        { key: 'unit_system', value: unit },
        { key: 'app_theme', value: theme },
        { key: 'complexity_mode', value: complexityMode },
        { key: 'layout_mode', value: layoutMode },
        { key: 'immersive_mode', value: immersiveMode }
      ]);

      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      console.error('Error al guardar ajustes:', err);
      alert('Error al guardar las configuraciones en la base de datos.');
    }
  };


  const handleTestSound = () => {
    if (soundEnabled) {
      soundFx.playTimerComplete();
    }
    if (vibrationEnabled && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate([100, 50, 100]);
    }
  };

  const handleToggleImmersiveMode = async () => {
    const nextValue = !immersiveMode;
    setImmersiveMode(nextValue);
    applyImmersiveFullscreen(nextValue);
    setTimeout(() => syncNativeSafeInsets(), 120);

    try {
      const updatedProfile: UserProfile = {
        id: userProfile?.id || 'default_user',
        name: name.trim() || userProfile?.name || 'Atleta',
        gender,
        experienceLevel,
        unit,
        theme,
        complexityMode,
        layoutMode,
        immersiveMode: nextValue,
        createdAt: userProfile?.createdAt || Date.now()
      };
      await db.profile.put(updatedProfile);
      await db.settings.put({ key: 'immersive_mode', value: nextValue });
      onProfileUpdated(updatedProfile);
    } catch (err) {
      console.error('Error al alternar modo inmersivo:', err);
    }
  };

  const handleActivatePersistentShield = async () => {
    await ensurePersistentStorage();
    const updated = await getStorageQuotaInfo();
    setStorageInfo(updated);
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      try { await Notification.requestPermission(); } catch {}
    }
  };

  const handleResetCatalog = async () => {
    if (!confirm('¿Deseas re-sincronizar el catálogo completo de +870 ejercicios? (Tus rutinas y registros personales no se borrarán)')) {
      return;
    }
    try {
      await db.exercises.clear();
      const { INITIAL_EXERCISES } = await import('../../data/exercises');
      await db.exercises.bulkPut(INITIAL_EXERCISES);
      alert('¡Catálogo de 873 ejercicios re-sincronizado con éxito!');
      window.location.reload();
    } catch (err) {
      console.error('Error al re-sincronizar catálogo:', err);
    }
  };

  const handleFullReset = async () => {
    if (!confirm('⚠️ ¿Estás seguro de que deseas borrar TODA la base de datos y reiniciar la aplicación? Esta acción es irreversible.')) {
      return;
    }
    await resetDatabaseToDefaults();
    window.location.reload();
  };

  return (
    <div className="max-w-3xl mx-auto px-1 sm:px-4 py-2 sm:py-6 animate-fadeIn pb-28 space-y-5 sm:space-y-6 min-w-0">
      
      {/* Encabezado */}
      <div className="flex items-center justify-between gap-2 rounded-3xl border border-zinc-800/80 bg-zinc-900/70 p-3 backdrop-blur-md sm:gap-3 sm:p-5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
            <Settings className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-zinc-100 leading-tight">Ajustes</h1>
          </div>
        </div>

        {activeTab !== 'data' && (
          <button
            type="button"
            onClick={handleSaveProfileAndSettings}
            className="flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-2xl bg-emerald-500 px-3 py-2 text-xs font-extrabold text-zinc-950 shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-400 active:scale-95 sm:px-5"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            <span aria-live="polite">{savedSuccess ? '¡Guardado!' : 'Guardar cambios'}</span>
          </button>
        )}
      </div>

      <div role="tablist" aria-label="Secciones de Ajustes" className="grid min-w-0 grid-cols-4 gap-1 rounded-2xl border border-zinc-800 bg-zinc-900 p-1">
        {SETTINGS_TABS.map(({ id, label }, index) => (
          <button
            key={id}
            id={`settings-tab-${id}`}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            aria-controls={`settings-panel-${id}`}
            tabIndex={activeTab === id ? 0 : -1}
            onClick={() => setActiveTab(id)}
            onKeyDown={event => {
              const last = SETTINGS_TABS.length - 1;
              let next: number;
              switch (event.key) {
                case 'ArrowLeft': next = index === 0 ? last : index - 1; break;
                case 'ArrowRight': next = index === last ? 0 : index + 1; break;
                case 'Home': next = 0; break;
                case 'End': next = last; break;
                default: return;
              }
              event.preventDefault();
              const tab = SETTINGS_TABS[next].id;
              setActiveTab(tab);
              document.getElementById(`settings-tab-${tab}`)?.focus();
            }}
            className={`min-w-0 whitespace-nowrap rounded-xl px-1 py-2.5 text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-emerald-400 ${
              activeTab === id ? 'bg-emerald-500 text-zinc-950' : 'text-zinc-300 hover:bg-zinc-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <section
        id="settings-panel-profile"
        role="tabpanel"
        aria-labelledby="settings-tab-profile"
        hidden={activeTab !== 'profile'}
        className="min-w-0 space-y-4"
      >
        {/* 1. Perfil de Atleta & Silueta Anatómica */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl">
          <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
            <User className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-bold text-zinc-200 uppercase tracking-wider">
              Perfil de Atleta & Modelo Biomecánico
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                Nombre de Atleta
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                Silueta Anatómica SVG
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setGender('male')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                    gender === 'male'
                      ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  ♂ Masculino
                </button>
                <button
                  type="button"
                  onClick={() => setGender('female')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                    gender === 'female'
                      ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  ♀ Femenino
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                Nivel de Experiencia
              </label>
              <select
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500 capitalize"
              >
                <option value="beginner">Principiante (0 - 1 año)</option>
                <option value="intermediate">Intermedio (1 - 3 años)</option>
                <option value="advanced">Avanzado (+3 años)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                Sistema de Unidades
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setUnit('kg')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                    unit === 'kg'
                      ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Kilogramos (kg)
                </button>
                <button
                  type="button"
                  onClick={() => setUnit('lbs')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                    unit === 'lbs'
                      ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Libras (lbs)
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="settings-panel-display"
        role="tabpanel"
        aria-labelledby="settings-tab-display"
        hidden={activeTab !== 'display'}
        className="min-w-0 space-y-4"
      >
        {/* Selector y Previsualizador de Temas, Complejidad y Layouts */}
        <ThemeComplexitySelector
          currentTheme={theme}
          currentComplexity={complexityMode}
          currentLayout={layoutMode}
          onThemeChange={(newTheme) => {
            setTheme(newTheme);
            applyAppTheme(newTheme);
          }}
          onComplexityChange={(newMode) => {
            setComplexityMode(newMode);
          }}
          onLayoutChange={(newLayout) => {
            setLayoutMode(newLayout);
          }}
          onApplyChanges={async (newTheme, newLayout, newComplexity) => {
            setTheme(newTheme);
            setLayoutMode(newLayout);
            setComplexityMode(newComplexity);
            const updatedProfile: UserProfile = {
              id: userProfile?.id || 'default_user',
              name: name.trim() || 'Atleta',
              gender,
              experienceLevel,
              unit,
              theme: newTheme,
              complexityMode: newComplexity,
              layoutMode: newLayout,
              immersiveMode,
              createdAt: userProfile?.createdAt || Date.now()
            };

            try {
              await db.profile.put(updatedProfile);
              await db.settings.bulkPut([
                { key: 'app_theme', value: newTheme },
                { key: 'layout_mode', value: newLayout },
                { key: 'complexity_mode', value: newComplexity }
              ]);
              onProfileUpdated(updatedProfile);
              if (onTriggerTransition) {
                onTriggerTransition(newTheme, newLayout, newComplexity);
              }
            } catch (err) {
              console.error('Error al aplicar cambios:', err);
            }
          }}
        />

        {/* Pantalla Completa Universal & Protección de Cámara / Muesca */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-3xl p-4 sm:p-6 space-y-3 shadow-xl">
          <div className="flex items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <div className={`w-10 h-10 rounded-2xl border flex items-center justify-center shrink-0 transition-colors ${
                immersiveMode
                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
                  : 'bg-zinc-950 border-zinc-800 text-zinc-400'
              }`}>
                <Maximize2 className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-sm font-bold text-zinc-100">
                    Modo Pantalla Completa Inmersiva
                  </h2>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                    {isAndroidNativeEnv() ? 'Android Edge-to-Edge Activo' : 'Safe-Area Universal'}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">
                  Oculta la barra de estado (reloj/batería) y la barra de navegación inferior para entrenar al 100% de pantalla, manteniendo siempre protegido el espacio de la gota de cámara o notch. Desliza desde cualquier borde para mostrarlas temporalmente.
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={immersiveMode}
              onClick={handleToggleImmersiveMode}
              className={`relative shrink-0 w-14 h-8 rounded-full border transition-all p-1 ${
                immersiveMode
                  ? 'bg-emerald-500 border-emerald-400 shadow-lg shadow-emerald-500/25'
                  : 'bg-zinc-950 border-zinc-700'
              }`}
              title={immersiveMode ? 'Desactivar pantalla completa inmersiva' : 'Activar pantalla completa inmersiva'}
            >
              <span
                className={`block w-6 h-6 rounded-full transition-transform ${
                  immersiveMode ? 'translate-x-6 bg-zinc-950' : 'translate-x-0 bg-zinc-400'
                }`}
              />
            </button>
          </div>
        </div>

        {/* 3. Catálogo & Animaciones Biomecánicas */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl">
          <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
            <Eye className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-bold text-zinc-200 uppercase tracking-wider">
              Animaciones & Catálogo de +870 Ejercicios
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-3.5 bg-zinc-950 rounded-2xl border border-zinc-800">
              <div>
                <span className="text-xs font-bold text-zinc-200 block">Previsualización al Pasar el Mouse</span>
                <span className="text-[11px] text-zinc-500">Reproduce la animación en bucle continuo al pasar el cursor</span>
              </div>
              <button
                type="button"
                onClick={() => setAutoPlayHover(!autoPlayHover)}
                className={`p-2 rounded-xl border transition-colors ${
                  autoPlayHover
                    ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                }`}
              >
                <Sparkles className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                Velocidad de Animación de Fotogramas
              </label>
              <select
                value={animationSpeedMs}
                onChange={(e) => setAnimationSpeedMs(parseInt(e.target.value))}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500 font-mono"
              >
                <option value="450">Rápida (450 ms)</option>
                <option value="650">Normal (650 ms) - Recomendada</option>
                <option value="900">Detallada / Pausada (900 ms)</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <section
        id="settings-panel-training"
        role="tabpanel"
        aria-labelledby="settings-tab-training"
        hidden={activeTab !== 'training'}
        className="min-w-0 space-y-4"
      >
        {/* 2. Temporizador de Descanso & Sonidos */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-bold text-zinc-200 uppercase tracking-wider">
                Temporizador de Descanso & Alertas
              </h2>
            </div>

            <button
              type="button"
              onClick={handleTestSound}
              className="flex items-center gap-1 text-xs font-bold text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 px-3 py-1 rounded-xl border border-emerald-500/30 transition-colors"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Probar Alerta</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-3.5 bg-zinc-950 rounded-2xl border border-zinc-800">
              <div>
                <span className="text-xs font-bold text-zinc-200 block">Sonido de Cuenta Regresiva</span>
                <span className="text-[11px] text-zinc-500">Pitidos auditivos en los últimos 3 segundos</span>
              </div>
              <button
                type="button"
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={`p-2 rounded-xl border transition-colors ${
                  soundEnabled
                    ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                }`}
              >
                {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex items-center justify-between p-3.5 bg-zinc-950 rounded-2xl border border-zinc-800">
              <div>
                <span className="text-xs font-bold text-zinc-200 block">Vibración Háptica</span>
                <span className="text-[11px] text-zinc-500">Vibrar teléfono móvil al completar el descanso</span>
              </div>
              <button
                type="button"
                onClick={() => setVibrationEnabled(!vibrationEnabled)}
                className={`p-2 rounded-xl border transition-colors ${
                  vibrationEnabled
                    ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                }`}
              >
                <Vibrate className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                Descanso para Ejercicios Compuestos
              </label>
              <select
                value={defaultRestCompoundSec}
                onChange={(e) => setDefaultRestCompoundSec(parseInt(e.target.value))}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500 font-mono"
              >
                <option value="90">90 segundos (1.5 min)</option>
                <option value="120">120 segundos (2.0 min) - Sugerido</option>
                <option value="150">150 segundos (2.5 min)</option>
                <option value="180">180 segundos (3.0 min)</option>
                <option value="240">240 segundos (4.0 min)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                Descanso para Ejercicios Accesorios / Aislamiento
              </label>
              <select
                value={defaultRestAccessorySec}
                onChange={(e) => setDefaultRestAccessorySec(parseInt(e.target.value))}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500 font-mono"
              >
                <option value="45">45 segundos</option>
                <option value="60">60 segundos (1.0 min)</option>
                <option value="75">75 segundos (1.25 min)</option>
                <option value="90">90 segundos (1.5 min) - Sugerido</option>
                <option value="120">120 segundos (2.0 min)</option>
              </select>
            </div>
          </div>
        </div>

        {/* 4. Cálculos Biomecánicos & Progresión */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl">
          <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
            <Scale className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-bold text-zinc-200 uppercase tracking-wider">
              Cálculo de 1RM & Progresión
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                Fórmula de Estimación de 1RM
              </label>
              <select
                value={oneRmFormula}
                onChange={(e) => setOneRmFormula(e.target.value as any)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500"
              >
                <option value="brzycki">Brzycki (Estándar para repeticiones ≤ 10)</option>
                <option value="epley">Epley (Popular en powerlifting)</option>
                <option value="lombardi">Lombardi</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                Incremento Mínimo de Peso en Barra ({unit})
              </label>
              <select
                value={weightIncrement}
                onChange={(e) => setWeightIncrement(parseFloat(e.target.value))}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500 font-mono"
              >
                <option value="1.0">1.0 {unit}</option>
                <option value="1.25">1.25 {unit} (Discos pequeños)</option>
                <option value="2.5">2.5 {unit} (Estándar)</option>
                <option value="5.0">5.0 {unit}</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <section
        id="settings-panel-data"
        role="tabpanel"
        aria-labelledby="settings-tab-data"
        hidden={activeTab !== 'data'}
        className="min-w-0 space-y-4"
      >
        {/* Almacenamiento y persistencia */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-bold text-zinc-200 uppercase tracking-wider">
                Almacenamiento
              </h2>
            </div>
            {storageInfo && (
              <button
                type="button"
                onClick={handleActivatePersistentShield}
                className={`text-[11px] font-bold px-2.5 py-1 rounded-full border transition-all ${
                  storageInfo.isPersisted
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : 'bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25'
                }`}
              >
                {storageInfo.isPersisted
                  ? '🛡️ Blindaje Anti-Borrado Activo'
                  : '⚡ Activar Blindaje Permanente + Alertas'}
              </button>
            )}
          </div>

          {storageInfo && (
            <div className="bg-zinc-950/90 border border-zinc-800/80 rounded-2xl p-4 space-y-3">
              <dl className="grid grid-cols-2 gap-3 text-xs text-zinc-400">
                <div>
                  <dt>Uso estimado de HyperOS</dt>
                  <dd className="mt-1 font-mono font-bold text-emerald-400">{formatStorage(storageInfo.usageBytes)}</dd>
                </div>
                <div>
                  <dt>Cuota total estimada</dt>
                  <dd className="mt-1 font-mono font-bold text-zinc-200">{formatStorage(storageInfo.quotaBytes)}</dd>
                </div>
                {storageInfo.cacheStorageBytes !== undefined && (
                  <div className="col-span-2">
                    <dt>Cachés web de HyperOS</dt>
                    <dd className="mt-1 font-mono text-zinc-200">{formatStorage(storageInfo.cacheStorageBytes)}</dd>
                  </div>
                )}
              </dl>
              <p className="text-xs text-zinc-400">Son estimaciones del navegador para esta app. El espacio libre del teléfono se consulta en los ajustes de Android.</p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-center">
                <div className="bg-zinc-900/70 border border-zinc-800/60 rounded-xl p-2">
                  <div className="text-[10px] text-zinc-500 uppercase font-bold">Entrenamientos</div>
                  <div className="text-sm font-mono font-extrabold text-zinc-100">{storageInfo.counts.sessions}</div>
                </div>
                <div className="bg-zinc-900/70 border border-zinc-800/60 rounded-xl p-2">
                  <div className="text-[10px] text-zinc-500 uppercase font-bold">Rutinas</div>
                  <div className="text-sm font-mono font-extrabold text-zinc-100">{storageInfo.counts.routines}</div>
                </div>
                <div className="bg-zinc-900/70 border border-zinc-800/60 rounded-xl p-2">
                  <div className="text-[10px] text-zinc-500 uppercase font-bold">Medidas Corporales</div>
                  <div className="text-sm font-mono font-extrabold text-zinc-100">{storageInfo.counts.measurements}</div>
                </div>
                <div className="bg-zinc-900/70 border border-zinc-800/60 rounded-xl p-2">
                  <div className="text-[10px] text-zinc-500 uppercase font-bold">Ejercicios del catálogo</div>
                  <div className="text-sm font-mono font-extrabold text-emerald-400">{storageInfo.counts.exercises}</div>
                </div>
              </div>
            </div>
          )}

        </div>

        <OfflineMediaSettings onStorageChanged={async () => setStorageInfo(await getStorageQuotaInfo())} />

        <section className="space-y-2 rounded-3xl border border-zinc-800 bg-zinc-900/80 p-4 sm:p-6">
          <h2 className="text-sm font-bold text-zinc-200">Referencias personales</h2>
          {techniqueMediaUsage && (
            <p className="text-xs text-zinc-300">{techniqueMediaUsage.photos} {techniqueMediaUsage.photos === 1 ? 'imagen' : 'imágenes'} · {techniqueMediaUsage.videos} {techniqueMediaUsage.videos === 1 ? 'video' : 'videos'} · {formatStorage(techniqueMediaUsage.bytes)}</p>
          )}
          <p className="text-xs text-zinc-400">Administra tus imágenes y videos desde la ficha de cada ejercicio.</p>
        </section>

        <section className="space-y-4 rounded-3xl border border-zinc-800 bg-zinc-900/80 p-4 shadow-xl sm:p-6">
          <h2 className="border-b border-zinc-800 pb-3 text-sm font-bold text-zinc-200">Copias de seguridad</h2>

          <BackupControls onRestored={() => window.location.reload()} />
        </section>

        <section className="space-y-4 rounded-3xl border border-zinc-800 bg-zinc-900/80 p-4 shadow-xl sm:p-6">
          <h2 className="border-b border-zinc-800 pb-3 text-sm font-bold text-zinc-200">Mantenimiento</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={async () => {
                try {
                  const { seed3MonthsHistoricalData } = await import('../../data/demoDataGenerator');
                  const res = await seed3MonthsHistoricalData();
                  alert(`¡Historial de 3 meses generado con éxito! Se cargaron ${res.sessionsCount} sesiones de entrenamiento y ${res.measurementsCount} registros corporales con sobrecarga progresiva.`);
                  window.location.reload();
                } catch (err) {
                  console.error(err);
                  alert('Error al generar el historial de demostración.');
                }
              }}
              className="flex items-center justify-center gap-2 p-3.5 bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-500/40 rounded-2xl text-xs font-extrabold text-emerald-300 transition-all shadow-sm"
            >
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>⚡ Cargar Historial Demo (3 Meses / 48 Sesiones)</span>
            </button>

            <button
              type="button"
              onClick={handleResetCatalog}
              className="flex items-center justify-center gap-2 p-3.5 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded-2xl text-xs font-bold text-amber-400 transition-all shadow-sm"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Re-sincronizar Catálogo Oficial (+870)</span>
            </button>
          </div>
        </section>

        <section className="space-y-3 rounded-3xl border border-rose-500/30 bg-zinc-900/80 p-4 sm:p-6">
          <h2 className="text-sm font-bold text-zinc-200">Restablecer la aplicación</h2>
          <p className="text-xs text-zinc-400">Esta acción borra los datos locales y vuelve a la configuración inicial.</p>
          <button
            type="button"
            onClick={handleFullReset}
            className="flex items-center justify-center gap-2 p-3.5 bg-rose-950/20 hover:bg-rose-950/40 border border-rose-500/30 rounded-2xl text-xs font-bold text-rose-400 transition-all shadow-sm"
          >
            <Trash2 className="w-4 h-4" />
            <span>Reiniciar Toda la Aplicación</span>
          </button>
        </section>

        {/* 6. Información del Software & Licencia Libre */}
        <div className="bg-zinc-950/60 border border-zinc-900 rounded-3xl p-5 text-center text-xs text-zinc-500 space-y-1">
          <p className="font-bold text-zinc-400">HyperOS Gym · v{appVersion}</p>
          <p>Los datos de entrenamiento se guardan en este dispositivo.</p>
          <details className="text-left text-zinc-300">
            <summary className="cursor-pointer py-2 font-semibold">Licencias y créditos</summary>
            <p>El código propio de HyperOS Gym se distribuye bajo la licencia MIT. El mapa anatómico adapta MuscleMap, de Melih Colpan. El catálogo cita free-exercise-db y exercises-dataset. Esta edición se distribuye sin las fotos de referencia de esos catálogos.</p>
            <details className="mt-2">
              <summary className="cursor-pointer py-2">Licencia de HyperOS Gym</summary>
              <pre className="whitespace-pre-wrap break-words text-xs">{projectLicense}</pre>
            </details>
            <details>
              <summary className="cursor-pointer py-2">Avisos completos de terceros</summary>
              <pre className="whitespace-pre-wrap break-words text-xs">{thirdPartyNotices}</pre>
            </details>
          </details>
        </div>
      </section>
    </div>
  );
};
