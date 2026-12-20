// CMS - MVP 01 - Customer Management
// Serviços de comunicação com a API REST Flask

const URL_API = "http://127.0.0.1:5000/api/v1";


// Comunicação HTTP centralizada

async function requisitarApi(rota, metodo = "GET", dados) {

    const opcoes = {
        method: metodo
    };

    if (dados !== undefined) {

        opcoes.headers = {
            "Content-Type": "application/json"
        };

        opcoes.body = JSON.stringify(dados);

    }

    let resposta;

    try {

        resposta = await fetch(
            URL_API + rota,
            opcoes
        );

    } catch (erro) {

        throw new Error(
            "Não foi possível estabelecer comunicação com o servidor."
        );

    }

    let resultado;

    try {

        resultado = await resposta.json();

    } catch (erro) {

        throw new Error(
            "Resposta inválida do servidor. HTTP " + resposta.status
        );

    }

    if (!resposta.ok) {

        throw new Error(
            resultado?.erro ?? "Erro HTTP " + resposta.status
        );

    }

    return resultado;

}


// Listagem de clientes

async function listarClientes() {

    return await requisitarApi("/clientes");

}


// Listagem dos segmentos econômicos

async function listarSegmentos() {

    return await requisitarApi("/segmentos-clientes");

}


// Consulta de clientes por identificador

async function buscarClientePorId(idCliente) {

    return await requisitarApi(
        "/clientes/" + idCliente
    );

}


// Consulta de segmentos por identificador

async function buscarSegmentoPorId(idSegmento, segmentos) {

    const lista = segmentos ?? await listarSegmentos();

    return lista.find(
        segmento =>
            segmento.id_segmento === Number(idSegmento)
    ) ?? null;

}


// Consulta de clientes por situação

async function listarClientesPorSituacao(situacao) {

    const clientes = await listarClientes();

    return clientes.filter(
        cliente => cliente.situacao === situacao
    );

}


// Indicadores gerenciais

async function obterIndicadoresClientes() {

    return await requisitarApi("/clientes/resumo");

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


// Validação preventiva do CNPJ numérico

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


// Cadastro de uma organização

async function cadastrarCliente(dados) {

    const payload = {

        cnpj: dados.cnpj,
        razao_social: dados.razao_social,
        nome_fantasia: dados.nome_fantasia ?? "",
        id_segmento: Number(dados.id_segmento),
        cep: dados.cep,
        logradouro: dados.logradouro,
        numero: dados.numero,
        complemento: dados.complemento ?? "",
        bairro: dados.bairro,
        municipio: dados.municipio,
        uf: dados.uf,
        email: dados.email ?? "",
        telefone: dados.telefone ?? ""

    };

    return await requisitarApi(
        "/clientes",
        "POST",
        payload
    );

}


// Atualização cadastral

async function atualizarCliente(idCliente, dados) {

    return await requisitarApi(
        "/clientes/" + idCliente,
        "PUT",
        {
            id_segmento: Number(dados.id_segmento)
        }
    );

}


// Exclusão de uma organização

async function excluirCliente(idCliente) {

    return await requisitarApi(
        "/clientes/" + idCliente,
        "DELETE"
    );

}