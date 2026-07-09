# Design — Formulário Análise Gratuita → Google Sheets + e-mail (Apps Script)

Data: 2026-07-09  
Status: aprovado para planejamento

## Objetivo

Substituir o envio via Web3Forms por um Google Apps Script Web App que, a cada submit do formulário de `/analise-gratuita`:

1. Grava uma linha na planilha Google Sheets
2. Envia um e-mail de alerta para `lrluandersonv9@gmail.com`
3. Mantém o fluxo atual de conversão GTM + redirect WhatsApp após sucesso

## Decisões fechadas

| Tema | Decisão |
|------|---------|
| Destino do submit | Google Apps Script Web App (substitui Web3Forms) |
| Persistência | Google Sheets (append de linha) |
| Alerta | E-mail via `MailApp` para `lrluandersonv9@gmail.com` |
| Web3Forms | Removido (access key + endpoint) |
| WhatsApp + GTM | Mantidos após sucesso do POST |
| Config da URL | Variável de ambiente `PUBLIC_APPS_SCRIPT_URL` |
| Script Google | Entregue no repo para o usuário colar e implantar |

## Contexto técnico

- Site estático Astro + ilha React: `src/components/analise/form-analise.tsx`
- Campos: `nome*`, `empresa`, `telefone*`, `segmento`, `descricao`
- Hoje: `submitToWeb3Forms` → GTM conversion → `window.location` WhatsApp
- Sem backend próprio; o Apps Script é o único servidor

## Arquitetura

```
[FormAnalise] --POST JSON--> [Apps Script doPost]
                                  |-- appendRow(Sheet)
                                  |-- MailApp.sendEmail(...)
                                  `-- JSON { success: true }
[FormAnalise] <--200----------'
       |
       +-- gtag conversion + redirect WhatsApp
```

## Componentes

### 1. Frontend (`form-analise.tsx`)

- Remover `WEB3FORMS_ACCESS_KEY`, `WEB3FORMS_ENDPOINT`, `buildWeb3FormsPayload`, `submitToWeb3Forms`
- Adicionar `submitToAppsScript(data)` que faz `POST` com body `JSON.stringify(payload)` e header `Content-Type: text/plain;charset=utf-8` (padrão estável com Apps Script Web Apps: evita preflight CORS e o script faz `JSON.parse(e.postData.contents)`)
- Payload: `{ nome, empresa, telefone, segmento, descricao }`
- URL: `import.meta.env.PUBLIC_APPS_SCRIPT_URL` (obrigatória; se ausente, falha com mensagem clara)
- Em falha: mensagem de erro no form; **não** redirecionar WhatsApp
- Em sucesso: mesmo fluxo GTM + WhatsApp de hoje

### 2. Apps Script (arquivo no repo para colar)

Arquivo sugerido: `docs/google-apps-script/form-analise.gs` (ou equivalente em `docs/`)

Comportamento de `doPost(e)`:

1. Parse do body JSON
2. Abrir a planilha via `SpreadsheetApp.getActiveSpreadsheet()` (script **vinculado** à Sheet criada no passo de implantação)
3. Append na primeira aba: `Data/Hora | Nome | Empresa | Telefone | Segmento | Descrição`
4. Enviar e-mail com assunto tipo `Nova solicitação - Análise Gratuita | Ei Chefe Ads` e corpo com os campos
5. Retornar `ContentService.createTextOutput(JSON.stringify({ success: true })).setMimeType(JSON)`
6. Tratar erros com `{ success: false, message }`

`doGet` opcional: resposta simples de health-check.

### 3. Planilha

Cabeçalhos na linha 1:

`Data | Nome | Empresa | Telefone | Segmento | Descrição`

### 4. Implantação (manual pelo usuário)

1. Criar Google Sheet com os cabeçalhos
2. Extensões → Apps Script → colar o `.gs`
3. Implantar → Nova implantação → Tipo: App da Web
   - Executar como: Eu
   - Quem tem acesso: Qualquer pessoa
4. Copiar a URL da implantação
5. Colocar em `.env`: `PUBLIC_APPS_SCRIPT_URL=https://script.google.com/...`
6. Rebuild / redeploy do site

## Tratamento de erros

| Caso | Comportamento |
|------|----------------|
| Validação local (nome/telefone vazios) | Erro no campo; sem POST |
| Rede / HTTP não OK / `success: false` | `submitError` no form; sem WhatsApp |
| Apps Script exception | Log no script + JSON de falha |

## Fora de escopo

- Autenticação / token secreto no Apps Script (pode ser adicionado depois)
- Alterar UI do formulário
- Backend Astro/SSR
- Manter Web3Forms em paralelo

## Critérios de sucesso

- Submit válido cria uma linha na Sheet
- E-mail chega em `lrluandersonv9@gmail.com` com os dados
- Após sucesso, conversão GTM dispara e WhatsApp abre com a mensagem montada
- Web3Forms não é mais chamado
- Sem URL do Apps Script configurada, o form falha de forma clara (não silencioso)

## Teste manual

1. Preencher formulário em `pnpm dev` com URL de teste do Apps Script
2. Verificar linha na Sheet e e-mail
3. Confirmar redirect WhatsApp
4. Testar submit inválido (sem nome) — sem linha nova
