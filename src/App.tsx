import { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { 
  Layers, 
  Activity, 
  TrendingUp, 
  Play, 
  WifiOff,
  Settings
} from 'lucide-react';
import { db, initializeDatabase } from './db';
import type { WorkoutSession, UserProfile, LayoutMode, ThemeId, ComplexityMode } from './types';
import { RoutinesView } from './components/routines/RoutinesView';
import { LiveWorkoutView } from './components/workout/LiveWorkoutView';
import { AnatomyExplorerView } from './components/anatomy/AnatomyExplorerView';
import { AnalyticsView } from './components/analytics/AnalyticsView';
import { SettingsView } from './components/settings/SettingsView';
import { OnboardingModal } from './components/profile/OnboardingModal';
import { ProfileSettingsModal } from './components/profile/ProfileSettingsModal';
import { ThemeTransitionOverlay } from './components/ui/ThemeTransitionOverlay';
import { Logo } from './components/ui/Logo';
import { applyAppTheme, getSavedTheme, getSavedLayout, saveLayoutToStorage } from './utils/theme';
import { syncNativeSafeInsets, applyImmersiveFullscreen } from './utils/fullscreen';

export function App() {
  const [activeTab, setActiveTab] = useState<'routines' | 'live' | 'anatomy' | 'analytics' | 'settings'>('routines');
  const [activeSession, setActiveSession] = useState<WorkoutSession | null>(null);
  const [unit, setUnit] = useState<'kg' | 'lbs'>('kg');
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // Estados de Personalización Reactiva
  const [currentTheme, setCurrentTheme] = useState<ThemeId>(() => getSavedTheme());
  const [currentLayout, setCurrentLayout] = useState<LayoutMode>(() => getSavedLayout());
  const [currentComplexity, setCurrentComplexity] = useState<ComplexityMode>('normal');
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Inicializar IndexedDB en primer arranque, aplicar tema y sincronizar Safe Areas
  useEffect(() => {
    initializeDatabase();
    applyAppTheme(currentTheme);
    syncNativeSafeInsets();

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    const handleViewportChange = () => syncNativeSafeInsets();

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('orientationchange', handleViewportChange);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('orientationchange', handleViewportChange);
    };
  }, []);

  // Consultas reactivas en tiempo real desde IndexedDB Dexie
  const exercises = useLiveQuery(() => db.exercises.toArray()) || [];
  const routines = useLiveQuery(() => db.routines.toArray()) || [];
  const sessions = useLiveQuery(() => db.sessions.toArray()) || [];
  const measurements = useLiveQuery(() => db.measurements.toArray()) || [];
  const profileList = useLiveQuery(() => db.profile.toArray());

  const userProfile: UserProfile | null = profileList && profileList.length > 0 ? profileList[0] : null;
  const userGender = userProfile?.gender || 'male';
  const showOnboarding = profileList !== undefined && profileList.length === 0;
  const isLiveWorkoutActive = activeTab === 'live' && Boolean(activeSession);

  // Sincronizar unidad, tema y layout cuando carga el perfil
  useEffect(() => {
    if (userProfile?.unit) {
      setUnit(userProfile.unit);
    }
    if (userProfile?.theme && userProfile.theme !== currentTheme) {
      setCurrentTheme(userProfile.theme);
      applyAppTheme(userProfile.theme);
    }
    if (userProfile?.layoutMode && userProfile.layoutMode !== currentLayout) {
      setCurrentLayout(userProfile.layoutMode);
      saveLayoutToStorage(userProfile.layoutMode);
    }
    if (userProfile?.complexityMode && userProfile.complexityMode !== currentComplexity) {
      setCurrentComplexity(userProfile.complexityMode);
    }
  }, [userProfile?.unit, userProfile?.theme, userProfile?.layoutMode, userProfile?.complexityMode]);

  // Sincronizar Modo Pantalla Completa Inmersiva cuando cambia el perfil
  useEffect(() => {
    if (userProfile) {
      applyImmersiveFullscreen(Boolean(userProfile.immersiveMode));
    }
  }, [userProfile?.immersiveMode]);

  // Restaurar sesión activa persistida si existe
  useEffect(() => {
    const checkActiveSession = async () => {
      const active = await db.sessions.where('status').equals('active').first();
      if (active) {
        setActiveSession(active);
      }
    };
    checkActiveSession();
  }, [sessions]);

  // Manejar transición suave de tema y layout
  const handleTriggerTransition = (newTheme: ThemeId, newLayout: LayoutMode, newComplexity: ComplexityMode) => {
    setIsTransitioning(true);
    setCurrentTheme(newTheme);
    setCurrentLayout(newLayout);
    setCurrentComplexity(newComplexity);
    applyAppTheme(newTheme);
    saveLayoutToStorage(newLayout);
  };

  // Iniciar nueva sesión de entrenamiento
  const handleStartSession = async (session: WorkoutSession) => {
    const sessionToOpen = await db.transaction('rw', db.sessions, async () => {
      const existing = await db.sessions.where('status').equals('active').first();
      if (existing) return existing;
      await db.sessions.put(session);
      return session;
    });
    setActiveSession(sessionToOpen);
    setActiveTab('live');
  };

  // Finalizar sesión de entrenamiento
  const handleFinishWorkout = async (completedSession: WorkoutSession) => {
    await db.sessions.put(completedSession);
    setActiveSession(null);
    setActiveTab('analytics');
  };

  // Descartar sesión en vivo
  const handleCancelWorkout = async () => {
    if (activeSession) {
      const confirmed = window.confirm('¿Estás seguro de descartar la sesión actual? Las series no guardadas se perderán.');
      if (confirmed) {
        await db.sessions.delete(activeSession.id);
        setActiveSession(null);
        setActiveTab('routines');
      }
    }
  };

  const userLayout: LayoutMode = currentLayout;

  return (
    <div className={`min-h-[100dvh] bg-zinc-950 text-zinc-100 flex ${
      userLayout === 'pro_sidebar' ? 'md:flex-row flex-col' : 'flex-col'
    } selection:bg-emerald-500/30 selection:text-emerald-300`}>
      
      {/* Pantalla de Transición y Carga Fluida de Personalización */}
      <ThemeTransitionOverlay
        isOpen={isTransitioning}
        theme={currentTheme}
        layout={currentLayout}
        complexity={currentComplexity}
        onComplete={() => setIsTransitioning(false)}
      />

      {/* Modal de Onboarding Inicial si es la primera vez */}
      <OnboardingModal
        isOpen={showOnboarding}
        onProfileCreated={() => {}}
      />

      {/* Modal de Ajustes de Perfil */}
      <ProfileSettingsModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        profile={userProfile}
        onProfileUpdated={() => {}}
      />

      {/* BARRA LATERAL (PRO SIDEBAR) - Visible en pantallas md+ cuando pro_sidebar está activo */}
      {userLayout === 'pro_sidebar' && (
        <aside className="hidden md:flex flex-col justify-between w-64 bg-zinc-950/95 border-r border-zinc-900 pt-[calc(1rem+var(--safe-top))] pb-[calc(1rem+var(--safe-bottom))] pl-[calc(1rem+var(--safe-left))] pr-4 sticky top-0 h-[100dvh] z-40 backdrop-blur-xl">
          <div className="space-y-6">
            {/* Logo de Marca Elegante */}
            <div className="px-1 py-1">
              <Logo size="md" />
            </div>

            {/* Navegación Vertical */}
            <nav className="space-y-1">
              {[
                { id: 'routines', label: 'Rutinas & Días', icon: Layers },
                { id: 'live', label: 'Entrenamiento en Vivo', icon: Play, badge: activeSession ? 'Activo' : undefined },
                { id: 'anatomy', label: 'Anatomía & Músculos', icon: Activity },
                { id: 'analytics', label: 'Métricas & Récords', icon: TrendingUp },
                { id: 'settings', label: 'Configuración & Temas', icon: Settings },
              ].map(item => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id as any)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 shadow-md'
                        : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="text-[10px] bg-emerald-500 text-zinc-950 px-1.5 py-0.5 rounded-md font-extrabold animate-pulse">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Footer del Sidebar: Perfil y Unidades */}
          <div className="pt-4 border-t border-zinc-900 space-y-3">
            <div className="flex items-center justify-between bg-zinc-900/80 p-2 rounded-xl border border-zinc-800">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                <span className="text-xs font-bold text-zinc-200 truncate max-w-[100px]">
                  {userProfile?.name || 'Atleta'}
                </span>
              </div>
              <div className="flex bg-zinc-950 rounded-lg p-0.5 border border-zinc-800 text-[10px] font-mono font-bold">
                <button
                  type="button"
                  onClick={() => setUnit('kg')}
                  className={`px-1.5 py-0.5 rounded ${unit === 'kg' ? 'bg-emerald-500 text-zinc-950' : 'text-zinc-400'}`}
                >
                  kg
                </button>
                <button
                  type="button"
                  onClick={() => setUnit('lbs')}
                  className={`px-1.5 py-0.5 rounded ${unit === 'lbs' ? 'bg-emerald-500 text-zinc-950' : 'text-zinc-400'}`}
                >
                  lbs
                </button>
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* ÁREA PRINCIPAL */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Cabecera Superior Principal (Oculta en md si es pro_sidebar o si está en sesión en vivo en móvil) */}
        <header className={`sticky top-0 z-40 bg-zinc-950/85 backdrop-blur-xl border-b border-zinc-900 pt-[calc(0.75rem+var(--safe-top))] pb-3 pl-[calc(0.75rem+var(--safe-left))] pr-[calc(0.75rem+var(--safe-right))] sm:pl-[calc(1rem+var(--safe-left))] sm:pr-[calc(1rem+var(--safe-right))] flex flex-wrap items-center justify-between gap-2 ${
          userLayout === 'pro_sidebar' ? 'md:hidden' : ''
        } ${isLiveWorkoutActive ? 'hidden sm:flex' : ''}`}>
          <div className="flex items-center gap-2.5">
            <Logo size="sm" showText={true} />
          </div>

          <div className="flex items-center gap-2">
            {!isOnline && (
              <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400">
                <WifiOff className="w-3 h-3" /> Offline
              </span>
            )}

            {/* Botón de Perfil & Configuración */}
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-emerald-500/50 text-xs font-semibold text-zinc-300 hover:text-white transition-all shadow-sm"
              title="Ajustes de la Aplicación"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span className="truncate max-w-12 sm:max-w-[120px]">{userProfile?.name || 'Mi Perfil'}</span>
              <span className="text-[11px] text-emerald-400 font-bold">{userGender === 'male' ? '♂' : '♀'}</span>
            </button>

            {/* Selector Rápido de Unidades */}
            <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-xl p-0.5 text-xs font-mono font-bold">
              <button
                type="button"
                onClick={() => setUnit('kg')}
                className={`px-2 py-1 rounded-lg transition-all ${
                  unit === 'kg' ? 'bg-emerald-500 text-zinc-950' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                kg
              </button>
              <button
                type="button"
                onClick={() => setUnit('lbs')}
                className={`px-2 py-1 rounded-lg transition-all ${
                  unit === 'lbs' ? 'bg-emerald-500 text-zinc-950' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                lbs
              </button>
            </div>
          </div>
        </header>

        {/* Contenido Principal según Pestaña Activa */}
        <main className={`flex-1 min-w-0 ${userLayout === 'pro_sidebar' ? 'pl-[var(--safe-left)] md:pl-0' : 'pl-[var(--safe-left)]'} pr-[var(--safe-right)] ${userLayout === 'compact_grid' ? 'max-w-7xl mx-auto w-full' : ''}`}>
          {activeTab === 'routines' && (
            <RoutinesView
              routines={routines}
              exercises={exercises}
              activeSession={activeSession}
              onStartSession={handleStartSession}
              onResumeSession={() => setActiveTab('live')}
              onRefreshRoutines={() => {}}
              gender={userGender}
              layoutMode={currentLayout}
            />
          )}

          {activeSession && (
            <div hidden={activeTab !== 'live'}>
              <LiveWorkoutView
                key={activeSession.id}
                isVisible={activeTab === 'live'}
                session={activeSession}
                exercises={exercises}
                completedPastSessions={sessions.filter(s => s.status === 'completed')}
                onFinishWorkout={handleFinishWorkout}
                onCancelWorkout={handleCancelWorkout}
                onReturnToRoutines={() => {
                  setActiveTab('routines');
                  window.scrollTo(0, 0);
                }}
                unit={unit}
                gender={userGender}
                complexityMode={currentComplexity}
                layoutMode={currentLayout}
              />
            </div>
          )}

          {activeTab === 'live' && !activeSession && (
            <div className="max-w-md mx-auto text-center py-20 px-4 space-y-4">
              <div className="w-16 h-16 bg-zinc-900 border border-zinc-800 rounded-3xl mx-auto flex items-center justify-center text-zinc-600">
                <Play className="w-8 h-8" />
              </div>
              <h2 className="text-lg font-bold text-zinc-200">No hay entrenamiento en curso</h2>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Selecciona un día de tus rutinas preconfiguradas o crea una sesión libre para comenzar a registrar tus series.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('routines')}
                className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs rounded-2xl shadow-lg shadow-emerald-500/20 transition-all inline-flex items-center gap-2"
              >
                <Layers className="w-4 h-4" /> Ir a Rutinas
              </button>
            </div>
          )}

          {activeTab === 'anatomy' && (
            <AnatomyExplorerView 
              exercises={exercises}
              gender={userGender}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsView
              sessions={sessions}
              exercises={exercises}
              measurements={measurements}
              onRefreshData={() => {}}
              unit={unit}
              gender={userGender}
            />
          )}

          {activeTab === 'settings' && (
            <div className="max-w-4xl mx-auto px-2 py-3 sm:p-6 min-w-0">
              <SettingsView
                userProfile={userProfile}
                onProfileUpdated={(updated) => {
                  setUnit(updated.unit);
                  if (updated.theme) applyAppTheme(updated.theme);
                }}
                onTriggerTransition={handleTriggerTransition}
              />
            </div>
          )}
        </main>

        {/* NAVEGACIÓN INFERIOR FLOTANTE (Oculta en md si es pro_sidebar o si está en sesión en vivo en móvil) */}
        <nav className={`sticky bottom-0 z-40 bg-zinc-950/90 backdrop-blur-xl border-t border-zinc-900 pt-2 pb-[calc(0.5rem+var(--safe-bottom))] pl-[calc(1rem+var(--safe-left))] pr-[calc(1rem+var(--safe-right))] ${
          userLayout === 'pro_sidebar' ? 'md:hidden' : ''
        } ${isLiveWorkoutActive ? 'hidden sm:block' : ''}`}>
          <div className="max-w-md mx-auto flex items-center justify-around">
            
            <button
              type="button"
              onClick={() => setActiveTab('routines')}
              className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-2xl transition-all ${
                activeTab === 'routines'
                  ? 'text-emerald-400 font-bold'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Layers className="w-5 h-5" />
              <span className="text-[10px] font-bold">Rutinas</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('live')}
              className={`relative flex flex-col items-center gap-1 py-1 px-2.5 rounded-2xl transition-all ${
                activeTab === 'live'
                  ? 'text-emerald-400 font-bold'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <div className="relative">
                <Play className="w-5 h-5" />
                {activeSession && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
                )}
              </div>
              <span className="text-[10px] font-bold">
                {activeSession ? 'En Vivo •' : 'En Vivo'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('anatomy')}
              className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-2xl transition-all ${
                activeTab === 'anatomy'
                  ? 'text-emerald-400 font-bold'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Activity className="w-5 h-5" />
              <span className="text-[10px] font-bold">Anatomía</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('analytics')}
              className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-2xl transition-all ${
                activeTab === 'analytics'
                  ? 'text-emerald-400 font-bold'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <TrendingUp className="w-5 h-5" />
              <span className="text-[10px] font-bold">Métricas</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className={`flex flex-col items-center gap-1 py-1 px-2.5 rounded-2xl transition-all ${
                activeTab === 'settings'
                  ? 'text-emerald-400 font-bold'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Settings className="w-5 h-5" />
              <span className="text-[10px] font-bold">Ajustes</span>
            </button>

          </div>
        </nav>

      </div>
    </div>
  );
}

export default App;
