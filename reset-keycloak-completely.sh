#!/bin/bash
# Script para FORCAR importacao completa do Keycloak
# Use isto quando fizer git pull e precisar dos users atualizados
# Autor: Equipa 3DF-04
# Data: 07/11/2025

echo "========================================"
echo " RESET COMPLETO DO KEYCLOAK"
echo "========================================"
echo ""
echo "ATENCAO: Este script vai:"
echo "  - APAGAR todos os dados locais do Keycloak"
echo "  - REIMPORTAR tudo do ficheiro JSON"
echo "  - Users, Roles, Clients, tudo sera resetado"
echo ""
echo "Use isto quando:"
echo "  - Fizer git pull e os users nao aparecerem"
echo "  - Quiser comecar do zero"
echo "  - Houver problemas com roles/users"
echo ""
read -p "Pressiona Enter para continuar ou Ctrl+C para cancelar..."

echo ""
echo "[1/5] A parar o Keycloak..."
docker-compose -f docker-compose.keycloak.yml stop

echo ""
echo "[2/5] A remover o container (mantem imagem)..."
docker-compose -f docker-compose.keycloak.yml rm -f

echo ""
echo "[3/5] A APAGAR O VOLUME (aqui que apaga os dados!)..."
docker volume rm lei-sem5-pi-2025-26-3df-04_keycloak_data

if [ $? -ne 0 ]; then
    echo "[AVISO] Volume nao existia ou ja foi removido"
fi

echo ""
echo "[4/5] A iniciar Keycloak FRESH (vai reimportar tudo)..."
docker-compose -f docker-compose.keycloak.yml up -d

if [ $? -ne 0 ]; then
    echo "[ERRO] Falha ao iniciar!"
    exit 1
fi

echo ""
echo "[5/5] A aguardar startup completo (45 segundos)..."
echo ""
echo "Aguarda... (0/45s)"
sleep 15
echo "Aguarda... (15/45s)"
sleep 15
echo "Aguarda... (30/45s)"
sleep 15
echo "Pronto! (45/45s)"

echo ""
echo "========================================"
echo " RESET COMPLETO CONCLUIDO!"
echo "========================================"
echo ""
echo "O Keycloak foi completamente resetado e reimportado."
echo ""
echo "Verifica agora:"
echo "  1. Acede: http://localhost:8080"
echo "  2. Login: admin / admin"
echo "  3. Realm: PortManagement"
echo "  4. Users -> Deves ver 4 users:"
echo "     - admin (Administrator)"
echo "     - officer (PortAuthorityOfficer)"
echo "     - logistics (LogisticsOperator)"
echo "     - agent (ShippingAgentRepresentative)"
echo ""
echo "Se os users aparecerem mas nao conseguires fazer login:"
echo "  - As passwords estao encriptadas no JSON"
echo "  - Tens que REDEFINIR as passwords manualmente"
echo "  - Users -> Seleciona -> Credentials -> Reset password"
echo ""
echo "Proximos passos:"
echo "  1. Define passwords dos 4 users"
echo "  2. Testa login na app: http://localhost:3000"
echo "  3. Emoji da role deve aparecer!"
echo ""
