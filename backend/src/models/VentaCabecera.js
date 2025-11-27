const { query } = require('../config/database');

class VentaCabecera {
  constructor(data) {
    this.id_venta = data.id_venta;
    this.numero_factura = data.numero_factura;
    this.id_cliente = data.id_cliente;
    this.fecha = data.fecha;
    this.fecha_vencimiento = data.fecha_vencimiento;
    this.subtotal = data.subtotal;
    this.descuento_porcentaje = data.descuento_porcentaje;
    this.descuento_total = data.descuento_total;
    this.impuestos = data.impuestos;
    this.total_venta = data.total_venta;
    this.metodo_pago = data.metodo_pago;
    this.id_vendedor = data.id_vendedor;
    this.vendedor_nombre = data.vendedor_nombre;
    this.observaciones = data.observaciones;
    this.creado_en = data.creado_en;
    this.editado_en = data.editado_en;
    this.estado = data.estado;
    // Campos relacionados
    this.cliente_nombre = data.cliente_nombre;
    this.cliente_correo = data.cliente_correo;
    this.total_productos = data.total_productos;
  }

  // Crear venta cabecera
  static async create(data) {
    // Generar número de factura
    const numeroFactura = await VentaCabecera.generarNumeroFactura(data.fecha);
    
    const sql = `
      INSERT INTO ventas_cabecera (numero_factura, id_cliente, fecha, fecha_vencimiento, subtotal, descuento_porcentaje, descuento_total, impuestos, total_venta, metodo_pago, id_vendedor, vendedor_nombre, observaciones, estado)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const result = await query(sql, [
      numeroFactura,
      data.id_cliente || null,
      data.fecha,
      data.fecha_vencimiento || null,
      data.subtotal || 0,
      data.descuento_porcentaje || 0,
      data.descuento_total || 0,
      data.impuestos || 0,
      data.total_venta || 0,
      data.metodo_pago || 'efectivo',
      data.id_vendedor || null,
      data.vendedor_nombre || null,
      data.observaciones || null,
      data.estado || 'activo'
    ]);
    
    return result.insertId;
  }

  // Generar número de factura
  static async generarNumeroFactura(fecha) {
    const año = new Date(fecha).getFullYear();
    const sql = `
      SELECT COALESCE(MAX(CAST(SUBSTRING(numero_factura, 4) AS UNSIGNED)), 0) + 1 as siguiente
      FROM ventas_cabecera 
      WHERE YEAR(fecha) = ?
    `;
    
    const result = await query(sql, [año]);
    const siguiente = result[0].siguiente;
    
    return `FAC${año}${siguiente.toString().padStart(6, '0')}`;
  }

  // Obtener venta por ID
  static async findById(id) {
    const sql = `
      SELECT vc.*, c.nombre as cliente_nombre, c.correo as cliente_correo,
             COUNT(vd.id_detalle) as total_productos
      FROM ventas_cabecera vc
      LEFT JOIN clientes c ON vc.id_cliente = c.id_cliente
      LEFT JOIN ventas_detalle vd ON vc.id_venta = vd.id_venta AND vd.estado = 'activo'
      WHERE vc.id_venta = ? AND vc.estado != "eliminado"
      GROUP BY vc.id_venta
    `;
    const result = await query(sql, [id]);
    return result.length > 0 ? new VentaCabecera(result[0]) : null;
  }

  // Obtener venta por número de factura
  static async findByNumeroFactura(numeroFactura) {
    const sql = `
      SELECT vc.*, c.nombre as cliente_nombre, c.correo as cliente_correo,
             COUNT(vd.id_detalle) as total_productos
      FROM ventas_cabecera vc
      LEFT JOIN clientes c ON vc.id_cliente = c.id_cliente
      LEFT JOIN ventas_detalle vd ON vc.id_venta = vd.id_venta AND vd.estado = 'activo'
      WHERE vc.numero_factura = ? AND vc.estado != "eliminado"
      GROUP BY vc.id_venta
    `;
    const result = await query(sql, [numeroFactura]);
    return result.length > 0 ? new VentaCabecera(result[0]) : null;
  }

  // Obtener todas las ventas con paginación
  static async findAll(pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT vc.*, c.nombre as cliente_nombre, c.correo as cliente_correo,
             COUNT(vd.id_detalle) as total_productos
      FROM ventas_cabecera vc
      LEFT JOIN clientes c ON vc.id_cliente = c.id_cliente
      LEFT JOIN ventas_detalle vd ON vc.id_venta = vd.id_venta AND vd.estado = 'activo'
      WHERE vc.estado != "eliminado"
      GROUP BY vc.id_venta
      ORDER BY vc.fecha DESC, vc.id_venta DESC
      LIMIT ? OFFSET ?
    `;
    
    const countSql = 'SELECT COUNT(*) as total FROM ventas_cabecera WHERE estado != "eliminado"';
    
    const [ventas, countResult] = await Promise.all([
      query(sql, [limit, offset]),
      query(countSql)
    ]);
    
    return {
      data: ventas.map(venta => new VentaCabecera(venta)),
      total: countResult[0].total
    };
  }

