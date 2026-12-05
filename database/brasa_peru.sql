CREATE DATABASE IF NOT EXISTS brasa_peru
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE brasa_peru;

CREATE TABLE IF NOT EXISTS clientes (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(120) NOT NULL,
  correo VARCHAR(190) NOT NULL,
  telefono VARCHAR(24) NOT NULL,
  recompensa VARCHAR(150) NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_clientes_correo (correo)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS consumos_clientes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  cliente_id INT UNSIGNED NOT NULL,
  fecha_consumo DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_consumos_cliente_fecha (cliente_id, fecha_consumo),
  CONSTRAINT fk_consumos_cliente
    FOREIGN KEY (cliente_id)
    REFERENCES clientes (id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS mesas (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  numero TINYINT UNSIGNED NOT NULL,
  capacidad TINYINT UNSIGNED NOT NULL DEFAULT 8,
  estado ENUM('disponible', 'reservada', 'ocupada') NOT NULL DEFAULT 'disponible',
  PRIMARY KEY (id),
  UNIQUE KEY uq_mesas_numero (numero)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS carta (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(100) NOT NULL,
  descripcion VARCHAR(255) NOT NULL DEFAULT '',
  categoria ENUM('Pollos', 'Combos', 'Bebidas') NOT NULL,
  precio DECIMAL(8, 2) UNSIGNED NOT NULL,
  imagen VARCHAR(255) NOT NULL DEFAULT '',
  publicado TINYINT(1) NOT NULL DEFAULT 1,
  favorito TINYINT(1) NOT NULL DEFAULT 0,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_carta_nombre (nombre),
  KEY idx_carta_publicado_categoria (publicado, categoria)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reservas (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  cliente_id INT UNSIGNED NOT NULL,
  mesa_id INT UNSIGNED NOT NULL,
  fecha DATE NOT NULL,
  hora TIME NOT NULL,
  personas TINYINT UNSIGNED NOT NULL,
  estado ENUM('pendiente', 'confirmada', 'cancelada') NOT NULL DEFAULT 'pendiente',
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_reservas_mesa_hora (mesa_id, fecha, hora, estado),
  KEY idx_reservas_fecha_estado (fecha, estado),
  CONSTRAINT fk_reservas_cliente FOREIGN KEY (cliente_id)
    REFERENCES clientes (id) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_reservas_mesa FOREIGN KEY (mesa_id)
    REFERENCES mesas (id) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

INSERT INTO mesas (numero, capacidad, estado) VALUES
  (1, 8, 'disponible'), (2, 8, 'disponible'), (3, 8, 'disponible'),
  (4, 8, 'disponible'), (5, 8, 'disponible'), (6, 8, 'disponible'),
  (7, 8, 'disponible'), (8, 8, 'disponible'), (9, 8, 'disponible'),
  (10, 8, 'disponible'), (11, 8, 'disponible'), (12, 8, 'disponible')
ON DUPLICATE KEY UPDATE numero = VALUES(numero);

INSERT INTO carta (nombre, descripcion, categoria, precio, imagen, publicado, favorito) VALUES
  ('1/4 Pollo', 'Con papas y ensalada', 'Pollos', 18.00, '/img/un%20cuarto%20de%20pollo.webp', 1, 1),
  ('1/2 Pollo', 'Con papas y ensalada', 'Pollos', 32.00, '/img/medio%20pollo.webp', 1, 1),
  ('Pollo Entero', 'Con papas y ensalada', 'Pollos', 58.00, '/img/pollo%20entero.webp', 1, 1),
  ('Combo Familiar', 'Pollo, papas, ensalada y gaseosa de 1.5 L', 'Combos', 75.00, '/img/combo%20familiar.webp', 1, 1),
  ('Combo Personal', '1/4 pollo, papas, ensalada y bebida', 'Combos', 24.00, '/img/combo%20personal.webp', 1, 0),
  ('Combo para Dos', '1/2 pollo, papas y ensalada', 'Combos', 39.00, '/img/combo%20para%20dos.webp', 1, 0),
  ('Chicha Morada', 'Jarra de 1 litro', 'Bebidas', 12.00, '/img/chicha%20morada.webp', 1, 0),
  ('Gaseosa 1.5L', 'Bebida fría para compartir', 'Bebidas', 10.00, '/img/gaseosa_litro_y_medio.webp', 1, 0)
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);

CREATE TABLE IF NOT EXISTS metricas_web_vitals (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre ENUM('CLS', 'FCP', 'INP', 'LCP', 'TTFB') NOT NULL,
  valor DECIMAL(14, 3) UNSIGNED NOT NULL,
  calificacion ENUM('good', 'needs-improvement', 'poor') NOT NULL,
  ruta VARCHAR(255) NOT NULL DEFAULT '/',
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_metricas_nombre_fecha (nombre, creado_en)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;