# 🚀 Guia Completo - Como Executar o Sistema de Scheduling

## 📋 Pré-requisitos

Antes de começar, certifica-te que tens instalado:

1. **Node.js 18+** 
   ```powershell
   node --version  # deve mostrar v18.x.x ou superior
   ```

2. **SWI-Prolog 8.4+**
   ```powershell
   swipl --version  # deve mostrar SWI-Prolog version 8.4.x ou superior
   ```

3. **.NET 8.0 SDK**
   ```powershell
   dotnet --version  # deve mostrar 8.0.x
   ```

---

## 🏗️ Arquitetura do Sistema

```
┌─────────────────┐      ┌──────────────────┐      ┌──────────────────┐      ┌─────────────────┐
│   React SPA     │─────▶│   C# Backend     │─────▶│   Node.js        │─────▶│   SWI-Prolog    │
│  (Port 3000)    │ HTTP │   (.NET 8.0)     │ exec │   Executor       │ spawn│   Algorithms    │
│                 │◀─────│   (Port 5000)    │◀─────│                  │◀─────│                 │
└─────────────────┘      └──────────────────┘      └──────────────────┘      └─────────────────┘
   Frontend                Backend API              Prolog Bridge           Scheduling Engine
```

---

## 🎯 Passos para Executar

### **PASSO 1: Iniciar o Backend C# (.NET)**

```powershell
# Na raiz do projeto (LEI-SEM5-PI-2025-26-3DF-04-1)
.\run.bat
```

**OU** manualmente:

```powershell
dotnet run --project DDDNetCore.csproj
```

**Resultado esperado:**
```
Now listening on: http://localhost:5000
Now listening on: https://localhost:5001
Application started. Press Ctrl+C to shut down.
```

✅ **Backend C# está a correr em:** `http://localhost:5000`

---

### **PASSO 2: Iniciar o Frontend React**

Abre **OUTRO terminal PowerShell** e:

```powershell
cd spa
npm start
```

**OU** se ainda não instalaste as dependências:

```powershell
cd spa
npm install
npm start
```

**Resultado esperado:**
```
Compiled successfully!

You can now view the app in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.x.x:3000
```

✅ **Frontend React está a correr em:** `http://localhost:3000`

---

## 🧪 Como Testar a Integração

### **Opção 1: Via Interface Web**

1. Abre o browser em `http://localhost:3000`
2. Faz login (se necessário)
3. Vai para **Scheduling** no menu
4. Clica em **"Load Sample Data"**
5. Escolhe um algoritmo:
   - **Optimal** - Melhor solução (lento para N > 10)
   - **Heuristic (EAT/EDT/SPT/MST/etc)** - Rápido
   - **Compare All** - Compara todos os 6 heurísticos
6. Clica em **"Run Scheduling"**

**Resultado esperado:**
- Tabela com a sequência de navios
- Gráfico de Gantt
- Delay total
- Tempo de execução

---

### **Opção 2: Via Postman / cURL**

#### **Health Check**
```powershell
curl http://localhost:5000/api/scheduling/health
```

**Resposta:**
```json
{
  "status": "healthy",
  "message": "Prolog scheduling API is operational",
  "timestamp": "2025-11-12T..."
}
```

---

#### **Optimal Scheduling**
```powershell
curl -X POST http://localhost:5000/api/scheduling/optimal `
  -H "Content-Type: application/json" `
  -d '{
    "vessels": [
      {"vesselRef": "1", "arrivalTime": 30, "unloadingTime": 100, "loadingTime": 15},
      {"vesselRef": "2", "arrivalTime": 60, "unloadingTime": 80, "loadingTime": 10},
      {"vesselRef": "3", "arrivalTime": 20, "unloadingTime": 120, "loadingTime": 20}
    ]
  }'
```

**Resposta:**
```json
{
  "algorithm": "Optimal",
  "totalDelay": 45,
  "computationTime": 1.25,
  "success": true,
  "schedule": [
    {
      "vesselRef": "1",
      "startUnloadingTime": 30,
      "endLoadingTime": 145,
      "delay": 0
    },
    ...
  ]
}
```

---

#### **Heuristic Scheduling (EAT)**
```powershell
curl -X POST http://localhost:5000/api/scheduling/heuristic/eat `
  -H "Content-Type: application/json" `
  -d '{
    "vessels": [
      {"vesselRef": "1", "arrivalTime": 30, "unloadingTime": 100, "loadingTime": 15},
      {"vesselRef": "2", "arrivalTime": 60, "unloadingTime": 80, "loadingTime": 10}
    ]
  }'
```

---

#### **Compare All Heuristics**
```powershell
curl -X POST http://localhost:5000/api/scheduling/compare `
  -H "Content-Type: application/json" `
  -d '{
    "vessels": [
      {"vesselRef": "1", "arrivalTime": 30, "unloadingTime": 100, "loadingTime": 15},
      {"vesselRef": "2", "arrivalTime": 60, "unloadingTime": 80, "loadingTime": 10}
    ]
  }'
```

