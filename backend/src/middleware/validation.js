const { body, param, query, validationResult } = require('express-validator');

// Middleware para manejar errores de validación
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Errores de validación',
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg,
        value: error.value
      }))
    });
  }
  next();
};

// Validaciones para paginación
const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('La página debe ser un número entero mayor a 0'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('El límite debe ser un número entre 1 y 100'),
  handleValidationErrors
];

// Validaciones para ID
const validateId = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('El ID debe ser un número entero mayor a 0'),
  handleValidationErrors
];

// Validaciones para usuarios
const validateUsuario = [
  body('nombre')
    .notEmpty()
    .withMessage('El nombre es requerido')
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres'),
  body('email')
    .isEmail()
    .withMessage('El email debe tener un formato válido')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('La contraseña debe tener al menos 6 caracteres'),
  body('rol')
    .isIn(['gerente', 'oficina', 'supervisor'])
    .withMessage('El rol debe ser: gerente, oficina o supervisor'),
  handleValidationErrors
];

// Validaciones para departamentos
const validateDepartamento = [
  body('nombre')
    .notEmpty()
    .withMessage('El nombre es requerido')
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres'),
  body('descripcion')
    .optional()
    .isLength({ max: 500 })
    .withMessage('La descripción no puede exceder 500 caracteres'),
  handleValidationErrors
];

// Validaciones para cargos
const validateCargo = [
  body('nombre')
    .notEmpty()
    .withMessage('El nombre es requerido')
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres'),
  body('descripcion')
    .optional()
    .isLength({ max: 500 })
    .withMessage('La descripción no puede exceder 500 caracteres'),
  body('id_departamento')
    .isInt({ min: 1 })
    .withMessage('El ID del departamento debe ser un número entero mayor a 0'),
  body('salario_base')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('El salario base debe ser un número positivo'),
  handleValidationErrors
];

// Validaciones para empleados
const validateEmpleado = [
  body('nombre')
    .notEmpty()
    .withMessage('El nombre es requerido')
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres'),
  body('apellido')
    .notEmpty()
    .withMessage('El apellido es requerido')
    .isLength({ min: 2, max: 100 })
    .withMessage('El apellido debe tener entre 2 y 100 caracteres'),
  body('correo')
    .optional()
    .isEmail()
    .withMessage('El correo debe tener un formato válido')
    .normalizeEmail(),
  body('telefono')
    .optional()
    .isLength({ min: 7, max: 20 })
    .withMessage('El teléfono debe tener entre 7 y 20 caracteres'),
  body('fecha_ingreso')
    .isISO8601()
    .withMessage('La fecha de ingreso debe tener formato YYYY-MM-DD'),
  body('fecha_nacimiento')
    .optional()
    .isISO8601()
    .withMessage('La fecha de nacimiento debe tener formato YYYY-MM-DD'),
  body('id_cargo')
    .isInt({ min: 1 })
    .withMessage('El ID del cargo debe ser un número entero mayor a 0'),
  body('salario_actual')
    .isFloat({ min: 0 })
    .withMessage('El salario actual debe ser un número positivo'),
  handleValidationErrors
];

// Validaciones para asistencia
const validateAsistencia = [
  body('id_empleado')
    .isInt({ min: 1 })
    .withMessage('El ID del empleado debe ser un número entero mayor a 0'),
  body('fecha')
    .isISO8601()
    .withMessage('La fecha debe tener formato YYYY-MM-DD'),
  body('hora_entrada')
    .optional()
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('La hora de entrada debe tener formato HH:MM'),
  body('hora_salida')
    .optional()
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('La hora de salida debe tener formato HH:MM'),
  body('estado')
    .isIn(['presente', 'ausente', 'tardanza', 'justificado'])
    .withMessage('El estado debe ser: presente, ausente, tardanza o justificado'),
  body('horas_trabajadas')
    .optional()
    .isFloat({ min: 0, max: 24 })
    .withMessage('Las horas trabajadas deben ser entre 0 y 24'),
  handleValidationErrors
];

// Validaciones para nómina
const validateNomina = [
  body('id_empleado')
    .isInt({ min: 1 })
    .withMessage('El ID del empleado debe ser un número entero mayor a 0'),
  body('periodo_inicio')
    .isISO8601()
    .withMessage('La fecha de inicio del período debe tener formato YYYY-MM-DD'),
  body('periodo_fin')
    .isISO8601()
    .withMessage('La fecha de fin del período debe tener formato YYYY-MM-DD'),
  body('salario_base')
    .isFloat({ min: 0 })
    .withMessage('El salario base debe ser un número positivo'),
  body('fecha_pago')
    .isISO8601()
    .withMessage('La fecha de pago debe tener formato YYYY-MM-DD'),
  body('metodo_pago')
    .isIn(['efectivo', 'transferencia', 'cheque'])
    .withMessage('El método de pago debe ser: efectivo, transferencia o cheque'),
  handleValidationErrors
];

