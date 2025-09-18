# Formulário de Configuração Ponto-Folha - Manual Completo

## Visão Geral

Este é um sistema web completo para coleta de dados de configuração de integração Ponto-Folha, desenvolvido com React (frontend) e Flask (backend). O sistema inclui funcionalidades avançadas como:

- ✅ Formulário interativo com validação dinâmica
- ✅ Geração automática de relatório profissional
- ✅ Sistema de envio de relatório por email
- ✅ Configuração segura de credenciais SMTP
- ✅ Interface responsiva (desktop e mobile)
- ✅ Proteção por senha para configurações sensíveis

## Estrutura do Projeto

```
formulario_backend/
├── src/
│   ├── main.py                 # Aplicação Flask principal
│   ├── models/
│   │   └── email_config.py     # Modelo para configurações de email
│   ├── routes/
│   │   └── email_routes.py     # Rotas para gerenciamento de email
│   ├── static/                 # Arquivos do frontend React
│   │   ├── index.html
│   │   └── assets/
│   └── database/
│       └── app.db              # Banco de dados SQLite
├── requirements.txt            # Dependências Python
└── venv/                       # Ambiente virtual Python
```

## Pré-requisitos

- Python 3.8 ou superior
- pip (gerenciador de pacotes Python)
- Navegador web moderno

## Instalação

### 1. Extrair os arquivos
```bash
unzip formulario-ponto-folha-completo.zip
cd formulario_backend
```

### 2. Criar ambiente virtual
```bash
python -m venv venv
```

### 3. Ativar ambiente virtual

**Linux/Mac:**
```bash
source venv/bin/activate
```

**Windows:**
```bash
venv\Scripts\activate
```

### 4. Instalar dependências
```bash
pip install -r requirements.txt
```

## Execução

### 1. Iniciar o servidor
```bash
cd src
python main.py
```

### 2. Acessar a aplicação
Abra seu navegador e acesse: `http://localhost:5000`

## Funcionalidades

### 1. Formulário de Coleta de Dados
- **Dados da Empresa**: Nome, CNPJ, responsável
- **Layout do Arquivo**: Confirmação de obtenção do layout oficial
- **Códigos de Eventos**: Horas extras, faltas, outros percentuais
- **Configurações**: Código da empresa, formato das horas
- **Exportações**: Adicional noturno, atestados, outros eventos
- **Funcionários**: Status da lista de funcionários ativos
- **Banco de Horas**: Opção de exportação

### 2. Geração de Relatório
- Relatório profissional formatado automaticamente
- Incluí todas as informações coletadas
- Layout otimizado para impressão
- Botões de ação: Voltar, Imprimir, Enviar por Email

### 3. Sistema de Email

#### Configuração de Email (Protegida por Senha)
- **Senha de Acesso**: `BMA@2002` (não aparece em lugar algum da interface)
- **Campos de Configuração**:
  - Servidor SMTP (ex: smtp.gmail.com)
  - Porta (ex: 587)
  - Email remetente
  - Senha do email
  - SSL (Sim/Não)
- **Criptografia**: Credenciais salvas de forma criptografada no banco
- **Teste de Conexão**: Botão para testar configurações antes de salvar

#### Envio de Relatório
- Modal para inserir email do destinatário
- Envio automático do relatório em HTML
- Validação de campos obrigatórios
- Feedback de status do envio

## Configuração de Email

### 1. Acessar Configurações
- Clique no botão "Configurar Email" no topo da página
- Digite a senha de acesso: `BMA@2002`

### 2. Configurar SMTP
**Para Gmail:**
- Servidor SMTP: `smtp.gmail.com`
- Porta: `587`
- Email: seu email do Gmail
- Senha: senha de app do Gmail (não a senha normal)
- SSL: Sim

**Para Outlook/Hotmail:**
- Servidor SMTP: `smtp-mail.outlook.com`
- Porta: `587`
- Email: seu email do Outlook
- Senha: senha da conta
- SSL: Sim

### 3. Testar e Salvar
- Use o botão "Testar" para verificar a conexão
- Clique em "Salvar" para armazenar as configurações

## Uso do Sistema

### 1. Preenchimento do Formulário
1. Acesse `http://localhost:5000`
2. Preencha os campos obrigatórios (marcados com *)
3. Complete as seções conforme necessário
4. Clique em "Gerar Relatório para Consultor"

### 2. Visualização do Relatório
1. Revise as informações no relatório gerado
2. Use "Imprimir Relatório" para impressão local
3. Use "Enviar por Email" para envio eletrônico
4. Use "Voltar ao Formulário" para edições

### 3. Envio por Email
1. Clique em "Enviar por Email"
2. Digite o email do destinatário
3. Clique em "Enviar"
4. Aguarde confirmação do envio

## Segurança

- **Senha de Acesso**: Protege configurações sensíveis
- **Criptografia**: Credenciais SMTP criptografadas no banco
- **Validação**: Campos obrigatórios e formatos validados
- **Isolamento**: Configurações por sessão/usuário

## Solução de Problemas

### Erro de Email
- Verifique se as configurações SMTP estão corretas
- Confirme se a senha de app está sendo usada (Gmail)
- Teste a conexão antes de enviar

### Erro de Porta
- Verifique se a porta 5000 está disponível
- Use `python main.py` na pasta `src/`

### Erro de Dependências
- Ative o ambiente virtual: `source venv/bin/activate`
- Reinstale: `pip install -r requirements.txt`

## Personalização

### Modificar Senha de Acesso
Edite o arquivo `src/routes/email_routes.py`, linha com `ACCESS_PASSWORD`:
```python
ACCESS_PASSWORD = "SUA_NOVA_SENHA"
```

### Alterar Porta do Servidor
Edite o arquivo `src/main.py`, linha final:
```python
app.run(host='0.0.0.0', port=5000, debug=True)
```

## Backup e Restauração

### Backup das Configurações
```bash
cp src/database/app.db backup_configuracoes.db
```

### Restauração
```bash
cp backup_configuracoes.db src/database/app.db
```

## Suporte Técnico

Para dúvidas ou problemas:
1. Verifique este manual primeiro
2. Confirme se todos os pré-requisitos estão instalados
3. Teste em um navegador diferente
4. Verifique os logs no terminal onde o servidor está rodando

## Atualizações Futuras

O sistema foi desenvolvido de forma modular, permitindo:
- Adição de novos campos no formulário
- Modificação do layout do relatório
- Integração com outros sistemas de email
- Expansão das funcionalidades de validação

---

**Versão**: 2.0 (com sistema de email)  
**Data**: Setembro 2025  
**Desenvolvido por**: Manus AI

