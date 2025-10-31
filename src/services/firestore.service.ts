/**
 * Servicio de Firestore para gestión de vehículos y ventas
 * Implementa aislamiento total por usuario
 */

import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  Timestamp,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { Vehicle, Sale, Metrics } from '../types';

export class FirestoreService {
  /**
   * VEHÍCULOS
   */

  // Crear vehículo
  static async createVehicle(userId: string, vehicleData: Omit<Vehicle, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<Vehicle> {
    try {
      const vehiclesRef = collection(db, 'users', userId, 'vehicles');
      const docRef = await addDoc(vehiclesRef, {
        ...vehicleData,
        userId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const vehicle: Vehicle = {
        id: docRef.id,
        ...vehicleData,
        userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      return vehicle;
    } catch (error) {
      console.error('Error al crear vehículo:', error);
      throw new Error('Error al crear vehículo');
    }
  }

  // Obtener vehículos del usuario
  static async getVehicles(userId: string): Promise<Vehicle[]> {
    try {
      const vehiclesRef = collection(db, 'users', userId, 'vehicles');
      const q = query(vehiclesRef, orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);

      const vehicles: Vehicle[] = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          userId,
          marca: data.marca,
          modelo: data.modelo,
          año: data.año,
          precio: data.precio,
          precioCompra: data.precioCompra,
          estado: data.estado,
          imagenUrl: data.imagenUrl,
          descripcion: data.descripcion,
          kilometraje: data.kilometraje,
          color: data.color,
          transmision: data.transmision,
          combustible: data.combustible,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        };
      });

      return vehicles;
    } catch (error) {
      console.error('Error al obtener vehículos:', error);
      throw new Error('Error al obtener vehículos');
    }
  }

  // Obtener vehículo por ID
  static async getVehicle(userId: string, vehicleId: string): Promise<Vehicle | null> {
    try {
      const vehicleRef = doc(db, 'users', userId, 'vehicles', vehicleId);
      const snapshot = await getDoc(vehicleRef);

      if (!snapshot.exists()) {
        return null;
      }

      const data = snapshot.data();
      return {
        id: snapshot.id,
        userId,
        marca: data.marca,
        modelo: data.modelo,
        año: data.año,
        precio: data.precio,
        precioCompra: data.precioCompra,
        estado: data.estado,
        imagenUrl: data.imagenUrl,
        descripcion: data.descripcion,
        kilometraje: data.kilometraje,
        color: data.color,
        transmision: data.transmision,
        combustible: data.combustible,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      };
    } catch (error) {
      console.error('Error al obtener vehículo:', error);
      return null;
    }
  }

  // Actualizar vehículo
  static async updateVehicle(
    userId: string,
    vehicleId: string,
    updates: Partial<Omit<Vehicle, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>
  ): Promise<void> {
    try {
      const vehicleRef = doc(db, 'users', userId, 'vehicles', vehicleId);
      await updateDoc(vehicleRef, {
        ...updates,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Error al actualizar vehículo:', error);
      throw new Error('Error al actualizar vehículo');
    }
  }

  // Eliminar vehículo
  static async deleteVehicle(userId: string, vehicleId: string): Promise<void> {
    try {
      const vehicleRef = doc(db, 'users', userId, 'vehicles', vehicleId);
      await deleteDoc(vehicleRef);
    } catch (error) {
      console.error('Error al eliminar vehículo:', error);
      throw new Error('Error al eliminar vehículo');
    }
  }

  /**
   * VENTAS
   */

  // Crear venta y marcar vehículo como vendido
  static async createSale(
    userId: string,
    vehicleId: string,
    saleData: {
      precioVenta: number;
      clienteNombre?: string;
      clienteContacto?: string;
      notasVenta?: string;
    }
  ): Promise<Sale> {
    try {
      // Obtener vehículo
      const vehicle = await this.getVehicle(userId, vehicleId);
      if (!vehicle) {
        throw new Error('Vehículo no encontrado');
      }

      // Calcular ganancia y margen
      const ganancia = saleData.precioVenta - vehicle.precioCompra;
      const margenPorcentaje = (ganancia / vehicle.precioCompra) * 100;

      // Crear venta
      const salesRef = collection(db, 'users', userId, 'sales');
      const docRef = await addDoc(salesRef, {
        vehicleId,
        vehicleData: {
          marca: vehicle.marca,
          modelo: vehicle.modelo,
          año: vehicle.año,
        },
        precioVenta: saleData.precioVenta,
        precioCompra: vehicle.precioCompra,
        ganancia,
        margenPorcentaje,
        fecha: serverTimestamp(),
        clienteNombre: saleData.clienteNombre,
        clienteContacto: saleData.clienteContacto,
        notasVenta: saleData.notasVenta,
        createdAt: serverTimestamp(),
      });

      // Marcar vehículo como vendido
      await this.updateVehicle(userId, vehicleId, { estado: 'vendido' });

      const sale: Sale = {
        id: docRef.id,
        userId,
        vehicleId,
        vehicleData: {
          marca: vehicle.marca,
          modelo: vehicle.modelo,
          año: vehicle.año,
        },
        precioVenta: saleData.precioVenta,
        precioCompra: vehicle.precioCompra,
        ganancia,
        margenPorcentaje,
        fecha: new Date(),
        clienteNombre: saleData.clienteNombre,
        clienteContacto: saleData.clienteContacto,
        notasVenta: saleData.notasVenta,
        createdAt: new Date(),
      };

      return sale;
    } catch (error) {
      console.error('Error al crear venta:', error);
      throw new Error('Error al crear venta');
    }
  }

  // Obtener ventas del usuario
  static async getSales(userId: string, startDate?: Date, endDate?: Date): Promise<Sale[]> {
    try {
      const salesRef = collection(db, 'users', userId, 'sales');
      let q = query(salesRef, orderBy('fecha', 'desc'));

      // Filtrar por rango de fechas si se proporcionan
      if (startDate && endDate) {
        q = query(
          salesRef,
          where('fecha', '>=', Timestamp.fromDate(startDate)),
          where('fecha', '<=', Timestamp.fromDate(endDate)),
          orderBy('fecha', 'desc')
        );
      }

      const snapshot = await getDocs(q);

      const sales: Sale[] = snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          userId,
          vehicleId: data.vehicleId,
          vehicleData: data.vehicleData,
          precioVenta: data.precioVenta,
          precioCompra: data.precioCompra,
          ganancia: data.ganancia,
          margenPorcentaje: data.margenPorcentaje,
          fecha: data.fecha?.toDate() || new Date(),
          clienteNombre: data.clienteNombre,
          clienteContacto: data.clienteContacto,
          notasVenta: data.notasVenta,
          createdAt: data.createdAt?.toDate() || new Date(),
        };
      });

      return sales;
    } catch (error) {
      console.error('Error al obtener ventas:', error);
      throw new Error('Error al obtener ventas');
    }
  }

