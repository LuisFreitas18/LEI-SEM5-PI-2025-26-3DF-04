#!/usr/bin/env pwsh
# Script para executar testes E2E com Cypress

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  🚀 Testes E2E (Cypress)" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar se estamos no diretório correto
if (-not (Test-Path "package.json")) {
    Write-Host "❌ Erro: package.json não encontrado!" -ForegroundColor Red
    Write-Host "Por favor execute este script no diretório spa/" -ForegroundColor Yellow
    exit 1
}

# Verificar se o servidor está rodando
Write-Host "🔍 Verificando se o servidor de desenvolvimento está rodando..." -ForegroundColor Yellow

$serverRunning = $false
try {
    $response = Invoke-WebRequest -Uri "http://localhost:5173" -Method Head -TimeoutSec 2 -ErrorAction SilentlyContinue
    $serverRunning = $true
} catch {
    $serverRunning = $false
}

if (-not $serverRunning) {
    Write-Host ""
    Write-Host "⚠️  ATENÇÃO: Servidor não detectado!" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Os testes E2E precisam que o servidor esteja rodando." -ForegroundColor White
    Write-Host "Por favor:" -ForegroundColor White
    Write-Host "  1. Abra outro terminal" -ForegroundColor Cyan
    Write-Host "  2. Execute: cd spa && npm run dev" -ForegroundColor Cyan
    Write-Host "  3. Aguarde o servidor iniciar em http://localhost:5173" -ForegroundColor Cyan
    Write-Host ""
    
    $continue = Read-Host "Deseja continuar mesmo assim? (s/n)"
    if ($continue -ne "s" -and $continue -ne "S") {
        Write-Host "❌ Execução cancelada" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "✅ Servidor detectado em http://localhost:5173" -ForegroundColor Green
}

Write-Host ""
Write-Host "Escolha o modo de execução:" -ForegroundColor Cyan
Write-Host "  [1] Interactive (Cypress UI - recomendado)" -ForegroundColor White
Write-Host "  [2] Headless (linha de comando)" -ForegroundColor White
Write-Host "  [3] Headless com vídeos" -ForegroundColor White
Write-Host ""
$choice = Read-Host "Escolha uma opção (1-3)"

Write-Host ""

switch ($choice) {
    "1" {
        Write-Host "▶️  Abrindo Cypress UI..." -ForegroundColor Green
        Write-Host ""
        Write-Host "Na interface do Cypress:" -ForegroundColor Yellow
        Write-Host "  - Selecione 'E2E Testing'" -ForegroundColor White
        Write-Host "  - Escolha um navegador (Chrome recomendado)" -ForegroundColor White
        Write-Host "  - Clique nos testes que deseja executar" -ForegroundColor White
        Write-Host ""
        npm run cypress
    }
    "2" {
        Write-Host "▶️  Executando testes E2E (headless)..." -ForegroundColor Green
        Write-Host ""
        npm run e2e:headless
    }
    "3" {
        Write-Host "▶️  Executando testes E2E com gravação..." -ForegroundColor Green
        Write-Host ""
        npx cypress run --config video=true
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host ""
            Write-Host "✅ Vídeos salvos em: cypress/videos/" -ForegroundColor Green
        }
    }
    default {
        Write-Host "❌ Opção inválida!" -ForegroundColor Red
        exit 1
    }
}

$exitCode = $LASTEXITCODE

Write-Host ""
if ($exitCode -eq 0) {
    Write-Host "✅ Testes E2E concluídos com sucesso!" -ForegroundColor Green
} else {
    Write-Host "❌ Alguns testes E2E falharam!" -ForegroundColor Red
    Write-Host ""
    Write-Host "💡 Dicas de troubleshooting:" -ForegroundColor Yellow
    Write-Host "  - Verifique se o servidor está rodando" -ForegroundColor White
    Write-Host "  - Limpe o cache: npx cypress cache clear" -ForegroundColor White
    Write-Host "  - Consulte: TESTING_VISUAL_GUIDE.md" -ForegroundColor White
}

Write-Host ""
exit $exitCode
