const express = require('express');
const VentaController = require('../controllers/VentaController');
const { authenticateToken } = require('../middleware/auth');
const { 
  validateVentaCabecera, 
  validateVentaDetalle, 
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
 *     VentaCabecera:
 *       type: object
 *       properties:
 *         id_venta:
 *           type: integer
 *           example: 1
 *         numero_factura:
 *           type: string
 *           example: FAC2024000001
 *         id_cliente:
 *           type: integer
 *           example: 1
 *         fecha:
 *           type: string
 *           format: date
 *           example: 2024-01-15
 *         subtotal:
 *           type: number
 *           format: float
 *           example: 1000000.00
 *         descuento_total:
 *           type: number
 *           format: float
 *           example: 50000.00
 *         impuestos:
 *           type: number
 *           format: float
 *           example: 190000.00
 *         total_venta:
 *           type: number
 *           format: float
 *           example: 1140000.00
 *         metodo_pago:
 *           type: string
 *           enum: [efectivo, transferencia, cheque, credito]
 *           example: efectivo
 *         id_vendedor:
 *           type: integer
 *           example: 1
 *         vendedor_nombre:
 *           type: string
 *           example: Juan Pérez
 *         observaciones:
 *           type: string
 *           example: Venta especial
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
 *         cliente_nombre:
 *           type: string
 *           example: Cooperativa de Cafeteros
 *         total_productos:
 *           type: integer
 *           example: 3
 *     
 *     VentaDetalle:
 *       type: object
 *       properties:
 *         id_detalle:
 *           type: integer
 *           example: 1
 *         id_venta:
 *           type: integer
 *           example: 1
 *         id_producto:
 *           type: integer
 *           example: 1
 *         cantidad:
 *           type: number
 *           format: float
 *           example: 50.00
 *         precio_unitario:
 *           type: number
 *           format: float
 *           example: 7000.00
 *         descuento_porcentaje:
 *           type: number
 *           format: float
 *           example: 5.00
 *         descuento_unitario:
 *           type: number
 *           format: float
 *           example: 17500.00
 *         subtotal:
 *           type: number
 *           format: float
 *           example: 332500.00
 *         observaciones:
 *           type: string
 *           example: Café premium
 *         producto_nombre:
 *           type: string
 *           example: Café Pergamino Premium
 *         unidad_medida:
 *           type: string
 *           example: kg
 */

/**
 * @swagger
 * /api/ventas:
 *   get:
 *     summary: Obtener todas las ventas
 *     tags: [Ventas]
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
 *         description: Lista de ventas obtenida exitosamente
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
 *                     $ref: '#/components/schemas/VentaCabecera'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/', paginate, validatePagination, VentaController.findAll);

/**
 * @swagger
 * /api/ventas/{id}:
 *   get:
 *     summary: Obtener venta por ID
 *     tags: [Ventas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la venta
 *     responses:
 *       200:
 *         description: Venta obtenida exitosamente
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
 *                     venta:
 *                       $ref: '#/components/schemas/VentaCabecera'
 *                     detalles:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/VentaDetalle'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/:id', validateId, VentaController.findById);

/**
 * @swagger
 * /api/ventas/factura/{numeroFactura}:
 *   get:
 *     summary: Obtener venta por número de factura
 *     tags: [Ventas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: numeroFactura
 *         required: true
 *         schema:
 *           type: string
 *         description: Número de factura
 *     responses:
 *       200:
 *         description: Venta obtenida exitosamente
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
 *                     venta:
 *                       $ref: '#/components/schemas/VentaCabecera'
 *                     detalles:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/VentaDetalle'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/factura/:numeroFactura', VentaController.findByNumeroFactura);

/**
 * @swagger
 * /api/ventas:
 *   post:
 *     summary: Crear nueva venta
 *     tags: [Ventas]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fecha
 *               - productos
 *             properties:
 *               id_cliente:
 *                 type: integer
 *                 example: 1
 *               fecha:
 *                 type: string
 *                 format: date
 *                 example: 2024-01-15
 *               metodo_pago:
 *                 type: string
 *                 enum: [efectivo, transferencia, cheque, credito]
 *                 example: efectivo
 *               id_vendedor:
 *                 type: integer
 *                 example: 1
 *               vendedor_nombre:
 *                 type: string
 *                 example: Juan Pérez
 *               observaciones:
 *                 type: string
 *                 example: Venta especial
 *               productos:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - id_producto
 *                     - cantidad
 *                     - precio_unitario
 *                   properties:
 *                     id_producto:
 *                       type: integer
 *                       example: 1
 *                     cantidad:
 *                       type: number
 *                       format: float
 *                       example: 50.00
 *                     precio_unitario:
 *                       type: number
 *                       format: float
 *                       example: 7000.00
 *                     descuento_porcentaje:
 *                       type: number
 *                       format: float
 *                       example: 5.00
 *                     observaciones:
 *                       type: string
 *                       example: Café premium
 *     responses:
 *       201:
 *         description: Venta creada exitosamente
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
 *                   type: object
 *                   properties:
 *                     venta:
 *                       $ref: '#/components/schemas/VentaCabecera'
 *                     detalles:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/VentaDetalle'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.post('/', validateVentaCabecera, VentaController.create);

/**
 * @swagger
 * /api/ventas/{id}:
 *   put:
 *     summary: Actualizar venta
 *     tags: [Ventas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la venta
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id_cliente:
 *                 type: integer
 *                 example: 1
 *               fecha:
 *                 type: string
 *                 format: date
 *                 example: 2024-01-15
 *               metodo_pago:
 *                 type: string
 *                 enum: [efectivo, transferencia, cheque, credito]
 *                 example: efectivo
 *               id_vendedor:
 *                 type: integer
 *                 example: 1
 *               vendedor_nombre:
 *                 type: string
 *                 example: Juan Pérez
 *               observaciones:
 *                 type: string
 *                 example: Venta especial
 *     responses:
 *       200:
 *         description: Venta actualizada exitosamente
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
 *                   $ref: '#/components/schemas/VentaCabecera'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.put('/:id', validateId, VentaController.update);

/**
 * @swagger
 * /api/ventas/{id}:
 *   delete:
 *     summary: Eliminar venta
 *     tags: [Ventas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la venta
 *     responses:
 *       200:
 *         description: Venta eliminada exitosamente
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
router.delete('/:id', validateId, VentaController.delete);

/**
 * @swagger
 * /api/ventas/{id}/productos:
 *   post:
 *     summary: Agregar producto a venta existente
 *     tags: [Ventas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la venta
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - id_producto
 *               - cantidad
 *               - precio_unitario
 *             properties:
 *               id_producto:
 *                 type: integer
 *                 example: 1
 *               cantidad:
 *                 type: number
 *                 format: float
 *                 example: 50.00
 *               precio_unitario:
 *                 type: number
 *                 format: float
 *                 example: 7000.00
 *               descuento_porcentaje:
 *                 type: number
 *                 format: float
 *                 example: 5.00
 *               observaciones:
 *                 type: string
 *                 example: Café premium
 *     responses:
 *       200:
 *         description: Producto agregado exitosamente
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
 *                   type: object
 *                   properties:
 *                     id_detalle:
 *                       type: integer
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.post('/:id/productos', validateId, validateVentaDetalle, VentaController.addProducto);

/**
 * @swagger
 * /api/ventas/{id}/productos/{idDetalle}:
 *   delete:
 *     summary: Remover producto de venta
 *     tags: [Ventas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la venta
 *       - in: path
 *         name: idDetalle
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del detalle de venta
 *     responses:
 *       200:
 *         description: Producto removido exitosamente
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
router.delete('/:id/productos/:idDetalle', validateId, VentaController.removeProducto);

/**
 * @swagger
 * /api/ventas/cliente/{idCliente}:
 *   get:
 *     summary: Obtener ventas por cliente
 *     tags: [Ventas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: idCliente
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del cliente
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
 *         description: Lista de ventas por cliente obtenida exitosamente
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
 *                     $ref: '#/components/schemas/VentaCabecera'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/cliente/:idCliente', paginate, validatePagination, VentaController.findByCliente);

/**
 * @swagger
 * /api/ventas/rango-fechas:
 *   get:
 *     summary: Obtener ventas por rango de fechas
 *     tags: [Ventas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: fechaInicio
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de inicio (YYYY-MM-DD)
 *       - in: query
 *         name: fechaFin
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de fin (YYYY-MM-DD)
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
 *         description: Lista de ventas por rango de fechas obtenida exitosamente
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
 *                     $ref: '#/components/schemas/VentaCabecera'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/rango-fechas', paginate, validatePagination, VentaController.findByDateRange);

/**
 * @swagger
 * /api/ventas/search:
 *   get:
 *     summary: Buscar ventas
 *     tags: [Ventas]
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
 *                     $ref: '#/components/schemas/VentaCabecera'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/search', paginate, validatePagination, VentaController.search);

/**
 * @swagger
 * /api/ventas/productos/mas-vendidos:
 *   get:
 *     summary: Obtener productos más vendidos
 *     tags: [Ventas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: fechaInicio
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de inicio (YYYY-MM-DD)
 *       - in: query
 *         name: fechaFin
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de fin (YYYY-MM-DD)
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
 *         description: Lista de productos más vendidos obtenida exitosamente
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
 *                     properties:
 *                       id_producto:
 *                         type: integer
 *                       producto_nombre:
 *                         type: string
 *                       tipo_producto:
 *                         type: string
 *                       total_vendido:
 *                         type: number
 *                         format: float
 *                       total_ventas:
 *                         type: integer
 *                       precio_promedio:
 *                         type: number
 *                         format: float
 *                       total_ingresos:
 *                         type: number
 *                         format: float
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/productos/mas-vendidos', paginate, validatePagination, VentaController.getProductosMasVendidos);

/**
 * @swagger
 * /api/ventas/estadisticas:
 *   get:
 *     summary: Obtener estadísticas de ventas
 *     tags: [Ventas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: fechaInicio
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de inicio (YYYY-MM-DD)
 *       - in: query
 *         name: fechaFin
 *         schema:
 *           type: string
 *           format: date
 *         description: Fecha de fin (YYYY-MM-DD)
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
 *                     total_ventas:
 *                       type: integer
 *                     total_ingresos:
 *                       type: number
 *                       format: float
 *                     promedio_venta:
 *                       type: number
 *                       format: float
 *                     venta_minima:
 *                       type: number
 *                       format: float
 *                     venta_maxima:
 *                       type: number
 *                       format: float
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/estadisticas', VentaController.getEstadisticas);

module.exports = router;
