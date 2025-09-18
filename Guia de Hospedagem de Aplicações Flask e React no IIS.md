# Guia de Hospedagem de Aplicações Flask e React no IIS

Este guia detalha os passos necessários para hospedar uma aplicação web que consiste em um frontend React e um backend Flask no Internet Information Services (IIS) em um servidor Windows. A hospedagem de aplicações Python no IIS geralmente envolve o uso do FastCGI, enquanto aplicações React são servidas como arquivos estáticos.

## Seção 1: Pré-requisitos

Antes de iniciar a configuração, certifique-se de que os seguintes pré-requisitos estejam instalados e configurados em seu servidor Windows:

1.  **Servidor Web IIS:** O IIS deve estar instalado e configurado. Você pode ativá-lo através do "Ativar ou desativar recursos do Windows" no Painel de Controle.
2.  **Python:** Uma versão compatível do Python deve estar instalada no servidor. Certifique-se de que o Python esteja adicionado ao PATH do sistema.
3.  **wfastcgi:** Esta é uma extensão FastCGI para Python que permite que o IIS se comunique com aplicações Python. Pode ser instalada via pip: `pip install wfastcgi`.
4.  **Node.js e npm (apenas para build do React):** Se você precisar construir o frontend React diretamente no servidor, o Node.js e o npm devem estar instalados. No entanto, é recomendado que o build do React seja feito em ambiente de desenvolvimento e apenas os arquivos estáticos sejam copiados para o servidor.
5.  **Módulos do IIS:** Certifique-se de que os módulos `CGI` e `URL Rewrite` (se necessário para o React Router) estejam instalados no IIS.

## Seção 2: Configuração do Backend Flask no IIS

### 2.1 Instalação e Configuração do wfastcgi

Após instalar o `wfastcgi`, você precisa ativá-lo para o Python. Abra o Prompt de Comando (como administrador) e execute:

```bash
wfastcgi-enable
```

Este comando registrará o `wfastcgi` com o Python e fornecerá o caminho completo para o executável `python.exe` e o script `wfastcgi.py`, que serão necessários para a configuração do manipulador no IIS.

### 2.2 Preparando a Aplicação Flask

Sua aplicação Flask deve ter um ponto de entrada que o `wfastcgi` possa chamar. Geralmente, isso é um arquivo `wsgi.py` ou `app.py` que expõe a aplicação Flask. Por exemplo, se seu `main.py` contém:

```python
from flask import Flask
app = Flask(__name__)

@app.route('/')
def hello_world():
    return 'Hello, World!'

if __name__ == '__main__':
    app.run()
```

Você precisará de um arquivo `wsgi.py` (ou similar) que exponha a instância `app`:

```python
# wsgi.py
from main import app as application # 'application' é o nome que o wfastcgi espera
```

Certifique-se de que todas as dependências do seu projeto Flask estejam instaladas no ambiente Python do servidor (`pip install -r requirements.txt`).

### 2.3 Configuração do IIS para o Flask

1.  **Crie um Site ou Aplicação no IIS:**
    - Abra o Gerenciador do IIS.
    - Em "Sites", clique com o botão direito e selecione "Adicionar Site" ou, se for uma sub-aplicação, clique com o botão direito no site existente e selecione "Adicionar Aplicativo".
    - **Nome do site/aplicativo:** Dê um nome significativo (ex: `FlaskBackend`).
    - **Caminho físico:** Aponte para a pasta raiz do seu projeto Flask (onde `wsgi.py` e `requirements.txt` estão).
    - **Porta (para site):** Escolha uma porta disponível (ex: 5000, se não for o site principal).
    - **Pool de Aplicativos:** Crie um novo Pool de Aplicativos com o mesmo nome do seu site/aplicativo. Certifique-se de que o Pool de Aplicativos esteja configurado para "Sem Código Gerenciado" (No Managed Code) e que a identidade do Pool de Aplicativos tenha permissões de leitura e execução na pasta do seu projeto Flask.

