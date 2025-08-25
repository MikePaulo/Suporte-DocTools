document.addEventListener('DOMContentLoaded', () => {
  console.log('docx disponível?', typeof docx !== 'undefined');
  console.log('mammoth disponível?', typeof mammoth !== 'undefined');
  
  // Configura fallback se mammoth não estiver disponível
  if (typeof mammoth === 'undefined') {
    console.warn('Mammoth não carregado - funcionalidades reduzidas');
  }

  // Implementação da navegação por Tab
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Tab') {
      e.preventDefault();
      const activeElement = document.activeElement;
      
      if (activeElement.classList.contains('editor')) {
        const janela = activeElement.closest('.janela');
        const editores = janela.querySelectorAll('.editor');
        let currentIndex = Array.from(editores).indexOf(activeElement);
        let nextIndex = e.shiftKey ? currentIndex - 1 : currentIndex + 1;
        
        if (nextIndex >= 0 && nextIndex < editores.length) {
          focusWithScroll(editores[nextIndex]);
        }
      }
    }
  });

  // Função auxiliar para focar com scroll
  function focusWithScroll(editor) {
    editor.focus();
    editor.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    
    const range = document.createRange();
    const sel = window.getSelection();
    range.setStart(editor, 0);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);
  }
});

let imagemSelecionada = null;
let ultimoEstadoCampos = null;
window.localStorageCache = JSON.parse(localStorage.getItem("chamadosCache") || "{}");
let mensagensSalvas = JSON.parse(localStorage.getItem('mensagensAutomaticas')) || [];
let ultimaJanelaAcessada = null;
let savedRange = null;
let anexos = []; // Array para armazenar os arquivos anexados
let anexosRemovidos = [];
let anexosBackupAntesZip = [];
let janelaAtiva = ''; // Variável para armazenar a janela ativa
const configCampos = {

  // ==================== ALPHA ====================
  Alpha: {
    Finalizado: [
      { label: "Descrição", placeholder: "Informe qual o erro ou divergência que ocorre." },
      { label: "Procedimentos Realizados", placeholder: "Informe todos os procedimentos realizados. " },
      { label: "Empresa(s)", placeholder: "Informe a empresa em que ocorre o problema, indicando matriz ou filial." },
      { label: "Competência", placeholder: "Informe o período em que ocorre o erro." },
      { label: "Observações", placeholder: "" }
    ],
     IaaS_N1_IaaS_N2: [
      { label: "Sistema", placeholder: "Informe qual o sistema está sendo utilizado." },
      { label: "Rotina Reportada/Descrição", placeholder: " Informe qual funcionalidade ou processo específico no sistema que apresenta o problema." },
      { label: "Tratativas Realizadas", placeholder: "Informe os procedimentos e tratativas realizadas para solucionar o problema." },
      { label: "Telefone/Contato/Disponibilidade", placeholder: "Informe: número do telefone, nome do responsável pelo chamado e melhor horário." },
      { label: "Empresa(s)", placeholder: "Informe a empresa em que ocorre o problema, indicando matriz ou filial." },
      { label: "Ambiente", placeholder: "Informe se o sistema encontra-se na maquina local ou em nuvem." },
      { label: "Máquina(s)", placeholder: "Informe se o problema ocorre: Estação, Servidor, e/ou em ambos." },
      { label: "Observações", placeholder: "" }
    ],

    Analista_de_Suporte: [
      { label: "Descrição", placeholder: "Informe qual o erro ou divergência que ocorre." },
      { label: "Procedimentos Realizados", placeholder: "Informe todos os procedimentos realizados. " },
      { label: "Empresa(s)", placeholder: "Informe a empresa em que ocorre o problema, indicando matriz ou filial." },
      { label: "Certificado Digital", placeholder: "Informe qual tipo de certificado A1 ou A3." },
      { label: "Versão/Pacote NF-e Express/NG", placeholder: "Informe qual ou atualização se encontra o sistema (s)." },
      { label: "Sistema", placeholder: "Informe qual o sistema está sendo utilizado." },
      { label: "Máquina(s)", placeholder: "Informe se o problema ocorre: Estação, Servidor, e/ou em ambos." },
      { label: "Backup NF-e Express/NG", placeholder: "Se for NG, Informe se foi enviado pelo Toolbox caso contrario, informe o motivo / Se for NF-e Express ou Master, informe o link do backup." },
      { label: "Telefone/Contato/Disponibilidade", placeholder: "Informe: número do telefone, nome do responsável pelo chamado e melhor horário." },
      { label: "Observações", placeholder: "" }   
    ],
   Produtos: [
      { label: "Descrição", placeholder: "Informe qual o erro ou divergência que ocorre." },
      { label: "Procedimentos Realizados", placeholder: "Informe todos os procedimentos realizados. " },
      { label: "Cliente ciente da demanda", placeholder: "Informe ao cliente que esta situação está sendo tratada e o retorno sobre a correção será enviado por e-mail." },
      { label: "Paliativo", placeholder: "Informe Sim ou Não, em caso de Sim, explique qual foi o paliativo aplicado." },
      { label: "Observações", placeholder: "" }   
    ],
    Analista_de_Sistema_KeePass: [
      { label: "Descrição", placeholder: "Informe qual o erro ou divergência que ocorre." },
      { label: "Procedimentos Realizados", placeholder: "Informe todos os procedimentos realizados. " },
      { label: "Observações", placeholder: "" }   
    ],
    CX: [
      { label: "Solicitação", placeholder: "Informe precisamente o que o cliente necessita." },
      { label: "Telefone/Contato/Disponibilidade", placeholder: "Informe: número do telefone, nome do responsável pelo chamado e melhor horário." },
      { label: "E-mail", placeholder: "Informe um endereço de e-mail válido." },
      { label: "Observações", placeholder: "" }
    ],
    Implantação_Onboarding: [
      { label: "Solicitação", placeholder: "Informe precisamente o que o cliente necessita." },
      { label: "Telefone/Contato/Disponibilidade", placeholder: "Informe: número do telefone, nome do responsável pelo chamado e melhor horário." },
      { label: "E-mail", placeholder: "Informe um endereço de e-mail válido." },
      { label: "Observações", placeholder: "" }
    ],
    Comercial: [
      { label: "Solicitação", placeholder: "Informe precisamente o que o cliente necessita." },
      { label: "Telefone/Contato/Disponibilidade", placeholder: "Informe: número do telefone, nome do responsável pelo chamado e melhor horário." },
      { label: "E-mail", placeholder: "Informe um endereço de e-mail válido." },
      { label: "Observações", placeholder: "" }
    ]
  },

  // ==================== FISCAL ====================
  Fiscal: {
    Finalizado: [
      { label: "Descrição", placeholder: "Informe qual o erro ou divergência que ocorre." },
      { label: "Procedimentos Realizados", placeholder: "Informe todos os procedimentos realizados. " },
      { label: "Empresa(s)", placeholder: "Informe a empresa em que ocorre o problema, indicando matriz ou filial." },
      { label: "Competência", placeholder: "Informe o período em que ocorre o erro." },
      { label: "Forma de Tributação", placeholder: "Informe a forma de tributação da empresa." },
      { label: "Observações", placeholder: "" }
    ],
     IaaS_N1_IaaS_N2: [
      { label: "Sistema", placeholder: "Informe qual o sistema está sendo utilizado." },
      { label: "Rotina Reportada/Descrição", placeholder: " Informe qual funcionalidade ou processo específico no sistema que apresenta o problema." },
      { label: "Tratativas Realizadas", placeholder: "Informe os procedimentos e tratativas realizadas para solucionar o problema." },
      { label: "Telefone/Contato/Disponibilidade", placeholder: "Informe: número do telefone, nome do responsável pelo chamado e melhor horário." },
      { label: "Empresa(s)", placeholder: "Informe a empresa em que ocorre o problema, indicando matriz ou filial." },
      { label: "Ambiente", placeholder: "Informe se o sistema encontra-se na maquina local ou em nuvem." },
      { label: "Máquina(s)", placeholder: "Informe se o problema ocorre: Estação, Servidor, e/ou em ambos." },
      { label: "Observações", placeholder: "" }
    ],

    Analista_de_Suporte: [
      { label: "Descrição", placeholder: "Informe qual o erro ou divergência que ocorre." },
      { label: "Procedimentos Realizados", placeholder: "Informe todos os procedimentos realizados. " },
      { label: "Sistema", placeholder: "Informe qual o sistema está sendo utilizado." },
      { label: "Máquina(s)", placeholder: "Informe se o problema ocorre: Estação, Servidor, e/ou em ambos." },
      { label: "Empresa(s)", placeholder: "Informe a empresa em que ocorre o problema, indicando matriz ou filial." },
      { label: "Competência", placeholder: "Informe o período em que ocorre o erro." },
      { label: "Forma de Tributação", placeholder: "Informe a forma de tributação da empresa." },
      { label: "Valor esperado", placeholder: "Informe como precisa executar a rotina, e/ou solicitação do cliente." },
      { label: "Entrega Fiscal/Motivo/Data", placeholder: "Informe a prioridade com Impacto Direto à Receita." },
      { label: "Entrega Interna/Motivo/Data", placeholder: "Informe a prioridade com Impacto Interno ao Cliente Contador." },
      { label: "Backup NG", placeholder: " Informe se foi enviado pelo Toolbox caso contrario, informe o motivo." },
      { label: "Telefone/Contato/Disponibilidade", placeholder: "Informe: número do telefone, nome do responsável pelo chamado e melhor horário." },
      { label: "Observações", placeholder: "" }   
    ],
   Produtos: [
      { label: "Descrição", placeholder: "Informe qual o erro ou divergência que ocorre." },
      { label: "Procedimentos Realizados", placeholder: "Informe todos os procedimentos realizados. " },
      { label: "Cliente ciente da demanda", placeholder: "Informe ao cliente que esta situação está sendo tratada e o retorno sobre a correção será enviado por e-mail." },
      { label: "Paliativo", placeholder: "Informe Sim ou Não, em caso de Sim, explique qual foi o paliativo aplicado." },
      { label: "Observações", placeholder: "" }   
    ],
    Analista_de_Sistema_KeePass: [
      { label: "Descrição", placeholder: "Informe qual o erro ou divergência que ocorre." },
      { label: "Procedimentos Realizados", placeholder: "Informe todos os procedimentos realizados. " },
      { label: "Observações", placeholder: "" }   
    ],
    CX: [
      { label: "Solicitação", placeholder: "Informe precisamente o que o cliente necessita." },
      { label: "Telefone/Contato/Disponibilidade", placeholder: "Informe: número do telefone, nome do responsável pelo chamado e melhor horário." },
      { label: "E-mail", placeholder: "Informe um endereço de e-mail válido." },
      { label: "Observações", placeholder: "" }
    ],
    Implantação_Onboarding: [
      { label: "Solicitação", placeholder: "Informe precisamente o que o cliente necessita." },
      { label: "Telefone/Contato/Disponibilidade", placeholder: "Informe: número do telefone, nome do responsável pelo chamado e melhor horário." },
      { label: "E-mail", placeholder: "Informe um endereço de e-mail válido." },
      { label: "Observações", placeholder: "" }
    ],
    Comercial: [
      { label: "Solicitação", placeholder: "Informe precisamente o que o cliente necessita." },
      { label: "Telefone/Contato/Disponibilidade", placeholder: "Informe: número do telefone, nome do responsável pelo chamado e melhor horário." },
      { label: "E-mail", placeholder: "Informe um endereço de e-mail válido." },
      { label: "Observações", placeholder: "" }
    ]
  },

  // ==================== FOLHA ====================
  Folha: {
    Finalizado: [
      { label: "Descrição", placeholder: "Informe qual o erro ou divergência que ocorre." },
      { label: "Procedimentos Realizados", placeholder: "Informe todos os procedimentos realizados. " },
      { label: "Empresa(s)", placeholder: "Informe a empresa em que ocorre o problema, indicando matriz ou filial." },
      { label: "Competência", placeholder: "Informe o período em que ocorre o erro." },
      { label: "Funcionário(s)", placeholder: "Informe o nome do(s) funcionários(s) da empresa." },
      { label: "Observações", placeholder: "" }
    ],
    IaaS_N1_IaaS_N2: [
      { label: "Sistema", placeholder: "Informe qual o sistema está sendo utilizado." },
      { label: "Rotina Reportada/Descrição", placeholder: " Informe qual funcionalidade ou processo específico no sistema que apresenta o problema." },
      { label: "Tratativas Realizadas", placeholder: "Informe os procedimentos e tratativas realizadas para solucionar o problema." },
      { label: "Telefone/Contato/Disponibilidade", placeholder: "Informe: número do telefone, nome do responsável pelo chamado e melhor horário." },
      { label: "Empresa(s)", placeholder: "Informe a empresa em que ocorre o problema, indicando matriz ou filial." },
      { label: "Ambiente", placeholder: "Informe se o sistema encontra-se na maquina local ou em nuvem." },
      { label: "Máquina(s)", placeholder: "Informe se o problema ocorre: Estação, Servidor, e/ou em ambos." },
      { label: "Observações", placeholder: "" }
    ],

    Analista_de_Suporte: [
      { label: "Descrição", placeholder: "Informe qual o erro ou divergência que ocorre." },
      { label: "Procedimentos Realizados", placeholder: "Informe todos os procedimentos realizados. " },
      { label: "Máquina(s)", placeholder: "Informe se o problema ocorre: Estação, Servidor, e/ou em ambos." },
      { label: "Sistema", placeholder: "Informe qual o sistema está sendo utilizado." },
      { label: "Empresa(s)", placeholder: "Informe a empresa em que ocorre o problema, indicando matriz ou filial." },
      { label: "Competência", placeholder: "Informe o período em que ocorre o erro." },
      { label: "Funcionário(s)", placeholder: "Informe o nome do(s) funcionários(s) da empresa." },
      { label: "Valor esperado", placeholder: "Informe como precisa executar a rotina, e/ou solicitação do cliente." },
      { label: "Prazo Legal", placeholder: "Informe se cliente possui alguma prioridade, alguma data específica para retorno do analista e se possui alguma obrigação a ser entregue com a data." },
      { label: "Certificado", placeholder: "Informe qual tipo de certificado A1 ou A3." },
      { label: "Backup NG", placeholder: " Informe se foi enviado pelo Toolbox caso contrario, informe o motivo." },
      { label: "Telefone/Contato/Disponibilidade", placeholder: "Informe: número do telefone, nome do responsável pelo chamado e melhor horário." },
      { label: "Observações", placeholder: "" }   
    ],
    Produtos: [
      { label: "Descrição", placeholder: "Informe qual o erro ou divergência que ocorre." },
      { label: "Procedimentos Realizados", placeholder: "Informe todos os procedimentos realizados. " },
      { label: "Cliente ciente da demanda", placeholder: "Informe ao cliente que esta situação está sendo tratada e o retorno sobre a correção será enviado por e-mail." },
      { label: "Paliativo", placeholder: "Informe Sim ou Não, em caso de Sim, explique qual foi o paliativo aplicado." },
      { label: "Observações", placeholder: "" }   
    ],
    Analista_de_Sistema_KeePass: [
      { label: "Descrição", placeholder: "Informe qual o erro ou divergência que ocorre." },
      { label: "Procedimentos Realizados", placeholder: "Informe todos os procedimentos realizados. " },
      { label: "Observações", placeholder: "" }   
    ],
    CX: [
      { label: "Solicitação", placeholder: "Informe precisamente o que o cliente necessita." },
      { label: "Telefone/Contato/Disponibilidade", placeholder: "Informe: número do telefone, nome do responsável pelo chamado e melhor horário." },
      { label: "E-mail", placeholder: "Informe um endereço de e-mail válido." },
      { label: "Observações", placeholder: "" }
    ],
    Implantação_Onboarding: [
      { label: "Solicitação", placeholder: "Informe precisamente o que o cliente necessita." },
      { label: "Telefone/Contato/Disponibilidade", placeholder: "Informe: número do telefone, nome do responsável pelo chamado e melhor horário." },
      { label: "E-mail", placeholder: "Informe um endereço de e-mail válido." },
      { label: "Observações", placeholder: "" }
    ],
    Comercial: [
      { label: "Solicitação", placeholder: "Informe precisamente o que o cliente necessita." },
      { label: "Telefone/Contato/Disponibilidade", placeholder: "Informe: número do telefone, nome do responsável pelo chamado e melhor horário." },
      { label: "E-mail", placeholder: "Informe um endereço de e-mail válido." },
      { label: "Observações", placeholder: "" }
    ]
  },

  // ==================== IAAS ====================
  IaaS: {
    Finalizado: [
      { label: "Sistema", placeholder: "Informe qual o sistema." },
      { label: "Rotina Reportada/Descrição", placeholder: " Informe a rotina que apresenta erro." },
      { label: "Tratativas Realizadas", placeholder: "Informe os procedimentos e tratativas realizadas." },
      { label: "Empresa(s)", placeholder: "Informe a empresa em que ocorre o erro, colocar se é matriz ou filial." },
      { label: "Ambiente", placeholder: "Informe se o sistema local ou em nuvem." },
      { label: "Máquina(s)", placeholder: "Informe se ocorre na estação, servidor, e/ou em ambos." },
      { label: "Conclusão", placeholder: "Informe a conclusão das analises." },
      { label: "Observações", placeholder: "" }   
    ],

    IaaS_N2: [
      { label: "Sistema", placeholder: "Informe qual o sistema está sendo utilizado." },
      { label: "Rotina Reportada/Descrição", placeholder: " Informe qual funcionalidade ou processo específico no sistema que apresenta o problema." },
      { label: "Tratativas Realizadas", placeholder: "Informe os procedimentos e tratativas realizadas para solucionar o problema." },
      { label: "Telefone/Contato/Disponibilidade", placeholder: "Informe: número do telefone, nome do responsável pelo chamado e melhor horário." },
      { label: "Empresa(s)", placeholder: "Informe a empresa em que ocorre o problema, indicando matriz ou filial." },
      { label: "Ambiente", placeholder: "Informe se o sistema encontra-se na maquina local ou em nuvem." },
      { label: "Máquina(s)", placeholder: "Informe se o problema ocorre: Estação, Servidor, e/ou em ambos." },
      { label: "Conclusão", placeholder: "Informe a conclusão das analises." },
      { label: "Observações", placeholder: "" }   
    ],

    Analista_de_Suporte: [
      { label: "Sistema", placeholder: "Informe qual o sistema está sendo utilizado." },
      { label: "Ambiente", placeholder: "Informe se o sistema encontra-se na maquina local ou em nuvem." },
      { label: "Descrição", placeholder: "Informe qual o erro ou divergência que ocorre." },
      { label: "Procedimentos Realizados", placeholder: "Informe todos os procedimentos realizados. " },
      { label: "Máquina(s)", placeholder: "Informe se o problema ocorre: Estação, Servidor, e/ou em ambos." },
      { label: "Sistema", placeholder: "Informe qual o sistema está sendo utilizado." },
      { label: "Empresa(s)", placeholder: "Informe a empresa em que ocorre o erro, colocar se é matriz ou filial." },
      { label: "Competência", placeholder: "Informe o período em que ocorre o erro." },
      { label: "Valor esperado", placeholder: "Informe como precisa executar a rotina, e/ou solicitação do cliente." },
      { label: "Certificado", placeholder: "Informe qual tipo de certificado A1 ou A3." },
      { label: "Versão/Pacote NF-e Express/NG", placeholder: "Informe qual ou atualização se encontra o sistema (s)." },
      { label: "Backup NF-e Express/NG", placeholder: "Se NG, Informe se foi enviado pelo Toolbox caso contrario, informe o motivo / Se NF-e Express ou Master, informe o link do backup." },
      { label: "Telefone/Contato/Disponibilidade", placeholder: "Informe: número do telefone, nome do responsável pelo chamado e melhor horário." },
      { label: "Observações", placeholder: "" }   
    ],
    Produtos: [
      { label: "Sistema", placeholder: "Informe qual o sistema está sendo utilizado." },
      { label: "Ambiente", placeholder: "Informe se o sistema encontra-se na maquina local ou em nuvem." },
      { label: "Descrição", placeholder: "Informe qual o erro ou divergência que ocorre." },
      { label: "Procedimentos Realizados", placeholder: "Informe todos os procedimentos realizados. " },
      { label: "Cliente ciente da demanda", placeholder: "Informe ao cliente que esta situação está sendo tratada e o retorno sobre a correção será enviado por e-mail." },
      { label: "Paliativo", placeholder: "Informe Sim ou Não, em caso de Sim, explique qual foi o paliativo aplicado." },
      { label: "Observações", placeholder: "" }   
    ],
    Analista_de_Sistema_KeePass: [
      { label: "Descrição", placeholder: "Informe qual o erro ou divergência que ocorre." },
      { label: "Procedimentos Realizados", placeholder: "Informe todos os procedimentos realizados. " },
      { label: "Observações", placeholder: "" }   
    ],
    CX: [
      { label: "Solicitação", placeholder: "Informe precisamente o que o cliente necessita." },
      { label: "Telefone/Contato/Disponibilidade", placeholder: "Informe: número do telefone, nome do responsável pelo chamado e melhor horário." },
      { label: "E-mail", placeholder: "Informe um endereço de e-mail válido." },
      { label: "Observações", placeholder: "" }
    ],
    Implantação_Onboarding: [
      { label: "Solicitação", placeholder: "Informe precisamente o que o cliente necessita." },
      { label: "Telefone/Contato/Disponibilidade", placeholder: "Informe: número do telefone, nome do responsável pelo chamado e melhor horário." },
      { label: "E-mail", placeholder: "Informe um endereço de e-mail válido." },
      { label: "Observações", placeholder: "" }
    ],
    Comercial: [
      { label: "Solicitação", placeholder: "Informe precisamente o que o cliente necessita." },
      { label: "Telefone/Contato/Disponibilidade", placeholder: "Informe: número do telefone, nome do responsável pelo chamado e melhor horário." },
      { label: "E-mail", placeholder: "Informe um endereço de e-mail válido." },
      { label: "Observações", placeholder: "" }
    ]
  }
};

