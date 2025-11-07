#!/bin/bash
# Script para exportar o realm do Keycloak para partilhar com a equipa
# Autor: Equipa 3DF
# Data: 07/11/2025

echo "========================================"
echo " Exportar Realm do Keycloak"
echo "========================================"
echo ""

# Verificar se o container está a correr
if ! docker ps | grep -q port-management-keycloak; then
    echo "[ERRO] O container 'port-management-keycloak' nao esta a correr!"
    echo ""
    echo "Execute primeiro:"
    echo "  docker-compose -f docker-compose.keycloak.yml up -d"
    echo ""
    exit 1
fi

echo "[1/3] A exportar o realm do Keycloak..."
docker exec -it port-management-keycloak /opt/keycloak/bin/kc.sh export --dir /tmp/export --realm PortManagement --users realm_file

if [ $? -ne 0 ]; then
    echo "[ERRO] Falha ao exportar o realm!"
    exit 1
fi

echo "[2/3] A copiar o ficheiro exportado..."
docker cp port-management-keycloak:/tmp/export/PortManagement-realm.json ./keycloak/imports/

if [ $? -ne 0 ]; then
    echo "[ERRO] Falha ao copiar o ficheiro!"
    exit 1
fi

echo "[3/3] A limpar ficheiros temporarios no container..."
docker exec -it port-management-keycloak rm -rf /tmp/export

echo ""
echo "========================================"
echo " Realm exportado com sucesso!"
echo "========================================"
echo ""
echo "Ficheiro criado: keycloak/imports/PortManagement-realm.json"
echo ""
echo "Proximos passos:"
echo "  1. git add keycloak/imports/PortManagement-realm.json"
echo "  2. git commit -m \"Update Keycloak realm configuration\""
echo "  3. git push"
echo ""
