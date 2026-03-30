'use client';

import { useState, useEffect } from 'react';
import styles from './StudentView.module.css';
import { IUser, IRoutine, IDayRoutine } from '@antigravity/shared';
import { api } from '@/lib/api';

interface StudentViewProps {
  student: IUser;
}

export default function StudentView({ student }: StudentViewProps) {
  const [routines, setRoutines] = useState<IRoutine[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedDay, setExpandedDay] = useState<string | null>(null);

  useEffect(() => {
    const loadRoutine = async () => {
      try {
        const data = await api.routines.byStudent(student.id);
        setRoutines(data);
      } catch (err) {
        console.error('Error fetching routine:', err);
      } finally {
        setLoading(false);
      }
    };
    loadRoutine();
  }, [student.id]);

  const toggleDay = (dayId: string) => {
    setExpandedDay(expandedDay === dayId ? null : dayId);
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon}>⏳</span>
          <h3>Cargando tu rutina...</h3>
        </div>
      </div>
    );
  }

  // Find active routine, or just take the first one
  const activeRoutine = routines.find(r => r.isActive) || routines[0];

  if (!activeRoutine) {
    return (
      <div className={styles.container}>
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon}>📭</span>
          <h3>Aún no tienes rutinas</h3>
          <p>Tu profesor está preparando algo especial para ti. Vuelve pronto.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.headerTitle}>Mi Rutina</h1>
        <p className={styles.headerSubtitle}>{activeRoutine.name}</p>
        
        <div className={styles.routineInfo}>
          <span className="badge badge-purple">🎯 Activa</span>
          <span className="badge badge-teal">🏋️ Profesor: {activeRoutine.professorId}</span>
        </div>
      </header>

      <div className={styles.daysList}>
        {activeRoutine.days.map((day: IDayRoutine) => (
          <div key={day.id} className={styles.dayCard}>
            <button 
              className={styles.dayHeader} 
              onClick={() => toggleDay(day.id)}
              aria-expanded={expandedDay === day.id}
            >
              <div className={styles.dayTitle}>
                <span className={styles.dayIcon}>📅</span>
                <span>{day.dayName}</span>
              </div>
              <span className={`${styles.chevron} ${expandedDay === day.id ? styles.chevronOpen : ''}`}>
                ▼
              </span>
            </button>

            {expandedDay === day.id && (
              <div className={styles.dayContent}>
                <div className={styles.exercisesList}>
                  {day.exercises.map((ex, index) => (
                    <div key={ex.exerciseId} className={styles.exerciseItem}>
                      <div className={styles.exerciseHeader}>
                        <span className={styles.exerciseName}>{ex.exerciseName}</span>
                        <span className={styles.exerciseOrder}>#{index + 1}</span>
                      </div>
                      
                      <div className={styles.exerciseDetails}>
                        <span className={styles.detailBadge}>
                          Repeticiones: <strong>{ex.reps}</strong>
                        </span>
                        <span className={styles.detailBadge}>
                          Series: <strong>{ex.sets}</strong>
                        </span>
                        <span className={styles.detailBadge}>
                          Peso: <strong>{ex.weight}</strong>
                        </span>
                        <span className={styles.detailBadge}>
                          Descanso: <strong>{ex.restTime}</strong>
                        </span>
                      </div>

                      {ex.notes && (
                        <div className={styles.exerciseNotes}>
                          "{ex.notes}"
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
