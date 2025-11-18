# 📜 Scripts de Teste - Guia de Uso

Este diretório contém vários scripts PowerShell para facilitar a execução dos testes.

## 🚀 Scripts Disponíveis

### 1. `run-all-tests.ps1` - Suite Completa
**Uso**: Execução completa e interativa de todos os testes

```powershell
.\run-all-tests.ps1
```

**O que faz**:
- ✅ Executa testes unitários (Vitest)
- ✅ Gera relatório de cobertura
- ✅ Pergunta se deseja executar testes E2E
- ✅ Oferece modo interativo ou headless
- ✅ Mostra resumo final colorido

**Quando usar**: 
- Antes de fazer commit
- Para validação completa
- Para demonstração

---

### 2. `run-unit-tests.ps1` - Testes Unitários
**Uso**: Apenas testes unitários com opções

```powershell
.\run-unit-tests.ps1
```

**Opções oferecidas**:
1. **Watch mode** - Reexecuta ao salvar (desenvolvimento)
2. **Run once** - Executa uma vez (validação)
3. **UI mode** - Interface gráfica Vitest
4. **Coverage** - Com relatório de cobertura

**Quando usar**:
- Durante desenvolvimento
- Para verificar validações
- Para ver cobertura específica

---

### 3. `run-e2e-tests.ps1` - Testes E2E
**Uso**: Apenas testes Cypress com verificações

```powershell
.\run-e2e-tests.ps1
```

**O que faz**:
- 🔍 Verifica se servidor está rodando
- ⚠️ Avisa se servidor não foi detectado
- 🎯 Oferece 3 modos de execução

**Opções oferecidas**:
1. **Interactive** - Cypress UI (recomendado para debug)
2. **Headless** - Linha de comando (CI/CD)
3. **Headless com vídeos** - Grava execução

**Quando usar**:
- Para testar fluxos completos
- Para debug visual
- Para validar navegação

---

### 4. `run-quick-test.ps1` - Teste Rápido
**Uso**: Smoke test rápido

```powershell
.\run-quick-test.ps1
```

**O que faz**:
- ⚡ Executa testes unitários (sem cobertura)
- 🔍 Detecta se servidor está rodando
- 🚀 Se servidor ativo, executa smoke test E2E
- ⏭️ Se não, pula E2E

**Quando usar**:
- Validação rápida antes de commit
- Para verificar se nada quebrou
- Durante desenvolvimento iterativo

**Tempo de execução**: ~30 segundos

---

### 5. `test-ci.ps1` - Pipeline CI/CD
**Uso**: Automação para integração contínua

```powershell
# Execução completa
.\test-ci.ps1

# Pular E2E
.\test-ci.ps1 -SkipE2E

# Pular cobertura
.\test-ci.ps1 -SkipCoverage

# Apenas testes unitários
.\test-ci.ps1 -SkipE2E -SkipCoverage
```

**O que faz**:
- 📦 Instala dependências com `npm ci`
- 🧪 Executa testes unitários
- 📊 Gera cobertura em JSON
- ✅ Valida threshold de cobertura (70%)
- 🚀 Executa E2E headless
- 📋 Gera relatório estruturado

**Quando usar**:
- Em GitHub Actions
- Em Azure Pipelines
- Em Jenkins
- Validação automatizada

---

## 📊 Fluxograma de Decisão

```
Precisa executar testes?
│
├─ Durante desenvolvimento
│  ├─ Trabalhando em validações? → run-unit-tests.ps1 (watch mode)
│  └─ Trabalhando em fluxos? → run-e2e-tests.ps1 (interactive)
│
├─ Antes de commit
│  ├─ Verificação rápida? → run-quick-test.ps1
│  └─ Validação completa? → run-all-tests.ps1
│
├─ Para demonstração
│  └─ run-all-tests.ps1
│
└─ Em CI/CD
   └─ test-ci.ps1
```

---

## 🎯 Casos de Uso Comuns

### Caso 1: Desenvolvendo Nova Feature
```powershell
# Terminal 1: Servidor
npm run dev

# Terminal 2: Testes em watch mode
.\run-unit-tests.ps1
# Escolha opção 1 (Watch mode)
```

