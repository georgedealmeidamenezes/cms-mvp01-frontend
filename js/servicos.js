// CMS - MVP 01 - Customer Management
// Serviços de consulta aos dados simulados




// listagem de clientes

function listarClientes() {
    return [...clientesSimulados];
}


// listagem de segmentos econômicos

function listarSegmentos(){
    return [...segmentosSimulados];
}



// Consulta de clientes por identificador

function buscarClientePorId(idCliente) {

    return clientesSimulados.find(function (cliente) {

        return cliente.id_cliente === idCliente;

    }) ?? null;
}

// Listagem de segmentos econômicos

function buscarSegmentoPorId(idSegmento){

    return segmentosSimulados.find(function (segmento) {

        return segmento.id_segmento === idSegmento;
    }) ?? null;

}

// Consulta de clientes por situação cadastral 

function listarClientesPorSituacao(situacao){

    return clientesSimulados.filter(function (cliente){
        return cliente.situacao === situacao;
    });

}

// Indicadores gerenciais de clientes

function obterIndicadoresClientes(){
    return {

        total_clientes: listarClientes().length,

        clientes_ativos: listarClientesPorSituacao("ativo").length,

        clientes_inativos: listarClientesPorSituacao("inativo").length, 

    };
}


// Associação entre unidades federativas e regiões

const regioesPorUf = {
    AC: "Norte",
    AL: "Nordeste",
    AP: "Norte",
    AM: "Norte",
    BA: "Nordeste",
    CE: "Nordeste",
    DF: "Centro-Oeste",
    ES: "Sudeste",
    GO: "Centro-Oeste",
    MA: "Nordeste",
    MT: "Centro-Oeste",
    MS: "Centro-Oeste",
    MG: "Sudeste",
    PA: "Norte",
    PB: "Nordeste",
    PR: "Sul",
    PE: "Nordeste",
    PI: "Nordeste",
    RJ: "Sudeste",
    RN: "Nordeste",
    RS: "Sul",
    RO: "Norte",
    RR: "Norte",
    SC: "Sul",
    SP: "Sudeste",
    SE: "Nordeste",
    TO: "Norte"
};

function obterRegiaoPorUf(uf) {

    return Object.hasOwn(regioesPorUf, uf)
        ? regioesPorUf[uf]
        : null;

}


// Validação do CNPJ numérico