2.  **Adicione um Manipulador de Mapeamento (Handler Mapping):**
    - Selecione o site ou aplicativo Flask que você acabou de criar no Gerenciador do IIS.
    - Clique duas vezes em "Mapeamentos de Manipuladores" (Handler Mappings).
    - No painel "Ações", clique em "Adicionar Mapeamento de Módulo" (Add Module Mapping) ou "Adicionar Mapeamento de Script" (Add Script Map) ou "Adicionar Mapeamento de Manipulador" (Add Handler Mapping) dependendo da versão do IIS. Para FastCGI, geralmente é "Adicionar Mapeamento de Módulo".
    - **Caminho da Requisição:** `*` (para todas as requisições)
    - **Módulo:** `FastCgiModule`
    - **Executável:** O caminho completo para o `python.exe` e `wfastcgi.py` que você obteve ao executar `wfastcgi-enable`. Exemplo: `C:\Python39\python.exe|C:\Python39\Lib\site-packages\wfastcgi.py`
    - **Nome:** Dê um nome (ex: `Python FastCGI`).
    - Clique em "Restrições de Solicitação" (Request Restrictions) e desmarque "Invocar manipulador somente se o arquivo ou pasta existir" (Invoke handler only if file or folder exists).
    - Clique em OK e confirme a criação do manipulador FastCGI.

3.  **Variáveis de Ambiente (opcional, mas recomendado):**
    - No Gerenciador do IIS, selecione o site ou aplicativo Flask.
    - Clique duas vezes em "Variáveis de Ambiente" (Environment Variables).
    - Adicione as seguintes variáveis:
        - `PYTHONPATH`: O caminho para a pasta raiz do seu projeto Flask.
        - `WSGI_HANDLER`: O nome do seu arquivo WSGI e a variável da aplicação. Exemplo: `wsgi.application` (se seu arquivo for `wsgi.py` e a variável for `application`).

4.  **Permissões de Pasta:**
    - Certifique-se de que o usuário do Pool de Aplicativos (geralmente `IIS APPPOOL\SeuPoolDeAplicativos`) tenha permissões de leitura, gravação e execução na pasta do seu projeto Flask e em qualquer pasta onde a aplicação precise gravar dados (como o banco de dados SQLite).

## Seção 3: Configuração do Frontend React no IIS

O frontend React é uma aplicação estática após o processo de build. A hospedagem é mais simples, mas pode exigir configuração de reescrita de URL se você estiver usando roteamento do lado do cliente (React Router).

### 3.1 Build da Aplicação React

No seu ambiente de desenvolvimento, navegue até a pasta raiz do seu projeto React e execute o comando de build:

```bash
npm run build
```

Isso criará uma pasta `build` (ou `dist`, dependendo da configuração) contendo todos os arquivos estáticos (HTML, CSS, JavaScript, imagens) otimizados para produção. Copie o conteúdo desta pasta para o servidor IIS.

### 3.2 Configuração do IIS para o React

1.  **Crie um Site ou Aplicativo no IIS:**
    - Abra o Gerenciador do IIS.
    - Crie um novo site ou aplicativo, apontando o "Caminho físico" para a pasta `build` (ou `dist`) do seu projeto React.
    - Configure as ligações (bindings) para o domínio e porta desejados (ex: porta 80 para HTTP).

2.  **Configuração do `web.config` para React Router (SPA - Single Page Application):**
    - Se sua aplicação React usa roteamento do lado do cliente (ex: React Router), o IIS precisa ser instruído a redirecionar todas as requisições para o `index.html` para que o React Router possa lidar com as rotas. Crie um arquivo `web.config` na raiz da sua pasta `build` (ou `dist`) com o seguinte conteúdo:

    ```xml
    <configuration>
      <system.webServer>
        <rewrite>
          <rules>
            <rule name="React Routes" stopProcessing="true">
              <match url=".*" />
              <conditions logicalGrouping="MatchAll">
                <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
                <add input="{REQUEST_FILENAME}" matchType="IsDirectory" negate="true" />
                <add input="{REQUEST_URI}" pattern="^/(api)" negate="true" /> <!-- Exclui rotas de API -->
              </conditions>
              <action type="Rewrite" url="/index.html" />
            </rule>
          </rules>
        </rewrite>
        <staticContent>
          <mimeMap fileExtension=".json" mimeType="application/json" />
          <mimeMap fileExtension=".webmanifest" mimeType="application/manifest+json" />
        </staticContent>
      </system.webServer>
    </configuration>
    ```
    - Este `web.config` garante que, se um arquivo ou diretório não for encontrado, a requisição seja reescrita para `index.html`, permitindo que o React Router gerencie a rota. A regra `^/(api)` é um exemplo para excluir rotas de API, que seriam tratadas pelo seu backend Flask.

