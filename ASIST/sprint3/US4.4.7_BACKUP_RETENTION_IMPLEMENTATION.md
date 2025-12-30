# US 4.4.7 - Implementação de Retenção de Backups

## 📋 Objetivo
Implementar um sistema automático de retenção de backups no S3 que mantém:
- **1 backup/dia** nos últimos 7 dias
- **1 backup/semana** no último mês
- **1 backup/mês** no último ano

## 🎯 Pré-requisitos
- AWS CLI configurado (implementado na US 4.4.6)
- Acesso SSH à VM `uvm033.ua.pt`
- Permissões `sudo`

---

## 📝 Passo 1: Criar o Script de Retenção

### 1.1 Conectar à VM
```bash
ssh vs-gate.ua.pt -L 2233:uvm033.ua.pt:22
ssh localhost -p 2233
```

### 1.2 Criar o Script
```bash
sudo nano /usr/local/bin/backup_retention.sh
```

### 1.3 Colar o Conteúdo
```bash
#!/bin/bash

# Configurações
LOG_FILE="/var/log/backup_retention.log"
BUCKET_NAME="amzn-s3-portmanagementsystem"
# Prefixos das pastas no S3 (baseado na estrutura da US 4.4.6)
FOLDERS=("mongodb" "postgresql")

# Data atual em segundos (epoch)
NOW=$(date +%s)

# Funções de tempo (em segundos)
ONE_DAY=$((24 * 60 * 60))
ONE_WEEK=$((7 * 24 * 60 * 60))
ONE_MONTH=$((30 * 24 * 60 * 60))
ONE_YEAR=$((365 * 24 * 60 * 60))

log() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" | tee -a "$LOG_FILE"
}

log "=== Início da Verificação de Retenção ==="

for folder in "${FOLDERS[@]}"; do
    log "A analisar pasta: $folder"
    
    # Arrays associativos para controlar se já guardámos um backup para aquela semana/mês
    declare -A WEEK_KEEP
    declare -A MONTH_KEEP
    
    # Listar ficheiros do S3, ordenar do mais recente para o mais antigo
    # O formato do ficheiro esperado é: NOME_YYYYMMDD_HHMM...
    FILES=$(aws s3 ls "s3://$BUCKET_NAME/$folder/" | sort -r)

    echo "$FILES" | while read -r line; do
        # Extrair nome do ficheiro e data
        FILENAME=$(echo "$line" | awk '{print $4}')
        
        if [[ -z "$FILENAME" ]]; then continue; fi

        # Extrair data do nome do ficheiro (Ex: PortManagementDB_20251230_0109.sql.gz -> 20251230)
        # Regex procura por 8 dígitos seguidos
        if [[ $FILENAME =~ ([0-9]{8}) ]]; then
            FILE_DATE_STR="${BASH_REMATCH[1]}"
            FILE_DATE_EPOCH=$(date -d "$FILE_DATE_STR" +%s)
            
            # Calcular idade do ficheiro em segundos
            AGE=$((NOW - FILE_DATE_EPOCH))
            
            FILE_PATH="s3://$BUCKET_NAME/$folder/$FILENAME"

            # === LÓGICA DE RETENÇÃO ===
            
            # 1. Últimos 7 dias: MANTER TODOS
            if [ $AGE -le $((7 * ONE_DAY)) ]; then
                log "[MANTER] Diário ( < 7 dias): $FILENAME"
            
            # 2. Último Mês (7 dias a 30 dias): MANTER 1 POR SEMANA
            elif [ $AGE -le $ONE_MONTH ]; then
                # Obter número da semana (0-53) e ano
                WEEK_NUM=$(date -d "$FILE_DATE_STR" +%Y%V)
                
                if [ -z "${WEEK_KEEP[$WEEK_NUM]}" ]; then
                    log "[MANTER] Semanal (1º da semana $WEEK_NUM): $FILENAME"
                    WEEK_KEEP[$WEEK_NUM]=1
                else
                    log "[APAGAR] Semanal Excedente: $FILENAME"
                    aws s3 rm "$FILE_PATH" >> "$LOG_FILE" 2>&1
                fi

            # 3. Último Ano (30 dias a 365 dias): MANTER 1 POR MÊS
            elif [ $AGE -le $ONE_YEAR ]; then
                # Obter Mês e Ano (Ex: 202512)
                MONTH_NUM=$(date -d "$FILE_DATE_STR" +%Y%m)
                
                if [ -z "${MONTH_KEEP[$MONTH_NUM]}" ]; then
                    log "[MANTER] Mensal (1º do mês $MONTH_NUM): $FILENAME"
                    MONTH_KEEP[$MONTH_NUM]=1
                else
                    log "[APAGAR] Mensal Excedente: $FILENAME"
                    aws s3 rm "$FILE_PATH" >> "$LOG_FILE" 2>&1
                fi

            # 4. Mais de 1 Ano: APAGAR (Ou arquivar se fosse o caso)
            else
                log "[APAGAR] Antigo ( > 1 ano): $FILENAME"
                aws s3 rm "$FILE_PATH" >> "$LOG_FILE" 2>&1
            fi
        else
            log "[AVISO] Não foi possível extrair data de: $FILENAME. Ignorado."
        fi
    done
    unset WEEK_KEEP
    unset MONTH_KEEP
done

log "=== Fim da Verificação de Retenção ==="
```

### 1.4 Configurar Permissões
```bash
# Criar ficheiro de log
sudo touch /var/log/backup_retention.log
sudo chmod 600 /var/log/backup_retention.log

# Tornar script executável
sudo chmod 700 /usr/local/bin/backup_retention.sh
```

---

## ⚙️ Passo 2: Configurar Automação (Systemd)

### 2.1 Criar o Serviço
```bash
sudo nano /etc/systemd/system/backup-retention.service
```

