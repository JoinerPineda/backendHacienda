const { query } = require('../config/database');

class Cargo {
  constructor(data) {
    this.id_cargo = data.id_cargo;
    this.nombre = data.nombre;
    this.descripcion = data.descripcion;
    this.id_departamento = data.id_departamento;
    this.salario_base = data.salario_base;
    this.creado_en = data.creado_en;
    this.editado_en = data.editado_en;
    this.estado = data.estado;
  }

  // Crear cargo
  static async create(data) {
    const sql = `
      INSERT INTO cargos (nombre, descripcion, id_departamento, salario_base, estado)
      VALUES (?, ?, ?, ?, ?)
    `;
    
    const result = await query(sql, [
      data.nombre,
      data.descripcion || null,
      data.id_departamento,
      data.salario_base || 0,
      data.estado || 'activo'
    ]);
    
    return result.insertId;
  }

  // Obtener cargo por ID
  static async findById(id) {
    const sql = `
      SELECT c.*, d.nombre as departamento_nombre 
      FROM cargos c
      LEFT JOIN departamentos d ON c.id_departamento = d.id_departamento
      WHERE c.id_cargo = ? AND c.estado != "eliminado"
    `;
    const result = await query(sql, [id]);
    return result.length > 0 ? new Cargo(result[0]) : null;
  }

  // Obtener todos los cargos con paginación
  static async findAll(pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT c.*, d.nombre as departamento_nombre 
      FROM cargos c
      LEFT JOIN departamentos d ON c.id_departamento = d.id_departamento
      WHERE c.estado != "eliminado"
      ORDER BY c.nombre ASC
      LIMIT ? OFFSET ?
    `;
    
    const countSql = 'SELECT COUNT(*) as total FROM cargos WHERE estado != "eliminado"';
    
    const [cargos, countResult] = await Promise.all([
      query(sql, [limit, offset]),
      query(countSql)
    ]);
    
    return {
      data: cargos.map(cargo => new Cargo(cargo)),
      total: countResult[0].total
    };
  }

  // Obtener cargos por departamento
  static async findByDepartamento(idDepartamento, pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT c.*, d.nombre as departamento_nombre 
      FROM cargos c
      LEFT JOIN departamentos d ON c.id_departamento = d.id_departamento
      WHERE c.id_departamento = ? AND c.estado != "eliminado"
      ORDER BY c.nombre ASC
      LIMIT ? OFFSET ?
    `;
    
    const countSql = 'SELECT COUNT(*) as total FROM cargos WHERE id_departamento = ? AND estado != "eliminado"';
    
    const [cargos, countResult] = await Promise.all([
      query(sql, [idDepartamento, limit, offset]),
      query(countSql, [idDepartamento])
    ]);
    
    return {
      data: cargos.map(cargo => new Cargo(cargo)),
      total: countResult[0].total
    };
  }

  // Actualizar cargo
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
    
    if (data.id_departamento) {
      fields.push('id_departamento = ?');
      values.push(data.id_departamento);
    }
    
    if (data.salario_base !== undefined) {
      fields.push('salario_base = ?');
      values.push(data.salario_base);
    }
    
    if (data.estado) {
      fields.push('estado = ?');
      values.push(data.estado);
    }
    
    if (fields.length === 0) {
      throw new Error('No hay campos para actualizar');
    }
    
    fields.push('editado_en = CURRENT_TIMESTAMP');
    values.push(this.id_cargo);
    
    const sql = `UPDATE cargos SET ${fields.join(', ')} WHERE id_cargo = ?`;
    await query(sql, values);
    
    // Actualizar instancia
    Object.assign(this, data);
    this.editado_en = new Date();
  }

  // Eliminar cargo (soft delete)
  async delete() {
    // Verificar si tiene empleados asociados
    const empleadosSql = 'SELECT COUNT(*) as total FROM empleados WHERE id_cargo = ? AND estado != "eliminado"';
    const empleadosResult = await query(empleadosSql, [this.id_cargo]);
    
    if (empleadosResult[0].total > 0) {
      throw new Error('No se puede eliminar el cargo porque tiene empleados asociados');
    }
    
    const sql = 'UPDATE cargos SET estado = "eliminado", editado_en = CURRENT_TIMESTAMP WHERE id_cargo = ?';
    await query(sql, [this.id_cargo]);
    this.estado = 'eliminado';
  }

  // Obtener empleados del cargo
  async getEmpleados(pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT * FROM empleados 
      WHERE id_cargo = ? AND estado != "eliminado"
      ORDER BY nombre ASC
      LIMIT ? OFFSET ?
    `;
    
    const countSql = 'SELECT COUNT(*) as total FROM empleados WHERE id_cargo = ? AND estado != "eliminado"';
    
    const [empleados, countResult] = await Promise.all([
      query(sql, [this.id_cargo, limit, offset]),
      query(countSql, [this.id_cargo])
    ]);
    
    return {
      data: empleados,
      total: countResult[0].total
    };
  }

  // Buscar cargos por nombre o departamento
  static async search(searchTerm, pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT c.*, d.nombre as departamento_nombre 
      FROM cargos c
      LEFT JOIN departamentos d ON c.id_departamento = d.id_departamento
      WHERE (c.nombre LIKE ? OR c.descripcion LIKE ? OR d.nombre LIKE ?) 
      AND c.estado != "eliminado"
      ORDER BY c.nombre ASC
      LIMIT ? OFFSET ?
    `;
    
    const searchPattern = `%${searchTerm}%`;
    const countSql = `
      SELECT COUNT(*) as total 
      FROM cargos c
      LEFT JOIN departamentos d ON c.id_departamento = d.id_departamento
      WHERE (c.nombre LIKE ? OR c.descripcion LIKE ? OR d.nombre LIKE ?) 
      AND c.estado != "eliminado"
    `;
    
    const [cargos, countResult] = await Promise.all([
      query(sql, [searchPattern, searchPattern, searchPattern, limit, offset]),
      query(countSql, [searchPattern, searchPattern, searchPattern])
    ]);
    
    return {
      data: cargos.map(cargo => new Cargo(cargo)),
      total: countResult[0].total
    };
  }
}

module.exports = Cargo;
