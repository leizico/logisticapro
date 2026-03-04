-- Adicionar colunas para rastrear tempo de entrega
ALTER TABLE tarefas 
ADD COLUMN inicio_entrega DATETIME NULL,
ADD COLUMN fim_entrega DATETIME NULL,
ADD COLUMN tempo_entrega_minutos INT NULL;
