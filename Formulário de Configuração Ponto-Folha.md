# Formulário de Configuração Ponto-Folha

## Descrição

Este é um formulário web interativo desenvolvido em React para coleta de dados necessários para a configuração da integração entre sistema de ponto e folha de pagamento. O formulário gera automaticamente um relatório profissional para envio ao consultor de implantação.

## Funcionalidades

- **Formulário Interativo**: Interface intuitiva com validação de dados
- **Campos Condicionais**: Campos que aparecem/desaparecem baseados nas seleções
- **Formatação Automática**: CNPJ formatado automaticamente
- **Geração de Relatório**: Relatório profissional gerado automaticamente
- **Validação**: Verificação de campos obrigatórios antes da geração
- **Responsivo**: Funciona em desktop e mobile
- **Impressão**: Relatório otimizado para impressão

## Estrutura do Projeto

- `dist/` - Arquivos de produção (prontos para deploy)
- `src/` - Código fonte da aplicação
- `public/` - Arquivos públicos
- `package.json` - Dependências do projeto

## Como Usar

### Opção 1: Usar os arquivos de produção (Recomendado)
1. Extraia os arquivos da pasta `dist/`
2. Hospede os arquivos em qualquer servidor web
3. Acesse o arquivo `index.html`

### Opção 2: Executar em modo desenvolvimento
1. Instale Node.js (versão 18 ou superior)
2. Execute: `npm install`
3. Execute: `npm run dev`
4. Acesse: `http://localhost:5173`

## Campos do Formulário

### Dados da Empresa (Obrigatórios)
- Nome da Empresa
- CNPJ (formatado automaticamente)
- Responsável pelo Preenchimento
- Data do Preenchimento (preenchida automaticamente)

### Configurações
1. **Layout do Arquivo de Importação**
2. **Códigos de Eventos da Folha** (Horas extras, faltas, etc.)
3. **Código da Empresa** (obrigatório)
4. **Formato das Horas** (obrigatório - Centesimal ou Sexagesimal)
5. **Adicional Noturno** (opcional)
6. **Evento de Atestado** (opcional)
7. **Relação de Funcionários Ativos**
8. **Outros Eventos** (opcional)
9. **Banco de Horas** (opcional)

## Funcionalidades Especiais

- **Tabelas Dinâmicas**: Para outros percentuais de HE e outros eventos
- **Campos Condicionais**: Aparecem apenas quando necessários
- **Validação Inteligente**: Verifica campos obrigatórios
- **Relatório Automático**: Geração instantânea do relatório
- **Botão Limpar**: Reset completo do formulário

## Tecnologias Utilizadas

- React 19
- Tailwind CSS
- shadcn/ui Components
- Lucide React Icons
- Vite (Build Tool)

## Suporte

Para dúvidas ou problemas, consulte a documentação técnica ou entre em contato com o desenvolvedor.

