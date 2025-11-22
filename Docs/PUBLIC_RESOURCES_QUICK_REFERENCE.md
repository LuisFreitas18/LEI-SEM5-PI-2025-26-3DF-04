# Public Resources Quick Reference

Setup para criar a pasta partilhada de recursos publicos (regulamentos, relatorios, estatisticas) na VM Debian (backend) e para ligar via VSCode/React.

## Localizacao e permissoes
- Pasta: `/var/www/portmanagement/public-resources`
- Dono: `deploy` (utilizador do servico)
- Grupo com escrita: `portresources-admins` (admins autorizados)
- Outros utilizadores: leitura/execucao apenas
- Configuracao extra: bit setgid ativo e ACLs para manter o grupo e permissoes nas novas entradas.
- appsettings (Prod): `PublicResources:RootPath=/var/www/portmanagement/public-resources`
- appsettings.Development: usa `PublicResourcesStorage/Documentation` por defeito.

## Passo a passo na VM Debian (como root/sudo)
1) Entrar na VM: `ssh deploy@<ip_da_vm>` e depois `sudo -s` para ficar root.
2) Instalar dependencias:
```bash
apt-get update -y
apt-get install -y acl auditd
```
3) Criar grupo e dar acesso ao utilizador do servico (nome do grupo tem de ter o “s” no fim):
```bash
groupadd --system portresources-admins   # se ja existir, ignora
usermod -a -G portresources-admins deploy
id deploy    # confirmar que o grupo aparece
```
4) Criar a pasta partilhada (raiz dos ficheiros que o site expõe):
```bash
mkdir -p /var/www/portmanagement/public-resources
chown deploy:portresources-admins /var/www/portmanagement/public-resources
chmod 2775 /var/www/portmanagement/public-resources   # setgid ativo
```
5) Definir ACLs para garantir escrita so aos admins e leitura para o resto:
```bash
setfacl -m g:portresources-admins:rwx /var/www/portmanagement/public-resources
setfacl -m o::rx /var/www/portmanagement/public-resources
setfacl -d -m u:deploy:rwx /var/www/portmanagement/public-resources
setfacl -d -m g:portresources-admins:rwx /var/www/portmanagement/public-resources
setfacl -d -m o::rx /var/www/portmanagement/public-resources
```
6) Ativar auditoria de acesso a esta pasta (edicao manual, sem `cat <<EOF`):
- Abrir/editar o ficheiro `/etc/audit/rules.d/public-resources.rules` (como root). Se nao existir, cria-lo.
- Dentro do ficheiro, colocar apenas esta linha:
```
-w /var/www/portmanagement/public-resources -p rwa -k public_resources
```
- Guardar o ficheiro e aplicar permissoes: `chmod 640 /etc/audit/rules.d/public-resources.rules`
- Ativar o auditd: `systemctl enable --now auditd`
- Recarregar regras: `augenrules --load` (ou, se preferires sem augenrules, `auditctl -w /var/www/portmanagement/public-resources -p rwa -k public_resources`)
7) Reiniciar/recaregar o servico da API apos atualizar appsettings (ver secao abaixo):
```bash
systemctl restart portmanagement.service
```

## Verificar permissoes
```bash
ls -ld /var/www/portmanagement/public-resources
getfacl /var/www/portmanagement/public-resources
```
Deve mostrar `deploy portresources-admins` como owner:group e permissoes `drwxrwsr-x` com ACLs default para manter o grupo e leitura global.

## Auditoria de acesso
- Ficheiro: `/var/log/audit/audit.log`
- Regras: `-w /var/www/portmanagement/public-resources -p rwa -k public_resources`
- Consultar eventos:
```bash
sudo ausearch -k public_resources
sudo aureport -f -k public_resources
```

## Operacoes do dia a dia
- Adicionar admin com escrita: `sudo usermod -a -G portresources-admins <utilizador>`
- Apontar uploads do backend/publicacao para `public-resources` (o servico corre como `deploy`, ja tem permissao de escrita via grupo).
- Ficheiros colocados pela aplicacao herdam o grupo `portresources-admins` e ficam legiveis para todos os utilizadores autenticados; apenas admins conseguem escrever.

## Configuracao no appsettings (VSCode)
- Prod (`appsettings.json` na raiz):
```json
  "PublicResources": {
    "RootPath": "/var/www/portmanagement/public-resources"
  }
```
- Dev (`appsettings.Development.json` na raiz):
```json
  "PublicResources": {
    "RootPath": "PublicResourcesStorage/Documentation"
  }
```
No desenvolvimento local (VSCode), criar a pasta `PublicResourcesStorage/Documentation` na raiz do repo se nao existir:
```bash
mkdir -p PublicResourcesStorage/Documentation
```

## Endpoints backend (C#)
- GET `/api/public-resources` (auth): lista ficheiros `name/size/lastModified`.
- GET `/api/public-resources/{fileName}` (auth): download.
- POST `/api/public-resources` (admin): upload `multipart/form-data` com campo `file`.
- DELETE `/api/public-resources/{fileName}` (admin): remover ficheiro.
- Auditoria: todas as operacoes registadas em `AuditLogs/PublicResourceAccess.log` (dentro do working directory do backend).

## Ligacao no frontend React (exemplo com Auth0)
```js
// Listar
const token = await getAccessTokenSilently();
const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/public-resources`, {
  headers: { Authorization: `Bearer ${token}` }
});
const files = await res.json();

// Download
const download = async (name) => {
  const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/public-resources/${encodeURIComponent(name)}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
};

// Upload (apenas admin)
const form = new FormData();
form.append('file', selectedFile);
await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/public-resources`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}` },
  body: form
});
```

## Checklist final
- VM: grupo existe e `deploy` pertence? (`getent group portresources-admins`, `id deploy`)
- VM: pasta `/var/www/portmanagement/public-resources` com `drwxrwsr-x` e ACLs default?
- VM: regra auditd carregada? (`ausearch -k public_resources`)
- C# appsettings apontam para a pasta correta (prod e dev)?
- Frontend `.env` usa `VITE_API_BASE_URL` a apontar para o backend?
