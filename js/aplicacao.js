console.log("CMS - JavaScript Inicializado");

// Controle de temas

const raiz = document.documentElement;

const botaoTema = document.getElementById("alternar-tema");

botaoTema.addEventListener("click", function () {
  
  if (raiz.dataset.tema === "claro") {

    raiz.dataset.tema = "escuro";
    
  }

  else {
    
    raiz.dataset.tema = "claro";
  
    }

});


// Controle de navegação do menu lateral

const paginas = document.querySelectorAll(".pagina");

const linksMenu = document.querySelectorAll(".link-menu");

function exibirPagina(idPagina) {

    paginas.forEach(function (pagina) {
        pagina.classList.toggle("ativa", pagina.id === idPagina);

    });

    linksMenu.forEach(function (link) {
        
        link.classList.toggle(
            "ativo",
            link.getAttribute("href") === "#" + idPagina
        )
    })
}


// Navegação pelo endereço da página 

function navegarPeloHash() {

    const idPagina = window.location.hash.slice(1);

    const destino = document.getElementById(idPagina);

    if (destino && destino.classList.contains("pagina")) {
        exibirPagina(idPagina);

    }

    else {

        exibirPagina("visao-geral");
    
        if (idPagina){
            
            window.location.replace("#visao-geral");
        
        }    
    }
}    


window.addEventListener("hashchange", navegarPeloHash);

navegarPeloHash();



// Atualização dos indicadores de visão geral

function atualizarIndicadoresClientes(){

    const indicadores = obterIndicadoresClientes();

    document.getElementById("total-clientes").textContent = indicadores.total_clientes;

    document.getElementById("clientes-ativos").textContent = indicadores.clientes_ativos;

    document.getElementById("clientes-inativos").textContent = indicadores.clientes_inativos;


}

atualizarIndicadoresClientes();


// Renderização da tabela de organizações

function renderizarOrganizacoes(){

    const clientes = listarClientes();

    const corpoTabela = document.getElementById("corpo-tabela-organizacoes");

    corpoTabela.textContent = "";

    clientes.forEach(function (cliente) {

        const segmento = buscarSegmentoPorId(cliente.id_segmento);

        const linha = document.createElement("tr");

        const valores = [
            cliente.id_cliente,
            cliente.razao_social,
            cliente.nome_fantasia,
            cliente.cnpj,
            segmento ? segmento.nome_segmento : "não informado",
            cliente.uf,
            cliente.regiao,
            cliente.situacao,
        ];

        valores.forEach(function(valor) {
            const celula = document.createElement("td");
            celula.textContent = valor;
            linha.appendChild(celula);
        });


        const celulaAcoes = document.createElement("td");

        const botaoConsultar = document.createElement("button");

        botaoConsultar.type = "button";

        botaoConsultar.textContent = "Consultar";

        botaoConsultar.addEventListener("click", function () {

            consultarOrganizacao(cliente.id_cliente);

        });

        celulaAcoes.appendChild(botaoConsultar);

        linha.appendChild(celulaAcoes);

        corpoTabela.appendChild(linha);


        corpoTabela.appendChild(linha);

    });

}

renderizarOrganizacoes();





// Cadastro de organizações - Elementos do DOM

const modalOrganizacao = document.getElementById("modal-organizacao");

const formularioOrganizacao = document.getElementById("formulario-organizacao");

const botaoNovaOrganizacao = document.getElementById("nova-organizacao");

const botaoCancelarOrganizacao = document.getElementById("cancelar-organizacao");

const campoSegmento = document.getElementById("segmento");

const campoUf = document.getElementById("uf");

const campoRegiao = document.getElementById("regiao");

const mensagemFormulario = document.getElementById("mensagem-formulario");

let cadastroAlterado = false;



// Carregamento dos segmentos

function carregarSegmentosFormulario() {

    campoSegmento.innerHTML = "";

    campoSegmento.add(new Option("Selecione", ""));

    for (const segmento of listarSegmentos()) {

        campoSegmento.add(
            new Option(
                segmento.nome_segmento,
                segmento.id_segmento
            )
        );

    }

}


