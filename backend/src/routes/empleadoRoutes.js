const express = require('express');
const Empleado = require('../models/Empleado');
const { authenticateToken, authorize } = require('../middleware/auth');
const { 
  validateEmpleado, 
  validateId, 
  validatePagination,
  handleValidationErrors 
} = require('../middleware/validation');
const { paginate, createPaginatedResponse } = require('../middleware/pagination');

const router = express.Router();

// Aplicar autenticación a todas las rutas
router.use(authenticateToken);

/**
 * @swagger
 * components:
 *   schemas:
 *     Empleado:
 *       type: object
 *       properties:
 *         id_empleado:
 *           type: integer
 *           example: 1
 *         nombre:
 *           type: string
 *           example: Carlos
 *         apellido:
 *           type: string
 *           example: Pérez
 *         correo:
 *           type: string
 *           format: email
 *           example: carlos@hacienda.com
 *         telefono:
 *           type: string
 *           example: 3001111111
 *         direccion:
 *           type: string
 *           example: Calle 123, Ciudad
 *         fecha_ingreso:
 *           type: string
 *           format: date
 *           example: 2024-01-15
 *         fecha_nacimiento:
 *           type: string
 *           format: date
 *           example: 1990-05-20
 *         id_cargo:
 *           type: integer
 *           example: 1
 *         salario_actual:
 *           type: number
 *           format: float
 *           example: 5000000.00
 *         creado_en:
 *           type: string
 *           format: date-time
 *         editado_en:
 *           type: string
 *           format: date-time
 *         estado:
 *           type: string
 *           enum: [activo, inactivo, eliminado]
 *           example: activo
 *         cargo_nombre:
 *           type: string
 *           example: Gerente General
 *         departamento_nombre:
 *           type: string
 *           example: Administración
 */