// Função auxiliar para normalizar nomes (substitui espaços e barras)
function normalizarNome(nome) {
  return nome.replace(/[\/ ]/g, '_');
}

// Função para mostrar a janela selecionada
function mostrarJanela(linha) {
  // Oculta todas as janelas
  document.getElementById("seletorJanela").style.display = "none";
  document.getElementById("janelaAlpha").style.display = "none";
  document.getElementById("janelaFiscal").style.display = "none";
  document.getElementById("janelaFolha").style.display = "none";
  document.getElementById("janelaIaaS").style.display = "none";
  document.getElementById("janelaMensagensAutomáticas").style.display = "none";
  document.getElementById("janelaTermos").style.display = "none";

  // Mapeia os nomes em minúsculo para os IDs corretos
  const janelas = {
    'alpha': 'janelaAlpha',
    'fiscal': 'janelaFiscal',
    'folha': 'janelaFolha',
    'iaas': 'janelaIaaS',
    'mensagensautomáticas': 'janelaMensagensAutomáticas',
    'termos': 'janelaTermos'
  };

   const janelaId = janelas[linha.toLowerCase()];
  
  if (janelaId) {
    // Armazena a última janela acessada (exceto se for a de mensagens ou termos)
    if (janelaId !== 'janelaMensagensAutomáticas' && janelaId !== 'janelaTermos') {
      ultimaJanelaAcessada = janelaId;
    }
    
    document.getElementById(janelaId).style.display = "flex";
    
    // Mostra ou esconde o botão do modal e configura os botões visíveis
    const btnModal = document.getElementById('btnOpenModal');
    const modal = document.getElementById('modalImportExport');
    
    if (janelaId === 'janelaMensagensAutomáticas') {
      btnModal.style.display = 'block';
      // Mostrar apenas botões relacionados a mensagens
      document.getElementById('btnImport').style.display = 'block';
      document.getElementById('btnExport').style.display = 'block';
      document.getElementById('btnDeleteAll').style.display = 'block';
      carregarMensagensSalvas();
    } else if (janelaId === 'janelaTermos') {
      btnModal.style.display = 'none'; // Esconde o botão de import/export para termos
      carregarTermos();
    } else {
      btnModal.style.display = 'none';
      // Fecha o modal se estiver aberto
      modal.classList.remove('show');
    }
  } else {
    console.error("Janela não encontrada:", linha);
  }
}

