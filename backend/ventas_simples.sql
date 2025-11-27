-- ===========================================
-- SOLUCIÓN SIMPLE: VENTAS CON MÚLTIPLES PRODUCTOS
-- Patrón Cabecera-Detalle (sin pagos)
-- ===========================================

-- ===========================================
-- TABLA: VENTAS_CABECERA (Información general de la venta)
-- ===========================================
CREATE TABLE ventas_cabecera (
    id_venta INT AUTO_INCREMENT PRIMARY KEY,
    numero_factura VARCHAR(20) UNIQUE NOT NULL,
    id_cliente INT,
    fecha DATE NOT NULL,
    subtotal DECIMAL(12,2) NOT NULL DEFAULT 0,
    descuento_porcentaje DECIMAL(5,2) DEFAULT 0,
    descuento_total DECIMAL(12,2) DEFAULT 0,
    impuestos DECIMAL(12,2) DEFAULT 0,
    total_venta DECIMAL(12,2) NOT NULL DEFAULT 0,
    metodo_pago ENUM('efectivo', 'transferencia', 'cheque', 'credito') DEFAULT 'efectivo',
    id_vendedor INT,
    vendedor_nombre VARCHAR(100),
    observaciones TEXT,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    editado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    estado ENUM('activo', 'inactivo', 'eliminado') DEFAULT 'activo',
    
    FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente)
        ON DELETE SET NULL
        ON UPDATE CASCADE,
    FOREIGN KEY (id_vendedor) REFERENCES empleados(id_empleado)
        ON DELETE SET NULL
        ON UPDATE CASCADE
);

-- ===========================================
-- TABLA: VENTAS_DETALLE (Productos de cada venta)
-- ===========================================
CREATE TABLE ventas_detalle (
    id_detalle INT AUTO_INCREMENT PRIMARY KEY,
    id_venta INT NOT NULL,
    id_producto INT NOT NULL,
    cantidad DECIMAL(10,2) NOT NULL,
    precio_unitario DECIMAL(10,2) NOT NULL,
    descuento_porcentaje DECIMAL(5,2) DEFAULT 0,
    descuento_unitario DECIMAL(10,2) DEFAULT 0,
    subtotal DECIMAL(12,2) NOT NULL,
    observaciones TEXT,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    editado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    estado ENUM('activo', 'inactivo', 'eliminado') DEFAULT 'activo',
    
    FOREIGN KEY (id_venta) REFERENCES ventas_cabecera(id_venta)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
);

-- ===========================================
-- ÍNDICES PARA OPTIMIZACIÓN
-- ===========================================
CREATE INDEX idx_ventas_cabecera_cliente ON ventas_cabecera(id_cliente);
CREATE INDEX idx_ventas_cabecera_fecha ON ventas_cabecera(fecha);
CREATE INDEX idx_ventas_detalle_venta ON ventas_detalle(id_venta);
CREATE INDEX idx_ventas_detalle_producto ON ventas_detalle(id_producto);

-- ===========================================
-- TRIGGERS PARA CÁLCULOS AUTOMÁTICOS
-- ===========================================

-- Trigger para calcular subtotal en ventas_detalle
DELIMITER //
CREATE TRIGGER tr_ventas_detalle_calcular_subtotal
BEFORE INSERT ON ventas_detalle
FOR EACH ROW
BEGIN
    SET NEW.subtotal = (NEW.cantidad * NEW.precio_unitario) - NEW.descuento_unitario;
END//

CREATE TRIGGER tr_ventas_detalle_calcular_subtotal_update
BEFORE UPDATE ON ventas_detalle
FOR EACH ROW
BEGIN
    SET NEW.subtotal = (NEW.cantidad * NEW.precio_unitario) - NEW.descuento_unitario;
END//

-- Trigger para actualizar totales en ventas_cabecera
CREATE TRIGGER tr_ventas_cabecera_actualizar_totales
AFTER INSERT ON ventas_detalle
FOR EACH ROW
BEGIN
    UPDATE ventas_cabecera 
    SET subtotal = (
        SELECT COALESCE(SUM(subtotal), 0) 
        FROM ventas_detalle 
        WHERE id_venta = NEW.id_venta AND estado = 'activo'
    ),
    total_venta = subtotal - descuento_total + impuestos
    WHERE id_venta = NEW.id_venta;
END//

CREATE TRIGGER tr_ventas_cabecera_actualizar_totales_update
AFTER UPDATE ON ventas_detalle
FOR EACH ROW
BEGIN
    UPDATE ventas_cabecera 
    SET subtotal = (
        SELECT COALESCE(SUM(subtotal), 0) 
        FROM ventas_detalle 
        WHERE id_venta = NEW.id_venta AND estado = 'activo'
    ),
    total_venta = subtotal - descuento_total + impuestos
    WHERE id_venta = NEW.id_venta;
END//

DELIMITER ;

-- ===========================================
-- VISTAS ÚTILES PARA CONSULTAS
-- ===========================================