function validarCnpj(cnpj) {

    cnpj = String(cnpj).trim();

    if (!/^(\d{14}|\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2})$/.test(cnpj)) {
        return false;
    }

    cnpj = cnpj.replace(/\D/g, "");

    if (/^(\d)\1{13}$/.test(cnpj)) {
        return false;
    }

    function calcularDigito(base, pesos) {

        let soma = 0;

        for (let i = 0; i < pesos.length; i++) {
            soma += Number(base[i]) * pesos[i];
        }

        const resto = soma % 11;

        return resto < 2 ? 0 : 11 - resto;
    }

    const primeiroDigito = calcularDigito(
        cnpj,
        [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
    );

    const segundoDigito = calcularDigito(
        cnpj,
        [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
    );

    return primeiroDigito === Number(cnpj[12])
        && segundoDigito === Number(cnpj[13]);

}



// Controle sequencial dos identificadores

let proximoIdCliente = Math.max(
    0,
    ...clientesSimulados.map(cliente => cliente.id_cliente)
) + 1;


// Cadastro de uma nova organização

function cadastrarCliente(dados) {

    const camposObrigatorios = [
        "cnpj",
        "razao_social",
        "id_segmento",
        "cep",
        "logradouro",
        "numero",
        "bairro",
        "municipio",
        "uf"
    ];

    for (const campo of camposObrigatorios) {

        if (!String(dados[campo] ?? "").trim()) {
            throw new Error("Campo obrigatório: " + campo);
        }

    }

    const cnpj = String(dados.cnpj).trim();

    if (!validarCnpj(cnpj)) {
        throw new Error("CNPJ inválido.");
    }

    const cnpjNormalizado = cnpj.replace(/\D/g, "");

    const cnpjDuplicado = clientesSimulados.some(cliente =>
        cliente.cnpj.replace(/\D/g, "") === cnpjNormalizado
    );

    if (cnpjDuplicado) {
        throw new Error("CNPJ já cadastrado.");
    }

    const razaoSocial = dados.razao_social.trim().replace(/\s+/g, " ");

    const razaoSocialDuplicada = clientesSimulados.some(cliente =>
        cliente.razao_social.trim().replace(/\s+/g, " ").toUpperCase()
        === razaoSocial.toUpperCase()
    );

    if (razaoSocialDuplicada) {
        throw new Error("Razão social já cadastrada.");
    }

    const idSegmento = Number(dados.id_segmento);

    if (!buscarSegmentoPorId(idSegmento)) {
        throw new Error("Segmento inválido.");
    }

    const uf = dados.uf.trim().toUpperCase();
    const regiao = obterRegiaoPorUf(uf);

    if (!regiao) {
        throw new Error("UF inválida.");
    }

    const cep = dados.cep.trim();

    if (!/^\d{5}-?\d{3}$/.test(cep)) {
        throw new Error("CEP inválido.");
    }

    const email = (dados.email || "").trim();
    const telefone = (dados.telefone || "").trim();

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error("E-mail inválido.");
    }

    const dataAtual = new Date().toISOString().slice(0, 10);

    const novoCliente = {

        id_cliente: proximoIdCliente,
        razao_social: razaoSocial,
        nome_fantasia: (dados.nome_fantasia || "").trim(),

        cnpj: cnpjNormalizado.replace(
            /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
            "$1.$2.$3/$4-$5"
        ),

        id_segmento: idSegmento,
        uf: uf,
        regiao: regiao,

        situacao: "inativo",
        situacao_aprovacao: "pendente",

        endereco_oficial: {
            cep: cep,
            logradouro: dados.logradouro.trim(),
            numero: dados.numero.trim(),
            complemento: (dados.complemento || "").trim(),
            bairro: dados.bairro.trim(),
            municipio: dados.municipio.trim(),
            uf: uf,
            origem: "manual"
        },

        contato_oficial: email || telefone ? {
            email: email,
            telefone: telefone,
            origem: "manual"
        } : null,

        data_criacao: dataAtual,
        data_atualizacao: dataAtual

    };

    clientesSimulados.push(novoCliente);

    proximoIdCliente++;

    return novoCliente;

}


    // Atualiza os dados cadastrais permitidos de uma organização
    
    // Preserva a identificação, os dados oficiais e a situação cadastral

    function atualizarCliente(idCliente, dados) {

        // Localiza a organização que será atualizada

        const cliente = buscarClientePorId(Number(idCliente));

        if (!cliente) {
            throw new Error("Organização não encontrada.");
        }

        // Valida os dados recebidos para atualização

        if (!dados || typeof dados !== "object" || Array.isArray(dados)) {
            throw new Error("Dados de atualização inválidos.");
        }

        // Restringe a atualização aos campos expressamente permitidos

        const camposPermitidos = ["id_segmento"];

        for (const campo of Object.keys(dados)) {

            if (!camposPermitidos.includes(campo)) {
                throw new Error("Campo protegido contra alteração: " + campo);
            }
        }

        // Valida o segmento informado

        const idSegmento = Number(dados.id_segmento);

        if (!Number.isInteger(idSegmento) || idSegmento <= 0) {
            throw new Error("Segmento inválido.");
        }

        const segmento = buscarSegmentoPorId(idSegmento);

        if (!segmento) {
            throw new Error("Segmento inválido.");
        }

        // Evita atualização quando não existem alterações cadastrais

        if (cliente.id_segmento === idSegmento) {
            return cliente;
        }

        // Efetiva a atualização após todas as validações

        cliente.id_segmento = idSegmento;

        cliente.data_atualizacao =
            new Date().toISOString().slice(0, 10);

        return cliente;
    }


    // Exclui uma organização inativa da base de dados simulada.
    
    
    function excluirCliente(idCliente) {

        // Normaliza e valida o identificador da organização.
        const id = Number(idCliente);

        if (!Number.isSafeInteger(id) || id <= 0) {
            throw new Error("Identificador de organização inválido.");
        }

        // Localiza a posição da organização na base simulada.
        const indice = clientesSimulados.findIndex(
            cliente => cliente.id_cliente === id
        );

        // Impede a exclusão de organizações inexistentes.
        if (indice === -1) {
            throw new Error("Organização não encontrada.");
        }

        const cliente = clientesSimulados[indice];

        // Protege organizações que não estejam inativas.
        if (cliente.situacao !== "inativo") {
            throw new Error(
                "Somente organizações inativas podem ser excluídas."
            );
        }

        // Remove exclusivamente a organização selecionada.
        const [clienteExcluido] = clientesSimulados.splice(indice, 1);

        // Retorna o registro excluído, preservando a sequência de IDs.
        return clienteExcluido;
    }