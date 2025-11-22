# ASIST - Sprint 2 Documentation

**Disciplina**: Administração de Sistemas de Informação e Serviços de TI  
**Sprint**: 2  
**Grupo**: 3DF-04  
**Data**: Novembro 2025

---

## 📚 Documentação Incluída

### ✅ US1 - Automated Deployment Process
Sistema de deployment automatizado para ambiente controlado DEI.

- **US1_DEPLOYMENT_VM.md** - Guia completo de deployment na VM (PostgreSQL)
  - Pré-requisitos (PostgreSQL client, .NET 8, EF CLI)
  - Passos de deployment manual
  - Configuração de appsettings.Production.json
  - Aplicação de migrations
  - Configuração systemd service
  - Troubleshooting completo
  - Checklist de deployment

- **US1_AUTOMATED_DEPLOYMENT_PIPELINE.md** - Pipeline CI/CD automatizado
  - Arquitetura do pipeline (GitHub Actions)
  - Jobs: Build, Test, Deploy, Validate
  - Configuração de secrets
  - Schedule configurável (cron)
  - Smoke tests
  - Artifacts arquivados (30 dias)
  - Rollback automático
  - Processo de validação

**Status**: ✅ Implementado e funcional  
**Evidências**:
- Pipeline deploy.yml configurado
- Service systemd ativo na VM uvm033 (10.9.10.33)
- API respondendo em http://10.9.10.33:5000
- Smoke tests passando (/api/values, /api/docks)
- Migrations automáticas
- Rollback testado

---

### 📝 US2 - [Título da US2]
**Status**: ⏳ Pendente documentação

---

### 📝 US3 - [Título da US3]
**Status**: ⏳ Pendente documentação

---

### 📝 US5 - [Título da US5]
**Status**: ⏳ Pendente documentação

---

### ✅ US6 - Risk Analysis and Mitigation
Identificação e quantificação de riscos da solução desenvolvida.

- **US6_RISK_ANALYSIS.md** - Análise completa de riscos
  - 15 riscos identificados (5 Technical, 5 Security, 5 Operational)
  - Risk Assessment Matrix (Likelihood × Impact)
  - Cada risco com:
    - Categorização
    - Likelihood rating (1-5)
    - Impact rating (1-5)
    - Risk score
    - Controlos atuais
    - 3 níveis de mitigação (Primary, Secondary, Tertiary)
    - Residual risk após mitigação
    - Owner e review date
  - Top 5 riscos críticos identificados
  - Action Plan priorizado (Immediate, Short-term, Medium-term)
  - Dashboard de resumo por categoria

**Status**: ✅ Completo  
**Acceptance Criteria**:
- ✅ Risks categorized (Technical, Operational, Security)
- ✅ Likelihood and impact ratings assigned
- ✅ Mitigation strategies defined
- ✅ Residual risk levels calculated

---

## 🎯 Resumo do Sprint 2

### Objetivos Alcançados
1. ✅ **US1**: Deployment automatizado funcional em VM DEI
   - Pipeline GitHub Actions completo
   - Migrations automáticas
   - Smoke tests
   - Rollback automático
   - Logs arquivados

2. ✅ **US6**: Análise de riscos completa
   - 15 riscos identificados e quantificados
   - Estratégias de mitigação definidas
   - Action plan priorizado

### Pendentes
- ⏳ US2 - Documentação
- ⏳ US3 - Documentação
- ⏳ US5 - Documentação

---

## 📊 Tecnologias Utilizadas

### US1 - Deployment
- **Cloud/VM**: DEI VM uvm033 (10.9.10.33) - Debian
- **Runtime**: .NET 8.0
- **Database**: PostgreSQL 14 (vsgate-s1.dei.isep.ipp.pt:11038)
- **CI/CD**: GitHub Actions
- **Service Manager**: systemd
- **Monitoring**: journalctl logs

### US6 - Risk Management
- Risk Assessment Matrix (Likelihood × Impact)
- Mitigation strategies framework
- Residual risk calculation

---

## 📁 Estrutura de Ficheiros

```
ASIST/sprint2/
├── README.md                                  (este ficheiro)
├── US1_DEPLOYMENT_VM.md                       (Guia deployment manual)
├── US1_AUTOMATED_DEPLOYMENT_PIPELINE.md       (Pipeline CI/CD)
└── US6_RISK_ANALYSIS.md                       (Análise de riscos)
```

---

## 🔗 Links Úteis

- **Pipeline**: `.github/workflows/deploy.yml`
- **Systemd Service**: `/etc/systemd/system/portmanagement-api.service` (na VM)
- **API Endpoint**: http://10.9.10.33:5000
- **Database**: PostgreSQL 14 @ vsgate-s1.dei.isep.ipp.pt:11038

---

**Última atualização**: 21 de Novembro de 2025  
**Responsável**: Grupo 3DF-04
