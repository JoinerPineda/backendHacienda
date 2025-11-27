// Middleware para manejar paginación
const paginate = (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  // Validar límites
  if (limit > 100) {
    return res.status(400).json({
      success: false,
      message: 'El límite máximo es 100 registros por página'
    });
  }

  if (page < 1) {
    return res.status(400).json({
      success: false,
      message: 'La página debe ser mayor a 0'
    });
  }

  req.pagination = {
    page,
    limit,
    offset
  };

  next();
};

// Función para crear respuesta paginada
const createPaginatedResponse = (data, total, pagination) => {
  const totalPages = Math.ceil(total / pagination.limit);
  
  return {
    success: true,
    data,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total,
      totalPages,
      hasNextPage: pagination.page < totalPages,
      hasPrevPage: pagination.page > 1
    }
  };
};

// Función para construir consulta SQL con paginación
const buildPaginatedQuery = (baseQuery, pagination, orderBy = 'id') => {
  return `${baseQuery} ORDER BY ${orderBy} LIMIT ${pagination.limit} OFFSET ${pagination.offset}`;
};

// Función para construir consulta de conteo
const buildCountQuery = (baseQuery) => {
  return `SELECT COUNT(*) as total FROM (${baseQuery}) as count_query`;
};

module.exports = {
  paginate,
  createPaginatedResponse,
  buildPaginatedQuery,
  buildCountQuery
};
