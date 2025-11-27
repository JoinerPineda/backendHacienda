const { query } = require('../config/database');

class Producto {
  constructor(data) {
    this.id_producto = data.id_producto;
    this.nombre = data.nombre;
    this.descripcion = data.descripcion;
    this.id_tipo_producto = data.id_tipo_producto;
    this.precio_unitario = data.precio_unitario;
    this.stock_minimo = data.stock_minimo;
    this.stock_actual = data.stock_actual;
    this.unidad_medida = data.unidad_medida;
    this.creado_en = data.creado_en;
    this.editado_en = data.editado_en;
    this.estado = data.estado;
    // Campos relacionados
    this.tipo_producto_nombre = data.tipo_producto_nombre;
    this.categoria = data.categoria;
  }

  // Crear producto
  static async create(data) {
    const sql = `
      INSERT INTO productos (nombre, descripcion, id_tipo_producto, precio_unitario, stock_minimo, stock_actual, unidad_medida, estado)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const result = await query(sql, [
      data.nombre,
      data.descripcion || null,
      data.id_tipo_producto,
      data.precio_unitario || 0,
      data.stock_minimo || 0,
      data.stock_actual || 0,
      data.unidad_medida || 'kg',
      data.estado || 'activo'
    ]);
    
    return result.insertId;
  }

  // Obtener producto por ID
  static async findById(id) {
    const sql = `
      SELECT p.*, tp.nombre as tipo_producto_nombre, tp.categoria
      FROM productos p
      LEFT JOIN tipos_producto tp ON p.id_tipo_producto = tp.id_tipo_producto
      WHERE p.id_producto = ? AND p.estado != "eliminado"
    `;
    const result = await query(sql, [id]);
    return result.length > 0 ? new Producto(result[0]) : null;
  }

  // Obtener todos los productos con paginación
  static async findAll(pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT p.*, tp.nombre as tipo_producto_nombre, tp.categoria
      FROM productos p
      LEFT JOIN tipos_producto tp ON p.id_tipo_producto = tp.id_tipo_producto
      WHERE p.estado != "eliminado"
      ORDER BY p.nombre ASC
      LIMIT ? OFFSET ?
    `;
    
    const countSql = 'SELECT COUNT(*) as total FROM productos WHERE estado != "eliminado"';
    
    const [productos, countResult] = await Promise.all([
      query(sql, [limit, offset]),
      query(countSql)
    ]);
    
    return {
      data: productos.map(prod => new Producto(prod)),
      total: countResult[0].total
    };
  }

  // Obtener productos por tipo
  static async findByTipo(idTipo, pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT p.*, tp.nombre as tipo_producto_nombre, tp.categoria
      FROM productos p
      LEFT JOIN tipos_producto tp ON p.id_tipo_producto = tp.id_tipo_producto
      WHERE p.id_tipo_producto = ? AND p.estado != "eliminado"
      ORDER BY p.nombre ASC
      LIMIT ? OFFSET ?
    `;
    
    const countSql = 'SELECT COUNT(*) as total FROM productos WHERE id_tipo_producto = ? AND estado != "eliminado"';
    
    const [productos, countResult] = await Promise.all([
      query(sql, [idTipo, limit, offset]),
      query(countSql, [idTipo])
    ]);
    
    return {
      data: productos.map(prod => new Producto(prod)),
      total: countResult[0].total
    };
  }

  // Obtener productos por categoría
  static async findByCategoria(categoria, pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT p.*, tp.nombre as tipo_producto_nombre, tp.categoria
      FROM productos p
      LEFT JOIN tipos_producto tp ON p.id_tipo_producto = tp.id_tipo_producto
      WHERE tp.categoria = ? AND p.estado != "eliminado"
      ORDER BY p.nombre ASC
      LIMIT ? OFFSET ?
    `;
    
    const countSql = `
      SELECT COUNT(*) as total 
      FROM productos p
      LEFT JOIN tipos_producto tp ON p.id_tipo_producto = tp.id_tipo_producto
      WHERE tp.categoria = ? AND p.estado != "eliminado"
    `;
    
    const [productos, countResult] = await Promise.all([
      query(sql, [categoria, limit, offset]),
      query(countSql, [categoria])
    ]);
    
    return {
      data: productos.map(prod => new Producto(prod)),
      total: countResult[0].total
    };
  }

