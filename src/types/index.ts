/**
 * TypeScript types para la aplicación
 */

export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  createdAt: Date;
}

export interface Vehicle {
  id: string;
  userId: string;
  marca: string;
  modelo: string;
  año: number;
  precio: number;
  precioCompra: number;
  estado: 'disponible' | 'vendido' | 'reservado';
  imagenUrl?: string;
  descripcion?: string;
  kilometraje?: number;
  color?: string;
  transmision?: 'manual' | 'automatica';
  combustible?: 'gasolina' | 'diesel' | 'electrico' | 'hibrido';
  createdAt: Date;
  updatedAt: Date;
}

export interface Sale {
  id: string;
  userId: string;
  vehicleId: string;
  vehicleData: {
    marca: string;
    modelo: string;
    año: number;
  };
  precioVenta: number;
  precioCompra: number;
  ganancia: number;
  margenPorcentaje: number;
  fecha: Date;
  clienteNombre?: string;
  clienteContacto?: string;
  notasVenta?: string;
  createdAt: Date;
}

export interface Metrics {
  totalVehiculos: number;
  vehiculosDisponibles: number;
  vehiculosVendidos: number;
  vehiculosReservados: number;
  ingresosTotales: number;
  inversionTotal: number;
  gananciasTotal: number;
  margenPromedio: number;
}

export interface TimeFilter {
  label: string;
  value: 'week' | 'month' | '3months' | 'year' | 'all';
  days?: number;
}

export interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

export interface InventoryFilters {
  estado?: 'disponible' | 'vendido' | 'reservado' | 'todos';
  searchQuery?: string;
  sortBy?: 'fecha' | 'precio' | 'marca';
  sortOrder?: 'asc' | 'desc';
}

export type RootStackParamList = {
  Splash: undefined;
  Auth: undefined;
  Main: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Inventory: undefined;
  Metrics: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};
