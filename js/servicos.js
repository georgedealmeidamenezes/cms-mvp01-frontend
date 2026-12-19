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