  /**
   * MÉTRICAS
   */

  // Calcular métricas del usuario
  static async getMetrics(userId: string, startDate?: Date, endDate?: Date): Promise<Metrics> {
    try {
      const vehicles = await this.getVehicles(userId);
      const sales = await this.getSales(userId, startDate, endDate);

      const totalVehiculos = vehicles.length;
      const vehiculosDisponibles = vehicles.filter((v) => v.estado === 'disponible').length;
      const vehiculosVendidos = vehicles.filter((v) => v.estado === 'vendido').length;
      const vehiculosReservados = vehicles.filter((v) => v.estado === 'reservado').length;

      const ingresosTotales = sales.reduce((sum, sale) => sum + sale.precioVenta, 0);
      const inversionTotal = sales.reduce((sum, sale) => sum + sale.precioCompra, 0);
      const gananciasTotal = sales.reduce((sum, sale) => sum + sale.ganancia, 0);
      const margenPromedio =
        sales.length > 0 ? sales.reduce((sum, sale) => sum + sale.margenPorcentaje, 0) / sales.length : 0;

      return {
        totalVehiculos,
        vehiculosDisponibles,
        vehiculosVendidos,
        vehiculosReservados,
        ingresosTotales,
        inversionTotal,
        gananciasTotal,
        margenPromedio,
      };
    } catch (error) {
      console.error('Error al calcular métricas:', error);
      throw new Error('Error al calcular métricas');
    }
  }
}
