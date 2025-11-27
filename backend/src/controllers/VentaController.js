const VentaCabecera = require('../models/VentaCabecera');
const VentaDetalle = require('../models/VentaDetalle');
const Producto = require('../models/Producto');
const { createPaginatedResponse } = require('../middleware/pagination');

class VentaController {
  // Crear venta completa
  static async create(req, res) {
    try {
      const { 
        id_cliente, 
        fecha, 
        metodo_pago, 
        id_vendedor, 
        vendedor_nombre, 
        observaciones,
        productos 
      } = req.body;
      
      if (!productos || !Array.isArray(productos) || productos.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Se requiere al menos un producto para la venta'
        });
      }
      
      // Crear cabecera de venta
      const idVenta = await VentaCabecera.create({
        id_cliente,
        fecha,
        metodo_pago,
        id_vendedor,
        vendedor_nombre,
        observaciones
      });
      
      // Crear detalles de venta
      const detalles = [];
      let subtotalTotal = 0;
      
      for (const producto of productos) {
        const { id_producto, cantidad, precio_unitario, descuento_porcentaje, observaciones: detalle_obs } = producto;
        
        // Verificar que el producto existe
        const productoExiste = await Producto.findById(id_producto);
        if (!productoExiste) {
          return res.status(400).json({
            success: false,
            message: `Producto con ID ${id_producto} no encontrado`
          });
        }
        
        // Crear detalle
        const idDetalle = await VentaDetalle.create({
          id_venta: idVenta,
          id_producto,
          cantidad,
          precio_unitario,
          descuento_porcentaje: descuento_porcentaje || 0,
          observaciones: detalle_obs
        });
        
        // Actualizar stock del producto
        await productoExiste.updateStock(cantidad, 'salida');
        
        detalles.push({
          id_detalle: idDetalle,
          id_producto,
          cantidad,
          precio_unitario,
          descuento_porcentaje: descuento_porcentaje || 0
        });
        
        // Calcular subtotal del detalle
        const descuentoUnitario = (cantidad * precio_unitario * (descuento_porcentaje || 0)) / 100;
        const subtotalDetalle = (cantidad * precio_unitario) - descuentoUnitario;
        subtotalTotal += subtotalDetalle;
      }
      
      // Recalcular totales de la venta
      const venta = await VentaCabecera.findById(idVenta);
      await venta.recalcularTotales();
      
      // Obtener venta completa
      const ventaCompleta = await VentaCabecera.findById(idVenta);
      const ventaDetalles = await ventaCompleta.getDetalles();
      