// Carregamento das unidades federativas

function carregarUfsFormulario() {

    campoUf.innerHTML = "";

    campoUf.add(new Option("Selecione", ""));

    for (const uf of Object.keys(regioesPorUf).sort()) {

        campoUf.add(new Option(uf, uf));

    }

}


// Preenchimento automático da região

campoUf.addEventListener("change", function () {

    campoRegiao.value = obterRegiaoPorUf(campoUf.value) || "";

});


// Abertura do formulário de cadastro

botaoNovaOrganizacao.addEventListener("click", function () {

    definirModoFormularioOrganizacao("cadastro");
    
    formularioOrganizacao.reset();

    mensagemFormulario.textContent = "";

    carregarSegmentosFormulario();

    carregarUfsFormulario();

    cadastroAlterado = false;

    modalOrganizacao.showModal();

});


// Monitoramento de alterações no formulário

formularioOrganizacao.addEventListener("input", function () {

    cadastroAlterado = true;

});

formularioOrganizacao.addEventListener("change", function () {

    cadastroAlterado = true;

});


// Cancelamento do cadastro

function cancelarCadastroOrganizacao() {

    // Trata especificamente o cancelamento da edição cadastral

    if (modoFormularioOrganizacao === "edicao") {

    const cliente =
        buscarClientePorId(idOrganizacaoSelecionada);

    const existemAlteracoes = cliente
        ? Number(campoSegmento.value) !== cliente.id_segmento
        : cadastroAlterado;

    if (existemAlteracoes) {

        const confirmar = window.confirm(
            "Existem alterações não salvas. Deseja cancelar a edição?"
        );

        if (!confirmar) {
            return;
        }
    }

   
   
   
   
    // Descarta as alterações e retorna aos dados originais

    cadastroAlterado = false;

    consultarOrganizacao(idOrganizacaoSelecionada);

    return;
    }

    if (cadastroAlterado) {

        const confirmar = window.confirm(
            "Existem alterações não salvas. Deseja cancelar o cadastro?"
        );

        if (!confirmar) {
            return;
        }

    }

    formularioOrganizacao.reset();

    cadastroAlterado = false;

    modalOrganizacao.close();

}


botaoCancelarOrganizacao.addEventListener(
    "click",
    cancelarCadastroOrganizacao
);


// Tratamento da tecla ESC

modalOrganizacao.addEventListener("cancel", function (evento) {

    evento.preventDefault();

    cancelarCadastroOrganizacao();

});



// Salvamento de uma nova organização

