const express = require('express');
const Cargo = require('../models/Cargo');
const { authenticateToken, authorize } = require('../middleware/auth');
const { 
  validateCargo, 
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
 *     Cargo:
 *       type: object
 *       properties:
 *         id_cargo:
 *           type: integer
 *           example: 1
 *         nombre:
 *           type: string
 *           example: Gerente General
 *         descripcion:
 *           type: string
 *           example: Dirección general de la hacienda
 *         id_departamento:
 *           type: integer
 *           example: 1
 *         salario_base:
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
 *         departamento_nombre:
 *           type: string
 *           example: Administración
 */

/**
 * @swagger
 * /api/cargos:
 *   get:
 *     summary: Obtener todos los cargos
 *     tags: [Cargos]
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
 *         description: Lista de cargos obtenida exitosamente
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
 *                     $ref: '#/components/schemas/Cargo'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/', paginate, validatePagination, async (req, res) => {
  try {
    const { data, total } = await Cargo.findAll(req.pagination);
    
    const response = createPaginatedResponse(data, total, req.pagination);
    
    res.json(response);
  } catch (error) {
    console.error('Error al obtener cargos:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
});

/**
 * @swagger
 * /api/cargos/{id}:
 *   get:
 *     summary: Obtener cargo por ID
 *     tags: [Cargos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del cargo
 *     responses:
 *       200:
 *         description: Cargo obtenido exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Cargo'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/:id', validateId, async (req, res) => {
  try {
    const { id } = req.params;
    const cargo = await Cargo.findById(id);
    
    if (!cargo) {
      return res.status(404).json({
        success: false,
        message: 'Cargo no encontrado'
      });
    }
    
    res.json({
      success: true,
      data: cargo
    });
  } catch (error) {
    console.error('Error al obtener cargo:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
});

/**
 * @swagger
 * /api/cargos:
 *   post:
 *     summary: Crear nuevo cargo
 *     tags: [Cargos]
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
 *               - id_departamento
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: Gerente General
 *               descripcion:
 *                 type: string
 *                 example: Dirección general de la hacienda
 *               id_departamento:
 *                 type: integer
 *                 example: 1
 *               salario_base:
 *                 type: number
 *                 format: float
 *                 example: 5000000.00
 *     responses:
 *       201:
 *         description: Cargo creado exitosamente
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
 *                   $ref: '#/components/schemas/Cargo'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.post('/', authorize('gerente'), validateCargo, async (req, res) => {
  try {
    const { nombre, descripcion, id_departamento, salario_base } = req.body;
    
    const idCargo = await Cargo.create({
      nombre,
      descripcion,
      id_departamento,
      salario_base
    });
    
    const cargo = await Cargo.findById(idCargo);
    
    res.status(201).json({
      success: true,
      message: 'Cargo creado exitosamente',
      data: cargo
    });
  } catch (error) {
    console.error('Error al crear cargo:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
});

/**
 * @swagger
 * /api/cargos/{id}:
 *   put:
 *     summary: Actualizar cargo
 *     tags: [Cargos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del cargo
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: Gerente General
 *               descripcion:
 *                 type: string
 *                 example: Dirección general de la hacienda
 *               id_departamento:
 *                 type: integer
 *                 example: 1
 *               salario_base:
 *                 type: number
 *                 format: float
 *                 example: 5000000.00
 *               estado:
 *                 type: string
 *                 enum: [activo, inactivo, eliminado]
 *                 example: activo
 *     responses:
 *       200:
 *         description: Cargo actualizado exitosamente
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
 *                   $ref: '#/components/schemas/Cargo'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.put('/:id', authorize('gerente'), validateId, async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const cargo = await Cargo.findById(id);
    if (!cargo) {
      return res.status(404).json({
        success: false,
        message: 'Cargo no encontrado'
      });
    }
    
    await cargo.update(updateData);
    
    // Obtener cargo actualizado
    const cargoActualizado = await Cargo.findById(id);
    
    res.json({
      success: true,
      message: 'Cargo actualizado exitosamente',
      data: cargoActualizado
    });
  } catch (error) {
    console.error('Error al actualizar cargo:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
});

/**
 * @swagger
 * /api/cargos/{id}:
 *   delete:
 *     summary: Eliminar cargo
 *     tags: [Cargos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del cargo
 *     responses:
 *       200:
 *         description: Cargo eliminado exitosamente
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
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
router.delete('/:id', authorize('gerente'), validateId, async (req, res) => {
  try {
    const { id } = req.params;
    
    const cargo = await Cargo.findById(id);
    if (!cargo) {
      return res.status(404).json({
        success: false,
        message: 'Cargo no encontrado'
      });
    }
    
    await cargo.delete();
    
    res.json({
      success: true,
      message: 'Cargo eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar cargo:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
});

/**
 * @swagger
 * /api/cargos/departamento/{idDepartamento}:
 *   get:
 *     summary: Obtener cargos por departamento
 *     tags: [Cargos]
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
 *         description: Lista de cargos por departamento obtenida exitosamente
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
 *                     $ref: '#/components/schemas/Cargo'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/departamento/:idDepartamento', paginate, validatePagination, async (req, res) => {
  try {
    const { idDepartamento } = req.params;
    const { data, total } = await Cargo.findByDepartamento(idDepartamento, req.pagination);
    
    const response = createPaginatedResponse(data, total, req.pagination);
    
    res.json(response);
  } catch (error) {
    console.error('Error al obtener cargos por departamento:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
});

/**
 * @swagger
 * /api/cargos/{id}/empleados:
 *   get:
 *     summary: Obtener empleados del cargo
 *     tags: [Cargos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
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
 *         description: Lista de empleados del cargo obtenida exitosamente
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
 *                     type: object
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/:id/empleados', paginate, validateId, validatePagination, async (req, res) => {
  try {
    const { id } = req.params;
    
    const cargo = await Cargo.findById(id);
    if (!cargo) {
      return res.status(404).json({
        success: false,
        message: 'Cargo no encontrado'
      });
    }
    
    const { data, total } = await cargo.getEmpleados(req.pagination);
    
    const response = createPaginatedResponse(data, total, req.pagination);
    
    res.json(response);
  } catch (error) {
    console.error('Error al obtener empleados del cargo:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
});

/**
 * @swagger
 * /api/cargos/search:
 *   get:
 *     summary: Buscar cargos
 *     tags: [Cargos]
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
 *                     $ref: '#/components/schemas/Cargo'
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
    
    const { data, total } = await Cargo.search(q, req.pagination);
    
    const response = createPaginatedResponse(data, total, req.pagination);
    
    res.json(response);
  } catch (error) {
    console.error('Error al buscar cargos:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
});

module.exports = router;
