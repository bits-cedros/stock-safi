USE safi_stock_bits;

CREATE INDEX idx_producto_codigo ON producto(codigo);
CREATE INDEX idx_stock_producto ON stock(id_producto);
CREATE INDEX idx_ingreso_producto_fecha ON ingreso(id_producto, fecha);
CREATE INDEX idx_salida_producto_fecha ON salida(id_producto, fecha);
CREATE INDEX idx_users_role ON users(role_id);
CREATE INDEX idx_users_status ON users(status);