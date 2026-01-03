export const pt = {
  translation: {
    // Navigation
    nav: {
      home: 'Início',
      vesselTypes: 'Tipos de Navios',
      vessels: 'Navios',
      vesselVisits: 'Visitas de Navios',
      shippingAgents: 'Agentes de Navegação',
      docks: 'Docas',
      storageAreas: 'Áreas de Armazenamento',
      qualifications: 'Qualificações',
      staffMembers: 'Membros do Staff',
      resources: 'Recursos',
      incidentRecords: 'Registos de Incidentes',
      incidentTypes: 'Tipos de Incidentes',
      scheduling: 'Agendamento',
      port3DView: '🌊 Vista 3D',
      login: 'Entrar',
      logout: 'Sair',
      users: 'Utilizadores',
      dataRights: 'Os Meus Direitos de Dados',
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
        shippingAgents: {
          title: "Agentes de Navegação",
          description: "Gerir organizações de agentes e respetivos representantes"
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
          description: "Otimiza operações de carga/descarga de embarcações com algoritmos"
        },
        dockRebalancing: {
          title: "Rebalanceamento de Docas",
          description: "Otimizar e rebalancear atribuições de docas"
        },
        operationPlans: {
          title: "Planos de Operação",
          description: "Gerir e visualizar planos de operação"
        },
        vesselVisitExecutions: {
          title: "Execuções de Visitas",
          description: "Acompanhar estado de execução de visitas de embarcações"
        },
        complementaryTasks: {
          title: "Tarefas Complementares",
          description: "Gerir tarefas operacionais complementares"
        },
        complementaryTaskCategories: {
          title: "Categorias de Tarefas",
          description: "Gerir catálogo de categorias de tarefas complementares"
        },
        incidents: {
          title: "Registo de Incidentes",
          description: "Registar e gerir incidentes operacionais"
        },
        incidentTypes: {
          title: "Tipos de Incidentes",
          description: "Gerir catálogo de tipos de incidentes"
        },
        port3DView: {
          title: "Vista 3D do Porto",
          description: "Visualizar o ambiente portuário em 3D"
        },
        publicResources: {
          title: "Recursos Públicos",
          description: "Documentos partilhados para todos os autenticados; só admins gerem uploads"
        },
        dataRights: {
          title: "Os Meus Direitos de Dados",
          description: "Solicite acesso, retificação ou eliminação dos seus dados pessoais (RGPD)"
        },
        adminDataRights: {
          title: "Gestão RGPD",
          description: "Processar e gerir pedidos de direitos de dados dos utilizadores"
        },
        privacyPolicy: {
          title: "Política de Privacidade",
          description: "Gerir políticas de privacidade RGPD"
        },
        users: {
          title: "Gestão de Utilizadores",
          description: "Atribui papéis internos e envia links de ativação"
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
    // Vessel Visits Page
    vesselVisits: {
      title: 'Gestão de Visitas de Navios',
      subtitle: 'Gerir visitas e horários de navios',
      addNew: 'Nova Visita de Navio',
      newVisit: 'Nova Visita de Navio',
      editVisit: 'Editar Visita de Navio',
      searchPlaceholder: 'Pesquisar Visitas de Navios',
      
      // Search filters
      searchByVessel: 'Pesquisar por Nome do Navio...',
      allStatus: 'Todos os Estados',
      inProgress: 'Em Progresso',
      approved: 'Aprovado',
      rejected: 'Rejeitado',
      representativeEmail: 'Email do Representante',
      searchByRepresentative: 'Pesquisar por Representante...',
      eta: 'ETA (Chegada)',
      etd: 'ETD (Partida)',
      includeRemoved: 'Incluir Visitas Removidas',
      onlyRemoved: 'Apenas Visitas Removidas',
      viewOrganizationVisits: 'Ver Todas as Visitas da Organização do Representante',
      clearAll: 'Limpar Tudo',
      
      // Form fields
      visitId: 'ID da Visita',
      visitIdHint: 'Identificador único para a visita do navio',
      etaLabel: 'Hora Estimada de Chegada (ETA)',
      etaHint: 'Data e hora esperada de chegada',
      etdLabel: 'Hora Estimada de Partida (ETD)',
      etdHint: 'Data e hora esperada de partida',
      vessel: 'Navio',
      selectVessel: 'Selecionar Navio',
      vesselHint: 'Selecione o navio para esta visita',
      staffMembers: 'Membros da Equipa',
      noStaffAssigned: 'Sem equipa atribuída',
      staffSelected: '{{count}} membro(s) da equipa selecionado(s)',
      selectStaff: 'Selecionar Equipa',
      staffHint: 'Atribuir membros da equipa a esta visita',
      resources: 'Recursos',
      noResourcesAssigned: 'Sem recursos atribuídos',
      resourcesSelected: '{{count}} recurso(s) selecionado(s)',
      selectResources: 'Selecionar Recursos',
      resourcesHint: 'Atribuir recursos a esta visita',
      
      // Cargo manifests
      cargoLoading: 'Carregamento de Carga (Opcional)',
      cargoUnloading: 'Descarregamento de Carga (Opcional)',
      noCargoToLoad: 'Sem carga para carregar',
      noCargoToUnload: 'Sem carga para descarregar',
      configureLoading: 'Configurar Carregamento',
      configureUnloading: 'Configurar Descarregamento',
      cargoLoadingHint: 'Configurar manifesto de carga para operações de carregamento',
      cargoUnloadingHint: 'Configurar manifesto de carga para operações de descarregamento',
      
      // Visit details
      arrivalDeparture: 'Chegada e Partida',
      vesselDetails: 'Detalhes do Navio',
      assignedDock: 'Doca Atribuída',
      notAssignedYet: 'Ainda não atribuída',
      decisionLogs: 'Registos de Decisões',
      noDecisionsRecorded: 'Sem decisões registadas',
      decisionsLogged: '{{count}} decisão(ões) registada(s)',
      decisionHistory: 'Histórico de Decisões',
      rejectionReason: 'Motivo da Rejeição',
      shippingAgent: 'Agente de Navegação',
      noShippingAgent: 'Sem agente de navegação atribuído',
      organizationNotDefined: 'Organização não definida',
      
      // Status badges
      removed: 'Removido',
      removedAt: 'Removido Em',
      
      // Actions
      edit: 'Editar',
      approve: 'Aprovar',
      reject: 'Rejeitar',
      remove: 'Remover',
      restore: 'Restaurar',
      
      // Action tooltips
      noPermission: 'Sem permissão',
      cannotEditRemoved: 'Não é possível editar visitas removidas',
      canOnlyEditInProgress: 'Só é possível editar visitas Em Progresso ou Rejeitadas',
      editVisitTooltip: 'Editar visita',
      cannotApproveRemoved: 'Não é possível aprovar visitas removidas',
      canOnlyApprove: 'Só é possível aprovar visitas Em Progresso ou Rejeitadas',
      approveVisit: 'Aprovar visita',
      cannotRejectRemoved: 'Não é possível rejeitar visitas removidas',
      canOnlyRejectInProgress: 'Só é possível rejeitar visitas Em Progresso',
      rejectVisit: 'Rejeitar visita',
      restoreVisit: 'Restaurar visita',
      removeVisit: 'Remover visita',
      
      // Modals
      selectStaffMembers: 'Selecionar Membros da Equipa',
      noStaffAvailable: 'Sem membros da equipa disponíveis',
      selectedStaff: 'Equipa Selecionada: {{count}}',
      selectResourcesTitle: 'Selecionar Recursos',
      noResourcesAvailable: 'Sem recursos disponíveis',
      selectedResources: 'Recursos Selecionados: {{count}}',
      
      // Approval modal
      approveVisitTitle: 'Aprovar Visita de Navio',
      assignDock: 'Atribuir Doca',
      selectDock: 'Selecionar uma doca',
      confirmApproval: 'Confirmar Aprovação',
      
      // Rejection modal
      rejectVisitTitle: 'Rejeitar Visita de Navio',
      rejectionReasonRequired: 'Motivo da Rejeição',
      rejectionPlaceholder: 'Explique porque esta visita está a ser rejeitada...',
      confirmRejection: 'Confirmar Rejeição',
      
      // Cargo manifest modals
      configureCargoLoading: 'Configurar Manifesto de Carregamento de Carga',
      configureCargoUnloading: 'Configurar Manifesto de Descarregamento de Carga',
      numberOfContainers: 'Número de Contentores (Auto-calculado)',
      autoCalculatedHint: 'Definido automaticamente com base no número de Códigos ISO de Contentores adicionados',
      cargoType: 'Tipo de Carga',
      dangerousCargo: 'Carga Perigosa',
      containerISO: 'Códigos ISO de Contentores',
      containerISOPlaceholder: 'ex., MSCU1234567',
      add: 'Adicionar',
      totalContainers: 'Total de contentores adicionados: {{count}} / {{total}}',
      saveLoadingManifest: 'Guardar Manifesto de Carregamento',
      saveUnloadingManifest: 'Guardar Manifesto de Descarregamento',
      clearManifest: 'Limpar Manifesto',
      
      // Cargo types
      general: 'Geral',
      refrigerated: 'Refrigerado',
      hazardous: 'Perigoso',
      oversized: 'Sobredimensionado',
      
      // Empty states
      noVisitsFound: 'Nenhuma Visita de Navio Encontrada',
      createFirstVisit: 'Crie a sua primeira visita de navio para começar!',
      noVisitsAvailable: 'Nenhuma visita de navio disponível no momento.',
      
      // Summary
      totalVisits: 'Total de Visitas de Navios: {{count}}',
      
      // Messages
      visitCreated: 'Visita de navio criada com sucesso!',
      visitUpdated: 'Visita de navio atualizada com sucesso!',
      visitApproved: 'Visita de navio aprovada com sucesso!',
      visitRejected: 'Visita de navio rejeitada com sucesso!',
      visitRemoved: 'Visita de navio removida com sucesso!',
      visitRestored: 'Visita de navio restaurada com sucesso!',
      cargoLoadingSaved: 'Manifesto de carregamento de carga guardado com sucesso',
      cargoLoadingCleared: 'Manifesto de carregamento de carga limpo',
      cargoUnloadingSaved: 'Manifesto de descarregamento de carga guardado com sucesso',
      cargoUnloadingCleared: 'Manifesto de descarregamento de carga limpo',
      cargoLoadingFieldsCleared: 'Campos do manifesto de carregamento de carga limpos',
      cargoUnloadingFieldsCleared: 'Campos do manifesto de descarregamento de carga limpos',
      
      // Confirmation
      confirmRemove: 'Tem a certeza que deseja remover a visita de navio "{{visitId}}"?',
      
      // Permissions
      onlyPortAuthority: 'Apenas Oficiais da Autoridade Portuária e Administradores podem ver visitas removidas',
      enterRepresentativeFirst: 'Digite primeiro um email de representante',
      representativeOrganization: 'Ver todas as visitas da organização do representante'
    },
    // Shipping Agent Organizations
    shippingAgents: {
      eyebrow: 'Agentes de Navegação',
      title: 'Organizações de Agentes de Navegação',
      subtitle: 'Registar organizações e manter representantes atualizados.',
      totals: {
        organizations: 'Organizações: {{count}}',
        representatives: 'Representantes: {{count}}',
      },
      search: {
        eyebrow: 'Filtro',
        title: 'Pesquisar organizações',
      },
      fields: {
        legalName: 'Nome legal',
        alternativeName: 'Nome alternativo',
        address: 'Morada',
        taxNumber: 'NIF',
        representatives: 'Representantes',
        repName: 'Representante',
        citizenId: 'Documento de identificação',
        nationality: 'Nacionalidade',
        email: 'Email',
        phoneNumber: 'Telemóvel',
      },
      placeholders: {
        legalName: 'ex.: Atlantic Agents, SA',
        alternativeName: 'Nome comercial (opcional)',
        address: 'Morada registada',
        taxNumber: 'Número fiscal',
        repName: 'Nome completo do representante',
        citizenId: 'Cartão de cidadão ou passaporte',
        nationality: 'Nacionalidade',
        email: 'email@exemplo.com',
        phoneNumber: '+351 910 000 000',
      },
      labels: {
        optional: 'opcional',
      },
      create: {
        eyebrow: 'Criar',
        title: 'Registar organização',
        subtitle: 'Registe a entidade e pelo menos um representante ativo.',
        hint: 'Obrigatório ter pelo menos um representante',
        repEyebrow: 'Representantes',
        repTitle: 'Adicionar representantes',
        repSubtitle: 'Atribua pelo menos um contacto para a organização.',
        repRequirement: 'Adicione pelo menos um representante',
        repCount: 'Em fila: {{count}}',
      },
      actions: {
        addRepresentative: 'Adicionar representante',
        createOrganization: 'Criar organização',
        deactivate: 'Desativar',
        reactivate: 'Reativar',
      },
      messages: {
        orgCreated: 'Organização "{{name}}" criada com sucesso.',
        repAdded: 'Representante adicionado com sucesso.',
        repDeactivated: 'Representante desativado.',
        repReactivated: 'Representante reativado.',
      },
      errors: {
        loadFailed: 'Falha ao carregar organizações de agentes de navegação.',
        orgFieldsRequired: 'Nome legal, morada e NIF são obrigatórios.',
        repRequired: 'Inclua pelo menos um representante.',
        repFieldsRequired: 'Todos os campos do representante s?o obrigat?rios.',
        orgCreateFailed: 'Falha ao criar organiza??o.',
        repCreateFailed: 'Falha ao adicionar representante.',
        repUpdateFailed: 'Falha ao atualizar representante.',
      },
      list: {
        eyebrow: 'Diretório',
        title: 'Organizações',
        description: 'Representantes destas organizações podem submeter visitas.',
        empty: 'Nenhuma organização encontrada para estes filtros.',
        noRepresentatives: 'Nenhum representante registado ainda.',
      },
      inline: {
        eyebrow: 'Adicionar',
        title: 'Adicionar representante a esta organização',
        add: 'Adicionar à organização',
      },
      status: {
        active: 'Ativo',
        inactive: 'Inativo',
      },
    },

    // Public Resources
    publicResources: {
      eyebrow: 'Recursos Públicos Partilhados',
      title: 'Documentos para todos os utilizadores autenticados',
      description: 'Estes ficheiros são lidos por todos os utilizadores registados. Apenas Administradores podem adicionar ou remover.',
      loginTitle: 'Recursos Públicos',
      loginPrompt: 'Autentica-te para ver e descarregar os documentos partilhados.',
      loginButton: 'Entrar',
      uploadLabel: 'Upload (Admin)',
      uploading: 'A enviar...',
      loading: 'A carregar...',
      empty: 'Não há ficheiros ainda.',
      emptyAdmin: 'Faz upload do primeiro documento para o partilhar.',
      loadError: 'Não foi possível carregar os recursos.',
      downloadError: 'Erro ao fazer download.',
      uploadError: 'Erro ao enviar o ficheiro.',
      uploadSuccess: 'Ficheiro carregado com sucesso.',
      deleteConfirm: 'Remover "{{name}}"?',
      deleteSuccess: 'Ficheiro removido.',
      deleteError: 'Erro ao remover o ficheiro.',
      download: 'Download',
      remove: 'Remover',
    },
    // Scheduling Page
    scheduling: {
      title: 'Agendamento de Embarcações',
      subtitle: 'Otimizar operações de carga/descarga de embarcações',
      
      // Gestão de Embarcações
      vesselsSection: 'Embarcações',
      vesselsCount: 'Embarcações ({{count}})',
      selectDate: 'Selecionar Data:',
      loadSample: 'Carregar Dados de Exemplo',
      loadDatabase: 'Carregar da Base de Dados',
      addVessel: 'Adicionar Embarcação',
      cancel: 'Cancelar',
      clearAll: 'Limpar Tudo',
      
      // Formulário de Embarcação
      addNewVessel: 'Adicionar Nova Embarcação',
      vesselRef: 'Referência da Embarcação',
      vesselRefRequired: 'Referência da Embarcação *',
      vesselRefPlaceholder: 'ex: V001',
      arrivalTime: 'Hora de Chegada (horas)',
      arrivalTimeRequired: 'Hora de Chegada (horas) *',
      arrivalTimePlaceholder: 'ex: 0',
      departureTime: 'Hora de Partida (horas)',
      departureTimeRequired: 'Hora de Partida (horas) *',
      departureTimePlaceholder: 'ex: 48',
      unloadingTime: 'Tempo de Descarga (horas)',
      unloadingTimeRequired: 'Tempo de Descarga (horas) *',
      unloadingTimePlaceholder: 'ex: 10',
      loadingTime: 'Tempo de Carga (horas)',
      loadingTimeRequired: 'Tempo de Carga (horas) *',
      loadingTimePlaceholder: 'ex: 8',
      containers: 'Total de Contentores',
      containersPlaceholder: 'ex: 100',
      requiredCranes: 'Gruas Necessárias',
      requiredCranesPlaceholder: 'ex: 2',
      dock: 'Doca',
      dockPlaceholder: 'ex: Doca 1',
      staffMember: 'Membro da Equipa',
      staffMemberPlaceholder: 'ex: João Silva',
      addVesselBtn: 'Adicionar Embarcação',
      
      // Tabela de Embarcações
      vessel: 'Embarcação',
      arrival: 'Chegada',
      departure: 'Partida',
      unloading: 'Descarga',
      loading: 'Carga',
      totalTime: 'Tempo Total',
      cranesRequired: 'Gruas',
      staff: 'Equipa',
      actions: 'Ações',
      hoursShort: 'h',
      delete: 'Eliminar',
      noVessels: 'Nenhuma embarcação adicionada. Adicione embarcações para começar o agendamento.',
      
      // Seleção de Algoritmo
      algorithmSection: 'Seleção de Algoritmo',
      selectAlgorithm: 'Selecionar Algoritmo',
      optimalAlgo: 'Ótimo',
      optimalDesc: 'Encontrar a melhor solução (lento para 10+ embarcações)',
      heuristic: 'Heurística',
      heuristicDesc: 'Solução aproximada rápida',
      multiCraneAlgo: 'Multi-Grua',
      multiCraneDesc: 'Otimizar com múltiplas gruas',
      selectHeuristic: 'Selecionar Heurística',
      runScheduling: 'Executar Agendamento',
      
      // Heurísticas
      eat: 'EAT - Chegada Mais Cedo',
      eatDesc: 'Agendar embarcações por ordem de chegada',
      edt: 'EDT - Partida Mais Cedo',
      edtDesc: 'Priorizar embarcações que partem mais cedo',
      spt: 'SPT - Menor Tempo de Processamento',
      sptDesc: 'Agendar embarcações mais rápidas primeiro',
      lpt: 'LPT - Maior Tempo de Processamento',
      lptDesc: 'Agendar embarcações mais lentas primeiro',
      fcf: 'FCF - Primeiro a Chegar, Primeiro a Servir',
      fcfDesc: 'Agendamento FIFO (igual a EAT)',
      edd: 'EDD - Data Limite Mais Cedo',
      eddDesc: 'Priorizar prazos urgentes (igual a EDT)',
      minslack: 'Folga Mínima',
      minslackDesc: 'Agendar embarcações com menor margem de tempo',
      
      // Secção de Resultados Únicos
      schedulingResult: 'Resultado do Agendamento',
      algorithm: 'Algoritmo',
      totalDelay: 'Atraso Total',
      computationTime: 'Tempo de Computação',
      vesselsScheduled: 'Embarcações Agendadas',
      order: 'Ordem',
      startUnloading: 'Início Descarga',
      endLoading: 'Fim Carregamento',
      duration: 'Duração',
      status: 'Estado',
      delayed: 'Atrasada',
      onTime: 'A Tempo',
      hours: 'horas',
      
      // Secção de Comparação de Heurísticas
      heuristicsComparison: 'Comparação de Heurísticas',
      bestHeuristic: 'Melhor Heurística',
      bestDelay: 'Melhor Atraso',
      algorithmsTested: 'Algoritmos Testados',
      resultsByHeuristic: 'Resultados por Heurística',
      rank: 'Posição',
      heuristicName: 'Heurística',
      delayHours: 'Atraso (horas)',
      timeSeconds: 'Tempo (segundos)',
      quality: 'Qualidade',
      
      // Secção Multi-Grua
      strategy: 'Estratégia',
      delayReduction: 'Redução de Atraso',
      efficiencyGainPercent: 'Ganho de Eficiência',
      totalCraneHours: 'Total Horas-Grua',
      singleVsMultiCrane: 'Comparação Uma vs Multi-Grua',
      singleCrane: 'Uma Grua',
      multiCrane: 'Multi-Grua',
      optimal: 'Ótimo',
      hasDelays: 'Tem Atrasos',
      noDelays: 'Sem Atrasos',
      reducedDelays: 'Atrasos Reduzidos',
      craneAllocationDetails: 'Detalhes da Alocação de Gruas',
      cranesUsed: 'Gruas Utilizadas',
      crane: 'grua',
      cranes: 'gruas',
      optimizedMultiCraneSchedule: 'Cronograma Multi-Grua Otimizado',
      startTime: 'Hora Início',
      endTime: 'Hora Fim',
      
      // Mensagens
      loadingMsg: 'A carregar...',
      vesselRefRequiredMsg: 'Referência da embarcação é obrigatória',
      departureAfterArrival: 'Hora de partida deve ser após hora de chegada',
      addVesselsFirst: 'Por favor adicione embarcações antes de executar o agendamento',
      sampleDataLoaded: 'Dados de exemplo carregados com sucesso',
      databaseDataLoaded: 'Embarcações da base de dados carregadas',
      vesselsCleared: 'Todas as embarcações foram limpas',
      vesselAdded: 'Embarcação adicionada com sucesso',
      vesselDeleted: 'Embarcação eliminada',
      optimalComputed: 'Cronograma ótimo calculado em {{time}}s',
      heuristicComputed: 'Cronograma heurístico calculado em {{time}}s',
      multiCraneImprovement: 'Multi-grua: Atraso reduzido de {{before}}h para {{after}}h ({{gain}}% de melhoria)',
      multiCraneNotNeeded: 'Cronograma com uma grua é ótimo - sem atrasos, multi-grua não necessária',
      failedToLoad: 'Falha ao carregar {{source}}',
      schedulingError: 'Falha no agendamento: {{error}}',
    },
    // Login Page
    login: {
      subtitle: 'Por favor, faça login para continuar',
      button: 'Entrar com Auth0',
      loading: 'A carregar...',
      feature1: 'Autenticação segura com Auth0',
      feature2: 'Gerir navios e operações portuárias',
      feature3: 'Sincronização de dados em tempo real',
    },
    // Footer
    footer: {
      copyright: '© 2025 Sistema de Gestão Portuária. Todos os direitos reservados.',
    },
    // Incident Types
    incidentTypes: {
      title: 'Gestão de Tipos de Incidentes',
      subtitle: 'Gerir o catálogo de tipos de incidentes com estrutura hierárquica para classificação padronizada',
      newButton: 'Novo Tipo de Incidente',
      searchPlaceholder: 'Pesquisar por código, nome ou descrição...',
      severity: 'Severidade',
      type: 'Tipo',
      all: 'Todos',
      minor: 'Menor',
      major: 'Major',
      critical: 'Crítico',
      parentTypes: 'Tipos Principais',
      subtypes: 'Subtipos',
      filterByParent: 'Filtrar por Principal',
      allParents: 'Todos os Principais',
      reset: 'Limpar',
      editTitle: 'Editar Tipo de Incidente',
      createTitle: 'Criar Novo Tipo de Incidente',
      code: 'Código',
      codePlaceholder: 'T-INC001',
      name: 'Nome',
      namePlaceholder: 'Falha de Equipamento',
      description: 'Descrição',
      descriptionPlaceholder: 'Descrição detalhada do tipo de incidente...',
      isParentType: 'É Tipo Principal (pode ter subtipos)',
      parentType: 'Tipo Principal',
      noneParent: 'Nenhum (tornar tipo principal)',
      updateButton: 'Atualizar Tipo de Incidente',
      createButton: 'Criar Tipo de Incidente',
      cancel: 'Cancelar',
      noResults: 'Nenhum tipo de incidente encontrado',
      noResultsHint: 'Tente ajustar os filtros ou criar um novo tipo de incidente',
      parentTypeLabel: 'Tipo Principal',
      subtypeLabel: 'Subtipo',
      parent: 'Principal',
      subtypesLabel: 'Subtipos',
      noSubtypes: 'Nenhum subtipo definido',
      edit: 'Editar',
      delete: 'Eliminar',
      confirmDelete: 'Tem certeza que deseja eliminar o tipo de incidente {{code}}?',
      loading: 'A carregar tipos de incidentes...',
      errorLoad: 'Falha ao carregar tipos de incidentes',
      errorCreate: 'Falha ao criar tipo de incidente',
      errorUpdate: 'Falha ao atualizar tipo de incidente',
      errorDelete: 'Falha ao eliminar tipo de incidente',
      successCreate: 'Tipo de incidente {{code}} criado com sucesso!',
      successUpdate: 'Tipo de incidente {{code}} atualizado com sucesso!',
      successDelete: 'Tipo de incidente {{code}} eliminado com sucesso',
    },
  },
};





