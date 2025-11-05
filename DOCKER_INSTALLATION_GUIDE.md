# SOLUCAO RAPIDA - Docker nao instalado

## Problema
Docker nao esta instalado ou nao esta no PATH do Windows.

## Solucao 1: Instalar Docker Desktop (RECOMENDADO)

1. Baixar Docker Desktop para Windows:
   https://www.docker.com/products/docker-desktop/

2. Instalar e reiniciar o computador

3. Abrir Docker Desktop e esperar iniciar

4. Verificar instalacao:
   ```powershell
   docker --version
   docker compose version
   ```

5. Executar:
   ```powershell
   docker compose -f docker-compose.keycloak.yml up -d
   ```

## Solucao 2: Usar Keycloak sem Docker (Alternativa)

Se nao quiseres instalar Docker, podes usar Keycloak online ou instalar localmente:

### Opcao A: Keycloak Standalone (download JAR)
1. Baixar de: https://www.keycloak.org/downloads
2. Extrair e executar:
   ```powershell
   cd keycloak-<version>\bin
   .\kc.bat start-dev
   ```

### Opcao B: Usar servico Keycloak cloud (para testes)
- Alguns provedores oferecem Keycloak hospedado gratuitamente para desenvolvimento

## Solucao 3: Usar Authentication sem Keycloak (Mock/Dev Mode)

Se for apenas para desenvolvimento inicial, posso criar um modo de desenvolvimento sem autenticacao:

1. Comentar as linhas de autenticacao no Startup.cs
2. Remover [Authorize] dos controllers temporariamente
3. Testar a API sem tokens

---

## Proximos Passos (apos Docker instalado)

1. Iniciar Keycloak:
   ```powershell
   docker compose -f docker-compose.keycloak.yml up -d
   ```

2. Esperar 30 segundos

3. Acessar: http://localhost:8080
   - User: admin
   - Pass: admin

4. Seguir os passos do AUTHENTICATION_SETUP.md

---

## Verificar se Docker esta no PATH

```powershell
# Verificar se Docker esta instalado
Get-Command docker

# Se nao encontrar, adicionar ao PATH manualmente:
# 1. Procurar onde Docker foi instalado (ex: C:\Program Files\Docker\Docker\resources\bin)
# 2. Adicionar ao PATH do sistema
# 3. Reiniciar PowerShell
```

---

Qual solucao preferes?
1. Instalar Docker Desktop (melhor opcao)
2. Usar Keycloak standalone
3. Modo dev sem autenticacao temporariamente
