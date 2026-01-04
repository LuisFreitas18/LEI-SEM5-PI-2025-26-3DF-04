# US 4.4.11 - Configuração de Partilha de Rede SMB/CIFS

**Tarefa:** Como Administrador de Sistema, quero configurar um diretório de rede partilhado usando SMB/CIFS ou NFS, para que as equipas possam trocar ficheiros de forma eficiente e segura.

**Data de Implementação:** 30 de dezembro de 2025  
**IP do Servidor:** 10.9.51.206  
**Grupo da Equipa:** lgrupo2  
**Utilizador de Teste:** luser1  
**Diretório Partilhado:** /srv/samba/partilha_equipa

---

## 📋 Índice

1. [Conformidade com Critérios de Aceitação](#conformidade-com-critérios-de-aceitação)
2. [Configuração do Servidor](#configuração-do-servidor)
3. [Guia de Ligação de Clientes](#guia-de-ligação-de-clientes)
4. [Segurança e Conformidade](#segurança-e-conformidade)
5. [Resolução de Problemas](#resolução-de-problemas)

---

## ✅ Conformidade com Critérios de Aceitação

| Critério | Estado | Detalhes de Implementação |
|-----------|--------|------------------------|
| **Permissões e controlos de acesso apropriados** | ✅ Conforme | • Permissões do diretório: `2770` (SetGID)<br>• Propriedade de grupo: `lgrupo2`<br>• Acesso Samba: `valid users = @lgrupo2`<br>• Máscaras de ficheiro: `0660` / `0770` |
| **Instruções de ligação para Linux e Windows** | ✅ Conforme | • Windows: Mapeamento PowerShell e acesso GUI<br>• Linux: Instruções de montagem GUI e terminal |
| **Políticas institucionais de tratamento de dados** | ✅ Conforme | • SetGID garante herança de grupo<br>• Acesso restrito apenas à equipa autorizada<br>• Sem acesso público<br>• Firewall configurada |

---

## 🖥️ Configuração do Servidor

### 1. Criação de Diretório e Permissões

O diretório partilhado foi criado com permissões seguras garantindo trabalho colaborativo enquanto mantém a segurança dos dados:

```bash
# Create the shared directory
sudo mkdir -p /srv/samba/partilha_equipa

# Set group ownership to team group
sudo chown :lgrupo2 /srv/samba/partilha_equipa

# Set permissions with SetGID (2770)
sudo chmod 2770 /srv/samba/partilha_equipa
```

**Decomposição de Permissões:**
- `2770` = SetGID + rwxrwx---
- **Bit SetGID (2)**: Todos os ficheiros criados herdam o grupo `lgrupo2`
- **Permissões do proprietário (7)**: Read, Write, Execute
- **Permissões do grupo (7)**: Read, Write, Execute
- **Permissões de outros (0)**: Sem acesso

### 2. Configuração do Samba

Configuração adicionada a `/etc/samba/smb.conf`:

```ini
[PartilhaEquipa]
   comment = Partilha do lgrupo2
   path = /srv/samba/partilha_equipa
   browseable = yes
   read only = no
   valid users = @lgrupo2
   force group = lgrupo2
   create mask = 0660
   directory mask = 0770
```

**Parâmetros de Configuração:**
- `browseable = yes`: Partilha é visível na rede
- `read only = no`: Acesso completo de leitura/escrita
- `valid users = @lgrupo2`: Apenas membros da equipa podem aceder
- `force group = lgrupo2`: Todos os ficheiros pertencem ao grupo da equipa
- `create mask = 0660`: Novos ficheiros obtêm permissões `-rw-rw----`
- `directory mask = 0770`: Novos diretórios obtêm permissões `drwxrwx---`

### 3. Configuração de Rede e Firewall

Portas SMB abertas na firewall do servidor:

```bash
# Enable Samba service in firewall
sudo firewall-cmd --permanent --add-service=samba

# Reload firewall configuration
sudo firewall-cmd --reload
```

**Portas Abertas:**
- TCP 139 (NetBIOS Session Service)
- TCP 445 (SMB over TCP)
- UDP 137 (NetBIOS Name Service)
- UDP 138 (NetBIOS Datagram Service)

### 4. Gestão de Utilizadores

Password SMB definida para utilizador da equipa:

```bash
# Add Samba password for existing Linux user
sudo smbpasswd -a luser1
```

**Nota:** O utilizador deve existir no sistema Linux antes de adicionar credenciais SMB.

---

## 📡 Guia de Ligação de Clientes

### Clientes Windows

#### Método 1: File Explorer (GUI)

1. Abrir **File Explorer**
2. Na barra de endereço, escrever:
   ```
   \\10.9.51.206\PartilhaEquipa
   ```
3. Pressionar **Enter**
4. Quando solicitado, introduzir credenciais:
   - **Username:** `luser1`
   - **Password:** [password SMB]

#### Método 2: Mapear Unidade de Rede (PowerShell)

```powershell
# Map as drive Z: with persistent connection
New-PSDrive -Name "Z" -PSProvider FileSystem -Root "\\10.9.51.206\PartilhaEquipa" -Persist -Credential "luser1"
```

Quando solicitado, introduzir a password SMB para `luser1`.

#### Método 3: Mapear Unidade de Rede (GUI)

1. Abrir **File Explorer**
2. Clicar **This PC** → **Map network drive**
3. Selecionar letra de unidade (por exemplo, **Z:**)
4. Introduzir pasta: `\\10.9.51.206\PartilhaEquipa`
5. Marcar **Reconnect at sign-in**
6. Clicar **Finish**
7. Introduzir credenciais quando solicitado

### Clientes Linux

#### Método 1: File Manager (GUI)

1. Abrir o gestor de ficheiros (Nautilus, Dolphin, Thunar, etc.)
2. Usar opção **Connect to Server**
3. Introduzir endereço do servidor:
   ```
   smb://10.9.51.206/PartilhaEquipa
   ```
4. Introduzir credenciais:
   - **Username:** `luser1`
   - **Domain:** Deixar vazio ou usar nome do workgroup
   - **Password:** [password SMB]

#### Método 2: Montagem em Terminal

```bash
# Create mount point
sudo mkdir -p /mnt/partilha_equipa

# Mount the share
sudo mount -t cifs -o username=luser1 //10.9.51.206/PartilhaEquipa /mnt/partilha_equipa

# Or with credentials file (more secure)
sudo mount -t cifs -o credentials=/home/user/.smbcredentials //10.9.51.206/PartilhaEquipa /mnt/partilha_equipa
```

**Formato do ficheiro de credenciais** (`/home/user/.smbcredentials`):
```
username=luser1
password=your_password
```

**Montagem permanente** (adicionar a `/etc/fstab`):
```
//10.9.51.206/PartilhaEquipa /mnt/partilha_equipa cifs credentials=/home/user/.smbcredentials,uid=1000,gid=1000 0 0
```

---

## 🔒 Segurança e Conformidade

### Implementação de Controlo de Acesso

1. **Acesso Baseado em Grupo:**
   - Apenas membros de `lgrupo2` podem aceder à partilha
   - Aplicado tanto ao nível do sistema de ficheiros como do Samba

2. **Herança de Propriedade de Ficheiros:**
   - Bit SetGID garante que todos os ficheiros herdam o grupo `lgrupo2`
   - Previne fragmentação de propriedade

3. **Máscaras de Permissões:**
   - Novos ficheiros: `0660` (rw-rw----)
   - Novos diretórios: `0770` (rwxrwx---)
   - Sem permissões de leitura para todos

4. **Segurança de Rede:**
   - Firewall configurada para permitir apenas portas SMB
   - Sem acesso anónimo
   - Autenticação por password obrigatória

### Conformidade com Políticas Institucionais

✅ **Segregação de Dados:** Acesso restrito apenas a membros autorizados da equipa  
✅ **Segurança Colaborativa:** Todos os membros da equipa têm direitos de acesso iguais  
✅ **Trilho de Auditoria:** Propriedade de ficheiros rastreada através de herança de grupo  
✅ **Isolamento de Rede:** Regras de firewall impõem acesso controlado  
✅ **Sem Acesso Público:** Diretiva `valid users` previne acesso não autorizado

---

## 🔧 Resolução de Problemas

### Problemas Comuns e Soluções

#### Não é Possível Ligar a partir do Windows

**Problema:** Acesso negado ou timeout de ligação

**Soluções:**
```powershell
# Clear cached credentials
cmdkey /delete:10.9.51.206

# Test network connectivity
Test-NetConnection -ComputerName 10.9.51.206 -Port 445

# Verify SMB client is enabled
Get-WindowsOptionalFeature -Online -FeatureName SMB1Protocol
```

#### Não é Possível Ligar a partir do Linux

**Problema:** Erro de montagem ou permissão negada

**Soluções:**
```bash
# Test connectivity
ping 10.9.51.206
nc -zv 10.9.51.206 445

# Install CIFS utilities (if needed)
sudo apt install cifs-utils  # Debian/Ubuntu
sudo yum install cifs-utils  # CentOS/RHEL

# Check mount with verbose output
sudo mount -t cifs -v -o username=luser1 //10.9.51.206/PartilhaEquipa /mnt/partilha_equipa
```

#### Permissão Negada Dentro da Partilha

**Problema:** Não é possível criar ou modificar ficheiros

**Verificação:**
```bash
# On server - verify group membership
groups luser1

# Verify directory permissions
ls -ld /srv/samba/partilha_equipa

# Check Samba logs
sudo tail -f /var/log/samba/log.smbd
```

#### Partilha Não Visível

**Problema:** Partilha não aparece no navegador de rede

**Soluções:**
```bash
# Restart Samba services
sudo systemctl restart smb nmb

# Test configuration
testparm -s

# Verify share is listed
smbclient -L //10.9.51.206 -U luser1
```

---

## 📊 Comandos de Verificação

### Verificação do Lado do Servidor

```bash
# Check Samba service status
sudo systemctl status smb nmb

# Test configuration syntax
sudo testparm

# List active connections
sudo smbstatus

# Monitor Samba logs
sudo tail -f /var/log/samba/log.smbd

# Verify firewall rules
sudo firewall-cmd --list-services
```

### Verificação do Lado do Cliente

**Windows:**
```powershell
# List mapped drives
Get-PSDrive -PSProvider FileSystem

# Test file creation
New-Item -Path "Z:\test.txt" -ItemType File
```

**Linux:**
```bash
# List mounted shares
mount | grep cifs

# Test file creation
touch /mnt/partilha_equipa/test.txt
```

---

## 📝 Resumo

Esta implementação fornece com sucesso uma solução de partilha de ficheiros em rede **segura, eficiente e conforme com políticas** usando o protocolo SMB/CIFS. A configuração garante:

- **Colaboração segura** dentro de membros autorizados da equipa
- **Acesso fácil** a partir de clientes Windows e Linux
- **Conformidade** com políticas institucionais de tratamento de dados
- **Escalabilidade** para expansão futura da equipa

**Servidor:** 10.9.51.206  
**Caminho da Partilha:** `\\10.9.51.206\PartilhaEquipa` (Windows) / `smb://10.9.51.206/PartilhaEquipa` (Linux)  
**Acesso:** Restrito a membros de `lgrupo2`

---

**Versão do Documento:** 1.0  
**Última Atualização:** 30 de dezembro de 2025  
**Mantido por:** Equipa de Administração de Sistemas
