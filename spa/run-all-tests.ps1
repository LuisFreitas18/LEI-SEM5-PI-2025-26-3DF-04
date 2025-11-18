#!/usr/bin/env pwsh
# Script para executar todos os testes do SPA
# Executa testes unitários, de integração e E2E

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  🧪 Executando Suite Completa de Testes" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar se estamos no diretório correto
if (-not (Test-Path "package.json")) {
    Write-Host "❌ Erro: package.json não encontrado!" -ForegroundColor Red
    Write-Host "Por favor execute este script no diretório spa/" -ForegroundColor Yellow
    exit 1
}

# Verificar se node_modules existe
if (-not (Test-Path "node_modules")) {
    Write-Host "📦 Instalando dependências..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Erro ao instalar dependências!" -ForegroundColor Red
        exit 1
    }
}

# Limpar terminal
Clear-Host

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  FASE 1: Testes Unitários (Vitest)" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "▶️  Executando testes unitários..." -ForegroundColor Green
npm run test:run

$unitTestsExitCode = $LASTEXITCODE

if ($unitTestsExitCode -eq 0) {
    Write-Host "✅ Testes unitários passaram!" -ForegroundColor Green
} else {
    Write-Host "❌ Alguns testes unitários falharam!" -ForegroundColor Red
}

Write-Host ""
Write-Host "Pressione qualquer tecla para continuar com o relatório de cobertura..." -ForegroundColor Yellow
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  FASE 2: Cobertura de Código" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "▶️  Gerando relatório de cobertura..." -ForegroundColor Green
npm run test:coverage

$coverageExitCode = $LASTEXITCODE

if ($coverageExitCode -eq 0) {
    Write-Host "✅ Relatório de cobertura gerado!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📊 Verifique o relatório em:" -ForegroundColor Cyan
    Write-Host "   coverage/index.html" -ForegroundColor White
} else {
    Write-Host "⚠️  Erro ao gerar relatório de cobertura" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Pressione qualquer tecla para continuar com testes E2E..." -ForegroundColor Yellow
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  FASE 3: Testes E2E (Cypress)" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "⚠️  ATENÇÃO: Para os testes E2E funcionarem:" -ForegroundColor Yellow
Write-Host "   1. O servidor de desenvolvimento deve estar rodando" -ForegroundColor White
Write-Host "   2. Abra outro terminal e execute: npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "Deseja executar testes E2E agora?" -ForegroundColor Cyan
Write-Host "  [1] Sim, modo interativo (Cypress UI)" -ForegroundColor White
Write-Host "  [2] Sim, modo headless (linha de comando)" -ForegroundColor White
Write-Host "  [3] Não, pular testes E2E" -ForegroundColor White
Write-Host ""
$choice = Read-Host "Escolha uma opção (1-3)"

$e2eExitCode = 0

switch ($choice) {
    "1" {
        Write-Host ""
        Write-Host "▶️  Abrindo Cypress (modo interativo)..." -ForegroundColor Green
        npm run cypress
        $e2eExitCode = $LASTEXITCODE
    }
    "2" {
        Write-Host ""
        Write-Host "▶️  Executando testes E2E (headless)..." -ForegroundColor Green
        npm run e2e:headless
        $e2eExitCode = $LASTEXITCODE
    }
    "3" {
        Write-Host ""
        Write-Host "⏭️  Pulando testes E2E" -ForegroundColor Yellow
        $e2eExitCode = -1  # Indicador de "pulado"
    }
    default {
        Write-Host ""
        Write-Host "⏭️  Opção inválida, pulando testes E2E" -ForegroundColor Yellow
        $e2eExitCode = -1
    }
}

# Resumo Final
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  📊 RESUMO DA EXECUÇÃO" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Testes Unitários:        " -NoNewline
if ($unitTestsExitCode -eq 0) {
    Write-Host "✅ PASSOU" -ForegroundColor Green
} else {
    Write-Host "❌ FALHOU" -ForegroundColor Red
}

Write-Host "Cobertura de Código:     " -NoNewline
if ($coverageExitCode -eq 0) {
    Write-Host "✅ GERADO" -ForegroundColor Green
} else {
    Write-Host "⚠️  ERRO" -ForegroundColor Yellow
}

Write-Host "Testes E2E:              " -NoNewline
if ($e2eExitCode -eq 0) {
    Write-Host "✅ PASSOU" -ForegroundColor Green
} elseif ($e2eExitCode -eq -1) {
    Write-Host "⏭️  PULADO" -ForegroundColor Yellow
} else {
    Write-Host "❌ FALHOU" -ForegroundColor Red
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Determinar código de saída final
$finalExitCode = 0
if ($unitTestsExitCode -ne 0) { $finalExitCode = 1 }
if ($e2eExitCode -gt 0) { $finalExitCode = 1 }

if ($finalExitCode -eq 0) {
    Write-Host "🎉 Todos os testes executados com sucesso!" -ForegroundColor Green
} else {
    Write-Host "⚠️  Alguns testes falharam. Revise os logs acima." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "📚 Para mais informações, consulte:" -ForegroundColor Cyan
Write-Host "   - TESTING_INDEX.md" -ForegroundColor White
Write-Host "   - QUICK_TEST_START.md" -ForegroundColor White
Write-Host ""

exit $finalExitCode
