-- Datos iniciales idempotentes: pueden ejecutarse en cada despliegue sin duplicar ni pisar
-- lo que el chef o el administrador hayan editado desde el panel.

-- ---------------------------------------------------------------- Roles
INSERT INTO roles (nombre_rol, descripcion) VALUES
    ('admin', 'Administrador del restaurante'),
    ('chef', 'Chef: administra el menú y consulta las reservaciones'),
    ('mesero', 'Mesero: gestiona las reservaciones y consulta clientes'),
    ('cliente', 'Cliente con membresía')
ON CONFLICT (nombre_rol) DO NOTHING;

-- ---------------------------------------------------------------- Niveles de lealtad
INSERT INTO niveles (nombre_nivel, visitas_min, visitas_max, beneficio) VALUES
    ('BASICO', 0, 5, 'Acumulación de visitas y acceso a reservaciones'),
    ('FRECUENTE', 6, 15, '10% de descuento en consumo'),
    ('VIP', 16, 999999, '20% de descuento y prioridad en reservaciones')
ON CONFLICT (nombre_nivel) DO NOTHING;

-- ---------------------------------------------------------------- Categorías (el orden define el de la carta)
INSERT INTO categorias (nombre_categoria, descripcion) VALUES
    ('Especialidades', 'Platillos insignia del chef'),
    ('Entradas', 'Para comenzar la experiencia'),
    ('Platos fuertes', 'Cortes y guisos de la casa'),
    ('Mariscos', 'Frescos del día'),
    ('Pastas', 'Elaboradas al momento'),
    ('Postres', 'El cierre perfecto'),
    ('Bebidas', 'Coctelería, vinos y café')
ON CONFLICT (nombre_categoria) DO NOTHING;

