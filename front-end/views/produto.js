import { checarAutenticacao, obterUsuarioLogado } from "../utilitários/auth.js";
import { getProdutos, inativarProduto, postProduto, uploadImagemProduto } from "../js/api/services.js";

// 1. Garante que o usuário está logado
checarAutenticacao();

const modal = document.getElementById("modal-produto");
const btnNovo = document.getElementById("btn-novo-produto");
const btnFechar = document.getElementById("btn-fechar-modal");
const btnCancelar = document.getElementById("btn-cancelar-produto");
const formProduto = document.getElementById("form-produto");

// Evento para abrir o modal
if (btnNovo) {
  btnNovo.addEventListener("click", () => {
    modal.classList.add("active");
  });
}

function fecharModal() {
  modal.classList.remove("active");
}

if (btnFechar) {
  btnFechar.addEventListener("click", fecharModal);
}

if (btnCancelar) {
  btnCancelar.addEventListener("click", fecharModal);
}

if (formProduto) {
  formProduto.addEventListener("submit", async (event) => {
    event.preventDefault();
    const botao = formProduto.querySelector("button[type=submit]");

    try {
      botao.disabled = true;
      await postProduto({
        nome: document.getElementById("nome").value.trim(),
        codigo_interno: `PROD-${Date.now()}`,
        categoria: document.getElementById("categoria").value,
        unidade_medida: "UN",
        localizacao_deposito: "A definir",
        custo: Number(document.getElementById("custo").value),
        estoque_minimo: Number(document.getElementById("estoque_minimo").value),
        estado_montagem: "NAO_APLICA"
      });
      formProduto.reset();
      modal.classList.remove("active");
      await carregarProdutos();
      alert("Produto cadastrado com sucesso!");
    } catch (err) {
      alert(err.message);
    } finally {
      botao.disabled = false;
    }
  });
}

// 2. Controla o que aparece na tela pelo perfil do usuário (RBAC)
const usuario = obterUsuarioLogado();
if (usuario && usuario.perfil === "OPERACIONAL") {
  const btnNovo = document.getElementById("btn-novo-produto");
  if (btnNovo) btnNovo.style.display = "none"; // Esconde botão de cadastro
}

// 3. Renderiza a tabela de produtos
async function carregarProdutos() {
  try {
    const res = await getProdutos();
    const tabela = document.getElementById("tbody-produtos");
    tabela.innerHTML = "";

    res.dados.forEach((prod) => {
      tabela.innerHTML += `
                <tr>
                  <td>
                    ${prod.imagem_url ? `<img class="produto-foto" src="${prod.imagem_url}" alt="${prod.nome}">` : '<span class="sem-foto">-</span>'}
                    <input type="file" id="file-${prod.id}" style="display:none" />
                    <button class="btn-upload" data-id="${prod.id}">Enviar Imagem</button>
                  </td>
                    <td>${prod.id}</td>
                    <td>${prod.nome}</td>
                    <td>${prod.categoria}</td>
                  <td>R$ ${Number(prod.custo || 0).toFixed(2)}</td>
                    <td>${prod.estoque_atual}</td>
                  <td><span class="status ${prod.ativo ? "status-ativo" : "status-inativo"}">${prod.ativo ? "Ativo" : "Inativo"}</span></td>
                    <td>
                    ${prod.ativo ? `<button class="btn-inativar" data-id="${prod.id}">Inativar</button>` : ""}
                    </td>
                </tr>
            `;
    });

    configurarBotoesUpload();
    configurarBotoesInativar();
  } catch (err) {
    alert(err.message);
  }
}

function configurarBotoesInativar() {
  document.querySelectorAll(".btn-inativar").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Deseja inativar este produto?")) return;
      try {
        await inativarProduto(btn.dataset.id);
        await carregarProdutos();
      } catch (err) {
        alert(err.message);
      }
    });
  });
}

function configurarBotoesUpload() {
  document.querySelectorAll(".btn-upload").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const id = e.target.getAttribute("data-id");
      const fileInput = document.getElementById(`file-${id}`);
      fileInput.click();

      fileInput.onchange = async () => {
        if (fileInput.files[0]) {
          try {
            await uploadImagemProduto(id, fileInput.files[0]);
            alert("Imagem enviada com sucesso!");
            carregarProdutos();
          } catch (err) {
            alert(err.message);
          }
        }
      };
    });
  });
}

document.addEventListener("DOMContentLoaded", carregarProdutos);
