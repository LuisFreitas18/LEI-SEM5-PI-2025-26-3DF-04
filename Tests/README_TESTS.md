# Testes - Controllers.Tests

Este projeto contém os testes para os agregados **StaffMember** e **Qualifications** seguindo os 4 níveis de testes solicitados.

## 📋 Estrutura dos Testes

### Nível 1: Testes Funcionais de Caixa Opaca com SUT = Classe
**Localização:** `Domain/`

- **StaffMemberTests.cs** (13 testes)
  - Testa construtor, validações de propriedades obrigatórias
  - Testa adição/remoção de qualificações
  - Testa mudanças de status (Available, Unavailable, Inactive)
  - Testa mudança de email
  - Testa desativação com/sem razão

- **QualificationTests.cs** (8 testes)
  - Testa construtor e validações
  - Testa normalização de código (uppercase, trim)
  - Testa atualização de código e nome
  - Testa edge cases

- **ValueObjects/ShortNameTests.cs** (6 testes)
  - Testa criação, trim, validações
  - Testa comparações de igualdade

- **ValueObjects/QualificationNameTests.cs** (9 testes)
  - Testa validação de palavras (1+ palavras permitidas)
  - Testa normalização de espaços
  - Testa limites de comprimento

—

- Shipping Agents 
  - **ShippingAgents/Organizations/ShippingAgentOrganizationTests.cs** (5 testes)
    - Criação com pelo menos 1 representante
    - Erro ao criar sem representantes (regra: 1..*)
    - Erro para TaxNumber vazio
    - Adicionar representante atribui OrganizationId e persiste na lista
    - Erro ao adicionar representante nulo
  - **ShippingAgents/Representatives/ShippingAgentRepresentativeTests.cs** (5 testes)
    - Construtor válido inicializa Active=true
    - Atribuição a uma organização define OrganizationId
    - Reatribuição a organização diferente lança exceção (1-org)
    - UpdateDetails altera todos os campos (VO Credential)
    - Deactivate define Active=false
  - **ShippingAgents/Representatives/RepresentativeNameTests.cs** (3 testes)
    - Trim do nome
    - Rejeita vazio/whitespace (teoria com 2 casos)

  Arquivos:
  - `Tests/Domain/ShippingAgents/Organizations/ShippingAgentOrganizationTests.cs`
  - `Tests/Domain/ShippingAgents/Representatives/ShippingAgentRepresentativeTests.cs`
  - `Tests/Domain/ShippingAgents/Representatives/RepresentativeNameTests.cs`

  Como executar apenas Shipping Agents (Nível 1):
  ```bash
  dotnet test --filter "FullyQualifiedName~Tests.Domain.ShippingAgents"
  ```

**Total Nível 1 (incluindo Shipping Agents): +13 testes**

---

### Nível 2: Testes Funcionais de Caixa Opaca com SUT = Agregado e 2+ Camadas
**Localização:** `Services/`

Usa **Moq** para simular repositórios e UnitOfWork.

- **StaffMemberServiceTests.cs** (8 testes)
  - GetAllAsync - retorna todos os staff members
  - GetByIdAsync - retorna staff member por ID
  - AddAsync - cria novo staff member com validações
  - AddAsync - valida email duplicado (BusinessRuleValidationException)
  - AddAsync - valida qualificações não existentes
  - AddQualificationAsync - adiciona qualificação a staff existente
  - RemoveQualificationAsync - remove qualificação de staff existente
  - PatchAsync - atualiza status parcialmente

- **QualificationServiceTests.cs** (6 testes)
  - GetAllAsync - retorna todas as qualificações
  - GetByCodeAsync - retorna qualificação por código
  - GetByCodeAsync - retorna null para código inválido
  - AddAsync - cria nova qualificação
  - AddAsync - valida código duplicado
  - UpdateAsync - atualiza qualificação existente

