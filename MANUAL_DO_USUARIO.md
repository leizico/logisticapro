# 📦 Manual do Usuário - Sistema Logística-Pro

## 🎯 O que é este sistema?

Imagine que você tem uma loja que precisa entregar muitos produtos para várias pessoas diferentes. Este sistema é como um **ajudante super inteligente** que:
- Organiza todas as entregas
- Mostra no mapa onde cada motorista está
- Ajuda os motoristas a encontrar o caminho mais rápido
- Guarda todas as informações importantes (como fotos e assinaturas)

---

## 👥 Quem usa este sistema?

O sistema tem **dois tipos de pessoas**:

### 🚛 Motorista (Entregador)
É a pessoa que dirige o caminhão ou carro e faz as entregas.

### 👔 Gestor (Chefe)
É a pessoa que fica no escritório organizando tudo e vendo como está indo o trabalho.

---

## 🔐 Como entrar no sistema?

### Passo 1: Abrir o sistema
1. Abra o programa no seu computador ou celular
2. Você vai ver uma tela bonita com um desenho de caminhão 🚚

![Tela de Login](./screenshots/login.png)
*Tela de login do sistema*

### Passo 2: Fazer login (entrar)
1. Digite seu **nome de usuário** (é como seu apelido no sistema)
2. Digite sua **senha** (é como uma senha secreta, só você sabe!)
3. Clique no botão **"Entrar"**

**Dica:** Se você esqueceu sua senha, peça ajuda para o gestor!

---

## 🚛 Manual para MOTORISTAS

### 📱 Tela Principal do Motorista

Quando você entra, vai ver:

![Tela Principal do Motorista](./screenshots/motorista/dashboard-motorista.png)
*Tela principal do motorista com mapa e lista de entregas*

#### 1. 🗺️ **Mapa Grande**
- Mostra onde você está (pontinho azul)
- Mostra onde você precisa ir (bandeirinhas coloridas)
- O caminho que você deve seguir aparece como uma linha no mapa

#### 2. 📋 **Lista de Entregas**
Logo abaixo do mapa, você vê todas as suas entregas do dia em cartõezinhos coloridos:

- **🔴 Vermelho (ALTA)** = Muito urgente! Entregue primeiro!
- **🟡 Amarelo (NORMAL)** = Pode entregar depois das urgentes
- **🟢 Verde (BAIXA)** = Entregue por último

Cada cartão mostra:
- 👤 Nome do cliente
- 📍 Endereço
- 📦 O que você vai entregar
- ⏰ Que horas deve entregar

---

### 📦 Como fazer uma entrega?

#### Passo 1: Escolher qual entrega fazer
1. Olhe sua lista de entregas
2. Clique no cartão da entrega que quer fazer
3. A tela vai mudar e mostrar todos os detalhes

![Detalhes da Tarefa](./screenshots/motorista/detalhes-tarefa.png)
*Tela de detalhes de uma entrega*

#### Passo 2: Ir até o local
1. Clique no botão **"Ver no Mapa Completo"** 🗺️
2. O sistema vai mostrar o caminho que você deve seguir
3. Clique em **"Navegar"** se quiser abrir o GPS do seu celular

#### Passo 3: Começar a entrega
1. Quando chegar no lugar, clique em **"Iniciar Tarefa"** ▶️
2. O sistema começa a contar o tempo (para saber quanto tempo você demora)

#### Passo 4: Entregar os produtos
Para cada produto que você entregar:
1. Encontre o produto na lista
2. Clique em **"Marcar como Entregue"** ✅
3. Se quiser, tire uma foto do produto entregue 📸
4. Se NÃO conseguir entregar, clique em **"Marcar como Falhou"** ❌ e escreva o motivo (exemplo: "cliente não estava em casa")

#### Passo 5: Pegar a assinatura
1. Depois de entregar tudo, clique em **"Identificação do Recebedor"**
2. Digite o **nome** da pessoa que recebeu
3. Digite o **CPF** da pessoa (se ela souber)
4. Clique em **"Próximo"**

