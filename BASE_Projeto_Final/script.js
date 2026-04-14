let idEdicao = null;
let idPedidoEdicao = null;
let idClienteEdicao = null;
let listaPrecosProdutos = {};

const formProduto = document.getElementById("formProduto");
const formPedido = document.getElementById("formPedido");
const formCliente = document.getElementById("formCliente");

const mensagemProduto = document.getElementById("mensagemProduto");
const mensagemPedido = document.getElementById("mensagemPedido");
const mensagemCliente = document.getElementById("mensagemCliente");

function carregarProdutos() {
  const corpoTabela = document.querySelector("#tabelaProdutos tbody");
  if (!corpoTabela) return;

  fetch("http://localhost:3000/produto")
    .then((res) => res.json())
    .then((produtos) => {
      corpoTabela.innerHTML = "";
      produtos.forEach((p) => {
        corpoTabela.innerHTML += `
          <tr>
            <td>${p.ID}</td>
            <td>${p.NOME}</td>
            <td>R$ ${p.PRECO}</td>
            <td>${p.ESTOQUE}</td>
            <td>
              <button onclick="preencherFormulario(${p.ID}, '${p.NOME}', ${p.PRECO}, ${p.ESTOQUE})">Editar</button>
              <button onclick="excluirProduto(${p.ID})" style="background-color: red; color: white; border: none; cursor: pointer;">Excluir</button>
            </td>
          </tr>`;
      });
    })
    .catch((err) => console.error("Erro ao carregar produtos:", err));
}

function preencherFormulario(id, nome, preco, estoque) {
  const inputNome = document.getElementById("nome");
  const inputPreco = document.getElementById("preco");
  const inputEstoque = document.getElementById("estoque");
  if (!inputNome || !inputPreco || !inputEstoque) return;

  inputNome.value = nome;
  inputPreco.value = preco.toFixed(2);
  inputEstoque.value = estoque;

  idEdicao = id;
  const btnSalvar = document.getElementById("btnSalvar");
  if (btnSalvar) btnSalvar.innerText = "Atualizar Produto";
  const btnCancelar = document.getElementById("btnCancelar");
  if (btnCancelar) btnCancelar.style.display = "inline-block";
}

function cancelarEdicao() {
  idEdicao = null;
  if (formProduto) formProduto.reset();
  const btnSalvar = document.getElementById("btnSalvar");
  if (btnSalvar) btnSalvar.innerText = "Cadastrar Produto";
  const btnCancelar = document.getElementById("btnCancelar");
  if (btnCancelar) btnCancelar.style.display = "none";
  if (mensagemProduto) mensagemProduto.innerText = "";
}

function excluirProduto(id) {
  if (!confirm("Tem certeza que deseja excluir este produto?")) return;
  fetch(`http://localhost:3000/produto/${id}`, { method: "DELETE" })
    .then((res) => res.json())
    .then((dados) => {
      alert(dados.mensagem);
      carregarProdutos();
    })
    .catch((err) => console.error("Erro ao excluir:", err));
}

async function carregarSelects() {
  listaPrecosProdutos = {};

  const selectP = document.getElementById("selectProduto");
  if (selectP) {
    try {
      const resProdutos = await fetch("http://localhost:3000/produto");
      const produtos = await resProdutos.json();
      selectP.innerHTML = '<option value="">Selecione um produto...</option>';
      produtos.forEach((p) => {
        listaPrecosProdutos[p.ID] = p.PRECO || p.VALOR_TOTAL || p.PRECO;
        selectP.innerHTML += `<option value="${p.ID}">${p.NOME || p.PRODUTO}</option>`;
      });
    } catch (error) {
      console.error("Erro ao popular o select de produto:", error);
    }
  }

  const selectClienteEl = document.getElementById("selectCliente");
  if (selectClienteEl) {
    try {
      const resposta = await fetch("http://localhost:3000/cliente");
      const clientes = await resposta.json();
      selectClienteEl.innerHTML = '<option value="">Selecione um cliente...</option>';
      clientes.forEach((c) => {
        const option = document.createElement("option");
        option.value = c.ID;
        option.text = c.NOME;
        selectClienteEl.appendChild(option);
      });
    } catch (error) {
      console.error("Erro ao popular o select de clientes:", error);
    }
  }
}