—
- Shipping Agents 
  - **ShippingAgentOrganizationServiceTests.cs** (6 testes)
    - CreateOrganizationAsync: criação com representantes
    - Rejeita TaxNumber duplicado
    - Rejeita sem representantes
    - AddRepresentativeAsync: adiciona a organização existente
    - Rejeita email duplicado
    - GetAllAsync mapeia representantes
  - **ShippingAgentRepresentativeServiceTests.cs** (5 testes)
    - Registo rejeita email duplicado
    - Registo rejeita telefone duplicado
    - UpdateRepresentativeAsync comita alterações
    - DeactivateAsync define Active=false
    - GetAllAsync devolve representantes

  Arquivos:
  - `Tests/Services/ShippingAgentOrganizationServiceTests.cs`
  - `Tests/Services/ShippingAgentRepresentativeServiceTests.cs`

  Como executar apenas Shipping Agents (Nível 2):
  ```bash
  dotnet test --filter "FullyQualifiedName~Tests.Services.ShippingAgent"
  ```

**Total Nível 2 (incluindo Shipping Agents): +11 testes**

---

### Nível 3: Testes Funcionais de Caixa Opaca com SUT = Aplicação
**Localização:** `Integration/`

Usa **InMemoryDatabase** do Entity Framework Core para testar a camada completa (Service + Repository + DbContext).

- **StaffMemberIntegrationTests.cs** (8 testes)
  - CreateStaffMember - valida persistência em banco de dados
  - GetAllStaffMembers - valida recuperação de todos os registros
  - AddQualification - valida atualização de associações many-to-many
  - RemoveQualification - valida remoção de associações
  - SearchByFilters (Name) - valida filtro por nome
  - SearchByFilters (Status) - valida filtro por status
  - SearchByMultipleQualifications (MatchAll) - valida filtro AND
  - SearchByMultipleQualifications (MatchAny) - valida filtro OR

—

- Shipping Agents (novos)
  - **ShippingAgentsIntegrationTests.cs** (4 testes)
    - Criação de organização com 1 representante persiste (eager loading)
    - Criação sem representantes falha com regra de negócio
    - Adição de representante a organização existente persiste
    - Desativação de representante define Active=false

  Arquivo:
  - `Tests/Integration/ShippingAgentsIntegrationTests.cs`

  Como executar apenas Shipping Agents (Nível 3):
  ```bash
  dotnet test --filter "FullyQualifiedName~Tests.Integration.ShippingAgents"
  ```

**Total Nível 3 (incluindo Shipping Agents): +4 testes**

---

### Nível 4: Testes Funcionais com SUT = Sistema (Isolamento do Exterior)
**Localização:** `SystemTests/`

Usa **WebApplicationFactory** para simular requests HTTP reais ao sistema completo.

- **StaffMemberSystemTests.cs** (11 testes)
  - POST /api/staffmembers - cria staff member
  - GET /api/staffmembers - lista todos os staff members
  - GET /api/staffmembers/{id} - retorna staff member por ID
  - GET /api/staffmembers/{id} (inválido) - retorna 404/500
  - PATCH /api/staffmembers/{id} - atualiza status
  - POST /api/staffmembers/{id}/qualifications/{code} - adiciona qualificação
  - DELETE /api/staffmembers/{id}/qualifications/{code} - remove qualificação
  - GET /api/staffmembers?qualification={code} - filtra por qualificação
  - GET /api/staffmembers?qualifications={codes}&matchAll=true - filtro AND
  - GET /api/staffmembers?name={name} - filtra por nome
  - GET /api/staffmembers/{id} com qualificações - valida eager loading

- **QualificationSystemTests.cs** (10 testes)
  - POST /api/qualifications - cria qualification
  - GET /api/qualifications - lista todas
  - GET /api/qualifications/{code} - retorna qualification por código
  - GET /api/qualifications/{code} (inválido) - retorna 404
  - PUT /api/qualifications/{code} - atualiza qualification
  - POST com código duplicado - retorna 400
  - POST com código lowercase - normaliza para uppercase
  - POST com nome multi-palavra - valida normalização de espaços
  - POST com código com espaços - valida trim
  - DELETE /api/qualifications/{code} - remove qualification

