-- ===========================================
-- SISTEMA DE GESTIÓN HACIENDA - DISEÑO MEJORADO
-- ===========================================

CREATE DATABASE IF NOT EXISTS hacienda_db;
USE hacienda_db;

-- ===========================================
-- TABLA: USUARIOS (Sistema de autenticación)
-- ===========================================
CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    rol ENUM('gerente', 'oficina', 'supervisor') NOT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    editado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    estado ENUM('activo', 'inactivo', 'eliminado') DEFAULT 'activo'
);

-- ===========================================
-- TABLA: DEPARTAMENTOS
-- ===========================================
CREATE TABLE departamentos (
    id_departamento INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    editado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    estado ENUM('activo', 'inactivo', 'eliminado') DEFAULT 'activo'
);

-- ===========================================
-- TABLA: CARGOS
-- ===========================================
CREATE TABLE cargos (
    id_cargo INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    id_departamento INT NOT NULL,
    salario_base DECIMAL(10,2) DEFAULT 0,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    editado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    estado ENUM('activo', 'inactivo', 'eliminado') DEFAULT 'activo',
    FOREIGN KEY (id_departamento) REFERENCES departamentos(id_departamento)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
);

-- ===========================================
-- TABLA: EMPLEADOS
-- ===========================================
CREATE TABLE empleados (
    id_empleado INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    correo VARCHAR(100) UNIQUE,
    telefono VARCHAR(20),
    direccion TEXT,
    fecha_ingreso DATE NOT NULL,
    fecha_nacimiento DATE,
    id_cargo INT NOT NULL,
    salario_actual DECIMAL(10,2) NOT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    editado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    estado ENUM('activo', 'inactivo', 'eliminado') DEFAULT 'activo',
    FOREIGN KEY (id_cargo) REFERENCES cargos(id_cargo)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
);

-- ===========================================
-- TABLA: ASISTENCIA
-- ===========================================
CREATE TABLE asistencia (
    id_asistencia INT AUTO_INCREMENT PRIMARY KEY,
    id_empleado INT NOT NULL,
    fecha DATE NOT NULL,
    hora_entrada TIME,
    hora_salida TIME,
    estado ENUM('presente', 'ausente', 'tardanza', 'justificado') NOT NULL,
    observacion TEXT,
    horas_trabajadas DECIMAL(4,2) DEFAULT 0,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    editado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    estado_registro ENUM('activo', 'inactivo', 'eliminado') DEFAULT 'activo',
    FOREIGN KEY (id_empleado) REFERENCES empleados(id_empleado)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    UNIQUE KEY unique_empleado_fecha (id_empleado, fecha)
);

-- ===========================================
-- TABLA: NOMINA
-- ===========================================
CREATE TABLE nomina (
    id_nomina INT AUTO_INCREMENT PRIMARY KEY,
    id_empleado INT NOT NULL,
    periodo_inicio DATE NOT NULL,
    periodo_fin DATE NOT NULL,
    salario_base DECIMAL(10,2) NOT NULL,
    horas_extras DECIMAL(4,2) DEFAULT 0,
    valor_horas_extras DECIMAL(10,2) DEFAULT 0,
    bonificaciones DECIMAL(10,2) DEFAULT 0,
    deducciones DECIMAL(10,2) DEFAULT 0,
    total_bruto DECIMAL(10,2) NOT NULL,
    total_neto DECIMAL(10,2) NOT NULL,
    fecha_pago DATE NOT NULL,
    metodo_pago ENUM('efectivo', 'transferencia', 'cheque') DEFAULT 'transferencia',
    observaciones TEXT,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    editado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    estado ENUM('pendiente', 'pagado', 'cancelado') DEFAULT 'pendiente',
    FOREIGN KEY (id_empleado) REFERENCES empleados(id_empleado)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

-- ===========================================
-- TABLA: TIPOS_PRODUCTO
-- ===========================================
CREATE TABLE tipos_producto (
    id_tipo_producto INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    categoria ENUM('recolecta', 'insumo', 'venta', 'servicio') NOT NULL,
    unidad_medida VARCHAR(20) DEFAULT 'kg',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    editado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    estado ENUM('activo', 'inactivo', 'eliminado') DEFAULT 'activo'
);

-- ===========================================
-- TABLA: PRODUCTOS
-- ===========================================
CREATE TABLE productos (
    id_producto INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    id_tipo_producto INT NOT NULL,
    precio_unitario DECIMAL(10,2) DEFAULT 0,
    stock_minimo DECIMAL(10,2) DEFAULT 0,
    stock_actual DECIMAL(10,2) DEFAULT 0,
    unidad_medida VARCHAR(20) DEFAULT 'kg',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    editado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    estado ENUM('activo', 'inactivo', 'eliminado') DEFAULT 'activo',
    FOREIGN KEY (id_tipo_producto) REFERENCES tipos_producto(id_tipo_producto)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
);

-- ===========================================
-- TABLA: PROVEEDORES
-- ===========================================
CREATE TABLE proveedores (
    id_proveedor INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    contacto VARCHAR(100),
    telefono VARCHAR(20),
    email VARCHAR(100),
    direccion TEXT,
    ruc_nit VARCHAR(20),
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    editado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    estado ENUM('activo', 'inactivo', 'eliminado') DEFAULT 'activo'
);

-- ===========================================
-- TABLA: RECOLECTA
-- ===========================================
CREATE TABLE recolecta (
    id_recolecta INT AUTO_INCREMENT PRIMARY KEY,
    id_producto INT NOT NULL,
    id_proveedor INT,
    cantidad DECIMAL(10,2) NOT NULL,
    precio_unitario DECIMAL(10,2) DEFAULT 0,
    total DECIMAL(10,2) NOT NULL,
    fecha DATE NOT NULL,
    ubicacion VARCHAR(100),
    responsable VARCHAR(100),
    observaciones TEXT,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    editado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    estado ENUM('pendiente', 'confirmada', 'cancelada') DEFAULT 'pendiente',
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    FOREIGN KEY (id_proveedor) REFERENCES proveedores(id_proveedor)
        ON DELETE SET NULL
        ON UPDATE CASCADE
);

-- ===========================================
-- TABLA: CLIENTES
-- ===========================================
CREATE TABLE clientes (
    id_cliente INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100),
    correo VARCHAR(100),
    telefono VARCHAR(20),
    direccion TEXT,
    ruc_nit VARCHAR(20),
    tipo_cliente ENUM('individual', 'empresa') DEFAULT 'individual',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    editado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    estado ENUM('activo', 'inactivo', 'eliminado') DEFAULT 'activo'
);

