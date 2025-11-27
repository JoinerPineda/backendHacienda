const Usuario = require('../models/Usuario');
const { createPaginatedResponse } = require('../middleware/pagination');

class UsuarioController {
  // Crear usuario
  static async create(req, res) {
    try {
      const { nombre, email, password, rol } = req.body;
      
      // Verificar si el email ya existe
      const existingUser = await Usuario.findByEmail(email);
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'El email ya está registrado'
        });
      }
      
      const idUsuario = await Usuario.create({
        nombre,
        email,
        password,
        rol
      });
      
      const usuario = await Usuario.findById(idUsuario);
      
      res.status(201).json({
        success: true,
        message: 'Usuario creado exitosamente',
        data: usuario.toPublicJSON()
      });
    } catch (error) {
      console.error('Error al crear usuario:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Obtener todos los usuarios
  static async findAll(req, res) {
    try {
      console.log("pagination in controller:");
      console.log(req.pagination)
      const { data, total } = await Usuario.findAll(req.pagination);
      
      const response = createPaginatedResponse(
        data.map(usuario => usuario.toPublicJSON()),
        total,
        req.pagination
      );
      
      res.json(response);
    } catch (error) {
      console.error('Error al obtener usuarios:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Obtener usuario por ID
  static async findById(req, res) {
    try {
      const { id } = req.params;
      const usuario = await Usuario.findById(id);
      
      if (!usuario) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado'
        });
      }
      
      res.json({
        success: true,
        data: usuario.toPublicJSON()
      });
    } catch (error) {
      console.error('Error al obtener usuario:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Actualizar usuario
  static async update(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      const usuario = await Usuario.findById(id);
      if (!usuario) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado'
        });
      }
      
      // Verificar si el email ya existe en otro usuario
      if (updateData.email && updateData.email !== usuario.email) {
        const existingUser = await Usuario.findByEmail(updateData.email);
        if (existingUser && existingUser.id_usuario !== parseInt(id)) {
          return res.status(400).json({
            success: false,
            message: 'El email ya está registrado en otro usuario'
          });
        }
      }
      
      await usuario.update(updateData);
      
      // Obtener usuario actualizado
      const usuarioActualizado = await Usuario.findById(id);
      
      res.json({
        success: true,
        message: 'Usuario actualizado exitosamente',
        data: usuarioActualizado.toPublicJSON()
      });
    } catch (error) {
      console.error('Error al actualizar usuario:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Eliminar usuario
  static async delete(req, res) {
    try {
      const { id } = req.params;
      
      const usuario = await Usuario.findById(id);
      if (!usuario) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado'
        });
      }
      
      await usuario.delete();
      
      res.json({
        success: true,
        message: 'Usuario eliminado exitosamente'
      });
    } catch (error) {
      console.error('Error al eliminar usuario:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Obtener usuarios por rol
  static async findByRol(req, res) {
    try {
      const { rol } = req.params;
      const { data, total } = await Usuario.findByRol(rol, req.pagination);
      
      const response = createPaginatedResponse(
        data.map(usuario => usuario.toPublicJSON()),
        total,
        req.pagination
      );
      
      res.json(response);
    } catch (error) {
      console.error('Error al obtener usuarios por rol:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Buscar usuarios
  static async search(req, res) {
    try {
      const { q } = req.query;
      
      if (!q) {
        return res.status(400).json({
          success: false,
          message: 'Parámetro de búsqueda requerido'
        });
      }
      
      // Implementar búsqueda por nombre o email
      const { data, total } = await Usuario.findAll(req.pagination);
      const filteredData = data.filter(usuario => 
        usuario.nombre.toLowerCase().includes(q.toLowerCase()) ||
        usuario.email.toLowerCase().includes(q.toLowerCase())
      );
      
      const response = createPaginatedResponse(
        filteredData.map(usuario => usuario.toPublicJSON()),
        filteredData.length,
        req.pagination
      );
      
      res.json(response);
    } catch (error) {
      console.error('Error al buscar usuarios:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Cambiar contraseña
  static async changePassword(req, res) {
    try {
      const { id } = req.params;
      const { currentPassword, newPassword } = req.body;
      
      const usuario = await Usuario.findById(id);
      if (!usuario) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado'
        });
      }
      
      // Verificar contraseña actual
      const isCurrentPasswordValid = await usuario.verifyPassword(currentPassword);
      if (!isCurrentPasswordValid) {
        return res.status(400).json({
          success: false,
          message: 'La contraseña actual es incorrecta'
        });
      }
      
      // Actualizar contraseña
      await usuario.update({ password: newPassword });
      
      res.json({
        success: true,
        message: 'Contraseña actualizada exitosamente'
      });
    } catch (error) {
      console.error('Error al cambiar contraseña:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Obtener perfil del usuario autenticado
  static async getProfile(req, res) {
    try {
      const usuario = await Usuario.findById(req.user.id_usuario);
      
      if (!usuario) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado'
        });
      }
      
      res.json({
        success: true,
        data: usuario.toPublicJSON()
      });
    } catch (error) {
      console.error('Error al obtener perfil:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }

  // Actualizar perfil del usuario autenticado
  static async updateProfile(req, res) {
    try {
      const updateData = req.body;
      const usuario = await Usuario.findById(req.user.id_usuario);
      
      if (!usuario) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado'
        });
      }
      
      // No permitir cambiar rol desde el perfil
      delete updateData.rol;
      
      // Verificar si el email ya existe en otro usuario
      if (updateData.email && updateData.email !== usuario.email) {
        const existingUser = await Usuario.findByEmail(updateData.email);
        if (existingUser && existingUser.id_usuario !== req.user.id_usuario) {
          return res.status(400).json({
            success: false,
            message: 'El email ya está registrado en otro usuario'
          });
        }
      }
      
      await usuario.update(updateData);
      
      // Obtener usuario actualizado
      const usuarioActualizado = await Usuario.findById(req.user.id_usuario);
      
      res.json({
        success: true,
        message: 'Perfil actualizado exitosamente',
        data: usuarioActualizado.toPublicJSON()
      });
    } catch (error) {
      console.error('Error al actualizar perfil:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  }
}

module.exports = UsuarioController;