-- ---------------------------------------------------------------- Carta
-- Solo se inserta lo que aún no existe (por nombre).
INSERT INTO platillos (nombre_platillo, descripcion, precio, id_categoria, calorias, ingredientes, alergenos, imagen_url, destacado)
SELECT v.nombre, v.descripcion, v.precio, c.id_categoria, v.calorias, v.ingredientes, v.alergenos, v.imagen, v.destacado
FROM (VALUES
    -- Especialidades
    ('Filete de Res Madurado', 'Corte premium con reducción de vino tinto y puré de papa trufado.', 380.00, 'Especialidades', 650,
     'Res, vino tinto, papa, trufa, mantequilla', 'Lácteos', NULL, TRUE),
    ('Risotto de Hongos Silvestres', 'Arroz arborio cremoso con mezcla de hongos y parmesano.', 245.00, 'Especialidades', 520,
     'Arroz arborio, hongos, parmesano, caldo de verduras', 'Lácteos', NULL, FALSE),
    ('Salmón al Grill', 'Salmón fresco sobre cama de espárragos con salsa de limón.', 310.00, 'Especialidades', 480,
     'Salmón, espárragos, limón, aceite de oliva', 'Pescado', '/static/img/platillo-salmon.jpg', TRUE),
    -- Entradas
    ('Ceviche de Camarón', 'Camarón fresco marinado en limón con pepino, cilantro y aguacate.', 195.00, 'Entradas', 180,
     'Camarón, limón, pepino, cilantro, aguacate, chile serrano', 'Mariscos', NULL, TRUE),
    ('Tostadas de Atún', 'Atún aleta amarilla sobre tostada crujiente con aguacate y salsa ponzu.', 210.00, 'Entradas', 240,
     'Atún, aguacate, salsa ponzu, ajonjolí, tostada de maíz', 'Pescado, Soya, Ajonjolí', NULL, FALSE),
    ('Ensalada Burrata', 'Burrata cremosa con jitomate cherry, albahaca fresca y balsámico.', 185.00, 'Entradas', 320,
     'Burrata, jitomate cherry, albahaca, aceite de oliva, balsámico', 'Lácteos', NULL, FALSE),
    ('Sopa de Cebolla Gratinada', 'Cebolla caramelizada en caldo de res, gratinada con queso gruyère.', 150.00, 'Entradas', 290,
     'Cebolla, caldo de res, pan, queso gruyère, tomillo', 'Gluten, Lácteos', NULL, FALSE),
    ('Carpaccio de Res', 'Láminas finas de res con arúgula, parmesano, alcaparras y limón.', 225.00, 'Entradas', 260,
     'Res, arúgula, parmesano, alcaparras, limón, aceite de oliva', 'Lácteos', NULL, FALSE),
    -- Platos fuertes
    ('Costillas BBQ', 'Costillas de cerdo glaseadas en salsa BBQ ahumada con puré de camote.', 340.00, 'Platos fuertes', 780,
     'Costillas de cerdo, salsa BBQ, camote, elote asado', 'Ninguno', NULL, FALSE),
    ('Pollo al Vino Blanco', 'Pechuga jugosa con champiñones, crema y papas rústicas.', 260.00, 'Platos fuertes', 540,
     'Pollo, vino blanco, champiñones, crema, papa', 'Lácteos', NULL, FALSE),
    ('Arrachera Premium', 'Arrachera al carbón con chimichurri, cebollitas y frijoles charros.', 320.00, 'Platos fuertes', 690,
     'Arrachera, chimichurri, cebolla cambray, frijol', 'Ninguno', NULL, FALSE),
    ('Pato en Salsa de Naranja', 'Pechuga de pato glaseada con miel y naranja sobre puré de manzana.', 365.00, 'Platos fuertes', 720,
     'Pato, naranja, miel, manzana, mantequilla', 'Lácteos', NULL, FALSE),
    ('Cordero Braseado', 'Cordero cocido lentamente con romero, ajo y verduras asadas.', 395.00, 'Platos fuertes', 760,
     'Cordero, romero, ajo, zanahoria, papa', 'Ninguno', NULL, FALSE),
    -- Mariscos
    ('Camarones al Ajillo', 'Camarones salteados en mantequilla, ajo y chile guajillo.', 290.00, 'Mariscos', 430,
     'Camarón, ajo, chile guajillo, mantequilla, limón', 'Mariscos, Lácteos', NULL, FALSE),
    ('Pulpo a las Brasas', 'Pulpo tierno sellado a la brasa con papas confitadas y pimentón.', 345.00, 'Mariscos', 380,
     'Pulpo, papa, pimentón, aceite de oliva, limón', 'Mariscos', NULL, TRUE),
    ('Robalo a la Veracruzana', 'Filete de robalo en salsa de jitomate, aceitunas y alcaparras.', 330.00, 'Mariscos', 410,
     'Robalo, jitomate, aceitunas, alcaparras, chile güero', 'Pescado', NULL, FALSE),
    -- Pastas
    ('Fettuccine Alfredo con Pollo', 'Pasta fresca en salsa cremosa de parmesano con pollo a la plancha.', 235.00, 'Pastas', 610,
     'Fettuccine, crema, parmesano, pollo, ajo', 'Gluten, Lácteos, Huevo', NULL, FALSE),
    ('Lasaña de la Casa', 'Capas de pasta, ragú de res, bechamel y queso gratinado.', 225.00, 'Pastas', 640,
     'Pasta, res, jitomate, bechamel, mozzarella', 'Gluten, Lácteos', NULL, FALSE),
    ('Ravioles de Ricotta y Espinaca', 'Ravioles artesanales en salsa de mantequilla y salvia.', 240.00, 'Pastas', 520,
     'Pasta, ricotta, espinaca, mantequilla, salvia', 'Gluten, Lácteos, Huevo', NULL, FALSE),
    -- Postres
    ('Volcán de Chocolate', 'Bizcocho tibio de chocolate con corazón fundido y helado de vainilla.', 135.00, 'Postres', 480,
     'Chocolate, mantequilla, huevo, harina, helado de vainilla', 'Gluten, Lácteos, Huevo', NULL, TRUE),
    ('Cheesecake de Frutos Rojos', 'Cheesecake cremoso sobre base de galleta con coulis de frutos rojos.', 125.00, 'Postres', 430,
     'Queso crema, galleta, frutos rojos, crema', 'Gluten, Lácteos', NULL, FALSE),
    ('Tiramisú Clásico', 'Mascarpone, café espresso y bizcocho de soletilla con cacao.', 130.00, 'Postres', 410,
     'Mascarpone, café, soletillas, cacao, huevo', 'Gluten, Lácteos, Huevo', NULL, FALSE),
    ('Crème Brûlée', 'Crema de vainilla con costra de caramelo quemado.', 120.00, 'Postres', 350,
     'Crema, vainilla, huevo, azúcar', 'Lácteos, Huevo', NULL, FALSE),
    -- Bebidas
    ('Coctelería de Autor', 'Cócteles de la casa con frutas frescas y licores premium.', 165.00, 'Bebidas', 180,
     'Licores premium, frutas frescas, jarabe natural, hielo', 'Alcohol', '/static/img/galeria-4.jpg', TRUE),
    ('Selección Premium de Licores', 'Whisky, ron, ginebra y vodka de edición selecta.', 220.00, 'Bebidas', 120,
     'Licor premium', 'Alcohol', '/static/img/servicio-bebidas.jpg', FALSE),
    ('Limonada Mineral con Menta', 'Limón recién exprimido, agua mineral y hierbabuena.', 65.00, 'Bebidas', 90,
     'Limón, agua mineral, menta, azúcar', 'Ninguno', NULL, FALSE),
    ('Café Espresso Doble', 'Espresso intenso de grano mexicano.', 55.00, 'Bebidas', 5,
     'Café', 'Ninguno', NULL, FALSE),
    ('Copa de Vino Tinto Reserva', 'Selección de la cava, servido a temperatura de cava.', 180.00, 'Bebidas', 125,
     'Uva', 'Sulfitos', NULL, FALSE)
) AS v(nombre, descripcion, precio, categoria, calorias, ingredientes, alergenos, imagen, destacado)
JOIN categorias c ON c.nombre_categoria = v.categoria
WHERE NOT EXISTS (SELECT 1 FROM platillos p WHERE p.nombre_platillo = v.nombre);

