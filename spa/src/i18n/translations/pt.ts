export const pt = {
  translation: {
    // Navigation
    nav: {
      home: 'Início',
      vesselTypes: 'Tipos de Navios',
      vessels: 'Navios',
      docks: 'Docas',
      storageAreas: 'Áreas de Armazenamento',
      qualifications: 'Qualificações',
      staffMembers: 'Membros do Staff',
      resources: 'Recursos',
      scheduling: 'Agendamento',
      port3DView: '🌊 Vista 3D',
      login: 'Entrar',
      logout: 'Sair',
    },
    // Common
    common: {
      search: 'Pesquisar',
      clear: 'Limpar',
      create: 'Criar',
      edit: 'Editar',
      delete: 'Eliminar',
      cancel: 'Cancelar',
      save: 'Guardar',
      update: 'Atualizar',
      loading: 'A carregar...',
      noData: 'Sem dados',
      confirm: 'Confirmar',
      addNew: 'Adicionar Novo',
      close: 'Fechar',
      done: 'Concluído',
    },
    // Home Page
    home: {
      title: "Bem-vindo ao Sistema de Gestão Portuária",
      subtitle: "Solução abrangente para gerir operações portuárias, embarcações, pessoal e recursos",
      noPermission: "Não tem permissão para aceder a esta funcionalidade",
      permissionRequired: "Permissão Necessária",
      features: {
        vesselTypes: {
          title: "Tipos de Embarcações",
          description: "Gerir diferentes tipos de embarcações e suas especificações"
        },
        vessels: {
          title: "Embarcações",
          description: "Registar e gerir informações de embarcações"
        },
        docks: {
          title: "Docas",
          description: "Gerir docas e berços do porto"
        },
        storage: {
          title: "Áreas de Armazenamento",
          description: "Gerir áreas de armazenamento de carga e capacidade"
        },
        qualifications: {
          title: "Qualificações",
          description: "Gerir qualificações e certificações do pessoal"
        },
        resources: {
          title: "Recursos",
          description: "Gerir equipamentos e recursos do porto"
        },
        staff: {
          title: "Membros da Equipa",
          description: "Gerir pessoal do porto e suas atribuições"
        },
        vesselVisits: {
          title: "Visitas de Embarcações",
          description: "Gerir visitas e horários de embarcações"
        },
        scheduling: {
          title: "Agendamento",
          description: "Otimizar operações de carga/descarga de embarcações usando algoritmos de IA"
        }
      }
    },
    // Qualifications Page
    qualifications: {
      title: 'Gestão de Qualificações',
      addNew: 'Adicionar Nova Qualificação',
      newQualification: 'Nova Qualificação',
      editQualification: 'Editar Qualificação',
      code: 'Código',
      name: 'Nome',
      actions: 'Ações',
      searchPlaceholder: 'Pesquisar qualificações...',
      codeHint: 'Apenas alfanumérico (letras, números, -, _). Máx. 15 caracteres. Será convertido para maiúsculas.',
      nameHint: 'Máximo 150 caracteres',
      emptyState: 'Nenhuma qualificação encontrada.',
      emptyStateWithSearch: 'Tente um termo de pesquisa diferente.',
      emptyStateNoData: 'Adicione a sua primeira qualificação para começar.',
      deleteConfirm: 'Tem a certeza que deseja eliminar a qualificação "{{code}}"?',
      createSuccess: 'Qualificação "{{code}}" criada com sucesso!',
      updateSuccess: 'Qualificação "{{code}}" atualizada com sucesso!',
      deleteSuccess: 'Qualificação "{{code}}" eliminada com sucesso!',
      createError: 'Falha ao criar qualificação.',
      updateError: 'Falha ao atualizar qualificação.',
      deleteError: 'Falha ao eliminar qualificação.',
      loadError: 'Falha ao carregar qualificações. Por favor tente novamente.',
    },
    // Staff Members Page
    staffMembers: {
      title: 'Gestão de staff',
      subtitle: 'Gira os membros da equipa, suas qualificações e horários de trabalho',
      member: 'Membro',
      addNew: 'Adicionar Novo Membro',
      newMember: 'Novo Membro do staff',
      editMember: 'Editar Membro do staff',
      searchPlaceholder: 'Pesquisar por nome...',
      allStatus: 'Todos os Estados',
      active: 'Ativo',
      inactive: 'Inativo',
      available: 'Disponível',
      unavailable: 'Indisponível',
      applyFilters: 'Aplicar Filtros',
      reset: 'Limpar',
      noMembersFound: 'Nenhum Membro Encontrado',
      tryDifferentFilters: 'Tente filtros ou termos de pesquisa diferentes.',
      addFirstMember: 'Adicione o seu primeiro membro da equipa para começar!',
      id: 'ID',
      name: 'Nome',
      email: 'Email',
      phone: 'Telefone',
      workDays: 'Dias de Trabalho',
      workHours: 'Horário de Trabalho',
      status: 'Estado',
      qualifications: 'Qualificações',
      actions: 'Ações',
      edit: 'Editar',
      delete: 'Eliminar',
      operationalWindow: 'Janela Operacional',
      shortName: 'Nome Curto',
      shortNameHint: 'Máximo 100 caracteres',
      emailHint: 'Endereço de email válido necessário',
      phoneHint: 'Número de telefone de contacto',
      startDay: 'Dia Inicial',
      endDay: 'Dia Final',
      startHour: 'Hora Inicial',
      endHour: 'Hora Final',
      noQualifications: 'Sem qualificações atribuídas',
      noQualificationsAvailable: 'Nenhuma qualificação disponível. Crie qualificações primeiro.',
      deleteConfirm: 'Tem a certeza que deseja eliminar o membro "{{name}}"?',
      createSuccess: 'Membro "{{name}}" criado com sucesso!',
      updateSuccess: 'Membro "{{name}}" atualizado com sucesso!',
      deleteSuccess: 'Membro "{{name}}" eliminado com sucesso!',
      createError: 'Falha ao criar membro do staff.',
      updateError: 'Falha ao atualizar membro do staff.',
      deleteError: 'Falha ao eliminar membro do staff.',
      loadError: 'Falha ao carregar membros do staff. Por favor tente novamente.',
      days: {
        sunday: 'Domingo',
        monday: 'Segunda-feira',
        tuesday: 'Terça-feira',
        wednesday: 'Quarta-feira',
        thursday: 'Quinta-feira',
        friday: 'Sexta-feira',
        saturday: 'Sábado',
      },
    },
    // Vessels Page
    vessels: {
      title: 'Gestão de Navios',
      addNew: 'Adicionar Novo Navio',
      newVessel: 'Novo Navio',
      editVessel: 'Editar Navio',
      searchVessels: 'Pesquisar Navios',

      // Fields
      name: 'Nome',
      imoNumber: 'Número IMO',
      owner: 'Proprietário',
      captain: 'Capitão',
      crew: 'Tripulação',
      safetyCrew: 'Tripulação de Segurança',
      vesselType: 'Tipo de Navio',
      actions: 'Ações',

      // Placeholders
      namePlaceholder: 'ex., Atlantic Explorer',
      imoPlaceholder: 'ex., 9074729',
      ownerPlaceholder: 'ex., Nome do Proprietário',
      captainPlaceholder: 'Clique para definir detalhes do capitão',
      searchByName: 'Pesquisar por nome do navio...',
      searchByIMO: 'Pesquisar por número IMO...',
      searchByOwner: 'Pesquisar por proprietário...',
      selectVesselType: 'Selecionar tipo de navio',

      // Hints
      nameHint: 'Máximo 200 caracteres',
      imoHint: 'Número IMO de 7 dígitos',
      ownerHint: 'Máximo 200 caracteres',
      captainHint: 'Nome e função do capitão obrigatórios',
      crewHint: 'Adicionar membros da tripulação',
      safetyCrewHint: 'Adicionar membros da tripulação de segurança (Opcional)',
      vesselTypeHint: 'Classificação do navio obrigatória',

      // Counts
      crewCount: '({{count}} membro(s))',
      safetyCrewCount: '({{count}} membro(s))',
      totalVessels: 'Total: {{count}} navio(s)',

      // Modal titles
      setCaptain: 'Definir Capitão',
      manageCrew: 'Gerir Tripulação',
      manageSafetyCrew: 'Gerir Tripulação de Segurança',
      selectVesselTypeTitle: 'Selecionar Tipo de Navio',

      // Personnel
      personnelName: 'Nome',
      personnelRole: 'Função',
      addMember: '+ Adicionar Membro',
      currentCrew: 'Tripulação Atual ({{count}})',
      currentSafetyCrew: 'Tripulação de Segurança Atual ({{count}})',
      noCrew: 'Nenhum membro da tripulação adicionado',
      noSafetyCrew: 'Nenhum membro da tripulação de segurança adicionado',

      // Buttons
      search: 'Pesquisar',
      clearAll: 'Limpar Tudo',
      setCaptainBtn: 'Definir Capitão',
      manageSafetyCrewBtn: 'Gerir Tripulação de Segurança',
      selectType: 'Selecionar Tipo',
      done: 'Concluído',

      // Messages
      failedToLoadVessels: 'Falha ao carregar navios. Por favor tente novamente.',
      errorSelectVesselType: '⚠️ Tipo de navio é obrigatório',
      loadingVesselTypes: 'A carregar tipos de navios...',
      noVesselsFound: 'Nenhum navio encontrado.',
      tryDifferentSearch: 'Tente um termo de pesquisa diferente.',
      addFirstVessel: 'Adicione o seu primeiro navio para começar.',

      // Confirmations
      deleteConfirm: 'Tem a certeza que deseja eliminar o navio "{{name}}"?',

      // Success messages
      createSuccess: 'Navio "{{name}}" criado com sucesso!',
      updateSuccess: 'Navio "{{name}}" atualizado com sucesso!',
      deleteSuccess: 'Navio "{{id}}" eliminado com sucesso!',

      // Error messages
      createError: 'Falha ao {{action}} navio.',
      nameRequired: 'Nome é obrigatório',
      roleRequired: 'Função é obrigatória',
      notSelected: 'Não selecionado',

      // Captain specific
      captainName: 'Nome do Capitão',
      captainRole: 'Função do Capitão',
      captainRolePlaceholder: 'Capitão',

      // Crew specific
      crewMemberName: 'Nome do Membro da Tripulação',
      safetyCrewMemberName: 'Nome do Membro da Tripulação de Segurança',
      rolePlaceholder: 'Função',
      roleOptional: 'Função (opcional)',

      // Optional labels
      optional: '(Opcional)',
    },
    // Resources Page
    resources: {
      title: 'Gestão de Recursos',
      subtitle: 'Gira recursos físicos (guindastes, camiões) e suas atribuições',
      addNew: 'Adicionar Novo Recurso',
      newResource: 'Novo Recurso',
      editResource: 'Editar Recurso',
      searchPlaceholder: 'Pesquisar por código ou descrição...',
      allKinds: 'Todos os Tipos',
      allStatus: 'Todos os Estados',
      kind: 'Tipo',
      cranes: 'Guindastes',
      trucks: 'Camiões',
      status: 'Estado',
      active: 'Ativo',
      inactive: 'Inativo',
      maintenance: 'Manutenção',
      applyFilters: 'Aplicar Filtros',
      reset: 'Limpar',
      noResourcesFound: 'Nenhum Recurso Encontrado',
      tryDifferentFilters: 'Tente filtros ou termos de pesquisa diferentes.',
      addFirstResource: 'Adicione o seu primeiro recurso para começar!',

      // Fields
      code: 'Código',
      description: 'Descrição',
      resourceType: 'Tipo de Recurso',
      static: 'Estático',
      movable: 'Móvel',
      movableType: 'Tipo Móvel',
      capacity: 'Capacidade',
      craneCapacity: 'Capacidade do Guindaste (contentores/hora)',
      craneCapacityHint: 'Número de contentores que o guindaste pode manusear por hora',
      truckCapacity: 'Capacidade do Camião (contentores/viagem)',
      truckSpeed: 'Velocidade Média (km/h)',
      truckSpeedHint: 'Velocidade operacional média',
      setupTime: 'Tempo de Preparação',
      setupTimeHint: 'Tempo em segundos (ex: 1800 = 30 minutos)',
      assignedDock: 'Doca Atribuída',
      assignedDockHint: 'Selecione uma doca para recursos estáticos (opcional)',
      noDock: 'Nenhuma doca atribuída',
      requiredQualifications: 'Qualificações Necessárias',
      noQualifications: 'Nenhuma',
      noQualificationsAvailable: 'Nenhuma qualificação disponível',

      // Hints
      codeHint: 'Apenas alfanumérico, máx. 20 caracteres (ex: STS_CRANE_01)',

      // Actions
      edit: 'Editar',
      delete: 'Eliminar',
      activate: 'Ativar',
      deactivate: 'Desativar',
      setMaintenance: 'Colocar em Manutenção',

      // Messages
      deleteConfirm: 'Tem a certeza que deseja eliminar o recurso "{{code}}"?',
      createSuccess: 'Recurso "{{code}}" criado com sucesso!',
      updateSuccess: 'Recurso "{{code}}" atualizado com sucesso!',
      deleteSuccess: 'Recurso "{{code}}" eliminado com sucesso!',
      statusChangeSuccess: 'Estado do recurso "{{code}}" alterado para {{status}}!',
      createError: 'Falha ao criar recurso.',
      updateError: 'Falha ao atualizar recurso.',
      deleteError: 'Falha ao eliminar recurso.',
      statusChangeError: 'Falha ao alterar estado do recurso.',
      loadError: 'Falha ao carregar recursos. Por favor tente novamente.',
    },
    // Storage Areas Page
    storageAreas: {
      title: 'Gestão de Áreas de Armazenamento',
      addNew: 'Adicionar Nova Área',
      newStorageArea: 'Nova Área de Armazenamento',
      editStorageArea: 'Editar Área de Armazenamento',
      searchStorageAreas: 'Pesquisar Áreas de Armazenamento',

      // Fields
      areaId: 'ID da Área',
      maxCapacityTEU: 'Capacidade Máxima (TEU)',
      currentOccupancyTEU: 'Ocupação Atual (TEU)',
      location: 'Localização',
      storageType: 'Tipo de Armazenamento',
      docks: 'Docas',
      actions: 'Ações',

      // Placeholders
      areaIdPlaceholder: 'ex., AREA-001',
      maxCapacityTEUPlaceholder: 'ex., 1000',
      currentOccupancyTEUPlaceholder: 'ex., 500',
      locationPlaceholder: 'ex., Terminal Norte',
      storageTypePlaceholder: 'Selecionar tipo de armazenamento',
      searchByAreaId: 'Pesquisar por ID da área...',

      // Hints
      areaIdHint: 'Máximo 50 caracteres',
      maxCapacityTEUHint: 'Capacidade máxima em TEU',
      currentOccupancyTEUHint: 'Ocupação atual em TEU',
      locationHint: 'Localização física da área de armazenamento',
      storageTypeHint: 'Tipo de armazenamento (Pátio/Armazém)',
      docksHint: 'Selecionar docas associadas',

      // Storage Types
      yard: 'Pátio',
      warehouse: 'Armazém',
      selectStorageType: 'Selecionar Tipo de Armazenamento',
      yardDescription: 'Área de armazenamento ao ar livre para contentores',
      warehouseDescription: 'Instalação de armazenamento coberta',

      // Docks
      selectDocks: 'Selecionar Docas',
      noDocks: 'Sem docas atribuídas',
      noDocksAvailable: 'Sem docas disponíveis',
      noDocksAssigned: 'Sem docas atribuídas',
      manageDocks: 'Gerir Docas',
      selectedDocks: 'Docas Selecionadas',

      // Buttons
      search: 'Pesquisar',
      clearAll: 'Limpar Tudo',
      selectType: 'Selecionar Tipo',

      // Messages
      failedToLoadStorageAreas: 'Falha ao carregar áreas de armazenamento. Por favor tente novamente.',
      noStorageAreasFound: 'Nenhuma área de armazenamento encontrada.',
      tryDifferentSearch: 'Tente um termo de pesquisa diferente.',
      addFirstStorageArea: 'Adicione a sua primeira área de armazenamento para começar.',
      notSelected: 'Não selecionado',

      // Error messages
      errorStorageTypeRequired: '⚠️ O Tipo de Armazenamento é obrigatório. Por favor selecione Pátio ou Armazém',
      errorMaxCapacityNegative: '⚠️ A Capacidade Máxima deve ser maior ou igual a 0',
      errorOccupancyNegative: '⚠️ A Ocupação Atual deve ser maior ou igual a 0',
      errorOccupancyExceedsCapacity: '⚠️ A Ocupação Atual não pode exceder a Capacidade Máxima',

      // Confirmations
      deleteConfirm: 'Tem a certeza que deseja eliminar a área de armazenamento "{{name}}"?',

      // Success messages
      createSuccess: 'Área de armazenamento "{{name}}" criada com sucesso!',
      updateSuccess: 'Área de armazenamento "{{name}}" atualizada com sucesso!',
      deleteSuccess: 'Área de armazenamento "{{name}}" eliminada com sucesso!',

      // Totals
      totalStorageAreas: 'Total: {{count}} área(s) de armazenamento',
    },
    // Login Page
    login: {
      subtitle: 'Por favor inicie sessão para continuar',
      button: 'Entrar com Keycloak',
      loading: 'A carregar...',
      feature1: 'Autenticação segura com Keycloak',
      feature2: 'Gerir navios e operações portuárias',
      feature3: 'Sincronização de dados em tempo real',
    },
    // Footer
    footer: {
      copyright: '© 2025 Sistema de Gestão Portuária. Todos os direitos reservados.',
    },
  },
};
