USE safi_stock_bits;
DELIMITER //

CREATE TRIGGER _gestionar_stock_after_salida_insert
AFTER INSERT ON salida
FOR EACH ROW
BEGIN
    DECLARE remaining_quantity INT;
    DECLARE current_quantity INT;
    DECLARE current_id_ingreso INT;
  
    SET remaining_quantity = NEW.cantidad;

    WHILE remaining_quantity > 0 DO
        
        SELECT id_ingreso, cantidad INTO current_id_ingreso, current_quantity
        FROM stock
        WHERE id_producto = NEW.id_producto
        ORDER BY id_ingreso ASC
        LIMIT 1;

        IF remaining_quantity >= current_quantity THEN

            DELETE FROM stock
            WHERE id_ingreso = current_id_ingreso;

            INSERT INTO salida_detalle (id_salida, id_ingreso, cantidad)
            VALUES (NEW.id, current_id_ingreso, current_quantity);

            SET remaining_quantity = remaining_quantity - current_quantity;
        ELSE
            UPDATE stock
            SET cantidad = cantidad - remaining_quantity
            WHERE id_ingreso = current_id_ingreso;

            INSERT INTO salida_detalle (id_salida, id_ingreso, cantidad)
            VALUES (NEW.id, current_id_ingreso, remaining_quantity);

            SET remaining_quantity = 0;
        END IF;
    END WHILE;
END//

CREATE TRIGGER _gestionar_stock_before_salida_insert
BEFORE INSERT ON salida
FOR EACH ROW
BEGIN
    DECLARE total_stock INT DEFAULT 0;
    DECLARE stock_acumulado INT DEFAULT 0;

    SELECT IFNULL(SUM(cantidad), 0) INTO stock_acumulado
    FROM stock
    WHERE id_producto = NEW.id_producto;

    IF stock_acumulado < NEW.cantidad THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La cantidad solicitada excede el stock disponible.';
    END IF;

END//


CREATE TRIGGER _updateStock_after_ingreso_insert
AFTER INSERT ON ingreso
FOR EACH ROW
BEGIN
    INSERT INTO stock (id_ingreso, id_producto, cantidad, precio_unitario)
    VALUES (NEW.id, NEW.id_producto, NEW.cantidad, NEW.precio_unitario);
END//

DELIMITER ;