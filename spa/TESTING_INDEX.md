# 📚 Testing Documentation Index

**Navegação rápida para toda a documentação de testes**

---

## 🎯 Começar Aqui

### Para Desenvolvedores
👉 **[QUICK_TEST_START.md](./QUICK_TEST_START.md)** - Comece aqui! Execução rápida em 5 minutos

### Para Compreensão Completa
👉 **[TESTING_GUIDE.md](./TESTING_GUIDE.md)** - Guia completo e detalhado

### Para Avaliadores/Professores
👉 **[AVALIACAO_TESTES.md](./AVALIACAO_TESTES.md)** - Checklist de avaliação

---

## 📖 Documentação Disponível

| Ficheiro | Propósito | Quando Usar |
|----------|-----------|-------------|
| **[QUICK_TEST_START.md](./QUICK_TEST_START.md)** | Quick start - Executar testes rapidamente | Primeira vez, execução rápida |
| **[TESTING_GUIDE.md](./TESTING_GUIDE.md)** | Guia completo de testes | Estudo detalhado, referência |
| **[TESTING_VISUAL_GUIDE.md](./TESTING_VISUAL_GUIDE.md)** | Referência visual e cheat sheets | Consulta rápida, comandos |
| **[TESTING_NOTES.md](./TESTING_NOTES.md)** | Notas importantes e troubleshooting | Resolver problemas, warnings TS |
| **[AVALIACAO_TESTES.md](./AVALIACAO_TESTES.md)** | Guia para avaliação | Professores, verificação de requisitos |
| **[TESTING_IMPLEMENTATION_SUMMARY.md](./TESTING_IMPLEMENTATION_SUMMARY.md)** | Resumo da implementação | Visão geral, o que foi feito |
| **[RESUMO_EXECUTIVO_TESTES.md](./RESUMO_EXECUTIVO_TESTES.md)** | Resumo executivo | Decisores, overview rápido |

---

## 🚀 Guias de Uso Rápido

### Quero executar testes agora
```bash
# Opção 1: Testes unitários
npm test

# Opção 2: Testes E2E
npm run dev        # Terminal 1
npm run cypress    # Terminal 2
```
📖 Detalhes: [QUICK_TEST_START.md](./QUICK_TEST_START.md)

### Quero entender como funcionam os testes
📖 Ler: [TESTING_GUIDE.md](./TESTING_GUIDE.md)

### Quero ver comandos rápidos
📖 Ver: [TESTING_VISUAL_GUIDE.md](./TESTING_VISUAL_GUIDE.md)

### Tenho problemas/erros
📖 Consultar: [TESTING_NOTES.md](./TESTING_NOTES.md)

### Quero avaliar/verificar requisitos
📖 Usar: [AVALIACAO_TESTES.md](./AVALIACAO_TESTES.md)

---

## 🎯 Por Objetivo

### Executar Testes
1. [QUICK_TEST_START.md](./QUICK_TEST_START.md) - Comandos rápidos
2. [TESTING_VISUAL_GUIDE.md](./TESTING_VISUAL_GUIDE.md) - Cheat sheet

### Aprender
1. [TESTING_GUIDE.md](./TESTING_GUIDE.md) - Guia completo
2. [TESTING_IMPLEMENTATION_SUMMARY.md](./TESTING_IMPLEMENTATION_SUMMARY.md) - O que foi implementado

