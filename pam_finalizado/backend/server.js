// server.js - Servidor backend que atua como proxy seguro para APIs do Google Maps

// Importa o Express, framework web para criar rotas e servidores
import express from "express";

// Importa o node-fetch para fazer requisições HTTP ao Google Maps
import fetch from "node-fetch";

// Importa o CORS para permitir que o frontend acesse o backend de outro domínio/porta
import cors from "cors";

// Importa dotenv para ler variáveis de ambiente do arquivo .env
import dotenv from "dotenv";
dotenv.config(); // Carrega as variáveis de ambiente do backend/.env

// Cria a instância do servidor Express
const app = express();

// Habilita CORS para permitir requisições de qualquer origem (frontend)
app.use(cors());

// Habilita parsing de JSON no corpo das requisições
app.use(express.json());

// Define a porta do backend, usando a variável de ambiente PORT ou 3001 como padrão
const PORT = process.env.PORT || 3001;

// =====================================
// Rota proxy para Geocoding (converter endereço em coordenadas)
// =====================================
app.get("/api/geocode", async (req, res) => {
  const address = req.query.address; // Recebe o endereço enviado pelo frontend

  // Se não houver endereço, retorna erro 400
  if (!address) return res.status(400).json({ error: "Endereço não fornecido" });

  try {
    // Monta a URL da API de Geocoding do Google, usando a chave do backend
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${process.env.GOOGLE_API_KEY}`;

    // Faz a requisição à API do Google
    const response = await fetch(url);

    // Converte a resposta em JSON
    const data = await response.json();

    // Retorna os dados para o frontend
    res.json(data);
  } catch (err) {
    // Se houver erro, retorna status 500 com a mensagem
    res.status(500).json({ error: err.message });
  }
});

// =====================================
// Rota proxy para Directions (calcular rota entre origem e destino)
// =====================================
app.get("/api/directions", async (req, res) => {
  const origin = req.query.origin;       // Origem (lat,lng ou endereço)
  const destination = req.query.destination; // Destino (lat,lng ou endereço)

  // Se não houver origem ou destino, retorna erro 400
  if (!origin || !destination)
    return res.status(400).json({ error: "Origem ou destino não fornecido" });

  try {
    // Monta a URL da API de Directions do Google, usando a chave do backend
    const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&key=${process.env.GOOGLE_API_KEY}`;

    // Faz a requisição à API do Google
    const response = await fetch(url);

    // Converte a resposta em JSON
    const data = await response.json();

    // Retorna os dados para o frontend
    res.json(data);
  } catch (err) {
    // Se houver erro, retorna status 500 com a mensagem
    res.status(500).json({ error: err.message });
  }
});

// Inicia o servidor na porta definida e exibe mensagem no console
app.listen(PORT, () => {
  console.log(`Backend proxy seguro rodando na porta ${PORT}`);
});

