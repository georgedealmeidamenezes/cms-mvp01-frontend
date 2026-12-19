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