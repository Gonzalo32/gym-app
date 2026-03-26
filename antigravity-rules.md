# 🏋️ Anti Gravity — Project Rules v1.0

> Estas rules aplican a todo el monorepo. Todo el equipo debe respetarlas sin excepción.
> IDE: Google AI Studio (Gemini). Stack: TypeScript · Node/Express · MongoDB · React Native (Expo) · Next.js · Turborepo.

---

## 1. Estructura del Monorepo

```
antigravity/
├── apps/
│   ├── mobile/          # React Native + Expo
│   └── web/             # Next.js 14 (App Router)
├── packages/
│   ├── api/             # Express backend
│   ├── shared/          # Tipos, utils y constantes compartidas
│   └── ui/              # Componentes UI compartidos (opcional)
├── turbo.json
├── package.json         # Root (workspaces)
└── .env.example
```

### Reglas de estructura
- Nunca importar desde `apps/` hacia otros `apps/` directamente. Usar `packages/shared`.
- Toda lógica de negocio reutilizable va en `packages/shared`.
- Cada `app` y `package` tiene su propio `tsconfig.json` que extiende el root.

---

## 2. Naming Conventions

### Archivos y carpetas
| Tipo | Convención | Ejemplo |
|---|---|---|
| Carpetas | `kebab-case` | `routine-builder/` |
| Archivos TS | `camelCase` | `routineService.ts` |
| Componentes React | `PascalCase` | `RoutineCard.tsx` |
| Tipos / Interfaces | `PascalCase` | `IRoutine.ts` |
| Constantes | `UPPER_SNAKE_CASE` | `MAX_EXERCISES = 50` |
| Variables / funciones | `camelCase` | `getUserById()` |
| Rutas API | `kebab-case` | `/api/v1/routine-builder` |

### Prefijos de interfaces
- Modelos de DB: `I` prefix → `IUser`, `IRoutine`, `IGym`
- DTOs: `Dto` suffix → `CreateRoutineDto`, `UpdateUserDto`
- Responses: `Res` suffix → `RoutineRes`, `UserRes`

---

## 3. Arquitectura del Backend (`packages/api`)

### Estructura de carpetas

```
packages/api/
├── src/
│   ├── config/
│   │   ├── db.ts           # Conexión MongoDB
│   │   └── env.ts          # Variables de entorno tipadas
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.routes.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.middleware.ts
│   │   ├── user/
│   │   │   ├── user.routes.ts
│   │   │   ├── user.controller.ts
│   │   │   ├── user.service.ts
│   │   │   ├── user.model.ts
│   │   │   └── user.dto.ts
│   │   ├── gym/
│   │   ├── routine/
│   │   └── exercise/
│   ├── shared/
│   │   ├── middlewares/
│   │   │   ├── error.middleware.ts
│   │   │   ├── auth.guard.ts
│   │   │   └── validate.middleware.ts
│   │   ├── utils/
│   │   │   ├── response.util.ts  # Formato estándar de respuestas
│   │   │   └── logger.ts
│   │   └── types/
│   │       └── express.d.ts      # Extensión de tipos de Express
│   ├── app.ts              # Setup de Express (middlewares globales)
│   └── server.ts           # Entry point (listen)
├── package.json
└── tsconfig.json
```

### Regla de módulos
Cada entidad del dominio tiene su propia carpeta con exactamente estos archivos:
- `*.routes.ts` — solo define rutas y llama al controller
- `*.controller.ts` — maneja req/res, no tiene lógica de negocio
- `*.service.ts` — toda la lógica de negocio, llama al model
- `*.model.ts` — Schema de Mongoose
- `*.dto.ts` — tipos de entrada/salida

---

## 4. Patrón de Rutas (Routes)

```typescript
// user.routes.ts
import { Router } from 'express';
import { authGuard } from '@/shared/middlewares/auth.guard';
import { validateDto } from '@/shared/middlewares/validate.middleware';
import { UserController } from './user.controller';
import { CreateUserDto } from './user.dto';

const router = Router();
const controller = new UserController();

// GET    /api/v1/users
// GET    /api/v1/users/:id
// POST   /api/v1/users
// PATCH  /api/v1/users/:id
// DELETE /api/v1/users/:id

router.get('/', authGuard, controller.getAll);
router.get('/:id', authGuard, controller.getById);
router.post('/', validateDto(CreateUserDto), controller.create);
router.patch('/:id', authGuard, validateDto(UpdateUserDto), controller.update);
router.delete('/:id', authGuard, controller.remove);

export default router;
```

