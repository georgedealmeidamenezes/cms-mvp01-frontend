# CMS — Contract Management Suite

## MVP 01 — Customer Management | Frontend

Projeto acadêmico desenvolvido no curso de pós-graduação
em Desenvolvimento Full Stack da PUC-Rio.

## Objetivo

Disponibilizar uma interface web para o gerenciamento de
organizações clientes, permitindo cadastro, consulta,
atualização, exclusão e acompanhamento de indicadores
gerenciais.

A aplicação consome uma API REST desenvolvida em Flask,
mantida em um repositório independente.

## Tecnologias utilizadas

- HTML5
- CSS3
- JavaScript Vanilla
- Fetch API
- JSON
- HTTP e REST

O frontend não depende de frameworks JavaScript,
gerenciadores de pacotes ou processos de compilação.

## Funcionalidades implementadas

- Visão geral dos clientes cadastrados.
- Indicadores de clientes ativos e inativos.
- Listagem de organizações.
- Cadastro de organizações.
- Consulta de dados cadastrais.
- Atualização do segmento econômico.
- Exclusão de organizações inativas.
- Cadastro de endereço e contato oficiais.
- Derivação da região a partir da unidade federativa.
- Alternância entre temas claro e escuro.
- Confirmação de operações cadastrais.
- Tratamento de erros retornados pela API.
- Tratamento de indisponibilidade do servidor.

## Arquitetura

A aplicação utiliza uma arquitetura cliente-servidor,
com separação entre apresentação, comunicação HTTP,
regras de negócio e persistência de dados.

```text
Frontend
HTML / CSS / JavaScript
         |
         | HTTP / REST / JSON
         |
Backend
Flask / SQLAlchemy Core
         |
         |
Banco de dados
SQLite
```

### Principais arquivos

```text
cms-mvp01-frontend/
├── index.html
├── css/
│   └── estilos.css
├── js/
│   ├── aplicacao.js
│   ├── servicos.js
│   └── dados.js
├── .gitignore
└── README.md
```

### Responsabilidades

- `index.html`: estrutura semântica e interface da aplicação.
- `css/estilos.css`: estilos, layout, componentes e temas.
- `js/aplicacao.js`: comportamento da interface, navegação,
  formulários e operações cadastrais.
- `js/servicos.js`: comunicação assíncrona com a API REST.
- `js/dados.js`: arquivo legado da etapa inicial de
  desenvolvimento, não utilizado pela aplicação integrada.

As regras de negócio e a persistência definitiva dos dados
são de responsabilidade do backend.

## Instalação

### 1. Clonar o repositório frontend

```bash
git clone https://github.com/georgedealmeidamenezes/cms-mvp01-frontend.git
```

### 2. Clonar o repositório backend

```bash
git clone https://github.com/georgedealmeidamenezes/cms-mvp01-backend.git
```

Os dois repositórios são independentes.

## Execução

### 1. Preparar o backend

Acesse o diretório do backend:

```bash
cd cms-mvp01-backend
```

Crie o ambiente virtual:

```bash
python3 -m venv .venv
```

Ative o ambiente virtual.

Linux ou macOS:

```bash
source .venv/bin/activate
```

Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

No Windows, caso o comando `python3` não esteja disponível,
utilize `python` ou `py`.

Instale as dependências:

```bash
python -m pip install -r requirements.txt
```

Inicie o servidor Flask:

```bash
python app.py
```

A API estará disponível em:

http://127.0.0.1:5000

Mantenha o servidor em execução durante a utilização
do frontend.

### 2. Executar o frontend

Abra o arquivo `index.html`, localizado no diretório
`cms-mvp01-frontend`, diretamente no navegador.

Não é necessário instalar dependências adicionais
ou executar um servidor web para o frontend.

Opcionalmente, pode ser utilizada a extensão Live Server
do Visual Studio Code na porta 5500.

## Integração com a API REST

Endereço base:

```text
http://127.0.0.1:5000/api/v1
```

| Método | Endpoint | Finalidade |
|---|---|---|
| GET | `/clientes` | Listar clientes |
| POST | `/clientes` | Cadastrar cliente |
| GET | `/clientes/{id_cliente}` | Consultar cliente |
| PUT | `/clientes/{id_cliente}` | Atualizar segmento |
| DELETE | `/clientes/{id_cliente}` | Excluir cliente inativo |
| GET | `/segmentos-clientes` | Listar segmentos |
| GET | `/clientes/resumo` | Consultar indicadores |

A comunicação utiliza Fetch API, operações assíncronas
e troca de dados no formato JSON.

O backend possui configuração CORS para permitir
a execução local do frontend.

## Documentação da API

Swagger UI:

http://127.0.0.1:5000/api/docs/

Especificação OpenAPI:

http://127.0.0.1:5000/openapi.json

## Persistência de dados

Os cadastros são armazenados pelo backend em um
banco de dados relacional SQLite.

O arquivo `cms.db` é criado automaticamente pelo backend
na primeira execução e não integra os arquivos versionados
nos repositórios.

Os dados permanecem disponíveis após o encerramento
e a reinicialização do servidor Flask.

## Regras de negócio

- CNPJ obrigatório e único, com validação de formato numérico.
- Razão social obrigatória e única após normalização.
- Segmento econômico válido.
- Endereço oficial obrigatório.
- Contato oficial opcional.
- Região derivada da unidade federativa.
- Novas organizações são cadastradas como inativas,
  com aprovação pendente.
- Atualização restrita ao segmento econômico.
- Exclusão permitida somente para organizações inativas.
- Validações de negócio executadas no servidor.

## Testes e validação

A integração entre frontend e backend foi validada
por testes manuais e automatizados.

### Testes funcionais manuais

- Cadastro, listagem, consulta, atualização e exclusão.
- Atualização dos indicadores gerenciais.
- Rejeição de CNPJ duplicado.
- Rejeição de razão social duplicada.
- Consulta de organização excluída.
- Tratamento de indisponibilidade do servidor.
- Recuperação da comunicação após reinicialização.
- Persistência dos registros no SQLite.
- Comunicação CORS.
- Funcionamento dos temas claro e escuro.
- Execução direta do arquivo `index.html`.

### Testes automatizados do backend

- 14 testes unitários.
- 28 testes de integração.
- 42 testes automatizados.

Resultado da execução final em ambiente isolado:

```text
42 passed
```

A suíte automatizada está disponível no repositório
backend e pode ser executada com:

```bash
python -m pytest -q
```

## Escopo acadêmico e limitações

Esta release contempla o gerenciamento básico
de organizações clientes.

Não contempla:

- Autenticação e autorização reais.
- Fluxo avançado de aprovação cadastral.
- Ativação cadastral por meio de um fluxo de aprovação.
- Gerenciamento independente de múltiplos endereços e contatos.
- Pesquisa e filtros avançados de organizações.
- Integração com APIs externas.
- Persistência da preferência de tema.
- Implantação em ambiente de produção.

As funcionalidades não implementadas poderão ser
consideradas em evoluções futuras do produto.

## Repositório backend

https://github.com/georgedealmeidamenezes/cms-mvp01-backend

## Status

Frontend funcional, integrado à API REST Flask e
validado por testes funcionais de integração.

## Autor

George de Almeida Menezes
