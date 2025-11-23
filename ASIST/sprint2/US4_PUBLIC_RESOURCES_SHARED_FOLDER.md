# US4 — Public Resources Shared Folder (VM + API + SPA)

## Objetivo
Criar uma pasta pública no backend (VM Debian) onde todos os utilizadores autenticados podem ler/descarregar recursos (regulamentos, relatórios, estatísticas) e apenas administradores podem escrever/gerir, com auditoria de acessos e ligação via frontend React.

## Requisitos cumpridos
- Leitura/download para todos os utilizadores autenticados.
- Escrita (upload/delete) apenas para Administradores.
- Pasta dedicada no backend (VM) com setgid + ACLs para manter grupo e herdar permissões.
- Auditoria de acesso via `auditd` com key `public_resources`.
- Endpoints REST no backend (.NET) e página dedicada no frontend (Vite/React) com botão de upload limitado a admins.
- CORS configurado para origens locais e IPs da rede do cliente.

## Arquitetura e localizações
- Pasta na VM: `/var/www/portmanagement/public-resources` (prod).
- Dono/serviço: `deploy`; grupo de escrita: `portresources-admins`; outros: leitura/execução.
- appsettings (prod): `PublicResources:RootPath=/var/www/portmanagement/public-resources`.
- appsettings (dev): `PublicResources:RootPath=PublicResourcesStorage/Documentation` (pasta local no repo).
- Auditoria: regra em `/etc/audit/rules.d/public-resources.rules` com `-k public_resources`.

## Configuração na VM (root/sudo)
1) Pacotes: `apt-get install -y acl auditd`.
2) Grupo e user: `groupadd --system portresources-admins` (ignora se existe); `usermod -a -G portresources-admins deploy`; confirmar `id deploy`.
3) Pasta: `mkdir -p /var/www/portmanagement/public-resources`; `chown deploy:portresources-admins /var/www/portmanagement/public-resources`; `chmod 2775 /var/www/portmanagement/public-resources`.
4) ACLs:
```
setfacl -m g:portresources-admins:rwx /var/www/portmanagement/public-resources
setfacl -m o::rx /var/www/portmanagement/public-resources
setfacl -d -m u:deploy:rwx /var/www/portmanagement/public-resources
setfacl -d -m g:portresources-admins:rwx /var/www/portmanagement/public-resources
setfacl -d -m o::rx /var/www/portmanagement/public-resources
```
5) Auditoria: editar `/etc/audit/rules.d/public-resources.rules` com a linha  
`-w /var/www/portmanagement/public-resources -p rwa -k public_resources`e fazer os comandos:
`chmod 640 /etc/audit/rules.d/public-resources.rules`; `systemctl enable --now auditd`; `augenrules --load`.
6) CORS (prod): em `/var/www/portmanagement/appsettings.json`, `Cors:AllowedOrigins` incluir a origem da SPA (ex.: `http://localhost:5173`, `http://10.8.233.105:5173`, `http://192.168.1.154:5173`). Reiniciar serviço: `systemctl restart portmanagement.service`.

## Backend (.NET) — API
- Controlador: `Controllers/PublicResources/PublicResourcesController.cs`
  - `GET /api/public-resources` (auth): lista ficheiros (`name`, `size`, `lastModifiedUtc`).
  - `GET /api/public-resources/{fileName}` (auth): download.
  - `POST /api/public-resources` (admin): upload `multipart/form-data`, campo `file`, limite 50 MB.
  - `DELETE /api/public-resources/{fileName}` (admin): apagar.
  - Auditoria de cada ação em `AuditLogs/PublicResourceAccess.log` (working dir).
- Config: `PublicResources:RootPath` lido de appsettings (prod/dev).

## Frontend (Vite/React)
- Página: `spa/src/pages/PublicResourcesPage.tsx` (+ CSS). Lista e faz download para qualquer autenticado; mostra botão de upload e delete só se `Administrator`.
- Serviço: `spa/src/services/api/publicResourcesService.ts` (list/download/upload/delete).
- Rota: `/public-resources` em `spa/src/routing/AppRoutes.tsx`.
- Menu: link “Public Resources” em `Header` para utilizadores autenticados (qualquer role).
- Env local: `spa/.env` → `VITE_API_BASE_URL=http://<host-backend>:5000`.

## Testes manuais realizados
- GET lista e download com utilizador autenticado não-admin → OK.
- Upload e delete apenas com role `Administrator` → OK.
- CORS validado após incluir origens no `appsettings` da VM → OK (sem erros de CORS).
- Auditoria: `ausearch -k public_resources` devolve eventos de acesso (dotnet/ls/getfacl).

## Troubleshooting rápido
- CORS: adicionar origem da SPA em `Cors:AllowedOrigins` (appsettings) e reiniciar serviço.
- 401/403: verificar token e role `Administrator` para POST/DELETE.
- 415/500 no upload: garantir `multipart/form-data` com campo `file` (frontend já envia assim).
- Permissões: `getfacl /var/www/portmanagement/public-resources` deve mostrar owner `deploy`, grupo `portresources-admins`, `drwxrwsr-x+` com defaults.
- Auditoria: `auditctl -l | grep public-resources` para confirmar regra carregada.