### Reglas de rutas
- Siempre versionar: `/api/v1/...`
- Usar sustantivos en plural: `/users`, `/gyms`, `/routines`
- Nunca verbos en la URL: ❌ `/getUser` ✅ `GET /users/:id`
- Anidar máximo un nivel: `/routines/:id/exercises` ✅ — `/gyms/:id/professors/:profId/routines/:routineId` ❌

---

## 5. Patrón de Controllers

```typescript
// user.controller.ts
import { Request, Response, NextFunction } from 'express';
import { UserService } from './user.service';
import { sendSuccess, sendError } from '@/shared/utils/response.util';

export class UserController {
  private service = new UserService();

  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const users = await this.service.findAll();
      sendSuccess(res, users);
    } catch (error) {
      next(error); // Siempre delegar errores al error middleware
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await this.service.findById(req.params.id);
      sendSuccess(res, user);
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await this.service.create(req.body);
      sendSuccess(res, user, 201);
    } catch (error) {
      next(error);
    }
  };
}
```

### Reglas de controllers
- Nunca contienen lógica de negocio (queries, validaciones de dominio, cálculos).
- Siempre usan `try/catch` y delegan al `next(error)`.
- Siempre usan `sendSuccess` / `sendError` de `response.util.ts`.
- Los métodos son arrow functions (para mantener el contexto de `this`).

---

## 6. Patrón de Services

```typescript
// user.service.ts
import { UserModel } from './user.model';
import { CreateUserDto, UpdateUserDto } from './user.dto';
import { AppError } from '@/shared/utils/app-error';

export class UserService {
  async findAll() {
    return UserModel.find().select('-password');
  }

  async findById(id: string) {
    const user = await UserModel.findById(id).select('-password');
    if (!user) throw new AppError('Usuario no encontrado', 404);
    return user;
  }

  async create(dto: CreateUserDto) {
    const exists = await UserModel.findOne({ email: dto.email });
    if (exists) throw new AppError('El email ya está registrado', 409);
    return UserModel.create(dto);
  }

  async update(id: string, dto: UpdateUserDto) {
    const user = await UserModel.findByIdAndUpdate(id, dto, { new: true });
    if (!user) throw new AppError('Usuario no encontrado', 404);
    return user;
  }

  async remove(id: string) {
    const user = await UserModel.findByIdAndDelete(id);
    if (!user) throw new AppError('Usuario no encontrado', 404);
    return { deleted: true };
  }
}
```

### Reglas de services
- Toda la lógica de negocio vive acá.
- Nunca acceden a `req` ni `res` — son independientes de Express.
- Siempre lanzan `AppError` (nunca strings o Error genérico).
- Las queries a Mongo siempre van en el service (nunca en el controller).

---

## 7. Patrón de Models (Mongoose)

```typescript
// user.model.ts
import { Schema, model, Document } from 'mongoose';

export type UserRole = 'student' | 'professor' | 'gym_admin' | 'super_admin';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  gymId?: string;        // Referencia al gimnasio (si aplica)
  publicId: string;      // ID público para que el profesor lo busque
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name:      { type: String, required: true, trim: true },
    email:     { type: String, required: true, unique: true, lowercase: true },
    password:  { type: String, required: true, select: false },
    role:      { type: String, enum: ['student', 'professor', 'gym_admin', 'super_admin'], required: true },
    gymId:     { type: Schema.Types.ObjectId, ref: 'Gym' },
    publicId:  { type: String, unique: true },   // Ej: "AG-4821"
    isActive:  { type: Boolean, default: true },
  },
  {
    timestamps: true,          // createdAt y updatedAt automáticos
    versionKey: false,         // Elimina __v
  }
);

export const UserModel = model<IUser>('User', UserSchema);
```