#### Passo 6: Tirar foto do comprovante
1. Clique em **"Tirar Foto"** 📸
2. Tire uma foto da nota fiscal ou recibo
3. Se a foto ficou boa, clique em **"Próximo"**
4. Se quer tirar de novo, clique em **"Tirar Outra Foto"**

#### Passo 7: Finalizar
1. Peça para o cliente assinar na tela do celular/tablet ✍️
2. Use o dedo para desenhar a assinatura
3. Se errar, clique em **"Limpar"** e tente de novo
4. Quando a assinatura estiver boa, clique em **"Finalizar Tarefa"** ✅

![Assinatura do Recebedor](./screenshots/motorista/assinatura.png)
*Tela de captura de assinatura*

**Pronto!** 🎉 A entrega foi concluída! O cartãozinho na lista vai ficar verde mostrando que você já fez essa entrega.

---

### ❌ Se não conseguir entregar

Às vezes você não consegue fazer a entrega. Por exemplo:
- Cliente não estava em casa
- Endereço estava errado
- Portão estava fechado

**O que fazer:**
1. Clique em **"Falhar Tarefa"** ❌
2. Escreva o motivo (exemplo: "Cliente não atendeu o telefone")
3. Tire uma foto se precisar (exemplo: foto do portão fechado)
4. Clique em **"Confirmar"**

O gestor vai ver o que aconteceu e pode te ligar para combinar outra coisa.

---

### 🎨 Entendendo as cores

#### Cores dos Cartões de Entrega:
- **🟡 Amarelo** = Você ainda não começou essa entrega
- **🔵 Azul** = Você já começou, mas ainda não terminou
- **🟢 Verde** = Você já completou! Está tudo certo!
- **🔴 Vermelho** = Não deu certo, teve algum problema

#### Cores das Bandeirinhas no Mapa:
- Cada bandeirinha mostra uma entrega
- A cor segue o mesmo padrão dos cartões

---

### 📊 Ver como você está indo

No topo da tela tem uns números importantes:

- **📈 Total de Entregas**: Quantas entregas você tem que fazer no total
- **✅ Concluídas**: Quantas você já fez
- **⏳ Pendentes**: Quantas ainda faltam
- **❌ Falharam**: Quantas não deram certo
- **⏱️ Tempo Médio**: Quanto tempo você está demorando em cada entrega

---

## 👔 Manual para GESTORES

### 📊 Tela Principal do Gestor

Quando você entra, vai ver várias abas (como gavetas diferentes):

#### 1. 🗺️ **Aba Operações**
Aqui você vê tudo que está acontecendo:

![Tela de Operações do Gestor](./screenshots/gestor/dashboard-gestor.png)
*Tela de operações mostrando o mapa com todas as entregas*

##### Mapa Grande
- Mostra **todos** os motoristas ao mesmo tempo
- Cada motorista tem uma cor diferente
- Você vê onde cada um está e o que está fazendo
- As bandeirinhas mostram as entregas (coloridas conforme o status)

##### Como usar:
1. Clique em uma bandeirinha para ver detalhes da entrega
2. Clique em **"Ver Detalhes Completos"** para abrir uma janela com tudo sobre aquela entrega
3. Clique em **"Navegar"** para abrir o Google Maps e ver o caminho até lá

##### Filtros (para facilitar)
Você pode filtrar para ver só o que interessa:
- **Por Motorista**: Ver só as entregas de um motorista específico
- **Por Status**: Ver só as pendentes, só as concluídas, etc.
- **Por Prioridade**: Ver só as urgentes, por exemplo

---

#### 2. 📋 **Aba da Lista de Tarefas**

Aqui tem uma lista completa de TODAS as entregas, como se fosse uma planilha.

Para cada entrega você vê:
- 🔢 Número da nota fiscal (NF-e)
- 👤 Nome do cliente
- 📍 Cidade
- 🚛 Qual motorista está responsável
- 🎯 Status (pendente, concluída, etc.)
- ⚡ Prioridade (alta, normal, baixa)

