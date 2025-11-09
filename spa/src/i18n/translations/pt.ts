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
    },
    // Home Page
    home: {
      title: 'Bem-vindo ao Sistema de Gestão Portuária',
      subtitle: 'Uma solução abrangente para gerir operações portuárias, tipos de navios, navios, docas e áreas de armazenamento.',
      features: {
        vesselTypes: {
          title: 'Gestão de Tipos de Navios',
          description: 'Crie, atualize e elimine tipos de navios com descrições detalhadas.',
        },
        vessels: {
          title: 'Gestão de Navios',
          description: 'Rastreie e gira navios, tipos de navios e visitas de forma eficiente.',
        },
        docks: {
          title: 'Gestão de Docas',
          description: 'Organize e monitorize alocações e disponibilidade de docas.',
        },
        storage: {
          title: 'Áreas de Armazenamento',
          description: 'Gira áreas de armazenamento e otimize a utilização do espaço.',
        },
        qualifications: {
          title: 'Qualificações',
          description: 'Gira qualificações do pessoal, certificações e períodos de validade.',
        },
        resources: {
          title: 'Planeamento de Recursos',
          description: 'Rastreie recursos e atribuições de pessoal.',
        },
      },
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
