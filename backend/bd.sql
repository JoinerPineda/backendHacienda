	create DATABASE hacienda_db;
USE hacienda_db;

-- ===========================================
-- TABLA: USUARIOS (login del sistema)
-- ===========================================
CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    rol ENUM('gerente','oficina') NOT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===========================================
-- TABLA: EMPLEADOS (para la nómina)
-- ===========================================
CREATE TABLE empleados (
    id_empleado INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    cargo VARCHAR(100),
    salario DECIMAL(10,2)
);

-- ===========================================
-- TABLA: NOMINA (pagos a empleados)
-- ===========================================
CREATE TABLE nomina (
    id_pago INT AUTO_INCREMENT PRIMARY KEY,
    id_empleado INT NOT NULL,
    fecha_pago DATE NOT NULL,
    monto DECIMAL(10,2) NOT NULL,
    notas TEXT,
    FOREIGN KEY (id_empleado) REFERENCES empleados(id_empleado)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

-- ===========================================
-- TABLA: PRODUCTOS (café, plátano, insumos, etc.)
-- ===========================================
CREATE TABLE productos (
    id_producto INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    categoria VARCHAR(50), -- Ej: recolecta, insumo, venta
    unidad VARCHAR(20) DEFAULT 'kg'
);

-- ===========================================
-- TABLA: RECOLECTA (registro de cosechas)
-- ===========================================
CREATE TABLE recolecta (
    id_recolecta INT AUTO_INCREMENT PRIMARY KEY,
    id_producto INT NOT NULL,
    cantidad DECIMAL(10,2) NOT NULL,
    fecha DATE NOT NULL,
    notas TEXT,
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

-- ===========================================
-- TABLA: INVENTARIO (entradas y salidas)
-- ===========================================
CREATE TABLE inventario (
    id_movimiento INT AUTO_INCREMENT PRIMARY KEY,
    id_producto INT NOT NULL,
    tipo ENUM('entrada','salida') NOT NULL,
    cantidad DECIMAL(10,2) NOT NULL,
    fecha DATE NOT NULL,
    notas TEXT,
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

-- ===========================================
-- TABLA: VENTAS (registro de ventas)
-- ===========================================
CREATE TABLE ventas (
    id_venta INT AUTO_INCREMENT PRIMARY KEY,
    id_producto INT NOT NULL,
    cantidad DECIMAL(10,2) NOT NULL,
    precio_unitario DECIMAL(10,2) NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    fecha DATE NOT NULL,
    cliente VARCHAR(100),
    notas TEXT,
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);


USE hacienda_db;

-- ===========================================
-- USUARIOS
-- ===========================================
INSERT INTO usuarios (nombre, email, password, rol)
VALUES
('Gerente Principal', 'gerente@hacienda.com', '123456', 'gerente'),
('Oficina 1', 'oficina1@hacienda.com', '123456', 'oficina');

-- ===========================================
-- EMPLEADOS
-- ===========================================
INSERT INTO empleados (nombre, cargo, salario)
VALUES
('Carlos Pérez', 'Recolector', 1200000),
('María Gómez', 'Contadora', 2500000);

-- ===========================================
-- NOMINA
-- ===========================================
INSERT INTO nomina (id_empleado, fecha_pago, monto, notas)
VALUES
(1, '2025-09-01', 1200000, 'Pago mensual recolector'),
(2, '2025-09-01', 2500000, 'Pago mensual contadora');

-- =====================nominanomina======================
-- PRODUCTOS
-- ===========================================
INSERT INTO productos (nombre, categoria, unidad)
VALUES
('Café Pergamino', 'recolecta', 'kg'),
('Plátano Verde', 'recolecta', 'kg'),
('Abono Orgánico', 'insumo', 'saco');

-- ===========================================
-- RECOLECTA
-- ===========================================
INSERT INTO recolecta (id_producto, cantidad, fecha, notas)
VALUES
(1, 500, '2025-09-10', 'Primera recolección de café'),
(2, 300, '2025-09-12', 'Recolección de plátano');

-- ===========================================
-- INVENTARIO
-- ===========================================
INSERT INTO inventario (id_producto, tipo, cantidad, fecha, notas)
VALUES
(3, 'entrada', 50, '2025-09-05', 'Compra de abono'),
(3, 'salida', 5, '2025-09-07', 'Uso de abono en cafetal');

-- ===========================================
-- VENTAS
-- ===========================================
INSERT INTO ventas (id_producto, cantidad, precio_unitario, total, fecha, cliente, notas)
VALUES
(1, 100, 7000, 700000, '2025-09-14', 'Cooperativa de Cafeteros', 'Venta de café'),
(2, 50, 1500, 75000, '2025-09-15', 'Mercado Local', 'Venta de plátano');

