const { query } = require('../config/database');
const bcrypt = require('bcryptjs');

class Usuario {
  constructor(data) {
    this.id_usuario = data.id_usuario;
    this.nombre = data.nombre;
    this.email = data.email;
    this.password = data.password;
    this.rol = data.rol;
    this.creado_en = data.creado_en;
    this.editado_en = data.editado_en;
    this.estado = data.estado;
  }

  // Crear usuario
  static async create(data) {
    const hashedPassword = await bcrypt.hash(data.password, 10);
    
    const sql = `
      INSERT INTO usuarios (nombre, email, password, rol, estado)
      VALUES (?, ?, ?, ?, ?)
    `;
    
    const result = await query(sql, [
      data.nombre,
      data.email,
      hashedPassword,
      data.rol,
      data.estado || 'activo'
    ]);
    
    return result.insertId;
  }

  // Obtener usuario por ID
  static async findById(id) {
    const sql = 'SELECT * FROM usuarios WHERE id_usuario = ? AND estado != "eliminado"';
    const result = await query(sql, [id]);
    return result.length > 0 ? new Usuario(result[0]) : null;
  }

  // Obtener usuario por email
  static async findByEmail(email) {
    const sql = 'SELECT * FROM usuarios WHERE email = ? AND estado != "eliminado"';
    const result = await query(sql, [email]);
    return result.length > 0 ? new Usuario(result[0]) : null;
  }

  // Obtener todos los usuarios con paginación
  static async findAll(pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    
    const sql = `
      SELECT id_usuario, nombre, email, rol, creado_en, editado_en, estado
      FROM usuarios 
      WHERE estado != "eliminado"
      ORDER BY creado_en DESC
      LIMIT ${limit} OFFSET ${offset}`;
    
    const countSql = 'SELECT COUNT(*) as total FROM usuarios WHERE estado != "eliminado"';
    
    const [users, countResult] = await Promise.all([
      query(sql),
      query(countSql)
    ]);
    
    return {
      data: users.map(user => new Usuario(user)),
      total: countResult[0].total
    };
  }

  // Actualizar usuario
  async update(data) {
    const fields = [];
    const values = [];
    
    if (data.nombre) {
      fields.push('nombre = ?');
      values.push(data.nombre);
    }
    
    if (data.email) {
      fields.push('email = ?');
      values.push(data.email);
    }
    
    if (data.password) {
      const hashedPassword = await bcrypt.hash(data.password, 10);
      fields.push('password = ?');
      values.push(hashedPassword);
    }
    
    if (data.rol) {
      fields.push('rol = ?');
      values.push(data.rol);
    }
    
    if (data.estado) {
      fields.push('estado = ?');
      values.push(data.estado);
    }
    
    if (fields.length === 0) {
      throw new Error('No hay campos para actualizar');
    }
    
    fields.push('editado_en = CURRENT_TIMESTAMP');
    values.push(this.id_usuario);
    
    const sql = `UPDATE usuarios SET ${fields.join(', ')} WHERE id_usuario = ?`;
    await query(sql, values);
    
    // Actualizar instancia
    Object.assign(this, data);
    this.editado_en = new Date();
  }

  // Eliminar usuario (soft delete)
  async delete() {
    const sql = 'UPDATE usuarios SET estado = "eliminado", editado_en = CURRENT_TIMESTAMP WHERE id_usuario = ?';
    await query(sql, [this.id_usuario]);
    this.estado = 'eliminado';
  }

  // Verificar contraseña
  async verifyPassword(password) {
    return await bcrypt.compare(password, this.password);
  }

  // Obtener datos públicos (sin password)
  toPublicJSON() {
    return {
      id_usuario: this.id_usuario,
      nombre: this.nombre,
      email: this.email,
      rol: this.rol,
      creado_en: this.creado_en,
      editado_en: this.editado_en,
      estado: this.estado
    };
  }

  // Buscar usuarios por rol
  static async findByRol(rol, pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT id_usuario, nombre, email, rol, creado_en, editado_en, estado
      FROM usuarios 
      WHERE rol = ? AND estado != "eliminado"
      ORDER BY creado_en DESC
      LIMIT ? OFFSET ?
    `;
    
    const countSql = 'SELECT COUNT(*) as total FROM usuarios WHERE rol = ? AND estado != "eliminado"';
    
    const [users, countResult] = await Promise.all([
      query(sql, [rol, limit, offset]),
      query(countSql, [rol])
    ]);
    
    return {
      data: users.map(user => new Usuario(user)),
      total: countResult[0].total
    };
  }
}

module.exports = Usuario;
