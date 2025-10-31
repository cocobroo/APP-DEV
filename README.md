# 🚗 AutoMotiveApp - Premium Automotive Management

Una aplicación móvil premium de gestión automotriz con calidad production-ready.

## 🎯 Características

- ✅ **Autenticación múltiple**: Apple Sign In, Google Sign In, Email/Password
- ✅ **Inventario de vehículos**: Gestión completa con imágenes y estados
- ✅ **Métricas avanzadas**: Análisis de ventas, ganancias y rendimiento
- ✅ **Asistente IA**: Interface conversacional para gestión rápida
- ✅ **Diseño premium**: Dark mode ultra pulido, inspirado en Revolut y Arc Browser
- ✅ **Animaciones fluidas**: 60fps con React Native Reanimated
- ✅ **Arquitectura escalable**: TypeScript, Zustand, Firebase

## 🛠️ Tech Stack

- **Framework**: React Native (Expo)
- **Lenguaje**: TypeScript
- **Backend**: Firebase (Auth + Firestore)
- **State Management**: Zustand
- **Navegación**: React Navigation 6.x
- **Animaciones**: React Native Reanimated
- **UI/UX**: Diseño custom premium

## 📋 Requisitos Previos

- Node.js 18+
- npm o yarn
- Expo CLI
- Cuenta de Firebase
- (Opcional) Xcode para iOS
- (Opcional) Android Studio para Android

## 🚀 Instalación

### 1. Clonar e instalar dependencias

```bash
npm install
```

### 2. Configurar Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Crea un nuevo proyecto
3. Habilita **Authentication** con los siguientes proveedores:
   - Email/Password
   - Google
   - Apple (solo para iOS)
4. Habilita **Firestore Database**
5. Copia tus credenciales de Firebase

### 3. Actualizar credenciales de Firebase

Edita el archivo `src/services/firebase.ts`:

```typescript
const firebaseConfig = {
  apiKey: "TU_API_KEY",
  authDomain: "TU_AUTH_DOMAIN",
  projectId: "TU_PROJECT_ID",
  storageBucket: "TU_STORAGE_BUCKET",
  messagingSenderId: "TU_MESSAGING_SENDER_ID",
  appId: "TU_APP_ID"
};
```

### 4. Configurar Google Sign In

1. En Firebase Console, ve a Authentication > Sign-in method > Google
2. Copia el **Web client ID**
3. Actualiza `src/services/auth.service.ts`:

```typescript
const GOOGLE_CLIENT_ID = 'TU_GOOGLE_CLIENT_ID.apps.googleusercontent.com';
```

### 5. Configurar Firestore Security Rules

En Firebase Console, ve a Firestore > Rules y pega:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Reglas de usuarios
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;

      // Subcollection de vehículos
      match /vehicles/{vehicleId} {
        allow read, write: if request.auth.uid == userId;
      }

      // Subcollection de ventas
      match /sales/{saleId} {
        allow read, write: if request.auth.uid == userId;
      }
    }
  }
}
```

### 6. (Opcional) Configurar Apple Sign In

1. Necesitas una cuenta de Apple Developer
2. Configura Sign In with Apple en tu app
3. En Firebase Console, habilita Apple como proveedor de autenticación

## 🎮 Comandos

```bash
# Iniciar en desarrollo
npm start

# iOS (requiere Mac)
npm run ios

# Android
npm run android

# Web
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
├── services/         # Servicios (Firebase, Auth, Firestore)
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

## 🔒 Seguridad

- ✅ Datos aislados por usuario en Firestore
- ✅ Security rules estrictas
- ✅ Validación en cliente y servidor
- ✅ Autenticación segura con Firebase Auth
- ✅ Sin exposición de credenciales

## 🚀 Producción

Para construir para producción:

```bash
# Build para iOS
eas build --platform ios

# Build para Android
eas build --platform android
```

## 📝 Notas Importantes

1. **Firebase**: Recuerda configurar tus credenciales antes de ejecutar
2. **Apple Sign In**: Solo funciona en dispositivos iOS reales, no en simulador
3. **Google Sign In**: Requiere configuración adicional en producción
4. **Images**: Las imágenes de vehículos se pueden subir a Firebase Storage (no implementado en v1)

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

---

**Desarrollado con ❤️ para la gestión automotriz profesional**
