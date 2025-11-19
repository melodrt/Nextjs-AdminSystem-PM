# Memoria del Proyecto - Sistema de Gestión de Proyectos (Project Management)

## 📋 Resumen del Proyecto

Este es un sistema completo de gestión de proyectos desarrollado siguiendo el tutorial de [ed-roh](https://github.com/ed-roh/project-management). El sistema permite gestionar proyectos, tareas, equipos y usuarios con una arquitectura moderna full-stack.

**Tutorial de Referencia:** [YouTube - Build a Complete Project Management Dashboard](https://www.youtube.com/watch?v=KAV8vo7hGAo&t=188s)

**Repositorio Base:** https://github.com/ed-roh/project-management

---

## 🛠️ Stack Tecnológico

### Frontend
- **Framework:** Next.js 14.2.5
- **Lenguaje:** TypeScript
- **Estilos:** Tailwind CSS 3.4.1
- **Estado Global:** Redux Toolkit 2.2.7, Redux Toolkit Query
- **UI Components:** Material UI 5.16.6
- **Data Grid:** Material UI Data Grid 7.12.0
- **Gráficos:** Recharts 2.12.7
- **Gantt Charts:** gantt-task-react 0.3.9
- **Drag & Drop:** react-dnd 16.0.1
- **Autenticación:** AWS Amplify 6.5.1
- **HTTP Client:** Axios 1.7.3
- **Utilidades:** date-fns, lodash, numeral

### Backend
- **Runtime:** Node.js
- **Framework:** Express 4.19.2
- **Lenguaje:** TypeScript 5.5.4
- **ORM:** Prisma 5.18.0
- **Base de Datos:** PostgreSQL
- **Seguridad:** Helmet 7.1.0
- **Middleware:** CORS, Morgan, Body-parser

### Cloud & DevOps
- **AWS Services:**
  - EC2 (Servidor)
  - RDS (Base de datos)
  - API Gateway
  - Amplify (Frontend hosting)
  - S3 (Almacenamiento)
  - Lambda (Funciones serverless)
  - Cognito (Autenticación)

---

## 📁 Estructura del Proyecto

```
project-management/
├── client/                 # Aplicación Next.js (Frontend)
│   ├── public/            # Archivos estáticos
│   ├── src/               # Código fuente
│   │   └── app/           # App Router de Next.js
│   ├── .env.example       # Ejemplo de variables de entorno
│   ├── .env.local         # Variables de entorno locales
│   ├── package.json       # Dependencias del frontend
│   ├── tailwind.config.ts # Configuración de Tailwind
│   └── tsconfig.json      # Configuración de TypeScript
│
├── server/                # API Express (Backend)
│   ├── prisma/            # Configuración de Prisma
│   │   ├── schema.prisma  # Esquema de base de datos
│   │   ├── seed.ts        # Script de seeding
│   │   └── seedData/      # Datos de ejemplo
│   ├── src/               # Código fuente del servidor
│   ├── .env.example       # Ejemplo de variables de entorno
│   ├── package.json       # Dependencias del backend
│   └── tsconfig.json      # Configuración de TypeScript
│
├── README.md              # Documentación principal
└── MEMORIA_PROYECTO.md    # Este archivo (memoria del desarrollo)
```

---

## 🗄️ Modelo de Datos (Prisma Schema)

### Entidades Principales

1. **User (Usuario)**
   - `userId` (PK)
   - `cognitoId` (único, para AWS Cognito)
   - `username` (único)
   - `profilePictureUrl` (opcional)
   - `teamId` (FK a Team)

2. **Team (Equipo)**
   - `id` (PK)
   - `teamName`
   - `productOwnerUserId` (opcional)
   - `projectManagerUserId` (opcional)

3. **Project (Proyecto)**
   - `id` (PK)
   - `name`
   - `description` (opcional)
   - `startDate` (opcional)
   - `endDate` (opcional)

4. **ProjectTeam (Relación Proyecto-Equipo)**
   - `id` (PK)
   - `teamId` (FK)
   - `projectId` (FK)

5. **Task (Tarea)**
   - `id` (PK)
   - `title`
   - `description` (opcional)
   - `status` (opcional)
   - `priority` (opcional)
   - `tags` (opcional)
   - `startDate` (opcional)
   - `dueDate` (opcional)
   - `points` (opcional, para story points)
   - `projectId` (FK)
   - `authorUserId` (FK)
   - `assignedUserId` (FK, opcional)

6. **TaskAssignment (Asignación de Tareas)**
   - `id` (PK)
   - `userId` (FK)
   - `taskId` (FK)

7. **Attachment (Adjunto)**
   - `id` (PK)
   - `fileURL`
   - `fileName` (opcional)
   - `taskId` (FK)
   - `uploadedById` (FK)

8. **Comment (Comentario)**
   - `id` (PK)
   - `text`
   - `taskId` (FK)
   - `userId` (FK)

### Relaciones
- User ↔ Team (muchos a uno)
- User ↔ Task (autor y asignado)
- Project ↔ Team (muchos a muchos vía ProjectTeam)
- Project ↔ Task (uno a muchos)
- Task ↔ User (asignaciones múltiples vía TaskAssignment)
- Task ↔ Attachment (uno a muchos)
- Task ↔ Comment (uno a muchos)

---

## 🚀 Etapas de Desarrollo

### ✅ Etapa 0: Preparación y Análisis
- [x] Clonar repositorio base
- [x] Analizar estructura del proyecto
- [x] Revisar modelo de datos
- [x] Crear memoria del proyecto
- [ ] Revisar tutorial de YouTube completo

### 📦 Etapa 1: Configuración Inicial del Entorno
- [ ] Instalar Node.js y npm
- [ ] Instalar PostgreSQL
- [ ] Instalar PgAdmin
- [ ] Configurar variables de entorno (.env)
- [ ] Instalar dependencias del cliente (`npm i` en client/)
- [ ] Instalar dependencias del servidor (`npm i` en server/)

### 🗄️ Etapa 2: Configuración de Base de Datos
- [ ] Configurar conexión a PostgreSQL
- [ ] Configurar Prisma (`npx prisma generate`)
- [ ] Ejecutar migraciones (`npx prisma migrate dev --name init`)
- [ ] Ejecutar seed de datos (`npm run seed`)
- [ ] Verificar datos en PgAdmin

### 🔧 Etapa 3: Configuración del Backend
- [x] Configurar Express server
- [x] Configurar middleware (CORS, Helmet, Morgan)
- [x] Crear estructura de rutas
- [x] Implementar controladores
- [x] Configurar Prisma Client
- [x] Implementar manejo de errores
- [ ] Probar endpoints con Postman/Thunder Client

**Progreso:**
- ✅ Controladores completos para Proyectos (CRUD completo: get, getById, create, update, delete)
- ✅ Controladores completos para Tareas (CRUD completo: get, getById, create, update, updateStatus, delete, getUserTasks)
- ✅ Controladores completos para Equipos (CRUD completo: get, getById, create, update, delete)
- ✅ Controladores completos para Comentarios (CRUD completo: get, getById, create, update, delete)
- ✅ Controladores completos para Adjuntos (CRUD completo: get, getById, create, update, delete)
- ✅ Rutas configuradas para todos los recursos
- ✅ Relaciones entre entidades implementadas correctamente

### 🎨 Etapa 4: Configuración del Frontend
- [x] Configurar Next.js App Router
- [x] Configurar Tailwind CSS
- [x] Configurar Redux Toolkit Store
- [x] Configurar Redux Toolkit Query
- [x] Configurar Material UI Theme
- [x] Crear estructura de componentes
- [x] Configurar rutas y navegación

**Progreso:**
- ✅ API del frontend actualizada con todos los endpoints del backend
- ✅ Hooks de Redux Toolkit Query para: Proyectos, Tareas, Equipos, Comentarios, Adjuntos
- ✅ Mutaciones y queries implementadas para todas las operaciones CRUD
- ✅ Tipos TypeScript actualizados para todas las entidades

### 🔐 Etapa 5: Autenticación (AWS Cognito)
- [ ] Configurar AWS Cognito User Pool
- [ ] Configurar AWS Amplify en el frontend
- [ ] Implementar login
- [ ] Implementar registro
- [ ] Implementar logout
- [ ] Implementar protección de rutas
- [ ] Sincronizar usuarios con base de datos

### 📊 Etapa 6: Dashboard Principal
- [ ] Crear layout principal
- [ ] Implementar sidebar/navegación
- [ ] Crear componente de dashboard
- [ ] Implementar widgets de estadísticas
- [ ] Integrar gráficos con Recharts
- [ ] Implementar filtros y búsqueda

### 👥 Etapa 7: Gestión de Equipos
- [x] Backend: CRUD completo de equipos implementado
- [x] Backend: Asignación de Product Owner y Project Manager
- [x] Backend: Listado de miembros del equipo
- [x] Frontend: API hooks para gestión de equipos
- [ ] Frontend: Crear página de equipos
- [ ] Frontend: Implementar UI para CRUD de equipos
- [ ] Frontend: Gestionar relaciones usuario-equipo en UI

### 📁 Etapa 8: Gestión de Proyectos
- [x] Backend: CRUD completo de proyectos implementado
- [x] Backend: Asignación de equipos a proyectos
- [x] Frontend: API hooks para gestión de proyectos
- [ ] Frontend: Crear página de proyectos
- [ ] Frontend: Implementar UI para CRUD de proyectos
- [ ] Frontend: Vista de lista de proyectos
- [ ] Frontend: Vista de detalle de proyecto
- [ ] Frontend: Filtros y búsqueda de proyectos

### ✅ Etapa 9: Gestión de Tareas
- [x] Backend: CRUD completo de tareas implementado
- [x] Backend: Asignación de tareas a usuarios
- [x] Frontend: API hooks para gestión de tareas
- [ ] Frontend: Crear página de tareas
- [ ] Frontend: Implementar UI para CRUD de tareas
- [ ] Frontend: Implementar drag & drop (react-dnd)
- [ ] Frontend: Vista de tabla con Material UI Data Grid
- [ ] Frontend: Vista de Kanban board
- [ ] Frontend: Vista de Gantt chart (gantt-task-react)
- [ ] Frontend: Filtros por estado, prioridad, asignado
- [ ] Frontend: Sistema de tags

### 💬 Etapa 10: Comentarios y Adjuntos
- [x] Backend: Sistema completo de comentarios (CRUD)
- [x] Backend: Sistema completo de adjuntos (CRUD)
- [x] Frontend: API hooks para comentarios y adjuntos
- [ ] Frontend: Implementar UI para comentarios en tareas
- [ ] Frontend: Implementar carga de archivos (preparación para S3)
- [ ] Frontend: Mostrar adjuntos en tareas
- [ ] Frontend: Gestión de archivos en UI

### 📈 Etapa 11: Reportes y Analytics
- [ ] Implementar gráficos de progreso
- [ ] Reportes de productividad
- [ ] Métricas de equipo
- [ ] Exportación de datos

### ☁️ Etapa 12: Despliegue en AWS (Opcional)
- [ ] Configurar AWS RDS
- [ ] Configurar AWS EC2 para backend
- [ ] Configurar AWS Amplify para frontend
- [ ] Configurar AWS S3 para archivos
- [ ] Configurar AWS Lambda si es necesario
- [ ] Configurar dominio y SSL
- [ ] Testing en producción

### 🧪 Etapa 13: Testing y Optimización
- [ ] Testing de endpoints
- [ ] Testing de componentes
- [ ] Optimización de consultas
- [ ] Optimización de rendimiento
- [ ] Corrección de bugs
- [ ] Documentación final

---

## ⚙️ Configuración de Variables de Entorno

### Server (.env)
```env
PORT=5000
DATABASE_URL="postgresql://usuario:password@localhost:5432/project_management?schema=public"
```

### Client (.env.local)
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
```

---

## 📝 Comandos Útiles

### Backend
```bash
cd server
npm install                    # Instalar dependencias
npx prisma generate           # Generar Prisma Client
npx prisma migrate dev        # Ejecutar migraciones
npm run seed                  # Poblar base de datos
npm run dev                   # Modo desarrollo
npm run build                 # Compilar TypeScript
npm start                     # Iniciar producción
```

### Frontend
```bash
cd client
npm install                   # Instalar dependencias
npm run dev                   # Modo desarrollo (puerto 3000)
npm run build                 # Compilar para producción
npm start                     # Iniciar producción
npm run lint                  # Linter
```

### Base de Datos
```sql
-- Resetear secuencia de IDs
SELECT setval(pg_get_serial_sequence('"User"', 'userId'), coalesce(max("userId")+1, 1), false) FROM "User";
```

---

## 📚 Recursos Adicionales

- [Tutorial en YouTube](https://www.youtube.com/watch?v=KAV8vo7hGAo&t=188s)
- [Repositorio GitHub](https://github.com/ed-roh/project-management)
- [Documentación de Next.js](https://nextjs.org/docs)
- [Documentación de Prisma](https://www.prisma.io/docs)
- [Documentación de Redux Toolkit](https://redux-toolkit.js.org/)
- [Documentación de AWS Amplify](https://docs.amplify.aws/)

---

## 📅 Notas de Desarrollo

### Fecha de Inicio: 18 de Noviembre, 2025

### Progreso Actual:
- ✅ Repositorio clonado
- ✅ Estructura analizada
- ✅ Memoria creada
- ✅ Backend: Controladores y rutas completas para todos los recursos
- ✅ Backend: CRUD completo para Proyectos, Tareas, Equipos, Comentarios y Adjuntos
- ✅ Frontend: API actualizada con todos los endpoints
- ✅ Frontend: Hooks de Redux Toolkit Query para todas las operaciones
- ⏳ Pendiente: Completar UI del frontend para todas las funcionalidades

---

## 🔄 Actualizaciones de la Memoria

Esta memoria se actualizará conforme avance el desarrollo del proyecto, documentando cada etapa completada, decisiones técnicas tomadas, y cualquier cambio relevante en la arquitectura o funcionalidades.

