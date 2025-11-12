# 📁 Estrutura Final do Módulo Planning & Scheduling

## ✅ Ficheiros Colocados

### **1. Ficheiros Prolog Principais**

| Ficheiro | Localização | Descrição |
|----------|-------------|-----------|
| `vessel_scheduling.pl` | `prolog/` | 🎯 **Ficheiro principal** - Contém todos os algoritmos (US 3.4.2, 3.4.3, 3.4.4) |
| `test_complexity.pl` | `tests/` | 📊 Testes de complexidade (US 3.4.3) |
| `test_heuristics.pl` | `tests/` | 🏆 Comparação de heurísticas (US 3.4.4) |

---

## 📂 Estrutura Completa Criada

```
PlanningScheduling/
│
├── 📄 README.md                     ← Documentação completa
├── 📄 QUICK_START.md                ← Guia rápido de uso
│
├── prolog/                          ← CÓDIGO PROLOG (US 3.4.2, 3.4.3, 3.4.4)
│   ├── vessel_scheduling.pl        ← ⭐ FICHEIRO PRINCIPAL
│   ├── main.pl                      ← Entry point (já existia)
│   │
│   ├── core/                        ← Predicados base do professor
│   │   ├── vessel_data.pl
│   │   ├── sequence_temporization.pl
│   │   └── sum_delays.pl
│   │
│   ├── algorithms/                  ← Algoritmos organizados
│   │   ├── optimal_scheduling.pl
│   │   └── heuristics.pl
│   │
│   ├── multicranes/                 ← US 3.4.5 (futuro)
│   │   └── multi_crane_scheduling.pl
│   │
│   └── utils/                       ← Ferramentas auxiliares
│       ├── dataset_generator.pl
│       └── export_results.pl
│
├── tests/                           ← TESTES
│   ├── test_complexity.pl          ← ⭐ Testes US 3.4.3
│   ├── test_heuristics.pl          ← ⭐ Testes US 3.4.4
│   ├── test_optimal.pl
│   └── test_multicranes.pl
│
├── datasets/                        ← DATASETS
│   ├── dataset_5vessels.pl
│   ├── dataset_10vessels.pl
│   ├── dataset_30vessels.pl
│   └── README.md
│
├── results/                         ← RESULTADOS EXPERIMENTAIS
│   ├── complexity_study.csv
│   ├── heuristics_comparison.csv
│   └── graphs/
│       ├── complexity_graph.png
│       └── heuristics_comparison.png
│
├── api/                             ← REST API (US 3.4.1)
│   ├── Controllers/
│   │   └── SchedulingController.cs
│   ├── Services/
│   │   └── PrologBridge.cs
│   └── appsettings.json
│
└── docker/                          ← CONTAINERIZAÇÃO
    ├── Dockerfile
    └── docker-compose.yml
```

---

## 🎯 Mapeamento US → Ficheiros

### **US 3.4.1 - REST API Module**
**Localização:** `PlanningScheduling/api/`
- [ ] `Controllers/SchedulingController.cs` (a implementar)
- [ ] `Services/PrologBridge.cs` (a implementar)

### **US 3.4.2 - Optimal Algorithm**
**Localização:** `PlanningScheduling/prolog/vessel_scheduling.pl`
- [x] ✅ Linhas 48-78: `obtain_seq_shortest_delay/2`
- [x] ✅ Função: Gera todas as permutações e encontra a solução ótima

### **US 3.4.3 - Complexity Study**
**Localização:** `PlanningScheduling/prolog/vessel_scheduling.pl`
- [x] ✅ Linhas 80-135: `complexity_study/5`
- [x] ✅ Calcula Min/Max/Avg delays + tempo de execução

**Testes:** `PlanningScheduling/tests/test_complexity.pl`
- [x] ✅ Testa tamanhos 5-11 vessels
- [x] ✅ Exporta resultados para CSV

### **US 3.4.4 - Heuristics**
**Localização:** `PlanningScheduling/prolog/vessel_scheduling.pl`
- [x] ✅ Linhas 137-281: 6 heurísticas implementadas
  - EAT (Early Arrival Time)
  - EDT (Early Departure Time)
  - SPT (Shortest Processing Time)
  - MST (Minimum Slack Time)
  - SPT Improved (Dynamic)
  - Custom Weighted (EDT+SPT)
