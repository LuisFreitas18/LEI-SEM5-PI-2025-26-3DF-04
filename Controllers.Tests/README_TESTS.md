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

**Total Nível 1: 36 testes**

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

**Total Nível 2: 14 testes**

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

**Total Nível 3: 8 testes**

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

**Total Nível 4: 21 testes**

---

## 📊 Resumo Total

| Nível | Descrição | Quantidade |
|-------|-----------|------------|
| 1 | Testes unitários (Domain) | 36 |
| 2 | Testes com mocks (Services) | 14 |
| 3 | Testes de integração (InMemory DB) | 8 |
| 4 | Testes E2E (HTTP) | 21 |
| **TOTAL** | | **79 testes** |

*(Nota: 3 testes adicionais podem existir dependendo da versão)*

---

## 🚀 Como Executar

### Executar todos os testes:
```bash
dotnet test Controllers.Tests/Controllers.Tests.csproj
```

### Executar com detalhes:
```bash
dotnet test Controllers.Tests/Controllers.Tests.csproj --logger "console;verbosity=detailed"
```

### Executar testes de um nível específico:
```bash
# Nível 1 - Domain
dotnet test --filter "FullyQualifiedName~Domain"

# Nível 2 - Services
dotnet test --filter "FullyQualifiedName~Services"

# Nível 3 - Integration
dotnet test --filter "FullyQualifiedName~Integration"

# Nível 4 - System
dotnet test --filter "FullyQualifiedName~SystemTests"
```

### Executar testes de uma classe específica:
```bash
dotnet test --filter "FullyQualifiedName~StaffMemberTests"
dotnet test --filter "FullyQualifiedName~QualificationTests"
```

---

## 🔧 Tecnologias Utilizadas

- **xUnit** 2.9.3 - Framework de testes
- **Moq** 4.20.70 - Mock de dependências (Nível 2)
- **Microsoft.AspNetCore.Mvc.Testing** 8.0.10 - Testes E2E (Nível 4)
- **Microsoft.EntityFrameworkCore.InMemory** 9.0.9 - Banco de dados em memória (Nível 3)
- **Microsoft.NET.Test.Sdk** 18.0.0 - SDK de testes

---

## 📝 Notas Importantes

### Validações Testadas:
- ✅ Números de telefone devem conter apenas dígitos (9-15 caracteres)
- ✅ Emails únicos por staff member
- ✅ Qualificações devem existir antes de serem atribuídas
- ✅ IDs são imutáveis após criação
- ✅ Nomes de qualificações aceitam 1+ palavras (com normalização de espaços)
- ✅ Códigos de qualificações são normalizados para UPPERCASE

### Padrões de Teste:
- Todos os testes seguem padrão **AAA** (Arrange, Act, Assert)
- Nomes descritivos que indicam o comportamento testado
- Testes isolados e independentes
- Cleanup automático (IDisposable pattern nos testes de integração)

---

## 🐛 Troubleshooting

### Erro: "Phone must contain between 9 and 15 digits"
- Certifica-te que os números de telefone não contêm o símbolo `+`
- Usa apenas dígitos: `351912345678` (correto) vs `+351912345678` (incorreto)

### Erro: Warning MSB3026 no build
- Normal em projetos com `Microsoft.AspNetCore.Mvc.Testing`
- Não afeta a execução dos testes
- Pode ser ignorado

### Testes falham com "Could not find Startup"
- Verifica que tens `using PortManagement;` nos system tests
- O namespace correto do Startup é `PortManagement.Startup`

---

## ✅ Status Atual

**Todos os 82 testes passam com sucesso! ✨**

Última execução: 21 de Outubro de 2025
Resultado: `Passed: 82, Failed: 0, Skipped: 0`
