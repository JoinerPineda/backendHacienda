const { query } = require('../config/database');

class VentaDetalle {
  constructor(data) {
    this.id_detalle = data.id_detalle;
    this.id_venta = data.id_venta;
    this.id_producto = data.id_producto;
    this.cantidad = data.cantidad;
    this.precio_unitario = data.precio_unitario;
    this.descuento_porcentaje = data.descuento_porcentaje;
    this.descuento_unitario = data.descuento_unitario;
    this.subtotal = data.subtotal;
    this.observaciones = data.observaciones;
    this.creado_en = data.creado_en;
    this.editado_en = data.editado_en;
    this.estado = data.estado;
    // Campos relacionados
    this.producto_nombre = data.producto_nombre;
    this.unidad_medida = data.unidad_medida;
  }

  // Crear detalle de venta
  static async create(data) {
    // Calcular descuento unitario
    const descuentoUnitario = (data.cantidad * data.precio_unitario * (data.descuento_porcentaje || 0)) / 100;
    
    // Calcular subtotal
    const subtotal = (data.cantidad * data.precio_unitario) - descuentoUnitario;
    
    const sql = `
      INSERT INTO ventas_detalle (id_venta, id_producto, cantidad, precio_unitario, descuento_porcentaje, descuento_unitario, subtotal, observaciones, estado)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const result = await query(sql, [
      data.id_venta,
      data.id_producto,
      data.cantidad,
      data.precio_unitario,
      data.descuento_porcentaje || 0,
      descuentoUnitario,
      subtotal,
      data.observaciones || null,
      data.estado || 'activo'
    ]);
    
    return result.insertId;
  }

  // Obtener detalle por ID
  static async findById(id) {
    const sql = `
      SELECT vd.*, p.nombre as producto_nombre, p.unidad_medida
      FROM ventas_detalle vd
      LEFT JOIN productos p ON vd.id_producto = p.id_producto
      WHERE vd.id_detalle = ? AND vd.estado != "eliminado"
    `;
    const result = await query(sql, [id]);
    return result.length > 0 ? new VentaDetalle(result[0]) : null;
  }

  // Obtener detalles por venta
  static async findByVenta(idVenta, pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT vd.*, p.nombre as producto_nombre, p.unidad_medida
      FROM ventas_detalle vd
      LEFT JOIN productos p ON vd.id_producto = p.id_producto
      WHERE vd.id_venta = ? AND vd.estado != "eliminado"
      ORDER BY vd.id_detalle
      LIMIT ? OFFSET ?
    `;
    
    const countSql = 'SELECT COUNT(*) as total FROM ventas_detalle WHERE id_venta = ? AND estado != "eliminado"';
    
    const [detalles, countResult] = await Promise.all([
      query(sql, [idVenta, limit, offset]),
      query(countSql, [idVenta])
    ]);
    
    return {
      data: detalles.map(detalle => new VentaDetalle(detalle)),
      total: countResult[0].total
    };
  }

