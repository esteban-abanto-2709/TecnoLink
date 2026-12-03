SET NAMES utf8mb4;

INSERT IGNORE INTO users (id, active, email, first_name, last_name, password, phone, registered_on) VALUES
  ('demo-client', b'1', 'cliente@tecnolink.pe', 'Demo', 'Cliente', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', '999111222', CURDATE()),
  ('demo-admin', b'1', 'admin@tecnolink.pe', 'Demo', 'Admin', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', '999555666', CURDATE()),
  ('techperu', b'1', 'ventas@techperu.pe', 'Importaciones', 'TechPerú', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', '(01) 562 4471', CURDATE()),
  ('compuzone', b'1', 'ventas@compuzone.pe', 'CompuZone', 'Ventas', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', '(01) 428 9013', CURDATE()),
  ('digitalstore', b'1', 'ventas@digitalstore.pe', 'Digital', 'Store Perú', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', '987 314 220', CURDATE()),
  ('redesandinas', b'1', 'ventas@redesandinas.pe', 'Redes', 'Andinas', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', '(01) 476 8852', CURDATE()),
  ('soportelima', b'1', 'ventas@soportelima.pe', 'Soporte', 'Lima', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', '961 208 447', CURDATE()),
  ('client-marco-t', b'1', 'marco-t@cliente.tecnolink.pe', 'Marco', 'T.', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', NULL, CURDATE()),
  ('client-karina-p', b'1', 'karina-p@cliente.tecnolink.pe', 'Karina', 'P.', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', NULL, CURDATE()),
  ('client-jhon-a', b'1', 'jhon-a@cliente.tecnolink.pe', 'Jhon', 'A.', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', NULL, CURDATE()),
  ('client-diego-r', b'1', 'diego-r@cliente.tecnolink.pe', 'Diego', 'R.', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', NULL, CURDATE()),
  ('client-fiorella-s', b'1', 'fiorella-s@cliente.tecnolink.pe', 'Fiorella', 'S.', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', NULL, CURDATE()),
  ('client-luis-m', b'1', 'luis-m@cliente.tecnolink.pe', 'Luis', 'M.', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', NULL, CURDATE()),
  ('client-ana-c', b'1', 'ana-c@cliente.tecnolink.pe', 'Ana', 'C.', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', NULL, CURDATE()),
  ('client-rosa-v', b'1', 'rosa-v@cliente.tecnolink.pe', 'Rosa', 'V.', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', NULL, CURDATE()),
  ('client-pedro-q', b'1', 'pedro-q@cliente.tecnolink.pe', 'Pedro', 'Q.', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', NULL, CURDATE()),
  ('client-elena-g', b'1', 'elena-g@cliente.tecnolink.pe', 'Elena', 'G.', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', NULL, CURDATE()),
  ('client-estudio-ramirez', b'1', 'estudio-ramirez@cliente.tecnolink.pe', 'Estudio', 'Ramírez', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', NULL, CURDATE()),
  ('client-carlos-b', b'1', 'carlos-b@cliente.tecnolink.pe', 'Carlos', 'B.', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', NULL, CURDATE()),
  ('client-milagros-h', b'1', 'milagros-h@cliente.tecnolink.pe', 'Milagros', 'H.', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', NULL, CURDATE()),
  ('client-sergio-n', b'1', 'sergio-n@cliente.tecnolink.pe', 'Sergio', 'N.', '$2a$10$h5sdBvuql9u983B6YuULve0K4Nzns45Qy28tDgygW7k4GWl0D1Zdq', NULL, CURDATE());

INSERT IGNORE INTO clients (id, dni, address, region) VALUES
  ('demo-client', '12345678', 'Av. Arequipa 123', 'Lima'),
  ('client-marco-t', NULL, NULL, 'Lima'),
  ('client-karina-p', NULL, NULL, 'Lima'),
  ('client-jhon-a', NULL, NULL, 'Lima'),
  ('client-diego-r', NULL, NULL, 'Lima'),
  ('client-fiorella-s', NULL, NULL, 'Lima'),
  ('client-luis-m', NULL, NULL, 'Lima'),
  ('client-ana-c', NULL, NULL, 'Lima'),
  ('client-rosa-v', NULL, NULL, 'Lima'),
  ('client-pedro-q', NULL, NULL, 'Lima'),
  ('client-elena-g', NULL, NULL, 'Lima'),
  ('client-estudio-ramirez', NULL, NULL, 'Lima'),
  ('client-carlos-b', NULL, NULL, 'Lima'),
  ('client-milagros-h', NULL, NULL, 'Lima'),
  ('client-sergio-n', NULL, NULL, 'Lima');

INSERT IGNORE INTO administrators (id, position) VALUES
  ('demo-admin', 'Moderador');

INSERT IGNORE INTO suppliers (id, name, ruc, status, description, district, region, since_year) VALUES
  ('techperu', 'Importaciones TechPerú', '20553417802', 'VERIFIED', 'Importador de equipos de cómputo con tienda física y garantía propia de 12 meses.', 'San Miguel', 'Lima', 2016),
  ('compuzone', 'CompuZone', '20481936275', 'VERIFIED', 'Venta de componentes y armado de equipos a medida en la galería Wilson.', 'Cercado de Lima', 'Lima', 2011),
  ('digitalstore', 'Digital Store Perú', '20604158293', 'PENDING', 'Celulares y accesorios liberados, con planes de cambio y reparación.', 'Miraflores', 'Lima', 2019),
  ('redesandinas', 'Redes Andinas', '20512873604', 'VERIFIED', 'Cableado estructurado, cámaras y redes para oficinas y locales comerciales.', 'San Borja', 'Lima', 2014),
  ('soportelima', 'Soporte Lima', '10457821936', 'PENDING', 'Servicio técnico a domicilio para equipos de cómputo y periféricos.', 'Santiago de Surco', 'Lima', 2020);

INSERT IGNORE INTO categories (id, active, description, kind, name) VALUES
  ('laptops', b'1', 'Laptops', 'PRODUCT', 'Laptops'),
  ('smartphones', b'1', 'Celulares', 'PRODUCT', 'Celulares'),
  ('monitors', b'1', 'Monitores', 'PRODUCT', 'Monitores'),
  ('printers', b'1', 'Impresoras', 'PRODUCT', 'Impresoras'),
  ('components', b'1', 'Componentes', 'PRODUCT', 'Componentes'),
  ('networking', b'1', 'Redes', 'PRODUCT', 'Redes'),
  ('support', b'1', 'Soporte técnico', 'SERVICE', 'Soporte técnico'),
  ('installation', b'1', 'Instalación', 'SERVICE', 'Instalación'),
  ('development', b'1', 'Desarrollo', 'SERVICE', 'Desarrollo');

INSERT IGNORE INTO listings (id, category_id, description, name, price, published_on, status, supplier_id) VALUES
  ('lenovo-ideapad-3', 'laptops', 'Laptop para estudio y trabajo de oficina, liviana y con buena autonomía.', 'Laptop Lenovo IdeaPad 3 15', 1899, CURDATE(), 'ACTIVE', 'techperu'),
  ('hp-pavilion-14', 'laptops', 'Equipo compacto de 14 pulgadas, pensado para quien se mueve todo el día.', 'Laptop HP Pavilion 14', 2399, CURDATE(), 'ACTIVE', 'techperu'),
  ('asus-tuf-a15', 'laptops', 'Laptop gamer con gráfica dedicada, también usada para diseño y render.', 'Laptop ASUS TUF Gaming A15', 4290, CURDATE(), 'ACTIVE', 'compuzone'),
  ('acer-aspire-3', 'laptops', 'La opción de entrada para tareas de ofimática, navegación y clases virtuales.', 'Laptop Acer Aspire 3', 1549, CURDATE(), 'ACTIVE', 'compuzone'),
  ('samsung-galaxy-a55', 'smartphones', 'Gama media con pantalla AMOLED y cámara estabilizada.', 'Samsung Galaxy A55', 1599, CURDATE(), 'ACTIVE', 'digitalstore'),
  ('xiaomi-redmi-note-13', 'smartphones', 'Equipo de precio contenido con buena batería y carga rápida.', 'Xiaomi Redmi Note 13', 899, CURDATE(), 'ACTIVE', 'digitalstore'),
  ('motorola-g84', 'smartphones', 'Android limpio, sin capa pesada, con buena autonomía.', 'Motorola Moto G84', 1049, CURDATE(), 'ACTIVE', 'digitalstore'),
  ('lg-ultragear-24', 'monitors', 'Monitor de 24 pulgadas con alta frecuencia de refresco.', 'Monitor LG UltraGear 24', 749, CURDATE(), 'ACTIVE', 'compuzone'),
  ('samsung-monitor-27', 'monitors', 'Pantalla amplia para oficina, con marco delgado en tres lados.', 'Monitor Samsung Essential 27', 899, CURDATE(), 'ACTIVE', 'techperu'),
  ('epson-l3250', 'printers', 'Multifuncional de tinta continua, la más usada en oficinas pequeñas.', 'Impresora Epson EcoTank L3250', 749, CURDATE(), 'ACTIVE', 'techperu'),
  ('hp-laserjet-m141w', 'printers', 'Láser monocromática para alto volumen de documentos.', 'Impresora HP LaserJet M141w', 649, CURDATE(), 'ACTIVE', 'compuzone'),
  ('kingston-fury-16', 'components', 'Módulo DDR4 para ampliar la memoria de laptops y PC de escritorio.', 'Memoria RAM Kingston Fury 16 GB', 279, CURDATE(), 'ACTIVE', 'compuzone'),
  ('kingston-nv2-1tb', 'components', 'Unidad NVMe para revivir equipos con disco mecánico.', 'SSD Kingston NV2 1 TB', 299, CURDATE(), 'ACTIVE', 'compuzone'),
  ('tplink-archer-c80', 'networking', 'Router de doble banda para departamentos y oficinas pequeñas.', 'Router TP-Link Archer C80', 249, CURDATE(), 'ACTIVE', 'redesandinas'),
  ('soporte-domicilio', 'support', 'Diagnóstico y solución de fallas de software o hardware en el lugar del cliente.', 'Soporte técnico a domicilio', 60, CURDATE(), 'ACTIVE', 'soportelima'),
  ('mantenimiento-laptop', 'support', 'Limpieza interna, cambio de pasta térmica y revisión general del equipo.', 'Mantenimiento preventivo de laptop', 90, CURDATE(), 'ACTIVE', 'soportelima'),
  ('recuperacion-datos', 'support', 'Rescate de archivos en discos dañados o unidades formateadas por error.', 'Recuperación de datos', 150, CURDATE(), 'ACTIVE', 'compuzone'),
  ('cableado-oficina', 'installation', 'Cableado estructurado, certificación de puntos y configuración de equipos.', 'Instalación de red cableada para oficina', 450, CURDATE(), 'ACTIVE', 'redesandinas'),
  ('camaras-seguridad', 'installation', 'Instalación de cámaras, grabador y acceso remoto desde el celular.', 'Instalación de cámaras de seguridad', 600, CURDATE(), 'ACTIVE', 'redesandinas'),
  ('web-informativa', 'development', 'Sitio de hasta cinco secciones, adaptable a celular, con dominio y hosting del primer año.', 'Desarrollo de página web informativa', 1200, CURDATE(), 'ACTIVE', 'digitalstore');

INSERT IGNORE INTO products (id, brand, model, stock) VALUES
  ('lenovo-ideapad-3', 'Lenovo', NULL, 10),
  ('hp-pavilion-14', 'HP', NULL, 10),
  ('asus-tuf-a15', 'ASUS', NULL, 10),
  ('acer-aspire-3', 'Acer', NULL, 10),
  ('samsung-galaxy-a55', 'Samsung', NULL, 10),
  ('xiaomi-redmi-note-13', 'Xiaomi', NULL, 10),
  ('motorola-g84', 'Motorola', NULL, 10),
  ('lg-ultragear-24', 'LG', NULL, 10),
  ('samsung-monitor-27', 'Samsung', NULL, 10),
  ('epson-l3250', 'Epson', NULL, 10),
  ('hp-laserjet-m141w', 'HP', NULL, 10),
  ('kingston-fury-16', 'Kingston', NULL, 10),
  ('kingston-nv2-1tb', 'Kingston', NULL, 10),
  ('tplink-archer-c80', 'TP-Link', NULL, 10);

INSERT IGNORE INTO tech_services (id, pricing, coverage, modality, estimated_duration) VALUES
  ('soporte-domicilio', 'HOURLY', 'Lima Metropolitana', NULL, NULL),
  ('mantenimiento-laptop', 'FIXED', 'Surco, San Borja, Miraflores y alrededores', NULL, NULL),
  ('recuperacion-datos', 'FROM', 'Solo en taller, Cercado de Lima', NULL, NULL),
  ('cableado-oficina', 'FROM', 'Lima Metropolitana y Callao', NULL, NULL),
  ('camaras-seguridad', 'FROM', 'Lima Metropolitana', NULL, NULL),
  ('web-informativa', 'FROM', 'Remoto', NULL, NULL);

INSERT IGNORE INTO product_specifications (product_id, position, spec_name, spec_value, spec_unit) VALUES
  ('lenovo-ideapad-3', 0, 'Procesador', 'Intel Core i5-1235U', NULL),
  ('lenovo-ideapad-3', 1, 'RAM', '8 GB DDR4', NULL),
  ('lenovo-ideapad-3', 2, 'Almacenamiento', '512 GB SSD', NULL),
  ('lenovo-ideapad-3', 3, 'Pantalla', '15.6" Full HD', NULL),
  ('lenovo-ideapad-3', 4, 'Tarjeta gráfica', 'Intel Iris Xe', NULL),
  ('lenovo-ideapad-3', 5, 'Batería', 'Hasta 7 horas', NULL),
  ('hp-pavilion-14', 0, 'Procesador', 'AMD Ryzen 5 7530U', NULL),
  ('hp-pavilion-14', 1, 'RAM', '16 GB DDR4', NULL),
  ('hp-pavilion-14', 2, 'Almacenamiento', '512 GB SSD', NULL),
  ('hp-pavilion-14', 3, 'Pantalla', '14" Full HD', NULL),
  ('hp-pavilion-14', 4, 'Tarjeta gráfica', 'AMD Radeon integrada', NULL),
  ('hp-pavilion-14', 5, 'Batería', 'Hasta 9 horas', NULL),
  ('asus-tuf-a15', 0, 'Procesador', 'AMD Ryzen 7 7435HS', NULL),
  ('asus-tuf-a15', 1, 'RAM', '16 GB DDR5', NULL),
  ('asus-tuf-a15', 2, 'Almacenamiento', '1 TB SSD', NULL),
  ('asus-tuf-a15', 3, 'Pantalla', '15.6" Full HD 144 Hz', NULL),
  ('asus-tuf-a15', 4, 'Tarjeta gráfica', 'NVIDIA RTX 4050 6 GB', NULL),
  ('asus-tuf-a15', 5, 'Batería', 'Hasta 5 horas', NULL),
  ('acer-aspire-3', 0, 'Procesador', 'Intel Core i3-1215U', NULL),
  ('acer-aspire-3', 1, 'RAM', '8 GB DDR4', NULL),
  ('acer-aspire-3', 2, 'Almacenamiento', '256 GB SSD', NULL),
  ('acer-aspire-3', 3, 'Pantalla', '15.6" Full HD', NULL),
  ('acer-aspire-3', 4, 'Tarjeta gráfica', 'Intel UHD', NULL),
  ('acer-aspire-3', 5, 'Batería', 'Hasta 6 horas', NULL),
  ('samsung-galaxy-a55', 0, 'Pantalla', '6.6" Super AMOLED 120 Hz', NULL),
  ('samsung-galaxy-a55', 1, 'Procesador', 'Exynos 1480', NULL),
  ('samsung-galaxy-a55', 2, 'RAM', '8 GB', NULL),
  ('samsung-galaxy-a55', 3, 'Almacenamiento', '256 GB', NULL),
  ('samsung-galaxy-a55', 4, 'Cámara principal', '50 MP con OIS', NULL),
  ('samsung-galaxy-a55', 5, 'Batería', '5000 mAh', NULL),
  ('xiaomi-redmi-note-13', 0, 'Pantalla', '6.67" AMOLED 120 Hz', NULL),
  ('xiaomi-redmi-note-13', 1, 'Procesador', 'Snapdragon 685', NULL),
  ('xiaomi-redmi-note-13', 2, 'RAM', '8 GB', NULL),
  ('xiaomi-redmi-note-13', 3, 'Almacenamiento', '256 GB', NULL),
  ('xiaomi-redmi-note-13', 4, 'Cámara principal', '108 MP', NULL),
  ('xiaomi-redmi-note-13', 5, 'Batería', '5000 mAh', NULL),
  ('motorola-g84', 0, 'Pantalla', '6.5" pOLED 120 Hz', NULL),
  ('motorola-g84', 1, 'Procesador', 'Snapdragon 695', NULL),
  ('motorola-g84', 2, 'RAM', '12 GB', NULL),
  ('motorola-g84', 3, 'Almacenamiento', '256 GB', NULL),
  ('motorola-g84', 4, 'Cámara principal', '50 MP con OIS', NULL),
  ('motorola-g84', 5, 'Batería', '5000 mAh', NULL),
  ('lg-ultragear-24', 0, 'Tamaño', '23.8 pulgadas', NULL),
  ('lg-ultragear-24', 1, 'Resolución', '1920 x 1080', NULL),
  ('lg-ultragear-24', 2, 'Frecuencia', '144 Hz', NULL),
  ('lg-ultragear-24', 3, 'Panel', 'IPS', NULL),
  ('lg-ultragear-24', 4, 'Conexiones', 'HDMI x2, DisplayPort', NULL),
  ('samsung-monitor-27', 0, 'Tamaño', '27 pulgadas', NULL),
  ('samsung-monitor-27', 1, 'Resolución', '1920 x 1080', NULL),
  ('samsung-monitor-27', 2, 'Frecuencia', '75 Hz', NULL),
  ('samsung-monitor-27', 3, 'Panel', 'IPS', NULL),
  ('samsung-monitor-27', 4, 'Conexiones', 'HDMI, VGA', NULL),
  ('epson-l3250', 0, 'Tipo', 'Multifuncional a color', NULL),
  ('epson-l3250', 1, 'Velocidad', '33 ppm en negro', NULL),
  ('epson-l3250', 2, 'Conectividad', 'USB, Wi-Fi', NULL),
  ('epson-l3250', 3, 'Dúplex', 'Manual', NULL),
  ('hp-laserjet-m141w', 0, 'Tipo', 'Multifuncional monocromática', NULL),
  ('hp-laserjet-m141w', 1, 'Velocidad', '20 ppm', NULL),
  ('hp-laserjet-m141w', 2, 'Conectividad', 'USB, Wi-Fi', NULL),
  ('hp-laserjet-m141w', 3, 'Dúplex', 'Manual', NULL),
  ('kingston-fury-16', 0, 'Capacidad', '16 GB', NULL),
  ('kingston-fury-16', 1, 'Tipo', 'DDR4', NULL),
  ('kingston-fury-16', 2, 'Velocidad', '3200 MHz', NULL),
  ('kingston-fury-16', 3, 'Formato', 'SODIMM', NULL),
  ('kingston-nv2-1tb', 0, 'Capacidad', '1 TB', NULL),
  ('kingston-nv2-1tb', 1, 'Interfaz', 'PCIe 4.0 NVMe', NULL),
  ('kingston-nv2-1tb', 2, 'Lectura', '3500 MB/s', NULL),
  ('kingston-nv2-1tb', 3, 'Formato', 'M.2 2280', NULL),
  ('tplink-archer-c80', 0, 'Bandas', '2.4 GHz y 5 GHz', NULL),
  ('tplink-archer-c80', 1, 'Velocidad', '1900 Mbps', NULL),
  ('tplink-archer-c80', 2, 'Puertos', '4 LAN Gigabit', NULL),
  ('tplink-archer-c80', 3, 'Antenas', '4 externas', NULL);

INSERT IGNORE INTO reviews (client_id, target_id, rating, comment, review_date) VALUES
  ('client-marco-t', 'lenovo-ideapad-3', 5, 'Llegó sellada y con boleta. Va bien para trabajo de oficina.', '2026-07-14'),
  ('client-karina-p', 'lenovo-ideapad-3', 4, 'Buena laptop, aunque con 8 GB se queda corta si abres mucho Chrome.', '2026-06-30'),
  ('client-jhon-a', 'lenovo-ideapad-3', 5, 'El proveedor respondió rápido las dudas antes de comprar.', '2026-06-11'),
  ('client-diego-r', 'asus-tuf-a15', 5, 'Corre todo lo que le pongo. Calienta, pero es normal en gamer.', '2026-08-02'),
  ('client-fiorella-s', 'asus-tuf-a15', 4, 'Excelente rendimiento, la batería dura poco fuera del cargador.', '2026-07-21'),
  ('client-luis-m', 'samsung-galaxy-a55', 4, 'La pantalla se ve muy bien. El equipo vino liberado como decía.', '2026-08-09'),
  ('client-ana-c', 'samsung-galaxy-a55', 3, 'Buen celular, pero demoraron dos días más de lo acordado.', '2026-07-05'),
  ('client-rosa-v', 'epson-l3250', 5, 'La tinta rinde muchísimo, ya no compro cartuchos.', '2026-08-18'),
  ('client-pedro-q', 'epson-l3250', 4, 'Fácil de configurar por Wi-Fi. Imprime lento a color.', '2026-05-27'),
  ('client-elena-g', 'soporte-domicilio', 5, 'Vino el mismo día y dejó la PC funcionando. Cobró lo acordado.', '2026-08-12'),
  ('client-estudio-ramirez', 'cableado-oficina', 5, 'Dejaron doce puntos certificados y ordenados. Muy profesional.', '2026-07-29'),
  ('client-carlos-b', 'techperu', 5, 'Tres compras y ningún problema. Respetan la garantía.', '2026-08-20'),
  ('client-milagros-h', 'techperu', 4, 'Precios competitivos, la tienda es pequeña pero atienden bien.', '2026-06-15'),
  ('client-sergio-n', 'digitalstore', 3, 'El equipo llegó bien, pero la comunicación fue lenta.', '2026-07-08');

INSERT IGNORE INTO quote_requests (id, client_id, listing_id, request_date, quantity, requirement, status) VALUES
  (1, 'demo-client', 'lenovo-ideapad-3', CURDATE() - INTERVAL 6 DAY, 5, 'Cinco equipos para el área administrativa, con factura.', 'ANSWERED'),
  (2, 'demo-client', 'cableado-oficina', CURDATE() - INTERVAL 1 DAY, 1, 'Oficina de 120 m² en San Isidro, aproximadamente 14 puntos.', 'SENT'),
  (3, 'demo-client', 'epson-l3250', CURDATE(), 3, 'Tres impresoras para un estudio contable en Jesús María. Necesito factura y entrega esta semana.', 'SENT'),
  (4, 'demo-client', 'epson-l3250', CURDATE() - INTERVAL 88 DAY, 2, 'Dos impresoras para sede secundaria.', 'ANSWERED');

INSERT IGNORE INTO quotes (request_id, issue_date, validity_days, subtotal, igv, total, conditions, notes) VALUES
  (1, CURDATE() - INTERVAL 6 DAY, 22, 7622.88, 1372.12, 8995, 'Entrega en 5 días hábiles. Garantía de 12 meses por equipo.', 'Incluye instalación de Office en los cinco equipos.'),
  (4, CURDATE() - INTERVAL 88 DAY, 28, 1228.81, 221.19, 1450, 'Recojo en tienda. No incluye envío.', 'Precio sujeto a disponibilidad de stock.');

INSERT IGNORE INTO orders (id, client_id, order_date, total, payment_method) VALUES
  (1, 'demo-client', '2026-08-18', 749, 'TRANSFER'),
  (2, 'demo-client', '2026-07-14', 2178, 'TRANSFER');

INSERT IGNORE INTO order_details (id, order_id, listing_id, name, quantity, unit_price, subtotal) VALUES
  (1, 1, 'epson-l3250', 'Impresora Epson EcoTank L3250', 1, 749, 749),
  (2, 2, 'lenovo-ideapad-3', 'Laptop Lenovo IdeaPad 3 15', 1, 1899, 1899),
  (3, 2, 'kingston-fury-16', 'Memoria RAM Kingston Fury 16 GB', 1, 279, 279);

INSERT IGNORE INTO benefits (id, name, description, cost) VALUES
  ('priority-quotes', 'Respuesta prioritaria a tus cotizaciones', 'Tus solicitudes se muestran primero en la bandeja del proveedor durante un mes.', 150),
  ('free-shipping', 'Envío gratis en tu próxima compra', 'Cubre el envío dentro de Lima Metropolitana, sin monto mínimo.', 150),
  ('coupon-50', 'Cupón de S/ 50 de descuento', 'Se aplica sobre compras mayores a S/ 300.', 500),
  ('extended-warranty', 'Garantía extendida de 6 meses', 'Extiende la garantía del proveedor en un equipo que ya compraste.', 800),
  ('maintenance', 'Mantenimiento preventivo gratis', 'Una visita técnica a domicilio sin costo, coordinada contigo.', 1200);

INSERT IGNORE INTO points_movements (id, user_id, movement_date, description, points, type, benefit_id) VALUES
  ('pts-001', 'demo-client', '2026-08-18', 'Compra TL-2026-0001', 74, 'EARN', NULL),
  ('pts-002', 'demo-client', '2026-07-20', 'Canje: Envío gratis en tu próxima compra', -150, 'REDEEM', 'free-shipping'),
  ('pts-003', 'demo-client', '2026-07-14', 'Compra TL-2026-0002', 217, 'EARN', NULL),
  ('pts-004', 'demo-client', '2026-06-01', 'Bono por reseña publicada', 50, 'EARN', NULL);