formularioOrganizacao.addEventListener("submit", function (evento) {

    evento.preventDefault();

    // Direciona o salvamento conforme o modo de operação

    if (modoFormularioOrganizacao === "edicao") {
        salvarEdicaoOrganizacao();
        return;
    }

    // Impede salvamento durante a consulta

    if (modoFormularioOrganizacao !== "cadastro") {
        return;
    }







    mensagemFormulario.textContent = "";

    const dados = Object.fromEntries(
        new FormData(formularioOrganizacao)
    );

    const primeiraConfirmacao = window.confirm(
        "Confirma os dados informados?"
    );

    if (!primeiraConfirmacao) {
        return;
    }

    const segundaConfirmacao = window.confirm(
        "Deseja efetivar o cadastro da organização?"
    );

    if (!segundaConfirmacao) {
        return;
    }

    try {

        cadastrarCliente(dados);

    } catch (erro) {

        mensagemFormulario.textContent = erro.message;

        return;

    }




    formularioOrganizacao.reset();

    cadastroAlterado = false;

    modalOrganizacao.close();

    renderizarOrganizacoes();

    atualizarIndicadoresClientes();

    window.alert(
        "Organização cadastrada com sucesso. Aguardando aprovação cadastral."
    );

});

    // Controle dos modos de operação do formulário de organizações


    let modoFormularioOrganizacao = "cadastro";

    const tituloModalOrganizacao =
        document.getElementById("titulo-modal-organizacao");

    const botaoSalvarOrganizacao =
        document.getElementById("salvar-organizacao");


    // Referência ao botão de edição cadastral

    const botaoEditarOrganizacao =
        document.getElementById("editar-organizacao");

    
    // Obtém a referência ao botão de exclusão de organização.
    
    const botaoExcluirOrganizacao = document.getElementById(
    "excluir-organizacao"
    );
    
    
    // Identifica a organização selecionada para consulta ou edição

    let idOrganizacaoSelecionada = null;    



    // Configura o formulário nos modos de cadastro, consulta e edição

    function definirModoFormularioOrganizacao(modo) {

    modoFormularioOrganizacao = modo;

    const modoConsulta = modo === "consulta";
    const modoEdicao = modo === "edicao";

    // Bloqueia todos os grupos de campos durante a consulta

    const gruposCampos =
        formularioOrganizacao.querySelectorAll("fieldset");

    for (const grupo of gruposCampos) {
        grupo.disabled = modoConsulta;
    }

    // Na edição, permite a alteração somente do segmento

    const campos =
        formularioOrganizacao.querySelectorAll(
            "fieldset input, fieldset select, fieldset textarea"
        );

    for (const campo of campos) {
        campo.disabled =
            modoEdicao && campo !== campoSegmento;
    }

    // Atualiza o título conforme o modo de operação

    if (modoConsulta) {
        tituloModalOrganizacao.textContent =
            "Consultar organização";
    } else if (modoEdicao) {
        tituloModalOrganizacao.textContent =
            "Editar organização";
    } else {
        tituloModalOrganizacao.textContent =
            "Cadastrar organização";
    }

    // Controla a visibilidade dos botões de ação

    botaoEditarOrganizacao.hidden = !modoConsulta;

    
    // Disponibiliza a exclusão somente no modo de consulta.
    
    botaoExcluirOrganizacao.hidden = !modoConsulta;


    botaoSalvarOrganizacao.hidden = modoConsulta;

    
    botaoCancelarOrganizacao.textContent =
        modoConsulta ? "Fechar" : "Cancelar";
    }


    // Consulta os dados da organização selecionada e exibe o modal em modo somente leitura

    function consultarOrganizacao(idCliente) {

        const cliente = buscarClientePorId(idCliente);

        if (!cliente) {
            window.alert("Organização não encontrada.");
            return;
        }

    
    
    formularioOrganizacao.reset();

    carregarSegmentosFormulario();
    carregarUfsFormulario();

    const endereco = cliente.endereco_oficial || {};
    const contato = cliente.contato_oficial || {};

    const dados = {
        cnpj: cliente.cnpj,
        razao_social: cliente.razao_social,
        nome_fantasia: cliente.nome_fantasia,
        id_segmento: cliente.id_segmento,
        cep: endereco.cep,
        logradouro: endereco.logradouro,
        numero: endereco.numero,
        complemento: endereco.complemento,
        bairro: endereco.bairro,
        municipio: endereco.municipio,
        uf: cliente.uf,
        regiao: cliente.regiao,
        email: contato.email,
        telefone: contato.telefone
    };

    for (const [nome, valor] of Object.entries(dados)) {

        const campo =
            formularioOrganizacao.elements.namedItem(nome);

        if (campo) {
            campo.value = valor ?? "";
        }
    }

    mensagemFormulario.textContent =
        "Situação: " + cliente.situacao;

    if (cliente.situacao_aprovacao) {
        mensagemFormulario.textContent +=
            " | Aprovação: " + cliente.situacao_aprovacao;
    }

    if (!cliente.endereco_oficial) {
        mensagemFormulario.textContent +=
            " | Endereço oficial não informado.";
    }

    cadastroAlterado = false;

    // Registra a organização selecionada para eventual edição

    idOrganizacaoSelecionada = cliente.id_cliente;

    definirModoFormularioOrganizacao("consulta");

    // Abre o modal somente quando ainda estiver fechado

    if (!modalOrganizacao.open) {
        modalOrganizacao.showModal();
    }

    botaoCancelarOrganizacao.focus();



}



    // Alterna o formulário de consulta para o modo de edição

    botaoEditarOrganizacao.addEventListener("click", function () {

        if (modoFormularioOrganizacao !== "consulta") {
            return;
        }

        cadastroAlterado = false;

        mensagemFormulario.textContent = "";

        definirModoFormularioOrganizacao("edicao");

        campoSegmento.focus();
    });


    // Valida e salva as alterações cadastrais autorizadas

    function salvarEdicaoOrganizacao() {

        mensagemFormulario.textContent = "";

        // Recupera a organização selecionada

        const cliente =
            buscarClientePorId(idOrganizacaoSelecionada);

        if (!cliente) {
            mensagemFormulario.textContent =
                "Organização não encontrada.";
            return;
        }

        // Recupera e valida o segmento selecionado

        const idSegmento = Number(campoSegmento.value);

        if (!buscarSegmentoPorId(idSegmento)) {
            mensagemFormulario.textContent =
                "Selecione um segmento válido.";
            return;
        }

        // Impede salvamento quando não existem alterações

        if (cliente.id_segmento === idSegmento) {
            mensagemFormulario.textContent =
                "Nenhuma alteração cadastral realizada.";
            return;
        }

        // Solicita a primeira confirmação de salvamento

        const primeiraConfirmacao =
            window.confirm("Confirma os dados alterados?");

        if (!primeiraConfirmacao) {
            return;
        }

        // Solicita a confirmação definitiva de salvamento

        const segundaConfirmacao =
            window.confirm("Deseja salvar as alterações cadastrais?");

        if (!segundaConfirmacao) {
            return;
        }

        // Executa a atualização exclusivamente pelo serviço autorizado

        try {

            atualizarCliente(idOrganizacaoSelecionada, {
                id_segmento: idSegmento
            });

        } catch (erro) {

            mensagemFormulario.textContent = erro.message;
            return;
        }

        // Atualiza a interface após o salvamento

        cadastroAlterado = false;

        renderizarOrganizacoes();
        atualizarIndicadoresClientes();

        // Restabelece o modo de consulta com os dados atualizados

        consultarOrganizacao(idOrganizacaoSelecionada);

        window.alert("Organização atualizada com sucesso.");
    }


        // Controla o fluxo de exclusão da organização selecionada.
         botaoExcluirOrganizacao.addEventListener("click", function () {

        // Restringe a exclusão ao modo de consulta.
        if (modoFormularioOrganizacao !== "consulta") {
            return;
        }

        mensagemFormulario.textContent = "";

        // Recupera a organização atualmente selecionada.
        const cliente = buscarClientePorId(idOrganizacaoSelecionada);

        if (!cliente) {
            mensagemFormulario.textContent =
                "Organização não encontrada.";
            return;
        }

        // Impede a exclusão de organizações que não estejam inativas.
        if (cliente.situacao !== "inativo") {
            mensagemFormulario.textContent =
                "Somente organizações inativas podem ser excluídas.";
            return;
        }

        // Solicita a primeira confirmação, identificando a organização.
        const primeiraConfirmacao = window.confirm(
            "Deseja excluir a organização " + cliente.razao_social + "?"
        );

        if (!primeiraConfirmacao) {
            return;
        }

        // Solicita a confirmação definitiva da exclusão.
        const segundaConfirmacao = window.confirm(
            "Confirma a exclusão definitiva desta organização?"
        );

        if (!segundaConfirmacao) {
            return;
        }

        // Executa a exclusão pela camada de serviços.
        try {
            excluirCliente(cliente.id_cliente);
        } catch (erro) {
            mensagemFormulario.textContent = erro.message;
            return;
        }

        // Limpa o estado e encerra o modal.
        cadastroAlterado = false;
        idOrganizacaoSelecionada = null;
        formularioOrganizacao.reset();
        modalOrganizacao.close();

        // Atualiza a tabela e os indicadores da aplicação.
        renderizarOrganizacoes();
        atualizarIndicadoresClientes();

        // Comunica a conclusão da operação.
        window.alert("Organização excluída com sucesso.");

    });

