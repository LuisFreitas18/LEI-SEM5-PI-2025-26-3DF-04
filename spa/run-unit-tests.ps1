#!/usr/bin/env pwsh
# Script para executar apenas testes unitários

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  🧪 Testes Unitários (Vitest)" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar se estamos no diretório correto
if (-not (Test-Path "package.json")) {
    Write-Host "❌ Erro: package.json não encontrado!" -ForegroundColor Red
    Write-Host "Por favor execute este script no diretório spa/" -ForegroundColor Yellow
    exit 1
}

Write-Host "Escolha o modo de execução:" -ForegroundColor Cyan
Write-Host "  [1] Watch mode (reexecuta ao salvar arquivos)" -ForegroundColor White
Write-Host "  [2] Run once (executa uma vez)" -ForegroundColor White
Write-Host "  [3] UI mode (interface gráfica)" -ForegroundColor White
Write-Host "  [4] Coverage (com relatório de cobertura)" -ForegroundColor White
Write-Host ""
$choice = Read-Host "Escolha uma opção (1-4)"

Write-Host ""

switch ($choice) {
    "1" {
        Write-Host "▶️  Executando em watch mode..." -ForegroundColor Green
        Write-Host "   Pressione 'q' para sair" -ForegroundColor Yellow
        Write-Host ""
        npm test
    }
    "2" {
        Write-Host "▶️  Executando testes..." -ForegroundColor Green
        Write-Host ""
        npm run test:run
    }
    "3" {
        Write-Host "▶️  Abrindo Vitest UI..." -ForegroundColor Green
        Write-Host ""
        npm run test:ui
    }
    "4" {
        Write-Host "▶️  Executando com cobertura..." -ForegroundColor Green
        Write-Host ""
        npm run test:coverage
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host ""
            Write-Host "✅ Relatório gerado em: coverage/index.html" -ForegroundColor Green
            
            # Perguntar se quer abrir o relatório
            Write-Host ""
            $openReport = Read-Host "Deseja abrir o relatório de cobertura? (s/n)"
            if ($openReport -eq "s" -or $openReport -eq "S") {
                Start-Process "coverage/index.html"
            }
        }
    }
    default {
        Write-Host "❌ Opção inválida!" -ForegroundColor Red
        exit 1
    }
}

exit $LASTEXITCODE
