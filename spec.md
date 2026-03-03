# DislexiaEdu - Plataforma de Apoio para Alunos com Dislexia no Ensino Superior

## Current State
Projeto novo, sem código existente.

## Requested Changes (Diff)

### Add
- Plataforma educacional voltada para alunos universitários com dislexia
- Sistema de cadastro de alunos com perfil de dislexia
- Módulo de atividades/exercícios adaptados (leitura, escrita, memória, atenção)
- Sistema de recompensas em pontos convertíveis em dinheiro (cashback/saldo virtual)
- Painel do aluno com progresso, saldo de recompensas e histórico de atividades
- Painel administrativo para gerenciar alunos e recompensas
- Sistema de conquistas (badges) por metas cumpridas
- Ranking de alunos (opcional, para engajamento)
- Histórico de transações de recompensas

### Modify
- N/A (projeto novo)

### Remove
- N/A (projeto novo)

## Implementation Plan

### Backend (Motoko)
- Entidade `Student`: id, nome, email, curso, universidade, pontos acumulados, saldo disponível
- Entidade `Activity`: id, tipo, título, descrição, pontos de recompensa, dificuldade
- Entidade `ActivityCompletion`: studentId, activityId, data, pontos ganhos
- Entidade `Reward`: id, studentId, valor, tipo (cashback/saque), status, data
- Entidade `Achievement`: id, título, descrição, critério, ícone
- Operações: registrar aluno, completar atividade, resgatar recompensa, listar atividades, obter progresso, listar conquistas

### Frontend (React)
- Tela de boas-vindas / landing page explicando a plataforma
- Tela de cadastro/login do aluno
- Dashboard do aluno: pontos, saldo, progresso, atividades recentes
- Tela de atividades: lista de exercícios adaptados com feedback visual acessível
- Tela de recompensas: saldo disponível, histórico, botão de resgate
- Tela de conquistas/badges
- Painel admin: lista de alunos, gerenciamento de atividades e recompensas
- Tipografia acessível (fontes legíveis, espaçamento amplo, alto contraste)
- Suporte a modo de fácil leitura (texto maior, linha destacada)
