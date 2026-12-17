// Cloudflare Worker: recebe as listas da página e grava dados/listas.json
// no repositório DBachiniLima/registro-de-aberturas via API do GitHub.
// Segredos (nunca no código nem na página): GITHUB_TOKEN, SENHA_ACESSO.
export default {
  async fetch(req, env) {
    const cors = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"Content-Type,X-Senha","Access-Control-Allow-Methods":"POST,OPTIONS"};
    if (req.method === "OPTIONS") return new Response(null,{headers:cors});
    const colecao=new URL(req.url).searchParams.get("colecao");
    if (req.method === "GET" && colecao) {
      if (!/^https:\/\/(www\.)?ligamagic\.com\.br\//.test(colecao)) return new Response("Link inválido",{status:400,headers:cors});
      const r=await fetch(colecao,{headers:{"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36","Accept-Language":"pt-BR,pt;q=0.9"}});
      return new Response(await r.text(),{status:r.status,headers:{...cors,"Content-Type":"text/html; charset=utf-8"}});
    }
    if (req.method !== "POST") return new Response("Método não permitido",{status:405,headers:cors});
    if (req.headers.get("X-Senha") !== env.SENHA_ACESSO) return new Response("Senha errada",{status:401,headers:cors});
    const dados = await req.json();
    if (!dados || !Array.isArray(dados.diego) || !Array.isArray(dados.guilherme))
      return new Response("Formato inválido",{status:400,headers:cors});
    const url = "https://api.github.com/repos/DBachiniLima/registro-de-aberturas/contents/dados/listas.json";
    const headers = {Authorization:"Bearer "+env.GITHUB_TOKEN,Accept:"application/vnd.github+json","User-Agent":"registro-de-aberturas"};
    let sha;
    const atual = await fetch(url,{headers});
    if (atual.ok) sha = (await atual.json()).sha;
    const conteudo = btoa(unescape(encodeURIComponent(JSON.stringify(dados,null,2))));
    const r = await fetch(url,{method:"PUT",headers,body:JSON.stringify({
      message:"Atualiza listas de aberturas",content:conteudo,...(sha?{sha}:{})})});
    return new Response(r.ok?"ok":"Erro GitHub "+r.status,{status:r.ok?200:502,headers:cors});
  }
};
