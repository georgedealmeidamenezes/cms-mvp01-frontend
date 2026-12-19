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

        corpoTabela.appendChild(linha);

    });

}

renderizarOrganizacoes();




















// Verificação preliminar da integração dos serviços

// console.log("Clientes cadastrados:", listarClientes().length);

// console.log("Segmentos cadastrados:", listarSegmentos().length);

// console.table(obterIndicadoresClientes());


