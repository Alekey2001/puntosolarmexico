-- Esquema aislado de pruebas; nunca ejecutar sobre la base de producción.
CREATE TABLE usuarios (
 id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT, nombre VARCHAR(150) NOT NULL,
 correo VARCHAR(160) NOT NULL UNIQUE, password_hash VARCHAR(255) NOT NULL,
 rol ENUM('admin','ti_editor') NOT NULL, estado VARCHAR(20) NOT NULL,
 ultimo_acceso DATETIME NULL
) ENGINE=InnoDB;
CREATE TABLE prospectos (
 id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT, folio VARCHAR(40) NOT NULL UNIQUE,
 nombre VARCHAR(150) NOT NULL, empresa VARCHAR(150), correo VARCHAR(160) NOT NULL,
 telefono VARCHAR(25), tipo_proyecto ENUM('residencial','comercial','industrial','otro') NOT NULL,
 ciudad_estado VARCHAR(120), consumo_kwh DECIMAL(10,2), recibo_cfe_mxn DECIMAL(10,2),
 origen VARCHAR(80) NOT NULL, etapa ENUM('nuevo','contactado','cotizado','negociacion','ganado','descartado') NOT NULL,
 motivo_descarte VARCHAR(500), notas TEXT, asignado_a BIGINT UNSIGNED NULL,
 creado_en DATETIME NOT NULL, actualizado_en DATETIME NOT NULL,
 FOREIGN KEY (asignado_a) REFERENCES usuarios(id)
) ENGINE=InnoDB;
CREATE TABLE cotizaciones (
 id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT, folio VARCHAR(40) NOT NULL UNIQUE,
 prospecto_id BIGINT UNSIGNED NOT NULL, cliente_nombre VARCHAR(150) NOT NULL,
 sistema_kwp DECIMAL(8,2) NOT NULL, num_paneles INT NOT NULL, monto_total_mxn DECIMAL(12,2) NOT NULL,
 estado ENUM('borrador','enviada','aceptada','rechazada','vencida') NOT NULL,
 detalles_json JSON, creado_por BIGINT UNSIGNED NOT NULL,
 creado_en DATETIME NOT NULL, actualizado_en DATETIME NOT NULL,
 FOREIGN KEY (prospecto_id) REFERENCES prospectos(id), FOREIGN KEY (creado_por) REFERENCES usuarios(id)
) ENGINE=InnoDB;
CREATE TABLE crm_actividad (
 id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT, prospecto_id BIGINT UNSIGNED NOT NULL,
 usuario_id BIGINT UNSIGNED NULL, tipo ENUM('entrada_web','cambio_etapa','nota','cotizacion','llamada') NOT NULL,
 descripcion TEXT NOT NULL, creado_en DATETIME NOT NULL,
 FOREIGN KEY (prospecto_id) REFERENCES prospectos(id), FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
) ENGINE=InnoDB;
