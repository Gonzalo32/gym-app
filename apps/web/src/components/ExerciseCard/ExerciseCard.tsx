'use client';

import { useState } from 'react';
import styles from './ExerciseCard.module.css';
import { IRoutineExercise } from '@antigravity/shared';

interface ExerciseCardProps {
  exercise: IRoutineExercise;
  index: number;
  onChange: (updated: IRoutineExercise) => void;
  onRemove: () => void;
  onDuplicate: () => void;
}

interface FieldConfig {
  key: keyof IRoutineExercise;
  label: string;
  placeholder: string;
  hint: string;
}

const FIELDS: FieldConfig[] = [
  {
    key: 'sets',
    label: 'Series',
    placeholder: '4',
    hint: 'ej: 4 ó 3-4',
  },
  {
    key: 'reps',
    label: 'Repeticiones',
    placeholder: '12-10-8-8',
    hint: 'ej: 10, AMRAP, Fallo, 6-8',
  },
  {
    key: 'weight',
    label: 'Carga',
    placeholder: '80-90-100',
    hint: 'libre: 80kg, RIR 2, 70-80-90-100',
  },
  {
    key: 'restTime',
    label: 'Descanso',
    placeholder: '90s',
    hint: 'ej: 60s, 1-2 min, Mínimo',
  },
];

export default function ExerciseCard({
  exercise,
  index,
  onChange,
  onRemove,
  onDuplicate,
}: ExerciseCardProps) {
  const [showNotes, setShowNotes] = useState(!!exercise.notes);
  const [expanded, setExpanded] = useState(true);

  const handleField =
    (key: keyof IRoutineExercise) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      onChange({ ...exercise, [key]: e.target.value });
    };

  return (
    <div className={styles.card} id={`exercise-card-${exercise.exerciseId}-${index}`}>
      {/* Grab handle + header */}
      <div className={styles.header}>
        <div className={styles.dragHandle} title="Arrastrar para reordenar">
          ⠿
        </div>

        <div className={styles.titleGroup}>
          <span className={styles.indexBadge}>{index + 1}</span>
          <div>
            <p className={styles.exerciseName}>{exercise.exerciseName}</p>
          </div>
        </div>

        <div className={styles.actions}>
          <button
            className="btn-icon"
            onClick={onDuplicate}
            title="Duplicar ejercicio"
          >
            📋
          </button>
          <button
            className="btn-icon"
            onClick={() => setExpanded((v) => !v)}
            title={expanded ? 'Colapsar' : 'Expandir'}
          >
            {expanded ? '▲' : '▼'}
          </button>
          <button
            className={`btn-icon ${styles.removeBtn}`}
            onClick={onRemove}
            title="Eliminar ejercicio"
          >
            🗑️
          </button>
        </div>
      </div>

      {/* Collapsible body */}
      {expanded && (
        <div className={styles.body}>
          {/* 4-column grid of inputs */}
          <div className={styles.fieldsGrid}>
            {FIELDS.map(({ key, label, placeholder, hint }) => (
              <div className={styles.fieldGroup} key={key}>
                <label className={styles.fieldLabel} htmlFor={`${key}-${index}`}>
                  {label}
                </label>
                <input
                  id={`${key}-${index}`}
                  className={`input input-sm ${styles.fieldInput}`}
                  type="text"
                  placeholder={placeholder}
                  value={String(exercise[key] ?? '')}
                  onChange={handleField(key)}
                />
                <span className={styles.fieldHint}>{hint}</span>
              </div>
            ))}
          </div>

          {/* Notes toggle */}
          <div className={styles.notesSection}>
            {!showNotes ? (
              <button
                className={styles.notesToggle}
                onClick={() => setShowNotes(true)}
              >
                + Agregar nota técnica
              </button>
            ) : (
              <div className={styles.notesWrap} style={{ animation: 'fadeIn 0.2s ease' }}>
                <label className={styles.fieldLabel} htmlFor={`notes-${index}`}>
                  Notas técnicas
                </label>
                <textarea
                  id={`notes-${index}`}
                  className={`input ${styles.notesInput}`}
                  placeholder="ej: Bajar en 3 segundos, explosivo en la subida. Controlar el RIR."
                  value={exercise.notes ?? ''}
                  onChange={handleField('notes')}
                  rows={2}
                />
                <button
                  className={styles.notesToggle}
                  onClick={() => {
                    setShowNotes(false);
                    onChange({ ...exercise, notes: '' });
                  }}
                >
                  − Quitar nota
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