  // Obtener ventas por cliente
  static async findByCliente(idCliente, pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT vc.*, c.nombre as cliente_nombre, c.correo as cliente_correo,
             COUNT(vd.id_detalle) as total_productos
      FROM ventas_cabecera vc
      LEFT JOIN clientes c ON vc.id_cliente = c.id_cliente
      LEFT JOIN ventas_detalle vd ON vc.id_venta = vd.id_venta AND vd.estado = 'activo'
      WHERE vc.id_cliente = ? AND vc.estado != "eliminado"
      GROUP BY vc.id_venta
      ORDER BY vc.fecha DESC
      LIMIT ? OFFSET ?
    `;
    
    const countSql = 'SELECT COUNT(*) as total FROM ventas_cabecera WHERE id_cliente = ? AND estado != "eliminado"';
    
    const [ventas, countResult] = await Promise.all([
      query(sql, [idCliente, limit, offset]),
      query(countSql, [idCliente])
    ]);
    
    return {
      data: ventas.map(venta => new VentaCabecera(venta)),
      total: countResult[0].total
    };
  }

  // Obtener ventas por rango de fechas
  static async findByDateRange(fechaInicio, fechaFin, pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT vc.*, c.nombre as cliente_nombre, c.correo as cliente_correo,
             COUNT(vd.id_detalle) as total_productos
      FROM ventas_cabecera vc
      LEFT JOIN clientes c ON vc.id_cliente = c.id_cliente
      LEFT JOIN ventas_detalle vd ON vc.id_venta = vd.id_venta AND vd.estado = 'activo'
      WHERE vc.fecha BETWEEN ? AND ? AND vc.estado != "eliminado"
      GROUP BY vc.id_venta
      ORDER BY vc.fecha DESC
      LIMIT ? OFFSET ?
    `;
    
    const countSql = 'SELECT COUNT(*) as total FROM ventas_cabecera WHERE fecha BETWEEN ? AND ? AND estado != "eliminado"';
    
    const [ventas, countResult] = await Promise.all([
      query(sql, [fechaInicio, fechaFin, limit, offset]),
      query(countSql, [fechaInicio, fechaFin])
    ]);
    
    return {
      data: ventas.map(venta => new VentaCabecera(venta)),
      total: countResult[0].total
    };
  }

