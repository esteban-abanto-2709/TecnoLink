SET NAMES utf8mb4;

INSERT IGNORE INTO users (id, active, email, first_name, last_name, password, phone, registered_on) VALUES
  ('demo-client', b'1', 'cliente@tecnolink.pe', 'Demo', 'Cliente', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', '999111222', CURDATE()),
  ('techperu',    b'1', 'ventas@techperu.pe',   'Tech', 'Peru',    '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', '999333444', CURDATE()),
  ('demo-admin',  b'1', 'admin@tecnolink.pe',   'Demo', 'Admin',   '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', '999555666', CURDATE());

INSERT IGNORE INTO clients (id, dni, address, region) VALUES
  ('demo-client', '12345678', 'Av. Arequipa 123', 'Lima');

INSERT IGNORE INTO administrators (id, position) VALUES ('demo-admin', 'Moderador');

INSERT IGNORE INTO suppliers (id, name, ruc, status, description, district, region, since_year) VALUES
  ('techperu', 'TechPeru SAC', '20123456789', 'VERIFIED', 'Distribuidor de laptops', 'Miraflores', 'Lima', 2015);

INSERT IGNORE INTO categories (id, active, description, kind, name) VALUES
  ('laptops', b'1', 'Laptops y notebooks', 'PRODUCT', 'Laptops');

INSERT IGNORE INTO listings (id, category_id, description, name, price, published_on, status, supplier_id) VALUES
  ('laptop-lenovo-ideapad', 'laptops', 'Ryzen 5, 16 GB RAM, 512 GB SSD', 'Lenovo IdeaPad 5', 2899.90, CURDATE(), 'ACTIVE', 'techperu'),
  ('laptop-hp-victus',      'laptops', 'Core i5, 8 GB RAM, RTX 3050',    'HP Victus 15',     3499.00, CURDATE(), 'ACTIVE', 'techperu');

INSERT IGNORE INTO products (id, brand, model, stock) VALUES
  ('laptop-lenovo-ideapad', 'Lenovo', 'IdeaPad 5', 10),
  ('laptop-hp-victus',      'HP',     'Victus 15', 5);

INSERT IGNORE INTO product_specifications (product_id, position, spec_name, spec_value, spec_unit) VALUES
  ('laptop-lenovo-ideapad', 0, 'Procesador', 'Ryzen 5', NULL),
  ('laptop-lenovo-ideapad', 1, 'RAM', '16', 'GB'),
  ('laptop-lenovo-ideapad', 2, 'Almacenamiento', '512', 'GB'),
  ('laptop-hp-victus', 0, 'Procesador', 'Core i5', NULL),
  ('laptop-hp-victus', 1, 'RAM', '8', 'GB'),
  ('laptop-hp-victus', 2, 'Tarjeta grafica', 'RTX 3050', NULL);

INSERT IGNORE INTO users (id, active, email, first_name, last_name, password, phone, registered_on) VALUES
  ('client-marco-t', b'1', 'marco.t@tecnolink.pe', 'Marco', 'T.', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', NULL, CURDATE()),
  ('client-karina-p', b'1', 'karina.p@tecnolink.pe', 'Karina', 'P.', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', NULL, CURDATE()),
  ('client-jhon-a', b'1', 'jhon.a@tecnolink.pe', 'Jhon', 'A.', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', NULL, CURDATE()),
  ('client-carlos-b', b'1', 'carlos.b@tecnolink.pe', 'Carlos', 'B.', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', NULL, CURDATE()),
  ('client-milagros-h', b'1', 'milagros.h@tecnolink.pe', 'Milagros', 'H.', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', NULL, CURDATE());

INSERT IGNORE INTO clients (id, dni, address, region) VALUES
  ('client-marco-t', NULL, NULL, 'Lima'),
  ('client-karina-p', NULL, NULL, 'Lima'),
  ('client-jhon-a', NULL, NULL, 'Lima'),
  ('client-carlos-b', NULL, NULL, 'Lima'),
  ('client-milagros-h', NULL, NULL, 'Lima');

INSERT IGNORE INTO reviews (client_id, target_id, rating, comment, review_date) VALUES
  ('client-marco-t', 'laptop-lenovo-ideapad', 5, 'Llegó sellada y con boleta. Va bien para trabajo de oficina.', '2026-07-14'),
  ('client-karina-p', 'laptop-lenovo-ideapad', 4, 'Buena laptop, aunque con 8 GB se queda corta si abres mucho Chrome.', '2026-06-30'),
  ('client-jhon-a', 'laptop-lenovo-ideapad', 5, 'El proveedor respondió rápido las dudas antes de comprar.', '2026-06-11'),
  ('client-carlos-b', 'techperu', 5, 'Tres compras y ningún problema. Respetan la garantía.', '2026-08-20'),
  ('client-milagros-h', 'techperu', 4, 'Precios competitivos, la tienda es pequeña pero atienden bien.', '2026-06-15');

INSERT IGNORE INTO orders (id, client_id, order_date, total, payment_method) VALUES
  (1, 'demo-client', '2026-08-18', 2899.90, 'TRANSFER'),
  (2, 'demo-client', '2026-10-05', 3499.00, 'CARD');

INSERT IGNORE INTO order_details (id, order_id, listing_id, name, quantity, unit_price, subtotal) VALUES
  (1, 1, 'laptop-lenovo-ideapad', 'Lenovo IdeaPad 5', 1, 2899.90, 2899.90),
  (2, 2, 'laptop-hp-victus', 'HP Victus 15', 1, 3499.00, 3499.00);

INSERT IGNORE INTO points_movements (id, user_id, movement_date, description, points, type, benefit_id) VALUES
  ('pts-001', 'demo-client', '2026-08-18', 'Compra TL-2026-0001', 289, 'EARN', NULL),
  ('pts-002', 'demo-client', '2026-10-05', 'Compra TL-2026-0002', 349, 'EARN', NULL);
