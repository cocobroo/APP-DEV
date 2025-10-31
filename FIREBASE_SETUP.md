# 🔥 Configuración de Firebase

Esta guía te ayudará a configurar Firebase para AutoMotiveApp.

## 📋 Paso 1: Crear Proyecto en Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Haz clic en "Add project" o "Crear proyecto"
3. Nombre del proyecto: `AutoMotiveApp` (o el que prefieras)
4. Habilita Google Analytics (opcional pero recomendado)
5. Haz clic en "Create project"

## 🔐 Paso 2: Configurar Authentication

1. En el menú lateral, ve a **Build > Authentication**
2. Haz clic en "Get started"
3. Habilita los siguientes proveedores:

### Email/Password
- Haz clic en "Email/Password"
- Activa el switch "Enable"
- Guarda

### Google
- Haz clic en "Google"
- Activa el switch "Enable"
- Configura el nombre público del proyecto
- Guarda
- **IMPORTANTE**: Copia el **Web client ID** (lo necesitarás después)

### Apple (Solo para iOS)
- Haz clic en "Apple"
- Activa el switch "Enable"
- Sigue las instrucciones para configurar con tu cuenta de Apple Developer
- Guarda

## 📊 Paso 3: Configurar Firestore Database

1. En el menú lateral, ve a **Build > Firestore Database**
2. Haz clic en "Create database"
3. Selecciona ubicación (recomendado: `us-central1`)
4. Selecciona modo: **Empezar en modo de prueba** (cambiaremos las reglas después)
5. Haz clic en "Create"

### Aplicar Security Rules

1. Ve a la pestaña **Rules** en Firestore
2. Copia y pega las reglas del archivo `firestore.rules` de este proyecto
3. Haz clic en "Publish"

## 🔑 Paso 4: Obtener Credenciales de Firebase

1. En el menú lateral, haz clic en el ícono de **engranaje ⚙️**
2. Selecciona **Project settings**
3. En la sección "Your apps", haz clic en el ícono **</>** (Web)
4. Registra la app:
   - App nickname: `AutoMotiveApp`
   - **NO** marques Firebase Hosting
   - Haz clic en "Register app"
5. Copia las credenciales de `firebaseConfig`

## 📝 Paso 5: Configurar la App

### 5.1 Actualizar Firebase Config

Edita `src/services/firebase.ts` y reemplaza:

```typescript
const firebaseConfig = {
  apiKey: "AIzaSy...",                          // Tu API Key
  authDomain: "automotiveapp.firebaseapp.com", // Tu Auth Domain
  projectId: "automotiveapp",                  // Tu Project ID
  storageBucket: "automotiveapp.appspot.com",  // Tu Storage Bucket
  messagingSenderId: "123456789",              // Tu Messaging Sender ID
  appId: "1:123456789:web:abc123"              // Tu App ID
};
```

### 5.2 Configurar Google Client ID

Edita `src/services/auth.service.ts` y reemplaza:

```typescript
const GOOGLE_CLIENT_ID = 'TU_WEB_CLIENT_ID.apps.googleusercontent.com';
```

**¿Dónde encuentro el Web Client ID?**
1. En Firebase Console > Authentication > Sign-in method > Google
2. En la sección "Web SDK configuration"
3. Copia el "Web client ID"

### 5.3 Configurar Scheme de la App (para OAuth)

El archivo `app.json` ya está configurado con:
```json
"scheme": "automotiveapp"
```

Si cambias el nombre de la app, actualiza este valor.

## 🧪 Paso 6: Probar la Configuración

1. Inicia la app:
   ```bash
   npm start
   ```

2. Prueba cada método de autenticación:
   - ✅ Email/Password
   - ✅ Google Sign In
   - ✅ Apple Sign In (solo en iOS real)

3. Verifica en Firebase Console:
   - Authentication > Users: Deberías ver los usuarios creados
   - Firestore > Data: Deberías ver la estructura de datos

## 🔒 Paso 7: Security Checklist

- ✅ Firestore rules aplicadas
- ✅ Authentication configurada
- ✅ Credenciales NO expuestas en el código (usar variables de entorno en producción)
- ✅ Dominios autorizados configurados en Firebase

## 🚨 Troubleshooting

### "Firebase: Error (auth/invalid-api-key)"
- Verifica que copiaste correctamente el `apiKey`

### "Firebase: Error (auth/configuration-not-found)"
- Verifica que habilitaste el proveedor de autenticación en Firebase Console

### Google Sign In no funciona
- Verifica que copiaste el **Web client ID** correcto
- En producción, necesitarás configurar el SHA-1/SHA-256 para Android

### Apple Sign In no aparece
- Apple Sign In solo funciona en dispositivos iOS reales
- Necesitas una cuenta de Apple Developer
- Verifica que habilitaste el capability en Xcode

## 📱 Configuración para Producción

### iOS
1. En Xcode, agrega el capability "Sign In with Apple"
2. Configura el Bundle Identifier igual al de `app.json`

### Android
1. Obtén el SHA-1 y SHA-256 de tu keystore
2. Añádelos en Firebase Console > Project Settings > Your apps > Android app

## 🆘 Soporte

Si tienes problemas:
1. Verifica la [documentación oficial de Firebase](https://firebase.google.com/docs)
2. Revisa los logs de la consola de desarrollo
3. Verifica que todas las APIs estén habilitadas en Google Cloud Console

---

**¡Listo!** Ahora tienes Firebase completamente configurado para AutoMotiveApp 🎉
