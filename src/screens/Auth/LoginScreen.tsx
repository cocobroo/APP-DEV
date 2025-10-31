/**
 * Pantalla de Login Premium
 * Inspirada en Revolut, Arc Browser, Mercury Bank
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
  Alert,
  Image,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { COLORS, TYPOGRAPHY, SPACING, LAYOUT, ANIMATION } from '../../constants/theme';
import { AuthService } from '../../services/auth.service';

export const LoginScreen: React.FC = () => {
  const { signInWithApple, signInWithGoogle, signInWithEmail, loading, error } = useAuthStore();
  const [showEmailLogin, setShowEmailLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isAppleAvailable, setIsAppleAvailable] = useState(false);

  // Animaciones
  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(50))[0];
  const logoBreathAnim = useState(new Animated.Value(1))[0];

  useEffect(() => {
    // Verificar disponibilidad de Apple Sign In
    checkAppleSignIn();

    // Animación de entrada
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: ANIMATION.duration.medium,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: ANIMATION.duration.medium,
        useNativeDriver: true,
      }),
    ]).start();

    // Breathing effect del logo
    Animated.loop(
      Animated.sequence([
        Animated.timing(logoBreathAnim, {
          toValue: 1.05,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(logoBreathAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    if (error) {
      Alert.alert('Error', error, [{ text: 'OK', style: 'cancel' }]);
    }
  }, [error]);

  const checkAppleSignIn = async () => {
    const available = await AuthService.isAppleSignInAvailable();
    setIsAppleAvailable(available);
  };

  const handleAppleSignIn = async () => {
    try {
      await signInWithApple();
    } catch (error) {
      // Error handling se maneja en el store
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      // Error handling se maneja en el store
    }
  };

  const handleEmailSignIn = async () => {
    // Validar
    let hasError = false;

    if (!email) {
      setEmailError('El email es requerido');
      hasError = true;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError('El email no es válido');
      hasError = true;
    } else {
      setEmailError('');
    }

    if (!password) {
      setPasswordError('La contraseña es requerida');
      hasError = true;
    } else if (password.length < 6) {
      setPasswordError('La contraseña debe tener al menos 6 caracteres');
      hasError = true;
    } else {
      setPasswordError('');
    }

    if (hasError) return;

    try {
      await signInWithEmail(email, password);
    } catch (error) {
      // Error handling se maneja en el store
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            style={[
              styles.content,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            {/* Logo con breathing effect */}
            <Animated.View
              style={[
                styles.logoContainer,
                { transform: [{ scale: logoBreathAnim }] },
              ]}
            >
              <View style={styles.logo}>
                <Text style={styles.logoText}>🚗</Text>
              </View>
            </Animated.View>

            {/* Título */}
            <View style={styles.header}>
              <Text style={styles.title}>Bienvenido</Text>
              <Text style={styles.subtitle}>
                Gestiona tu inventario automotriz de forma profesional
              </Text>
            </View>

            {/* Botones de autenticación social */}
            {!showEmailLogin ? (
              <View style={styles.socialButtons}>
                {isAppleAvailable && (
                  <Button
                    title="Sign in with Apple"
                    onPress={handleAppleSignIn}
                    loading={loading}
                    icon={<Text style={styles.buttonIcon}></Text>}
                    variant="primary"
                    fullWidth
                  />
                )}

                <Button
                  title="Sign in with Google"
                  onPress={handleGoogleSignIn}
                  loading={loading}
                  icon={<Text style={styles.buttonIcon}>G</Text>}
                  variant="secondary"
                  fullWidth
                />

                <Button
                  title="Continue with Email"
                  onPress={() => setShowEmailLogin(true)}
                  icon={<Text style={styles.buttonIcon}>✉</Text>}
                  variant="outline"
                  fullWidth
                />
              </View>
            ) : (
              <View style={styles.emailForm}>
                <Input
                  label="Email"
                  placeholder="tu@email.com"
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    setEmailError('');
                  }}
                  error={emailError}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />

                <Input
                  label="Contraseña"
                  placeholder="••••••••"
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    setPasswordError('');
                  }}
                  error={passwordError}
                  secureTextEntry
                  autoCapitalize="none"
                  containerStyle={styles.passwordInput}
                />

                <Button
                  title="Iniciar Sesión"
                  onPress={handleEmailSignIn}
                  loading={loading}
                  fullWidth
                  variant="primary"
                />

                <Button
                  title="Volver"
                  onPress={() => setShowEmailLogin(false)}
                  variant="ghost"
                  fullWidth
                  style={styles.backButton}
                />
              </View>
            )}

            {/* Footer */}
            <Text style={styles.footer}>
              Al continuar, aceptas nuestros términos y condiciones
            </Text>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: LAYOUT.screenPadding,
  },
  content: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: SPACING['4xl'],
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 24,
    backgroundColor: COLORS.cardBackground,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 48,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING['4xl'],
  },
  title: {
    fontSize: TYPOGRAPHY.fontSize['4xl'],
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: TYPOGRAPHY.lineHeight.relaxed * TYPOGRAPHY.fontSize.base,
  },
  socialButtons: {
    gap: SPACING.lg,
    marginBottom: SPACING['3xl'],
  },
  buttonIcon: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    marginRight: SPACING.sm,
  },
  emailForm: {
    gap: SPACING.lg,
    marginBottom: SPACING['3xl'],
  },
  passwordInput: {
    marginTop: SPACING.md,
  },
  backButton: {
    marginTop: SPACING.md,
  },
  footer: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.textTertiary,
    textAlign: 'center',
    lineHeight: TYPOGRAPHY.lineHeight.relaxed * TYPOGRAPHY.fontSize.xs,
  },
});
