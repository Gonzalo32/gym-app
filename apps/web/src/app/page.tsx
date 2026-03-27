'use client';

import { useState } from 'react';
import styles from './page.module.css';
import StudentSelector from '@/components/StudentSelector/StudentSelector';
import RoutineBuilder from '@/components/RoutineBuilder/RoutineBuilder';
import StudentView from '@/components/StudentView/StudentView';
import { IUser } from '@antigravity/shared';
import { api, setAuthToken } from '@/lib/api';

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

type Step = 'select-role' | 'select-student' | 'build-routine' | 'view-routine';
type Role = 'professor' | 'student' | null;

export default function HomePage() {
  const [step, setStep] = useState<Step>('select-role');
  const [role, setRole] = useState<Role>(null);
  const [selectedStudent, setSelectedStudent] = useState<IUser | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSelectRole = async (selectedRole: Role) => {
    setRole(selectedRole);
    if (selectedRole === 'professor') {
      try {
        setLoading(true);
        const { token } = await api.auth.mockLogin(MOCK_PROFESSOR.id);
        setAuthToken(token);
        setStep('select-student');
      } catch (err) {
        alert('Error login profesor: ' + err);
      } finally {
        setLoading(false);
      }
    } else {
      // If student, just go to selector, they will login after selecting themselves
      setAuthToken(null);
      setStep('select-student'); 
    }
  };

  const handleSelectStudent = async (student: IUser) => {
    try {
      setLoading(true);
      if (role === 'student') {
        const { token } = await api.auth.mockLogin(student.id);
        setAuthToken(token);
      }
      setSelectedStudent(student);
      setStep(role === 'professor' ? 'build-routine' : 'view-routine');
    } catch (err) {
      alert('Error logic alumno: ' + err);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (step === 'build-routine' || step === 'view-routine') {
      if (role === 'student') setAuthToken(null); // student un-logs when going back
      setStep('select-student');
      setSelectedStudent(null);
    } else if (step === 'select-student') {
      setAuthToken(null);
      setStep('select-role');
      setRole(null);
    }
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
          {step !== 'select-role' && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={handleBack}
            >
              ← Volver
            </button>
          )}

          {role === 'professor' && (
            <div className={styles.professorChip}>
              <div className={styles.professorAvatar}>
                {MOCK_PROFESSOR.name.charAt(0)}
              </div>
              <span className={styles.professorName}>{MOCK_PROFESSOR.name}</span>
            </div>
          )}
        </div>
      </header>

      {/* Content */}
      <div className={styles.content}>
        {step === 'select-role' && (
          <div className={styles.centered}>
            <div className={`card ${styles.roleSelector}`}>
              <h2 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>¿Cómo quieres acceder?</h2>
              <div className="flex gap-4">
                <button className="btn btn-primary" onClick={() => handleSelectRole('professor')}>
                  👨‍🏫 Soy Profesor
                </button>
                <button className="btn btn-ghost" onClick={() => handleSelectRole('student')}>
                  🏋️ Soy Alumno
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 'select-student' && (
          <div className={styles.centered}>
            <StudentSelector gymId={GYM_ID} onSelect={handleSelectStudent} />
          </div>
        )}

        {step === 'build-routine' && role === 'professor' && selectedStudent && (
          <RoutineBuilder
            professor={MOCK_PROFESSOR}
            student={selectedStudent}
            gymId={GYM_ID}
          />
        )}

        {step === 'view-routine' && role === 'student' && selectedStudent && (
          <StudentView student={selectedStudent} />
        )}
      </div>
    </div>
  );
}
