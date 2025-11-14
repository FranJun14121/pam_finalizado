Este projeto é uma aplicação web completa que integra **Google Maps** com **React + Vite**, utilizando um **backend Node/Express** como proxy seguro para manter a **chave da API do Google Maps** protegida. Todos os principais trechos de código estão comentados para facilitar o entendimento.

---

## 🔑 Sobre a chave da API

- A chave do Google Maps **NÃO está exposta no frontend**.  
- Ela deve ser adicionada manualmente no arquivo `backend/.env`:

```env
GOOGLE_API_KEY=SUA_CHAVE_AQUI

project/
│
├─ backend/                # Servidor Node/Express (proxy seguro)
│   ├─ server.js           # Código do servidor com comentários
│   ├─ .env.example        # Exemplo de variáveis de ambiente
│   └─ package.json        # Dependências e scripts do backend
│
├─ frontend/               # Aplicação React + Vite
│   ├─ index.html          # HTML principal
│   ├─ .env.example        # Exemplo de variável VITE_GOOGLE_MAPS_API_KEY
│   ├─ package.json        # Dependências e scripts do frontend
│   ├─ vite.config.js      # Configuração do Vite
│   └─ src/
│       ├─ App.jsx         # Componente principal do app (comentado)
│       ├─ main.jsx        # Ponto de entrada do React
│       └─ styles.css      # Estilos da aplicação
│
└─ README.md               # Este arquivo
