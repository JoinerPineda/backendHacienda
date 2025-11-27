const { query } = require('../config/database');

class Empleado {
  constructor(data) {
    this.id_empleado = data.id_empleado;
    this.nombre = data.nombre;
    this.apellido = data.apellido;
    this.correo = data.correo;
    this.telefono = data.telefono;
    this.direccion = data.direccion;
    this.fecha_ingreso = data.fecha_ingreso;
    this.fecha_nacimiento = data.fecha_nacimiento;
    this.id_cargo = data.id_cargo;
    this.salario_actual = data.salario_actual;
    this.creado_en = data.creado_en;
    this.editado_en = data.editado_en;
    this.estado = data.estado;
    // Campos relacionados
    this.cargo_nombre = data.cargo_nombre;
    this.departamento_nombre = data.departamento_nombre;
  }

  // Crear empleado
  static async create(data) {
    const sql = `
      INSERT INTO empleados (nombre, apellido, correo, telefono, direccion, fecha_ingreso, fecha_nacimiento, id_cargo, salario_actual, estado)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const result = await query(sql, [
      data.nombre,
      data.apellido,
      data.correo || null,
      data.telefono || null,
      data.direccion || null,
      data.fecha_ingreso,
      data.fecha_nacimiento || null,
      data.id_cargo,
      data.salario_actual,
      data.estado || 'activo'
    ]);
    
    return result.insertId;
  }

  // Obtener empleado por ID
  static async findById(id) {
    const sql = `
      SELECT e.*, c.nombre as cargo_nombre, d.nombre as departamento_nombre
      FROM empleados e
      LEFT JOIN cargos c ON e.id_cargo = c.id_cargo
      LEFT JOIN departamentos d ON c.id_departamento = d.id_departamento
      WHERE e.id_empleado = ? AND e.estado != "eliminado"
    `;
    const result = await query(sql, [id]);
    return result.length > 0 ? new Empleado(result[0]) : null;
  }

  // Obtener todos los empleados con paginación
  static async findAll(pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT e.*, c.nombre as cargo_nombre, d.nombre as departamento_nombre
      FROM empleados e
      LEFT JOIN cargos c ON e.id_cargo = c.id_cargo
      LEFT JOIN departamentos d ON c.id_departamento = d.id_departamento
      WHERE e.estado != "eliminado"
      ORDER BY e.nombre ASC
      LIMIT ? OFFSET ?
    `;
    
    const countSql = 'SELECT COUNT(*) as total FROM empleados WHERE estado != "eliminado"';
    
    const [empleados, countResult] = await Promise.all([
      query(sql, [limit, offset]),
      query(countSql)
    ]);
    
    return {
      data: empleados.map(emp => new Empleado(emp)),
      total: countResult[0].total
    };
  }

  // Obtener empleados por cargo
  static async findByCargo(idCargo, pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT e.*, c.nombre as cargo_nombre, d.nombre as departamento_nombre
      FROM empleados e
      LEFT JOIN cargos c ON e.id_cargo = c.id_cargo
      LEFT JOIN departamentos d ON c.id_departamento = d.id_departamento
      WHERE e.id_cargo = ? AND e.estado != "eliminado"
      ORDER BY e.nombre ASC
      LIMIT ? OFFSET ?
    `;
    
    const countSql = 'SELECT COUNT(*) as total FROM empleados WHERE id_cargo = ? AND estado != "eliminado"';
    
    const [empleados, countResult] = await Promise.all([
      query(sql, [idCargo, limit, offset]),
      query(countSql, [idCargo])
    ]);
    
    return {
      data: empleados.map(emp => new Empleado(emp)),
      total: countResult[0].total
    };
  }

  // Obtener empleados por departamento
  static async findByDepartamento(idDepartamento, pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT e.*, c.nombre as cargo_nombre, d.nombre as departamento_nombre
      FROM empleados e
      LEFT JOIN cargos c ON e.id_cargo = c.id_cargo
      LEFT JOIN departamentos d ON c.id_departamento = d.id_departamento
      WHERE c.id_departamento = ? AND e.estado != "eliminado"
      ORDER BY e.nombre ASC
      LIMIT ? OFFSET ?
    `;
    
    const countSql = `
      SELECT COUNT(*) as total 
      FROM empleados e
      LEFT JOIN cargos c ON e.id_cargo = c.id_cargo
      WHERE c.id_departamento = ? AND e.estado != "eliminado"
    `;
    
    const [empleados, countResult] = await Promise.all([
      query(sql, [idDepartamento, limit, offset]),
      query(countSql, [idDepartamento])
    ]);
    
    return {
      data: empleados.map(emp => new Empleado(emp)),
      total: countResult[0].total
    };
  }

