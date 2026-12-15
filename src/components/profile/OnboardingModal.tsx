import { useRef, useState, type FormEvent } from 'react';
import { ArrowRight, LoaderCircle } from 'lucide-react';
import type { UserProfile, UserGender, ExperienceLevel, UnitSystem } from '../../types';
import { db } from '../../db';
import { Logo } from '../ui/Logo';

interface OnboardingModalProps {
  isOpen: boolean;
  onProfileCreated: (profile: UserProfile) => void;
}

interface ProfileOptionsProps<Value extends string> {
  name: string;
  label: string;
  options: readonly { value: Value; label: string; detail?: string }[];
  selected: Value;
  onChange: (value: Value) => void;
}

const BODY_MODELS = [
  { value: 'male', label: 'Masculino' },
  { value: 'female', label: 'Femenino' }
] as const;
const EXPERIENCE_LEVELS = [
  { value: 'beginner', label: 'Principiante', detail: 'Menos de 1 año' },
  { value: 'intermediate', label: 'Intermedio', detail: '1 a 3 años' },
  { value: 'advanced', label: 'Avanzado', detail: 'Más de 3 años' }
] as const;
const WEIGHT_UNITS = [
  { value: 'kg', label: 'Kilogramos (kg)' },
  { value: 'lbs', label: 'Libras (lbs)' }
] as const;

function ProfileOptions<Value extends string>({ name, label, options, selected, onChange }: ProfileOptionsProps<Value>) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm font-semibold text-zinc-200">{label}</legend>
      <div className={'grid gap-2 ' + (options.length === 3 ? 'grid-cols-3' : 'grid-cols-2')}>
        {options.map(option => (
          <label key={option.value} className="relative min-w-0">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={selected === option.value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span className="flex h-full min-h-11 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-zinc-700 bg-zinc-950 px-1.5 py-2 text-center text-xs font-semibold text-zinc-300 peer-checked:border-emerald-500 peer-checked:bg-emerald-950/60 peer-checked:text-emerald-200 peer-focus-visible:outline peer-focus-visible:outline-emerald-400 peer-disabled:cursor-default motion-safe:transition-colors">
              <span className="break-words">{option.label}</span>
              {option.detail && <span className="text-[11px] font-normal leading-tight">{option.detail}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function OnboardingModal({ isOpen, onProfileCreated }: OnboardingModalProps) {
  const [name, setName] = useState('');
  const [gender, setGender] = useState<UserGender>('male');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('intermediate');
  const [unit, setUnit] = useState<UnitSystem>('kg');
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const submitting = useRef(false);

  if (!isOpen) return null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    setIsSaving(true);
    setSaveError(false);

    const newProfile: UserProfile = {
      id: 'local-user',
      name: name.trim() || 'Atleta',
      gender,
      experienceLevel,
      unit,
      theme: 'emerald',
      layoutMode: 'pro_sidebar',
      complexityMode: 'normal',
      createdAt: Date.now()
    };

    try {
      await db.profile.put(newProfile);
      onProfileCreated(newProfile);
    } catch (error) {
      console.error('Error al guardar perfil de usuario:', error);
      setSaveError(true);
    } finally {
      submitting.current = false;
      setIsSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-black/90 backdrop-blur-xl">
      <div className="grid min-h-full place-items-center pt-[calc(1rem+var(--safe-top))] pb-[calc(1rem+var(--safe-bottom))] pl-[calc(0.75rem+var(--safe-left))] pr-[calc(0.75rem+var(--safe-right))]">
        <section
          role="dialog"
          aria-modal="true"
          aria-labelledby="onboarding-title"
          aria-describedby="onboarding-description"
          className="w-full min-w-0 max-w-md space-y-5 rounded-3xl border border-zinc-800 bg-zinc-900 p-4 shadow-2xl sm:p-7 motion-safe:animate-[slideUp_250ms_ease-out_both]"
        >
          <header className="flex flex-col items-center gap-2 text-center">
            <Logo size="lg" showText={false} />
            <h1 id="onboarding-title" className="text-xl font-extrabold tracking-tight text-zinc-100 sm:text-2xl">
              Bienvenido a <span className="text-emerald-400">HyperOS</span>
            </h1>
            <p id="onboarding-description" className="text-sm text-zinc-400">
              Crea tu perfil. Tus datos se guardan en este dispositivo.
            </p>
          </header>

          <form onSubmit={handleSubmit} className="space-y-4">
            <fieldset disabled={isSaving} className="min-w-0 space-y-4">
              <div>
                <label htmlFor="onboarding-name" className="mb-2 block text-sm font-semibold text-zinc-200">Nombre o alias</label>
                <input
                  id="onboarding-name"
                  type="text"
                  autoComplete="nickname"
                  required
                  value={name}
                  onChange={event => setName(event.target.value)}
                  className="block w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-base text-zinc-100 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <ProfileOptions name="onboarding-model" label="Silueta del mapa muscular" options={BODY_MODELS} selected={gender} onChange={setGender} />
              <ProfileOptions name="onboarding-experience" label="Nivel de experiencia" options={EXPERIENCE_LEVELS} selected={experienceLevel} onChange={setExperienceLevel} />
              <ProfileOptions name="onboarding-unit" label="Unidad de peso" options={WEIGHT_UNITS} selected={unit} onChange={setUnit} />
            </fieldset>

            {saveError && (
              <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-950/30 px-3 py-2 text-sm text-rose-200">
                No se pudo guardar el perfil. Puedes volver a intentarlo.
              </p>
            )}

            <button
              type="submit"
              disabled={isSaving}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-3 py-2.5 text-sm font-extrabold text-zinc-950 hover:bg-emerald-400 disabled:cursor-wait disabled:opacity-70 motion-safe:transition-colors"
            >
              {isSaving ? (
                <LoaderCircle className="h-4 w-4 motion-safe:animate-spin" aria-hidden="true" />
              ) : (
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              )}
              {isSaving ? 'Creando perfil…' : 'Crear perfil'}
            </button>
            <span role="status" className="sr-only">{isSaving ? 'Creando perfil…' : ''}</span>
          </form>
        </section>
      </div>
    </div>
  );
}
