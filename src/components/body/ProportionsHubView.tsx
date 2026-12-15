import React, { useState, useMemo } from 'react';
import { 
  Scale, 
  Ruler, 
  Sparkles, 
  TrendingUp, 
  Plus, 
  Activity, 
  Award, 
  Check, 
  Calendar
} from 'lucide-react';
import type { AnthropometricRecord, UserGender, UnitSystem } from '../../types';
import { db } from '../../db';

interface ProportionsHubViewProps {
  measurements: AnthropometricRecord[];
  gender?: UserGender;
  unit?: UnitSystem;
  onRefreshData?: () => void;
}

export const ProportionsHubView: React.FC<ProportionsHubViewProps> = ({
  measurements,
  gender = 'male',
  unit = 'kg',
  onRefreshData
}) => {
  const [isAddingNew, setIsAddingNew] = useState(false);

  // Formulario de Nueva Medición
  const [weight, setWeight] = useState('');
  const [bodyFat, setBodyFat] = useState('');
  const [height, setHeight] = useState('178');
  const [shoulders, setShoulders] = useState('');
  const [chest, setChest] = useState('');
  const [waist, setWaist] = useState('');
  const [hips, setHips] = useState('');
  const [neck, setNeck] = useState('');
  const [arms, setArms] = useState('');
  const [forearms, setForearms] = useState('');
  const [thighs, setThighs] = useState('');
  const [calves, setCalves] = useState('');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Considerar género para referencias estéticas
  const isFemale = gender === 'female';

  // Ordenar cronológicamente (más antiguo a más reciente)
  const sortedMeasurements = useMemo(() => {
    return [...measurements].sort((a, b) => a.date - b.date);
  }, [measurements]);

  const latestRecord = sortedMeasurements[sortedMeasurements.length - 1] || null;
  const initialRecord = sortedMeasurements[0] || null;

  // Ratios Estéticos & Proporción Áurea (Adaptado a Masculino / Femenino)
  const ratios = useMemo(() => {
    if (!latestRecord) return null;

    const waistVal = latestRecord.waistCm || (isFemale ? 68 : 80);
    const shouldersVal = latestRecord.shouldersCm || (latestRecord.chestCm ? latestRecord.chestCm * 1.16 : (isFemale ? 100 : 120));
    const chestVal = latestRecord.chestCm || (isFemale ? 88 : 100);
    const hipsVal = latestRecord.hipsCm || (isFemale ? 96 : 95);

    // V-Taper / Hourglass
    const vTaperRatio = parseFloat((shouldersVal / waistVal).toFixed(3));
    const targetRatio = isFemale ? 1.45 : 1.618;
    const vTaperScore = Math.min(100, Math.round((vTaperRatio / targetRatio) * 100));

    // Pecho / Cintura
    const chestWaistRatio = parseFloat((chestVal / waistVal).toFixed(2));
    const targetChestRatio = isFemale ? 1.30 : 1.40;
    const chestWaistScore = Math.min(100, Math.round((chestWaistRatio / targetChestRatio) * 100));

    // Cintura / Cadera (Hourglass ratio ideal femenino: 0.70)
    const waistHipRatio = parseFloat((waistVal / hipsVal).toFixed(2));

    // Simetría Bilateral
    const leftArm = latestRecord.leftBicepCm || latestRecord.armsCm || (isFemale ? 29 : 37);
    const rightArm = latestRecord.rightBicepCm || latestRecord.armsCm || (isFemale ? 29 : 37);
    const armDiff = Math.abs(leftArm - rightArm);
    const armSymmetryScore = Math.max(0, 100 - armDiff * 10);

    return {
      vTaperRatio,
      vTaperScore,
      targetRatio,
      chestWaistRatio,
      chestWaistScore,
      waistHipRatio,
      armSymmetryScore,
      shouldersVal,
      waistVal,
      chestVal,
      hipsVal
    };
  }, [latestRecord, isFemale]);

  // Cálculo de FFMI (Fat-Free Mass Index / Índice de Masa Libre de Grasa)
  const ffmiData = useMemo(() => {
    if (!latestRecord || !latestRecord.weightKg) return null;

    const weightKg = latestRecord.weightKg;
    const heightM = (latestRecord.heightCm || 178) / 100;
    const bodyFatPercent = latestRecord.bodyFatPercentage || (isFemale ? 22 : 15);

    const fatMassKg = weightKg * (bodyFatPercent / 100);
    const leanMassKg = weightKg - fatMassKg;

    // FFMI = Masa Magra (kg) / Altura (m)^2
    const rawFfmi = leanMassKg / (heightM * heightM);
    // Normalized FFMI (normalizado a 1.80m según Kouri et al.)
    const normalizedFfmi = rawFfmi + 6.1 * (1.8 - heightM);

    let classification = 'Promedio';
    let color = 'text-zinc-300';
    let progressPercent = 50;

    const limit = isFemale ? 22.0 : 25.0;

    if (normalizedFfmi < (isFemale ? 16 : 19)) {
      classification = 'Principiante / Base Natural';
      color = 'text-blue-400';
      progressPercent = 40;
    } else if (normalizedFfmi < (isFemale ? 18.5 : 21.5)) {
      classification = 'Intermedio / Buen Desarrollo';
      color = 'text-emerald-400';
      progressPercent = 65;
    } else if (normalizedFfmi < (isFemale ? 20.5 : 23.5)) {
      classification = 'Avanzado / Gran Densidad';
      color = 'text-amber-400';
      progressPercent = 85;
    } else if (normalizedFfmi <= limit) {
      classification = 'Cerca del Límite Genético Natural';
      color = 'text-purple-400';
      progressPercent = 96;
    } else {
      classification = 'Nivel Élite / Fuera de Serie';
      color = 'text-rose-400';
      progressPercent = 100;
    }

    return {
      rawFfmi: parseFloat(rawFfmi.toFixed(1)),
      normalizedFfmi: parseFloat(normalizedFfmi.toFixed(1)),
      leanMassKg: parseFloat(leanMassKg.toFixed(1)),
      fatMassKg: parseFloat(fatMassKg.toFixed(1)),
      classification,
      color,
      progressPercent
    };
  }, [latestRecord, isFemale]);

  // Delta de Crecimiento Muscular (Diferencia entre el 1er registro y el último)
  const growthDeltas = useMemo(() => {
    if (!initialRecord || !latestRecord || initialRecord.id === latestRecord.id) return [];

    const points = [
      { label: 'Pecho / Torso', key: 'chestCm', unit: 'cm' },
      { label: 'Brazos / Bíceps', key: 'armsCm', unit: 'cm' },
      { label: 'Muslos / Cuádriceps', key: 'thighsCm', unit: 'cm' },
      { label: 'Gemelos / Pantorrillas', key: 'calvesCm', unit: 'cm' },
      { label: 'Cintura (Reducción)', key: 'waistCm', unit: 'cm', isReduction: true },
      { label: 'Grasa Corporal', key: 'bodyFatPercentage', unit: '%', isReduction: true },
      { label: 'Peso Corporal Total', key: 'weightKg', unit: 'kg', isWeight: true }
    ];

    return points.map(p => {
      const initial = (initialRecord as any)[p.key] || 0;
      const latest = (latestRecord as any)[p.key] || 0;
      const delta = parseFloat((latest - initial).toFixed(1));
      const percentage = initial > 0 ? parseFloat(((delta / initial) * 100).toFixed(1)) : 0;

      return {
        label: p.label,
        initial,
        latest,
        delta,
        percentage,
        unit: p.unit,
        isReduction: p.isReduction,
        isPositiveProgress: p.isReduction ? delta <= 0 : delta >= 0
      };
    }).filter(d => d.initial > 0 && d.latest > 0);
  }, [initialRecord, latestRecord]);

  const handleSaveMeasurement = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    const newRec: AnthropometricRecord = {
      id: `measurement-${Date.now()}`,
      date: Date.now(),
      weightKg: weight ? parseFloat(weight) : undefined,
      bodyFatPercentage: bodyFat ? parseFloat(bodyFat) : undefined,
      heightCm: height ? parseFloat(height) : 178,
      shouldersCm: shoulders ? parseFloat(shoulders) : undefined,
      chestCm: chest ? parseFloat(chest) : undefined,
      waistCm: waist ? parseFloat(waist) : undefined,
      hipsCm: hips ? parseFloat(hips) : undefined,
      neckCm: neck ? parseFloat(neck) : undefined,
      armsCm: arms ? parseFloat(arms) : undefined,
      forearmsCm: forearms ? parseFloat(forearms) : undefined,
      thighsCm: thighs ? parseFloat(thighs) : undefined,
      calvesCm: calves ? parseFloat(calves) : undefined,
      notes: notes.trim() || undefined
    };

    try {
      await db.measurements.put(newRec);
      setIsAddingNew(false);
      if (onRefreshData) onRefreshData();
    } catch (err) {
      console.error('Error al guardar medición:', err);
      alert('Hubo un error al guardar la medición.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Cabecera del Módulo */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-900/60 border border-zinc-800/80 p-5 rounded-3xl backdrop-blur-sm shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Ruler className="w-4 h-4" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-zinc-100">
              Proporciones Corporales & V-Taper
            </h2>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Análisis de simetría estética, proporción áurea (Golden Ratio 1.618), FFMI y crecimiento muscular
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddingNew(!isAddingNew)}
          className="flex items-center gap-1.5 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{isAddingNew ? 'Cancelar' : 'Nueva Medición'}</span>
        </button>
      </div>

      {/* Formulario Desplegable para Registrar Nueva Medición */}
      {isAddingNew && (
        <form onSubmit={handleSaveMeasurement} className="bg-zinc-900 border border-emerald-500/50 rounded-3xl p-5 sm:p-6 space-y-4 shadow-2xl animate-scaleUp">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
              <Scale className="w-4 h-4 text-emerald-400" />
              Registrar Perímetros y Medidas Antropométricas
            </h3>
            <span className="text-xs text-zinc-500 font-mono">
              {new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <label className="block font-bold text-zinc-400 mb-1">Peso Corporal ({unit}) *</label>
              <input
                type="number"
                step="0.1"
                required
                placeholder="Ej: 78.5"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-zinc-100 font-mono focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-zinc-400 mb-1">% Grasa Estimado</label>
              <input
                type="number"
                step="0.1"
                placeholder="Ej: 14.5"
                value={bodyFat}
                onChange={(e) => setBodyFat(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-zinc-100 font-mono focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-zinc-400 mb-1">Altura (cm)</label>
              <input
                type="number"
                placeholder="Ej: 178"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-zinc-100 font-mono focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-zinc-400 mb-1">Hombros (cm)</label>
              <input
                type="number"
                step="0.5"
                placeholder="Ej: 122.5"
                value={shoulders}
                onChange={(e) => setShoulders(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-zinc-100 font-mono focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-zinc-400 mb-1">Pecho / Torso (cm)</label>
              <input
                type="number"
                step="0.5"
                placeholder="Ej: 104.0"
                value={chest}
                onChange={(e) => setChest(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-zinc-100 font-mono focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-zinc-400 mb-1">Cintura / Ombligo (cm)</label>
              <input
                type="number"
                step="0.5"
                placeholder="Ej: 81.0"
                value={waist}
                onChange={(e) => setWaist(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-zinc-100 font-mono focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-zinc-400 mb-1">Caderas / Glúteos (cm)</label>
              <input
                type="number"
                step="0.5"
                placeholder="Ej: 98.0"
                value={hips}
                onChange={(e) => setHips(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-zinc-100 font-mono focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-zinc-400 mb-1">Cuello (cm)</label>
              <input
                type="number"
                step="0.5"
                placeholder="Ej: 39.0"
                value={neck}
                onChange={(e) => setNeck(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-zinc-100 font-mono focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-zinc-400 mb-1">Brazos / Bíceps (cm)</label>
              <input
                type="number"
                step="0.5"
                placeholder="Ej: 37.5"
                value={arms}
                onChange={(e) => setArms(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-zinc-100 font-mono focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-zinc-400 mb-1">Antebrazos (cm)</label>
              <input
                type="number"
                step="0.5"
                placeholder="Ej: 30.5"
                value={forearms}
                onChange={(e) => setForearms(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-zinc-100 font-mono focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-zinc-400 mb-1">Muslos (cm)</label>
              <input
                type="number"
                step="0.5"
                placeholder="Ej: 59.0"
                value={thighs}
                onChange={(e) => setThighs(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-zinc-100 font-mono focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-zinc-400 mb-1">Gemelos / Pantorrillas (cm)</label>
              <input
                type="number"
                step="0.5"
                placeholder="Ej: 38.0"
                value={calves}
                onChange={(e) => setCalves(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-zinc-100 font-mono focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="col-span-2 sm:col-span-4">
              <label className="block font-bold text-zinc-400 mb-1">Notas o Sensaciones</label>
              <input
                type="text"
                placeholder="Ej: Medición en ayunas tras semana de descarga"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-zinc-100 focus:border-emerald-500 focus:outline-none text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAddingNew(false)}
              className="px-4 py-2 text-xs font-bold text-zinc-400 hover:text-zinc-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-1.5 px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold text-xs rounded-xl shadow-md"
            >
              <Check className="w-4 h-4" />
              <span>{isSaving ? 'Guardando...' : 'Guardar Medición'}</span>
            </button>
          </div>
        </form>
      )}

      {/* 1. Métricas de V-Taper y Proporción Áurea */}
      {ratios && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          
          {/* Tarjeta V-Taper Ratio */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-lg space-y-3 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                Índice V-Taper
              </span>
              <Sparkles className="w-4 h-4 text-emerald-400" />
            </div>

            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-zinc-100 font-mono">
                  {ratios.vTaperRatio}
                </span>
                <span className="text-xs text-zinc-400 font-mono">
                  / 1.618 Áureo
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Ratio Hombro-Cintura ({ratios.shouldersVal}cm / {ratios.waistVal}cm)
              </p>
            </div>

            {/* Barra de Progreso hacia la Proporción Áurea */}
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                <span>Desarrollo V-Shape</span>
                <span className="text-emerald-400 font-bold">{ratios.vTaperScore}%</span>
              </div>
              <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800">
                <div 
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-700"
                  style={{ width: `${ratios.vTaperScore}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Tarjeta Ratio Pecho-Cintura */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-lg space-y-3 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400 bg-blue-500/10 px-2.5 py-0.5 rounded-full border border-blue-500/20">
                Torso Clásico
              </span>
              <Activity className="w-4 h-4 text-blue-400" />
            </div>

            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-zinc-100 font-mono">
                  {ratios.chestWaistRatio}
                </span>
                <span className="text-xs text-zinc-400 font-mono">
                  / 1.40 Ideal
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Ratio Pecho-Cintura ({ratios.chestVal}cm / {ratios.waistVal}cm)
              </p>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                <span>Alineación Estética</span>
                <span className="text-blue-400 font-bold">{ratios.chestWaistScore}%</span>
              </div>
              <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800">
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 to-indigo-400 rounded-full transition-all duration-700"
                  style={{ width: `${ratios.chestWaistScore}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Tarjeta FFMI & Masa Magra */}
          {ffmiData && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 shadow-lg space-y-3 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 bg-purple-500/10 px-2.5 py-0.5 rounded-full border border-purple-500/20">
                  FFMI Masa Libre
                </span>
                <Award className="w-4 h-4 text-purple-400" />
              </div>

              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-zinc-100 font-mono">
                    {ffmiData.normalizedFfmi}
                  </span>
                  <span className={`text-xs font-bold ${ffmiData.color}`}>
                    {ffmiData.classification.split('/')[0]}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Masa Magra: {ffmiData.leanMassKg} kg • Grasa: {ffmiData.fatMassKg} kg
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                  <span>Potencial Genético Natural</span>
                  <span className="text-purple-400 font-bold">{ffmiData.progressPercent}%</span>
                </div>
                <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800">
                  <div 
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-700"
                    style={{ width: `${ffmiData.progressPercent}%` }}
                  ></div>
                </div>
              </div>
            </div>
          )}

        </div>
      )}

      {/* 2. Comparativa de Crecimiento Muscular (Antes vs Ahora) */}
      {growthDeltas.length > 0 && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 sm:p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                Crecimiento y Recomposición Muscular (Últimos 3 Meses)
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Comparación entre la primera medición y tu estado actual
              </p>
            </div>

            <span className="text-[10px] font-mono text-zinc-500 bg-zinc-950 px-2.5 py-1 rounded-xl border border-zinc-800">
              {sortedMeasurements.length} registros
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {growthDeltas.map((item, idx) => (
              <div 
                key={idx} 
                className="bg-zinc-950/80 border border-zinc-800/80 rounded-2xl p-3.5 space-y-2 hover:border-zinc-700 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-300">{item.label}</span>
                  <span className={`text-xs font-mono font-extrabold flex items-center gap-0.5 px-2 py-0.5 rounded-lg ${
                    item.isPositiveProgress
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}>
                    {item.delta > 0 ? `+${item.delta}` : item.delta} {item.unit}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-zinc-400 font-mono pt-1 border-t border-zinc-800/60">
                  <span>Inicial: {item.initial} {item.unit}</span>
                  <span className="font-bold text-zinc-200">Actual: {item.latest} {item.unit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Historial de Registros Antropométricos */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 sm:p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-400" />
            Historial Cronológico de Mediciones
          </h3>
          <span className="text-xs text-zinc-400 font-mono">
            {sortedMeasurements.length} mediciones registradas
          </span>
        </div>

        <div className="overflow-x-auto scrollbar-none">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-zinc-500 border-b border-zinc-800/80 font-mono">
                <th className="py-2.5 px-3">Fecha</th>
                <th className="py-2.5 px-3">Peso</th>
                <th className="py-2.5 px-3">% Grasa</th>
                <th className="py-2.5 px-3">Pecho</th>
                <th className="py-2.5 px-3">Cintura</th>
                <th className="py-2.5 px-3">Brazos</th>
                <th className="py-2.5 px-3">Muslos</th>
                <th className="py-2.5 px-3">Notas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50 text-zinc-300 font-mono">
              {sortedMeasurements.slice().reverse().map((rec) => (
                <tr key={rec.id} className="hover:bg-zinc-950/40 transition-colors">
                  <td className="py-2.5 px-3 text-zinc-400 whitespace-nowrap">
                    {new Date(rec.date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })}
                  </td>
                  <td className="py-2.5 px-3 font-bold text-zinc-100">{rec.weightKg || '-'} kg</td>
                  <td className="py-2.5 px-3 text-emerald-400">{rec.bodyFatPercentage ? `${rec.bodyFatPercentage}%` : '-'}</td>
                  <td className="py-2.5 px-3">{rec.chestCm ? `${rec.chestCm} cm` : '-'}</td>
                  <td className="py-2.5 px-3">{rec.waistCm ? `${rec.waistCm} cm` : '-'}</td>
                  <td className="py-2.5 px-3">{rec.armsCm ? `${rec.armsCm} cm` : '-'}</td>
                  <td className="py-2.5 px-3">{rec.thighsCm ? `${rec.thighsCm} cm` : '-'}</td>
                  <td className="py-2.5 px-3 text-[11px] text-zinc-500 truncate max-w-[150px] font-sans">
                    {rec.notes || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
