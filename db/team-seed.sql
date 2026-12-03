SET NAMES utf8mb4;

INSERT IGNORE INTO users (id, active, email, first_name, last_name, password, phone, registered_on) VALUES
  ('team-esteban-client', b'1', 'esteban.cliente@tecnolink.pe', 'Esteban', 'Abanto', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', '987 100 201', CURDATE() - INTERVAL 70 DAY),
  ('team-leyla-client', b'1', 'leyla.cliente@tecnolink.pe', 'Leyla', 'Naragio', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', '987 100 202', CURDATE() - INTERVAL 45 DAY),
  ('team-carlos-client', b'1', 'carlos.cliente@tecnolink.pe', 'Carlos', 'Condori', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', '987 100 203', CURDATE() - INTERVAL 120 DAY),
  ('team-esperanza-client', b'1', 'esperanza.cliente@tecnolink.pe', 'Esperanza', 'Machado', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', '987 100 204', CURDATE() - INTERVAL 30 DAY),
  ('team-benjamin-client', b'1', 'benjamin.cliente@tecnolink.pe', 'Benjamin', 'Gallardo', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', '987 100 205', CURDATE() - INTERVAL 10 DAY),
  ('abanto-tech', b'1', 'esteban.proveedor@tecnolink.pe', 'Esteban', 'Abanto', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', '(01) 471 2201', CURDATE() - INTERVAL 90 DAY),
  ('naragio-mobile', b'1', 'leyla.proveedor@tecnolink.pe', 'Leyla', 'Naragio', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', '(01) 471 2202', CURDATE() - INTERVAL 90 DAY),
  ('condori-redes', b'1', 'carlos.proveedor@tecnolink.pe', 'Carlos', 'Condori', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', '(01) 471 2203', CURDATE() - INTERVAL 90 DAY),
  ('machado-print', b'1', 'esperanza.proveedor@tecnolink.pe', 'Esperanza', 'Machado', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', '(01) 471 2204', CURDATE() - INTERVAL 90 DAY),
  ('gallardo-dev', b'1', 'benjamin.proveedor@tecnolink.pe', 'Benjamin', 'Gallardo', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', '(01) 471 2205', CURDATE() - INTERVAL 90 DAY),
  ('team-esteban-admin', b'1', 'esteban.admin@tecnolink.pe', 'Esteban', 'Abanto', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', NULL, CURDATE()),
  ('team-leyla-admin', b'1', 'leyla.admin@tecnolink.pe', 'Leyla', 'Naragio', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', NULL, CURDATE()),
  ('team-carlos-admin', b'1', 'carlos.admin@tecnolink.pe', 'Carlos', 'Condori', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', NULL, CURDATE()),
  ('team-esperanza-admin', b'1', 'esperanza.admin@tecnolink.pe', 'Esperanza', 'Machado', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', NULL, CURDATE()),
  ('team-benjamin-admin', b'1', 'benjamin.admin@tecnolink.pe', 'Benjamin', 'Gallardo', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', NULL, CURDATE());

INSERT IGNORE INTO clients (id, dni, address, region) VALUES
  ('team-esteban-client', '70123401', 'Av. Petit Thouars 2450, Lince', 'Lima'),
  ('team-leyla-client', '70123402', 'Jr. Las Begonias 318, Los Olivos', 'Lima'),
  ('team-carlos-client', '70123403', 'Av. Túpac Amaru 1580, Comas', 'Lima'),
  ('team-esperanza-client', '70123404', 'Jr. Huaraz 940, Breña', 'Lima'),
  ('team-benjamin-client', NULL, NULL, 'Lima');

INSERT IGNORE INTO administrators (id, position) VALUES
  ('team-esteban-admin', 'Coordinador'),
  ('team-leyla-admin', 'Moderadora'),
  ('team-carlos-admin', 'Catálogo'),
  ('team-esperanza-admin', 'Verificación de proveedores'),
  ('team-benjamin-admin', 'Soporte');

INSERT IGNORE INTO suppliers (id, name, ruc, status, description, district, region, since_year, review_note, reviewed_on) VALUES
  ('abanto-tech', 'Abanto Tech Solutions', '20611234501', 'VERIFIED', 'Laptops corporativas, periféricos y armado de PC para estudiantes y pymes.', 'Lince', 'Lima', 2021, 'RUC y local verificados.', CURDATE() - INTERVAL 80 DAY),
  ('naragio-mobile', 'Naragio Mobile Store', '10712345602', 'VERIFIED', 'Celulares nuevos y seminuevos con garantía, más reparación de pantallas.', 'Los Olivos', 'Lima', 2022, 'Documentos en regla.', CURDATE() - INTERVAL 80 DAY),
  ('condori-redes', 'Condori Redes & Seguridad', '20611234503', 'VERIFIED', 'Equipos de red para hogar y oficina, con instalación de Wi-Fi en malla.', 'Comas', 'Lima', 2018, 'Visita al local conforme.', CURDATE() - INTERVAL 80 DAY),
  ('machado-print', 'Machado Print Center', '20611234504', 'VERIFIED', 'Impresoras, monitores y mantenimiento de equipos de impresión.', 'Breña', 'Lima', 2015, 'RUC activo y habido.', CURDATE() - INTERVAL 80 DAY),
  ('gallardo-dev', 'Gallardo Dev Studio', '10712345605', 'VERIFIED', 'Desarrollo de tiendas online y sistemas a medida para negocios pequeños.', 'Surquillo', 'Lima', 2023, 'Portafolio revisado.', CURDATE() - INTERVAL 80 DAY);

INSERT IGNORE INTO listings (id, category_id, description, name, price, published_on, status, supplier_id) VALUES
  ('lenovo-thinkpad-e14', 'laptops', 'Laptop de negocios con teclado resistente y lector de huella.', 'Laptop Lenovo ThinkPad E14 Gen 5', 3290, CURDATE() - INTERVAL 60 DAY, 'ACTIVE', 'abanto-tech'),
  ('logitech-mx-keys-s', 'components', 'Teclado inalámbrico retroiluminado para tres equipos a la vez.', 'Teclado Logitech MX Keys S', 459, CURDATE() - INTERVAL 55 DAY, 'ACTIVE', 'abanto-tech'),
  ('dell-inspiron-15', 'laptops', 'Laptop de uso diario; publicación en pausa mientras llega stock.', 'Laptop Dell Inspiron 15 3530', 2190, CURDATE() - INTERVAL 50 DAY, 'PAUSED', 'abanto-tech'),
  ('armado-pc-medida', 'support', 'Armamos tu PC con las piezas que elijas, con pruebas de temperatura y Windows instalado.', 'Armado de PC a medida', 120, CURDATE() - INTERVAL 58 DAY, 'ACTIVE', 'abanto-tech'),
  ('iphone-13-128', 'smartphones', 'Equipo reacondicionado con batería al 90 % o más y garantía de 6 meses.', 'iPhone 13 128 GB reacondicionado', 2599, CURDATE() - INTERVAL 40 DAY, 'ACTIVE', 'naragio-mobile'),
  ('samsung-galaxy-s23-fe', 'smartphones', 'Gama alta accesible con cámara de 50 MP y carga inalámbrica.', 'Samsung Galaxy S23 FE', 2199, CURDATE() - INTERVAL 38 DAY, 'ACTIVE', 'naragio-mobile'),
  ('reparacion-pantalla', 'support', 'Cambio de pantalla de celular en el día, con repuesto de calidad original.', 'Reparación de pantalla de celular', 180, CURDATE() - INTERVAL 36 DAY, 'ACTIVE', 'naragio-mobile'),
  ('mikrotik-hap-ax2', 'networking', 'Router Wi-Fi 6 para oficinas con control fino del tráfico.', 'Router MikroTik hAP ax2', 459, CURDATE() - INTERVAL 70 DAY, 'ACTIVE', 'condori-redes'),
  ('ubiquiti-u6-lite', 'networking', 'Punto de acceso de techo para cubrir pisos completos sin cortes.', 'Access point Ubiquiti UniFi U6 Lite', 529, CURDATE() - INTERVAL 65 DAY, 'ACTIVE', 'condori-redes'),
  ('wifi-mesh-hogar', 'installation', 'Instalación de Wi-Fi en malla para casas de dos o tres pisos, con configuración incluida.', 'Instalación de Wi-Fi en malla', 250, CURDATE() - INTERVAL 62 DAY, 'ACTIVE', 'condori-redes'),
  ('brother-dcp-t720dw', 'printers', 'Multifuncional de tinta continua con dúplex automático y alimentador.', 'Impresora Brother DCP-T720DW', 1099, CURDATE() - INTERVAL 75 DAY, 'ACTIVE', 'machado-print'),
  ('aoc-24g2', 'monitors', 'Monitor gamer de 24 pulgadas con panel IPS y 144 Hz.', 'Monitor AOC 24G2', 799, CURDATE() - INTERVAL 72 DAY, 'ACTIVE', 'machado-print'),
  ('mantenimiento-impresoras', 'support', 'Limpieza de cabezales, purga de tinta y ajuste de rodillos.', 'Mantenimiento de impresoras', 80, CURDATE() - INTERVAL 70 DAY, 'ACTIVE', 'machado-print'),
  ('tienda-online', 'development', 'Tienda con catálogo, carrito y pagos en línea, administrable por el dueño.', 'Desarrollo de tienda online', 2500, CURDATE() - INTERVAL 30 DAY, 'ACTIVE', 'gallardo-dev'),
  ('sistema-inventario', 'development', 'Sistema web de inventario y ventas con reportes por sede.', 'Sistema de inventario a medida', 3800, CURDATE() - INTERVAL 28 DAY, 'ACTIVE', 'gallardo-dev'),
  ('soporte-remoto', 'support', 'Atención remota para fallas de software, correo y ofimática.', 'Soporte técnico remoto', 45, CURDATE() - INTERVAL 25 DAY, 'ACTIVE', 'gallardo-dev');

INSERT IGNORE INTO products (id, brand, model, stock) VALUES
  ('lenovo-thinkpad-e14', 'Lenovo', 'ThinkPad E14 Gen 5', 5),
  ('logitech-mx-keys-s', 'Logitech', 'MX Keys S', 14),
  ('dell-inspiron-15', 'Dell', 'Inspiron 15 3530', 0),
  ('iphone-13-128', 'Apple', 'iPhone 13', 3),
  ('samsung-galaxy-s23-fe', 'Samsung', 'Galaxy S23 FE', 6),
  ('mikrotik-hap-ax2', 'MikroTik', 'hAP ax2', 7),
  ('ubiquiti-u6-lite', 'Ubiquiti', 'UniFi U6 Lite', 4),
  ('brother-dcp-t720dw', 'Brother', 'DCP-T720DW', 5),
  ('aoc-24g2', 'AOC', '24G2', 8);

INSERT IGNORE INTO tech_services (id, pricing, coverage, modality, estimated_duration) VALUES
  ('armado-pc-medida', 'FIXED', 'Taller en Lince', NULL, NULL),
  ('reparacion-pantalla', 'FROM', 'Taller en Los Olivos', NULL, NULL),
  ('wifi-mesh-hogar', 'FROM', 'Lima Norte y Cercado', NULL, NULL),
  ('mantenimiento-impresoras', 'FIXED', 'Lima Metropolitana', NULL, NULL),
  ('tienda-online', 'FROM', 'Remoto', NULL, NULL),
  ('sistema-inventario', 'FROM', 'Remoto', NULL, NULL),
  ('soporte-remoto', 'HOURLY', 'Remoto', NULL, NULL);

INSERT IGNORE INTO product_specifications (product_id, position, spec_name, spec_value, spec_unit) VALUES
  ('lenovo-thinkpad-e14', 0, 'Procesador', 'Intel Core i7-1355U', NULL),
  ('lenovo-thinkpad-e14', 1, 'RAM', '16 GB DDR4', NULL),
  ('lenovo-thinkpad-e14', 2, 'Almacenamiento', '512 GB SSD', NULL),
  ('lenovo-thinkpad-e14', 3, 'Pantalla', '14" WUXGA', NULL),
  ('logitech-mx-keys-s', 0, 'Conexión', 'Bluetooth y receptor USB', NULL),
  ('logitech-mx-keys-s', 1, 'Batería', 'Hasta 10 días con luz', NULL),
  ('logitech-mx-keys-s', 2, 'Distribución', 'Español latino', NULL),
  ('dell-inspiron-15', 0, 'Procesador', 'Intel Core i5-1335U', NULL),
  ('dell-inspiron-15', 1, 'RAM', '8 GB DDR4', NULL),
  ('dell-inspiron-15', 2, 'Almacenamiento', '512 GB SSD', NULL),
  ('iphone-13-128', 0, 'Pantalla', '6.1" Super Retina XDR', NULL),
  ('iphone-13-128', 1, 'Procesador', 'A15 Bionic', NULL),
  ('iphone-13-128', 2, 'Almacenamiento', '128 GB', NULL),
  ('iphone-13-128', 3, 'Batería', '90 % o más de salud', NULL),
  ('samsung-galaxy-s23-fe', 0, 'Pantalla', '6.4" Dynamic AMOLED 120 Hz', NULL),
  ('samsung-galaxy-s23-fe', 1, 'RAM', '8 GB', NULL),
  ('samsung-galaxy-s23-fe', 2, 'Almacenamiento', '256 GB', NULL),
  ('samsung-galaxy-s23-fe', 3, 'Cámara principal', '50 MP con OIS', NULL),
  ('mikrotik-hap-ax2', 0, 'Estándar', 'Wi-Fi 6', NULL),
  ('mikrotik-hap-ax2', 1, 'Puertos', '5 Gigabit', NULL),
  ('mikrotik-hap-ax2', 2, 'Bandas', '2.4 GHz y 5 GHz', NULL),
  ('ubiquiti-u6-lite', 0, 'Estándar', 'Wi-Fi 6', NULL),
  ('ubiquiti-u6-lite', 1, 'Alimentación', 'PoE', NULL),
  ('ubiquiti-u6-lite', 2, 'Velocidad', '1.5 Gbps', NULL),
  ('brother-dcp-t720dw', 0, 'Tipo', 'Multifuncional a color', NULL),
  ('brother-dcp-t720dw', 1, 'Velocidad', '30 ppm en negro', NULL),
  ('brother-dcp-t720dw', 2, 'Dúplex', 'Automático', NULL),
  ('brother-dcp-t720dw', 3, 'Conectividad', 'USB, Wi-Fi', NULL),
  ('aoc-24g2', 0, 'Tamaño', '23.8 pulgadas', NULL),
  ('aoc-24g2', 1, 'Frecuencia', '144 Hz', NULL),
  ('aoc-24g2', 2, 'Panel', 'IPS', NULL),
  ('aoc-24g2', 3, 'Conexiones', 'HDMI x2, DisplayPort, VGA', NULL);

INSERT IGNORE INTO orders (id, client_id, order_date, total, payment_method) VALUES
  (101, 'team-esteban-client', CURDATE() - INTERVAL 40 DAY, 2599, 'CARD'),
  (102, 'team-esteban-client', CURDATE() - INTERVAL 12 DAY, 1197, 'TRANSFER'),
  (103, 'team-leyla-client', CURDATE() - INTERVAL 20 DAY, 3749, 'CARD'),
  (104, 'team-carlos-client', CURDATE() - INTERVAL 90 DAY, 1099, 'CASH'),
  (105, 'team-carlos-client', CURDATE() - INTERVAL 50 DAY, 1598, 'TRANSFER'),
  (106, 'team-carlos-client', CURDATE() - INTERVAL 5 DAY, 529, 'CARD'),
  (107, 'team-esperanza-client', CURDATE() - INTERVAL 15 DAY, 2199, 'CARD');

INSERT IGNORE INTO order_details (id, order_id, listing_id, name, quantity, unit_price, subtotal) VALUES
  (101, 101, 'iphone-13-128', 'iPhone 13 128 GB reacondicionado', 1, 2599, 2599),
  (102, 102, 'mikrotik-hap-ax2', 'Router MikroTik hAP ax2', 1, 459, 459),
  (103, 102, 'kingston-nv2-1tb', 'SSD Kingston NV2 1 TB', 1, 299, 299),
  (104, 102, 'logitech-mx-keys-s', 'Teclado Logitech MX Keys S', 1, 459, 459),
  (105, 103, 'lenovo-thinkpad-e14', 'Laptop Lenovo ThinkPad E14 Gen 5', 1, 3290, 3290),
  (106, 103, 'logitech-mx-keys-s', 'Teclado Logitech MX Keys S', 1, 459, 459),
  (107, 104, 'brother-dcp-t720dw', 'Impresora Brother DCP-T720DW', 1, 1099, 1099),
  (108, 105, 'aoc-24g2', 'Monitor AOC 24G2', 2, 799, 1598),
  (109, 106, 'ubiquiti-u6-lite', 'Access point Ubiquiti UniFi U6 Lite', 1, 529, 529),
  (110, 107, 'samsung-galaxy-s23-fe', 'Samsung Galaxy S23 FE', 1, 2199, 2199);

INSERT IGNORE INTO quote_requests (id, client_id, listing_id, request_date, quantity, requirement, status) VALUES
  (101, 'team-esteban-client', 'tienda-online', CURDATE() - INTERVAL 8 DAY, 1, 'Tienda para vender accesorios de cómputo, con unos 80 productos y pago con Yape.', 'ANSWERED'),
  (102, 'team-esteban-client', 'mantenimiento-impresoras', CURDATE() - INTERVAL 2 DAY, 4, 'Cuatro impresoras de tinta en una oficina de Lince, de preferencia un sábado.', 'SENT'),
  (103, 'team-leyla-client', 'wifi-mesh-hogar', CURDATE() - INTERVAL 3 DAY, 1, 'Casa de tres pisos en Los Olivos; la señal no llega al último piso.', 'SENT'),
  (104, 'team-carlos-client', 'armado-pc-medida', CURDATE() - INTERVAL 10 DAY, 1, 'PC para edición de video con Ryzen 7 y RTX 4060; yo llevo las piezas.', 'ANSWERED'),
  (105, 'team-carlos-client', 'iphone-13-128', CURDATE() - INTERVAL 70 DAY, 6, 'Seis equipos para el área de ventas de la empresa, con factura.', 'ANSWERED'),
  (106, 'team-esperanza-client', 'sistema-inventario', CURDATE() - INTERVAL 1 DAY, 1, 'Inventario para dos locales de venta de útiles en Breña, con reportes semanales.', 'SENT'),
  (107, 'team-benjamin-client', 'lenovo-thinkpad-e14', CURDATE(), 3, 'Tres laptops para un equipo de desarrollo, con 16 GB de RAM como mínimo.', 'SENT'),
  (108, 'team-benjamin-client', 'ubiquiti-u6-lite', CURDATE() - INTERVAL 6 DAY, 2, 'Dos access points para un coworking de 150 m², con instalación.', 'ANSWERED');

INSERT IGNORE INTO quotes (request_id, issue_date, validity_days, subtotal, igv, total, conditions, notes) VALUES
  (101, CURDATE() - INTERVAL 7 DAY, 30, 2542.37, 457.63, 3000, 'Entrega en 4 semanas. 50 % al inicio y 50 % al entregar.', 'Incluye dominio y hosting del primer año.'),
  (104, CURDATE() - INTERVAL 9 DAY, 15, 101.69, 18.31, 120, 'Entrega en 2 días hábiles desde que llegan las piezas.', 'Incluye pruebas de estrés y Windows sin activar.'),
  (105, CURDATE() - INTERVAL 69 DAY, 20, 12779.66, 2300.34, 15080, 'Recojo en tienda. Garantía de 6 meses por equipo.', 'Precio por volumen: S/ 2 513 por unidad.'),
  (108, CURDATE() - INTERVAL 5 DAY, 20, 1101.69, 198.31, 1300, 'Instalación en un día. Cableado hasta 20 m por equipo.', 'Incluye configuración de la red de invitados.');

INSERT IGNORE INTO reviews (client_id, target_id, rating, comment, review_date) VALUES
  ('team-esteban-client', 'iphone-13-128', 5, 'Llegó con la batería al 94 %, como decía la publicación.', CURDATE() - INTERVAL 35 DAY),
  ('team-esteban-client', 'condori-redes', 4, 'Buen router y me ayudaron a configurarlo por teléfono.', CURDATE() - INTERVAL 10 DAY),
  ('team-leyla-client', 'lenovo-thinkpad-e14', 5, 'Rápida y muy buen teclado. La entregaron en Los Olivos sin costo.', CURDATE() - INTERVAL 15 DAY),
  ('team-leyla-client', 'abanto-tech', 5, 'Respondieron todas mis dudas antes de comprar.', CURDATE() - INTERVAL 15 DAY),
  ('team-carlos-client', 'brother-dcp-t720dw', 4, 'Imprime bien a doble cara. El software para Windows es algo lento.', CURDATE() - INTERVAL 80 DAY),
  ('team-carlos-client', 'aoc-24g2', 5, 'Dos monitores idénticos, sin píxeles muertos.', CURDATE() - INTERVAL 45 DAY),
  ('team-carlos-client', 'machado-print', 3, 'Buenos productos, pero el envío se demoró dos días.', CURDATE() - INTERVAL 45 DAY),
  ('team-esperanza-client', 'samsung-galaxy-s23-fe', 4, 'Muy buena cámara. Se calienta un poco al grabar en 4K.', CURDATE() - INTERVAL 10 DAY);

INSERT IGNORE INTO points_movements (id, user_id, movement_date, description, points, type, benefit_id) VALUES
  ('team-pts-001', 'team-esteban-client', CURDATE() - INTERVAL 40 DAY, 'Compra TL-2026-0101', 259, 'EARN', NULL),
  ('team-pts-002', 'team-esteban-client', CURDATE() - INTERVAL 35 DAY, 'Bono por reseña publicada', 50, 'EARN', NULL),
  ('team-pts-003', 'team-esteban-client', CURDATE() - INTERVAL 20 DAY, 'Canje: Respuesta prioritaria a tus cotizaciones', -150, 'REDEEM', 'priority-quotes'),
  ('team-pts-004', 'team-esteban-client', CURDATE() - INTERVAL 12 DAY, 'Compra TL-2026-0102', 119, 'EARN', NULL),
  ('team-pts-005', 'team-esteban-client', CURDATE() - INTERVAL 10 DAY, 'Bono por reseña publicada', 50, 'EARN', NULL),
  ('team-pts-006', 'team-leyla-client', CURDATE() - INTERVAL 20 DAY, 'Compra TL-2026-0103', 374, 'EARN', NULL),
  ('team-pts-007', 'team-leyla-client', CURDATE() - INTERVAL 15 DAY, 'Bono por reseña publicada', 50, 'EARN', NULL),
  ('team-pts-008', 'team-leyla-client', CURDATE() - INTERVAL 15 DAY, 'Bono por reseña publicada', 50, 'EARN', NULL),
  ('team-pts-009', 'team-carlos-client', CURDATE() - INTERVAL 90 DAY, 'Compra TL-2026-0104', 109, 'EARN', NULL),
  ('team-pts-010', 'team-carlos-client', CURDATE() - INTERVAL 80 DAY, 'Bono por reseña publicada', 50, 'EARN', NULL),
  ('team-pts-011', 'team-carlos-client', CURDATE() - INTERVAL 50 DAY, 'Compra TL-2026-0105', 159, 'EARN', NULL),
  ('team-pts-012', 'team-carlos-client', CURDATE() - INTERVAL 45 DAY, 'Bono por reseña publicada', 50, 'EARN', NULL),
  ('team-pts-013', 'team-carlos-client', CURDATE() - INTERVAL 45 DAY, 'Bono por reseña publicada', 50, 'EARN', NULL),
  ('team-pts-014', 'team-carlos-client', CURDATE() - INTERVAL 30 DAY, 'Canje: Envío gratis en tu próxima compra', -150, 'REDEEM', 'free-shipping'),
  ('team-pts-015', 'team-carlos-client', CURDATE() - INTERVAL 5 DAY, 'Compra TL-2026-0106', 52, 'EARN', NULL),
  ('team-pts-016', 'team-esperanza-client', CURDATE() - INTERVAL 15 DAY, 'Compra TL-2026-0107', 219, 'EARN', NULL),
  ('team-pts-017', 'team-esperanza-client', CURDATE() - INTERVAL 10 DAY, 'Bono por reseña publicada', 50, 'EARN', NULL);
