const express = require('express');
const ProductoController = require('../controllers/ProductoController');
const { authenticateToken } = require('../middleware/auth');
const { 
  validateProducto, 
  validateId, 
  validatePagination,
  handleValidationErrors 
} = require('../middleware/validation');
const { paginate } = require('../middleware/pagination');

const router = express.Router();

// Aplicar autenticación a todas las rutas
router.use(authenticateToken);

/**
 * @swagger
 * components:
 *   schemas:
 *     Producto:
 *       type: object
 *       properties:
 *         id_producto:
 *           type: integer
 *           example: 1
 *         nombre:
 *           type: string
 *           example: Café Pergamino Premium
 *         descripcion:
 *           type: string
 *           example: Café de alta calidad
 *         id_tipo_producto:
 *           type: integer
 *           example: 1
 *         precio_unitario:
 *           type: number
 *           format: float
 *           example: 7000.00
 *         stock_minimo:
 *           type: number
 *           format: float
 *           example: 100.00
 *         stock_actual:
 *           type: number
 *           format: float
 *           example: 500.00
 *         unidad_medida:
 *           type: string
 *           example: kg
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
 *         tipo_producto_nombre:
 *           type: string
 *           example: Café Pergamino
 *         categoria:
 *           type: string
 *           example: recolecta
 */

/**
 * @swagger
 * /api/productos:
 *   get:
 *     summary: Obtener todos los productos
 *     tags: [Productos]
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
 *         description: Lista de productos obtenida exitosamente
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
 *                     $ref: '#/components/schemas/Producto'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/', paginate, validatePagination, ProductoController.findAll);

/**
 * @swagger
 * /api/productos/{id}:
 *   get:
 *     summary: Obtener producto por ID
 *     tags: [Productos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del producto
 *     responses:
 *       200:
 *         description: Producto obtenido exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Producto'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/:id', validateId, ProductoController.findById);

/**
 * @swagger
 * /api/productos:
 *   post:
 *     summary: Crear nuevo producto
 *     tags: [Productos]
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
 *               - id_tipo_producto
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: Café Pergamino Premium
 *               descripcion:
 *                 type: string
 *                 example: Café de alta calidad
 *               id_tipo_producto:
 *                 type: integer
 *                 example: 1
 *               precio_unitario:
 *                 type: number
 *                 format: float
 *                 example: 7000.00
 *               stock_minimo:
 *                 type: number
 *                 format: float
 *                 example: 100.00
 *               stock_actual:
 *                 type: number
 *                 format: float
 *                 example: 500.00
 *               unidad_medida:
 *                 type: string
 *                 example: kg
 *     responses:
 *       201:
 *         description: Producto creado exitosamente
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
 *                   $ref: '#/components/schemas/Producto'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.post('/', validateProducto, ProductoController.create);

/**
 * @swagger
 * /api/productos/{id}:
 *   put:
 *     summary: Actualizar producto
 *     tags: [Productos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del producto
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: Café Pergamino Premium
 *               descripcion:
 *                 type: string
 *                 example: Café de alta calidad
 *               id_tipo_producto:
 *                 type: integer
 *                 example: 1
 *               precio_unitario:
 *                 type: number
 *                 format: float
 *                 example: 7000.00
 *               stock_minimo:
 *                 type: number
 *                 format: float
 *                 example: 100.00
 *               stock_actual:
 *                 type: number
 *                 format: float
 *                 example: 500.00
 *               unidad_medida:
 *                 type: string
 *                 example: kg
 *               estado:
 *                 type: string
 *                 enum: [activo, inactivo, eliminado]
 *                 example: activo
 *     responses:
 *       200:
 *         description: Producto actualizado exitosamente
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
 *                   $ref: '#/components/schemas/Producto'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.put('/:id', validateId, ProductoController.update);

/**
 * @swagger
 * /api/productos/{id}:
 *   delete:
 *     summary: Eliminar producto
 *     tags: [Productos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del producto
 *     responses:
 *       200:
 *         description: Producto eliminado exitosamente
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
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.delete('/:id', validateId, ProductoController.delete);

/**
 * @swagger
 * /api/productos/tipo/{idTipo}:
 *   get:
 *     summary: Obtener productos por tipo
 *     tags: [Productos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: idTipo
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del tipo de producto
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
 *         description: Lista de productos por tipo obtenida exitosamente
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
 *                     $ref: '#/components/schemas/Producto'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/tipo/:idTipo', paginate, validatePagination, ProductoController.findByTipo);

/**
 * @swagger
 * /api/productos/categoria/{categoria}:
 *   get:
 *     summary: Obtener productos por categoría
 *     tags: [Productos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: categoria
 *         required: true
 *         schema:
 *           type: string
 *           enum: [recolecta, insumo, venta, servicio]
 *         description: Categoría del producto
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
 *         description: Lista de productos por categoría obtenida exitosamente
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
 *                     $ref: '#/components/schemas/Producto'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/categoria/:categoria', paginate, validatePagination, ProductoController.findByCategoria);

/**
 * @swagger
 * /api/productos/search:
 *   get:
 *     summary: Buscar productos
 *     tags: [Productos]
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
 *                     $ref: '#/components/schemas/Producto'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/search', paginate, validatePagination, ProductoController.search);

/**
 * @swagger
 * /api/productos/stock/bajo:
 *   get:
 *     summary: Obtener productos con stock bajo
 *     tags: [Productos]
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
 *     responses:
 *       200:
 *         description: Lista de productos con stock bajo obtenida exitosamente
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
 *                     $ref: '#/components/schemas/Producto'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/stock/bajo', paginate, validatePagination, ProductoController.getStockBajo);

/**
 * @swagger
 * /api/productos/{id}/stock:
 *   post:
 *     summary: Actualizar stock de producto
 *     tags: [Productos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del producto
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - cantidad
 *               - tipo
 *             properties:
 *               cantidad:
 *                 type: number
 *                 format: float
 *                 example: 50.00
 *               tipo:
 *                 type: string
 *                 enum: [entrada, salida]
 *                 example: entrada
 *     responses:
 *       200:
 *         description: Stock actualizado exitosamente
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
 *                   $ref: '#/components/schemas/Producto'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.post('/:id/stock', validateId, ProductoController.updateStock);

/**
 * @swagger
 * /api/productos/{id}/stock/check:
 *   get:
 *     summary: Verificar stock mínimo de producto
 *     tags: [Productos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del producto
 *     responses:
 *       200:
 *         description: Verificación de stock obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     id_producto:
 *                       type: integer
 *                     nombre:
 *                       type: string
 *                     stock_actual:
 *                       type: number
 *                       format: float
 *                     stock_minimo:
 *                       type: number
 *                       format: float
 *                     stock_bajo:
 *                       type: boolean
 *                     diferencia:
 *                       type: number
 *                       format: float
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/:id/stock/check', validateId, ProductoController.checkStockMinimo);

/**
 * @swagger
 * /api/productos/estadisticas:
 *   get:
 *     summary: Obtener estadísticas de productos
 *     tags: [Productos]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Estadísticas obtenidas exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     total_productos:
 *                       type: integer
 *                     productos_activos:
 *                       type: integer
 *                     productos_inactivos:
 *                       type: integer
 *                     productos_con_stock_bajo:
 *                       type: integer
 *                     valor_total_inventario:
 *                       type: number
 *                       format: float
 *                     categorias:
 *                       type: object
 *                       additionalProperties:
 *                         type: integer
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/estadisticas', ProductoController.getEstadisticas);

module.exports = router;
