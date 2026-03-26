'use client';

import { useState, useCallback } from 'react';
import { IDayRoutine, IRoutineExercise, IExercise, IUser } from '@antigravity/shared';
import { v4 as uuidv4 } from 'uuid';
import styles from './RoutineBuilder.module.css';
import ExerciseSearch from '@/components/ExerciseSearch/ExerciseSearch';
import ExerciseCard from '@/components/ExerciseCard/ExerciseCard';
import { api } from '@/lib/api';

// ── Tipos internos ──────────────────────────────────────────
interface RoutineBuilderProps {
  professor: IUser;
  student: IUser;
  gymId: string;
}

// ── Helpers ─────────────────────────────────────────────────
function createDay(order: number): IDayRoutine {
  return {
    id: uuidv4(),
    dayName: `Día ${order + 1}`,
    exercises: [],
    order,
  };
}

function createRoutineExercise(ex: IExercise, order: number): IRoutineExercise {
  return {
    exerciseId: ex.id,
    exerciseName: ex.name,
    sets: '4',
    reps: '10-8-8-6',
    weight: '',
    restTime: '90s',
    notes: '',
    order,
  };
}

// ── Componente ───────────────────────────────────────────────
export default function RoutineBuilder({ professor, student, gymId }: RoutineBuilderProps) {
  const [routineName, setRoutineName] = useState('Nueva Rutina');
  const [days, setDays] = useState<IDayRoutine[]>([createDay(0)]);
  const [activeDayId, setActiveDayId] = useState<string>(days[0].id);
  const [showSearch, setShowSearch] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [validFrom, setValidFrom] = useState('');
  const [validUntil, setValidUntil] = useState('');

  const activeDay = days.find((d) => d.id === activeDayId) ?? days[0];

  // ── Toast helper ─────────────────────────────────────
  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // ── Days CRUD ────────────────────────────────────────
  const addDay = () => {
    const newDay = createDay(days.length);
    setDays((prev) => [...prev, newDay]);
    setActiveDayId(newDay.id);
  };

  const removeDay = (dayId: string) => {
    if (days.length === 1) return showToast('Debe quedar al menos un día', 'error');
    const updated = days.filter((d) => d.id !== dayId).map((d, i) => ({ ...d, order: i }));
    setDays(updated);
    setActiveDayId(updated[0].id);
  };

  const renameDay = (dayId: string, name: string) => {
    setDays((prev) => prev.map((d) => (d.id === dayId ? { ...d, dayName: name } : d)));
  };

  // ── Exercises CRUD ───────────────────────────────────
  const handleSelectExercise = useCallback(
    (ex: IExercise) => {
      setDays((prev) =>
        prev.map((d) => {
          if (d.id !== activeDayId) return d;
          const newEx = createRoutineExercise(ex, d.exercises.length);
          return { ...d, exercises: [...d.exercises, newEx] };
        }),
      );
      setShowSearch(false);
    },
    [activeDayId],
  );

  const updateExercise = (exIndex: number, updated: IRoutineExercise) => {
    setDays((prev) =>
      prev.map((d) => {
        if (d.id !== activeDayId) return d;
        const exercises = [...d.exercises];
        exercises[exIndex] = updated;
        return { ...d, exercises };
      }),
    );
  };

  const removeExercise = (exIndex: number) => {
    setDays((prev) =>
      prev.map((d) => {
        if (d.id !== activeDayId) return d;
        const exercises = d.exercises
          .filter((_, i) => i !== exIndex)
          .map((ex, i) => ({ ...ex, order: i }));
        return { ...d, exercises };
      }),
    );
  };

  const duplicateExercise = (exIndex: number) => {
    setDays((prev) =>
      prev.map((d) => {
        if (d.id !== activeDayId) return d;
        const ex = d.exercises[exIndex];
        const duped = { ...ex, order: d.exercises.length };
        return { ...d, exercises: [...d.exercises, duped] };
      }),
    );
  };

  // ── Save ─────────────────────────────────────────────
  const handleSave = async () => {
    if (!routineName.trim()) return showToast('Poné un nombre a la rutina', 'error');
    const emptyDay = days.find((d) => d.exercises.length === 0);
    if (emptyDay) return showToast(`"${emptyDay.dayName}" no tiene ejercicios`, 'error');

    setSaving(true);
    try {
      await api.routines.create({
        name: routineName,
        studentId: student.id,
        professorId: professor.id,
        gymId,
        days: days.map((d) => ({
          dayName: d.dayName,
          order: d.order,
          exercises: d.exercises.map((ex) => ({
            exerciseId: ex.exerciseId,
            sets: ex.sets,
            reps: ex.reps,
            weight: ex.weight,
            restTime: ex.restTime,
            notes: ex.notes,
            order: ex.order,
          })),
        })),
        validFrom: validFrom || undefined,
        validUntil: validUntil || undefined,
      });
      showToast('✅ Rutina guardada correctamente');
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Error al guardar';
      showToast(msg, 'error');
    } finally {
      setSaving(false);
    }
  };

  // ── Render ────────────────────────────────────────────
  return (
    <div className={styles.layout}>
      {/* ── Sidebar ── */}
      <aside className={styles.sidebar}>
        {/* Routine meta */}
        <div className={styles.sidebarHeader}>
          <div className={styles.studentBadge}>
            <span className={styles.studentAvatar}>
              {student.name.charAt(0).toUpperCase()}
            </span>
            <div>
              <p className={styles.studentName}>{student.name}</p>
              <p className={styles.studentPublicId}>{student.publicId}</p>
            </div>
          </div>

          <div className={styles.routineNameWrap}>
            <input
              id="routine-name-input"
              className={`input ${styles.routineNameInput}`}
              type="text"
              value={routineName}
              onChange={(e) => setRoutineName(e.target.value)}
              placeholder="Nombre de la rutina..."
            />
          </div>

          <div className={styles.dateRow}>
            <div className={styles.dateGroup}>
              <label className={styles.dateLabel}>Desde</label>
              <input
                id="valid-from"
                className="input input-sm"
                type="date"
                value={validFrom}
                onChange={(e) => setValidFrom(e.target.value)}
              />
            </div>
            <div className={styles.dateGroup}>
              <label className={styles.dateLabel}>Hasta</label>
              <input
                id="valid-until"
                className="input input-sm"
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Days list */}
        <div className={styles.daysList}>
          <div className={styles.daysHeader}>
            <span className={styles.daysTitle}>Días</span>
            <button
              id="add-day-btn"
              className="btn btn-ghost btn-sm"
              onClick={addDay}
            >
              + Día
            </button>
          </div>

          {days.map((day) => (
            <div
              key={day.id}
              id={`day-tab-${day.id}`}
              className={`${styles.dayTab} ${activeDayId === day.id ? styles.dayTabActive : ''}`}
            >
              <button
                className={styles.dayTabBtn}
                onClick={() => setActiveDayId(day.id)}
              >
                <span className={styles.dayTabIcon}>
                  {activeDayId === day.id ? '▶' : '○'}
                </span>
                <span className={styles.dayTabName}>{day.dayName}</span>
                <span className={styles.dayExCount}>
                  {day.exercises.length > 0 && (
                    <span className="badge badge-purple">{day.exercises.length}</span>
                  )}
                </span>
              </button>
              {days.length > 1 && (
                <button
                  className={`btn-icon ${styles.dayRemoveBtn}`}
                  onClick={() => removeDay(day.id)}
                  title="Eliminar día"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Save button */}
        <div className={styles.sidebarFooter}>
          <button
            id="save-routine-btn"
            className={`btn btn-primary ${styles.saveBtn}`}
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? <span className={styles.savingSpinner} /> : '💾'}
            {saving ? 'Guardando...' : 'Guardar Rutina'}
          </button>
        </div>
      </aside>

      {/* ── Main area ── */}
      <main className={styles.main}>
        {/* Day header */}
        <div className={styles.dayHeader}>
          <input
            id={`day-name-${activeDay.id}`}
            className={`input ${styles.dayNameInput}`}
            type="text"
            value={activeDay.dayName}
            onChange={(e) => renameDay(activeDay.id, e.target.value)}
            placeholder="Nombre del día..."
          />
          <button
            id="add-exercise-btn"
            className="btn btn-primary"
            onClick={() => setShowSearch(true)}
          >
            + Agregar Ejercicio
          </button>
        </div>

        {/* Exercise list */}
        <div className={styles.exerciseList}>
          {activeDay.exercises.length === 0 ? (
            <div className={styles.emptyDay}>
              <span className={styles.emptyIcon}>🏋️</span>
              <p className={styles.emptyTitle}>Este día no tiene ejercicios</p>
              <p className={styles.emptyHint}>
                Hacé clic en <strong>+ Agregar Ejercicio</strong> para buscar en el catálogo
              </p>
              <button
                className="btn btn-primary"
                onClick={() => setShowSearch(true)}
                style={{ marginTop: '1rem' }}
              >
                Buscar ejercicios
              </button>
            </div>
          ) : (
            activeDay.exercises.map((ex, i) => (
              <ExerciseCard
                key={`${ex.exerciseId}-${i}`}
                exercise={ex}
                index={i}
                onChange={(updated) => updateExercise(i, updated)}
                onRemove={() => removeExercise(i)}
                onDuplicate={() => duplicateExercise(i)}
              />
            ))
          )}
        </div>
      </main>

      {/* ── Exercise search modal ── */}
      {showSearch && (
        <ExerciseSearch
          onSelect={handleSelectExercise}
          onClose={() => setShowSearch(false)}
        />
      )}

      {/* ── Toast ── */}
      {toast && (
        <div className="toast-container">
          <div className={`toast toast-${toast.type}`}>{toast.msg}</div>
        </div>
      )}
    </div>
  );
}
