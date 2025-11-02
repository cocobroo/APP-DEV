/**
 * Servicio de autenticación con Supabase
 * Maneja Apple Sign In, Google Sign In y Email/Password
 */

import * as AppleAuthentication from 'expo-apple-authentication';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import { supabase } from './supabase';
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

      const { identityToken } = credential;
      if (!identityToken) {
        throw new Error('No se pudo obtener el token de identidad');
      }

      // Sign in con Supabase
      const { data, error } = await supabase.auth.signInWithIdToken({
        provider: 'apple',
        token: identityToken,
      });

      if (error) throw error;
      if (!data.user) throw new Error('No se pudo autenticar el usuario');

      // Crear/actualizar perfil de usuario
      const displayName = credential.fullName
        ? `${credential.fullName.givenName || ''} ${credential.fullName.familyName || ''}`.trim()
        : null;

      await this.createOrUpdateUserProfile(data.user.id, {
        email: data.user.email,
        display_name: displayName,
      });

      return this.mapSupabaseUserToUser(data.user, displayName);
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
        scheme: 'autotracker',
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

      // Sign in con Supabase
      const { data, error } = await supabase.auth.signInWithIdToken({
        provider: 'google',
        token: id_token,
      });

      if (error) throw error;
      if (!data.user) throw new Error('No se pudo autenticar el usuario');

      // Crear/actualizar perfil
      await this.createOrUpdateUserProfile(data.user.id, {
        email: data.user.email,
        display_name: data.user.user_metadata?.full_name,
        photo_url: data.user.user_metadata?.avatar_url,
      });

      return this.mapSupabaseUserToUser(data.user);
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

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      if (!data.user) throw new Error('No se pudo autenticar el usuario');

      return this.mapSupabaseUserToUser(data.user);
    } catch (error: any) {
      console.error('Error en Email Sign In:', error);

      if (error.message?.includes('Invalid login credentials')) {
        throw new Error('Email o contraseña incorrectos');
      } else if (error.message?.includes('Email not confirmed')) {
        throw new Error('Por favor confirma tu email antes de iniciar sesión');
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

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: displayName || null,
          },
        },
      });

      if (error) throw error;
      if (!data.user) throw new Error('No se pudo crear el usuario');

      // Crear perfil de usuario
      await this.createOrUpdateUserProfile(data.user.id, {
        email: data.user.email,
        display_name: displayName,
      });

      return this.mapSupabaseUserToUser(data.user, displayName);
    } catch (error: any) {
      console.error('Error en registro:', error);

      if (error.message?.includes('already registered')) {
        throw new Error('Ya existe una cuenta con este email');
      }

      throw new Error(error.message || 'Error al registrar usuario');
    }
  }

  /**
   * Sign out
   */
  static async signOut(): Promise<void> {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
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

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'autotracker://reset-password',
      });

      if (error) throw error;
    } catch (error: any) {
      console.error('Error al resetear contraseña:', error);
      throw new Error('Error al enviar email de recuperación');
    }
  }

  /**
   * Subscribe to auth state changes
   */
  static onAuthStateChanged(callback: (user: User | null) => void): () => void {
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const user = this.mapSupabaseUserToUser(session.user);
        callback(user);
      } else {
        callback(null);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }

  /**
   * Get current user
   */
  static async getCurrentUser(): Promise<User | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;
      return this.mapSupabaseUserToUser(user);
    } catch (error) {
      console.error('Error al obtener usuario actual:', error);
      return null;
    }
  }

  /**
   * Crear o actualizar perfil de usuario en la tabla users
   */
  private static async createOrUpdateUserProfile(
    userId: string,
    profile: { email?: string | null; display_name?: string | null; photo_url?: string | null }
  ): Promise<void> {
    try {
      const { error } = await supabase
        .from('users')
        .upsert({
          id: userId,
          email: profile.email,
          display_name: profile.display_name,
          photo_url: profile.photo_url,
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'id',
        });

      if (error) {
        console.error('Error al crear/actualizar perfil:', error);
      }
    } catch (error) {
      console.error('Error al crear/actualizar perfil:', error);
    }
  }

  /**
   * Mapear usuario de Supabase a User type
   */
  private static mapSupabaseUserToUser(
    supabaseUser: any,
    displayName?: string | null
  ): User {
    return {
      uid: supabaseUser.id,
      email: supabaseUser.email,
      displayName: displayName || supabaseUser.user_metadata?.display_name || null,
      photoURL: supabaseUser.user_metadata?.photo_url || supabaseUser.user_metadata?.avatar_url || null,
      createdAt: new Date(supabaseUser.created_at),
    };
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