**Conteúdo:**
```ini
[Unit]
Description=Apply retention policy to S3 Backups (Daily/Weekly/Monthly)

[Service]
Type=oneshot
ExecStart=/usr/local/bin/backup_retention.sh
User=root

[Install]
WantedBy=multi-user.target
```

### 2.2 Criar o Timer
```bash
sudo nano /etc/systemd/system/backup-retention.timer
```

**Conteúdo:**
```ini
[Unit]
Description=Run backup retention policy daily at 04:00

[Timer]
OnCalendar=*-*-* 04:00:00
Persistent=true

[Install]
WantedBy=timers.target
```

### 2.3 Ativar o Timer
```bash
# Recarregar configurações do systemd
sudo systemctl daemon-reload

# Ativar e iniciar o timer
sudo systemctl enable --now backup-retention.timer

# Verificar estado
sudo systemctl status backup-retention.timer
```

---

## 🧪 Passo 3: Testar a Implementação

### 3.1 Modo Dry-Run (Simulação)

**⚠️ IMPORTANTE**: Antes de correr em produção, testa sem apagar nada!

1. **Editar o script temporariamente:**
```bash
sudo nano /usr/local/bin/backup_retention.sh
```

2. **Comentar as linhas de delete (procurar `aws s3 rm`):**
```bash
# Substituir:
aws s3 rm "$FILE_PATH" >> "$LOG_FILE" 2>&1

# Por:
echo "SIMULAÇÃO: aws s3 rm $FILE_PATH" >> "$LOG_FILE"
```

3. **Executar manualmente:**
```bash
sudo /usr/local/bin/backup_retention.sh
```

4. **Verificar os logs:**
```bash
sudo cat /var/log/backup_retention.log
```

### 3.2 Saída Esperada
```
2025-12-30 14:30:00 - === Início da Verificação de Retenção ===
2025-12-30 14:30:01 - A analisar pasta: mongodb
2025-12-30 14:30:02 - [MANTER] Diário ( < 7 dias): MongoDBBackup_20251230_0200.gz
2025-12-30 14:30:03 - [MANTER] Diário ( < 7 dias): MongoDBBackup_20251229_0200.gz
2025-12-30 14:30:04 - [MANTER] Semanal (1º da semana 202552): MongoDBBackup_20251223_0200.gz
2025-12-30 14:30:05 - [APAGAR] Semanal Excedente: MongoDBBackup_20251222_0200.gz
```

### 3.3 Validação
✅ Ficheiros recentes (< 7 dias) → `[MANTER] Diário`  
✅ Múltiplos backups da mesma semana → Apenas 1 mantido  
✅ Múltiplos backups do mesmo mês → Apenas 1 mantido  
✅ Ficheiros > 1 ano → `[APAGAR] Antigo`

### 3.4 Ativar Modo Produção
Quando estiveres confiante, **remove os comentários** e deixa o `aws s3 rm` ativo.

---

## 📊 Passo 4: Monitorização

### 4.1 Verificar Execuções Agendadas
```bash
# Ver próxima execução
systemctl list-timers backup-retention.timer

# Ver histórico de execuções
journalctl -u backup-retention.service
```

### 4.2 Verificar Logs de Retenção
```bash
# Últimas 50 linhas
sudo tail -n 50 /var/log/backup_retention.log

# Filtrar apenas ações de apagar
sudo grep "\[APAGAR\]" /var/log/backup_retention.log
```

### 4.3 Ver Ficheiros no S3
```bash
# Listar backups MongoDB
aws s3 ls s3://amzn-s3-portmanagementsystem/mongodb/

# Listar backups PostgreSQL
aws s3 ls s3://amzn-s3-portmanagementsystem/postgresql/
```

---

## 🔧 Troubleshooting

### Problema: Script não executa automaticamente
```bash
# Verificar se o timer está ativo
systemctl is-active backup-retention.timer

# Verificar logs do systemd
journalctl -u backup-retention.timer -n 20
```

### Problema: Ficheiros não são apagados
```bash
# Verificar permissões AWS
aws s3 rm s3://amzn-s3-portmanagementsystem/mongodb/test_file.txt

# Verificar logs de erro
sudo grep "error\|Error\|ERROR" /var/log/backup_retention.log
```

### Problema: Data não é extraída corretamente
- Confirmar que os ficheiros seguem o formato: `Nome_YYYYMMDD_HHMM.extensão`
- Exemplo válido: `PortManagementDB_20251230_0200.sql.gz`

---

## ✅ Critérios de Aceitação Cumpridos

| Requisito | Implementação |
|-----------|---------------|
| Delete/Archive old backups | ✅ Script remove ficheiros excedentes via `aws s3 rm` |
| Defined schedule (1/day, 1/week, 1/month) | ✅ Lógica condicional baseada em idade do ficheiro |
| All deletions logged | ✅ Log completo em `/var/log/backup_retention.log` |
| Automated | ✅ Systemd Timer executa diariamente às 04:00 |

---

## 📌 Notas Finais

- **Timing**: O script corre às 04:00 (depois dos backups às 02:00/03:00)
- **Segurança**: Logs protegidos com permissões `600`
- **Manutenção**: Logs não têm rotação automática → considerar `logrotate` no futuro
- **Custos**: Esta solução reduz significativamente os custos de armazenamento no S3

---

## 📚 Ficheiros Relacionados
- [US4.4.6_AWS_S3_BACKUP_IMPLEMENTATION.md](US4.4.6_AWS_S3_BACKUP_IMPLEMENTATION.md) - Configuração inicial do S3
- Script: `/usr/local/bin/backup_retention.sh`
- Logs: `/var/log/backup_retention.log`
- Systemd: `/etc/systemd/system/backup-retention.*`