-- ===========================================
-- TABLA: VENTAS
-- ===========================================
CREATE TABLE ventas (
    id_venta INT AUTO_INCREMENT PRIMARY KEY,
    id_cliente INT,
    id_producto INT NOT NULL,
    cantidad DECIMAL(10,2) NOT NULL,
    precio_unitario DECIMAL(10,2) NOT NULL,
    descuento DECIMAL(10,2) DEFAULT 0,
    total DECIMAL(10,2) NOT NULL,
    fecha DATE NOT NULL,
    metodo_pago ENUM('efectivo', 'transferencia', 'cheque', 'credito') DEFAULT 'efectivo',
    vendedor VARCHAR(100),
    observaciones TEXT,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    editado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    estado ENUM('pendiente', 'completada', 'cancelada') DEFAULT 'pendiente',
    FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente)
        ON DELETE SET NULL
        ON UPDATE CASCADE,
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
);

-- ===========================================
-- TABLA: INVENTARIO (Movimientos de stock)
-- ===========================================
CREATE TABLE inventario (
    id_movimiento INT AUTO_INCREMENT PRIMARY KEY,
    id_producto INT NOT NULL,
    tipo_movimiento ENUM('entrada', 'salida', 'ajuste') NOT NULL,
    cantidad DECIMAL(10,2) NOT NULL,
    precio_unitario DECIMAL(10,2) DEFAULT 0,
    total DECIMAL(10,2) DEFAULT 0,
    fecha DATE NOT NULL,
    referencia VARCHAR(100), -- Referencia a venta, compra, etc.
    responsable VARCHAR(100),
    observaciones TEXT,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    editado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    estado ENUM('activo', 'inactivo', 'eliminado') DEFAULT 'activo',
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

-- ===========================================
-- TABLA: CONFIGURACION_SISTEMA
-- ===========================================
CREATE TABLE configuracion_sistema (
    id_configuracion INT AUTO_INCREMENT PRIMARY KEY,
    clave VARCHAR(100) NOT NULL UNIQUE,
    valor TEXT,
    descripcion TEXT,
    tipo ENUM('texto', 'numero', 'fecha', 'booleano') DEFAULT 'texto',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    editado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    estado ENUM('activo', 'inactivo', 'eliminado') DEFAULT 'activo'
);

-- ===========================================
-- ÍNDICES PARA OPTIMIZACIÓN
-- ===========================================
CREATE INDEX idx_empleados_cargo ON empleados(id_cargo);
CREATE INDEX idx_empleados_estado ON empleados(estado);
CREATE INDEX idx_asistencia_empleado_fecha ON asistencia(id_empleado, fecha);
CREATE INDEX idx_nomina_empleado_periodo ON nomina(id_empleado, periodo_inicio, periodo_fin);
CREATE INDEX idx_ventas_fecha ON ventas(fecha);
CREATE INDEX idx_ventas_cliente ON ventas(id_cliente);
CREATE INDEX idx_recolecta_fecha ON recolecta(fecha);
CREATE INDEX idx_inventario_producto_fecha ON inventario(id_producto, fecha);

-- ===========================================
-- DATOS INICIALES
-- ===========================================

-- Departamentos
INSERT INTO departamentos (nombre, descripcion) VALUES
('Administración', 'Departamento administrativo y contable'),
('Producción', 'Departamento de producción agrícola'),
('Ventas', 'Departamento comercial y de ventas'),
('Recursos Humanos', 'Gestión de personal');

-- Cargos
INSERT INTO cargos (nombre, descripcion, id_departamento, salario_base) VALUES
('Gerente General', 'Dirección general de la hacienda', 1, 5000000),
('Contador', 'Manejo contable y financiero', 1, 3000000),
('Supervisor de Campo', 'Supervisión de actividades agrícolas', 2, 2500000),
('Recolector', 'Recolección de productos agrícolas', 2, 1500000),
('Vendedor', 'Ventas y atención al cliente', 3, 2000000),
('Asistente Administrativo', 'Apoyo administrativo', 1, 1800000);

-- Tipos de Producto
INSERT INTO tipos_producto (nombre, descripcion, categoria, unidad_medida) VALUES
('Café Pergamino', 'Café en pergamino para exportación', 'recolecta', 'kg'),
('Plátano Verde', 'Plátano verde para consumo', 'recolecta', 'kg'),
('Abono Orgánico', 'Fertilizante orgánico', 'insumo', 'saco'),
('Semillas', 'Semillas para siembra', 'insumo', 'kg'),
('Herramientas', 'Herramientas agrícolas', 'insumo', 'unidad');

-- Productos
INSERT INTO productos (nombre, descripcion, id_tipo_producto, precio_unitario, stock_minimo, stock_actual) VALUES
('Café Pergamino Premium', 'Café de alta calidad', 1, 7000, 100, 500),
('Plátano Verde Exportación', 'Plátano para exportación', 2, 1500, 200, 300),
('Abono Orgánico Natural', 'Fertilizante 100% orgánico', 3, 50000, 10, 50),
('Semillas de Café', 'Semillas certificadas', 4, 2000, 50, 100),
('Machete Agrícola', 'Herramienta de corte', 5, 25000, 5, 20);

-- Proveedores
INSERT INTO proveedores (nombre, contacto, telefono, email, direccion) VALUES
('Cooperativa de Cafeteros', 'Juan Pérez', '3001234567', 'contacto@cooperativa.com', 'Calle 123, Ciudad'),
('Distribuidora Agrícola', 'María García', '3007654321', 'ventas@distribuidora.com', 'Carrera 456, Ciudad'),
('Proveedor Local', 'Carlos López', '3009876543', 'carlos@proveedor.com', 'Barrio Centro, Ciudad');

-- Clientes
INSERT INTO clientes (nombre, apellido, correo, telefono, direccion, tipo_cliente) VALUES
('Cooperativa de Cafeteros', NULL, 'compras@cooperativa.com', '3001234567', 'Calle 123, Ciudad', 'empresa'),
('Mercado Local', NULL, 'contacto@mercadolocal.com', '3007654321', 'Carrera 456, Ciudad', 'empresa'),
('Juan', 'González', 'juan@email.com', '3009876543', 'Barrio Centro, Ciudad', 'individual');

-- Empleados
INSERT INTO empleados (nombre, apellido, correo, telefono, fecha_ingreso, id_cargo, salario_actual) VALUES
('Carlos', 'Pérez', 'carlos@hacienda.com', '3001111111', '2024-01-15', 1, 5000000),
('María', 'Gómez', 'maria@hacienda.com', '3002222222', '2024-02-01', 2, 3000000),
('Luis', 'Rodríguez', 'luis@hacienda.com', '3003333333', '2024-01-20', 3, 2500000),
('Ana', 'Martínez', 'ana@hacienda.com', '3004444444', '2024-03-01', 4, 1500000);

-- Configuración del Sistema
INSERT INTO configuracion_sistema (clave, valor, descripcion, tipo) VALUES
('nombre_hacienda', 'Hacienda El Paraíso', 'Nombre de la hacienda', 'texto'),
('nit_hacienda', '900123456-7', 'NIT de la hacienda', 'texto'),
('direccion_hacienda', 'Vereda El Campo, Municipio', 'Dirección de la hacienda', 'texto'),
('telefono_hacienda', '3000000000', 'Teléfono de contacto', 'texto'),
('email_hacienda', 'info@hacienda.com', 'Email de contacto', 'texto'),
('jornada_laboral', '8', 'Horas de jornada laboral diaria', 'numero'),
('dias_laborales', '5', 'Días laborales por semana', 'numero');
