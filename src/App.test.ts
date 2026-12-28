import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App.vue";
import { hikaru, hikaruStats, leaderboards } from "./test/fixtures";

function resposta(status: number, body: unknown) {
  return { ok: status >= 200 && status < 300, status, json: async () => body };
}

function instalarFetch(opcoes: { falha?: boolean } = {}) {
  const fn = vi.fn(async (url: string) => {
    if (url.endsWith("/leaderboards")) return opcoes.falha ? resposta(500, {}) : resposta(200, leaderboards);
    if (url.endsWith("/stats")) return url.includes("/hikaru/") ? resposta(200, hikaruStats) : resposta(404, {});
    if (url.endsWith("/player/hikaru")) return resposta(200, hikaru);
    return resposta(404, {});
  });
  vi.stubGlobal("fetch", fn);
  return fn;
}

async function montar() {
  const wrapper = mount(App);
  await flushPromises();
  return wrapper;
}

beforeEach(() => localStorage.clear());
afterEach(() => vi.unstubAllGlobals());

describe("App do Chess.com Leaderboards", () => {
  it("carrega a classificação de blitz", async () => {
    instalarFetch();
    const wrapper = await montar();
    expect(wrapper.findAll(".linha-jogador")).toHaveLength(4);
    expect(wrapper.text()).toContain("Top 50 · Blitz");
    expect(wrapper.text()).toContain("Nihal Sarin");
  });

  it("troca de modalidade", async () => {
    instalarFetch();
    const wrapper = await montar();
    await wrapper.find('[data-modalidade="daily"]').trigger("click");
    expect(wrapper.findAll(".linha-jogador")).toHaveLength(2);
    expect(wrapper.text()).toContain("FormerProdigy");
    expect(localStorage.getItem("chess-leaderboards:modalidade")).toBe('"daily"');
    await wrapper.find('[data-modalidade="live_rapid"]').trigger("click");
    expect(wrapper.text()).toContain("MagnusCarlsen");
    await wrapper.find('[data-modalidade="live_bullet"]').trigger("click");
    expect(wrapper.text()).toContain("ArkadiiKhromaev");
  });

  it("filtra pela busca", async () => {
    instalarFetch();
    const wrapper = await montar();
    await wrapper.find("#busca-lista").setValue("denl");
    expect(wrapper.findAll(".linha-jogador")).toHaveLength(1);
  });

  it("mostra estado vazio", async () => {
    instalarFetch();
    const wrapper = await montar();
    await wrapper.find("#busca-lista").setValue("ninguem-aqui");
    expect(wrapper.find(".state-empty").exists()).toBe(true);
  });

  it("filtra por título e país", async () => {
    instalarFetch();
    const wrapper = await montar();
    await wrapper.find("#filtro-titulo").setValue("sem-titulo");
    expect(wrapper.findAll(".linha-jogador")).toHaveLength(1);
    await wrapper.find("#filtro-titulo").setValue("");
    await wrapper.find("#filtro-pais").setValue("US");
    expect(wrapper.findAll(".linha-jogador")).toHaveLength(1);
    expect(wrapper.find(".linha-jogador").text()).toContain("Hikaru");
  });

  it("ordena por vitórias", async () => {
    instalarFetch();
    const wrapper = await montar();
    await wrapper.find("#ordem-lista").setValue("vitorias");
    expect(wrapper.findAll(".linha-jogador")[0].text()).toContain("Hikaru");
  });

  it("mostra erro e tenta novamente", async () => {
    instalarFetch({ falha: true });
    const wrapper = await montar();
    expect(wrapper.find(".state-error").exists()).toBe(true);
    instalarFetch();
    await wrapper.find(".state-error button").trigger("click");
    await flushPromises();
    expect(wrapper.findAll(".linha-jogador")).toHaveLength(4);
  });

  it("favorita e persiste", async () => {
    instalarFetch();
    const wrapper = await montar();
    await wrapper.find('[aria-label="Favoritar Hikaru"]').trigger("click");
    expect(wrapper.find(".favoritos").text()).toContain("Hikaru");
    expect(wrapper.find(".favoritos").text()).toContain("#3 em Blitz");
    expect(JSON.parse(localStorage.getItem("chess-leaderboards:favoritos") ?? "[]")).toHaveLength(1);
    await wrapper.find('[aria-label="Remover Hikaru dos favoritos"]').trigger("click");
    expect(wrapper.find(".favoritos").exists()).toBe(false);
  });

  it("restaura favoritos salvos e limpa", async () => {
    localStorage.setItem("chess-leaderboards:favoritos", JSON.stringify([{ username: "DenLaz", title: "GM" }]));
    instalarFetch();
    const wrapper = await montar();
    expect(wrapper.find(".favoritos").text()).toContain("DenLaz");
    await wrapper.findAll("button").find((b) => b.text() === "Limpar")!.trigger("click");
    expect(wrapper.find(".favoritos").exists()).toBe(false);
  });

  it("abre o jogador pela classificação com estatísticas", async () => {
    instalarFetch();
    const wrapper = await montar();
    await wrapper.findAll(".link-jogador").find((b) => b.text().includes("Hikaru"))!.trigger("click");
    await flushPromises();
    const perfil = wrapper.find('[data-testid="perfil"]');
    expect(perfil.text()).toContain("Hikaru Nakamura");
    expect(perfil.text()).toContain("Legend");
    expect(perfil.text()).toContain("2814");
    expect(perfil.text()).toContain("#3");
    expect(perfil.text()).toContain("Puzzle Rush: 123");
  });

  it("busca jogador pelo formulário", async () => {
    instalarFetch();
    const wrapper = await montar();
    await wrapper.find("#jogador-busca").setValue("hikaru");
    await wrapper.find(".inline-form").trigger("submit");
    await flushPromises();
    expect(wrapper.find('[data-testid="perfil"]').exists()).toBe(true);
  });

  it("mostra erro para jogador inexistente", async () => {
    instalarFetch();
    const wrapper = await montar();
    await wrapper.find("#jogador-busca").setValue("fantasma");
    await wrapper.find(".inline-form").trigger("submit");
    await flushPromises();
    expect(wrapper.text()).toContain("não encontrado");
  });

  it("pede um nome quando a busca está vazia", async () => {
    instalarFetch();
    const wrapper = await montar();
    await wrapper.find(".inline-form").trigger("submit");
    expect(wrapper.text()).toContain("Digite um nome de usuário");
  });

  it("favorita a partir do perfil", async () => {
    instalarFetch();
    const wrapper = await montar();
    await wrapper.find("#jogador-busca").setValue("hikaru");
    await wrapper.find(".inline-form").trigger("submit");
    await flushPromises();
    await wrapper.find('[data-testid="perfil"] .btn').trigger("click");
    expect(wrapper.find(".favoritos").text()).toContain("hikaru");
  });
});
