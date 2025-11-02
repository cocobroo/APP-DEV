# 📚 Configuración de Supabase para AutoTracker.IA

Esta guía te ayudará a configurar Supabase como backend para tu aplicación de gestión automotriz.

## 🎯 ¿Qué es Supabase?

Supabase es una alternativa open source a Firebase que proporciona:
- **Base de datos PostgreSQL** en tiempo real
- **Autenticación** (Email, OAuth con Google, Apple, etc.)
- **Storage** para archivos
- **API automática** generada desde tu base de datos
- **Row Level Security** para seguridad a nivel de fila

## 🚀 Paso 1: Crear Proyecto en Supabase

1. Ve a [https://supabase.com](https://supabase.com)
2. Haz clic en **"Start your project"** o **"Sign In"** si ya tienes cuenta
3. Crea una nueva organización (si es tu primer proyecto)
4. Crea un nuevo proyecto:
   - **Nombre**: AutoTracker-IA
   - **Database Password**: Crea una contraseña segura (guárdala bien)
   - **Region**: Selecciona la más cercana a tus usuarios
   - **Pricing Plan**: Free (suficiente para empezar)
5. Espera 1-2 minutos mientras se crea el proyecto

## 🔑 Paso 2: Obtener las Credenciales

1. Una vez creado el proyecto, ve a **Settings** (⚙️) > **API**
2. Encontrarás:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **Project API keys**:
     - `anon` / `public` key (esta es la que usaremos en la app)
     - `service_role` key (NO uses esta en el frontend)

3. Copia estas credenciales y actualiza el archivo `src/services/supabase.ts`:

```typescript
const SUPABASE_URL = 'https://xxxxx.supabase.co'; // Tu URL
const SUPABASE_ANON_KEY = 'eyJhbGc...'; // Tu anon key
```

## 🗄️ Paso 3: Crear las Tablas

Ve a **SQL Editor** en el dashboard de Supabase y ejecuta el siguiente script:

```sql
-- Habilitar extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabla de usuarios (perfil extendido)
CREATE TABLE users (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT,
  display_name TEXT,
  photo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de vehículos
CREATE TABLE vehicles (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  marca TEXT NOT NULL,
  modelo TEXT NOT NULL,
  año INTEGER NOT NULL,
  precio NUMERIC(10,2) NOT NULL,
  precio_compra NUMERIC(10,2) NOT NULL,
  estado TEXT NOT NULL CHECK (estado IN ('disponible', 'vendido', 'reservado')),
  imagen_url TEXT,
  descripcion TEXT,
  kilometraje INTEGER,
  color TEXT,
  transmision TEXT,
  combustible TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de ventas
CREATE TABLE sales (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  vehicle_id UUID NOT NULL,
  vehicle_data JSONB NOT NULL,
  precio_venta NUMERIC(10,2) NOT NULL,
  precio_compra NUMERIC(10,2) NOT NULL,
  ganancia NUMERIC(10,2) NOT NULL,
  margen_porcentaje NUMERIC(5,2) NOT NULL,
  fecha TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  cliente_nombre TEXT,
  cliente_contacto TEXT,
  notas_venta TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para mejorar rendimiento
CREATE INDEX idx_vehicles_user_id ON vehicles(user_id);
CREATE INDEX idx_vehicles_estado ON vehicles(estado);
CREATE INDEX idx_sales_user_id ON sales(user_id);
CREATE INDEX idx_sales_fecha ON sales(fecha);

-- Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para actualizar updated_at en vehicles
CREATE TRIGGER update_vehicles_updated_at
  BEFORE UPDATE ON vehicles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger para actualizar updated_at en users
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

## 🔒 Paso 4: Configurar Row Level Security (RLS)

Ejecuta este script en **SQL Editor** para configurar la seguridad:

```sql
-- Habilitar RLS en todas las tablas
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;

-- Políticas para la tabla users
CREATE POLICY "Los usuarios pueden ver su propio perfil"
  ON users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Los usuarios pueden actualizar su propio perfil"
  ON users FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Los usuarios pueden insertar su propio perfil"
  ON users FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Políticas para la tabla vehicles
CREATE POLICY "Los usuarios pueden ver sus propios vehículos"
  ON vehicles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Los usuarios pueden crear sus propios vehículos"
  ON vehicles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Los usuarios pueden actualizar sus propios vehículos"
  ON vehicles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Los usuarios pueden eliminar sus propios vehículos"
  ON vehicles FOR DELETE
  USING (auth.uid() = user_id);

-- Políticas para la tabla sales
CREATE POLICY "Los usuarios pueden ver sus propias ventas"
  ON sales FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Los usuarios pueden crear sus propias ventas"
  ON sales FOR INSERT
  WITH CHECK (auth.uid() = user_id);
```

## 🔐 Paso 5: Configurar Autenticación

### Email/Password (Ya habilitado por defecto)

1. Ve a **Authentication** > **Providers**
2. Email ya está habilitado
3. Configura estas opciones (opcional):
   - **Confirm email**: Activado (recomendado para producción)
   - **Secure email change**: Activado

### Google Sign In

1. Ve a **Authentication** > **Providers** > **Google**
2. Habilita Google como proveedor
3. Necesitarás configurar Google Cloud Console:
   - Ve a [Google Cloud Console](https://console.cloud.google.com)
   - Crea un nuevo proyecto o selecciona uno existente
   - Habilita **Google+ API**
   - Ve a **Credentials** > **Create Credentials** > **OAuth 2.0 Client ID**
   - Tipo: **Web application**
   - **Authorized redirect URIs**: Copia el que aparece en Supabase
4. Copia el **Client ID** y **Client Secret** y pégalos en Supabase
5. Actualiza el archivo `src/services/auth.service.ts` con tu Client ID:

```typescript
const GOOGLE_CLIENT_ID = 'TU_CLIENT_ID.apps.googleusercontent.com';
```

### Apple Sign In (Solo iOS)

1. Ve a **Authentication** > **Providers** > **Apple**
2. Habilita Apple como proveedor
3. Necesitas una cuenta de Apple Developer ($99/año)
4. Configura en [Apple Developer](https://developer.apple.com):
   - Crea un **App ID** con "Sign In with Apple" habilitado
   - Crea un **Service ID**
   - Crea una **Key** para Sign In with Apple
5. Copia los valores necesarios y pégalos en Supabase

## ✅ Paso 6: Verificar la Configuración

1. Verifica que todas las tablas estén creadas:
   - Ve a **Table Editor**
   - Deberías ver: `users`, `vehicles`, `sales`

2. Verifica las políticas de seguridad:
   - Ve a **Authentication** > **Policies**
   - Deberías ver todas las políticas creadas

3. Verifica los proveedores de autenticación:
   - Ve a **Authentication** > **Providers**
   - Email debe estar habilitado
   - Google (si lo configuraste)
   - Apple (si lo configuraste)

## 🎮 Paso 7: Probar la Aplicación

1. Asegúrate de que las credenciales estén en `src/services/supabase.ts`
2. Ejecuta:
   ```bash
   npm install
   npm start
   ```
3. Escanea el código QR con Expo Go en tu iPhone
4. ¡Prueba el registro y login!

## 🔍 Debugging

Si algo no funciona:

1. **Revisa la consola de Supabase**:
   - Ve a **Logs** > **Database** para ver errores SQL
   - Ve a **Logs** > **Auth** para ver errores de autenticación

2. **Verifica las políticas RLS**:
   - Si no puedes ver/crear datos, revisa las políticas en **Authentication** > **Policies**

3. **Verifica la configuración de Auth**:
   - Ve a **Authentication** > **Settings**
   - Verifica que la URL de redirect esté correcta

## 📊 Paso 8: Ver tus Datos

Para ver los datos de tu app:
1. Ve a **Table Editor** en Supabase
2. Selecciona la tabla que quieras ver (users, vehicles, sales)
3. Puedes ver, editar y eliminar datos directamente desde aquí

## 🚀 Producción

Cuando estés listo para producción:

1. **Habilita confirmación de email**:
   - **Authentication** > **Settings** > **Enable email confirmations**

2. **Configura templates de email**:
   - **Authentication** > **Email Templates**
   - Personaliza los emails de bienvenida, confirmación, etc.

3. **Configura límites de rate limiting**:
   - **Settings** > **API** > **Rate Limits**

4. **Considera upgrade a plan Pro**:
   - Más espacio de almacenamiento
   - Más requests por segundo
   - Soporte prioritario

## 💡 Tips Adicionales

- **Backups**: Supabase hace backups automáticos diarios en el plan Free
- **Migraciones**: Guarda todos tus scripts SQL en archivos `.sql` para versionarlos
- **Testing**: Puedes crear un proyecto de Supabase separado para testing
- **Local Development**: Puedes correr Supabase localmente con Docker

## 🆘 Ayuda

- **Documentación oficial**: [https://supabase.com/docs](https://supabase.com/docs)
- **Discord de Supabase**: [https://discord.supabase.com](https://discord.supabase.com)
- **Ejemplos**: [https://github.com/supabase/supabase/tree/master/examples](https://github.com/supabase/supabase/tree/master/examples)

---

**¡Listo!** Tu app AutoTracker.IA ahora está conectada a Supabase 🎉
