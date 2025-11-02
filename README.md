# 🚗 AutoTracker.IA - Gestión Automotriz Premium

Una aplicación móvil premium de gestión automotriz con IA integrada y calidad production-ready.

## 🎯 Características

- ✅ **Autenticación múltiple**: Apple Sign In, Google Sign In, Email/Password
- ✅ **Inventario de vehículos**: Gestión completa con imágenes y estados
- ✅ **Métricas avanzadas**: Análisis de ventas, ganancias y rendimiento
- ✅ **Asistente IA**: Interface conversacional para gestión rápida
- ✅ **Diseño premium**: Dark mode ultra pulido, inspirado en Revolut y Arc Browser
- ✅ **Animaciones fluidas**: 60fps con React Native Reanimated
- ✅ **Arquitectura escalable**: TypeScript, Zustand, Supabase

## 🛠️ Tech Stack

- **Framework**: React Native (Expo)
- **Lenguaje**: TypeScript
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **State Management**: Zustand
- **Navegación**: React Navigation 7.x
- **Animaciones**: React Native Reanimated
- **UI/UX**: Diseño custom premium

## 📋 Requisitos Previos

- Node.js 18+
- npm o yarn
- Expo CLI
- Cuenta de Supabase (gratis)
- iPhone con Expo Go instalado (para testing)
- (Opcional) Cuenta de Apple Developer para publicar en App Store

## 🚀 Instalación

### 1. Clonar e instalar dependencias

```bash
npm install
```

### 2. Configurar Supabase

**Sigue la guía completa**: [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)

