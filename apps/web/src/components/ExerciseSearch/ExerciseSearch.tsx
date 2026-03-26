'use client';

import { useState, useCallback } from 'react';
import styles from './ExerciseSearch.module.css';
import { IExercise } from '@antigravity/shared';
import { api } from '@/lib/api';

interface ExerciseSearchProps {
  onSelect: (exercise: IExercise) => void;
  onClose: () => void;
}

const MUSCLE_GROUPS = [
  'Todos',
  'Pectoral',
  'Espalda',
  'Hombro',
  'Biceps',
  'Triceps',
  'Cuadriceps',
  'Isquiotibiales',
  'Gluteos',
  'Core',
  'Full Body',
  'Cardio',
];

const MUSCLE_EMOJI: Record<string, string> = {
  Pectoral: '🫁',
  Espalda: '🔺',
  Hombro: '🔴',
  Biceps: '💪',
  Triceps: '🔷',
  Cuadriceps: '🦵',
  Isquiotibiales: '⬇️',
  Gluteos: '🟡',
  Core: '⚡',
  'Full Body': '🌟',
  Cardio: '❤️',
  Pantorrillas: '🦶',
};

export default function ExerciseSearch({ onSelect, onClose }: ExerciseSearchProps) {
  const [search, setSearch] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('Todos');
  const [exercises, setExercises] = useState<IExercise[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const fetchExercises = useCallback(
    async (q: string, group: string) => {
      setLoading(true);
      try {
        const result = await api.exercises.list(
          q || undefined,
          group !== 'Todos' ? group : undefined,
        );
        setExercises(result);
        setSearched(true);
      } catch {
        setExercises([]);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  // Debounce simple sin librerías
  let timer: ReturnType<typeof setTimeout>;
  const handleSearch = (value: string) => {
    setSearch(value);
    clearTimeout(timer);
    timer = setTimeout(() => fetchExercises(value, selectedGroup), 280);
  };

  const handleGroupChange = (group: string) => {
    setSelectedGroup(group);
    fetchExercises(search, group);
  };

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.searchWrap}>
            <span className={styles.searchIcon}>🔍</span>
            <input
              id="exercise-search-input"
              className={styles.searchInput}
              type="text"
              placeholder="Buscar ejercicio… (press de banca, sentadilla...)"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              autoFocus
            />
            {search && (
              <button className={styles.clearBtn} onClick={() => { setSearch(''); setExercises([]); setSearched(false); }}>
                ✕
              </button>
            )}
          </div>
          <button className="btn-icon" onClick={onClose} title="Cerrar">✕</button>
        </div>

        {/* Muscle group filter */}
        <div className={styles.filters}>
          {MUSCLE_GROUPS.map((g) => (
            <button
              key={g}
              className={`${styles.filterChip} ${selectedGroup === g ? styles.filterChipActive : ''}`}
              onClick={() => handleGroupChange(g)}
            >
              {g !== 'Todos' && <span>{MUSCLE_EMOJI[g]}</span>}
              {g}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className={styles.results}>
          {loading && (
            <div className={styles.empty}>
              <span className={styles.spinner} />
              Buscando...
            </div>
          )}

          {!loading && !searched && (
            <div className={styles.empty}>
              <span className={styles.emptyIcon}>💪</span>
              <span>Escribí para buscar o seleccioná un grupo muscular</span>
            </div>
          )}

          {!loading && searched && exercises.length === 0 && (
            <div className={styles.empty}>
              <span className={styles.emptyIcon}>🤷</span>
              <span>No encontramos ejercicios con esa búsqueda</span>
            </div>
          )}

          {!loading && exercises.map((ex) => (
            <button
              key={ex.id}
              className={styles.exerciseRow}
              onClick={() => onSelect(ex)}
              id={`exercise-option-${ex.id}`}
            >
              <div className={styles.exerciseInfo}>
                <span className={styles.exerciseName}>{ex.name}</span>
                <div className={styles.exerciseMeta}>
                  <span className="muscle-tag">
                    {MUSCLE_EMOJI[ex.muscleGroup]} {ex.muscleGroup}
                  </span>
                  <span className="muscle-tag">🔧 {ex.equipment}</span>
                </div>
              </div>
              <span className={styles.addBtn}>+ Agregar</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