##### Buscar uma entrega específica
1. Digite o nome do cliente na caixinha de busca 🔍
2. A lista vai mostrar só as entregas daquele cliente

---

#### 3. 📊 **Aba KPIs (Números Importantes)**

KPI é uma palavra difícil que significa: **números que mostram se está tudo indo bem**.

> **💡 Dica:** Mais imagens ilustrativas dos KPIs, planejamento de rotas e importação de XML podem ser adicionadas tirando screenshots reais do sistema em funcionamento.

Você vai ver gráficos bonitos mostrando:

##### Para a Empresa Toda:
- 📈 **Taxa de Sucesso**: De cada 100 entregas, quantas dão certo
- ⏱️ **Tempo Médio**: Quanto tempo demora cada entrega
- 🎯 **Por Prioridade**: Como está indo com as urgentes, normais e baixas
- 📅 **Por Período**: Como foi esta semana comparado com a semana passada

##### Para Cada Motorista:
- Dá para ver quem é o motorista mais rápido
- Quem tem mais entregas concluídas
- Quem está demorando mais

**Como usar:**
1. Role a página para baixo para ver todos os gráficos
2. Passe o mouse em cima das barrinhas para ver os números exatos
3. Compare os motoristas para ver quem precisa de ajuda

---

#### 4. 🔧 **Aba Planejamento de Rotas**

Esta é uma ferramenta **SUPER LEGAL** que ajuda você a planejar qual motorista deve fazer qual entrega!

##### Como funciona:

**Passo 1: Ver as tarefas disponíveis**
- Do lado esquerdo você vê todas as entregas que ainda não têm motorista
- Cada uma tem um cartãozinho colorido

**Passo 2: Arrastar para o motorista**
1. Clique em um cartãozinho e **segure** (não solte!)
2. **Arraste** até o nome do motorista
3. **Solte** em cima do nome do motorista
4. Pronto! Agora aquela entrega é desse motorista

**Passo 3: Ordenar as entregas**
- Você pode arrastar os cartões para cima ou para baixo na lista de cada motorista
- As entregas que estão em cima são as que o motorista vai fazer primeiro
- Organize como quiser!

**Passo 4: Ver no mapa**
- Cada motorista tem um mapinha pequeno mostrando todas as suas entregas
- Você vê se faz sentido a ordem que você colocou

**Passo 5: Salvar**
1. Depois de organizar tudo, clique em **"Salvar Distribuição"**
2. Pronto! Os motoristas vão receber as tarefas no celular deles

##### Dicas:
- 💡 Tente dar entregas que ficam perto umas das outras para o mesmo motorista
- 💡 Se uma entrega é urgente, coloque ela no topo da lista
- 💡 Não dê muitas entregas para um motorista só

---

### 📥 Como adicionar novas entregas?

#### Método 1: Importar Arquivo XML (NF-e)

Este é o jeito mais fácil! A nota fiscal eletrônica já tem tudo que você precisa.

**Passo 1: Abrir a Central de Integração**
1. Clique no botão **"Central de Integração"** 📥
2. Uma janela grande vai abrir

**Passo 2: Selecionar o motorista**
1. No topo, escolha qual motorista vai fazer essas entregas
2. Clique na listinha e escolha o nome

**Passo 3: Adicionar os arquivos XML**
Você pode fazer de 3 jeitos:

- **Jeito 1 (Arrastar)**: Arraste os arquivos da pasta do computador até a janela
- **Jeito 2 (Clicar)**: Clique em "Clique para selecionar" e escolha os arquivos
- **Jeito 3 (Vários de vez)**: Você pode adicionar vários arquivos XML de uma vez!

**Passo 4: Aguardar o processamento**
- O sistema vai "ler" os arquivos XML (como se estivesse lendo uma carta)
- Ele vai pegar automaticamente:
  - Nome do cliente
  - Endereço
  - Lista de produtos
  - Valores
  - Número da nota fiscal