// Função para voltar para a janela de seleção
function voltarParaSelecao() {
  // Verifica se estamos na janela de mensagens/termos e há uma última janela armazenada
  if ((document.getElementById("janelaMensagensAutomáticas").style.display === "flex" || 
       document.getElementById("janelaTermos").style.display === "flex") && 
      ultimaJanelaAcessada) {
    // Volta para a última janela acessada
    document.getElementById("janelaMensagensAutomáticas").style.display = "none";
    document.getElementById("janelaTermos").style.display = "none";
    document.getElementById(ultimaJanelaAcessada).style.display = "flex";
    // Esconde o botão do modal
    document.getElementById('btnOpenModal').style.display = 'none';
    // Fecha o modal se estiver aberto
    document.getElementById('modalImportExport').classList.remove('show');
  } else {
    // Comportamento padrão: volta para a seleção
    document.getElementById("janelaAlpha").style.display = "none";
    document.getElementById("janelaFiscal").style.display = "none";
    document.getElementById("janelaFolha").style.display = "none";
    document.getElementById("janelaIaaS").style.display = "none";
    document.getElementById("janelaMensagensAutomáticas").style.display = "none";
    document.getElementById("janelaTermos").style.display = "none";
    document.getElementById("seletorJanela").style.display = "flex";
    // Esconde o botão do modal
    document.getElementById('btnOpenModal').style.display = 'none';
   // Fecha o modal se estiver aberto
    document.getElementById('modalImportExport').classList.remove('show');
  }
}

// Função para renderizar os campos com base na seleção
function renderCampos(janela) {
  const tipoSelect = document.getElementById("inboxDestino" + janela);
  const tipo = tipoSelect.value;
  const tipoNormalizado = normalizarNome(tipo);
  const form = document.getElementById("camposChamado" + janela);
  const acoes = document.querySelector(`#janela${janela} .acoes`);
  const advertencia1 = document.getElementById(`advertencia1Produtos${janela}`);
  const advertencia2 = document.getElementById(`advertencia2Analista_de_Sistema_KeePass${janela}`);

  // Mostrar/ocultar advertência baseado na inbox selecionada
  if (advertencia1) {
    advertencia1.style.display = (tipo === "Produtos") ? "block" : "none";
  }

  if (advertencia2) {
    advertencia2.style.display = (tipo === "Analista_de_Sistema_KeePass") ? "block" : "none";
  }

  // Salva conteúdo atual antes de limpar
  const tipoAnterior = tipoSelect.getAttribute("data-anterior");
  const conteudoAtual = {};
  
  if (tipoAnterior && window.localStorageCache[janela]) {
    const editores = form.querySelectorAll(".editor");
    editores.forEach(grupo => {
      const label = grupo.querySelector("label").textContent;
      const editor = grupo.querySelector(".editor");
      if (editor) {
        conteudoAtual[label] = editor.innerHTML;
      }
    });
    
    // Só salva se realmente houve mudança de inbox
    if (tipoAnterior !== tipo) {
      window.localStorageCache[janela][tipoAnterior] = conteudoAtual;
    }
  }

  // Verifica se há campos em comum entre a inbox anterior e a nova
  if (tipoAnterior && tipoAnterior !== tipo && tipoAnterior !== "" && tipo !== "") {
    const camposComuns = getCamposComuns(janela, normalizarNome(tipoAnterior), tipoNormalizado);
    
    if (camposComuns.length > 0) {
      // Pergunta ao usuário se deseja transportar os dados
      if (confirm(`Deseja transportar as informações dos campos em comum da inbox "${tipoAnterior}" para "${tipo}"?`)) {
        // Se sim, mantemos os valores dos campos comuns
        if (!window.localStorageCache[janela]) window.localStorageCache[janela] = {};
        if (!window.localStorageCache[janela][tipo]) window.localStorageCache[janela][tipo] = {};
        
        camposComuns.forEach(campo => {
          if (conteudoAtual[campo.label]) {
            const labelDestino = campo.labelDestino || campo.label;
            window.localStorageCache[janela][tipo][labelDestino] = conteudoAtual[campo.label];
          }
        });
      }
    }
  }

  tipoSelect.setAttribute("data-anterior", tipo);
  form.innerHTML = "";

  const camposDoInbox = configCampos[janela]?.[tipoNormalizado] || [];

  if (camposDoInbox.length > 0) {
    acoes.style.display = "flex";
    const camposSalvos = (window.localStorageCache[janela] && window.localStorageCache[janela][tipo]) || {};

    camposDoInbox.forEach(({ label, placeholder }) => {
      // CAMPOS COM RADIO BUTTONS
      if (["Ocorre em qualquer base", "Ambiente", "Máquina(s)"].includes(label)) {
        const grupo = document.createElement("div");
        grupo.className = "form-group radio-group";

        const lblContainer = document.createElement("div");
        lblContainer.className = "label-com-opcoes";
        lblContainer.style.display = "flex";
        lblContainer.style.alignItems = "center";
        lblContainer.style.gap = "10px";
        lblContainer.style.marginBottom = "8px";

        const lbl = document.createElement("label");
        lbl.textContent = label;
        lbl.style.marginTop = "0";

        lblContainer.appendChild(lbl);

        let opcoes = [];
        if (label === "Ocorre em qualquer base") {
          opcoes = ["Sim", "Não"];
        } else if (label === "Ambiente") {
          opcoes = ["Local", "Cloud"];
        } else if (label === "Máquina(s)") {
          opcoes = ["Servidor", "Estação", "Ambos"];
        }

        opcoes.forEach(opcao => {
          const radioId = `radio-${janela}-${label.replace(/\s/g, '-')}-${opcao}`;
          
          const radioContainer = document.createElement("div");
          radioContainer.style.display = "flex";
          radioContainer.style.alignItems = "center";
          radioContainer.style.gap = "4px";

          const radio = document.createElement("input");
          radio.type = "radio";
          radio.id = radioId;
          radio.name = `radio-group-${janela}-${label.replace(/\s/g, '-')}`;
          radio.value = opcao;
          radio.onclick = function() {
            const editor = grupo.querySelector(".editor");
            if (editor) {
              if (label === "Ocorre em qualquer base") {
                editor.innerHTML = opcao === "Sim" 
                  ? "Sim: O problema ocorre em qualquer base." 
                  : "Não: Para simular o problema é necessário a base do cliente.";
              } else {
                editor.innerHTML = opcao;
              }
              
              // Remove o placeholder e atualiza o estado
              editor.classList.remove("empty");
              contarCaracteres(editor);
              
              // Salva no localStorage
              if (!window.localStorageCache[janela]) window.localStorageCache[janela] = {};
              if (!window.localStorageCache[janela][tipo]) window.localStorageCache[janela][tipo] = {};
              window.localStorageCache[janela][tipo][label] = editor.innerHTML;
              localStorage.setItem("chamadosCache", JSON.stringify(window.localStorageCache));
            }
          };

          const radioLabel = document.createElement("label");
          radioLabel.htmlFor = radioId;
          radioLabel.textContent = opcao;
          radioLabel.style.fontSize = "13px";
          radioLabel.style.marginTop = "0";

          radioContainer.appendChild(radio);
          radioContainer.appendChild(radioLabel);
          lblContainer.appendChild(radioContainer);
        });

        const editor = document.createElement("div");
        editor.className = "editor";
        editor.contentEditable = "false";
        editor.classList.add("input-readonly");
        editor.setAttribute("data-placeholder", placeholder);
        editor.setAttribute("oninput", "togglePlaceholder(this);contarCaracteres(this)");

        const contador = document.createElement("div");
        contador.className = "contador";
        contador.textContent = `${editor.textContent.length} caracteres`;

        // Verifica se há valor salvo para este campo
        if (camposSalvos[label]) {
          editor.innerHTML = camposSalvos[label];
          editor.classList.remove("empty");
          
          // Marca o radio button correspondente
          const opcaoSelecionada = opcoes.find(opcao => 
            camposSalvos[label].includes(opcao)
          );
          if (opcaoSelecionada) {
            const radioId = `radio-${janela}-${label.replace(/\s/g, '-')}-${opcaoSelecionada}`;
            const radio = document.getElementById(radioId);
            if (radio) radio.checked = true;
          }
        } else {
          editor.classList.add("empty");
        }

        grupo.appendChild(lblContainer);
        grupo.appendChild(editor);
        grupo.appendChild(contador);
        form.appendChild(grupo);
        
        return; // Pula para o próximo campo
      }

      // CAMPOS NORMAIS (SEM RADIO BUTTONS)
      const grupo = document.createElement("div");
      grupo.className = "form-group";

      const toolbar = document.createElement("div");
      toolbar.className = "toolbar";
      toolbar.innerHTML = `
        <button type="button" title="Negrito" onclick="formatar('bold')"><i class="fa-solid fa-bold"></i></button>
        <button type="button" title="Itálico" onclick="formatar('italic')"><i class="fa-solid fa-italic"></i></button>
        <button type="button" title="Sublinhado" onclick="formatar('underline')"><i class="fa-solid fa-underline"></i></button>
        <button type="button" title="Lista" onclick="formatar('insertUnorderedList')"><i class="fa-solid fa-list-ul"></i></button>
        <button type="button" title="Inserir link" onclick="inserirLink()"><i class="fa-solid fa-link"></i></button>
        <div id="toolbar"></div>
        <div id="linkInputContainer" style="display: none;">
          <div style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; padding: 30px; border: 3px solid #131a88; border-radius: 6px; box-shadow: 0 0 10px rgba(0,0,0,0.2); z-index: 1000; text-align: center;">
            <input type="text" id="linkInput" placeholder="Digite a URL do link" style="font-size: 10px; width: 250px; margin-bottom: 5px; border: 2px solid #131a88; padding: 5px 3px; color: #0044ff; font-size: 10px; font-style: italic;" /><br />
            <button onclick="confirmarLink()">OK</button>
            <button onclick="cancelarLink()">Cancelar</button>
          </div>
        </div>
        <select class="font-size-select" onchange="alterarFontePorTamanho(this.value)" title="Tamanho da fonte">
          <option value="">Aa</option>
          <option value="1">8px</option>
          <option value="2">9px</option>
          <option value="3">10px</option>
          <option value="4">11px</option>
          <option value="5">12px</option>
          <option value="6">13px</option>
          <option value="7">14px</option>   
        </select>
      `;

      const lbl = document.createElement("label");
      lbl.textContent = label;

      const editor = document.createElement("div");
      editor.className = "editor";
      editor.contentEditable = "true";
      editor.setAttribute("data-placeholder", placeholder);
      editor.setAttribute("oninput", "togglePlaceholder(this);contarCaracteres(this)");
      editor.addEventListener('paste', handlePaste);

      const contador = document.createElement("div");
      contador.className = "contador";
      contador.textContent = `${editor.textContent.length} caracteres`;

      if (camposSalvos[label]) {
        editor.innerHTML = camposSalvos[label];
        togglePlaceholder(editor);
      } else {
        editor.classList.add("empty");
      }

      grupo.appendChild(lbl);
      grupo.appendChild(toolbar);
      grupo.appendChild(editor);
      grupo.appendChild(contador);
      form.appendChild(grupo);
    });
  } else {
    acoes.style.display = "none";
    form.innerHTML = `<p class="sem-campos">Nenhum campo definido para <strong>${tipo}</strong></p>`;
  }

  // Atualiza o localStorage
  localStorage.setItem("chamadosCache", JSON.stringify(window.localStorageCache));
}

