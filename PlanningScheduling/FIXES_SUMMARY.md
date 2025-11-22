# Correções nos Algoritmos de Scheduling - Prolog

## Problemas Identificados e Resolvidos (Atualizado)

### ⚠️ PROBLEMAS CRÍTICOS NO FRONTEND RESOLVIDOS

**PROBLEMA NO FRONTEND:** Os dados exibidos estavam todos zerados (0h) porque:
1. O formato do `assignment` não incluía o `endLoadingTime`
2. Os nomes das propriedades JSON não correspondiam ao esperado pelo frontend
3. O DTO em C# não tinha os `[JsonPropertyName]` corretos

**SOLUÇÃO:**
- Simplificado `assignment/4` para incluir apenas: `(VesselRef, StartUnloading, EndLoading, Delay)`
- Atualizado `assignments_to_dicts` para usar nomes corretos: `vesselRef`, `startUnloadingTime`, `endLoadingTime`, `delay`
- Adicionado `[JsonPropertyName]` attributes no `AssignmentDto` em C#

## Problemas Identificados e Resolvidos

### 1. **Temporização Incorreta (`sequence_temporization_navios1`)**
**Problema:** O cálculo do início da operação não estava a adicionar +1 quando o navio tinha que esperar.
```prolog
% ANTES (INCORRETO)
TInUnload is EndPrevSeq

% DEPOIS (CORRETO)
TInUnload is EndPrevSeq + 1
```

**Problema:** O cálculo do fim da operação não estava consistente com o formato esperado.
```prolog
% ANTES (INCORRETO)
TEndLoad is TInUnload + TUnload + TLoad

% DEPOIS (CORRETO)
TEndLoad is TInUnload + TUnload + TLoad - 1
```

### 2. **Cálculo de Delays Incorreto (`sum_delays_navios`)**
**Problema:** O cálculo do delay não estava consistente com a lógica original.
```prolog
% ANTES (INCORRETO)
TExpectedEnd is TIn + TUnload + TLoad,
(TEndLoad > TExpectedEnd, !, SV is TEndLoad - TExpectedEnd ; SV is 0)

% DEPOIS (CORRETO)
TExpectedEnd is TIn + TUnload + TLoad - 1,
TPossibleDep is TEndLoad + 1,
(TPossibleDep > TExpectedEnd + 1, !, SV is TPossibleDep - (TExpectedEnd + 1) ; SV is 0)
```

### 3. **Formato de Assignments Incorreto (`triplets_to_assignments`)**
**Problema:** O formato dos assignments não estava consistente com o esperado pelo servidor HTTP.
```prolog
% ANTES (INCORRETO)
assignment(V, Start, End, DesiredEnd, Delay)

% DEPOIS (CORRETO)
assignment(V, Arrival, TStartUnload, TStartLoad, Delay)
```

### 4. **Algoritmo Optimal Retornando Sequência Errada**
**Problema:** O algoritmo optimal estava a guardar a sequência de vessels em vez dos triplets.
```prolog
% ANTES (INCORRETO)
compare_shortest_delay_navios(SeqV, S)

% DEPOIS (CORRETO)
compare_shortest_delay_navios(SeqTriplets, S)
```

**Problema:** A função `optimal_with_assignments` estava a converter duas vezes.
```prolog
% ANTES (INCORRETO)
optimal_with_assignments(NaviosList, Assignments, TotalDelay) :-
    obtain_seq_shortest_delay(NaviosList, Seq, TotalDelay),
    assertz_navios(NaviosList),
    sequence_temporization_navios(Seq, Triplets),
    retractall(navio(_,_,_,_)),
    triplets_to_assignments(Triplets, NaviosList, Assignments).

% DEPOIS (CORRETO)
optimal_with_assignments(NaviosList, Assignments, TotalDelay) :-
    obtain_seq_shortest_delay(NaviosList, Triplets, TotalDelay),
    triplets_to_assignments(Triplets, NaviosList, Assignments).
```

### 5. **Conflito de Predicados com Mesma Aridade**
**Problema:** As heurísticas tinham duas versões com a mesma aridade mas semânticas diferentes:
- API version: `heuristic_eat(+NaviosList, -VesselSeq, -Delay)`
- Original version: `heuristic_eat(-Triplets, -Delay, -Time)`

**Solução:** Renomear as versões originais para adicionar sufixo `_vessels`:
- `heuristic_eat_vessels/3`
- `heuristic_edt_vessels/3`
- `heuristic_spt_vessels/3`
- `heuristic_mst_vessels/3`
- `heuristic_spt_improved_vessels/3`
- `heuristic_custom_weighted_vessels/3`

## Resultados dos Testes

Após as correções, os algoritmos estão a funcionar corretamente:

```
+==============================================+
|            SUMMARY RESULTS                   |
+==============================================+
| EAT:          564 hours  (0.00004792 s)     |
| EDT:          548 hours  (0.00002217 s)     |
| SPT:          853 hours  (0.00002813 s)     |
| MST:          1011 hours  (0.00001788 s)     |
| SPT Improved: 479 hours  (0.01714706 s)     |
| Custom:       722 hours  (0.00003505 s)     |
+==============================================+

*** BEST HEURISTIC ***
Winner: SPT Improved (Dynamic)
```

## Ficheiros Modificados

- `vessel_scheduling.pl`: Corrigidos os cálculos de temporização, delays e format de assignments
- `test_prolog_api.ps1`: Criado novo script para testar o servidor Prolog HTTP diretamente

## Como Testar

1. **Testar Heurísticas Localmente:**
   ```bash
   cd PlanningScheduling
   .\test_heuristics.bat
   ```

2. **Iniciar Servidor HTTP Prolog:**
   ```bash
   cd PlanningScheduling\prolog
   .\start_server.bat
   ```

3. **Testar API HTTP:**
   ```powershell
   cd PlanningScheduling
   .\test_prolog_api.ps1
   ```

## Notas Importantes

- Os triplets agora usam o formato `(Vessel, StartTime, EndTime)` onde `EndTime` é inclusivo (último momento da operação)
- O cálculo de delays considera `TPossibleDep = EndTime + 1` (primeiro momento disponível para partida)
- Todas as versões das heurísticas (API e local) agora usam a mesma lógica de cálculo
