// apps/web/src/lib/api.ts
// Cliente HTTP para comunicarse con @antigravity/api

import { IExercise, IRoutine, IUser, CreateRoutineDto } from '@antigravity/shared';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api/v1';

let authToken: string | null = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
};

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { ...headers, ...options?.headers },
    ...options,
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.error?.message ?? 'Error desconocido');
  return body.data as T;
}

export const api = {
  auth: {
    mockLogin: (userId: string) => 
      request<{ token: string; user: IUser }>('/auth/mock-login', {
        method: 'POST',
        body: JSON.stringify({ userId }),
      }),
  },
  exercises: {
    list: (search?: string, muscleGroup?: string) => {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (muscleGroup) params.set('muscleGroup', muscleGroup);
      return request<IExercise[]>(`/exercises?${params.toString()}`);
    },
  },
  users: {
    studentsByGym: (gymId: string) =>
      request<IUser[]>(`/users/gym/${gymId}/students`),
  },
  routines: {
    list: () => request<IRoutine[]>('/routines'),
    byStudent: (studentId: string) =>
      request<IRoutine[]>(`/routines/student/${studentId}`),
    byProfessor: (professorId: string) =>
      request<IRoutine[]>(`/routines/professor/${professorId}`),
    create: (dto: CreateRoutineDto) =>
      request<IRoutine>('/routines', {
        method: 'POST',
        body: JSON.stringify(dto),
      }),
    update: (id: string, dto: Partial<IRoutine>) =>
      request<IRoutine>(`/routines/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(dto),
      }),
    delete: (id: string) =>
      request<{ deleted: boolean }>(`/routines/${id}`, { method: 'DELETE' }),
  },
};
