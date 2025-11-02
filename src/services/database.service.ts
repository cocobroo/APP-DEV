/**
 * Servicio de base de datos con Supabase
 * Gestión de vehículos y ventas con aislamiento por usuario
 */

import { supabase } from './supabase';
import { Vehicle, Sale, Metrics } from '../types';

export class DatabaseService {
  /**
   * VEHÍCULOS
   */

  // Crear vehículo
  static async createVehicle(
    userId: string,
    vehicleData: Omit<Vehicle, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
  ): Promise<Vehicle> {
    try {
      const { data, error } = await supabase
        .from('vehicles')
        .insert({
          user_id: userId,
          marca: vehicleData.marca,
          modelo: vehicleData.modelo,
          año: vehicleData.año,
          precio: vehicleData.precio,
          precio_compra: vehicleData.precioCompra,
          estado: vehicleData.estado,
          imagen_url: vehicleData.imagenUrl,
          descripcion: vehicleData.descripcion,
          kilometraje: vehicleData.kilometraje,
          color: vehicleData.color,
          transmision: vehicleData.transmision,
          combustible: vehicleData.combustible,
        })
        .select()
        .single();

      if (error) throw error;

      return this.mapVehicleFromDB(data);
    } catch (error) {
      console.error('Error al crear vehículo:', error);
      throw new Error('Error al crear vehículo');
    }
  }

  // Obtener vehículos del usuario
  static async getVehicles(userId: string): Promise<Vehicle[]> {
    try {
      const { data, error } = await supabase
        .from('vehicles')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      return data.map(this.mapVehicleFromDB);
    } catch (error) {
      console.error('Error al obtener vehículos:', error);
      throw new Error('Error al obtener vehículos');
    }
  }

  // Obtener vehículo por ID
  static async getVehicle(userId: string, vehicleId: string): Promise<Vehicle | null> {
    try {
      const { data, error } = await supabase
        .from('vehicles')
        .select('*')
        .eq('id', vehicleId)
        .eq('user_id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null; // Not found
        throw error;
      }

      return this.mapVehicleFromDB(data);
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
      const updateData: any = {};

      if (updates.marca !== undefined) updateData.marca = updates.marca;
      if (updates.modelo !== undefined) updateData.modelo = updates.modelo;
      if (updates.año !== undefined) updateData.año = updates.año;
      if (updates.precio !== undefined) updateData.precio = updates.precio;
      if (updates.precioCompra !== undefined) updateData.precio_compra = updates.precioCompra;
      if (updates.estado !== undefined) updateData.estado = updates.estado;
      if (updates.imagenUrl !== undefined) updateData.imagen_url = updates.imagenUrl;
      if (updates.descripcion !== undefined) updateData.descripcion = updates.descripcion;
      if (updates.kilometraje !== undefined) updateData.kilometraje = updates.kilometraje;
      if (updates.color !== undefined) updateData.color = updates.color;
      if (updates.transmision !== undefined) updateData.transmision = updates.transmision;
      if (updates.combustible !== undefined) updateData.combustible = updates.combustible;

      updateData.updated_at = new Date().toISOString();

      const { error } = await supabase
        .from('vehicles')
        .update(updateData)
        .eq('id', vehicleId)
        .eq('user_id', userId);

      if (error) throw error;
    } catch (error) {
      console.error('Error al actualizar vehículo:', error);
      throw new Error('Error al actualizar vehículo');
    }
  }

  // Eliminar vehículo
  static async deleteVehicle(userId: string, vehicleId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('vehicles')
        .delete()
        .eq('id', vehicleId)
        .eq('user_id', userId);

      if (error) throw error;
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
      const { data, error } = await supabase
        .from('sales')
        .insert({
          user_id: userId,
          vehicle_id: vehicleId,
          vehicle_data: {
            marca: vehicle.marca,
            modelo: vehicle.modelo,
            año: vehicle.año,
          },
          precio_venta: saleData.precioVenta,
          precio_compra: vehicle.precioCompra,
          ganancia,
          margen_porcentaje: margenPorcentaje,
          cliente_nombre: saleData.clienteNombre,
          cliente_contacto: saleData.clienteContacto,
          notas_venta: saleData.notasVenta,
          fecha: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;

      // Marcar vehículo como vendido
      await this.updateVehicle(userId, vehicleId, { estado: 'vendido' });

      return this.mapSaleFromDB(data);
    } catch (error) {
      console.error('Error al crear venta:', error);
      throw new Error('Error al crear venta');
    }
  }

  // Obtener ventas del usuario
  static async getSales(userId: string, startDate?: Date, endDate?: Date): Promise<Sale[]> {
    try {
      let query = supabase
        .from('sales')
        .select('*')
        .eq('user_id', userId)
        .order('fecha', { ascending: false });

      // Filtrar por rango de fechas si se proporcionan
      if (startDate && endDate) {
        query = query
          .gte('fecha', startDate.toISOString())
          .lte('fecha', endDate.toISOString());
      }

      const { data, error } = await query;

      if (error) throw error;

      return data.map(this.mapSaleFromDB);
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

  /**
   * Mappers para convertir de formato DB a tipos de la app
   */

  private static mapVehicleFromDB(data: any): Vehicle {
    return {
      id: data.id,
      userId: data.user_id,
      marca: data.marca,
      modelo: data.modelo,
      año: data.año,
      precio: data.precio,
      precioCompra: data.precio_compra,
      estado: data.estado,
      imagenUrl: data.imagen_url,
      descripcion: data.descripcion,
      kilometraje: data.kilometraje,
      color: data.color,
      transmision: data.transmision,
      combustible: data.combustible,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  }

  private static mapSaleFromDB(data: any): Sale {
    return {
      id: data.id,
      userId: data.user_id,
      vehicleId: data.vehicle_id,
      vehicleData: data.vehicle_data,
      precioVenta: data.precio_venta,
      precioCompra: data.precio_compra,
      ganancia: data.ganancia,
      margenPorcentaje: data.margen_porcentaje,
      fecha: new Date(data.fecha),
      clienteNombre: data.cliente_nombre,
      clienteContacto: data.cliente_contacto,
      notasVenta: data.notas_venta,
      createdAt: new Date(data.created_at),
    };
  }
}