### Resolver Problemas
1. [TESTING_NOTES.md](./TESTING_NOTES.md) - Troubleshooting
2. [TESTING_GUIDE.md](./TESTING_GUIDE.md#troubleshooting) - Secção de troubleshooting

### Avaliar/Verificar
1. [AVALIACAO_TESTES.md](./AVALIACAO_TESTES.md) - Checklist completo
2. [RESUMO_EXECUTIVO_TESTES.md](./RESUMO_EXECUTIVO_TESTES.md) - Overview

---

## 📂 Estrutura de Ficheiros de Teste

```
spa/
├── src/test/                    ← Testes Unit/Integration
│   ├── unit/                    5 ficheiros de teste
│   ├── integration/             1 ficheiro de teste
│   ├── mocks/                   Mocks (Auth, API)
│   └── setup.ts                 Setup Vitest
├── cypress/                     ← Testes E2E
│   ├── e2e/                     4 ficheiros de teste
│   └── support/                 Commands customizados
└── [Documentação]               ← Estás aqui!
    ├── TESTING_INDEX.md         Este ficheiro
    ├── QUICK_TEST_START.md      
    ├── TESTING_GUIDE.md         
    ├── TESTING_VISUAL_GUIDE.md  
    ├── TESTING_NOTES.md         
    ├── AVALIACAO_TESTES.md      
    ├── TESTING_IMPLEMENTATION_SUMMARY.md
    └── RESUMO_EXECUTIVO_TESTES.md
```

---

## 🔍 Encontrar Informação Específica

### Validação de Formulários
- **Teoria**: [TESTING_GUIDE.md](./TESTING_GUIDE.md#1-form-validation-tests)
- **Prática**: `src/test/unit/QualificationsPage.validation.test.tsx`
- **E2E**: `cypress/e2e/qualifications.crud.cy.ts`

### API Communication
- **Teoria**: [TESTING_GUIDE.md](./TESTING_GUIDE.md#2-api-communication-tests)
- **Prática**: `src/test/integration/api.communication.test.ts`
- **Mocks**: `src/test/mocks/apiMock.ts`

### Autorização
- **Teoria**: [TESTING_GUIDE.md](./TESTING_GUIDE.md#3-authorization-tests)
- **Prática**: `src/test/unit/RoleProtectedRoute.test.tsx`
- **E2E**: `cypress/e2e/authorization.cy.ts`

### User Feedback
- **Teoria**: [TESTING_GUIDE.md](./TESTING_GUIDE.md#5-user-feedback-tests)
- **Prática**: `src/test/unit/QualificationsPage.usability.test.tsx`
- **E2E**: `cypress/e2e/user-feedback.cy.ts`

---

## 💡 Dicas Rápidas

### Primeira Vez?
1. Ler [QUICK_TEST_START.md](./QUICK_TEST_START.md)
2. Executar `npm test`
3. Executar `npm run cypress`
4. Explorar os ficheiros de teste

### Tenho 5 minutos?
- Ler [RESUMO_EXECUTIVO_TESTES.md](./RESUMO_EXECUTIVO_TESTES.md)

### Tenho 15 minutos?
- Ler [QUICK_TEST_START.md](./QUICK_TEST_START.md)
- Executar testes

### Tenho 1 hora?
- Ler [TESTING_GUIDE.md](./TESTING_GUIDE.md)
- Explorar todos os ficheiros de teste
- Executar testes com coverage

### Sou Professor/Avaliador?
- Começar por [AVALIACAO_TESTES.md](./AVALIACAO_TESTES.md)
- Ver [RESUMO_EXECUTIVO_TESTES.md](./RESUMO_EXECUTIVO_TESTES.md)

---

## 📊 Estatísticas Rápidas

- **Total de Testes**: ~87
- **Ficheiros de Teste**: 10
- **Documentação**: 7 ficheiros
- **Cobertura**: >70%
- **Frameworks**: 2 (Vitest + Cypress)

---

## 🆘 Preciso de Ajuda?

1. **Problema técnico**: [TESTING_NOTES.md](./TESTING_NOTES.md)
2. **Não sei como executar**: [QUICK_TEST_START.md](./QUICK_TEST_START.md)
3. **Quero aprender mais**: [TESTING_GUIDE.md](./TESTING_GUIDE.md)
4. **Erros TypeScript**: [TESTING_NOTES.md](./TESTING_NOTES.md#typescript-errors)
5. **Cypress não abre**: [TESTING_NOTES.md](./TESTING_NOTES.md#common-issues--solutions)

---

## 📞 Navegação Recomendada

### Fluxo para Desenvolvimento
```
START
  ↓
QUICK_TEST_START.md (executar testes)
  ↓
TESTING_GUIDE.md (aprender conceitos)
  ↓
TESTING_VISUAL_GUIDE.md (referência rápida)
  ↓
Criar novos testes
```

### Fluxo para Avaliação
```
START
  ↓
RESUMO_EXECUTIVO_TESTES.md (overview)
  ↓
AVALIACAO_TESTES.md (checklist)
  ↓
Executar testes
  ↓
Verificar cobertura
```

---

## ✅ Checklist de Leitura

- [ ] Li [QUICK_TEST_START.md](./QUICK_TEST_START.md)
- [ ] Executei `npm test`
- [ ] Executei `npm run cypress`
- [ ] Li [TESTING_GUIDE.md](./TESTING_GUIDE.md)
- [ ] Vi [TESTING_VISUAL_GUIDE.md](./TESTING_VISUAL_GUIDE.md)
- [ ] Entendo a estrutura de testes
- [ ] Sei como resolver problemas básicos

---

**Última atualização**: Novembro 18, 2025  
**Localização**: `spa/TESTING_INDEX.md`  
**Propósito**: Navegação centralizada para toda a documentação de testes
