# EncurtLink - Serviço de Encurtamento de URLs

EncurtLink é um serviço completo de encurtamento de URLs com rastreamento de acessos e expiração automática de links. Desenvolvido com Node.js, Express e PostgreSQL, seguindo boas práticas de arquitetura limpa e modular.

## Funcionalidades

- Geração de links curtos com redirecionamento
- Expiração automática dos links após tempo configurável
- Rastreamento detalhado de acessos (data, IP, navegador, sistema operacional, etc.)
- API REST documentada com Swagger
- Autenticação via JWT
- Deploy com Docker e Docker Compose
- Reverse proxy com Traefik
- Preparado para deploy na AWS

## Arquitetura

O projeto segue os princípios de Clean Architecture, com separação clara de responsabilidades:

- **Domain**: Contém as regras de negócio, modelos e serviços
- **Infrastructure**: Configurações de banco de dados, logger, middlewares e swagger
- **Interfaces**: Controllers, rotas e views

## Requisitos

- Docker e Docker Compose
- Node.js 18+ (para desenvolvimento local)

## Executando localmente com Docker

1. Clone o repositório:

<<<<<<< HEAD
```bash
git clone https://github.com/kalil03/encurtlink.git
=======
git clone https://github.com/seu-usuario/encurtlink.git
>>>>>>> de37a6a (Desativado redirecionamento SSL no Traefik)
cd encurtlink

2. Configure as variáveis de ambiente (opcional):

cp .env.example .env
<<<<<<< HEAD
```
=======
>>>>>>> de37a6a (Desativado redirecionamento SSL no Traefik)

3. Inicie os containers com Docker Compose:

docker-compose up -d

4. Acesse a aplicação:
   - API: http://localhost:3000
   - Documentação da API: http://localhost:3000/api-docs
   - Dashboard do Traefik: http://localhost:8080

## Desenvolvimento local sem Docker

1. Instale as dependências:

npm install

2. Configure as variáveis de ambiente:

cp .env.example .env

3. Inicie o servidor de desenvolvimento:

npm run dev

## Estrutura do projeto

├── src/
│   ├── domain/           # Regras de negócio e modelos
│   │   ├── models/       # Modelos de dados
│   │   └── services/     # Serviços de domínio
│   ├── infrastructure/   # Configurações e utilitários
│   │   ├── database/     # Configuração do banco de dados
│   │   ├── logger/       # Configuração de logs
│   │   ├── middlewares/  # Middlewares Express
│   │   └── swagger/      # Configuração da documentação
│   ├── interfaces/       # Interface com o mundo externo
│   │   ├── controllers/  # Controladores da API
│   │   ├── routes/       # Rotas da API
│   │   └── views/        # Views (páginas de erro)
│   ├── app.js            # Configuração do Express
│   └── index.js          # Ponto de entrada da aplicação
├── traefik/              # Configuração do Traefik
├── .env.example          # Exemplo de variáveis de ambiente
├── Dockerfile            # Configuração do Docker
└── docker-compose.yml    # Configuração do Docker Compose

## API Endpoints

### Autenticação

- `POST /api/auth/register` - Registrar novo usuário
- `POST /api/auth/login` - Autenticar usuário
- `GET /api/auth/profile` - Obter perfil do usuário
- `PUT /api/auth/profile` - Atualizar perfil do usuário

### URLs

- `POST /api/urls` - Criar nova URL encurtada
- `GET /api/urls` - Listar URLs do usuário
- `DELETE /api/urls/:id` - Desativar uma URL

### Estatísticas

- `GET /api/stats/urls/:id` - Obter estatísticas de uma URL
- `GET /api/stats/user` - Obter estatísticas gerais do usuário

### Redirecionamento

- `GET /:shortCode` - Redirecionar para a URL original

## Deploy na AWS

O projeto está preparado para deploy na AWS utilizando:

- EC2 para hospedar os containers
- RDS para o banco de dados PostgreSQL
- ELB para balanceamento de carga
- Route 53 para gerenciamento de DNS

Para deploy na AWS, configure as variáveis de ambiente adequadamente e utilize o Docker Compose para orquestrar os containers.

## Segurança

- Todas as senhas são armazenadas com hash usando bcrypt
- Autenticação via JWT com expiração configurável
- Proteção contra ataques comuns com Helmet
- Rate limiting para prevenir abusos
- CORS configurável
- Logs detalhados para auditoria

## Licença

MIT
