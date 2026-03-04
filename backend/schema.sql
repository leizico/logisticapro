CREATE DATABASE IF NOT EXISTS logistica_pro;
USE logistica_pro;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  placa_veiculo VARCHAR(20),
  funcao ENUM('ADMIN', 'DRIVER') DEFAULT 'DRIVER',
  senha VARCHAR(255) DEFAULT '123456',
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tarefas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  chave_nfe VARCHAR(100) UNIQUE,
  numero_nfe VARCHAR(50),
  tipo ENUM('DELIVERY', 'COLLECTION') NOT NULL,
  status VARCHAR(20) DEFAULT 'PENDING',
  nome_cliente VARCHAR(255),
  rua VARCHAR(255),
  numero VARCHAR(20),
  cidade VARCHAR(100),
  estado VARCHAR(2),
  cep VARCHAR(20),
  bairro VARCHAR(255),
  lat DECIMAL(10, 8),
  lng DECIMAL(11, 8),
  agendado_para DATETIME,
  prioridade VARCHAR(20),
  motorista_id VARCHAR(255),
  comprovante_notas TEXT,
  comprovante_assinatura TEXT,
  comprovante_horario DATETIME,
  comprovante_recebedor_nome VARCHAR(255),
  comprovante_recebedor_cpf VARCHAR(20),
  valor_total DECIMAL(15, 2),
  ordem_rota INT DEFAULT 0,
  numero_carga VARCHAR(100),
  status_expedicao VARCHAR(20) DEFAULT 'PENDING',
  inicio_entrega DATETIME NULL,
  fim_entrega DATETIME NULL,
  tempo_entrega_minutos INT NULL
);

CREATE TABLE IF NOT EXISTS itens_tarefa (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tarefa_id INT NOT NULL,
  descricao VARCHAR(255),
  quantidade DECIMAL(10, 4),
  peso DECIMAL(10, 2),
  prioridade VARCHAR(20),
  status VARCHAR(20),
  preco_unitario DECIMAL(15, 2),
  valor_total DECIMAL(15, 2),
  conferido BOOLEAN DEFAULT FALSE,
  quantidade_expedida DECIMAL(10, 4) NULL,
  FOREIGN KEY (tarefa_id) REFERENCES tarefas(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS notificacoes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT,
  titulo VARCHAR(255),
  mensagem TEXT,
  horario DATETIME DEFAULT CURRENT_TIMESTAMP,
  lida BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Tabela de perfis
CREATE TABLE IF NOT EXISTS perfis (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(50) NOT NULL UNIQUE,
  descricao VARCHAR(255),
  permissoes TEXT
);

-- Tabela de manifestos de carga
CREATE TABLE IF NOT EXISTS manifestos_carga (
  id INT AUTO_INCREMENT PRIMARY KEY,
  numero_carga VARCHAR(255) NOT NULL,
  motorista_id VARCHAR(255),
  data_expedicao DATETIME,
  status VARCHAR(50),
  total_tarefas INT,
  UNIQUE KEY unique_load (numero_carga)
);

-- Índices para otimização de performance
CREATE INDEX idx_tarefas_motorista_id ON tarefas(motorista_id);
CREATE INDEX idx_tarefas_status ON tarefas(status);
CREATE INDEX idx_tarefas_numero_carga ON tarefas(numero_carga);
CREATE INDEX idx_tarefas_status_expedicao ON tarefas(status_expedicao);
CREATE INDEX idx_itens_tarefa_tarefa_id ON itens_tarefa(tarefa_id);
CREATE INDEX idx_notificacoes_usuario_id ON notificacoes(usuario_id);
CREATE INDEX idx_usuarios_funcao ON usuarios(funcao);

-- Inserir perfis padrão
INSERT IGNORE INTO perfis (nome, descricao, permissoes) VALUES
  ('Administrador', 'Acesso total ao sistema', '["ALL"]'),
  ('Gestor', 'Gerencia motoristas e entregas', '["MANAGE_DRIVERS", "MANAGE_TASKS", "VIEW_REPORTS"]'),
  ('Motorista', 'Visualiza e realiza entregas', '["VIEW_DASHBOARD", "EXECUTE_TASKS"]');