**Passo 5: Revisar**
- O sistema mostra uma tabela com todas as entregas que ele encontrou
- Confira se está tudo certo!

**Passo 6: Confirmar**
1. Se estiver tudo OK, clique em **"Confirmar Importação"** ✅
2. As entregas vão aparecer automaticamente no sistema!
3. O motorista já vai ver no celular dele!

**Segurança contra duplicação:**
- Se você tentar importar a mesma nota fiscal duas vezes, o sistema avisa!
- Ele fala: "Opa! Essa entrega já está no sistema!"

---

### 👥 Como gerenciar usuários?

#### Adicionar um novo motorista

**Passo 1:**
1. Clique em **"Gerenciar Usuários"** 👤
2. Uma janela vai abrir com a lista de todos os usuários (motoristas)

**Passo 2:**
1. Preencha o formulário:
   - **Nome**: Nome completo do motorista
   - **Usuário**: Nome que ele vai usar para entrar no sistema (sem espaços)
   - **Senha**: Senha inicial (ele pode mudar depois)
   - **Placa do Veículo**: Exemplo: ABC-1234

**Passo 3:**
1. Clique em **"Adicionar Usuário"** ➕
2. Pronto! O usuário já pode entrar no sistema!

#### Ver os usuários cadastrados

Na mesma janela você vê uma lista com todos os usuários:
- 👤 Nome
- 🚗 Placa do veículo
- 🔑 Nome de usuário

---

### 🔔 Como funcionam as notificações?

No canto superior direito tem um **sininho** 🔔.

#### Quando aparece um número vermelho no sino:
- Significa que tem algo novo que você precisa ver!
- Exemplo: "Motorista João finalizou a entrega para Maria Silva"

#### Como ver as notificações:
1. Clique no sininho
2. Vai abrir uma listinha com todas as novidades
3. Clique em uma notificação para ver detalhes
4. Para limpar todas de uma vez, clique em **"Limpar Tudo"**

---

### 🔄 Como atualizar as informações?

O sistema atualiza automaticamente a cada 30 segundos, mas se quiser atualizar na hora:

1. Clique no botão **"Atualizar"** 🔄 (no canto superior direito)
2. Todos os dados vão ser atualizados imediatamente!
3. Você vai ver se algum motorista fez uma entrega nova!

---

## 🆘 Resolução de Problemas

### "Não consigo fazer login"
- ✅ Confira se digitou o usuário e senha corretamente
- ✅ Lembre-se: letras maiúsculas e minúsculas são diferentes!
- ✅ Se esqueceu a senha, peça para o gestor criar uma nova

### "O mapa não está carregando"
- ✅ Verifique se tem internet
- ✅ Feche o aplicativo e abra de novo
- ✅ Tente clicar em "Atualizar" 🔄

### "Não consigo tirar foto" (Motorista no celular)
- ✅ O navegador vai pedir permissão para usar a câmera
- ✅ Clique em **"Permitir"**
- ✅ Se já negou antes, vá nas configurações do navegador e permita

### "A assinatura não está aparecendo"
- ✅ Certifique-se de assinar dentro do quadrado cinza
- ✅ Pressione com mais firmeza na tela
- ✅ Se não funcionar, clique em "Limpar" e tente de novo

### "Diz que estou sem internet, mas tenho internet"
- ✅ Às vezes o sinal da internet oscila
- ✅ O sistema guarda seus dados e vai enviar quando a internet voltar!
- ✅ Você pode continuar trabalhando normalmente

### "Importei um XML mas não apareceu nada"
- ✅ Verifique se escolheu um motorista antes de importar
- ✅ Certifique-se de que o arquivo é realmente um XML de NF-e
- ✅ Pode ser que esse XML já foi importado antes (o sistema avisa)

---

## 💡 Dicas Profissionais

