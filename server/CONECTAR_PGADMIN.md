# Cómo conectar PostgreSQL con pgAdmin

## Información de conexión

Basado en tu archivo `.env`, aquí están los datos de conexión:

### Datos de conexión:
- **Host/Server**: `localhost` o `127.0.0.1`
- **Port**: `5432` (puerto por defecto de PostgreSQL)
- **Database**: `project_management`
- **Username**: `postgres`
- **Password**: `postgres1234` (según tu configuración)

## Pasos para conectar en pgAdmin:

### 1. Abrir pgAdmin
- Abre pgAdmin 4 desde el menú de inicio o desde el escritorio

### 2. Crear nueva conexión
1. En el panel izquierdo, haz clic derecho en **"Servers"**
2. Selecciona **"Create"** → **"Server..."**

### 3. Configurar la conexión

#### Pestaña "General":
- **Name**: `Project Management` (o cualquier nombre que prefieras)

#### Pestaña "Connection":
- **Host name/address**: `localhost`
- **Port**: `5432`
- **Maintenance database**: `postgres` (o `project_management`)
- **Username**: `postgres`
- **Password**: `postgres1234`
- ✅ Marca la casilla **"Save password"** si quieres que se guarde

#### Pestaña "Advanced" (opcional):
- Puedes dejar los valores por defecto

#### Pestaña "SSL" (opcional):
- Para desarrollo local, puedes desactivar SSL o usar "Prefer"

### 4. Guardar y conectar
1. Haz clic en **"Save"**
2. Si todo está correcto, verás el servidor en el panel izquierdo
3. Expande el servidor para ver las bases de datos

### 5. Acceder a la base de datos
1. Expande **"Databases"**
2. Expande **"project_management"**
3. Ahora puedes ver todas las tablas, esquemas, etc.

## Verificar la conexión

Una vez conectado, deberías poder ver:
- ✅ La base de datos `project_management`
- ✅ Las tablas: `User`, `Project`, `Task`, `Team`, `Comment`, `Attachment`, etc.
- ✅ Los datos en cada tabla

## Solución de problemas comunes:

### Error: "Connection refused"
- **Causa**: PostgreSQL no está corriendo
- **Solución**: 
  ```powershell
  # Verificar si el servicio está corriendo
  Get-Service postgresql-x64-18
  
  # Si no está corriendo, iniciarlo
  Start-Service postgresql-x64-18
  ```

### Error: "Password authentication failed"
- **Causa**: Contraseña incorrecta
- **Solución**: Verifica la contraseña en tu archivo `.env` del servidor

### Error: "Database does not exist"
- **Causa**: La base de datos no existe
- **Solución**: 
  ```powershell
  # Conectarse a PostgreSQL y crear la base de datos
  psql -U postgres
  CREATE DATABASE project_management;
  ```

### No puedo ver las tablas
- **Causa**: Puede que no se hayan ejecutado las migraciones
- **Solución**: Ejecuta las migraciones de Prisma:
  ```powershell
  cd server
  npx prisma migrate dev
  ```

## Comandos útiles de PostgreSQL:

```sql
-- Listar todas las bases de datos
\l

-- Conectarse a una base de datos
\c project_management

-- Listar todas las tablas
\dt

-- Ver estructura de una tabla
\d "User"

-- Ver datos de una tabla
SELECT * FROM "User";
```

## Nota de seguridad:

⚠️ **IMPORTANTE**: Los datos de conexión mostrados aquí son para desarrollo local. 
En producción, nunca compartas estas credenciales y usa variables de entorno seguras.