function atualizarTotal() {
  const selectP = document.getElementById("selectProduto");
  const campoTotal = document.getElementById("valorTotal");
  const quantidade = document.getElementById("quantidade");
  if (!selectP || !campoTotal || !quantidade) return;

  const idProd = selectP.value;
  const qtd = quantidade.value;
  if (idProd && listaPrecosProdutos[idProd]) {
    const total = listaPrecosProdutos[idProd] * qtd;
    campoTotal.value = total.toFixed(2);
  } else {
    campoTotal.value = "";
  }
}

function carregarPedidos() {
  const corpoTabela = document.querySelector("#tabelaPedidos tbody");
  if (!corpoTabela) return;

  fetch("http://localhost:3000/pedido")
    .then((res) => res.json())
    .then((pedidos) => {
      corpoTabela.innerHTML = "";
      pedidos.forEach((p) => {
        let corStatus = "black";
        if (p.STATUS === "Pago") corStatus = "green";
        if (p.STATUS === "Pendente") corStatus = "orange";
        if (p.STATUS === "Cancelado") corStatus = "red";

        corpoTabela.innerHTML += `
          <tr>
            <td>${p.ID}</td>
            <td>${p.CLIENTE}</td>
            <td>${p.PRODUTO}</td>
            <td>R$ ${p.VALOR_TOTAL}</td>
            <td style="color: ${corStatus}; font-weight: bold;">${p.STATUS}</td>
            <td>
              <button onclick="preencherFormPedido(${p.ID}, ${p.ID_CLIENTE}, ${p.ID_PRODUTO}, ${p.VALOR_TOTAL}, '${p.STATUS}')">Editar</button>
              <button onclick="excluirPedido(${p.ID})" style="background-color: red; color: white;">Excluir</button>
            </td>
          </tr>`;
      });
    })
    .catch((err) => console.error("Erro ao carregar pedidos:", err));
}

function preencherFormPedido(id, idCliente, idProduto, valor, status) {
  idPedidoEdicao = id;
  const selectClienteEl = document.getElementById("selectCliente");
  const selectProdutoEl = document.getElementById("selectProduto");
  const campoValor = document.getElementById("valorTotal");
  const selectStatus = document.getElementById("selectStatus");

  if (selectClienteEl) selectClienteEl.value = idCliente;
  if (selectProdutoEl) selectProdutoEl.value = idProduto;
  if (campoValor) campoValor.value = Number(valor).toFixed(2);
  if (selectStatus) selectStatus.value = status;

  const btnFinalizar = document.getElementById("btnFinalizar");
  if (btnFinalizar) btnFinalizar.innerText = "Atualizar Pedido";
  const btnCancelarPedido = document.getElementById("btnCancelarPedido");
  if (btnCancelarPedido) btnCancelarPedido.style.display = "inline";
}

function excluirPedido(id) {
  if (!confirm("Tem certeza que deseja excluir este pedido?")) return;
  fetch(`http://localhost:3000/pedido/${id}`, { method: "DELETE" })
    .then((res) => res.json())
    .then((dados) => {
      alert(dados.mensagem);
      carregarPedidos();
    })
    .catch((err) => console.error("Erro ao excluir:", err));
}

function cancelarEdicaoPedido() {
  idPedidoEdicao = null;
  if (formPedido) formPedido.reset();
  const btnFinalizar = document.getElementById("btnFinalizar");
  if (btnFinalizar) btnFinalizar.innerText = "Finalizar Pedido";
  const btnCancelarPedido = document.getElementById("btnCancelarPedido");
  if (btnCancelarPedido) btnCancelarPedido.style.display = "none";
  if (mensagemPedido) mensagemPedido.innerText = "";
}

