# Estrutura de Dados - Formulário Ponto-Folha

## Seções do Formulário

### 1. Informações da Empresa
- Nome da Empresa (text)
- CNPJ (text com máscara)
- Responsável pelo Preenchimento (text)
- Data do Preenchimento (date, preenchida automaticamente)

### 2. Layout do Arquivo de Importação
- Layout oficial obtido? (radio: Sim/Não)
- Localização do Layout (text, condicional se Sim)

### 3. Códigos de Eventos da Folha (Rubricas)
- Hora Extra 50% (text/number)
- Hora Extra 75% (text/number)
- Hora Extra 80% (text/number)
- Hora Extra 100% (text/number)
- Hora Extra 120% (text/number)
- Horas Faltas (text/number)
- Outros percentuais? (radio: Sim/Não)
- Tabela dinâmica para outros percentuais (se Sim):
  - Percentual (number)
  - Código do Evento (text/number)

### 4. Código da Empresa no Sistema Folha
- Código da Empresa (text/number)

### 5. Formato das Horas no Arquivo
- Formato (radio: Centesimal/Sexagesimal)

### 6. Exportar Adicional Noturno
- Exportar? (radio: Sim/Não)
- Código do evento (text/number, condicional se Sim)

### 7. Exportar Evento de Atestado
- Exportar? (radio: Sim/Não)
- Código do evento (text/number, condicional se Sim)

### 8. Relação de Funcionários Ativos
- Status do envio (text/select)
- Observações (textarea)

### 9. Outros Eventos a Exportar
- Possui outros eventos? (radio: Sim/Não)
- Tabela dinâmica (se Sim):
  - Código (text/number)
  - Descrição (text)

### 10. Exportar Banco de Horas
- Exportar? (radio: Sim/Não)
- Código Saldo POSITIVO (text/number, condicional se Sim)
- Código Saldo NEGATIVO (text/number, condicional se Sim)

## Funcionalidades JavaScript
- Validação de campos obrigatórios
- Exibição/ocultação condicional de campos
- Geração automática do relatório
- Limpeza do formulário
- Formatação de dados (CNPJ, datas)
- Adição dinâmica de linhas nas tabelas