// Funções auxiliares para os editores
function togglePlaceholder(el) {
  el.classList.toggle("empty", el.textContent.trim() === "");
}

function contarCaracteres(el) {
  const contador = el.nextElementSibling;
  contador.textContent = `${el.textContent.length} caracteres`;

  const janela = el.closest('.janela').id.replace('janela', '');
  const tipo = document.getElementById("inboxDestino" + janela).value;
  const label = el.previousElementSibling.previousElementSibling.textContent;

  // Inicializa o cache se necessário
  if (!window.localStorageCache) window.localStorageCache = {};
  if (!window.localStorageCache[janela]) window.localStorageCache[janela] = {};
  if (!window.localStorageCache[janela][tipo]) window.localStorageCache[janela][tipo] = {};

  // Salva o conteúdo do campo específico
  window.localStorageCache[janela][tipo][label] = el.innerHTML;

  // Atualiza no localStorage
  localStorage.setItem("chamadosCache", JSON.stringify(window.localStorageCache));
}

function formatar(cmd) {
  document.execCommand(cmd, false, null);
}

function alterarFontePorTamanho(valor) {
  if (!valor) return;

  document.execCommand("fontSize", false, valor);

  const sizeMap = {
    1: "10px",
    2: "13px",
    3: "16px",
    4: "18px",
    5: "24px",
    6: "32px",
    7: "48px"
  };

  const editor = document.activeElement.closest(".editor");
  if (!editor) return;

  const fontElements = editor.querySelectorAll("font[size]");
  fontElements.forEach(el => {
    const size = el.getAttribute("size");
    el.removeAttribute("size");
    el.style.fontSize = sizeMap[size] || "16px";
  });
}

function removePlaceholder(editor) {
  editor.classList.remove("empty");
}

function insertPlainTextAtCursor(text) {
  const selection = window.getSelection();
  if (!selection.rangeCount) return;

  const range = selection.getRangeAt(0);
  range.deleteContents();

  const textNode = document.createTextNode(text);
  range.insertNode(textNode);

  range.setStartAfter(textNode);
  range.setEndAfter(textNode);
  selection.removeAllRanges();
  selection.addRange(range);
}

function handlePaste(e) {
  e.preventDefault();
  const text = (e.clipboardData || window.clipboardData).getData('text/plain');
  document.execCommand('insertText', false, text);
  removePlaceholder(e.target);
}

function copiarCampos(janela) {
  const form = document.getElementById("camposChamado" + janela);
  const inputs = form.querySelectorAll(".form-group");
  let html = "";

  inputs.forEach(grupo => {
    const label = grupo.querySelector("label")?.textContent?.split(" —")[0] || "";
    const editor = grupo.querySelector(".editor");

    if (!label || !editor) return;

    let conteudo = editor.innerHTML.trim();
    conteudo = conteudo.replace(/<span[^>]*><\/span>/g, '');

    const temConteudo = conteudo !== "" &&
                        conteudo !== "<br>" &&
                        (editor.textContent.trim() !== "" || editor.querySelector("img"));

    if (temConteudo) {
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = conteudo;
      html += `<strong>${label}:</strong> ${tempDiv.innerHTML}<br><br>`;
    }
  });

  const toast = document.querySelector(`#janela${janela} .toast`);

  if (window.electronAPI && html.trim() !== "") {
    window.electronAPI.copyHTML(html);
    toast.textContent = "Conteúdo copiado com formatação!";
  } else {
    const tempTextArea = document.createElement("textarea");
    tempTextArea.value = html;
    document.body.appendChild(tempTextArea);
    tempTextArea.select();
    document.execCommand("copy");
    document.body.removeChild(tempTextArea);
    toast.textContent = "Copiado para a área de transferência!";
  }

  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2000);
}

function limparCampos(janela) {
  const form = document.getElementById("camposChamado" + janela);
  const tipo = document.getElementById("inboxDestino" + janela).value;
  const inputs = form.querySelectorAll(".editor");

  const todosVazios = Array.from(inputs).every(input => input.innerHTML.trim() === "");
  if (todosVazios && ultimoEstadoCampos && ultimoEstadoCampos.length > 0) {
    const restaurar = confirm("Os campos já estão vazios. Deseja restaurar as informações excluídas?");
    if (restaurar) {
      restaurarCampos(ultimoEstadoCampos);
      return;
    }
  }

  if (!confirm("Tem certeza que deseja limpar todos os campos?")) return;

  ultimoEstadoCampos = [];

  inputs.forEach(input => {
    ultimoEstadoCampos.push({
      elemento: input,
      conteudo: input.innerHTML,
      contador: input.nextElementSibling?.textContent || ""
    });
    input.innerHTML = "";
    input.classList.add("empty");
    const contador = input.nextElementSibling;
    if (contador) contador.textContent = "0 caracteres";
  });
} // Fechamento da função limparCampos

function restaurarCampos(estado) {
  estado.forEach(item => {
    if (!item.elemento) return;

    if (item.elemento instanceof HTMLInputElement) {
      item.elemento.value = item.conteudo;
    } else {
      item.elemento.innerHTML = item.conteudo;
      item.elemento.classList.remove("empty");
      if (item.elemento.nextElementSibling && item.contador) {
        item.elemento.nextElementSibling.textContent = item.contador;
      }

      // Reaplica estado dos campos especiais
      const label = item.elemento.previousElementSibling?.textContent || "";

      // Campo "Paliativo"
      if (label.includes("Paliativo")) {
        const janela = item.elemento.closest(".janela")?.id.replace("janela", "") || "";
        const radios = document.getElementsByName(`paliativo-${janela}`);
        if (item.conteudo === "Não") {
          radios.forEach(r => { if (r.value === "Não") r.checked = true; });
          item.elemento.contentEditable = "false";
          item.elemento.classList.add("input-readonly");
        } else {
          radios.forEach(r => { if (r.value === "Sim") r.checked = true; });
          item.elemento.contentEditable = "true";
          item.elemento.classList.remove("input-readonly");
        }
      }

      // Campo "Ocorre em qualquer base"
      if (label.includes("Ocorre em qualquer base")) {
        const janela = item.elemento.closest(".janela")?.id.replace("janela", "") || "";
        const radios = document.getElementsByName(`base-${janela}`);
        if (item.conteudo.startsWith("Sim")) {
          radios.forEach(r => { if (r.value === "Sim") r.checked = true; });
        } else {
          radios.forEach(r => { if (r.value === "Não") r.checked = true; });
        }
        item.elemento.contentEditable = "false";
        item.elemento.classList.add("input-readonly");
      }
    }
  });
}

// Função para abrir o modal de anexos
function abrirModalAnexos(janela) {
  janelaAtiva = janela;
  document.getElementById('modalAnexosOverlay').classList.add('show');
  document.getElementById('modalAnexos').classList.add('show');
  atualizarPreviewAnexos();
}

// Função para adicionar arquivos
function adicionarAnexos(files) {
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    anexos.push(file);
  }
  atualizarPreviewAnexos();
}

// Função para remover um anexo
function removerAnexo(index) {
  if (index >= 0 && index < anexos.length) {
    const removido = anexos.splice(index, 1)[0];
    anexosRemovidos.push(removido); // Salva no histórico
    atualizarPreviewAnexos();
  }
}

function desfazerRemocaoAnexo() {
  if (anexosRemovidos.length > 0) {
    const restaurado = anexosRemovidos.pop();
    anexos.push(restaurado);
    atualizarPreviewAnexos();
  }
}


