// CMS - MVP 01 - Customer Management
// Controle da interface integrada à API REST

console.log("CMS - JavaScript Inicializado");


// Controle de temas

const raiz = document.documentElement;

const botaoTema = document.getElementById("alternar-tema");

botaoTema.addEventListener("click", function () {

    raiz.dataset.tema =
        raiz.dataset.tema === "claro"
            ? "escuro"
            : "claro";

});


// Controle de navegação

const paginas = document.querySelectorAll(".pagina");
const linksMenu = document.querySelectorAll(".link-menu");

function exibirPagina(idPagina) {

    paginas.forEach(function (pagina) {

        pagina.classList.toggle(
            "ativa",
            pagina.id === idPagina
        );

    });

    linksMenu.forEach(function (link) {

        link.classList.toggle(
            "ativo",
            link.getAttribute("href") === "#" + idPagina
        );

    });

}


function navegarPeloHash() {

    const idPagina = window.location.hash.slice(1);
    const destino = document.getElementById(idPagina);

    if (destino && destino.classList.contains("pagina")) {

        exibirPagina(idPagina);

    } else {

        exibirPagina("visao-geral");

        if (idPagina) {

            window.location.replace("#visao-geral");

        }

    }

}

window.addEventListener("hashchange", navegarPeloHash);

navegarPeloHash();


// Elementos do formulário

const modalOrganizacao =
    document.getElementById("modal-organizacao");

const formularioOrganizacao =
    document.getElementById("formulario-organizacao");

const botaoNovaOrganizacao =
    document.getElementById("nova-organizacao");

const botaoCancelarOrganizacao =
    document.getElementById("cancelar-organizacao");

const campoSegmento =
    document.getElementById("segmento");

const campoUf =
    document.getElementById("uf");

const campoRegiao =
    document.getElementById("regiao");

const mensagemFormulario =
    document.getElementById("mensagem-formulario");

const tituloModalOrganizacao =
    document.getElementById("titulo-modal-organizacao");

const botaoSalvarOrganizacao =
    document.getElementById("salvar-organizacao");

const botaoEditarOrganizacao =
    document.getElementById("editar-organizacao");

const botaoExcluirOrganizacao =
    document.getElementById("excluir-organizacao");


// Estado da interface

let cadastroAlterado = false;

let modoFormularioOrganizacao = "cadastro";

let idOrganizacaoSelecionada = null;

let segmentoOriginal = null;

let operacaoEmAndamento = false;


// Controle centralizado de operações assíncronas

async function executarOperacao(operacao) {

    if (operacaoEmAndamento) {

        return;

    }

    operacaoEmAndamento = true;

    try {

        await operacao();

    } catch (erro) {

        if (modalOrganizacao.open) {

            mensagemFormulario.textContent = erro.message;

        } else {

            window.alert(erro.message);

        }

    } finally {

        operacaoEmAndamento = false;

    }

}


// Atualização dos indicadores

async function atualizarIndicadoresClientes() {

    const indicadores = await obterIndicadoresClientes();

    document.getElementById("total-clientes").textContent =
        indicadores.total_clientes;

    document.getElementById("clientes-ativos").textContent =
        indicadores.clientes_ativos;

    document.getElementById("clientes-inativos").textContent =
        indicadores.clientes_inativos;

}


// Renderização da tabela de organizações

async function renderizarOrganizacoes() {

    const [clientes, segmentos] = await Promise.all([

        listarClientes(),
        listarSegmentos()

    ]);

    const corpoTabela =
        document.getElementById("corpo-tabela-organizacoes");

    corpoTabela.textContent = "";

    for (const cliente of clientes) {

        const segmento = await buscarSegmentoPorId(
            cliente.id_segmento,
            segmentos
        );

        const linha = document.createElement("tr");

        const valores = [

            cliente.id_cliente,
            cliente.razao_social,
            cliente.nome_fantasia,
            cliente.cnpj,
            segmento ? segmento.nome_segmento : "não informado",
            cliente.uf,
            cliente.regiao,
            cliente.situacao

        ];

        for (const valor of valores) {

            const celula = document.createElement("td");

            celula.textContent = valor ?? "";

            linha.appendChild(celula);

        }

        const celulaAcoes = document.createElement("td");

        const botaoConsultar = document.createElement("button");

        botaoConsultar.type = "button";

        botaoConsultar.textContent = "Consultar";

        botaoConsultar.addEventListener("click", function () {

            executarOperacao(function () {

                return consultarOrganizacao(cliente.id_cliente);

            });

        });

        celulaAcoes.appendChild(botaoConsultar);

        linha.appendChild(celulaAcoes);

        corpoTabela.appendChild(linha);

    }

}