  // Obtener detalles por producto
  static async findByProducto(idProducto, pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT vd.*, p.nombre as producto_nombre, p.unidad_medida,
             vc.numero_factura, vc.fecha, c.nombre as cliente_nombre
      FROM ventas_detalle vd
      LEFT JOIN productos p ON vd.id_producto = p.id_producto
      LEFT JOIN ventas_cabecera vc ON vd.id_venta = vc.id_venta
      LEFT JOIN clientes c ON vc.id_cliente = c.id_cliente
      WHERE vd.id_producto = ? AND vd.estado != "eliminado"
      ORDER BY vc.fecha DESC
      LIMIT ? OFFSET ?
    `;
    
    const countSql = 'SELECT COUNT(*) as total FROM ventas_detalle WHERE id_producto = ? AND estado != "eliminado"';
    
    const [detalles, countResult] = await Promise.all([
      query(sql, [idProducto, limit, offset]),
      query(countSql, [idProducto])
    ]);
    
    return {
      data: detalles.map(detalle => new VentaDetalle(detalle)),
      total: countResult[0].total
    };
  }

  // Actualizar detalle
  async update(data) {
    const fields = [];
    const values = [];
    
    if (data.id_producto) {
      fields.push('id_producto = ?');
      values.push(data.id_producto);
    }
    
    if (data.cantidad !== undefined) {
      fields.push('cantidad = ?');
      values.push(data.cantidad);
    }
    
    if (data.precio_unitario !== undefined) {
      fields.push('precio_unitario = ?');
      values.push(data.precio_unitario);
    }
    
    if (data.descuento_porcentaje !== undefined) {
      fields.push('descuento_porcentaje = ?');
      values.push(data.descuento_porcentaje);
    }
    
    if (data.observaciones !== undefined) {
      fields.push('observaciones = ?');
      values.push(data.observaciones);
    }
    
    if (data.estado) {
      fields.push('estado = ?');
      values.push(data.estado);
    }
    
    if (fields.length === 0) {
      throw new Error('No hay campos para actualizar');
    }
    
    // Recalcular descuento unitario y subtotal si cambian cantidad, precio o descuento
    if (data.cantidad !== undefined || data.precio_unitario !== undefined || data.descuento_porcentaje !== undefined) {
      const cantidad = data.cantidad !== undefined ? data.cantidad : this.cantidad;
      const precioUnitario = data.precio_unitario !== undefined ? data.precio_unitario : this.precio_unitario;
      const descuentoPorcentaje = data.descuento_porcentaje !== undefined ? data.descuento_porcentaje : this.descuento_porcentaje;
      
      const descuentoUnitario = (cantidad * precioUnitario * descuentoPorcentaje) / 100;
      const subtotal = (cantidad * precioUnitario) - descuentoUnitario;
      
      fields.push('descuento_unitario = ?');
      values.push(descuentoUnitario);
      
      fields.push('subtotal = ?');
      values.push(subtotal);
    }
    
    fields.push('editado_en = CURRENT_TIMESTAMP');
    values.push(this.id_detalle);
    
    const sql = `UPDATE ventas_detalle SET ${fields.join(', ')} WHERE id_detalle = ?`;
    await query(sql, values);
    
    // Actualizar instancia
    Object.assign(this, data);
    this.editado_en = new Date();
  }

  // Eliminar detalle (soft delete)
  async delete() {
    const sql = 'UPDATE ventas_detalle SET estado = "eliminado", editado_en = CURRENT_TIMESTAMP WHERE id_detalle = ?';
    await query(sql, [this.id_detalle]);
    this.estado = 'eliminado';
  }

  // Obtener estadísticas de ventas por producto
  static async getEstadisticasProducto(idProducto, fechaInicio = null, fechaFin = null) {
    let whereClause = 'vd.id_producto = ? AND vd.estado = "activo"';
    let params = [idProducto];
    
    if (fechaInicio && fechaFin) {
      whereClause += ' AND vc.fecha BETWEEN ? AND ?';
      params.push(fechaInicio, fechaFin);
    }
    
    const sql = `
      SELECT 
        p.nombre as producto_nombre,
        SUM(vd.cantidad) as total_vendido,
        COUNT(DISTINCT vd.id_venta) as total_ventas,
        AVG(vd.precio_unitario) as precio_promedio,
        SUM(vd.subtotal) as total_ingresos,
        MIN(vd.precio_unitario) as precio_minimo,
        MAX(vd.precio_unitario) as precio_maximo
      FROM ventas_detalle vd
      LEFT JOIN productos p ON vd.id_producto = p.id_producto
      LEFT JOIN ventas_cabecera vc ON vd.id_venta = vc.id_venta
      WHERE ${whereClause}
      GROUP BY vd.id_producto, p.nombre
    `;
    
    const result = await query(sql, params);
    return result.length > 0 ? result[0] : null;
  }

  // Obtener productos más vendidos
  static async getProductosMasVendidos(pagination = {}, fechaInicio = null, fechaFin = null) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    let whereClause = 'vd.estado = "activo" AND vc.estado = "activo"';
    let params = [];
    
    if (fechaInicio && fechaFin) {
      whereClause += ' AND vc.fecha BETWEEN ? AND ?';
      params.push(fechaInicio, fechaFin);
    }
    
    const sql = `
      SELECT 
        p.id_producto,
        p.nombre as producto_nombre,
        tp.nombre as tipo_producto,
        SUM(vd.cantidad) as total_vendido,
        COUNT(DISTINCT vd.id_venta) as total_ventas,
        AVG(vd.precio_unitario) as precio_promedio,
        SUM(vd.subtotal) as total_ingresos
      FROM ventas_detalle vd
      LEFT JOIN productos p ON vd.id_producto = p.id_producto
      LEFT JOIN tipos_producto tp ON p.id_tipo_producto = tp.id_tipo_producto
      LEFT JOIN ventas_cabecera vc ON vd.id_venta = vc.id_venta
      WHERE ${whereClause}
      GROUP BY p.id_producto, p.nombre, tp.nombre
      ORDER BY total_vendido DESC
      LIMIT ? OFFSET ?
    `;
    
    const countSql = `
      SELECT COUNT(DISTINCT vd.id_producto) as total
      FROM ventas_detalle vd
      LEFT JOIN ventas_cabecera vc ON vd.id_venta = vc.id_venta
      WHERE ${whereClause}
    `;
    
    const [productos, countResult] = await Promise.all([
      query(sql, [...params, limit, offset]),
      query(countSql, params)
    ]);
    
    return {
      data: productos,
      total: countResult[0].total
    };
  }

  // Buscar detalles
  static async search(searchTerm, pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT vd.*, p.nombre as producto_nombre, p.unidad_medida,
             vc.numero_factura, vc.fecha, c.nombre as cliente_nombre
      FROM ventas_detalle vd
      LEFT JOIN productos p ON vd.id_producto = p.id_producto
      LEFT JOIN ventas_cabecera vc ON vd.id_venta = vc.id_venta
      LEFT JOIN clientes c ON vc.id_cliente = c.id_cliente
      WHERE (p.nombre LIKE ? OR vc.numero_factura LIKE ? OR c.nombre LIKE ?) 
      AND vd.estado != "eliminado"
      ORDER BY vc.fecha DESC
      LIMIT ? OFFSET ?
    `;
    
    const searchPattern = `%${searchTerm}%`;
    const countSql = `
      SELECT COUNT(*) as total 
      FROM ventas_detalle vd
      LEFT JOIN productos p ON vd.id_producto = p.id_producto
      LEFT JOIN ventas_cabecera vc ON vd.id_venta = vc.id_venta
      LEFT JOIN clientes c ON vc.id_cliente = c.id_cliente
      WHERE (p.nombre LIKE ? OR vc.numero_factura LIKE ? OR c.nombre LIKE ?) 
      AND vd.estado != "eliminado"
    `;
    
    const [detalles, countResult] = await Promise.all([
      query(sql, [searchPattern, searchPattern, searchPattern, limit, offset]),
      query(countSql, [searchPattern, searchPattern, searchPattern])
    ]);
    
    return {
      data: detalles.map(detalle => new VentaDetalle(detalle)),
      total: countResult[0].total
    };
  }
}

module.exports = VentaDetalle;