—

- Shipping Agents 
  - Postman Collection: `SystemTests/ShippingAgents.postman_collection.json`
    - Cria duas organizações (cada uma com 2 representantes)
    - Negative: criação de organização sem representantes → 400
    - GET representantes e captação dinâmica de IDs (por email)
    - PATCH deactivate / PATCH reactivate e validação via GET (active=false/true)
    - GET organizações (lista e por id)
    - Duplicado de representante por email → 400

  Como executar Shipping Agents (Nível 4):
  - Iniciar API em `https://localhost:5001`
  - Importar e correr `Tests/SystemTests/ShippingAgents.postman_collection.json` no Postman Runner
  - (Opcional) Newman CLI pode ser configurado mais tarde para CI

> Nota: os testes de Sistema para Shipping Agents são fornecidos como coleção Postman (runner), alinhados com os endpoints atuais.

---

## 📊 Resumo Total

Os totais abaixo variam com a evolução do projeto. Uma execução recente do conjunto completo de testes xUnit devolveu:

- Passed: 502, Failed: 0, Skipped: 0 (inclui os testes de Shipping Agents)

Para números por-nível fixos, considerar os subtotais acima e somar conforme necessário. A coleção Postman de Shipping Agents não entra na contagem do `dotnet test` (é executada no Postman Runner).

---

## 🚀 Como Executar

### Executar todos os testes (solução inteira):
```bash
 dotnet test .\LEI-SEM5-PI-2025-26-3DF-04.sln -v:m
```

### Executar com detalhes (projeto de testes):
```bash
 dotnet test Tests/Tests.csproj --logger "console;verbosity=detailed"
```

### Executar testes de um nível específico (filtros sugeridos):
```bash
# Nível 1 - Domain
 dotnet test --filter "FullyQualifiedName~Tests.Domain"

# Nível 2 - Services
 dotnet test --filter "FullyQualifiedName~Tests.Services"

# Nível 3 - Integration
 dotnet test --filter "FullyQualifiedName~Tests.Integration"

# Nível 4 - System (xUnit)
 dotnet test --filter "FullyQualifiedName~SystemTests"
```

### Executar Sistema (Shipping Agents) no Postman
1. Iniciar a API (https://localhost:5001)
2. Importar e correr `Tests/SystemTests/ShippingAgents.postman_collection.json`
3. Verificar passos de criação, listagens, deactivate/reactivate

---

## 🔧 Tecnologias Utilizadas

- **xUnit** 2.9.3 - Framework de testes
- **Moq** 4.20.70 - Mock de dependências (Nível 2)
- **Microsoft.AspNetCore.Mvc.Testing** 8.0.10 - Testes E2E (Nível 4)
- **Microsoft.EntityFrameworkCore.InMemory** 9.0.9 - Banco de dados em memória (Nível 3)
- **Microsoft.NET.Test.Sdk** 18.0.0 - SDK de testes

---

## 📝 Notas Importantes

### Validações Testadas (amostra):
- ✅ Números de telefone devem conter apenas dígitos (9-15 caracteres)
- ✅ Emails únicos por staff member e por representante
- ✅ Representante pertence a exatamente 1 organização
- ✅ Organização precisa de pelo menos 1 representante na criação
- ✅ Códigos de qualificações são normalizados para UPPERCASE

### Padrões de Teste:
- Todos os testes seguem padrão **AAA** (Arrange, Act, Assert)
- Nomes descritivos que indicam o comportamento testado
- Testes isolados e independentes
- Cleanup automático (IDisposable pattern nos testes de integração)

---

## ✅ Status Atual

- Execução local (última verificação): `Passed: 502, Failed: 0, Skipped: 0` — inclui testes de Shipping Agents
- Coleção Postman (Shipping Agents): validada manualmente com sucesso (criação, listagem, deactivate/reactivate)