/**
 * @swagger
 * /api/empleados:
 *   get:
 *     summary: Obtener todos los empleados
 *     tags: [Empleados]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Número de página
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Límite de registros por página
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Término de búsqueda
 *     responses:
 *       200:
 *         description: Lista de empleados obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Empleado'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/', paginate, validatePagination, async (req, res) => {
  try {
    const { data, total } = await Empleado.findAll(req.pagination);
    
    const response = createPaginatedResponse(data, total, req.pagination);
    
    res.json(response);
  } catch (error) {
    console.error('Error al obtener empleados:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
});

/**
 * @swagger
 * /api/empleados/{id}:
 *   get:
 *     summary: Obtener empleado por ID
 *     tags: [Empleados]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del empleado
 *     responses:
 *       200:
 *         description: Empleado obtenido exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Empleado'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/:id', validateId, async (req, res) => {
  try {
    const { id } = req.params;
    const empleado = await Empleado.findById(id);
    
    if (!empleado) {
      return res.status(404).json({
        success: false,
        message: 'Empleado no encontrado'
      });
    }
    
    res.json({
      success: true,
      data: empleado
    });
  } catch (error) {
    console.error('Error al obtener empleado:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
});

/**
 * @swagger
 * /api/empleados:
 *   post:
 *     summary: Crear nuevo empleado
 *     tags: [Empleados]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *               - apellido
 *               - fecha_ingreso
 *               - id_cargo
 *               - salario_actual
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: Carlos
 *               apellido:
 *                 type: string
 *                 example: Pérez
 *               correo:
 *                 type: string
 *                 format: email
 *                 example: carlos@hacienda.com
 *               telefono:
 *                 type: string
 *                 example: 3001111111
 *               direccion:
 *                 type: string
 *                 example: Calle 123, Ciudad
 *               fecha_ingreso:
 *                 type: string
 *                 format: date
 *                 example: 2024-01-15
 *               fecha_nacimiento:
 *                 type: string
 *                 format: date
 *                 example: 1990-05-20
 *               id_cargo:
 *                 type: integer
 *                 example: 1
 *               salario_actual:
 *                 type: number
 *                 format: float
 *                 example: 5000000.00
 *     responses:
 *       201:
 *         description: Empleado creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Empleado'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.post('/', validateEmpleado, async (req, res) => {
  try {
    const { 
      nombre, 
      apellido, 
      correo, 
      telefono, 
      direccion, 
      fecha_ingreso, 
      fecha_nacimiento, 
      id_cargo, 
      salario_actual 
    } = req.body;
    
    const idEmpleado = await Empleado.create({
      nombre,
      apellido,
      correo,
      telefono,
      direccion,
      fecha_ingreso,
      fecha_nacimiento,
      id_cargo,
      salario_actual
    });
    
    const empleado = await Empleado.findById(idEmpleado);
    
    res.status(201).json({
      success: true,
      message: 'Empleado creado exitosamente',
      data: empleado
    });
  } catch (error) {
    console.error('Error al crear empleado:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
});

/**
 * @swagger
 * /api/empleados/{id}:
 *   put:
 *     summary: Actualizar empleado
 *     tags: [Empleados]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del empleado
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: Carlos
 *               apellido:
 *                 type: string
 *                 example: Pérez
 *               correo:
 *                 type: string
 *                 format: email
 *                 example: carlos@hacienda.com
 *               telefono:
 *                 type: string
 *                 example: 3001111111
 *               direccion:
 *                 type: string
 *                 example: Calle 123, Ciudad
 *               fecha_ingreso:
 *                 type: string
 *                 format: date
 *                 example: 2024-01-15
 *               fecha_nacimiento:
 *                 type: string
 *                 format: date
 *                 example: 1990-05-20
 *               id_cargo:
 *                 type: integer
 *                 example: 1
 *               salario_actual:
 *                 type: number
 *                 format: float
 *                 example: 5000000.00
 *               estado:
 *                 type: string
 *                 enum: [activo, inactivo, eliminado]
 *                 example: activo
 *     responses:
 *       200:
 *         description: Empleado actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Empleado'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.put('/:id', validateId, async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const empleado = await Empleado.findById(id);
    if (!empleado) {
      return res.status(404).json({
        success: false,
        message: 'Empleado no encontrado'
      });
    }
    
    await empleado.update(updateData);
    
    // Obtener empleado actualizado
    const empleadoActualizado = await Empleado.findById(id);
    
    res.json({
      success: true,
      message: 'Empleado actualizado exitosamente',
      data: empleadoActualizado
    });
  } catch (error) {
    console.error('Error al actualizar empleado:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
});

/**
 * @swagger
 * /api/empleados/{id}:
 *   delete:
 *     summary: Eliminar empleado
 *     tags: [Empleados]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del empleado
 *     responses:
 *       200:
 *         description: Empleado eliminado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.delete('/:id', validateId, async (req, res) => {
  try {
    const { id } = req.params;
    
    const empleado = await Empleado.findById(id);
    if (!empleado) {
      return res.status(404).json({
        success: false,
        message: 'Empleado no encontrado'
      });
    }
    
    await empleado.delete();
    
    res.json({
      success: true,
      message: 'Empleado eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar empleado:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
});

/**
 * @swagger
 * /api/empleados/cargo/{idCargo}:
 *   get:
 *     summary: Obtener empleados por cargo
 *     tags: [Empleados]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: idCargo
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del cargo
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Número de página
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Límite de registros por página
 *     responses:
 *       200:
 *         description: Lista de empleados por cargo obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Empleado'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/cargo/:idCargo', paginate, validatePagination, async (req, res) => {
  try {
    const { idCargo } = req.params;
    const { data, total } = await Empleado.findByCargo(idCargo, req.pagination);
    
    const response = createPaginatedResponse(data, total, req.pagination);
    
    res.json(response);
  } catch (error) {
    console.error('Error al obtener empleados por cargo:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
});

/**
 * @swagger
 * /api/empleados/departamento/{idDepartamento}:
 *   get:
 *     summary: Obtener empleados por departamento
 *     tags: [Empleados]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: idDepartamento
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del departamento
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Número de página
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Límite de registros por página
 *     responses:
 *       200:
 *         description: Lista de empleados por departamento obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Empleado'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/departamento/:idDepartamento', paginate, validatePagination, async (req, res) => {
  try {
    const { idDepartamento } = req.params;
    const { data, total } = await Empleado.findByDepartamento(idDepartamento, req.pagination);
    
    const response = createPaginatedResponse(data, total, req.pagination);
    
    res.json(response);
  } catch (error) {
    console.error('Error al obtener empleados por departamento:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
});

/**
 * @swagger
 * /api/empleados/search:
 *   get:
 *     summary: Buscar empleados
 *     tags: [Empleados]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *         description: Término de búsqueda
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Número de página
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Límite de registros por página
 *     responses:
 *       200:
 *         description: Resultados de búsqueda obtenidos exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Empleado'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/search', paginate, validatePagination, async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Parámetro de búsqueda requerido'
      });
    }
    
    const { data, total } = await Empleado.search(q, req.pagination);
    
    const response = createPaginatedResponse(data, total, req.pagination);
    
    res.json(response);
  } catch (error) {
    console.error('Error al buscar empleados:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
});

module.exports = router;