### Caso 2: Antes de Fazer Commit
```powershell
# Teste rápido primeiro
.\run-quick-test.ps1

# Se passar, validação completa
.\run-all-tests.ps1
```

### Caso 3: Debugging de Teste E2E
```powershell
# Terminal 1
npm run dev

# Terminal 2
.\run-e2e-tests.ps1
# Escolha opção 1 (Interactive)
# Clique no teste específico no Cypress UI
```

### Caso 4: Gerar Relatório para Avaliação
```powershell
.\run-unit-tests.ps1
# Escolha opção 4 (Coverage)
# Abra coverage/index.html

.\run-e2e-tests.ps1
# Escolha opção 3 (Com vídeos)
# Vídeos salvos em cypress/videos/
```

---

## ⚙️ Configuração de Ambiente

### Verificar Dependências
```powershell
# Verificar Node.js
node --version  # Deve ser >= 18

# Verificar npm
npm --version

# Instalar dependências
npm install
```

### Limpar Cache (se problemas)
```powershell
# Limpar node_modules
Remove-Item -Recurse -Force node_modules
npm install

# Limpar cache Cypress
npx cypress cache clear
npx cypress install
```

---

## 🔧 Troubleshooting

### Problema: "Script não pode ser carregado"
**Solução**: Política de execução PowerShell
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Problema: Testes E2E não encontram servidor
**Solução**:
```powershell
# Terminal separado
cd spa
npm run dev

# Aguardar mensagem:
# ➜ Local: http://localhost:5173/
```

### Problema: Cypress não abre
**Solução**:
```powershell
# Reinstalar Cypress
npx cypress install

# Verificar instalação
npx cypress verify
```

### Problema: Testes falham por timeout
**Solução**: Aumentar timeout no arquivo de teste
```typescript
// No arquivo .cy.ts
Cypress.config('defaultCommandTimeout', 10000)
```

---

## 📝 Logs e Relatórios

### Onde Encontrar Outputs

| Tipo | Localização |
|------|-------------|
| Cobertura HTML | `coverage/index.html` |
| Cobertura JSON | `coverage/coverage-summary.json` |
| Screenshots E2E | `cypress/screenshots/` |
| Vídeos E2E | `cypress/videos/` |
| Logs Vitest | Console durante execução |
| Logs Cypress | `cypress/` ou Console |

### Abrir Relatórios
```powershell
# Cobertura
Start-Process coverage/index.html

# Vídeo E2E mais recente
Start-Process (Get-ChildItem cypress/videos/*.mp4 | Sort-Object LastWriteTime -Descending | Select-Object -First 1)
```

---

## 🚀 Integração com Git

### Pre-commit Hook
Adicione ao `.git/hooks/pre-commit`:
```bash
#!/bin/sh
cd spa && pwsh -File run-quick-test.ps1
```

### GitHub Actions
```yaml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: windows-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - name: Run Tests
        run: |
          cd spa
          pwsh -File test-ci.ps1
```

---

## 📚 Recursos Adicionais

- **Documentação Completa**: `TESTING_INDEX.md`
- **Guia Rápido**: `QUICK_TEST_START.md`
- **Guia Visual**: `TESTING_VISUAL_GUIDE.md`
- **Avaliação**: `AVALIACAO_TESTES.md`

---

## 💡 Dicas Profissionais

1. **Use aliases**: Adicione ao seu `$PROFILE`:
   ```powershell
   function test-quick { Set-Location spa; .\run-quick-test.ps1 }
   function test-all { Set-Location spa; .\run-all-tests.ps1 }
   function test-unit { Set-Location spa; .\run-unit-tests.ps1 }
   function test-e2e { Set-Location spa; .\run-e2e-tests.ps1 }
   ```

2. **Monitore cobertura**: Configure threshold no `vite.config.ts`
   ```typescript
   coverage: {
     lines: 70,
     functions: 70,
     branches: 70,
     statements: 70
   }
   ```

3. **Paralelização**: Execute testes em múltiplos cores
   ```powershell
   npm run test:run -- --threads
   ```

---

**Criado**: 18 de Novembro de 2025  
**Versão**: 1.0  
**Autor**: Sistema de Testes Automatizados