// Atualização dos dados da interface

async function atualizarInterface() {

    const resultados = await Promise.allSettled([

        renderizarOrganizacoes(),
        atualizarIndicadoresClientes()

    ]);

    const falha = resultados.find(
        resultado => resultado.status === "rejected"
    );

    if (falha) {

        throw falha.reason;

    }

}


// Carregamento dos segmentos

async function carregarSegmentosFormulario() {

    const segmentos = await listarSegmentos();

    campoSegmento.innerHTML = "";

    campoSegmento.add(new Option("Selecione", ""));

    for (const segmento of segmentos) {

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


campoUf.addEventListener("change", function () {

    campoRegiao.value =
        obterRegiaoPorUf(campoUf.value) || "";

});


// Configuração dos modos do formulário

function definirModoFormularioOrganizacao(modo) {

    modoFormularioOrganizacao = modo;

    const modoConsulta = modo === "consulta";

    const modoEdicao = modo === "edicao";

    const gruposCampos =
        formularioOrganizacao.querySelectorAll("fieldset");

    for (const grupo of gruposCampos) {

        grupo.disabled = modoConsulta;

    }

    const campos =
        formularioOrganizacao.querySelectorAll(
            "fieldset input, fieldset select, fieldset textarea"
        );

    for (const campo of campos) {

        campo.disabled =
            modoEdicao && campo !== campoSegmento;

    }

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

    botaoEditarOrganizacao.hidden = !modoConsulta;

    botaoExcluirOrganizacao.hidden = !modoConsulta;

    botaoSalvarOrganizacao.hidden = modoConsulta;

    botaoCancelarOrganizacao.textContent =
        modoConsulta ? "Fechar" : "Cancelar";

}


// Abertura do formulário de cadastro

botaoNovaOrganizacao.addEventListener("click", function () {

    executarOperacao(async function () {

        definirModoFormularioOrganizacao("cadastro");

        formularioOrganizacao.reset();

        mensagemFormulario.textContent = "";

        await carregarSegmentosFormulario();

        carregarUfsFormulario();

        cadastroAlterado = false;

        idOrganizacaoSelecionada = null;

        segmentoOriginal = null;

        modalOrganizacao.showModal();

    });

});


// Monitoramento de alterações

formularioOrganizacao.addEventListener("input", function () {

    cadastroAlterado = true;

});

formularioOrganizacao.addEventListener("change", function () {

    cadastroAlterado = true;

});


// Consulta de organização

async function consultarOrganizacao(idCliente) {

    const cliente = await buscarClientePorId(idCliente);

    if (!cliente) {

        throw new Error("Organização não encontrada.");

    }

    await carregarSegmentosFormulario();

    formularioOrganizacao.reset();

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

    idOrganizacaoSelecionada = cliente.id_cliente;

    segmentoOriginal = cliente.id_segmento;

    definirModoFormularioOrganizacao("consulta");

    if (!modalOrganizacao.open) {

        modalOrganizacao.showModal();

    }

    botaoCancelarOrganizacao.focus();

}


// Cancelamento do formulário

async function cancelarCadastroOrganizacao() {

    if (modoFormularioOrganizacao === "edicao") {

        const existemAlteracoes =
            Number(campoSegmento.value) !== segmentoOriginal;

        if (existemAlteracoes) {

            const confirmar = window.confirm(
                "Existem alterações não salvas. Deseja cancelar a edição?"
            );

            if (!confirmar) {

                return;

            }

        }

        await consultarOrganizacao(idOrganizacaoSelecionada);

        return;

    }

    if (
        modoFormularioOrganizacao === "cadastro"
        && cadastroAlterado
    ) {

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


botaoCancelarOrganizacao.addEventListener("click", function () {

    executarOperacao(cancelarCadastroOrganizacao);

});


modalOrganizacao.addEventListener("cancel", function (evento) {

    evento.preventDefault();

    executarOperacao(cancelarCadastroOrganizacao);

});


// Atualização após gravação confirmada

async function concluirOperacao(mensagem, idConsulta = null) {

    let aviso = "";

    try {

        await atualizarInterface();

    } catch (erro) {

        aviso = "\nNão foi possível atualizar a interface. " +
            "Recarregue a página.";

    }

    if (idConsulta !== null) {

        try {

            await consultarOrganizacao(idConsulta);

        } catch (erro) {

            modalOrganizacao.close();

            aviso = "\nNão foi possível recarregar os dados. " +
                "Recarregue a página.";

        }

    }

    window.alert(mensagem + aviso);

}


// Cadastro e direcionamento da edição

formularioOrganizacao.addEventListener("submit", function (evento) {

    evento.preventDefault();

    executarOperacao(async function () {

        if (modoFormularioOrganizacao === "edicao") {

            await salvarEdicaoOrganizacao();

            return;

        }

        if (modoFormularioOrganizacao !== "cadastro") {

            return;

        }

        mensagemFormulario.textContent = "";

        const dados = Object.fromEntries(
            new FormData(formularioOrganizacao)
        );

        if (!validarCnpj(dados.cnpj)) {

            throw new Error("CNPJ inválido.");

        }

        if (!window.confirm("Confirma os dados informados?")) {

            return;

        }

        if (!window.confirm(
            "Deseja efetivar o cadastro da organização?"
        )) {

            return;

        }

        await cadastrarCliente(dados);

        formularioOrganizacao.reset();

        cadastroAlterado = false;

        modalOrganizacao.close();

        await concluirOperacao(
            "Organização cadastrada com sucesso. " +
            "Aguardando aprovação cadastral."
        );

    });

});


// Abertura do modo de edição

botaoEditarOrganizacao.addEventListener("click", function () {

    if (
        operacaoEmAndamento
        || modoFormularioOrganizacao !== "consulta"
    ) {

        return;

    }

    cadastroAlterado = false;

    mensagemFormulario.textContent = "";

    definirModoFormularioOrganizacao("edicao");

    campoSegmento.focus();

});


// Salvamento da edição

async function salvarEdicaoOrganizacao() {

    mensagemFormulario.textContent = "";

    const idSegmento = Number(campoSegmento.value);

    if (!Number.isInteger(idSegmento) || idSegmento <= 0) {

        throw new Error("Selecione um segmento válido.");

    }

    if (segmentoOriginal === idSegmento) {

        mensagemFormulario.textContent =
            "Nenhuma alteração cadastral realizada.";

        return;

    }

    if (!window.confirm("Confirma os dados alterados?")) {

        return;

    }

    if (!window.confirm(
        "Deseja salvar as alterações cadastrais?"
    )) {

        return;

    }

    await atualizarCliente(idOrganizacaoSelecionada, {

        id_segmento: idSegmento

    });

    cadastroAlterado = false;

    await concluirOperacao(
        "Organização atualizada com sucesso.",
        idOrganizacaoSelecionada
    );

}


// Exclusão de organização

botaoExcluirOrganizacao.addEventListener("click", function () {

    executarOperacao(async function () {

        if (modoFormularioOrganizacao !== "consulta") {

            return;

        }

        mensagemFormulario.textContent = "";

        const cliente = await buscarClientePorId(
            idOrganizacaoSelecionada
        );

        if (!cliente) {

            throw new Error("Organização não encontrada.");

        }

        if (cliente.situacao !== "inativo") {

            throw new Error(
                "Somente organizações inativas podem ser excluídas."
            );

        }

        if (!window.confirm(
            "Deseja excluir a organização " +
            cliente.razao_social + "?"
        )) {

            return;

        }

        if (!window.confirm(
            "Confirma a exclusão definitiva desta organização?"
        )) {

            return;

        }

        await excluirCliente(cliente.id_cliente);

        cadastroAlterado = false;

        idOrganizacaoSelecionada = null;

        segmentoOriginal = null;

        formularioOrganizacao.reset();

        modalOrganizacao.close();

        await concluirOperacao(
            "Organização excluída com sucesso."
        );

    });

});


// Inicialização dos dados reais da aplicação

executarOperacao(atualizarInterface);