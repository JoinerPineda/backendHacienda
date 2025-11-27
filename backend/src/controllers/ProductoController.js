const Producto = require('../models/Producto');
const { createPaginatedResponse } = require('../middleware/pagination');

class ProductoController {
  // Crear producto
  static async create(req, res) {
    try {
      const { nombre, descripcion, id_tipo_producto, precio_unitario, stock_minimo, stock_actual, unidad_medida } = req.body;
      
      const idProducto = await Producto.create({
        nombre,
        descripcion,
        id_tipo_producto,
        precio_unitario,
        stock_minimo,
        stock_actual,
        unidad_medida
      });
      
      const producto = await Producto.findById(idProducto);
      
      res.status(201).json({
        success: true,
        message: 'Producto creado exitosamente',
        data: producto
      });
    } catch (error) {
      console.error('Error al crear producto:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Obtener todos los productos
  static async findAll(req, res) {
    try {
      const { data, total } = await Producto.findAll(req.pagination);
      
      const response = createPaginatedResponse(data, total, req.pagination);
      
      res.json(response);
    } catch (error) {
      console.error('Error al obtener productos:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Obtener producto por ID
  static async findById(req, res) {
    try {
      const { id } = req.params;
      const producto = await Producto.findById(id);
      
      if (!producto) {
        return res.status(404).json({
          success: false,
          message: 'Producto no encontrado'
        });
      }
      
      res.json({
        success: true,
        data: producto
      });
    } catch (error) {
      console.error('Error al obtener producto:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Actualizar producto
  static async update(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      const producto = await Producto.findById(id);
      if (!producto) {
        return res.status(404).json({
          success: false,
          message: 'Producto no encontrado'
        });
      }
      
      await producto.update(updateData);
      
      // Obtener producto actualizado
      const productoActualizado = await Producto.findById(id);
      
      res.json({
        success: true,
        message: 'Producto actualizado exitosamente',
        data: productoActualizado
      });
    } catch (error) {
      console.error('Error al actualizar producto:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Eliminar producto
  static async delete(req, res) {
    try {
      const { id } = req.params;
      
      const producto = await Producto.findById(id);
      if (!producto) {
        return res.status(404).json({
          success: false,
          message: 'Producto no encontrado'
        });
      }
      
      await producto.delete();
      
      res.json({
        success: true,
        message: 'Producto eliminado exitosamente'
      });
    } catch (error) {
      console.error('Error al eliminar producto:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Obtener productos por tipo
  static async findByTipo(req, res) {
    try {
      const { idTipo } = req.params;
      const { data, total } = await Producto.findByTipo(idTipo, req.pagination);
      
      const response = createPaginatedResponse(data, total, req.pagination);
      
      res.json(response);
    } catch (error) {
      console.error('Error al obtener productos por tipo:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Obtener productos por categoría
  static async findByCategoria(req, res) {
    try {
      const { categoria } = req.params;
      const { data, total } = await Producto.findByCategoria(categoria, req.pagination);
      
      const response = createPaginatedResponse(data, total, req.pagination);
      
      res.json(response);
    } catch (error) {
      console.error('Error al obtener productos por categoría:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Buscar productos
  static async search(req, res) {
    try {
      const { q } = req.query;
      
      if (!q) {
        return res.status(400).json({
          success: false,
          message: 'Parámetro de búsqueda requerido'
        });
      }
      
      const { data, total } = await Producto.search(q, req.pagination);
      
      const response = createPaginatedResponse(data, total, req.pagination);
      
      res.json(response);
    } catch (error) {
      console.error('Error al buscar productos:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Obtener productos con stock bajo
  static async getStockBajo(req, res) {
    try {
      const { data, total } = await Producto.getStockBajo(req.pagination);
      
      const response = createPaginatedResponse(data, total, req.pagination);
      
      res.json(response);
    } catch (error) {
      console.error('Error al obtener productos con stock bajo:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Actualizar stock
  static async updateStock(req, res) {
    try {
      const { id } = req.params;
      const { cantidad, tipo } = req.body;
      
      if (!cantidad || cantidad <= 0) {
        return res.status(400).json({
          success: false,
          message: 'La cantidad debe ser mayor a 0'
        });
      }
      
      if (!['entrada', 'salida'].includes(tipo)) {
        return res.status(400).json({
          success: false,
          message: 'El tipo debe ser "entrada" o "salida"'
        });
      }
      
      const producto = await Producto.findById(id);
      if (!producto) {
        return res.status(404).json({
          success: false,
          message: 'Producto no encontrado'
        });
      }
      
      await producto.updateStock(cantidad, tipo);
      
      // Obtener producto actualizado
      const productoActualizado = await Producto.findById(id);
      
      res.json({
        success: true,
        message: `Stock actualizado exitosamente (${tipo}: ${cantidad})`,
        data: productoActualizado
      });
    } catch (error) {
      console.error('Error al actualizar stock:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Verificar stock mínimo
  static async checkStockMinimo(req, res) {
    try {
      const { id } = req.params;
      
      const producto = await Producto.findById(id);
      if (!producto) {
        return res.status(404).json({
          success: false,
          message: 'Producto no encontrado'
        });
      }
      
      const stockBajo = await producto.checkStockMinimo();
      
      res.json({
        success: true,
        data: {
          id_producto: producto.id_producto,
          nombre: producto.nombre,
          stock_actual: producto.stock_actual,
          stock_minimo: producto.stock_minimo,
          stock_bajo: stockBajo,
          diferencia: producto.stock_actual - producto.stock_minimo
        }
      });
    } catch (error) {
      console.error('Error al verificar stock mínimo:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Obtener estadísticas de productos
  static async getEstadisticas(req, res) {
    try {
      const { data: productos } = await Producto.findAll({ page: 1, limit: 1000, offset: 0 });
      
      const estadisticas = {
        total_productos: productos.length,
        productos_activos: productos.filter(p => p.estado === 'activo').length,
        productos_inactivos: productos.filter(p => p.estado === 'inactivo').length,
        productos_con_stock_bajo: productos.filter(p => p.stock_actual <= p.stock_minimo).length,
        valor_total_inventario: productos.reduce((sum, p) => sum + (p.stock_actual * p.precio_unitario), 0),
        categorias: {}
      };
      
      // Agrupar por categoría
      productos.forEach(producto => {
        const categoria = producto.categoria || 'Sin categoría';
        if (!estadisticas.categorias[categoria]) {
          estadisticas.categorias[categoria] = 0;
        }
        estadisticas.categorias[categoria]++;
      });
      
      res.json({
        success: true,
        data: estadisticas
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

module.exports = ProductoController;