-- ---------------------------------------------------------------- Ampliación de carta (18 platillos adicionales, idempotentes)
INSERT INTO platillos (nombre_platillo, descripcion, precio, id_categoria, calorias, ingredientes, alergenos, imagen_url, destacado)
SELECT v.nombre, v.descripcion, v.precio, c.id_categoria, v.calorias, v.ingredientes, v.alergenos, NULL, v.destacado
FROM (VALUES
    ('Bruschettas de Jitomate', 'Pan artesanal tostado con jitomate, albahaca y aceite de oliva.', 145.00, 'Entradas', 260, 'Pan, jitomate, albahaca, aceite de oliva', 'Gluten', FALSE),
    ('Croquetas de Jamón Serrano', 'Croquetas doradas de bechamel y jamón serrano con alioli.', 175.00, 'Entradas', 380, 'Jamón serrano, leche, harina, huevo, alioli', 'Gluten, Lácteos, Huevo', FALSE),
    ('Tabla de Quesos Artesanales', 'Selección de quesos, frutos secos, miel y pan de masa madre.', 285.00, 'Entradas', 540, 'Quesos, nueces, miel, pan', 'Lácteos, Frutos secos, Gluten', TRUE),
    ('Pimientos Rellenos de Quinoa', 'Pimientos rostizados con quinoa, vegetales y hierbas frescas.', 195.00, 'Entradas', 290, 'Pimientos, quinoa, verduras, hierbas', 'Ninguno', FALSE),
    ('Medallón de Res con Mantequilla de Hierbas', 'Medallón sellado, mantequilla aromática y vegetales de temporada.', 455.00, 'Platos fuertes', 720, 'Res, mantequilla, hierbas, vegetales', 'Lácteos', TRUE),
    ('Chamorro Confitado', 'Chamorro de cerdo cocido lentamente con glaseado y especias.', 365.00, 'Platos fuertes', 860, 'Cerdo, especias, puré de papa', 'Ninguno', FALSE),
    ('Suprema de Pollo Rellena', 'Pollo relleno de espinaca y queso con salsa de champiñones.', 295.00, 'Platos fuertes', 590, 'Pollo, espinaca, queso, champiñones', 'Lácteos', FALSE),
    ('Vegetales al Grill con Hummus', 'Vegetales de temporada asados, hummus y aceite de hierbas.', 235.00, 'Platos fuertes', 390, 'Vegetales, garbanzo, tahini, aceite', 'Ajonjolí', FALSE),
    ('Tacos de Camarón al Chipotle', 'Camarones salteados, col fresca y crema de chipotle en tortillas.', 265.00, 'Mariscos', 440, 'Camarón, tortilla, col, chipotle', 'Mariscos, Lácteos', TRUE),
    ('Atún Sellado en Ajonjolí', 'Atún sellado, costra de ajonjolí y ensalada cítrica.', 345.00, 'Mariscos', 420, 'Atún, ajonjolí, cítricos, vegetales', 'Pescado, Ajonjolí', FALSE),
    ('Fettuccine de Camarón', 'Pasta fresca con camarones, ajo, vino blanco y perejil.', 295.00, 'Pastas', 610, 'Fettuccine, camarón, ajo, vino, perejil', 'Gluten, Mariscos', FALSE),
    ('Penne Arrabiata', 'Penne con salsa de tomate, ajo, chile y albahaca fresca.', 205.00, 'Pastas', 480, 'Penne, tomate, ajo, chile, albahaca', 'Gluten', FALSE),
    ('Gnocchi de Papa', 'Gnocchi artesanal con salsa de gorgonzola y nuez tostada.', 255.00, 'Pastas', 570, 'Papa, harina, gorgonzola, nuez', 'Gluten, Lácteos, Frutos secos', FALSE),
    ('Panna Cotta de Vainilla', 'Panna cotta sedosa con frutos rojos y coulis de temporada.', 125.00, 'Postres', 320, 'Crema, vainilla, frutos rojos', 'Lácteos', FALSE),
    ('Pastel de Tres Leches', 'Bizcocho esponjoso bañado en tres leches y decorado con crema.', 115.00, 'Postres', 440, 'Harina, leche, huevo, crema', 'Gluten, Lácteos, Huevo', TRUE),
    ('Macarons Surtidos', 'Selección de macarons franceses con sabores de temporada.', 150.00, 'Postres', 360, 'Almendra, azúcar, huevo, crema', 'Frutos secos, Huevo, Lácteos', FALSE),
    ('Chocolate Caliente Artesanal', 'Chocolate mexicano espeso con canela y espuma de leche.', 85.00, 'Bebidas', 210, 'Chocolate, leche, canela', 'Lácteos', FALSE),
    ('Agua de Frutos Rojos', 'Bebida fresca de frutos rojos, limón y agua natural.', 75.00, 'Bebidas', 95, 'Frutos rojos, limón, agua', 'Ninguno', FALSE),
    ('Tisana de Frutos y Especias', 'Infusión caliente de frutos, canela y especias aromáticas.', 70.00, 'Bebidas', 40, 'Frutos, canela, especias', 'Ninguno', FALSE)
) AS v(nombre, descripcion, precio, categoria, calorias, ingredientes, alergenos, destacado)
JOIN categorias c ON c.nombre_categoria = v.categoria
WHERE NOT EXISTS (SELECT 1 FROM platillos p WHERE p.nombre_platillo = v.nombre);

-- Foto del platillo ya existente (solo si aún no tiene una asignada)
UPDATE platillos SET imagen_url = '/static/img/platillo-salmon.jpg'
WHERE nombre_platillo = 'Salmón al Grill' AND imagen_url IS NULL;

-- Bases que ya tenían la carta anterior: marcar destacados una sola vez (si nadie ha marcado ninguno)
UPDATE platillos SET destacado = TRUE
WHERE nombre_platillo IN ('Filete de Res Madurado', 'Salmón al Grill', 'Ceviche de Camarón', 'Pulpo a las Brasas',
                          'Volcán de Chocolate', 'Coctelería de Autor')
  AND NOT EXISTS (SELECT 1 FROM platillos WHERE destacado);
