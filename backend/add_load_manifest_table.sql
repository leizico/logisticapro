CREATE TABLE IF NOT EXISTS manifestos_carga (
  id INT AUTO_INCREMENT PRIMARY KEY,
  numero_carga VARCHAR(255) NOT NULL,
  motorista_id VARCHAR(255),
  data_expedicao DATETIME,
  status VARCHAR(50),
  total_tarefas INT,
  UNIQUE KEY unique_load (numero_carga)
);
