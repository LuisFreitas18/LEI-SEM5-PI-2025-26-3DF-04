# 🔧 Fix Network Security Issues - US2

## 🔍 **Problemas Identificados:**

1. ❌ **Geo-blocking não funciona** - IPs externos não são bloqueados (retorna 307 em vez de 403)
2. ❌ **HTTPS não acessível do teu PC** - Timeout ao aceder via `https://10.9.10.33`

---

## ✅ **Solução 1: Corrigir Geo-blocking**

### **Problema:**
O `geo` module do Nginx usa o **IP da conexão direta**, não o header `X-Real-IP`. Quando fazes `curl -H "X-Real-IP: 1.2.3.4" http://localhost`, o Nginx vê `127.0.0.1` (localhost) e permite.

### **Solução:**
Usar `geo` com a variável `$http_x_real_ip` OU usar `map` + `if` com `$remote_addr`.

---

## 📝 **Passos para Corrigir:**

### **1. Conectar à VM**

```bash
ssh -i github_key deploy@10.9.10.33
sudo su -
```

---

### **2. Fazer Backup da Configuração Atual**

```bash
cp /etc/nginx/sites-available/portmanagement /etc/nginx/sites-available/portmanagement.backup-$(date +%Y%m%d-%H%M%S)
```

---

### **3. Editar Configuração do Nginx**

```bash
nano /etc/nginx/sites-available/portmanagement
```

**SUBSTITUIR o bloco `geo` (linhas 11-29) por:**

```nginx
# Geo-based IP whitelisting using REAL client IP (not just remote_addr)
# This checks $remote_addr which Nginx sees directly
geo $client_ip_allowed {
    default 0;
    
    # DEI Internal Network
    10.8.0.0/16 1;
    10.9.0.0/16 1;
    10.4.0.0/16 1;
    
    # DEI Public IPs
    193.136.62.5 1;
    193.136.60.24 1;
    
    # Additional allowed ranges
    192.168.100.0/24 1;
    
    # Localhost (for testing)
    127.0.0.1 1;
    ::1 1;
}

# Also check X-Real-IP header (for proxied requests)
map $http_x_real_ip $x_real_ip_allowed {
    default 0;
    
    # DEI Internal Network
    ~^10\.8\. 1;
    ~^10\.9\. 1;
    ~^10\.4\. 1;
    
    # DEI Public IPs
    193.136.62.5 1;
    193.136.60.24 1;
    
    # Additional ranges
    ~^192\.168\.100\. 1;
    
    # Localhost
    127.0.0.1 1;
    ::1 1;
}

# Combined check: allow if EITHER remote_addr OR X-Real-IP is allowed
map $client_ip_allowed$x_real_ip_allowed $allowed_network {
    default 0;  # Both are 0 → Block
    ~1 1;       # At least one is 1 → Allow
}
```

**MANTER tudo o resto igual** (map $loggable, server blocks, etc.)

---

### **4. Testar Configuração**

```bash
nginx -t
```

**Se houver erros, corrigir antes de continuar!**

---

### **5. Reiniciar Nginx**

```bash
systemctl restart nginx
systemctl status nginx
```

---

### **6. Testar Geo-blocking**

```bash
# Teste 1: Localhost (deve permitir)
curl http://localhost/health
# Esperado: OK

# Teste 2: IP externo via header (deve bloquear)
curl -v -H "X-Real-IP: 1.2.3.4" http://localhost/api/values
# Esperado: 403 Forbidden

# Teste 3: Ver logs de bloqueio
tail -n 5 /var/log/nginx/unauthorized_access.log

# Teste 4: IP DEI via header (deve permitir)
curl -H "X-Real-IP: 10.9.10.50" http://localhost/api/values
# Esperado: 307 ou dados da API
```

---

## ✅ **Solução 2: Verificar Firewall (HTTPS timeout)**

### **Problema:**
HTTPS pode estar sendo bloqueado pelo firewall do DEI ou da VM.

### **Diagnóstico:**