      res.status(201).json({
        success: true,
        message: 'Venta creada exitosamente',
        data: {
          venta: ventaCompleta,
          detalles: ventaDetalles.data
        }
      });
    } catch (error) {
      console.error('Error al crear venta:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Obtener todas las ventas
  static async findAll(req, res) {
    try {
      const { data, total } = await VentaCabecera.findAll(req.pagination);
      
      const response = createPaginatedResponse(data, total, req.pagination);
      
      res.json(response);
    } catch (error) {
      console.error('Error al obtener ventas:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Obtener venta por ID
  static async findById(req, res) {
    try {
      const { id } = req.params;
      const venta = await VentaCabecera.findById(id);
      
      if (!venta) {
        return res.status(404).json({
          success: false,
          message: 'Venta no encontrada'
        });
      }
      
      const detalles = await venta.getDetalles();
      
      res.json({
        success: true,
        data: {
          venta,
          detalles: detalles.data
        }
      });
    } catch (error) {
      console.error('Error al obtener venta:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Obtener venta por número de factura
  static async findByNumeroFactura(req, res) {
    try {
      const { numeroFactura } = req.params;
      const venta = await VentaCabecera.findByNumeroFactura(numeroFactura);
      
      if (!venta) {
        return res.status(404).json({
          success: false,
          message: 'Venta no encontrada'
        });
      }
      
      const detalles = await venta.getDetalles();
      
      res.json({
        success: true,
        data: {
          venta,
          detalles: detalles.data
        }
      });
    } catch (error) {
      console.error('Error al obtener venta por factura:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Actualizar venta
  static async update(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      const venta = await VentaCabecera.findById(id);
      if (!venta) {
        return res.status(404).json({
          success: false,
          message: 'Venta no encontrada'
        });
      }
      
      await venta.update(updateData);
      
      // Obtener venta actualizada
      const ventaActualizada = await VentaCabecera.findById(id);
      
      res.json({
        success: true,
        message: 'Venta actualizada exitosamente',
        data: ventaActualizada
      });
    } catch (error) {
      console.error('Error al actualizar venta:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Eliminar venta
  static async delete(req, res) {
    try {
      const { id } = req.params;
      
      const venta = await VentaCabecera.findById(id);
      if (!venta) {
        return res.status(404).json({
          success: false,
          message: 'Venta no encontrada'
        });
      }
      
      // Obtener detalles para restaurar stock
      const detalles = await venta.getDetalles();
      
      // Restaurar stock de productos
      for (const detalle of detalles.data) {
        const producto = await Producto.findById(detalle.id_producto);
        if (producto) {
          await producto.updateStock(detalle.cantidad, 'entrada');
        }
      }
      
      await venta.delete();
      
      res.json({
        success: true,
        message: 'Venta eliminada exitosamente'
      });
    } catch (error) {
      console.error('Error al eliminar venta:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Agregar producto a venta existente
  static async addProducto(req, res) {
    try {
      const { id } = req.params;
      const { id_producto, cantidad, precio_unitario, descuento_porcentaje, observaciones } = req.body;
      
      const venta = await VentaCabecera.findById(id);
      if (!venta) {
        return res.status(404).json({
          success: false,
          message: 'Venta no encontrada'
        });
      }
      
      // Verificar que el producto existe
      const producto = await Producto.findById(id_producto);
      if (!producto) {
        return res.status(400).json({
          success: false,
          message: 'Producto no encontrado'
        });
      }
      
      // Crear detalle
      const idDetalle = await VentaDetalle.create({
        id_venta: id,
        id_producto,
        cantidad,
        precio_unitario,
        descuento_porcentaje: descuento_porcentaje || 0,
        observaciones
      });
      
      // Actualizar stock del producto
      await producto.updateStock(cantidad, 'salida');
      
      // Recalcular totales de la venta
      await venta.recalcularTotales();
      
      res.json({
        success: true,
        message: 'Producto agregado exitosamente',
        data: { id_detalle: idDetalle }
      });
    } catch (error) {
      console.error('Error al agregar producto:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Remover producto de venta
  static async removeProducto(req, res) {
    try {
      const { id, idDetalle } = req.params;
      
      const venta = await VentaCabecera.findById(id);
      if (!venta) {
        return res.status(404).json({
          success: false,
          message: 'Venta no encontrada'
        });
      }
      
      const detalle = await VentaDetalle.findById(idDetalle);
      if (!detalle) {
        return res.status(404).json({
          success: false,
          message: 'Detalle de venta no encontrado'
        });
      }
      
      // Restaurar stock del producto
      const producto = await Producto.findById(detalle.id_producto);
      if (producto) {
        await producto.updateStock(detalle.cantidad, 'entrada');
      }
      
      // Eliminar detalle
      await detalle.delete();
      
      // Recalcular totales de la venta
      await venta.recalcularTotales();
      
      res.json({
        success: true,
        message: 'Producto removido exitosamente'
      });
    } catch (error) {
      console.error('Error al remover producto:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Obtener ventas por cliente
  static async findByCliente(req, res) {
    try {
      const { idCliente } = req.params;
      const { data, total } = await VentaCabecera.findByCliente(idCliente, req.pagination);
      
      const response = createPaginatedResponse(data, total, req.pagination);
      
      res.json(response);
    } catch (error) {
      console.error('Error al obtener ventas por cliente:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Obtener ventas por rango de fechas
  static async findByDateRange(req, res) {
    try {
      const { fechaInicio, fechaFin } = req.query;
      
      if (!fechaInicio || !fechaFin) {
        return res.status(400).json({
          success: false,
          message: 'Fechas de inicio y fin son requeridas'
        });
      }
      
      const { data, total } = await VentaCabecera.findByDateRange(fechaInicio, fechaFin, req.pagination);
      
      const response = createPaginatedResponse(data, total, req.pagination);
      
      res.json(response);
    } catch (error) {
      console.error('Error al obtener ventas por rango de fechas:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Buscar ventas
  static async search(req, res) {
    try {
      const { q } = req.query;
      
      if (!q) {
        return res.status(400).json({
          success: false,
          message: 'Parámetro de búsqueda requerido'
        });
      }
      
      const { data, total } = await VentaCabecera.search(q, req.pagination);
      
      const response = createPaginatedResponse(data, total, req.pagination);
      
      res.json(response);
    } catch (error) {
      console.error('Error al buscar ventas:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Obtener productos más vendidos
  static async getProductosMasVendidos(req, res) {
    try {
      const { fechaInicio, fechaFin } = req.query;
      
      const { data, total } = await VentaDetalle.getProductosMasVendidos(
        req.pagination, 
        fechaInicio, 
        fechaFin
      );
      
      const response = createPaginatedResponse(data, total, req.pagination);
      
      res.json(response);
    } catch (error) {
      console.error('Error al obtener productos más vendidos:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Obtener estadísticas de ventas
  static async getEstadisticas(req, res) {
    try {
      const { fechaInicio, fechaFin } = req.query;
      
      let whereClause = 'vc.estado = "activo"';
      let params = [];
      
      if (fechaInicio && fechaFin) {
        whereClause += ' AND vc.fecha BETWEEN ? AND ?';
        params.push(fechaInicio, fechaFin);
      }
      
      const sql = `
        SELECT 
          COUNT(*) as total_ventas,
          SUM(vc.total_venta) as total_ingresos,
          AVG(vc.total_venta) as promedio_venta,
          MIN(vc.total_venta) as venta_minima,
          MAX(vc.total_venta) as venta_maxima
        FROM ventas_cabecera vc
        WHERE ${whereClause}
      `;
      
      const { query } = require('../config/database');
      const result = await query(sql, params);
      
      res.json({
        success: true,
        data: result[0]
      });
    } catch (error) {
      console.error('Error al obtener estadísticas:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }
}

module.exports = VentaController;