// Função para atualizar a visualização dos anexos
function atualizarPreviewAnexos() {
  const preview = document.getElementById('anexosPreview');
  preview.innerHTML = '';

if (anexos.length === 0) {
  preview.innerHTML = '<p style="font-size: 13px; font-weight: bold; text-left: center; color: #131a88;">Cole os Prints/Chat ISL aqui....</p>';

  const btnZip = document.getElementById('btnGerarZip');

  if (anexosBackupAntesZip.length > 0) {
    btnZip.disabled = false;
    btnZip.textContent = "Restaurar Anteriores";
  } else {
    btnZip.disabled = true;
    btnZip.textContent = "Gerar ZIP";
  }

  return;
}

  const btnZip = document.getElementById('btnGerarZip');
btnZip.disabled = false;
btnZip.textContent = "Gerar ZIP";


  anexos.forEach((file, index) => {
    const item = document.createElement('div');
    item.className = 'anexo-item';

    const info = document.createElement('div');
    info.className = 'anexo-info';

    // Nome do arquivo
    const nome = document.createElement('div');
    nome.className = 'anexo-nome';
    nome.textContent = file.name;

    // Tamanho do arquivo
    const tamanho = document.createElement('div');
    tamanho.className = 'anexo-tamanho';
    tamanho.textContent = formatarTamanhoArquivo(file.size);

    // Pré-visualização de imagem
    if (file.type.startsWith('image/')) {
      const imagem = document.createElement('img');
      imagem.className = 'anexo-miniatura';
      imagem.style.maxWidth = '95px';
      imagem.style.maxHeight = '95px';
      imagem.style.cursor = 'pointer';
      imagem.style.transition = 'all 0.3s ease';
      imagem.dataset.expandida = 'false';

      const imagemContainer = document.createElement('div');
      imagemContainer.className = 'imagem-container';
      imagemContainer.style.position = 'relative';
      imagemContainer.style.display = 'inline-block';
      imagemContainer.style.overflow = 'visible';

      imagemContainer.appendChild(imagem);

      const reader = new FileReader();
      reader.onload = function (e) {
        imagem.src = e.target.result;

        let imagemClonada = null;
        let overlay = null;
        let zoom = 1;
        let posX = 0;
        let posY = 0;
        let isDragging = false;
        let startX, startY;

        const fecharImagemExpandida = () => {
          if (imagemClonada && imagemClonada.parentNode) {
            imagemClonada.remove();
            imagemClonada = null;
          }
          if (overlay && overlay.parentNode) {
            overlay.remove();
            overlay = null;
          }
          document.removeEventListener('keydown', escListener);
          imagem.dataset.expandida = 'false';
          zoom = 1;
          posX = 0;
          posY = 0;
        };

        const escListener = (event) => {
          if (event.key === 'Escape') {
            fecharImagemExpandida();
          }
        };

        const atualizarTransform = () => {
          imagemClonada.style.transform = `translate(${posX}px, ${posY}px) translate(-50%, -50%) scale(${zoom})`;
        };

        imagem.addEventListener('dblclick', () => {
          const expandida = imagem.dataset.expandida === 'true';
          if (!expandida) {
            // Criar overlay
            overlay = document.createElement('div');
            overlay.className = 'overlay-imagem-expandida';
            overlay.style.position = 'fixed';
            overlay.style.top = '0';
            overlay.style.left = '0';
            overlay.style.width = '100vw';
            overlay.style.height = '100vh';
            overlay.style.backgroundColor = 'rgba(0,0,0,0.8)';
            overlay.style.zIndex = '99998';
            overlay.style.cursor = 'zoom-out';
            overlay.addEventListener('click', fecharImagemExpandida);
            document.body.appendChild(overlay);

            // Criar imagem clonada
            imagemClonada = imagem.cloneNode();
            imagemClonada.className = 'imagem-clonada-expandida';
            imagemClonada.style.position = 'fixed';
            imagemClonada.style.top = '50%';
            imagemClonada.style.left = '50%';
            imagemClonada.style.transform = `translate(${posX}px, ${posY}px) translate(-50%, -50%) scale(${zoom})`;
            imagemClonada.style.zIndex = '99999';
            imagemClonada.style.maxWidth = '90%';
            imagemClonada.style.maxHeight = '90%';
            imagemClonada.style.width = 'auto';
            imagemClonada.style.height = 'auto';
            imagemClonada.style.boxShadow = '0 0 30px rgba(0,0,0,0.8)';
            imagemClonada.style.cursor = 'grab';
            imagemClonada.style.transition = 'transform 0.2s ease';
            imagemClonada.dataset.expandida = 'true';

            // Zoom com Ctrl + Scroll
            imagemClonada.addEventListener('wheel', (event) => {
              if (event.ctrlKey) {
                event.preventDefault();
                const delta = event.deltaY > 0 ? -0.1 : 0.1;
                zoom = Math.max(0.1, Math.min(zoom + delta, 10));
                atualizarTransform();
              }
            });

            // Arrastar imagem
            imagemClonada.addEventListener('mousedown', (event) => {
              if (event.button === 0) {
                event.preventDefault();
                isDragging = true;
                startX = event.clientX - posX;
                startY = event.clientY - posY;
                imagemClonada.style.cursor = 'grabbing';
              }
            });

            document.addEventListener('mouseup', () => {
              isDragging = false;
              if (imagemClonada) imagemClonada.style.cursor = 'grab';
            });

            document.addEventListener('mousemove', (event) => {
              if (!isDragging) return;
              posX = event.clientX - startX;
              posY = event.clientY - startY;
              atualizarTransform();
            });

            // Fechar ao clicar na imagem expandida
            imagemClonada.addEventListener('dblclick', fecharImagemExpandida);

            document.body.appendChild(imagemClonada);
            imagem.dataset.expandida = 'true';

            document.addEventListener('keydown', escListener);
          }
        });
      };

      reader.readAsDataURL(file);
      info.appendChild(imagemContainer);
    }

    info.appendChild(nome);
    info.appendChild(tamanho);

    const acoes = document.createElement('div');
    acoes.className = 'anexo-acoes';

    const remover = document.createElement('button');
    remover.className = 'anexo-remover';
    remover.innerHTML = '<i class="far fa-trash-alt"></i>';
    remover.onclick = () => removerAnexo(index);

    acoes.appendChild(remover);

    item.appendChild(info);
    item.appendChild(acoes);

    preview.appendChild(item);
  });
}


// Função para fechar o modal de anexos (atualizada)
function fecharModalAnexos() {
  // Remove qualquer imagem expandida e botões de zoom que possam estar abertos
  const imagemExpandida = document.querySelector('.imagem-clonada-expandida');
  if (imagemExpandida) {
    imagemExpandida.remove();
  }
  
  const overlay = document.querySelector('.overlay-imagem-expandida');
  if (overlay) {
    overlay.remove();
  }
  
  const botaoZoomContainer = document.querySelector('.botao-zoom-container');
  if (botaoZoomContainer) {
    botaoZoomContainer.remove();
  }
  
  document.getElementById('modalAnexosOverlay').classList.remove('show');
  document.getElementById('modalAnexos').classList.remove('show');
}

// Função para formatar o tamanho do arquivo
function formatarTamanhoArquivo(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
// Função para gerar arquivo ZIP com os anexos
async function gerarZip() {
  if (anexos.length === 0) {
    // Se não houver anexos, restaura o backup (caso exista)
    if (anexosBackupAntesZip.length > 0) {
      anexos = [...anexosBackupAntesZip]; // Restaura
      atualizarPreviewAnexos();

      // Feedback visual (opcional)
      const toast = document.querySelector(`#janela${janelaAtiva} .toast`);
      toast.textContent = "Anexos restaurados após limpeza.";
      toast.classList.add("show");
      setTimeout(() => toast.classList.remove("show"), 2000);
    }
    return;
  }

  // Backup antes da limpeza
  anexosBackupAntesZip = [...anexos];

  const zip = new JSZip();
  const folder = zip.folder("anexos");

  // Adiciona cada arquivo ao ZIP
  for (const file of anexos) {
    const fileData = await readFileAsArrayBuffer(file);
    folder.file(file.name, fileData);
  }

  // Gera o arquivo ZIP
  const content = await zip.generateAsync({ type: "blob" });

  // Obtém o tipo de chamado para nomear o arquivo
  const tipoSelect = document.getElementById("inboxDestino" + janelaAtiva);
  const tipo = tipoSelect.value || 'sem_tipo';
  const nomeArquivo = `(${janelaAtiva}_${tipo}).zip.zip`;

  // Salva o arquivo ZIP
  saveAs(content, nomeArquivo);

  // Limpa os anexos após gerar o ZIP
  anexos = [];
  atualizarPreviewAnexos();

  // Fecha o modal de anexos
  fecharModalAnexos();

  // Feedback para o usuário
  const toast = document.querySelector(`#janela${janelaAtiva} .toast`);
  toast.textContent = "Arquivo zipado com sucesso!";
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2000);
}

// Função auxiliar para ler arquivo como ArrayBuffer
function readFileAsArrayBuffer(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

// Evento para colar prints da área de transferência
// Função para gerar nome legível com data/hora
function gerarTimestampLegivel() {
  const agora = new Date();

  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  const horas = String(agora.getHours()).padStart(2, '0');
  const minutos = String(agora.getMinutes()).padStart(2, '0');
  const segundos = String(agora.getSeconds()).padStart(2, '0');

  return `${ano}-${mes}-${dia}_${horas}-${minutos}-${segundos}`;
}

// Evento para colar prints da área de transferência (imagem ou texto)
document.addEventListener('paste', function (event) {
  const modalAberto = document.getElementById('modalAnexosOverlay').classList.contains('show');
  if (!modalAberto) return;

  const items = event.clipboardData && event.clipboardData.items;
  if (!items) return;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];

    // Se for imagem
    if (item.type.indexOf("image") !== -1) {
      const blob = item.getAsFile();
      if (blob) {
        const nomeData = gerarTimestampLegivel();
        const fileName = `screenshot_${nomeData}.png`;
        const file = new File([blob], fileName, { type: blob.type });

        anexos.push(file);
        atualizarPreviewAnexos();
      }
    }

    // Se for texto
    else if (item.kind === 'string' && item.type === 'text/plain') {
      item.getAsString(function (text) {
        if (text.trim() !== '') {
          const nomeData = gerarTimestampLegivel();
          const fileName = `Chat_ISL_${nomeData}.txt`;
          const blob = new Blob([text], { type: 'text/plain' });
          const file = new File([blob], fileName, { type: 'text/plain' });

          anexos.push(file);
          atualizarPreviewAnexos();
        }
      });
    }
  }
});

// Configuração do modal de anexos
document.addEventListener('DOMContentLoaded', function() {
  // Elementos do modal de anexos
  const modalAnexos = document.getElementById('modalAnexos');
  const modalAnexosClose = document.getElementById('modalAnexosClose');
  const modalAnexosOverlay = document.getElementById('modalAnexosOverlay');
  const anexosUploadArea = document.getElementById('anexosUploadArea');
  const fileAnexos = document.getElementById('fileAnexos');
  const btnGerarZip = document.getElementById('btnGerarZip');

  // Fechar modal ao clicar no botão de fechar ou no overlay
  modalAnexosClose.addEventListener('click', fecharModalAnexos);
  modalAnexosOverlay.addEventListener('click', fecharModalAnexos);

  // Impedir que o clique dentro do modal feche
  modalAnexos.addEventListener('click', function(e) {
    e.stopPropagation();
  });

  // Abrir seletor de arquivos ao clicar na área de upload
  anexosUploadArea.addEventListener('click', function() {
    fileAnexos.click();
  });

  // Lidar com a seleção de arquivos
  fileAnexos.addEventListener('change', function(e) {
    if (e.target.files.length > 0) {
      adicionarAnexos(e.target.files);
      fileAnexos.value = ''; // Limpa o input para permitir nova seleção
    }
  });

  // Lidar com drag and drop
  anexosUploadArea.addEventListener('dragover', function(e) {
    e.preventDefault();
    e.stopPropagation();
    this.style.borderColor = '#131a88';
    this.style.backgroundColor = '#f8f9ff';
  });

  anexosUploadArea.addEventListener('dragleave', function(e) {
    e.preventDefault();
    e.stopPropagation();
    this.style.borderColor = '#ccc';
    this.style.backgroundColor = '';
  });

  anexosUploadArea.addEventListener('drop', function(e) {
    e.preventDefault();
    e.stopPropagation();
    this.style.borderColor = '#ccc';
    this.style.backgroundColor = '';
    
    if (e.dataTransfer.files.length > 0) {
      adicionarAnexos(e.dataTransfer.files);
    }
  });

  // Botão para gerar ZIP
  btnGerarZip.addEventListener('click', gerarZip);


// <-- Adicione o Ctrl + Z aqui:
  document.addEventListener('keydown', function(e) {
    const modalAberto = document.getElementById('modalAnexosOverlay').classList.contains('show');
    if (modalAberto && e.ctrlKey && e.key === 'z') {
      e.preventDefault();
      desfazerRemocaoAnexo();
    }
  });

});
const modalAnexos = document.getElementById('modalAnexos');
const pasteCatcher = document.getElementById('pasteCatcher');

modalAnexos.addEventListener('contextmenu', () => {
  pasteCatcher.focus(); // Ativa as opções do menu de contexto
});


 // Funções para correção de texto
async function verificarErrosComFeedback(janela) {
  const btn = document.getElementById(`btnCorrigir${janela}`);
  const iconeOriginal = btn.innerHTML;

  // Mostra "Corrigindo..." com ícone animado
  btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Corrigindo...`;
  btn.disabled = true;

  const campos = document.querySelectorAll(`#camposChamado${janela} .editor`);

  for (const campo of campos) {
    const textoOriginal = campo.innerText.trim();
    if (!textoOriginal) continue;

    try {
      const textoReformulado = await corrigirTextoCompleto(textoOriginal);
      campo.innerHTML = textoReformulado; // substitui texto

      contarCaracteres(campo);
      togglePlaceholder(campo);
    } catch (erro) {
      console.error("Erro na reformulação:", erro);
      alert("Erro ao corrigir o texto. Tente novamente.");
    }
  }

  // Restaura o botão original
  btn.innerHTML = iconeOriginal;
  btn.disabled = false;
}

