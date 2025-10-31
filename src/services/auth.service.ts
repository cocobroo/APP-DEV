/**
 * Servicio de autenticación
 * Maneja Apple Sign In, Google Sign In y Email/Password
 */

import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  User as FirebaseUser,
  OAuthProvider,
  signInWithCredential,
  GoogleAuthProvider,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import { auth, db } from './firebase';
import { User } from '../types';

WebBrowser.maybeCompleteAuthSession();

// Google OAuth Configuration
// TODO: Reemplazar con tu Google Client ID
const GOOGLE_CLIENT_ID = 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com';

export class AuthService {
  /**
   * Sign in with Apple (Solo iOS)
   */
  static async signInWithApple(): Promise<User> {
    try {
      // Verificar disponibilidad
      const isAvailable = await AppleAuthentication.isAvailableAsync();
      if (!isAvailable) {
        throw new Error('Apple Sign In no está disponible en este dispositivo');
      }

      // Solicitar credenciales
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      // Crear credencial de Firebase
      const { identityToken } = credential;
      if (!identityToken) {
        throw new Error('No se pudo obtener el token de identidad');
      }

      const provider = new OAuthProvider('apple.com');
      const firebaseCredential = provider.credential({
        idToken: identityToken,
      });

      // Sign in con Firebase
      const userCredential = await signInWithCredential(auth, firebaseCredential);

      // Crear/actualizar documento de usuario
      const user = await this.createOrUpdateUser(userCredential.user, {
        displayName: credential.fullName
          ? `${credential.fullName.givenName || ''} ${credential.fullName.familyName || ''}`.trim()
          : null,
      });

      return user;
    } catch (error: any) {
      console.error('Error en Apple Sign In:', error);

      if (error.code === 'ERR_REQUEST_CANCELED') {
        throw new Error('Autenticación cancelada');
      }

      throw new Error('Error al iniciar sesión con Apple. Intenta nuevamente.');
    }
  }

  /**
   * Sign in with Google
   */
  static async signInWithGoogle(): Promise<User> {
    try {
      const redirectUri = AuthSession.makeRedirectUri({
        scheme: 'automotiveapp',
        path: 'redirect',
      });

      const discovery = {
        authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
        tokenEndpoint: 'https://oauth2.googleapis.com/token',
      };

      const request = new AuthSession.AuthRequest({
        clientId: GOOGLE_CLIENT_ID,
        scopes: ['openid', 'profile', 'email'],
        redirectUri,
        responseType: AuthSession.ResponseType.Token,
      });

      const result = await request.promptAsync(discovery);

      if (result.type !== 'success') {
        throw new Error('Autenticación cancelada');
      }

      const { id_token } = result.params;

      if (!id_token) {
        throw new Error('No se pudo obtener el token de Google');
      }

      // Crear credencial de Firebase
      const credential = GoogleAuthProvider.credential(id_token);
      const userCredential = await signInWithCredential(auth, credential);

      // Crear/actualizar documento de usuario
      const user = await this.createOrUpdateUser(userCredential.user);

      return user;
    } catch (error: any) {
      console.error('Error en Google Sign In:', error);
      throw new Error('Error al iniciar sesión con Google. Intenta nuevamente.');
    }
  }

  /**
   * Sign in with Email and Password
   */
  static async signInWithEmail(email: string, password: string): Promise<User> {
    try {
      // Validar email
      if (!this.isValidEmail(email)) {
        throw new Error('El email no es válido');
      }

      // Validar password
      if (password.length < 6) {
        throw new Error('La contraseña debe tener al menos 6 caracteres');
      }

      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = await this.getUserData(userCredential.user.uid);

      if (!user) {
        throw new Error('No se encontró el usuario');
      }

      return user;
    } catch (error: any) {
      console.error('Error en Email Sign In:', error);

      if (error.code === 'auth/user-not-found') {
        throw new Error('No existe una cuenta con este email');
      } else if (error.code === 'auth/wrong-password') {
        throw new Error('Contraseña incorrecta');
      } else if (error.code === 'auth/too-many-requests') {
        throw new Error('Demasiados intentos. Intenta más tarde.');
      }

      throw new Error(error.message || 'Error al iniciar sesión');
    }
  }

  /**
   * Register with Email and Password
   */
  static async registerWithEmail(email: string, password: string, displayName?: string): Promise<User> {
    try {
      // Validar email
      if (!this.isValidEmail(email)) {
        throw new Error('El email no es válido');
      }

      // Validar password
      if (password.length < 6) {
        throw new Error('La contraseña debe tener al menos 6 caracteres');
      }

      const userCredential = await createUserWithEmailAndPassword(auth, email, password);

      // Crear documento de usuario
      const user = await this.createOrUpdateUser(userCredential.user, {
        displayName: displayName || null,
      });

      return user;
    } catch (error: any) {
      console.error('Error en registro:', error);

      if (error.code === 'auth/email-already-in-use') {
        throw new Error('Ya existe una cuenta con este email');
      } else if (error.code === 'auth/weak-password') {
        throw new Error('La contraseña es muy débil');
      }

      throw new Error(error.message || 'Error al registrar usuario');
    }
  }

  /**
   * Sign out
   */
  static async signOut(): Promise<void> {
    try {
      await firebaseSignOut(auth);
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
      throw new Error('Error al cerrar sesión');
    }
  }

  /**
   * Reset password
   */
  static async resetPassword(email: string): Promise<void> {
    try {
      if (!this.isValidEmail(email)) {
        throw new Error('El email no es válido');
      }

      await sendPasswordResetEmail(auth, email);
    } catch (error: any) {
      console.error('Error al resetear contraseña:', error);

      if (error.code === 'auth/user-not-found') {
        throw new Error('No existe una cuenta con este email');
      }

      throw new Error('Error al enviar email de recuperación');
    }
  }

  /**
   * Subscribe to auth state changes
   */
  static onAuthStateChanged(callback: (user: User | null) => void): () => void {
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const user = await this.getUserData(firebaseUser.uid);
        callback(user);
      } else {
        callback(null);
      }
    });
  }

  /**
   * Crear o actualizar documento de usuario en Firestore
   */
  private static async createOrUpdateUser(
    firebaseUser: FirebaseUser,
    additionalData?: Partial<User>
  ): Promise<User> {
    const userRef = doc(db, 'users', firebaseUser.uid);
    const userSnap = await getDoc(userRef);

    const userData: User = {
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      displayName: additionalData?.displayName || firebaseUser.displayName,
      photoURL: firebaseUser.photoURL,
      createdAt: userSnap.exists() ? userSnap.data().createdAt.toDate() : new Date(),
    };

    await setDoc(
      userRef,
      {
        ...userData,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    return userData;
  }

  /**
   * Obtener datos de usuario desde Firestore
   */
  private static async getUserData(uid: string): Promise<User | null> {
    try {
      const userRef = doc(db, 'users', uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        return null;
      }

      const data = userSnap.data();
      return {
        uid,
        email: data.email,
        displayName: data.displayName,
        photoURL: data.photoURL,
        createdAt: data.createdAt?.toDate() || new Date(),
      };
    } catch (error) {
      console.error('Error al obtener datos de usuario:', error);
      return null;
    }
  }

  /**
   * Validar formato de email
   */
  private static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Verificar si Apple Sign In está disponible
   */
  static async isAppleSignInAvailable(): Promise<boolean> {
    if (Platform.OS !== 'ios') {
      return false;
    }
    return await AppleAuthentication.isAvailableAsync();
  }
}
