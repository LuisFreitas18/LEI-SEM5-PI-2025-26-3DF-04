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