3.  **Defina o Documento Padrão:**
    - No Gerenciador do IIS, selecione o site ou aplicativo React.
    - Clique duas vezes em "Documento Padrão" (Default Document).
    - Adicione `index.html` como o primeiro documento padrão.

## Seção 4: Integração Frontend e Backend

Para que o frontend React se comunique com o backend Flask, você precisará configurar as chamadas de API no seu código React para apontar para o endereço do seu backend Flask.

1.  **CORS (Cross-Origin Resource Sharing):**
    - Como o frontend e o backend podem estar em domínios ou portas diferentes, o backend Flask precisará permitir requisições CORS do domínio do seu frontend. Você já tem o `flask-cors` configurado no seu backend, o que é essencial.

2.  **URLs da API no Frontend:**
    - No seu código React, certifique-se de que as URLs das requisições para o backend Flask estejam corretas. Se o frontend e o backend estiverem no mesmo domínio, mas em caminhos diferentes (ex: `meusite.com/` para React e `meusite.com/api` para Flask), você pode usar caminhos relativos ou configurar um proxy no ambiente de desenvolvimento do React.
    - Em produção, as chamadas de API devem apontar para o endereço completo do seu backend. Exemplo: `axios.post('http://seubackend.com/api/send-email', data)`.

## Seção 5: Considerações Finais

-   **Segurança:** Certifique-se de que todas as comunicações entre frontend e backend usem HTTPS. Configure certificados SSL/TLS no IIS.
-   **Logs:** Monitore os logs do IIS e do Flask para depurar quaisquer problemas.
-   **Pool de Aplicativos:** Verifique a identidade do Pool de Aplicativos e suas permissões. Problemas de permissão são comuns em implantações no IIS.
-   **Firewall:** Certifique-se de que as portas necessárias (ex: 80, 443, 5000) estejam abertas no firewall do servidor.

Este guia fornece uma visão geral abrangente para a hospedagem de sua aplicação. Lembre-se de adaptar os caminhos e nomes conforme a estrutura do seu projeto. [1]

### Referências

[1] Deploy a Python Flask Application in IIS Server and run on machine IP address. Medium. Disponível em: https://medium.com/@dpralay07/deploy-a-python-flask-application-in-iis-server-and-run-on-machine-ip-address-ddb81df8edf3




## Seção 6: Opções de Hospedagem Gratuita com Domínio Personalizado

Para aplicações web como a que foi desenvolvida (frontend React e backend Flask), existem diversas opções de hospedagem gratuita que permitem a utilização de um domínio personalizado. É importante notar que a maioria das opções gratuitas para aplicações dinâmicas (com backend) pode ter limitações de recursos, como tempo de execução, memória ou banco de dados. Para aplicações estáticas (apenas o frontend React), as opções são mais abundantes e robustas.

### 6.1 Hospedagem de Frontend Estático (React)

Para o frontend React, que é uma aplicação estática após o build, as seguintes plataformas oferecem excelentes planos gratuitos com suporte a domínio personalizado:

1.  **Vercel [2]:**
    -   **Características:** Foco em desenvolvimento frontend, integração contínua (CI/CD) com Git, deploy instantâneo, SSL automático, CDN global. Suporta React, Next.js, Vue, Angular, entre outros.
    -   **Domínio Personalizado:** Fácil configuração de domínio personalizado. Basta adicionar o domínio e configurar os registros DNS (A ou CNAME) apontando para a Vercel.
    -   **Limitações do Plano Gratuito:** Geralmente inclui limites de build minutes, largura de banda e funções serverless (se aplicável).
    -   **Ideal para:** Projetos pessoais, portfólios, MVPs e sites estáticos de alto desempenho.