-- Vista de ventas completas con detalles
CREATE VIEW v_ventas_completas AS
SELECT 
    vc.id_venta,
    vc.numero_factura,
    vc.fecha,
    c.nombre as cliente_nombre,
    c.correo as cliente_correo,
    vc.subtotal,
    vc.descuento_total,
    vc.impuestos,
    vc.total_venta,
    vc.metodo_pago,
    vc.vendedor_nombre,
    vc.observaciones,
    COUNT(vd.id_detalle) as total_productos
FROM ventas_cabecera vc
LEFT JOIN clientes c ON vc.id_cliente = c.id_cliente
LEFT JOIN ventas_detalle vd ON vc.id_venta = vd.id_venta AND vd.estado = 'activo'
WHERE vc.estado = 'activo'
GROUP BY vc.id_venta;

-- Vista de productos más vendidos
CREATE VIEW v_productos_mas_vendidos AS
SELECT 
    p.id_producto,
    p.nombre as producto_nombre,
    tp.nombre as tipo_producto,
    SUM(vd.cantidad) as total_vendido,
    COUNT(DISTINCT vd.id_venta) as total_ventas,
    AVG(vd.precio_unitario) as precio_promedio,
    SUM(vd.subtotal) as total_ingresos
FROM productos p
JOIN tipos_producto tp ON p.id_tipo_producto = tp.id_tipo_producto
JOIN ventas_detalle vd ON p.id_producto = vd.id_producto
JOIN ventas_cabecera vc ON vd.id_venta = vc.id_venta
WHERE vd.estado = 'activo' AND vc.estado = 'activo'
GROUP BY p.id_producto, p.nombre, tp.nombre
ORDER BY total_vendido DESC;

-- ===========================================
-- PROCEDIMIENTOS ALMACENADOS ÚTILES
-- ===========================================

-- Procedimiento para crear una venta completa
DELIMITER //
CREATE PROCEDURE sp_crear_venta(
    IN p_id_cliente INT,
    IN p_fecha DATE,
    IN p_metodo_pago VARCHAR(20),
    IN p_id_vendedor INT,
    IN p_observaciones TEXT,
    OUT p_id_venta INT
)
BEGIN
    DECLARE v_numero_factura VARCHAR(20);
    DECLARE v_contador INT;
    
    -- Generar número de factura
    SELECT COALESCE(MAX(CAST(SUBSTRING(numero_factura, 4) AS UNSIGNED)), 0) + 1 
    INTO v_contador
    FROM ventas_cabecera 
    WHERE YEAR(fecha) = YEAR(p_fecha);
    
    SET v_numero_factura = CONCAT('FAC', YEAR(p_fecha), LPAD(v_contador, 6, '0'));
    
    -- Insertar cabecera de venta
    INSERT INTO ventas_cabecera (
        numero_factura, id_cliente, fecha, metodo_pago, 
        id_vendedor, observaciones
    ) VALUES (
        v_numero_factura, p_id_cliente, p_fecha, p_metodo_pago,
        p_id_vendedor, p_observaciones
    );
    
    SET p_id_venta = LAST_INSERT_ID();
END//

-- Procedimiento para agregar producto a venta
CREATE PROCEDURE sp_agregar_producto_venta(
    IN p_id_venta INT,
    IN p_id_producto INT,
    IN p_cantidad DECIMAL(10,2),
    IN p_precio_unitario DECIMAL(10,2),
    IN p_descuento_porcentaje DECIMAL(5,2),
    IN p_observaciones TEXT
)
BEGIN
    DECLARE v_descuento_unitario DECIMAL(10,2);
    
    SET v_descuento_unitario = (p_cantidad * p_precio_unitario * p_descuento_porcentaje) / 100;
    
    INSERT INTO ventas_detalle (
        id_venta, id_producto, cantidad, precio_unitario,
        descuento_porcentaje, descuento_unitario, observaciones
    ) VALUES (
        p_id_venta, p_id_producto, p_cantidad, p_precio_unitario,
        p_descuento_porcentaje, v_descuento_unitario, p_observaciones
    );
END//

DELIMITER ;

-- ===========================================
-- DATOS DE EJEMPLO
-- ===========================================

-- Ejemplo de venta con múltiples productos
CALL sp_crear_venta(1, '2024-01-15', 'efectivo', 2, 'Venta de productos agrícolas', @id_venta);

-- Agregar productos a la venta
CALL sp_agregar_producto_venta(@id_venta, 1, 50, 7000, 5, 'Café premium con descuento');
CALL sp_agregar_producto_venta(@id_venta, 2, 100, 1500, 0, 'Plátano verde');
CALL sp_agregar_producto_venta(@id_venta, 3, 2, 50000, 10, 'Abono orgánico');

-- ===========================================
-- CONSULTAS DE EJEMPLO
-- ===========================================

-- Ver venta completa con todos sus productos
-- SELECT * FROM v_ventas_completas WHERE id_venta = @id_venta;

-- Ver detalles de una venta específica
-- SELECT 
--     vd.cantidad,
--     p.nombre as producto,
--     vd.precio_unitario,
--     vd.subtotal
-- FROM ventas_detalle vd
-- JOIN productos p ON vd.id_producto = p.id_producto
-- WHERE vd.id_venta = @id_venta;

-- Ver productos más vendidos
-- SELECT * FROM v_productos_mas_vendidos LIMIT 10;