// Validaciones para tipos de producto
const validateTipoProducto = [
  body('nombre')
    .notEmpty()
    .withMessage('El nombre es requerido')
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres'),
  body('descripcion')
    .optional()
    .isLength({ max: 500 })
    .withMessage('La descripción no puede exceder 500 caracteres'),
  body('categoria')
    .isIn(['recolecta', 'insumo', 'venta', 'servicio'])
    .withMessage('La categoría debe ser: recolecta, insumo, venta o servicio'),
  body('unidad_medida')
    .optional()
    .isLength({ max: 20 })
    .withMessage('La unidad de medida no puede exceder 20 caracteres'),
  handleValidationErrors
];

// Validaciones para productos
const validateProducto = [
  body('nombre')
    .notEmpty()
    .withMessage('El nombre es requerido')
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres'),
  body('id_tipo_producto')
    .isInt({ min: 1 })
    .withMessage('El ID del tipo de producto debe ser un número entero mayor a 0'),
  body('precio_unitario')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('El precio unitario debe ser un número positivo'),
  body('stock_minimo')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('El stock mínimo debe ser un número positivo'),
  body('stock_actual')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('El stock actual debe ser un número positivo'),
  handleValidationErrors
];

// Validaciones para proveedores
const validateProveedor = [
  body('nombre')
    .notEmpty()
    .withMessage('El nombre es requerido')
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres'),
  body('contacto')
    .optional()
    .isLength({ max: 100 })
    .withMessage('El contacto no puede exceder 100 caracteres'),
  body('email')
    .optional()
    .isEmail()
    .withMessage('El email debe tener un formato válido')
    .normalizeEmail(),
  body('telefono')
    .optional()
    .isLength({ min: 7, max: 20 })
    .withMessage('El teléfono debe tener entre 7 y 20 caracteres'),
  handleValidationErrors
];

// Validaciones para clientes
const validateCliente = [
  body('nombre')
    .notEmpty()
    .withMessage('El nombre es requerido')
    .isLength({ min: 2, max: 100 })
    .withMessage('El nombre debe tener entre 2 y 100 caracteres'),
  body('apellido')
    .optional()
    .isLength({ max: 100 })
    .withMessage('El apellido no puede exceder 100 caracteres'),
  body('correo')
    .optional()
    .isEmail()
    .withMessage('El correo debe tener un formato válido')
    .normalizeEmail(),
  body('telefono')
    .optional()
    .isLength({ min: 7, max: 20 })
    .withMessage('El teléfono debe tener entre 7 y 20 caracteres'),
  body('tipo_cliente')
    .optional()
    .isIn(['individual', 'empresa'])
    .withMessage('El tipo de cliente debe ser: individual o empresa'),
  handleValidationErrors
];

// Validaciones para ventas cabecera
const validateVentaCabecera = [
  body('id_cliente')
    .optional()
    .isInt({ min: 1 })
    .withMessage('El ID del cliente debe ser un número entero mayor a 0'),
  body('fecha')
    .isISO8601()
    .withMessage('La fecha debe tener formato YYYY-MM-DD'),
  body('metodo_pago')
    .isIn(['efectivo', 'transferencia', 'cheque', 'credito'])
    .withMessage('El método de pago debe ser: efectivo, transferencia, cheque o credito'),
  body('id_vendedor')
    .optional()
    .isInt({ min: 1 })
    .withMessage('El ID del vendedor debe ser un número entero mayor a 0'),
  handleValidationErrors
];

// Validaciones para ventas detalle
const validateVentaDetalle = [
  body('id_venta')
    .isInt({ min: 1 })
    .withMessage('El ID de la venta debe ser un número entero mayor a 0'),
  body('id_producto')
    .isInt({ min: 1 })
    .withMessage('El ID del producto debe ser un número entero mayor a 0'),
  body('cantidad')
    .isFloat({ min: 0.01 })
    .withMessage('La cantidad debe ser un número positivo mayor a 0'),
  body('precio_unitario')
    .isFloat({ min: 0 })
    .withMessage('El precio unitario debe ser un número positivo'),
  body('descuento_porcentaje')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('El descuento porcentaje debe ser entre 0 y 100'),
  handleValidationErrors
];

module.exports = {
  handleValidationErrors,
  validatePagination,
  validateId,
  validateUsuario,
  validateDepartamento,
  validateCargo,
  validateEmpleado,
  validateAsistencia,
  validateNomina,
  validateTipoProducto,
  validateProducto,
  validateProveedor,
  validateCliente,
  validateVentaCabecera,
  validateVentaDetalle
};
