# 🚀 API REST - Sistema de Gestión de Hacienda

API REST completa para el sistema de gestión de hacienda con Express.js, MySQL y documentación Swagger.

## 📋 Características

- ✅ **CRUD Completo** para todas las entidades
- ✅ **Autenticación JWT** con roles de usuario
- ✅ **Validaciones robustas** con express-validator
- ✅ **Paginación** en todos los endpoints
- ✅ **Documentación Swagger** interactiva
- ✅ **Manejo de errores** centralizado
- ✅ **Rate limiting** para seguridad
- ✅ **CORS** configurado
- ✅ **Logging** con Morgan
- ✅ **Seguridad** con Helmet

## 🏗️ Arquitectura

```
src/
├── config/           # Configuración de BD y Swagger
├── controllers/      # Controladores de la API
├── middleware/       # Middleware personalizado
├── models/          # Modelos de datos
├── routes/          # Rutas de la API
├── server.js        # Servidor principal
└── package.json     # Dependencias
```

## 🚀 Instalación

1. **Clonar el repositorio**
```bash
git clone <repository-url>
cd src
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**
```bash
cp .env.example .env
```

Editar `.env` con tus configuraciones:
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=hacienda_db
PORT=3000
JWT_SECRET=tu_jwt_secret_muy_seguro
```

4. **Configurar base de datos**
```bash
# Ejecutar el script SQL para crear la base de datos
mysql -u root -p < ../bd_mejorado.sql
```

5. **Iniciar servidor**
```bash
# Desarrollo
npm run dev

# Producción
npm start
```

## 📚 Documentación API

Una vez iniciado el servidor, accede a la documentación interactiva:

- **Swagger UI**: http://localhost:3000/api-docs
- **Health Check**: http://localhost:3000/health

## 🔐 Autenticación

La API utiliza JWT para autenticación. Incluye el token en el header:

```bash
Authorization: Bearer <tu_token>
```

### Roles de Usuario
- `gerente`: Acceso completo
- `oficina`: Acceso limitado
- `supervisor`: Acceso de supervisión

## 📊 Entidades del Sistema

### 👥 Usuarios
- Gestión de usuarios del sistema
- Autenticación y autorización
- Roles y permisos

### 🏢 Departamentos
- Organización jerárquica
- Gestión de departamentos

### 💼 Cargos
- Posiciones de trabajo
- Salarios base
- Relación con departamentos

### 👨‍💼 Empleados
- Información personal
- Asignación de cargos
- Gestión de nóminas

### 📦 Productos
- Catálogo de productos
- Control de stock
- Tipos y categorías

### 🛒 Ventas
- Sistema de ventas completo
- Múltiples productos por venta
- Facturación automática

## 🔧 Endpoints Principales

### Autenticación
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/register` - Registrar usuario
- `GET /api/auth/profile` - Perfil del usuario

### Usuarios
- `GET /api/usuarios` - Listar usuarios
- `POST /api/usuarios` - Crear usuario
- `PUT /api/usuarios/:id` - Actualizar usuario
- `DELETE /api/usuarios/:id` - Eliminar usuario

### Productos
- `GET /api/productos` - Listar productos
- `POST /api/productos` - Crear producto
- `PUT /api/productos/:id` - Actualizar producto
- `POST /api/productos/:id/stock` - Actualizar stock

### Ventas
- `GET /api/ventas` - Listar ventas
- `POST /api/ventas` - Crear venta
- `GET /api/ventas/:id` - Obtener venta
- `POST /api/ventas/:id/productos` - Agregar producto

## 📝 Ejemplos de Uso

### Crear una venta
```bash
curl -X POST http://localhost:3000/api/ventas \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "fecha": "2024-01-15",
    "metodo_pago": "efectivo",
    "productos": [
      {
        "id_producto": 1,
        "cantidad": 50,
        "precio_unitario": 7000
      }
    ]
  }'
```

### Obtener productos con stock bajo
```bash
curl -X GET "http://localhost:3000/api/productos/stock/bajo" \
  -H "Authorization: Bearer <token>"
```

## 🛡️ Seguridad

- **Rate Limiting**: 100 requests por 15 minutos
- **CORS**: Configurado para dominios específicos
- **Helmet**: Headers de seguridad
- **JWT**: Tokens con expiración de 24 horas
- **Validación**: Sanitización de inputs

## 📈 Paginación

Todos los endpoints de listado incluyen paginación:

```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

## 🔍 Búsqueda

Endpoints de búsqueda disponibles:
- `GET /api/usuarios/search?q=termino`
- `GET /api/productos/search?q=termino`
- `GET /api/ventas/search?q=termino`

## 📊 Estadísticas

Endpoints de estadísticas:
- `GET /api/productos/estadisticas` - Estadísticas de productos
- `GET /api/ventas/estadisticas` - Estadísticas de ventas
- `GET /api/ventas/productos/mas-vendidos` - Productos más vendidos

## 🚨 Manejo de Errores

La API devuelve errores consistentes:

```json
{
  "success": false,
  "message": "Descripción del error",
  "errors": [
    {
      "field": "campo",
      "message": "Error específico"
    }
  ]
}
```

## 🧪 Testing

```bash
# Ejecutar tests
npm test

# Tests con coverage
npm run test:coverage
```

## 📦 Scripts Disponibles

```bash
npm start          # Iniciar servidor
npm run dev        # Desarrollo con nodemon
npm test           # Ejecutar tests
```

## 🔧 Configuración de Desarrollo

1. **Base de datos**: MySQL 8.0+
2. **Node.js**: 16.0+
3. **Puerto**: 3000 (configurable)

## 📄 Licencia

MIT License - Ver archivo LICENSE para más detalles.

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature
3. Commit tus cambios
4. Push a la rama
5. Abre un Pull Request

## 📞 Soporte

Para soporte técnico, contacta al equipo de desarrollo.

---

**Desarrollado con ❤️ para el Sistema de Gestión de Hacienda**
