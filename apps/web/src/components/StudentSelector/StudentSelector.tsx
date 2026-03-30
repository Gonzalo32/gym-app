'use client';

import { useState, useEffect } from 'react';
import styles from './StudentSelector.module.css';
import { IUser } from '@antigravity/shared';
import { api } from '@/lib/api';

interface StudentSelectorProps {
  gymId: string;
  onSelect: (student: IUser) => void;
}

export default function StudentSelector({ gymId, onSelect }: StudentSelectorProps) {
  const [students, setStudents] = useState<IUser[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const load = async () => {
    if (loaded) return;
    setLoading(true);
    try {
      const data = await api.users.studentsByGym(gymId);
      setStudents(data);
      setLoaded(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [gymId]);

  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.publicId.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <h2 className={styles.title}>Seleccioná un alumno</h2>
        <p className={styles.subtitle}>Elegí a quién le vas a armar la rutina</p>
      </div>

      <div className={styles.searchRow}>
        <input
          id="student-search"
          className="input"
          type="text"
          placeholder="Buscar por nombre o ID (ej: AG-1234)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className={styles.list}>
        {loading && (
          <div className={styles.empty}>
            <span className={styles.spinner} />
            Cargando alumnos...
          </div>
        )}

        {!loading && loaded && filtered.length === 0 && (
          <div className={styles.empty}>
            <span>🤷</span> No encontramos alumnos con esa búsqueda
          </div>
        )}

        {!loading && filtered.map((student) => (
          <button
            key={student.id}
            id={`select-student-${student.id}`}
            className={styles.studentRow}
            onClick={() => onSelect(student)}
          >
            <div className={styles.avatar}>
              {student.name.charAt(0).toUpperCase()}
            </div>
            <div className={styles.info}>
              <span className={styles.name}>{student.name}</span>
              <span className={styles.pid}>{student.publicId}</span>
            </div>
            <span className={styles.arrow}>→</span>
          </button>
        ))}
      </div>
    </div>
  );
}
