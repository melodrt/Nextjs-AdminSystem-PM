# Guía de Endpoints del Backend - Project Management API

## 📋 Información General

**Base URL:** `http://localhost:5000` (o el puerto configurado en `.env`)

**Formato:** JSON

**Headers:**
```
Content-Type: application/json
```

---

## 🏠 Home

### GET /
**Descripción:** Ruta de prueba del servidor

**Respuesta:**
```
"This is home route"
```

---

## 📁 Proyectos

### GET /projects
**Descripción:** Obtener todos los proyectos

**Respuesta:**
```json
[
  {
    "id": 1,
    "name": "Proyecto Ejemplo",
    "description": "Descripción del proyecto",
    "startDate": "2024-01-01T00:00:00.000Z",
    "endDate": null,
    "tasks": [],
    "projectTeams": []
  }
]
```

### GET /projects/:id
**Descripción:** Obtener un proyecto por ID

**Parámetros:**
- `id` (path): ID del proyecto

**Respuesta:**
```json
{
  "id": 1,
  "name": "Proyecto Ejemplo",
  "description": "Descripción del proyecto",
  "startDate": "2024-01-01T00:00:00.000Z",
  "endDate": null,
  "tasks": [],
  "projectTeams": []
}
```

### POST /projects
**Descripción:** Crear un nuevo proyecto

**Body:**
```json
{
  "name": "Nuevo Proyecto",
  "description": "Descripción del nuevo proyecto",
  "startDate": "2024-01-01",
  "endDate": "2024-12-31",
  "teamIds": [1, 2]
}
```

**Respuesta:**
```json
{
  "id": 2,
  "name": "Nuevo Proyecto",
  "description": "Descripción del nuevo proyecto",
  "startDate": "2024-01-01T00:00:00.000Z",
  "endDate": "2024-12-31T00:00:00.000Z",
  "projectTeams": []
}
```

### PUT /projects/:id
**Descripción:** Actualizar un proyecto

**Parámetros:**
- `id` (path): ID del proyecto

**Body:**
```json
{
  "name": "Proyecto Actualizado",
  "description": "Nueva descripción",
  "startDate": "2024-02-01",
  "endDate": "2024-12-31",
  "teamIds": [1]
}
```

### DELETE /projects/:id
**Descripción:** Eliminar un proyecto

**Parámetros:**
- `id` (path): ID del proyecto

**Respuesta:**
```json
{
  "message": "Project deleted successfully"
}
```

---

## ✅ Tareas

### GET /tasks
**Descripción:** Obtener todas las tareas de un proyecto

**Query Parameters:**
- `projectId` (required): ID del proyecto

**Ejemplo:** `GET /tasks?projectId=1`

**Respuesta:**
```json
[
  {
    "id": 1,
    "title": "Tarea Ejemplo",
    "description": "Descripción de la tarea",
    "status": "To Do",
    "priority": "High",
    "tags": "urgent,frontend",
    "startDate": "2024-01-01T00:00:00.000Z",
    "dueDate": "2024-01-15T00:00:00.000Z",
    "points": 5,
    "projectId": 1,
    "authorUserId": 1,
    "assignedUserId": 2,
    "author": {},
    "assignee": {},
    "comments": [],
    "attachments": []
  }
]
```

### GET /tasks/:id
**Descripción:** Obtener una tarea por ID

**Parámetros:**
- `id` (path): ID de la tarea

### GET /tasks/user/:userId
**Descripción:** Obtener todas las tareas de un usuario (como autor o asignado)

**Parámetros:**
- `userId` (path): ID del usuario

### POST /tasks
**Descripción:** Crear una nueva tarea

**Body:**
```json
{
  "title": "Nueva Tarea",
  "description": "Descripción de la tarea",
  "status": "To Do",
  "priority": "High",
  "tags": "urgent",
  "startDate": "2024-01-01",
  "dueDate": "2024-01-15",
  "points": 5,
  "projectId": 1,
  "authorUserId": 1,
  "assignedUserId": 2
}
```

### PUT /tasks/:id
**Descripción:** Actualizar una tarea

**Parámetros:**
- `id` (path): ID de la tarea

**Body:**
```json
{
  "title": "Tarea Actualizada",
  "status": "Work In Progress",
  "priority": "Medium",
  "assignedUserId": 3
}
```

### PATCH /tasks/:taskId/status
**Descripción:** Actualizar solo el estado de una tarea

**Parámetros:**
- `taskId` (path): ID de la tarea

**Body:**
```json
{
  "status": "Completed"
}
```

### DELETE /tasks/:id
**Descripción:** Eliminar una tarea

**Parámetros:**
- `id` (path): ID de la tarea

---

## 👥 Equipos

### GET /teams
**Descripción:** Obtener todos los equipos

**Respuesta:**
```json
[
  {
    "id": 1,
    "teamName": "Equipo Desarrollo",
    "productOwnerUserId": 1,
    "projectManagerUserId": 2,
    "productOwnerUsername": "usuario1",
    "projectManagerUsername": "usuario2",
    "user": [],
    "projectTeams": []
  }
]
```

