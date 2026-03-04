-- Adicionar coluna de controle de carga/expedição
ALTER TABLE tarefas 
ADD COLUMN numero_carga VARCHAR(100) NULL;

-- Índice para facilitar buscas por carga
CREATE INDEX idx_numero_carga ON tarefas(numero_carga);
