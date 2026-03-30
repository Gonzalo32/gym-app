'use client';

import styles from './page.module.css';
import RoutineBuilder from '@/components/RoutineBuilder/RoutineBuilder';
import { IUser } from '@antigravity/shared';
import { useEffect } from 'react';
import { api, setAuthToken } from '@/lib/api';

const MOCK_PROFESSOR: IUser = {
  id: 'user-001',
  name: 'Carlos López',
  email: 'carlos.lopez@antigravity.com',
  role: 'professor',
  gymId: 'gym-001',
  publicId: 'AG-0001',
  isActive: true,
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

const MOCK_STUDENT: IUser = {
  id: 'user-002',
  name: 'Ana García',
  email: 'ana@ejemplo.com',
  role: 'student',
  gymId: 'gym-001',
  publicId: 'AG-1234',
  isActive: true,
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

const GYM_ID = 'gym-001';

export default function HomePage() {
  
  // We login in the background so that API calls from RoutineBuilder work
  useEffect(() => {
    api.auth.mockLogin(MOCK_PROFESSOR.id)
      .then(({ token }) => setAuthToken(token))
      .catch(err => console.error('Error auto-login:', err));
  }, []);

  return (
    <div className={styles.appShell}>
      {/* Top Navbar */}
      <header className={styles.navbar}>
        <div className={styles.navBrand}>
          <span className={styles.navLogo}>🏋️</span>
          <span className={styles.navName}>Anti Gravity</span>
          <span className={styles.navTag}>Routine Builder</span>
        </div>

        <div className={styles.navRight}>
          <div className={styles.professorChip}>
            <div className={styles.professorAvatar}>
              {MOCK_PROFESSOR.name.charAt(0)}
            </div>
            <span className={styles.professorName}>{MOCK_PROFESSOR.name}</span>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className={styles.content}>
        <RoutineBuilder
          professor={MOCK_PROFESSOR}
          student={MOCK_STUDENT}
          gymId={GYM_ID}
        />
      </div>
    </div>
  );
}
