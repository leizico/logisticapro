USE logistica_pro;

-- Limpar dados existentes (opcional, cuidado em produção)
-- DELETE FROM usuarios;

-- Insere um usuário Administrador (Gestor)
INSERT INTO usuarios (nome, funcao) VALUES ('Wilson Gerente', 'ADMIN');

-- Insere usuários Motoristas
INSERT INTO usuarios (nome, placa_veiculo, funcao) VALUES ('João Silva', 'ABC-1234', 'MOTORISTA');
INSERT INTO usuarios (nome, placa_veiculo, funcao) VALUES ('Maria Oliveira', 'XYZ-9876', 'MOTORISTA');
INSERT INTO usuarios (nome, placa_veiculo, funcao) VALUES ('Carlos Pereira', 'DEF-5678', 'MOTORISTA');

-- Mostra os usuários inseridos para pegar os IDs
SELECT * FROM usuarios;