  // Actualizar venta cabecera
  async update(data) {
    const fields = [];
    const values = [];
    
    if (data.id_cliente !== undefined) {
      fields.push('id_cliente = ?');
      values.push(data.id_cliente);
    }
    
    if (data.fecha) {
      fields.push('fecha = ?');
      values.push(data.fecha);
    }
    
    if (data.fecha_vencimiento !== undefined) {
      fields.push('fecha_vencimiento = ?');
      values.push(data.fecha_vencimiento);
    }
    
    if (data.descuento_porcentaje !== undefined) {
      fields.push('descuento_porcentaje = ?');
      values.push(data.descuento_porcentaje);
    }
    
    if (data.descuento_total !== undefined) {
      fields.push('descuento_total = ?');
      values.push(data.descuento_total);
    }
    
    if (data.impuestos !== undefined) {
      fields.push('impuestos = ?');
      values.push(data.impuestos);
    }
    
    if (data.metodo_pago) {
      fields.push('metodo_pago = ?');
      values.push(data.metodo_pago);
    }
    
    if (data.id_vendedor !== undefined) {
      fields.push('id_vendedor = ?');
      values.push(data.id_vendedor);
    }
    
    if (data.vendedor_nombre !== undefined) {
      fields.push('vendedor_nombre = ?');
      values.push(data.vendedor_nombre);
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
    
    fields.push('editado_en = CURRENT_TIMESTAMP');
    values.push(this.id_venta);
    
    const sql = `UPDATE ventas_cabecera SET ${fields.join(', ')} WHERE id_venta = ?`;
    await query(sql, values);
    
    // Actualizar instancia
    Object.assign(this, data);
    this.editado_en = new Date();
  }

  // Eliminar venta (soft delete)
  async delete() {
    const sql = 'UPDATE ventas_cabecera SET estado = "eliminado", editado_en = CURRENT_TIMESTAMP WHERE id_venta = ?';
    await query(sql, [this.id_venta]);
    this.estado = 'eliminado';
  }

  // Obtener detalles de la venta
  async getDetalles(pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT vd.*, p.nombre as producto_nombre, p.unidad_medida
      FROM ventas_detalle vd
      LEFT JOIN productos p ON vd.id_producto = p.id_producto
      WHERE vd.id_venta = ? AND vd.estado = 'activo'
      ORDER BY vd.id_detalle
      LIMIT ? OFFSET ?
    `;
    
    const countSql = 'SELECT COUNT(*) as total FROM ventas_detalle WHERE id_venta = ? AND estado = "activo"';
    
    const [detalles, countResult] = await Promise.all([
      query(sql, [this.id_venta, limit, offset]),
      query(countSql, [this.id_venta])
    ]);
    
    return {
      data: detalles,
      total: countResult[0].total
    };
  }

  // Recalcular totales
  async recalcularTotales() {
    const sql = `
      SELECT 
        COALESCE(SUM(subtotal), 0) as subtotal_calculado
      FROM ventas_detalle 
      WHERE id_venta = ? AND estado = 'activo'
    `;
    
    const result = await query(sql, [this.id_venta]);
    const subtotalCalculado = result[0].subtotal_calculado;
    
    const descuentoTotal = (subtotalCalculado * this.descuento_porcentaje) / 100;
    const totalVenta = subtotalCalculado - descuentoTotal + this.impuestos;
    
    const updateSql = `
      UPDATE ventas_cabecera 
      SET subtotal = ?, descuento_total = ?, total_venta = ?, editado_en = CURRENT_TIMESTAMP
      WHERE id_venta = ?
    `;
    
    await query(updateSql, [subtotalCalculado, descuentoTotal, totalVenta, this.id_venta]);
    
    this.subtotal = subtotalCalculado;
    this.descuento_total = descuentoTotal;
    this.total_venta = totalVenta;
    this.editado_en = new Date();
  }

  // Buscar ventas
  static async search(searchTerm, pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT vc.*, c.nombre as cliente_nombre, c.correo as cliente_correo,
             COUNT(vd.id_detalle) as total_productos
      FROM ventas_cabecera vc
      LEFT JOIN clientes c ON vc.id_cliente = c.id_cliente
      LEFT JOIN ventas_detalle vd ON vc.id_venta = vd.id_venta AND vd.estado = 'activo'
      WHERE (vc.numero_factura LIKE ? OR c.nombre LIKE ? OR c.correo LIKE ?) 
      AND vc.estado != "eliminado"
      GROUP BY vc.id_venta
      ORDER BY vc.fecha DESC
      LIMIT ? OFFSET ?
    `;
    
    const searchPattern = `%${searchTerm}%`;
    const countSql = `
      SELECT COUNT(*) as total 
      FROM ventas_cabecera vc
      LEFT JOIN clientes c ON vc.id_cliente = c.id_cliente
      WHERE (vc.numero_factura LIKE ? OR c.nombre LIKE ? OR c.correo LIKE ?) 
      AND vc.estado != "eliminado"
    `;
    
    const [ventas, countResult] = await Promise.all([
      query(sql, [searchPattern, searchPattern, searchPattern, limit, offset]),
      query(countSql, [searchPattern, searchPattern, searchPattern])
    ]);
    
    return {
      data: ventas.map(venta => new VentaCabecera(venta)),
      total: countResult[0].total
    };
  }
}

module.exports = VentaCabecera;