### GET /teams/:id
**Descripción:** Obtener un equipo por ID

### POST /teams
**Descripción:** Crear un nuevo equipo

**Body:**
```json
{
  "teamName": "Nuevo Equipo",
  "productOwnerUserId": 1,
  "projectManagerUserId": 2
}
```

### PUT /teams/:id
**Descripción:** Actualizar un equipo

**Body:**
```json
{
  "teamName": "Equipo Actualizado",
  "productOwnerUserId": 3,
  "projectManagerUserId": 4
}
```

### DELETE /teams/:id
**Descripción:** Eliminar un equipo

---

## 👤 Usuarios

### GET /users
**Descripción:** Obtener todos los usuarios

### GET /users/:cognitoId
**Descripción:** Obtener un usuario por Cognito ID

**Parámetros:**
- `cognitoId` (path): ID de Cognito del usuario

### POST /users
**Descripción:** Crear un nuevo usuario

**Body:**
```json
{
  "username": "nuevo_usuario",
  "cognitoId": "cognito-id-123",
  "profilePictureUrl": "i1.jpg",
  "teamId": 1
}
```

---

## 💬 Comentarios

### GET /comments
**Descripción:** Obtener todos los comentarios

**Query Parameters:**
- `taskId` (optional): Filtrar por ID de tarea

**Ejemplo:** `GET /comments?taskId=1`

### GET /comments/:id
**Descripción:** Obtener un comentario por ID

### POST /comments
**Descripción:** Crear un nuevo comentario

**Body:**
```json
{
  "text": "Este es un comentario",
  "taskId": 1,
  "userId": 1
}
```

### PUT /comments/:id
**Descripción:** Actualizar un comentario

**Body:**
```json
{
  "text": "Comentario actualizado"
}
```

### DELETE /comments/:id
**Descripción:** Eliminar un comentario

---

## 📎 Adjuntos

### GET /attachments
**Descripción:** Obtener todos los adjuntos

**Query Parameters:**
- `taskId` (optional): Filtrar por ID de tarea

**Ejemplo:** `GET /attachments?taskId=1`

### GET /attachments/:id
**Descripción:** Obtener un adjunto por ID

### POST /attachments
**Descripción:** Crear un nuevo adjunto

**Body:**
```json
{
  "fileURL": "https://example.com/file.pdf",
  "fileName": "documento.pdf",
  "taskId": 1,
  "uploadedById": 1
}
```

### PUT /attachments/:id
**Descripción:** Actualizar un adjunto

**Body:**
```json
{
  "fileURL": "https://example.com/file-updated.pdf",
  "fileName": "documento-actualizado.pdf"
}
```

### DELETE /attachments/:id
**Descripción:** Eliminar un adjunto

---

## 🔍 Búsqueda

### GET /search
**Descripción:** Buscar en proyectos, tareas y usuarios

**Query Parameters:**
- `query` (required): Término de búsqueda

**Ejemplo:** `GET /search?query=proyecto`

**Respuesta:**
```json
{
  "tasks": [],
  "projects": [],
  "users": []
}
```

---

## 🧪 Ejemplos de Prueba con cURL

### Probar que el servidor está funcionando:
```bash
curl http://localhost:5000/
```

### Obtener todos los proyectos:
```bash
curl http://localhost:5000/projects
```

### Crear un nuevo proyecto:
```bash
curl -X POST http://localhost:5000/projects \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Proyecto de Prueba",
    "description": "Descripción del proyecto de prueba",
    "startDate": "2024-01-01",
    "endDate": "2024-12-31"
  }'
```

### Obtener tareas de un proyecto:
```bash
curl http://localhost:5000/tasks?projectId=1
```

### Crear una nueva tarea:
```bash
curl -X POST http://localhost:5000/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Tarea de Prueba",
    "description": "Descripción de la tarea",
    "status": "To Do",
    "priority": "High",
    "projectId": 1,
    "authorUserId": 1
  }'
```

### Actualizar estado de una tarea:
```bash
curl -X PATCH http://localhost:5000/tasks/1/status \
  -H "Content-Type: application/json" \
  -d '{
    "status": "Work In Progress"
  }'
```

### Crear un comentario:
```bash
curl -X POST http://localhost:5000/comments \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Este es un comentario de prueba",
    "taskId": 1,
    "userId": 1
  }'
```

---

## 📝 Notas Importantes

1. **Puerto por defecto:** El servidor usa el puerto 5000 por defecto si no se especifica en `.env`
2. **Base de datos:** Asegúrate de que PostgreSQL esté corriendo y que las migraciones de Prisma estén ejecutadas
3. **Datos de prueba:** Ejecuta `npm run seed` en la carpeta `server/` para poblar la base de datos con datos de ejemplo
4. **CORS:** El servidor tiene CORS habilitado para todas las rutas
5. **Validación:** Los endpoints no tienen validación de datos implementada aún, asegúrate de enviar datos válidos

---

## 🐛 Códigos de Error Comunes

- **404:** Recurso no encontrado
- **500:** Error del servidor (revisa los logs)
- **400:** Error de validación (revisa el formato de los datos)

