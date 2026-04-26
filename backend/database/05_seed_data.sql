USE safi_stock_bits;

INSERT INTO roles (name) VALUES
('superadmin'),
('admin'),
('contabilidad'),
('supervisor'),
('user');

INSERT INTO users (
    username,
    email,
    full_name,
    password,
    role_id,
    status,
    must_change_password
)
SELECT
    'superadmin',
    'superadmin@safi.com',
    'Super Administrador',
    '$2b$10$Mupr8NKzOjnKUMWQedJICO9xYUDZ/c3tDsIlXcDxcIgD2d9mmtvm2',
    r.id,
    'active',
    0
FROM roles r
WHERE r.name = 'superadmin';