  // Actualizar empleado
  async update(data) {
    const fields = [];
    const values = [];
    
    if (data.nombre) {
      fields.push('nombre = ?');
      values.push(data.nombre);
    }
    
    if (data.apellido) {
      fields.push('apellido = ?');
      values.push(data.apellido);
    }
    
    if (data.correo !== undefined) {
      fields.push('correo = ?');
      values.push(data.correo);
    }
    
    if (data.telefono !== undefined) {
      fields.push('telefono = ?');
      values.push(data.telefono);
    }
    
    if (data.direccion !== undefined) {
      fields.push('direccion = ?');
      values.push(data.direccion);
    }
    
    if (data.fecha_ingreso) {
      fields.push('fecha_ingreso = ?');
      values.push(data.fecha_ingreso);
    }
    
    if (data.fecha_nacimiento !== undefined) {
      fields.push('fecha_nacimiento = ?');
      values.push(data.fecha_nacimiento);
    }
    
    if (data.id_cargo) {
      fields.push('id_cargo = ?');
      values.push(data.id_cargo);
    }
    
    if (data.salario_actual !== undefined) {
      fields.push('salario_actual = ?');
      values.push(data.salario_actual);
    }
    
    if (data.estado) {
      fields.push('estado = ?');
      values.push(data.estado);
    }
    
    if (fields.length === 0) {
      throw new Error('No hay campos para actualizar');
    }
    
    fields.push('editado_en = CURRENT_TIMESTAMP');
    values.push(this.id_empleado);
    
    const sql = `UPDATE empleados SET ${fields.join(', ')} WHERE id_empleado = ?`;
    await query(sql, values);
    
    // Actualizar instancia
    Object.assign(this, data);
    this.editado_en = new Date();
  }

  // Eliminar empleado (soft delete)
  async delete() {
    // Verificar si tiene nóminas asociadas
    const nominasSql = 'SELECT COUNT(*) as total FROM nomina WHERE id_empleado = ? AND estado != "eliminado"';
    const nominasResult = await query(nominasSql, [this.id_empleado]);
    
    if (nominasResult[0].total > 0) {
      throw new Error('No se puede eliminar el empleado porque tiene nóminas asociadas');
    }
    
    const sql = 'UPDATE empleados SET estado = "eliminado", editado_en = CURRENT_TIMESTAMP WHERE id_empleado = ?';
    await query(sql, [this.id_empleado]);
    this.estado = 'eliminado';
  }

  // Buscar empleados
  static async search(searchTerm, pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT e.*, c.nombre as cargo_nombre, d.nombre as departamento_nombre
      FROM empleados e
      LEFT JOIN cargos c ON e.id_cargo = c.id_cargo
      LEFT JOIN departamentos d ON c.id_departamento = d.id_departamento
      WHERE (e.nombre LIKE ? OR e.apellido LIKE ? OR e.correo LIKE ? OR c.nombre LIKE ?) 
      AND e.estado != "eliminado"
      ORDER BY e.nombre ASC
      LIMIT ? OFFSET ?
    `;
    
    const searchPattern = `%${searchTerm}%`;
    const countSql = `
      SELECT COUNT(*) as total 
      FROM empleados e
      LEFT JOIN cargos c ON e.id_cargo = c.id_cargo
      WHERE (e.nombre LIKE ? OR e.apellido LIKE ? OR e.correo LIKE ? OR c.nombre LIKE ?) 
      AND e.estado != "eliminado"
    `;
    
    const [empleados, countResult] = await Promise.all([
      query(sql, [searchPattern, searchPattern, searchPattern, searchPattern, limit, offset]),
      query(countSql, [searchPattern, searchPattern, searchPattern, searchPattern])
    ]);
    
    return {
      data: empleados.map(emp => new Empleado(emp)),
      total: countResult[0].total
    };
  }

  // Obtener nóminas del empleado
  async getNominas(pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT * FROM nomina 
      WHERE id_empleado = ? AND estado != "eliminado"
      ORDER BY fecha_pago DESC
      LIMIT ? OFFSET ?
    `;
    
    const countSql = 'SELECT COUNT(*) as total FROM nomina WHERE id_empleado = ? AND estado != "eliminado"';
    
    const [nominas, countResult] = await Promise.all([
      query(sql, [this.id_empleado, limit, offset]),
      query(countSql, [this.id_empleado])
    ]);
    
    return {
      data: nominas,
      total: countResult[0].total
    };
  }

  // Obtener asistencia del empleado
  async getAsistencia(pagination = {}) {
    const { page = 1, limit = 10, offset = 0 } = pagination;
    
    const sql = `
      SELECT * FROM asistencia 
      WHERE id_empleado = ? AND estado_registro != "eliminado"
      ORDER BY fecha DESC
      LIMIT ? OFFSET ?
    `;
    
    const countSql = 'SELECT COUNT(*) as total FROM asistencia WHERE id_empleado = ? AND estado_registro != "eliminado"';
    
    const [asistencia, countResult] = await Promise.all([
      query(sql, [this.id_empleado, limit, offset]),
      query(countSql, [this.id_empleado])
    ]);
    
    return {
      data: asistencia,
      total: countResult[0].total
    };
  }
}

module.exports = Empleado;