function prepararTextoParaCorrecao(texto) {
  texto = texto.trim();

  // Garante letra maiúscula no início
  texto = texto.charAt(0).toUpperCase() + texto.slice(1);

  // Garante que termina com pontuação
  if (!/[.!?]$/.test(texto)) {
    texto += ".";
  }

  return texto;
}

async function corrigirComLanguageTool(texto) {
  const response = await fetch("https://api.languagetool.org/v2/check", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: new URLSearchParams({
      text: texto,
      language: "pt-BR"
    })
  });

  const data = await response.json();

  if (!data.matches || data.matches.length === 0) return texto;

  let textoCorrigido = texto;
  let offset = 0;

  for (const match of data.matches) {
    const sugestao = match.replacements?.[0]?.value;
    if (!sugestao) continue;

    const inicio = match.offset + offset;
    const fim = inicio + match.length;
    textoCorrigido = textoCorrigido.slice(0, inicio) + sugestao + textoCorrigido.slice(fim);
    offset += sugestao.length - match.length;
  }

  return textoCorrigido;
}

function corrigirPluralBasico(texto) {
  return texto
    .replace(/\bfuncionario\b/g, "funcionários")
    .replace(/\bdia\b/g, "dias")
    .replace(/\bchega\b/g, "chegam")
    .replace(/\berro\b/g, "erros")
    .replace(/\bpessoa foi\b/g, "pessoas foram")
    .replace(/\bempresa estão\b/g, "empresas estão");
}

async function corrigirTextoCompleto(texto) {
  const preparado = prepararTextoParaCorrecao(texto);
  const comIA = await corrigirComLanguageTool(preparado);
  const final = corrigirPluralBasico(comIA);
  return final;
}


// ==============================================
// FUNÇÕES PARA A JANELA DE MENSAGENS AUTOMÁTICAS
// ==============================================

document.addEventListener('DOMContentLoaded', function () {
  function adicionarNovoCampoMensagem() {
    const titulo = document.getElementById("inputTitulo").value.trim();
    const conteudo = document.getElementById("inputConteudo").value.replace(/\n/g, '<br>').trim();

    if (!titulo || !conteudo) {
      alert("Por favor, preencha ambos os campos.");
      return;
    }

    const novaMensagem = {
      id: Date.now(),
      titulo: titulo,
      conteudo: conteudo,
      cor: '#131a88' // Cor padrão
    };

    mensagensSalvas.push(novaMensagem);
    salvarMensagens();
    carregarMensagensSalvas();

    document.getElementById("inputTitulo").value = "";
    document.getElementById("inputConteudo").value = "";
  }

  document.getElementById("btnAdicionarMensagem").onclick = adicionarNovoCampoMensagem;
  document.getElementById("filtroTempo").addEventListener("change", carregarMensagensSalvas);

  carregarMensagensSalvas();
});

function carregarMensagensSalvas() {
  try {
    const container = document.getElementById('listaMensagensSalvas');
    container.innerHTML = '';

    if (!mensagensSalvas || mensagensSalvas.length === 0) {
      container.innerHTML = '<p style="text-align: center; color: #666;">Nenhuma mensagem salva ainda.</p>';
      return;
    }

    const filtro = document.getElementById("filtroTempo")?.value || "recentes";
    const mensagensOrdenadas = mensagensSalvas.slice();

    if (filtro === "recentes") {
      mensagensOrdenadas.reverse(); // mais recentes primeiro
    }

    mensagensOrdenadas.forEach(msg => {
      const divMensagem = document.createElement('div');
      divMensagem.className = 'mensagem-salva';
      divMensagem.dataset.id = msg.id;
      divMensagem.id = `mensagem-${msg.id}`;
      divMensagem.tabIndex = 0;
      divMensagem.style.borderLeft = `8px solid ${msg.cor || '#131a88'}`;

      divMensagem.innerHTML = `
        <div class="titulo-mensagem">${escapeHtml(msg.titulo)}</div>
        <div class="conteudo-mensagem">${msg.conteudo}</div>
        <div class="acoes-mensagem">
          <button class="btn-copiar-msg" title="Copiar" onclick="copiarMensagem(${msg.id}, event)">
            <i class="fas fa-copy"></i>
          </button>
          <button class="btn-excluir-msg" title="Excluir" onclick="excluirMensagem(${msg.id}, event)">
            <i class="fas fa-trash"></i>
          </button>
          <button class="btn-editar-msg" title="Editar" onclick="editarMensagem(${msg.id})">
            <i class="fas fa-edit"></i>
          </button>
          <div style="position: relative;">
            <button class="btn-cor-msg" title="Alterar cor" onclick="abrirSeletorCor(${msg.id})">
              <i class="fas fa-palette"></i>
            </button>
            <input
              type="color"
              id="colorPicker-${msg.id}"
              style="position: fixed; top: 30%; left: 30%; transform: translate(-50%, -50%); opacity: 0; pointer-events: none;"
              onchange="alterarCorMensagem(${msg.id}, this.value)"
              value="${msg.cor || '#131a88'}"
            />
          </div>
        </div>
      `;

      container.appendChild(divMensagem);
    });
  } catch (error) {
    console.error("Erro ao carregar mensagens:", error);
  }
}

function escapeHtml(unsafe) {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function copiarMensagem(id) {
  const mensagem = mensagensSalvas.find(msg => msg.id === id);
  if (!mensagem) return;

  const textoParaCopiar = mensagem.conteudo.replace(/<br\s*\/?>/gi, '\n');

  navigator.clipboard.writeText(textoParaCopiar)
    .then(() => {
      const toast = document.getElementById('toastMensagens');
      toast.textContent = `"${mensagem.titulo}" copiado com sucesso!`;
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 2000);
    });
}

function excluirMensagem(id) {
  const index = mensagensSalvas.findIndex(msg => msg.id === id);
  if (index === -1) return;

  const mensagem = mensagensSalvas[index];

  if (confirm(`Tem certeza que deseja excluir a mensagem "${mensagem.titulo}"?`)) {
    mensagensSalvas.splice(index, 1);
    salvarMensagens();

    const container = document.getElementById('listaMensagensSalvas');
    const mensagemElement = document.querySelector(`.mensagem-salva[data-id="${id}"]`);

    if (mensagemElement) {
      mensagemElement.classList.add('removendo');
      setTimeout(() => {
        mensagemElement.remove();
        if (mensagensSalvas.length === 0) {
          container.innerHTML = '<p>Nenhuma mensagem salva ainda.</p>';
        }
      }, 400);
    }

    const toast = document.getElementById('toastMensagens');
    toast.textContent = `"${mensagem.titulo}" excluído com sucesso!`;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2000);
  }
}

function salvarMensagens() {
  try {
    localStorage.setItem('mensagensAutomaticas', JSON.stringify(mensagensSalvas));
    return true;
  } catch (error) {
    console.error("Erro ao salvar mensagens:", error);
    return false;
  }
}

function abrirSeletorCor(id) {
  const colorInput = document.getElementById(`colorPicker-${id}`);
  if (colorInput) {
    colorInput.click();
  }
}

function alterarCorMensagem(id, novaCor) {
  const mensagem = mensagensSalvas.find(msg => msg.id === id);
  if (mensagem) {
    mensagem.cor = novaCor;
    salvarMensagens();

    const elementoMensagem = document.getElementById(`mensagem-${id}`);
    if (elementoMensagem) {
      elementoMensagem.style.borderLeft = `6px solid ${novaCor}`;
    }
  }
}

// === NOVAS FUNÇÕES DE EDIÇÃO ===

function editarMensagem(id) {
  const div = document.getElementById(`mensagem-${id}`);
  const msg = mensagensSalvas.find(m => m.id === id);
  if (!div || !msg) return;

  div.innerHTML = `
    <input type="text" id="editTitulo-${id}" value="${escapeHtml(msg.titulo)}"
      style="width: 100%; font-weight: bold; margin-bottom: 4px; font-family: Arial;" />
    <textarea id="editConteudo-${id}" style="width: 100%; height: 60px; font-family: Arial;">${msg.conteudo.replace(/<br\s*\/?>/gi, '\n')}</textarea>
    <div class="acoes-mensagem" style="margin-top: 6px;">
      <button onclick="salvarEdicaoMensagem(${id})" title="Salvar alterações">💾 Salvar</button>
      <button onclick="carregarMensagensSalvas()" title="Cancelar edição">❌ Cancelar</button>
    </div>
  `;
}

function salvarEdicaoMensagem(id) {
  const novoTitulo = document.getElementById(`editTitulo-${id}`).value.trim();
  const novoConteudo = document.getElementById(`editConteudo-${id}`).value.trim().replace(/\n/g, '<br>');

  if (!novoTitulo || !novoConteudo) {
    alert("Os campos de título e conteúdo não podem estar vazios.");
    return;
  }

  const index = mensagensSalvas.findIndex(m => m.id === id);
  if (index === -1) return;

  mensagensSalvas[index].titulo = novoTitulo;
  mensagensSalvas[index].conteudo = novoConteudo;

  salvarMensagens();
  carregarMensagensSalvas();
}