2.  **Netlify [3]:**
    -   **Características:** Similar à Vercel, oferece deploy contínuo, SSL gratuito (Let's Encrypt), CDN, funções serverless, formulários e testes A/B. Muito popular para Jamstack.
    -   **Domínio Personalizado:** Configuração intuitiva de domínio personalizado através do painel de controle, com instruções claras para DNS.
    -   **Limitações do Plano Gratuito:** Limites de build minutes, largura de banda, funções serverless e submissões de formulário.
    -   **Ideal para:** Sites estáticos, blogs, e-commerce Jamstack e aplicações React.

3.  **GitHub Pages [4]:**
    -   **Características:** Hospedagem gratuita diretamente de repositórios GitHub. Ótimo para projetos de código aberto, documentação e sites pessoais.
    -   **Domínio Personalizado:** Suporta domínio personalizado através da criação de um arquivo `CNAME` na raiz do seu repositório `gh-pages` ou `main` (dependendo da configuração).
    -   **Limitações:** Apenas para sites estáticos. Não suporta backend dinâmico.
    -   **Ideal para:** Documentação de projetos, portfólios simples e blogs estáticos.

4.  **Cloudflare Pages [5]:**
    -   **Características:** Plataforma de deploy frontend da Cloudflare, com foco em performance e segurança. Integração com Git, SSL gratuito, CDN global e funções serverless (Cloudflare Workers).
    -   **Domínio Personalizado:** Configuração de domínio personalizado é parte integrante do processo de deploy, aproveitando a infraestrutura DNS da Cloudflare.
    -   **Limitações do Plano Gratuito:** Limites de build minutes e requisições para Workers.
    -   **Ideal para:** Aplicações frontend de alta performance e sites estáticos.

### 6.2 Hospedagem de Backend Dinâmico (Flask) e Frontend (Full-Stack)

Hospedar um backend Flask gratuitamente com domínio personalizado é mais desafiador devido aos recursos necessários (processamento, memória, banco de dados). No entanto, algumas plataformas oferecem planos gratuitos com certas limitações:

1.  **Render [6]:**
    -   **Características:** Suporta aplicações web (Node.js, Python, Go, Ruby, Elixir), serviços estáticos, bancos de dados e cron jobs. Deploy contínuo a partir do Git.
    -   **Domínio Personalizado:** Suporta domínio personalizado para todos os tipos de serviços.
    -   **Limitações do Plano Gratuito:** Aplicações web gratuitas entram em "sleep mode" após 15 minutos de inatividade (o que causa um atraso na primeira requisição), têm limites de build minutes e largura de banda. Bancos de dados gratuitos também têm limites de armazenamento e tempo de atividade.
    -   **Ideal para:** Testar aplicações full-stack, projetos pessoais com baixo tráfego.

2.  **Heroku (Plano Gratuito Descontinuado) [7]:**
    -   **Nota:** O Heroku costumava ser uma opção popular para hospedagem gratuita de aplicações dinâmicas, mas seu plano gratuito foi descontinuado em 2022. Agora, requer um plano pago.

3.  **PythonAnywhere (para Flask) [8]:**
    -   **Características:** Plataforma de hospedagem Python que suporta Flask, Django, etc. Oferece consoles Python, agendamento de tarefas e acesso a bancos de dados.
    -   **Domínio Personalizado:** Suporta domínio personalizado mesmo no plano gratuito, mas com algumas configurações adicionais.
    -   **Limitações do Plano Gratuito:** Aplicações web gratuitas entram em "sleep mode" após um tempo de inatividade, têm limites de CPU, memória e armazenamento. Apenas um aplicativo web por conta gratuita.
    -   **Ideal para:** Pequenas aplicações Flask/Django, scripts Python.

### 6.3 Estratégia Recomendada para sua Aplicação

Para sua aplicação (frontend React e backend Flask), a estratégia mais comum e eficiente em termos de custo (gratuito) e desempenho é:

-   **Hospedar o Frontend React (estático) separadamente:** Utilize Vercel, Netlify ou Cloudflare Pages para o `build` do seu React. Eles são otimizados para servir conteúdo estático rapidamente via CDN.
-   **Hospedar o Backend Flask (dinâmico) separadamente:** Utilize Render ou PythonAnywhere para o seu backend Flask. Configure o frontend para fazer requisições para a URL do backend.

Essa abordagem permite que você aproveite os pontos fortes de cada plataforma e maximize os benefícios dos planos gratuitos.

### Referências

[2] Vercel. Disponível em: https://vercel.com/
[3] Netlify. Disponível em: https://www.netlify.com/
[4] GitHub Pages. Disponível em: https://pages.github.com/
[5] Cloudflare Pages. Disponível em: https://pages.cloudflare.com/
[6] Render. Disponível em: https://render.com/
[7] Heroku. Disponível em: https://www.heroku.com/
[8] PythonAnywhere. Disponível em: https://www.pythonanywhere.com/