function carregarClientes() {
  const corpoTabela = document.querySelector("#tabelaClientes tbody");
  if (!corpoTabela) return;

  fetch("http://localhost:3000/cliente")
    .then((res) => res.json())
    .then((clientes) => {
      corpoTabela.innerHTML = "";
      clientes.forEach((c) => {
        const dataFormatada = new Date(c.DATA_NASC).toLocaleDateString("pt-BR");
        corpoTabela.innerHTML += `
          <tr>
            <td>${c.ID}</td>
            <td>${c.NOME}</td>
            <td>${c.EMAIL}</td>
            <td>${dataFormatada}</td>
            <td>${c.TELEFONE}</td>
            <td>${c.LOGIN}</td>
            <td>${c.SENHA}</td>
            <td>
              <button onclick="preencherFormCliente(${c.ID}, '${c.NOME}', '${c.DATA_NASC.split("T")[0]}', '${c.EMAIL}', '${c.TELEFONE}', '${c.LOGIN}', '${c.SENHA}')">Editar</button>
              <button onclick="excluirCliente(${c.ID})" style="background-color: red; color: white;">Excluir</button>
            </td>
          </tr>`;
      });
    })
    .catch((err) => console.error("Erro ao carregar clientes:", err));
}

function excluirCliente(id) {
  if (!confirm("Tem certeza que deseja excluir este cliente?")) return;
  fetch(`http://localhost:3000/cliente/${id}`, { method: "DELETE" })
    .then((res) => res.json())
    .then((dados) => {
      alert(dados.mensagem);
      carregarClientes();
      carregarSelects();
    })
    .catch((err) => console.error("Erro ao excluir:", err));
}

function preencherFormCliente(id, nome, data, email, tel, usuario, senha) {
  idClienteEdicao = id;
  const cliNome = document.getElementById("cliNome");
  const cliDataNasc = document.getElementById("cliDataNasc");
  const cliEmail = document.getElementById("cliEmail");
  const cliTelefone = document.getElementById("cliTelefone");
  const cliUser = document.getElementById("cliUser");
  const cliPass = document.getElementById("cliPass");

  if (cliNome) cliNome.value = nome;
  if (cliDataNasc) cliDataNasc.value = data;
  if (cliEmail) cliEmail.value = email;
  if (cliTelefone) cliTelefone.value = tel;
  if (cliUser) cliUser.value = usuario;
  if (cliPass) cliPass.value = senha;

  const btnSalvarCliente = document.getElementById("btnSalvarCliente");
  if (btnSalvarCliente) btnSalvarCliente.innerText = "Atualizar Cliente";
  const btnCancelarCliente = document.getElementById("btnCancelarCliente");
  if (btnCancelarCliente) btnCancelarCliente.style.display = "inline";
}

function cancelarEdicaoCliente() {
  idClienteEdicao = null;
  if (formCliente) formCliente.reset();
  const btnSalvarCliente = document.getElementById("btnSalvarCliente");
  if (btnSalvarCliente) btnSalvarCliente.innerText = "Cadastrar Cliente";
  const btnCancelarCliente = document.getElementById("btnCancelarCliente");
  if (btnCancelarCliente) btnCancelarCliente.style.display = "none";
  if (mensagemCliente) mensagemCliente.innerText = "";
}

if (formProduto) {
  carregarProdutos();
  formProduto.addEventListener("submit", (event) => {
    event.preventDefault();
    const dados = {
      NOME: document.getElementById("nome").value,
      PRECO: parseFloat(document.getElementById("preco").value),
      ESTOQUE: parseInt(document.getElementById("estoque").value, 10),
    };
    const btn = document.getElementById("btnSalvar");
    if (btn) {
      btn.disabled = true;
      btn.innerText = "Processando...";
    }
    const url = idEdicao ? `http://localhost:3000/produto/${idEdicao}` : "http://localhost:3000/produto";
    const method = idEdicao ? "PUT" : "POST";
    fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    })
      .then((res) => res.json())
      .then((resultado) => {
        if (!idEdicao) {
          if (mensagemProduto) mensagemProduto.innerText = "Produto cadastrado com sucesso! ID: " + resultado.id;
          formProduto.reset();
        }
        carregarProdutos();
        cancelarEdicao();
      })
      .catch((error) => {
        console.error("Erro ao cadastrar:", error);
        if (mensagemProduto) mensagemProduto.innerText = "Erro ao conectar com o servidor.";
      })
      .finally(() => {
        if (btn) {
          btn.disabled = false;
          btn.innerText = idEdicao ? "Atualizar Produto" : "Cadastrar Produto";
        }
      });
  });
  const btnCancelar = document.getElementById("btnCancelar");
  if (btnCancelar) btnCancelar.addEventListener("click", cancelarEdicao);
}

