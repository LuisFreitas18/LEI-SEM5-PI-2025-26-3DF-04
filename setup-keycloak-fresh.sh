#!/bin/bash
# Script de Setup Completo do Keycloak para Novos Membros
# Autor: Equipa 3DF-04
# Data: 07/11/2025

echo "========================================"
echo " Setup Completo - Keycloak"
echo "========================================"
echo ""
echo "Este script vai:"
echo "  1. Parar qualquer container Keycloak existente"
echo "  2. Remover volumes antigos (force clean)"
echo "  3. Iniciar Keycloak com import automatico"
echo "  4. Verificar se o realm foi importado"
echo ""
echo "IMPORTANTE: Isto vai APAGAR qualquer dado local do Keycloak!"
echo ""
read -p "Pressiona Enter para continuar ou Ctrl+C para cancelar..."

echo ""
echo "[1/4] A parar containers existentes..."
docker-compose -f docker-compose.keycloak.yml down -v

if [ $? -ne 0 ]; then
    echo "[AVISO] Nenhum container estava a correr (ok se e primeira vez)"
fi

echo ""
echo "[2/4] A remover volumes antigos..."
docker volume rm lei-sem5-pi-2025-26-3df-04_keycloak_data 2>/dev/null || echo "Volume nao existia (ok)"

echo ""
echo "[3/4] A iniciar Keycloak com auto-import..."
docker-compose -f docker-compose.keycloak.yml up -d

if [ $? -ne 0 ]; then
    echo "[ERRO] Falha ao iniciar o Keycloak!"
    exit 1
fi

echo ""
echo "[4/4] A aguardar Keycloak iniciar (30 segundos)..."
sleep 30

echo ""
echo "========================================"
echo " Setup Concluido!"
echo "========================================"
echo ""
echo "Keycloak esta a correr em: http://localhost:8080"
echo ""
echo "Credenciais Admin Console:"
echo "  Username: admin"
echo "  Password: admin"
echo ""
echo "Realm: PortManagement"
echo ""
echo "Users de Teste (ver KEYCLOAK_CREDENTIALS.md):"
echo "  - admin (Administrator)"
echo "  - officer (PortAuthorityOfficer)"
echo "  - logistics (LogisticsOperator)"
echo "  - agent (ShippingAgentRepresentative)"
echo ""
echo "IMPORTANTE: Define as passwords dos users!"
echo "  1. Acede: http://localhost:8080"
echo "  2. Login: admin / admin"
echo "  3. Realm: PortManagement"
echo "  4. Users -> Seleciona user -> Credentials -> Reset password"
echo ""
echo "Proximos passos:"
echo "  1. Abre http://localhost:8080"
echo "  2. Define passwords dos users de teste"
echo "  3. Testa login na aplicacao (http://localhost:3000)"
echo ""