```bash
# Ver regras do iptables
iptables -L INPUT -v -n | grep 443

# Ver se porta 443 está a escutar
ss -tlnp | grep :443

# Testar HTTPS localmente (na VM)
curl -k https://localhost/api/values
# Esperado: ["value1","value2"]

# Testar de outro IP da rede DEI
curl -k https://10.9.10.33/api/values
```

---

### **Se o firewall está a bloquear a porta 443:**

```bash
# Adicionar regra para permitir HTTPS da rede DEI
iptables -I INPUT -p tcp --dport 443 -s 10.9.0.0/16 -j ACCEPT
iptables -I INPUT -p tcp --dport 443 -s 10.8.0.0/16 -j ACCEPT
iptables -I INPUT -p tcp --dport 443 -s 10.4.0.0/16 -j ACCEPT

# Permitir localhost
iptables -I INPUT -i lo -j ACCEPT

# Salvar regras
iptables-save > /etc/iptables/rules.v4

# Ver regras atualizadas
iptables -L INPUT -v -n | grep 443
```

---

## 🧪 **Testes Finais (na VM)**

```bash
# 1. Health check HTTP
curl http://localhost/health
# Esperado: OK

# 2. Health check HTTPS
curl -k https://localhost/health
# Esperado: OK

# 3. API via HTTP (com redirect)
curl -L -k http://localhost/api/values
# Esperado: ["value1","value2"]

# 4. API via HTTPS
curl -k https://localhost/api/values
# Esperado: ["value1","value2"]

# 5. Bloquear IP externo
curl -v -H "X-Real-IP: 1.2.3.4" http://localhost/api/values 2>&1 | grep "403"
# Esperado: < HTTP/1.1 403 Forbidden

# 6. Ver logs de bloqueio
tail -n 10 /var/log/nginx/unauthorized_access.log

# 7. Verificar portas
ss -tlnp | grep -E "80|443|5000"
# Esperado:
# LISTEN 0.0.0.0:80 (nginx)
# LISTEN 0.0.0.0:443 (nginx)
# LISTEN 0.0.0.0:5000 (dotnet)
```

---

## 🎯 **Checklist de Validação**

Após aplicar as correções, verifica:

- [ ] `nginx -t` → syntax is ok
- [ ] `systemctl status nginx` → active (running)
- [ ] `curl http://localhost/health` → OK
- [ ] `curl -k https://localhost/health` → OK
- [ ] `curl -k https://localhost/api/values` → ["value1","value2"]
- [ ] `curl -H "X-Real-IP: 1.2.3.4" http://localhost/api/values` → 403 Forbidden
- [ ] `tail /var/log/nginx/unauthorized_access.log` → mostra tentativas bloqueadas
- [ ] `iptables -L INPUT -v -n | grep 443` → mostra regra ACCEPT

---

## 📋 **Configuração Completa Corrigida**

Se quiseres substituir o ficheiro inteiro, usa esta configuração:

```bash
cat > /etc/nginx/sites-available/portmanagement << 'ENDOFFILE'
# Nginx Configuration for Port Management System
# US2: Network Access Restriction - DEI Network Only

# Upstream backend (API)
upstream portmanagement_api {
    server 127.0.0.1:5000;
    keepalive 32;
}

# Geo-based IP whitelisting using remote_addr
geo $client_ip_allowed {
    default 0;
    
    # DEI Internal Network
    10.8.0.0/16 1;
    10.9.0.0/16 1;
    10.4.0.0/16 1;
    
    # DEI Public IPs
    193.136.62.5 1;
    193.136.60.24 1;
    
    # Additional allowed ranges
    192.168.100.0/24 1;
    
    # Localhost (for testing)
    127.0.0.1 1;
    ::1 1;
}

# Check X-Real-IP header (for proxied requests)
map $http_x_real_ip $x_real_ip_allowed {
    default 0;
    
    # DEI Internal Network (regex patterns)
    ~^10\.8\. 1;
    ~^10\.9\. 1;
    ~^10\.4\. 1;
    
    # DEI Public IPs
    193.136.62.5 1;
    193.136.60.24 1;
    
    # Additional ranges
    ~^192\.168\.100\. 1;
    
    # Localhost
    127.0.0.1 1;
    ::1 1;
    "" 0;  # Empty header = not allowed via X-Real-IP
}

# Combined check: allow if EITHER remote_addr OR X-Real-IP is allowed
map $client_ip_allowed$x_real_ip_allowed $allowed_network {
    default 0;  # Both are 0 (00) → Block
    ~1 1;       # At least one is 1 (01, 10, or 11) → Allow
}

# Set logging flag based on network access
map $allowed_network $loggable {
    0 1;  # Log unauthorized (blocked requests)
    1 0;  # Don't log authorized
}

# ========================================
# HTTP Server (Port 80)
# ========================================
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    
    server_name _;
    
    # Log ALL requests
    access_log /var/log/nginx/access.log combined;
    
    # Log ONLY unauthorized/blocked requests (403)
    access_log /var/log/nginx/unauthorized_access.log combined if=$loggable;
    
    error_log /var/log/nginx/error.log;
    
    # Block if not from allowed network
    if ($allowed_network = 0) {
        return 403 "Access denied: Not within DEI network\n";
    }
    
    # Health check endpoint
    location /health {
        access_log off;
        return 200 "OK\n";
        add_header Content-Type text/plain;
    }
    
    # Proxy to API
    location / {
        proxy_pass http://127.0.0.1:5000;
        
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection keep-alive;
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Real-IP $remote_addr;
        
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
        
        proxy_buffering on;
        proxy_buffer_size 4k;
        proxy_buffers 8 4k;
        proxy_busy_buffers_size 8k;
    }
}

# ========================================
# HTTPS Server (Port 443)
# ========================================
server {
    listen 443 ssl http2 default_server;
    listen [::]:443 ssl http2 default_server;
    
    server_name _;
    
    # SSL Certificates
    ssl_certificate /etc/nginx/ssl/portmanagement.crt;
    ssl_certificate_key /etc/nginx/ssl/portmanagement.key;
    
    # SSL Configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;
    
    # Logging
    access_log /var/log/nginx/access.log combined;
    access_log /var/log/nginx/unauthorized_access.log combined if=$loggable;
    error_log /var/log/nginx/error.log;
    
    # Block if not from allowed network
    if ($allowed_network = 0) {
        return 403 "Access denied: Not within DEI network\n";
    }
    
    # Health check endpoint
    location /health {
        access_log off;
        return 200 "OK\n";
        add_header Content-Type text/plain;
    }
    
    # Proxy to API (HTTPS to HTTP backend)
    location / {
        proxy_pass http://127.0.0.1:5000;
        
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection keep-alive;
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Real-IP $remote_addr;
        
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
        
        proxy_buffering on;
        proxy_buffer_size 4k;
        proxy_buffers 8 4k;
        proxy_busy_buffers_size 8k;
    }
}
ENDOFFILE

# Testar
nginx -t

# Se OK, reiniciar
systemctl restart nginx
```

---

## 🚀 **Após Aplicar as Correções**

Volta a executar o script de teste no teu PC:

```powershell
cd "C:\Users\Gonçalo\Documents\3ºano\Projeto\LEI-SEM5-PI-2025-26-3DF-04"
.\test-network-security.ps1
```

**Resultados esperados:**
- ✅ Test 1 (HTTP Health): 200 OK
- ✅ Test 2 (HTTPS Health): 200 OK
- ✅ Test 3 (HTTP API): 307 (redirect esperado)
- ✅ Test 4 (HTTPS API): 200 + `["value1","value2"]`
- ✅ Test 5 (Blocked IP): 403 Forbidden

---

## 📞 **Se Ainda Não Funcionar**

Envia-me os outputs de:

```bash
# Na VM
nginx -T 2>/dev/null | grep -A 80 "server {"
iptables -L INPUT -v -n
ss -tlnp | grep -E "80|443"
tail -n 20 /var/log/nginx/error.log
curl -v -H "X-Real-IP: 1.2.3.4" http://localhost/api/values
```

---

**Boa sorte! 🚀**