### Reglas de models
- Siempre definir la interface `I<Model>` antes del Schema.
- Siempre usar `timestamps: true` y `versionKey: false`.
- Nunca guardar passwords en texto plano (hashear en el service antes de crear).
- Los campos `select: false` se usan para datos sensibles (password, tokens).
- Las referencias entre documentos usan `Schema.Types.ObjectId` + `ref`.

---

## 8. Formato estándar de respuestas API

```typescript
// shared/utils/response.util.ts

export const sendSuccess = (res: Response, data: unknown, statusCode = 200) => {
  res.status(statusCode).json({
    success: true,
    data,
  });
};

export const sendError = (res: Response, message: string, statusCode = 500) => {
  res.status(statusCode).json({
    success: false,
    error: { message },
  });
};
```

Toda respuesta de la API sigue este formato:
```json
// Éxito
{ "success": true, "data": { ... } }

// Error
{ "success": false, "error": { "message": "..." } }
```

---

## 9. Manejo de Errores

```typescript
// shared/utils/app-error.ts
export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 500,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

// shared/middlewares/error.middleware.ts
export const errorMiddleware = (err, req, res, next) => {
  if (err instanceof AppError) {
    return sendError(res, err.message, err.statusCode);
  }
  console.error(err);
  return sendError(res, 'Error interno del servidor', 500);
};
```

### Reglas de errores
- Siempre usar `AppError` para errores de dominio.
- El `error.middleware.ts` es el único lugar que responde errores al cliente.
- Nunca hacer `console.log` en producción — usar el logger.
- Los errores de validación de Mongoose se capturan en el error middleware.

---

## 10. Variables de entorno

```bash
# .env.example — commitear este archivo, nunca el .env real
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/antigravity
JWT_SECRET=your-secret-here
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your-refresh-secret
JWT_REFRESH_EXPIRES_IN=30d
# STRIPE_SECRET_KEY=  # Para más adelante
```

```typescript
// config/env.ts — siempre tipar las env vars
export const env = {
  nodeEnv:    process.env.NODE_ENV ?? 'development',
  port:       Number(process.env.PORT) ?? 3000,
  mongoUri:   process.env.MONGODB_URI!,
  jwtSecret:  process.env.JWT_SECRET!,
  jwtExpires: process.env.JWT_EXPIRES_IN ?? '7d',
} as const;
```

### Reglas de env
- Nunca acceder a `process.env` directamente en el código — siempre a través de `env.ts`.
- El `.env` nunca se commitea. Solo `.env.example` va al repo.
- Las variables con `!` (non-null assertion) deben validarse al iniciar el servidor.

---

## 11. Git & Commits

### Branches
```
main          → producción (protegida, solo merge via PR)
develop       → integración
feature/xxx   → nuevas funcionalidades
fix/xxx       → corrección de bugs
chore/xxx     → tareas de configuración/infra
```

### Commits (Conventional Commits)
```
feat: add routine creation endpoint
fix: correct publicId generation for new users
chore: setup turborepo config
docs: update API rules
refactor: extract validation logic to middleware
```

### Reglas de git
- Nunca pushear directo a `main` o `develop`.
- Todo cambio entra por PR con al menos 1 review del compañero.
- Los commits en inglés, descriptivos y en presente.
- Un commit = una sola cosa (no mezclar feat + fix en el mismo commit).

---

## 12. Roles del sistema

```
super_admin   → Dueño de la plataforma (nosotros)
gym_admin     → Dueño/admin del gimnasio suscripto
professor     → Profesor del gimnasio, crea rutinas
student       → Alumno, tiene publicId, recibe rutinas
```

Cada endpoint debe validar el rol con el `authGuard` antes de procesar.

---

## 13. Checklist antes de mergear un PR

- [ ] No hay `console.log` olvidados
- [ ] Todos los errores usan `AppError` y van por `next(error)`
- [ ] Las rutas nuevas están versionadas (`/api/v1/...`)
- [ ] Los models tienen la interface `I<Model>` definida
- [ ] No hay lógica de negocio en controllers
- [ ] `.env` no fue commiteado
- [ ] Los tipos están en `shared/` si son reutilizables
- [ ] El naming sigue las convenciones de la sección 2