  // Actualizar producto
  async update(data) {
    const fields = [];
    const values = [];
    
    if (data.nombre) {
      fields.push('nombre = ?');
      values.push(data.nombre);
    }
    
    if (data.descripcion !== undefined) {
      fields.push('descripcion = ?');
      values.push(data.descripcion);
    }
    
    if (data.id_tipo_producto) {
      fields.push('id_tipo_producto = ?');
      values.push(data.id_tipo_producto);
    }
    
    if (data.precio_unitario !== undefined) {
      fields.push('precio_unitario = ?');
      values.push(data.precio_unitario);
    }
    
    if (data.stock_minimo !== undefined) {
      fields.push('stock_minimo = ?');
      values.push(data.stock_minimo);
    }
    
    if (data.stock_actual !== undefined) {
      fields.push('stock_actual = ?');
      values.push(data.stock_actual);
    }
    
    if (data.unidad_medida) {
      fields.push('unidad_medida = ?');
      values.push(data.unidad_medida);
    }
    
    if (data.estado) {
      fields.push('estado = ?');
      values.push(data.estado);
    }
    
    if (fields.length === 0) {
      throw new Error('No hay campos para actualizar');
    }
    
    fields.push('editado_en = CURRENT_TIMESTAMP');
    values.push(this.id_producto);
    
    const sql = `UPDATE productos SET ${fields.join(', ')} WHERE id_producto = ?`;
    await query(sql, values);
    
    // Actualizar instancia
    Object.assign(this, data);
    this.editado_en = new Date();
  }

  // Eliminar producto (soft delete)
  async delete() {
    // Verificar si tiene ventas asociadas
    const ventasSql = 'SELECT COUNT(*) as total FROM ventas_detalle WHERE id_producto = ? AND estado != "eliminado"';
    const ventasResult = await query(ventasSql, [this.id_producto]);
    
    if (ventasResult[0].total > 0) {
      throw new Error('No se puede eliminar el producto porque tiene ventas asociadas');
    }
    
    const sql = 'UPDATE productos SET estado = "eliminado", editado_en = CURRENT_TIMESTAMP WHERE id_producto = ?';
    await query(sql, [this.id_producto]);
    this.estado = 'eliminado';
  }

  // Actualizar stock
  async updateStock(cantidad, tipo = 'entrada') {
    const nuevaCantidad = tipo === 'entrada' 
      ? this.stock_actual + cantidad 
      : this.stock_actual - cantidad;
    
    if (nuevaCantidad < 0) {
      throw new Error('No hay suficiente stock disponible');
    }
    
    const sql = 'UPDATE productos SET stock_actual = ?, editado_en = CURRENT_TIMESTAMP WHERE id_producto = ?';
    await query(sql, [nuevaCantidad, this.id_producto]);
    
    this.stock_actual = nuevaCantidad;
    this.editado_en = new Date();
  }

  // Verificar stock mínimo
  async checkStockMinimo() {
    return this.stock_actual <= this.stock_minimo;
  }

  // Buscar productos
  static async search(searchTerm, pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT p.*, tp.nombre as tipo_producto_nombre, tp.categoria
      FROM productos p
      LEFT JOIN tipos_producto tp ON p.id_tipo_producto = tp.id_tipo_producto
      WHERE (p.nombre LIKE ? OR p.descripcion LIKE ? OR tp.nombre LIKE ?) 
      AND p.estado != "eliminado"
      ORDER BY p.nombre ASC
      LIMIT ? OFFSET ?
    `;
    
    const searchPattern = `%${searchTerm}%`;
    const countSql = `
      SELECT COUNT(*) as total 
      FROM productos p
      LEFT JOIN tipos_producto tp ON p.id_tipo_producto = tp.id_tipo_producto
      WHERE (p.nombre LIKE ? OR p.descripcion LIKE ? OR tp.nombre LIKE ?) 
      AND p.estado != "eliminado"
    `;
    
    const [productos, countResult] = await Promise.all([
      query(sql, [searchPattern, searchPattern, searchPattern, limit, offset]),
      query(countSql, [searchPattern, searchPattern, searchPattern])
    ]);
    
    return {
      data: productos.map(prod => new Producto(prod)),
      total: countResult[0].total
    };
  }

  // Obtener productos con stock bajo
  static async getStockBajo(pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT p.*, tp.nombre as tipo_producto_nombre, tp.categoria
      FROM productos p
      LEFT JOIN tipos_producto tp ON p.id_tipo_producto = tp.id_tipo_producto
      WHERE p.stock_actual <= p.stock_minimo AND p.estado != "eliminado"
      ORDER BY (p.stock_actual - p.stock_minimo) ASC
      LIMIT ? OFFSET ?
    `;
    
    const countSql = `
      SELECT COUNT(*) as total 
      FROM productos 
      WHERE stock_actual <= stock_minimo AND estado != "eliminado"
    `;
    
    const [productos, countResult] = await Promise.all([
      query(sql, [limit, offset]),
      query(countSql)
    ]);
    
    return {
      data: productos.map(prod => new Producto(prod)),
      total: countResult[0].total
    };
  }
}

module.exports = Producto;