Resumen rápido:
1. Crea una cuenta en [Supabase](https://supabase.com)
2. Crea un nuevo proyecto
3. Ejecuta los scripts SQL para crear las tablas
4. Configura Row Level Security (RLS)
5. Habilita proveedores de autenticación
6. Copia tus credenciales

### 3. Actualizar credenciales de Supabase

Edita el archivo `src/services/supabase.ts`:

```typescript
const SUPABASE_URL = 'https://xxxxx.supabase.co'; // Tu Supabase URL
const SUPABASE_ANON_KEY = 'eyJhbGc...'; // Tu Supabase anon key
```

### 4. (Opcional) Configurar Google Sign In

Si quieres habilitar Google Sign In:

1. Sigue los pasos en [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)
2. Actualiza `src/services/auth.service.ts`:

```typescript
const GOOGLE_CLIENT_ID = 'TU_GOOGLE_CLIENT_ID.apps.googleusercontent.com';
```

### 5. (Opcional) Configurar Apple Sign In

1. Necesitas una cuenta de Apple Developer
2. Sigue los pasos en [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)
3. Habilita Apple como proveedor en Supabase

## 🎮 Ejecutar la App

### Modo desarrollo (recomendado para empezar)

```bash
npm start
```

Luego:
1. Escanea el código QR con **Expo Go** en tu iPhone
2. La app se cargará automáticamente
3. Cualquier cambio que hagas se reflejará en tiempo real

### iOS (requiere Mac)

```bash
npm run ios
```

### Android

```bash
npm run android
```

### Web (experimental)

```bash
npm run web
```

## 📱 Estructura del Proyecto

```
src/
├── components/        # Componentes reutilizables
│   ├── ui/           # Componentes UI base (Button, Input, Card)
│   └── shared/       # Componentes compartidos
├── constants/        # Constantes (theme, colores)
├── hooks/            # Custom hooks
├── navigation/       # Configuración de navegación
├── screens/          # Pantallas de la app
│   ├── Auth/        # Login, Splash
│   ├── Home/        # Asistente IA
│   ├── Inventory/   # Inventario
│   └── Metrics/     # Métricas
├── services/         # Servicios (Supabase, Auth, Database)
├── store/            # Zustand stores
├── types/            # TypeScript types
└── utils/            # Utilidades
```

## 🎨 Sistema de Diseño

### Colores
- **Background**: `#000000` (Negro puro)
- **Cards**: `rgba(255, 255, 255, 0.05)`
- **Blue**: `#0A84FF`
- **Purple**: `#BF5AF2`
- **Green**: `#30D158`

### Tipografía
- **Familia**: System (SF Pro en iOS, Roboto en Android)
- **Títulos**: 28-48px, weight 700
- **Body**: 15-16px, weight 400

### Espaciado
- Padding cards: 20-24px
- Gap elementos: 12-16px
- Border radius: 16-24px

## 🗄️ Base de Datos

AutoTracker.IA usa **Supabase** (PostgreSQL) con las siguientes tablas:

### `users`
Perfil extendido de usuarios
- `id` (UUID, PK)
- `email` (TEXT)
- `display_name` (TEXT)
- `photo_url` (TEXT)
- `created_at`, `updated_at`

### `vehicles`
Inventario de vehículos
- `id` (UUID, PK)
- `user_id` (UUID, FK)
- `marca`, `modelo`, `año`
- `precio`, `precio_compra`
- `estado` (disponible, vendido, reservado)
- `imagen_url`, `descripcion`
- `kilometraje`, `color`, `transmision`, `combustible`
- `created_at`, `updated_at`

### `sales`
Registro de ventas
- `id` (UUID, PK)
- `user_id` (UUID, FK)
- `vehicle_id` (UUID)
- `vehicle_data` (JSONB)
- `precio_venta`, `precio_compra`
- `ganancia`, `margen_porcentaje`
- `fecha`
- `cliente_nombre`, `cliente_contacto`, `notas_venta`
- `created_at`

## 🔒 Seguridad

- ✅ Row Level Security (RLS) habilitado en todas las tablas
- ✅ Datos aislados por usuario automáticamente
- ✅ Políticas de seguridad estrictas
- ✅ Autenticación segura con Supabase Auth
- ✅ Sin exposición de credenciales sensibles
- ✅ API key pública (anon key) con permisos limitados

## 🚀 Producción

### Build para iOS

1. Instala EAS CLI:
```bash
npm install -g eas-cli
```

2. Login en Expo:
```bash
eas login
```

3. Configura el proyecto:
```bash
eas build:configure
```

4. Build para iOS:
```bash
eas build --platform ios
```

### Build para Android

```bash
eas build --platform android
```

### Submit a App Store

```bash
eas submit --platform ios
```

## 📝 Notas Importantes

1. **Supabase**: Recuerda configurar tus credenciales antes de ejecutar
2. **Apple Sign In**: Solo funciona en dispositivos iOS reales, no en simulador
3. **Google Sign In**: Requiere configuración en Google Cloud Console
4. **Expo Go**: Para desarrollo rápido sin compilar
5. **EAS Build**: Para builds de producción

## 🐛 Troubleshooting

### La app no se conecta a Supabase
- Verifica que las credenciales en `src/services/supabase.ts` sean correctas
- Verifica que las tablas estén creadas en Supabase
- Verifica que RLS esté configurado correctamente

### No puedo iniciar sesión
- Verifica que el proveedor de autenticación esté habilitado en Supabase
- Revisa los logs en **Authentication** > **Logs** en Supabase
- Para Google/Apple, verifica la configuración de OAuth

### No veo mis datos
- Verifica las políticas RLS en Supabase
- Asegúrate de estar autenticado
- Revisa los logs en **Database** > **Logs** en Supabase

## 🤝 Contribuir

Este proyecto está diseñado como una aplicación production-ready. Para contribuir:

1. Fork el proyecto
2. Crea una branch (`git checkout -b feature/amazing-feature`)
3. Commit tus cambios (`git commit -m 'Add amazing feature'`)
4. Push a la branch (`git push origin feature/amazing-feature`)
5. Abre un Pull Request

## 📄 Licencia

MIT License - ve el archivo LICENSE para más detalles

## 🙏 Agradecimientos

- Inspiración de diseño: Revolut, Arc Browser, Linear, Mercury Bank
- UI/UX: ChatGPT mobile, Claude.ai
- Animaciones: Stripe mobile app
- Backend: Supabase (open source Firebase alternative)

## 📚 Recursos

- [Documentación de Expo](https://docs.expo.dev)
- [Documentación de Supabase](https://supabase.com/docs)
- [React Navigation](https://reactnavigation.org)
- [Zustand](https://github.com/pmndrs/zustand)

---

**Desarrollado con ❤️ para la gestión automotriz profesional**

**Powered by Supabase 🚀**
