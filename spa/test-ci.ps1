#!/usr/bin/env pwsh
# Script para CI/CD - executa todos os testes sem interação

param(
    [switch]$SkipE2E = $false,
    [switch]$SkipCoverage = $false
)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  🤖 CI/CD Test Pipeline" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$ErrorActionPreference = "Continue"
$exitCode = 0

# Verificar diretório
if (-not (Test-Path "package.json")) {
    Write-Host "❌ package.json não encontrado!" -ForegroundColor Red
    exit 1
}

# Instalar dependências
Write-Host "📦 Instalando dependências..." -ForegroundColor Yellow
npm ci --silent
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Falha ao instalar dependências" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Dependências instaladas" -ForegroundColor Green
Write-Host ""

# Testes Unitários
Write-Host "🧪 Executando testes unitários..." -ForegroundColor Yellow
npm run test:run

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Testes unitários falharam" -ForegroundColor Red
    $exitCode = 1
} else {
    Write-Host "✅ Testes unitários passaram" -ForegroundColor Green
}
Write-Host ""

# Cobertura
if (-not $SkipCoverage) {
    Write-Host "📊 Gerando relatório de cobertura..." -ForegroundColor Yellow
    npm run test:coverage -- --reporter=json --reporter=json-summary
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "⚠️  Falha ao gerar cobertura" -ForegroundColor Yellow
    } else {
        Write-Host "✅ Cobertura gerada" -ForegroundColor Green
        
        # Ler cobertura (se disponível)
        if (Test-Path "coverage/coverage-summary.json") {
            $coverage = Get-Content "coverage/coverage-summary.json" | ConvertFrom-Json
            $totalCoverage = $coverage.total.lines.pct
            Write-Host "   Cobertura de linhas: $totalCoverage%" -ForegroundColor Cyan
            
            # Verificar threshold mínimo
            if ($totalCoverage -lt 70) {
                Write-Host "⚠️  Cobertura abaixo de 70%" -ForegroundColor Yellow
            }
        }
    }
    Write-Host ""
}

# Testes E2E
if (-not $SkipE2E) {
    Write-Host "🚀 Executando testes E2E..." -ForegroundColor Yellow
    Write-Host "   (assumindo que servidor já está rodando)" -ForegroundColor DarkGray
    
    npm run e2e:headless
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Testes E2E falharam" -ForegroundColor Red
        $exitCode = 1
    } else {
        Write-Host "✅ Testes E2E passaram" -ForegroundColor Green
    }
    Write-Host ""
}

# Resumo
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  📊 RESUMO CI/CD" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

if ($exitCode -eq 0) {
    Write-Host "✅ Pipeline executado com sucesso!" -ForegroundColor Green
} else {
    Write-Host "❌ Pipeline falhou!" -ForegroundColor Red
}

Write-Host ""
exit $exitCode
