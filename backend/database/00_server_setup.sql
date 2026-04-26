DROP USER IF EXISTS 'safi_qbits'@'localhost';

CREATE USER 'safi_qbits'@'localhost' IDENTIFIED BY 'Qbits10Safi';

GRANT ALL PRIVILEGES ON safi_stock_bits.* TO 'safi_qbits'@'localhost';

