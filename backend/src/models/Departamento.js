const { query } = require('../config/database');

class Departamento {
  constructor(data) {
    this.id_departamento = data.id_departamento;
    this.nombre = data.nombre;
    this.descripcion = data.descripcion;
    this.creado_en = data.creado_en;
    this.editado_en = data.editado_en;
    this.estado = data.estado;
  }

  // Crear departamento
  static async create(data) {
    const sql = `
      INSERT INTO departamentos (nombre, descripcion, estado)
      VALUES (?, ?, ?)
    `;
    
    const result = await query(sql, [
      data.nombre,
      data.descripcion || null,
      data.estado || 'activo'
    ]);
    
    return result.insertId;
  }

  // Obtener departamento por ID
  static async findById(id) {
    const sql = 'SELECT * FROM departamentos WHERE id_departamento = ? AND estado != "eliminado"';
    const result = await query(sql, [id]);
    return result.length > 0 ? new Departamento(result[0]) : null;
  }

  // Obtener todos los departamentos con paginación
  static async findAll(pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT * FROM departamentos 
      WHERE estado != "eliminado"
      ORDER BY nombre ASC
      LIMIT ? OFFSET ?
    `;
    
    const countSql = 'SELECT COUNT(*) as total FROM departamentos WHERE estado != "eliminado"';
    
    const [departamentos, countResult] = await Promise.all([
      query(sql, [limit, offset]),
      query(countSql)
    ]);
    
    return {
      data: departamentos.map(dept => new Departamento(dept)),
      total: countResult[0].total
    };
  }

  // Actualizar departamento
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
    
    if (data.estado) {
      fields.push('estado = ?');
      values.push(data.estado);
    }
    
    if (fields.length === 0) {
      throw new Error('No hay campos para actualizar');
    }
    
    fields.push('editado_en = CURRENT_TIMESTAMP');
    values.push(this.id_departamento);
    
    const sql = `UPDATE departamentos SET ${fields.join(', ')} WHERE id_departamento = ?`;
    await query(sql, values);
    
    // Actualizar instancia
    Object.assign(this, data);
    this.editado_en = new Date();
  }

  // Eliminar departamento (soft delete)
  async delete() {
    // Verificar si tiene cargos asociados
    const cargosSql = 'SELECT COUNT(*) as total FROM cargos WHERE id_departamento = ? AND estado != "eliminado"';
    const cargosResult = await query(cargosSql, [this.id_departamento]);
    
    if (cargosResult[0].total > 0) {
      throw new Error('No se puede eliminar el departamento porque tiene cargos asociados');
    }
    
    const sql = 'UPDATE departamentos SET estado = "eliminado", editado_en = CURRENT_TIMESTAMP WHERE id_departamento = ?';
    await query(sql, [this.id_departamento]);
    this.estado = 'eliminado';
  }

  // Obtener cargos del departamento
  async getCargos(pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT * FROM cargos 
      WHERE id_departamento = ? AND estado != "eliminado"
      ORDER BY nombre ASC
      LIMIT ? OFFSET ?
    `;
    
    const countSql = 'SELECT COUNT(*) as total FROM cargos WHERE id_departamento = ? AND estado != "eliminado"';
    
    const [cargos, countResult] = await Promise.all([
      query(sql, [this.id_departamento, limit, offset]),
      query(countSql, [this.id_departamento])
    ]);
    
    return {
      data: cargos,
      total: countResult[0].total
    };
  }

  // Buscar departamentos por nombre
  static async searchByName(searchTerm, pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT * FROM departamentos 
      WHERE (nombre LIKE ? OR descripcion LIKE ?) AND estado != "eliminado"
      ORDER BY nombre ASC
      LIMIT ? OFFSET ?
    `;
    
    const searchPattern = `%${searchTerm}%`;
    const countSql = `
      SELECT COUNT(*) as total FROM departamentos 
      WHERE (nombre LIKE ? OR descripcion LIKE ?) AND estado != "eliminado"
    `;
    
    const [departamentos, countResult] = await Promise.all([
      query(sql, [searchPattern, searchPattern, limit, offset]),
      query(countSql, [searchPattern, searchPattern])
    ]);
    
    return {
      data: departamentos.map(dept => new Departamento(dept)),
      total: countResult[0].total
    };
  }
}

module.exports = Departamento;