**Resposta:**
```json
{
  "results": [
    {
      "name": "EAT",
      "delay": 52,
      "time": 0.015,
      "schedule": [...]
    },
    {
      "name": "EDT",
      "delay": 48,
      "time": 0.012,
      "schedule": [...]
    },
    ...
  ],
  "bestHeuristic": "EDT",
  "bestDelay": 48
}
```

---

## 🐛 Troubleshooting

### **Erro: "node: command not found"**
**Solução:** Instala Node.js e adiciona ao PATH
```powershell
node --version  # verificar instalação
```

---

### **Erro: "swipl: command not found"**
**Solução:** Instala SWI-Prolog e adiciona ao PATH
```powershell
swipl --version  # verificar instalação
```

Ou edita `PrologBridge.cs` linha 16:
```csharp
FileName = "C:\\Program Files\\swipl\\bin\\swipl.exe",  // caminho completo
```

---

### **Erro: "Failed to parse Prolog result"**
**Causa:** Prolog não está a retornar o formato correto

**Verificação Manual:**
```powershell
cd PlanningScheduling
node nodejs/prolog-executor.js "write('Hello from Prolog')" "prolog/vessel_scheduling.pl"
```

**Deve retornar JSON:**
```json
{"success":true,"sequence":[1,2,3],"delay":45,"executionTime":1250}
```

---

### **Erro: "Port 3000 already in use"**
**Solução:** Mata o processo:
```powershell
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process
```

---

### **Erro: "Port 5000 already in use"**
**Solução:**
```powershell
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process
```

---

## 📊 Endpoints Disponíveis

### **Backend C# (.NET)**
- `GET  http://localhost:5000/api/scheduling/health` - Health check
- `POST http://localhost:5000/api/scheduling/optimal` - Optimal algorithm
- `POST http://localhost:5000/api/scheduling/heuristic/{name}` - Heuristic (eat|edt|spt|mst|spt_improved|custom)
- `POST http://localhost:5000/api/scheduling/compare` - Compare all 6 heuristics
- `GET  http://localhost:5000/api/scheduling/sample-data` - Get sample data

---

## 🔧 Comandos Úteis

### **Compilar Backend**
```powershell
dotnet build DDDNetCore.csproj
```

### **Executar Testes**
```powershell
dotnet test
```

### **Limpar Build**
```powershell
dotnet clean
```

### **Verificar Node.js + Prolog**
```powershell
# Testar executor Node.js diretamente
cd PlanningScheduling
node nodejs/prolog-executor.js "obtain_seq_shortest_delay([navio(1,30,100,15),navio(2,60,80,10)], Seq, Delay), format('sequence(~w)~ndelay(~w)~n', [Seq, Delay])" "prolog/vessel_scheduling.pl"
```

---

## 📁 Estrutura de Ficheiros Importantes

```
LEI-SEM5-PI-2025-26-3DF-04-1/
│
├── DDDNetCore.csproj                     # Projeto C# principal
├── run.bat                               # Script para iniciar backend
│
├── PlanningScheduling/
│   ├── prolog/
│   │   └── vessel_scheduling.pl          # Algoritmos Prolog (Optimal + 6 Heuristics)
│   │
│   ├── nodejs/
│   │   └── prolog-executor.js            # Bridge Node.js → Prolog
│   │
│   └── api/
│       ├── Controllers/
│       │   └── SchedulingController.cs   # REST API endpoints
│       └── Services/
│           └── PrologBridge.cs           # C# → Node.js bridge
│
└── spa/
    ├── package.json
    ├── src/
    │   ├── pages/
    │   │   └── SchedulingPage.tsx        # Interface de scheduling
    │   └── services/
    │       └── api/
    │           └── schedulingService.ts  # Cliente API
    └── public/
```

---

## ✅ Checklist de Execução

- [ ] Node.js instalado e no PATH
- [ ] SWI-Prolog instalado e no PATH
- [ ] .NET 8.0 SDK instalado
- [ ] Backend C# a correr (`.\run.bat`)
- [ ] Frontend React a correr (`cd spa; npm start`)
- [ ] Browser aberto em `http://localhost:3000`
- [ ] Teste manual via Scheduling Page funcionou
- [ ] (Opcional) Teste via Postman/cURL funcionou

---

## 🎓 Notas Importantes

1. **Ordem de Execução:** Sempre backend PRIMEIRO, depois frontend
2. **Performance:** Optimal é O(n!) - NÃO uses para N > 10 navios
3. **Heurísticas:** EAT, EDT, SPT, MST, SPT_Improved, Custom são rápidas (O(n log n))
4. **Node.js:** É usado APENAS como bridge - não é um servidor web standalone
5. **Prolog:** É chamado como processo externo via `Process.Start()` no C#

---

## 📞 Ajuda Adicional

Se ainda tiveres problemas:

1. Verifica logs do backend (terminal onde corre `.\run.bat`)
2. Verifica console do browser (F12 → Console)
3. Testa o executor Node.js isoladamente
4. Confirma que todos os pré-requisitos estão instalados

---

**Criado para:** Sprint B - IARTI Module  
**Data:** 12 Novembro 2025  
**Arquitetura:** C# + Node.js + Prolog (SEM Express!)