if (formPedido) {
  carregarSelects();
  carregarPedidos();
  formPedido.addEventListener("submit", (e) => {
    e.preventDefault();
    const dados = {
      id_cliente: document.getElementById("selectCliente").value,
      id_produto: document.getElementById("selectProduto").value,
      valor_total: document.getElementById("valorTotal").value,
      status: document.getElementById("selectStatus").value,
    };
    const metodo = idPedidoEdicao ? "PUT" : "POST";
    const url = idPedidoEdicao ? `http://localhost:3000/pedido/${idPedidoEdicao}` : "http://localhost:3000/pedido";
    fetch(url, {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    })
      .then((res) => res.json())
      .then(() => {
        if (mensagemPedido) mensagemPedido.innerText = idPedidoEdicao ? "Pedido Atualizado!" : "Pedido Realizado!";
        idPedidoEdicao = null;
        formPedido.reset();
        const btnFinalizar = document.getElementById("btnFinalizar");
        if (btnFinalizar) btnFinalizar.innerText = "Finalizar Pedido";
        const btnCancelarPedido = document.getElementById("btnCancelarPedido");
        if (btnCancelarPedido) btnCancelarPedido.style.display = "none";
        carregarPedidos();
      })
      .catch((err) => {
        console.error("Erro ao salvar pedido:", err);
        if (mensagemPedido) mensagemPedido.innerText = "Erro ao conectar com o servidor.";
      });
  });
  const btnCancelarPedido = document.getElementById("btnCancelarPedido");
  if (btnCancelarPedido) btnCancelarPedido.addEventListener("click", cancelarEdicaoPedido);
  const selectProdutoEl = document.getElementById("selectProduto");
  if (selectProdutoEl) selectProdutoEl.addEventListener("change", atualizarTotal);
  const quantidadeEl = document.getElementById("quantidade");
  if (quantidadeEl) quantidadeEl.addEventListener("input", atualizarTotal);
}

if (formCliente) {
  carregarClientes();
  formCliente.addEventListener("submit", (e) => {
    e.preventDefault();
    const dados = {
      nome: document.getElementById("cliNome").value,
      data_nasc: document.getElementById("cliDataNasc").value,
      email: document.getElementById("cliEmail").value,
      telefone: document.getElementById("cliTelefone").value,
      login: document.getElementById("cliUser").value,
      senha: document.getElementById("cliPass").value,
    };
    const metodo = idClienteEdicao ? "PUT" : "POST";
    const url = idClienteEdicao ? `http://localhost:3000/cliente/${idClienteEdicao}` : "http://localhost:3000/cliente";
    fetch(url, {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    })
      .then((res) => res.json())
      .then(() => {
        if (mensagemCliente) mensagemCliente.innerText = idClienteEdicao ? "Cliente atualizado!" : "Cliente cadastrado!";
        idClienteEdicao = null;
        formCliente.reset();
        const btnSalvarCliente = document.getElementById("btnSalvarCliente");
        if (btnSalvarCliente) btnSalvarCliente.innerText = "Cadastrar Cliente";
        const btnCancelarCliente = document.getElementById("btnCancelarCliente");
        if (btnCancelarCliente) btnCancelarCliente.style.display = "none";
        carregarClientes();
        carregarSelects();
      })
      .catch((err) => {
        console.error("Erro ao salvar cliente:", err);
        if (mensagemCliente) mensagemCliente.innerText = "Erro ao conectar com o servidor.";
      });
  });
  const btnCancelarCliente = document.getElementById("btnCancelarCliente");
  if (btnCancelarCliente) btnCancelarCliente.addEventListener("click", cancelarEdicaoCliente);
}
