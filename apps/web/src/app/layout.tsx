import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Anti Gravity — Routine Builder',
  description: 'Panel para profesores de gimnasio: armá rutinas de entrenamiento personalizadas para tus alumnos.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