// Configuração simplificada do modal de importação/exportação
document.addEventListener('DOMContentLoaded', function() {
  const btnOpenModal = document.getElementById('btnOpenModal');
  const modal = document.getElementById('modalImportExport');
  const btnCloseModal = document.getElementById('modalClose');
  const btnImport = document.getElementById('btnImport');
  const btnExport = document.getElementById('btnExport');
  const btnDeleteAll = document.getElementById('btnDeleteAll');
  const fileImport = document.getElementById('fileImport');

  // Abrir modal
  btnOpenModal.addEventListener('click', function(e) {
    e.stopPropagation();
    modal.classList.toggle('show');
  });

  // Fechar modal
  btnCloseModal.addEventListener('click', function() {
    modal.classList.remove('show');
  });

  // Fechar ao clicar fora
  document.addEventListener('click', function() {
    modal.classList.remove('show');
  });

  // Impedir que o clique dentro do modal feche
  modal.addEventListener('click', function(e) {
    e.stopPropagation();
  });

  // Importar mensagens
  btnImport.addEventListener('click', function() {
    fileImport.click();
  });

  fileImport.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet);

        if (jsonData.length > 0) {
          // Verifica se o arquivo tem a estrutura esperada
          if (!jsonData[0].hasOwnProperty('Título') || !jsonData[0].hasOwnProperty('Conteúdo')) {
            alert('O arquivo não possui o formato esperado (deve ter colunas "Título" e "Conteúdo").');
            return;
          }

          // Confirmação antes de importar
          if (confirm(`Deseja importar ${jsonData.length} mensagens? Isso substituirá suas mensagens atuais.`)) {
            mensagensSalvas = jsonData.map(item => ({
              id: Date.now() + Math.floor(Math.random() * 1000),
              titulo: item['Título'],
              conteudo: item['Conteúdo'].replace(/\n/g, '<br>')
            }));

            salvarMensagens();
            carregarMensagensSalvas();
            showToast(`Sucesso! ${jsonData.length} mensagens importadas.`);
          }
        } else {
          alert('O arquivo está vazio ou não contém dados válidos.');
        }
      } catch (error) {
        console.error('Erro ao importar arquivo:', error);
        alert('Erro ao processar o arquivo. Verifique se é um arquivo XLSX válido.');
      }
    };
    reader.readAsArrayBuffer(file);
  });

  // Exportar mensagens
  btnExport.addEventListener('click', function() {
    if (mensagensSalvas.length === 0) {
      alert('Não há mensagens para exportar.');
      return;
    }

    // Prepara os dados para exportação
    const dataToExport = mensagensSalvas.map(msg => ({
      'Título': msg.titulo,
      'Conteúdo': msg.conteudo.replace(/<br\s*\/?>/gi, '\n')
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Mensagens');

    // Gera o arquivo XLSX
    XLSX.writeFile(workbook, 'mensagens_automaticas.xlsx');
    showToast('Mensagens exportadas com sucesso!');
  });

  // Deletar todas as mensagens
  btnDeleteAll.addEventListener('click', function() {
    if (mensagensSalvas.length === 0) {
      alert('Não há mensagens para deletar.');
      return;
    }

    if (confirm('Tem certeza que deseja deletar TODAS as mensagens? Esta ação não pode ser desfeita.')) {
      mensagensSalvas = [];
      salvarMensagens();
      carregarMensagensSalvas();
      showToast('Todas as mensagens foram deletadas.');
    }
  });

  // Função auxiliar para mostrar notificações
  function showToast(message) {
    const toast = document.getElementById('toastMensagens');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
  }
});

// Função para normalizar texto removendo espaços, pontuação e deixando em minúsculas
function normalizarTexto(texto) {
  return texto.trim().replace(/[:：]/g, "").toLowerCase();
}

// Adicione esta função para verificar campos em comum entre inboxes
function getCamposComuns(janela, inboxAtual, inboxDestino) {
  const camposAtuais = configCampos[janela][inboxAtual] || [];
  const camposDestino = configCampos[janela][inboxDestino] || [];

  const gruposDescricao = [
    "Descrição",
    "Descrição de Chamado",
    "Descrição da Sugestão",
    "Descrição da Solicitação",
    "Rotina Reportada",
    "Solicitação",
    "Rotina Reportada/Descrição"
  ].map(normalizarTexto);

  const gruposProcedimentos = [
    "Procedimentos Realizados",
    "Tratativas Realizadas",
    "Solução Aplicada",
    "Solução Aplicada:",
    "O que foi Realizado"
  ].map(normalizarTexto);

  const camposComuns = [];

  camposAtuais.forEach(campoAtual => {
    const labelAtual = campoAtual.label;
    const labelAtualNormalizado = normalizarTexto(labelAtual);

    // === Grupo Descrição ===
    if (gruposDescricao.includes(labelAtualNormalizado)) {
      const destinoMatch = camposDestino.find(c =>
        gruposDescricao.includes(normalizarTexto(c.label))
      );
      if (destinoMatch) {
        camposComuns.push({
          ...campoAtual,
          labelDestino: destinoMatch.label
        });
      }
    }

    // === Grupo Procedimentos ===
    else if (gruposProcedimentos.includes(labelAtualNormalizado)) {
      const destinoMatch = camposDestino.find(c =>
        gruposProcedimentos.includes(normalizarTexto(c.label))
      );
      if (destinoMatch) {
        camposComuns.push({
          ...campoAtual,
          labelDestino: destinoMatch.label
        });
      }
    }

    // === Correspondência direta ===
    else {
      const matchDireto = camposDestino.find(c => c.label === labelAtual);
      if (matchDireto) {
        camposComuns.push({
          ...campoAtual,
          labelDestino: matchDireto.label
        });
      }
    }
  });

  return camposComuns;
}

// ==============================================
// FUNÇÕES PARA A JANELA DE TERMOS (ATUALIZADAS)
// ==============================================

let termosSalvos = [];
let termoSelecionadoId = null;

async function carregarTermos() {
    try {
        if (window.electronAPI) {
            termosSalvos = await window.electronAPI.loadTerms();
        } else {
            termosSalvos = JSON.parse(localStorage.getItem('termosSalvos')) || [];
        }

        const listaTermos = document.getElementById('listaTermos');
        listaTermos.innerHTML = '';
        
        termosSalvos.forEach(termo => {
            const option = document.createElement('option');
            option.value = termo.id;
            option.textContent = termo.nome;
            listaTermos.appendChild(option);
        });

        if (termosSalvos.length > 0) {
            // Se não houver termo selecionado, seleciona o primeiro
            if (!termoSelecionadoId) {
                listaTermos.selectedIndex = 0;
                termoSelecionadoId = termosSalvos[0].id;
            }
            // Carrega o termo selecionado
            await carregarTermo(termoSelecionadoId);
        } else {
            // Limpa o editor se não houver termos
            document.getElementById('editorTermoContent').innerHTML = '';
            termoSelecionadoId = null;
        }
    } catch (error) {
        console.error('Erro ao carregar termos:', error);
        mostrarToastTermos('Erro ao carregar termos', 'error');
    }
}

async function salvarTermo() {
    const editor = document.getElementById('editorTermoContent');
    const conteudo = editor.innerHTML.trim();
    
    if (!conteudo || conteudo === '<br>' || conteudo === '<p><br></p>') {
        mostrarToastTermos('O termo não pode estar vazio!', 'error');
        return;
    }
    
    try {
        let resultado;

        if (termoSelecionadoId) {
            // Atualizar termo existente
            const termoIndex = termosSalvos.findIndex(t => t.id === termoSelecionadoId);
            if (termoIndex !== -1) {
                const novoNome = await showCustomPrompt('Digite um novo nome para o termo:', termosSalvos[termoIndex].nome);
                if (!novoNome) return;
                
                const termoAtualizado = {
                    id: termoSelecionadoId,
                    nome: novoNome,
                    conteudo: conteudo,
                    atualizadoEm: new Date().toISOString()
                };
                
                if (window.electronAPI) {
                    resultado = await window.electronAPI.saveTerm(termoAtualizado);
                } else {
                    termosSalvos[termoIndex] = termoAtualizado;
                    localStorage.setItem('termosSalvos', JSON.stringify(termosSalvos));
                    resultado = { success: true };
                }
                
                if (resultado.success) {
                    mostrarToastTermos('Termo atualizado com sucesso!', 'success');
                    await carregarTermos(); // Recarrega os termos após atualização
                } else {
                    throw new Error(resultado.error || 'Erro ao atualizar termo');
                }
            }
        }
    } catch (error) {
        console.error('Erro ao salvar termo:', error);
        mostrarToastTermos(`Erro: ${error.message}`, 'error');
    }
}

    // Configura os eventos da janela de termos
    document.addEventListener('DOMContentLoaded', function() {
    // Carrega termos ao iniciar
    carregarTermos();
    
    // Configura eventos dos botões
    document.getElementById('btnSalvarTermo')?.addEventListener('click', async (e) => {
        e.preventDefault();
        await salvarTermo();
    });
    
    // Configura seleção na lista
   document.getElementById('listaTermos')?.addEventListener('change', function() {
    if (this.selectedIndex !== -1) {
        const selectedId = parseInt(this.value);
        carregarTermo(selectedId);
    }
});

document.getElementById('btnExcluirTermo')?.addEventListener('click', async (e) => {
    e.preventDefault();
    await excluirTermo();
});


document.getElementById('listaTermos')?.addEventListener('change', function() {
    if (this.selectedIndex !== -1) {
        carregarTermo(parseInt(this.value));
    }
});

document.getElementById('btnGerarPDF')?.addEventListener('click', gerarPDF);


    // Configura eventos do modal de termos
    document.getElementById('modalTermosClose')?.addEventListener('click', fecharModalTermos);
    document.getElementById('btnImportTermoModal')?.addEventListener('click', importarTermoDOCX);
   
    // Fecha modal ao clicar fora
    window.addEventListener('click', function(event) {
        if (event.target === document.getElementById('modalTermos')) {
            fecharModalTermos();
        }
    });
});

async function gerarPDF() {
  if (!termoSelecionadoId) {
    mostrarToastTermos('Selecione um termo para gerar PDF', 'warning');
    return;
  }

  const termo = termosSalvos.find(t => t.id === termoSelecionadoId);
  if (!termo) {
    mostrarToastTermos('Termo não encontrado', 'error');
    return;
  }

  try {
    // Prepara conteúdo no DOM
    document.getElementById('termoConteudo').innerHTML = termo.conteudo;
    const elemento = document.getElementById('termoParaPDF');
    elemento.style.display = 'block';

    // Aguarda renderização
    await new Promise(resolve => setTimeout(resolve, 500));

    const canvas = await html2canvas(elemento, {
      scale: 2,
      useCORS: true
    });

    const imgData = canvas.toDataURL('image/png');
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pageWidth;
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

    const totalPages = Math.ceil(pdfHeight / pageHeight);

    const cabRodImgUrl = "https://keevo.com.br/wp-content/uploads/2023/08/keevo-roxo-1024x392.png";
    const cabRodImg = await loadImageAsBase64(cabRodImgUrl);

    for (let i = 0; i < totalPages; i++) {
      const position = -i * pageHeight;

     // Conteúdo
pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);

// Adiciona imagem centralizada como marca d'água
pdf.setGState(new pdf.GState({ opacity: 0.1 })); // Define opacidade da imagem grande

const centralImgWidth = 140; // ajuste conforme necessário
const centralImgHeight = 55;
const centralImgX = (pageWidth - centralImgWidth) / 2;
const centralImgY = (pageHeight - centralImgHeight) / 2;

pdf.addImage(
  cabRodImg, // pode usar outra imagem se desejar
  'PNG',
  centralImgX,
  centralImgY,
  centralImgWidth,
  centralImgHeight
);

pdf.setGState(new pdf.GState({ opacity: 1 })); // Restaura opacidade


    
      // Rodapé (opacidade suave)
      pdf.setGState(new pdf.GState({ opacity: 0.2 }));
     const rodapeWidth = 35;
const rodapeHeight = 13;

pdf.addImage(
  cabRodImg,
  'PNG',
  (pageWidth - rodapeWidth) / 2, // Centraliza horizontalmente
  pageHeight - rodapeHeight - 10, // Deixa um espaçamento do final da página
  rodapeWidth,
  rodapeHeight
);


      pdf.setGState(new pdf.GState({ opacity: 3 })); // Reseta opacidade

      if (i < totalPages - 1) pdf.addPage();
    }

    pdf.save(`${termo.nome.replace(/[\\/:*?"<>|]/g, '_')}.pdf`);
    mostrarToastTermos('PDF gerado com sucesso!', 'success');
  } catch (err) {
    console.error('Erro ao gerar PDF:', err);
    mostrarToastTermos('Erro ao gerar PDF: ' + err.message, 'error');
  } finally {
    document.getElementById('termoParaPDF').style.display = 'none';
  }

  // Função auxiliar para carregar imagem externa como base64
  async function loadImageAsBase64(url) {
    const response = await fetch(url);
    const blob = await response.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });
  }
}