- [x] ✅ `compare_all_heuristics/0` - Comparação completa

**Testes:** `PlanningScheduling/tests/test_heuristics.pl`
- [x] ✅ Testa 10 datasets aleatórios
- [x] ✅ Identifica 2 melhores heurísticas

### **US 3.4.5 - Multi-Crane Scheduling**
**Localização:** `PlanningScheduling/prolog/multicranes/`
- [ ] A implementar

---

## 🚀 Como Usar (Quick Reference)

### **1. Abrir SWI-Prolog**

```powershell
cd C:\LEI-SEM5-PI-2025-26-3DF-04\PlanningScheduling
swipl
```

### **2. Carregar ficheiro principal**

```prolog
?- consult('prolog/vessel_scheduling.pl').
```

### **3. Executar comandos**

```prolog
% US 3.4.2 - Algoritmo ótimo
?- obtain_seq_shortest_delay(Seq, Delay).

% US 3.4.3 - Estudo de complexidade
?- complexity_study(Seq, Min, Max, Avg, Time).

% US 3.4.4 - Comparar heurísticas
?- compare_all_heuristics.

% Gerar 30 vessels aleatórios
?- generate_random_vessels(30).
?- compare_all_heuristics.
```

---

## 📊 Próximos Passos

### **Fase 1: Validação (Atual)** ✅
- [x] Estrutura de pastas criada
- [x] Código Prolog organizado
- [x] Testes implementados
- [x] Documentação criada

### **Fase 2: API REST (US 3.4.1)**
1. Implementar `SchedulingController.cs`
2. Implementar `PrologBridge.cs` para comunicação C# ↔ Prolog
3. Definir DTOs (Request/Response)
4. Documentar API (Swagger)

### **Fase 3: Frontend (SPA)**
1. Criar `SchedulingPage.tsx`
2. Criar `schedulingService.ts`
3. Implementar interface de visualização (tabela + timeline)

### **Fase 4: Multi-Crane (US 3.4.5)**
1. Implementar algoritmo single-crane
2. Implementar algoritmo multi-crane
3. Comparação de resultados

### **Fase 5: Relatório Técnico**
1. Análise de complexidade (com gráficos)
2. Comparação de heurísticas
3. Estudo de ferramentas comerciais (15%)
4. Conclusões

---

## 🔍 Verificação da Estrutura

Para verificar que tudo está correto, executar:

```powershell
cd C:\LEI-SEM5-PI-2025-26-3DF-04\PlanningScheduling
tree /F /A
```

**Resultado esperado:**
- ✅ Pasta `prolog/` com `vessel_scheduling.pl`
- ✅ Pasta `tests/` com `test_complexity.pl` e `test_heuristics.pl`
- ✅ Pasta `datasets/` com ficheiros `.pl`
- ✅ Pasta `results/` vazia (será populada pelos testes)
- ✅ `README.md` e `QUICK_START.md` na raiz

---

## ⚠️ Notas Importantes

### **Não separar os algoritmos por enquanto!**
O ficheiro `vessel_scheduling.pl` contém **TUDO** propositadamente:
- ✅ Facilita testes
- ✅ Código coeso
- ✅ Professor pode avaliar num só ficheiro

**Quando refatorar (opcional):**
- Mover predicados `obtain_seq_*` para `algorithms/optimal_scheduling.pl`
- Mover heurísticas para `algorithms/heuristics.pl`
- Manter `vessel_scheduling.pl` como entry point que faz `consult()` dos outros

### **Commits sugeridos:**

```bash
git add PlanningScheduling/
git commit -m "feat: Add Prolog scheduling algorithms (US 3.4.2, 3.4.3, 3.4.4)

- Optimal algorithm with permutation-based search
- Complexity study with statistical analysis
- 6 heuristics: EAT, EDT, SPT, MST, SPT_Improved, Custom
- Test files for complexity and heuristics evaluation
- Documentation (README + QUICK_START)"
```

---

## 📞 Suporte

- **README completo:** `PlanningScheduling/README.md`
- **Guia rápido:** `PlanningScheduling/QUICK_START.md`
- **Código principal:** `PlanningScheduling/prolog/vessel_scheduling.pl`

---

**Estrutura criada em:** 2025-11-12  
**Última atualização:** 2025-11-12  
**Versão:** 1.0 (Sprint B)
