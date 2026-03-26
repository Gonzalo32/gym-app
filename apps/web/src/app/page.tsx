'use client';

import { useState } from 'react';
import styles from './page.module.css';
import StudentSelector from '@/components/StudentSelector/StudentSelector';
import RoutineBuilder from '@/components/RoutineBuilder/RoutineBuilder';
import { IUser } from '@antigravity/shared';

// Professor mockeado hasta implementar auth real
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

const GYM_ID = 'gym-001';

type Step = 'select-student' | 'build-routine';

export default function HomePage() {
  const [step, setStep] = useState<Step>('select-student');
  const [selectedStudent, setSelectedStudent] = useState<IUser | null>(null);

  const handleSelectStudent = (student: IUser) => {
    setSelectedStudent(student);
    setStep('build-routine');
  };

  const handleBack = () => {
    setStep('select-student');
    setSelectedStudent(null);
  };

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
          {step === 'build-routine' && selectedStudent && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={handleBack}
              id="back-to-students-btn"
            >
              ← Cambiar alumno
            </button>
          )}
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
        {step === 'select-student' && (
          <div className={styles.centered}>
            <StudentSelector gymId={GYM_ID} onSelect={handleSelectStudent} />
          </div>
        )}

        {step === 'build-routine' && selectedStudent && (
          <RoutineBuilder
            professor={MOCK_PROFESSOR}
            student={selectedStudent}
            gymId={GYM_ID}
          />
        )}
      </div>
    </div>
  );
}