async function excluirTermo() {
    if (termoSelecionadoId === null) {
        mostrarToastTermos('Nenhum termo selecionado!', 'error');
        return;
    }

    const termoIndex = termosSalvos.findIndex(t => t.id === termoSelecionadoId);
    if (termoIndex !== -1) {
        const termo = termosSalvos[termoIndex];
        
        const confirmarExclusao = confirm(`Tem certeza que deseja excluir o termo "${termo.nome}"?`);
        if (!confirmarExclusao) return;
        
        try {
            let resultado;

            if (window.electronAPI) {
                resultado = await window.electronAPI.deleteTerm(termo.id);
            } else {
                termosSalvos.splice(termoIndex, 1);
                localStorage.setItem('termosSalvos', JSON.stringify(termosSalvos));
                resultado = { success: true };
            }

            if (resultado.success) {
                mostrarToastTermos('Termo excluído com sucesso!', 'success');
                termoSelecionadoId = null; // Limpar a seleção
                await carregarTermos();
            } else {
                throw new Error(resultado.error || 'Erro ao excluir termo');
            }
        } catch (error) {
            console.error('Erro ao excluir termo:', error);
            mostrarToastTermos(`Erro: ${error.message}`, 'error');
        }
    }
}


// Adicione estas funções ao seu script

// Função para abrir o modal de termos
function abrirModalTermos() {
  document.getElementById('modalTermos').classList.add('show');
}

// Função para fechar o modal de termos
function fecharModalTermos() {
  document.getElementById('modalTermos').classList.remove('show');
}

// Função para importar termo de arquivo DOCX
async function importarTermoDOCX() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.docx';

  input.onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      mostrarToastTermos('Processando arquivo...', 'info');

      const arrayBuffer = await file.arrayBuffer();

      const result = await mammoth.convertToHtml({ arrayBuffer }, {
        convertImage: mammoth.images.inline(function (element) {
          return element.read("base64").then(function (imageBuffer) {
            return {
              src: "data:" + element.contentType + ";base64," + imageBuffer
            };
          });
        })
      });

        const imagemCabecalho = '<img src="https://keevo.com.br/wp-content/uploads/2023/08/keevo-roxo-1024x392.png" style="max-width: 150px; display: block; margin-bottom: 50px; opacity: 1.0; transition: opacity 0.3s ease;" onmouseover="this.style.opacity=\'1\'" onmouseout="this.style.opacity=\'1.0\'" />';
       
      document.getElementById('editorTermoContent').innerHTML = imagemCabecalho + result.value;



      // ✅ Agora sim: pega o conteúdo completo do editor
      const html = document.getElementById('editorTermoContent').innerHTML.trim();
      if (!html) {
        throw new Error('O conteúdo do arquivo está vazio.');
      }

      const nomeTermo = file.name.replace(/\.docx$/i, '');

      const novoTermo = {
        id: Date.now(),
        nome: nomeTermo,
        conteudo: html,
        criadoEm: new Date().toISOString()
      };

      termosSalvos.push(novoTermo);
      localStorage.setItem('termosSalvos', JSON.stringify(termosSalvos));
      await carregarTermos();
      await carregarTermo(novoTermo.id);

      mostrarToastTermos(`Termo "${nomeTermo}" importado com sucesso!`, 'success');
      
      // Fecha o modal após a importação bem-sucedida
      fecharModalTermos();
    } catch (error) {
      console.error('Erro ao importar:', error);
      mostrarToastTermos(`Erro: ${error.message}`, 'error');
    }
  };

  input.click();
}


// Adicione estes event listeners no DOMContentLoaded
document.addEventListener('DOMContentLoaded', function() {
  const modalTermos = document.getElementById('modalTermos');
  const modalTermosClose = document.getElementById('modalTermosClose');
  const btnImportTermoModal = document.getElementById('btnImportTermoModal');
 
  // Botão de importar
  btnImportTermoModal.addEventListener('click', importarTermoDOCX);

 
  // Abrir modal
  document.getElementById('btnGerarDOC')?.addEventListener('click', abrirModalTermos);

  // Fechar modal ao clicar no botão de fechar
  modalTermosClose.addEventListener('click', fecharModalTermos);

  // ✅ Fechar modal ao clicar fora dele
  window.addEventListener('click', function(event) {
    if (event.target === modalTermos) {
      fecharModalTermos();
    }
  });
});

async function carregarTermo(id) {
    try {
        // Encontra o termo selecionado na lista
        const termo = termosSalvos.find(t => t.id === id);
        if (!termo) {
            mostrarToastTermos('Termo não encontrado!', 'error');
            return;
        }

        // Atualiza o ID do termo selecionado
        termoSelecionadoId = termo.id;

        // Seleciona o termo na lista visualmente
        const listaTermos = document.getElementById('listaTermos');
        const option = Array.from(listaTermos.options).find(opt => parseInt(opt.value) === id);
        if (option) {
            option.selected = true;
        }

        // Carrega o conteúdo no editor
        const editor = document.getElementById('editorTermoContent');
        
          const imagemCabecalho = '<img src="https://keevo.com.br/wp-content/uploads/2023/08/keevo-roxo-1024x392.png" style="max-width: 150px; display: block; margin-bottom: 50px; opacity: 1.0; transition: opacity 0.3s ease;" onmouseover="this.style.opacity=\'1\'" onmouseout="this.style.opacity=\'1.0\'" />';
       const imagemRodape = `
  <img src="https://keevo.com.br/wp-content/uploads/2023/08/keevo-roxo-1024x392.png" 
       style="max-width: 100px; display: block; margin: 50px auto 0; opacity: 0.3; transition: opacity 0.3s ease;"
       onmouseover="this.style.opacity='1'" 
       onmouseout="this.style.opacity='0.3">
`;

        // Verifica se já tem as imagens para não duplicar
        if (!termo.conteudo.includes('keevo-roxo-1024x392.png')) {
            editor.innerHTML = imagemCabecalho + termo.conteudo + imagemRodape;
        } else {
            editor.innerHTML = termo.conteudo;
        }

        
        // Feedback visual
        mostrarToastTermos(`Termo "${termo.nome}" carregado`, 'success');
    } catch (error) {
        console.error('Erro ao carregar termo:', error);
        mostrarToastTermos('Erro ao carregar termo', 'error');
    }
}

// Função auxiliar para mostrar notificações na janela de termos
function mostrarToastTermos(mensagem, tipo = 'info') {
  const toast = document.getElementById('toastTermos');
  toast.textContent = mensagem;
  
  // Reset classes
  toast.className = 'toast-msg';
  
  // Adicionar classe baseada no tipo
  toast.classList.add(tipo);
  toast.classList.add('show');
  
  setTimeout(() => {
    toast.classList.remove('show');
  }, tipo === 'error' ? 5000 : 3000);
}

// Função principal de formatação
function formatarTermo(comando, valor = null) {
    const editor = document.getElementById('editorTermoContent');
    
    // Garante que o editor tenha foco
    editor.focus();
    
    // Executa o comando de formatação
    document.execCommand(comando, false, valor);
    
    // Mantém o foco no editor
    editor.focus();
}

// Funções auxiliares
function alterarFonteTermo(fonte) {
    if (fonte) {
        formatarTermo('fontName', fonte);
    }
}

function alterarTamanhoFonteTermo(tamanho) {
    if (tamanho) {
        formatarTermo('fontSize', tamanho);
    }
}

// Configura o foco e seleção ao clicar no editor
document.getElementById('editorTermoContent').addEventListener('click', function() {
    this.focus();
});

 // No final do seu script, adicione:
    document.addEventListener('DOMContentLoaded', function() {
      const btnOpenModal = document.getElementById('btnOpenModal');
      const modal = document.getElementById('modalImportExport');

      // Mostrar modal ao passar o mouse
      btnOpenModal.addEventListener('mouseenter', function() {
        modal.classList.add('show');
      });

      // Ocultar modal ao retirar o mouse
      modal.addEventListener('mouseleave', function() {
        modal.classList.remove('show');
      });

      // Manter o modal visível se o mouse estiver sobre ele
      modal.addEventListener('mouseenter', function() {
        modal.classList.add('show');
      });

      // Ocultar modal quando o mouse sair do botão (se não estiver sobre o modal)
      btnOpenModal.addEventListener('mouseleave', function(e) {
        // Verifica se o mouse está indo para o modal
        const relatedTarget = e.relatedTarget;
        if (!modal.contains(relatedTarget)) {
          modal.classList.remove('show');
        }
      });
    });  
let promptResolve;

function showCustomPrompt(message, defaultValue = '') {
  return new Promise((resolve) => {
    promptResolve = resolve;
    document.getElementById('customPromptMessage').textContent = message;
    document.getElementById('customPromptInput').value = defaultValue;
    document.getElementById('customPrompt').style.display = 'block';
    document.getElementById('customPromptInput').focus();
  });
}

function resolveCustomPrompt() {
  const value = document.getElementById('customPromptInput').value;
  closeCustomPrompt();
  if (promptResolve) promptResolve(value);
}

function closeCustomPrompt() {
  document.getElementById('customPrompt').style.display = 'none';
}

const buttons = document.querySelectorAll('.floating-btn');

buttons.forEach((btn) => {
  let isDragging = false;
  let offsetX = 0, offsetY = 0;
  let moved = false;

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;

  const animate = () => {
    if (!isDragging) return;

    // Lerp para suavizar o movimento
    currentX += (targetX - currentX) * 0.2;
    currentY += (targetY - currentY) * 0.2;

    btn.style.left = `${currentX}px`;
    btn.style.top = `${currentY}px`;

    requestAnimationFrame(animate);
  };

  btn.addEventListener('mousedown', (e) => {
    isDragging = true;
    moved = false;
    btn.classList.add('dragging');

    const rect = btn.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;

    targetX = rect.left;
    targetY = rect.top;
    currentX = rect.left;
    currentY = rect.top;

    btn.style.position = 'fixed';
    e.preventDefault();

    requestAnimationFrame(animate);
  });

  const onMouseMove = (e) => {
    if (isDragging) {
      moved = true;
      targetX = e.clientX - offsetX;
      targetY = e.clientY - offsetY;
    }
  };

  const onMouseUp = () => {
    if (isDragging) {
      isDragging = false;
      btn.classList.remove('dragging');
    }
  };

  const onClick = (e) => {
    if (moved) {
      e.stopImmediatePropagation();
      e.preventDefault();
    }
  };

  document.addEventListener('mousemove', onMouseMove);
  document.addEventListener('mouseup', onMouseUp);
  btn.addEventListener('click', onClick);
});


function inserirLink() {
  const selection = window.getSelection();
  if (!selection.rangeCount || selection.isCollapsed) {
    alert("Selecione um texto antes de inserir o link.");
    return;
  }

  // Salva o range da seleção antes de mostrar o input
  savedRange = selection.getRangeAt(0).cloneRange();

  // Exibe o campo de input
  document.getElementById("linkInputContainer").style.display = "block";
  document.getElementById("linkInput").focus();
}

function confirmarLink() {
  const urlInput = document.getElementById("linkInput");
  let url = urlInput.value.trim();

  if (!url) {
    alert("Digite uma URL válida.");
    return;
  }

  if (!url.startsWith("http")) {
    url = "https://" + url;
  }

  // Restaura a seleção
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(savedRange);

  // Cria os elementos: <b>, <i>, <a>
  const bold = document.createElement("b");
  const italic = document.createElement("i");
  const link = document.createElement("a");

  link.href = url;
  link.textContent = savedRange.toString();
  
  // Aninhar: <b><i><a>Texto</a></i></b>
  italic.appendChild(link);
  bold.appendChild(italic);

  // Substitui o texto selecionado pelo novo conteúdo
  savedRange.deleteContents();
  savedRange.insertNode(bold);

  cancelarLink();
}

function cancelarLink() {
  document.getElementById("linkInputContainer").style.display = "none";
  document.getElementById("linkInput").value = "";
  savedRange = null;
}

