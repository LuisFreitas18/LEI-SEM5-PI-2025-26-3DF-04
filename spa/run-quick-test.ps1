#!/usr/bin/env pwsh
# Script de teste rápido - executa testes essenciais

Write-Host ""
Write-Host "⚡ TESTE RÁPIDO" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
Write-Host ""

# Verificar se estamos no diretório correto
if (-not (Test-Path "package.json")) {
    Write-Host "❌ Execute este script no diretório spa/" -ForegroundColor Red
    exit 1
}

# 1. Testes Unitários (sem cobertura para ser rápido)
Write-Host "1️⃣  Testes Unitários..." -ForegroundColor Yellow
npm run test:run -- --reporter=dot

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Testes unitários falharam!" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Testes unitários OK" -ForegroundColor Green
Write-Host ""

# 2. Verificar se servidor está rodando para E2E
Write-Host "2️⃣  Verificando servidor..." -ForegroundColor Yellow

$serverRunning = $false
try {
    $null = Invoke-WebRequest -Uri "http://localhost:5173" -Method Head -TimeoutSec 2 -ErrorAction SilentlyContinue
    $serverRunning = $true
} catch {
    $serverRunning = $false
}

if ($serverRunning) {
    Write-Host "✅ Servidor detectado" -ForegroundColor Green
    Write-Host ""
    Write-Host "3️⃣  Testes E2E (smoke test)..." -ForegroundColor Yellow
    
    # Executar apenas teste de autorização (mais rápido)
    npx cypress run --spec "cypress/e2e/authorization.cy.ts" --quiet
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Testes E2E OK" -ForegroundColor Green
    } else {
        Write-Host "❌ Testes E2E falharam!" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "⏭️  Servidor não detectado, pulando E2E" -ForegroundColor Yellow
    Write-Host "   Para testes E2E, execute: npm run dev" -ForegroundColor DarkGray
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
Write-Host "🎉 TESTE RÁPIDO CONCLUÍDO!" -ForegroundColor Green
Write-Host ""

exit 0
