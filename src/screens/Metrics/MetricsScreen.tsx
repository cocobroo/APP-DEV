/**
 * Pantalla de Métricas
 * Con cards de métricas, filtros temporales y lista de ventas recientes
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useAuthStore } from '../../store/authStore';
import { FirestoreService } from '../../services/firestore.service';
import { Metrics, Sale, TimeFilter } from '../../types';
import { Card } from '../../components/ui/Card';
import { COLORS, TYPOGRAPHY, SPACING, LAYOUT, BORDER_RADIUS } from '../../constants/theme';

const TIME_FILTERS: TimeFilter[] = [
  { label: 'Semana', value: 'week', days: 7 },
  { label: 'Mes', value: 'month', days: 30 },
  { label: '3 Meses', value: '3months', days: 90 },
  { label: 'Año', value: 'year', days: 365 },
  { label: 'Todo', value: 'all' },
];

export const MetricsScreen: React.FC = () => {
  const { user } = useAuthStore();
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [recentSales, setRecentSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<TimeFilter['value']>('month');

  useEffect(() => {
    loadMetrics();
  }, [selectedPeriod]);

  const loadMetrics = async () => {
    if (!user) return;

    try {
      setLoading(true);

      const filter = TIME_FILTERS.find((f) => f.value === selectedPeriod);
      let startDate: Date | undefined;
      let endDate: Date | undefined;

      if (filter && filter.days) {
        endDate = new Date();
        startDate = new Date();
        startDate.setDate(startDate.getDate() - filter.days);
      }

      const [metricsData, salesData] = await Promise.all([
        FirestoreService.getMetrics(user.uid, startDate, endDate),
        FirestoreService.getSales(user.uid, startDate, endDate),
      ]);

      setMetrics(metricsData);
      setRecentSales(salesData.slice(0, 5)); // Últimas 5 ventas
    } catch (error) {
      console.error('Error al cargar métricas:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadMetrics();
    setRefreshing(false);
  };

  const formatCurrency = (amount: number) => {
    return `$${amount.toLocaleString('es-MX', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('es-MX', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.blue} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.blue}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Métricas</Text>
          <Text style={styles.subtitle}>Análisis de rendimiento</Text>
        </View>

        {/* Filtros de tiempo */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContainer}
        >
          {TIME_FILTERS.map((filter) => (
            <TouchableOpacity
              key={filter.value}
              style={[
                styles.filterChip,
                selectedPeriod === filter.value && styles.filterChipActive,
              ]}
              onPress={() => setSelectedPeriod(filter.value)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.filterText,
                  selectedPeriod === filter.value && styles.filterTextActive,
                ]}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.content}>
          {/* Card principal: Ganancia Total */}
          <Card style={styles.mainCard}>
            <Text style={styles.mainCardLabel}>Ganancia Total</Text>
            <Text style={styles.mainCardValue}>
              {formatCurrency(metrics?.gananciasTotal || 0)}
            </Text>
            <View style={styles.mainCardFooter}>
              <Text style={styles.mainCardFooterText}>
                {metrics?.vehiculosVendidos || 0} vehículos vendidos
              </Text>
            </View>
          </Card>

          {/* Grid 2x2 de métricas */}
          <View style={styles.metricsGrid}>
            <Card style={styles.metricCard}>
              <Text style={styles.metricLabel}>Ingresos</Text>
              <Text style={[styles.metricValue, { color: COLORS.green }]}>
                {formatCurrency(metrics?.ingresosTotales || 0)}
              </Text>
            </Card>

            <Card style={styles.metricCard}>
              <Text style={styles.metricLabel}>Inversión</Text>
              <Text style={[styles.metricValue, { color: COLORS.orange }]}>
                {formatCurrency(metrics?.inversionTotal || 0)}
              </Text>
            </Card>

            <Card style={styles.metricCard}>
              <Text style={styles.metricLabel}>Vendidos</Text>
              <Text style={[styles.metricValue, { color: COLORS.blue }]}>
                {metrics?.vehiculosVendidos || 0}
              </Text>
            </Card>

            <Card style={styles.metricCard}>
              <Text style={styles.metricLabel}>Margen</Text>
              <Text style={[styles.metricValue, { color: COLORS.purple }]}>
                {(metrics?.margenPromedio || 0).toFixed(1)}%
              </Text>
            </Card>
          </View>

          {/* Ventas recientes */}
          {recentSales.length > 0 && (
            <View style={styles.recentSalesSection}>
              <Text style={styles.sectionTitle}>Ventas Recientes</Text>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.salesList}
              >
                {recentSales.map((sale) => (
                  <Card key={sale.id} style={styles.saleCard}>
                    <View style={styles.saleHeader}>
                      <Text style={styles.saleVehicle}>
                        {sale.vehicleData.marca} {sale.vehicleData.modelo}
                      </Text>
                      <Text style={styles.saleYear}>{sale.vehicleData.año}</Text>
                    </View>

                    <View style={styles.saleMetrics}>
                      <View>
                        <Text style={styles.saleLabel}>Ganancia</Text>
                        <Text style={[styles.saleValue, { color: COLORS.green }]}>
                          {formatCurrency(sale.ganancia)}
                        </Text>
                      </View>
                      <View>
                        <Text style={styles.saleLabel}>Margen</Text>
                        <Text style={[styles.saleValue, { color: COLORS.purple }]}>
                          {sale.margenPorcentaje.toFixed(1)}%
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.saleDate}>{formatDate(sale.fecha)}</Text>
                  </Card>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Empty state si no hay ventas */}
          {recentSales.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>📊</Text>
              <Text style={styles.emptyTitle}>No hay ventas registradas</Text>
              <Text style={styles.emptySubtitle}>
                Las ventas aparecerán aquí cuando registres tu primera venta
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Header
  header: {
    padding: LAYOUT.screenPadding,
    paddingBottom: SPACING.md,
  },
  title: {
    fontSize: TYPOGRAPHY.fontSize['3xl'],
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
  },

  // Filtros
  filtersContainer: {
    paddingHorizontal: LAYOUT.screenPadding,
    marginBottom: SPACING.xl,
    gap: SPACING.sm,
  },
  filterChip: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.cardBackground,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: COLORS.blue,
    borderColor: COLORS.blue,
  },
  filterText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
    color: COLORS.textSecondary,
  },
  filterTextActive: {
    color: COLORS.textPrimary,
  },

  // Content
  content: {
    padding: LAYOUT.screenPadding,
    gap: SPACING.xl,
  },

  // Main Card
  mainCard: {
    alignItems: 'center',
    paddingVertical: SPACING['3xl'],
  },
  mainCardLabel: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  mainCardValue: {
    fontSize: TYPOGRAPHY.fontSize['6xl'],
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.green,
    marginBottom: SPACING.lg,
  },
  mainCardFooter: {
    paddingTop: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  mainCardFooterText: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
  },

  // Metrics Grid
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.lg,
  },
  metricCard: {
    flex: 1,
    minWidth: '45%',
    paddingVertical: SPACING.xl,
  },
  metricLabel: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  metricValue: {
    fontSize: TYPOGRAPHY.fontSize['3xl'],
    fontWeight: TYPOGRAPHY.fontWeight.bold,
  },

  // Recent Sales
  recentSalesSection: {
    gap: SPACING.lg,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
  },
  salesList: {
    gap: SPACING.lg,
  },
  saleCard: {
    width: 260,
  },
  saleHeader: {
    marginBottom: SPACING.lg,
  },
  saleVehicle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  saleYear: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
  },
  saleMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  saleLabel: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  saleValue: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
  },
  saleDate: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.textSecondary,
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING['6xl'],
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: SPACING.xl,
  },
  emptyTitle: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  emptySubtitle: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.textSecondary,
    textAlign: 'center',
    maxWidth: 280,
  },
});
