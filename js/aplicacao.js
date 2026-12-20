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



    // Configura o formulário para cadastro ou consulta de organizações

    
    function definirModoFormularioOrganizacao(modo) {

        modoFormularioOrganizacao = modo;

        const modoConsulta = modo === "consulta";

        const gruposCampos =
            formularioOrganizacao.querySelectorAll("fieldset");

        for (const grupo of gruposCampos) {
            grupo.disabled = modoConsulta;
        }

        tituloModalOrganizacao.textContent = modoConsulta
            ? "Consultar organização"
            : "Cadastrar organização";

        botaoSalvarOrganizacao.hidden = modoConsulta;

        botaoCancelarOrganizacao.textContent = modoConsulta
            ? "Fechar"
            : "Cancelar";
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

    definirModoFormularioOrganizacao("consulta");

    modalOrganizacao.showModal();
}