### Para Motoristas:
1. 📱 **Sempre confira a bateria do celular** antes de sair para fazer entregas
2. 🗺️ **Olhe a lista toda no começo do dia** para planejar seu caminho
3. 📸 **Tire fotos claras** - evite ambientes muito escuros
4. ✍️ **Peça uma assinatura legível** - ajuda se tiver alguma dúvida depois
5. 💬 **Anote observações importantes** - exemplo: "Cliente pediu para deixar no portão"
6. 🔴 **Priorize entregas URGENTES** (vermelhas) sempre!

### Para Gestores:
1. 🗺️ **Distribua entregas por região** - motoristas perdem menos tempo no trânsito
2. 📊 **Olhe os KPIs toda semana** - você descobre padrões e melhora o processo
3. 🔔 **Fique de olho nas notificações** - você fica sabendo de problemas rapidinho
4. 📥 **Importe XMLs em lote** - mais rápido do que um por um
5. 👥 **Converse com os motoristas** - eles têm ideias de como melhorar!
6. ⏱️ **Monitore o tempo médio de entrega** - se aumentar muito, investigue o porquê

---

## 🎓 Vocabulário do Sistema

| Palavra | O que significa |
|---------|----------------|
| **Task/Tarefa** | Uma entrega que precisa ser feita |
| **Status** | A situação atual (pendente, concluída, etc.) |
| **Prioridade** | O quanto é urgente (alta, normal, baixa) |
| **NF-e / XML** | Nota Fiscal Eletrônica - um documento que vem junto com as mercadorias |
| **Geocodificação** | Transformar um endereço em uma posição no mapa |
| **Rota** | O caminho que o motorista deve seguir |
| **KPI** | Números que mostram se o trabalho está indo bem |
| **Dashboard** | Tela principal com resumo de tudo |
| **Prova de Entrega (POD)** | Foto + Assinatura que provam que você entregou |

---

## 📞 Precisa de Ajuda?

Se tiver alguma dúvida que não está neste manual:

1. **Motoristas**: Liguem para o gestor
2. **Gestores**: Entre em contato com o suporte técnico

---

## ✅ Checklist Rápido

### Para Motoristas - Antes de Sair:
- [ ] Fiz login no sistema
- [ ] Conferi todas as minhas entregas do dia
- [ ] Vi no mapa onde preciso ir
- [ ] Celular está carregado
- [ ] Carreguei todos os produtos no veículo

### Para Motoristas - Em Cada Entrega:
- [ ] Cliquei em "Iniciar Tarefa"
- [ ] Entreguei os produtos
- [ ] Marquei os itens como entregues
- [ ] Peguei nome e CPF do recebedor
- [ ] Tirei foto do comprovante
- [ ] Peguei a assinatura
- [ ] Cliquei em "Finalizar Tarefa"

### Para Gestores - No Começo do Dia:
- [ ] Importei todos os XMLs novos
- [ ] Distribuí as entregas entre os motoristas
- [ ] Conferi se a ordem das entregas faz sentido
- [ ] Avisei os motoristas que está tudo pronto

### Para Gestores - Durante o Dia:
- [ ] Estou monitorando o mapa
- [ ] Checo as notificações regularmente
- [ ] Vejo os KPIs para identificar problemas
- [ ] Ajudo motoristas que estão com dificuldade

---

## 🎉 Conclusão

Este sistema foi feito para **facilitar sua vida**! 

- **Motoristas**: Vocês não precisam mais anotar tudo em papel! Tudo fica guardado no sistema.
- **Gestores**: Vocês veem tudo acontecendo em tempo real, como se fosse mágica! 🪄

**Lembre-se:** No começo pode parecer difícil, mas depois de usar algumas vezes, vai ficar super fácil e natural!

**Boa sorte e boas entregas!** 🚛💨

---

<div align="center">
<p><em>Manual criado com ❤️ para facilitar o seu dia a dia</em></p>
<p><strong>Versão 1.0 - Dezembro 2025</strong></p>
</div>
