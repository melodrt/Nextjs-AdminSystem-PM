# Guía de Configuración de Base de Datos

## 📋 Requisitos Previos

1. **PostgreSQL instalado** (versión 12 o superior)
2. **PgAdmin** (opcional, para gestión visual)

## 🔧 Pasos de Configuración

### 1. Instalar PostgreSQL

Si no tienes PostgreSQL instalado:

**Windows:**
- Descarga desde: https://www.postgresql.org/download/windows/
- O usa el instalador gráfico de EnterpriseDB
- Durante la instalación, recuerda la contraseña del usuario `postgres`

### 2. Crear la Base de Datos

Abre una terminal o psql y ejecuta:

```sql
-- Conectarse a PostgreSQL (usuario postgres por defecto)
psql -U postgres

-- Crear la base de datos
CREATE DATABASE project_management;

-- Verificar que se creó
\l
```

**O usando PgAdmin:**
1. Abre PgAdmin
2. Click derecho en "Databases" → "Create" → "Database"
3. Nombre: `project_management`
4. Click en "Save"

### 3. Configurar el archivo .env

Edita `server/.env` con tus credenciales:

```env
PORT=5000
DATABASE_URL="postgresql://TU_USUARIO:TU_PASSWORD@localhost:5432/project_management?schema=public"
```

**Ejemplo:**
```env
PORT=5000
DATABASE_URL="postgresql://postgres:mipassword123@localhost:5432/project_management?schema=public"
```

### 4. Generar el Cliente de Prisma

```bash
cd server
npx prisma generate
```

### 5. Ejecutar las Migraciones

```bash
npx prisma migrate dev --name init
```

Esto creará todas las tablas en la base de datos.

### 6. Poblar la Base de Datos (Opcional)

Para agregar datos de ejemplo:

```bash
npm run seed
```

### 7. Verificar la Conexión

```bash
npm run dev
```

Deberías ver: `Server running on port 5000`

## 🐛 Solución de Problemas

### Error: "Can't reach database server"

**Solución:**
- Verifica que PostgreSQL esté corriendo
- En Windows: Servicios → Busca "postgresql" → Inicia el servicio
- Verifica que el puerto 5432 esté disponible

### Error: "password authentication failed"

**Solución:**
- Verifica que la contraseña en `.env` sea correcta
- Si olvidaste la contraseña, puedes resetearla en PgAdmin

### Error: "database does not exist"

**Solución:**
- Crea la base de datos manualmente (paso 2)
- O verifica que el nombre en `DATABASE_URL` sea correcto

### Error: "relation does not exist"

**Solución:**
- Ejecuta las migraciones: `npx prisma migrate dev`

## ✅ Verificación Final

1. El servidor inicia sin errores
2. Puedes hacer peticiones a `http://localhost:5000/projects`
3. La base de datos tiene las tablas creadas

## 📝 Notas

- El usuario por defecto de PostgreSQL es `postgres`
- El puerto por defecto es `5432`
- La base de datos se llama `project_management`

