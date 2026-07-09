# Formulário → Apps Script (Sheets + e-mail) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Substituir Web3Forms por Google Apps Script que grava leads na Sheet e envia e-mail para `lrluandersonv9@gmail.com`, mantendo GTM + WhatsApp após sucesso.

**Architecture:** O formulário React faz `POST` com `Content-Type: text/plain` para a URL pública do Apps Script (`PUBLIC_APPS_SCRIPT_URL`). O `doPost` parseia JSON, faz `appendRow` na planilha vinculada e `MailApp.sendEmail`. Sem backend no Astro.

**Tech Stack:** Astro 5 (estático), React island, Google Apps Script, Google Sheets, MailApp.

**Spec:** `docs/superpowers/specs/2026-07-09-form-apps-script-sheets-design.md`

---

## Nota sobre verificação

Sem runner de testes no repo. Verificação:

- `pnpm build` sem erros
- Manual: `pnpm dev` + submit real contra Apps Script implantado

---

## File Structure

| Arquivo | Responsabilidade |
|---------|------------------|
| Create: `docs/google-apps-script/form-analise.gs` | Script completo para colar no Google (doPost + doGet + e-mail + Sheet) |
| Create: `docs/google-apps-script/README.md` | Passo a passo de implantação da Sheet + Web App |
| Create: `.env.example` | Documenta `PUBLIC_APPS_SCRIPT_URL` |
| Modify: `src/components/analise/form-analise.tsx` | Remove Web3Forms; adiciona `submitToAppsScript` |

---

### Task 1: Apps Script completo + instruções de implantação

**Files:**
- Create: `docs/google-apps-script/form-analise.gs`
- Create: `docs/google-apps-script/README.md`

- [ ] **Step 1: Criar o script Apps Script**

Criar `docs/google-apps-script/form-analise.gs` com este conteúdo exato:

```javascript
/**
 * Ei Chefe Ads — Análise Gratuita
 * Vinculado à planilha. Colar em Extensões → Apps Script.
 *
 * Planilha (linha 1): Data | Nome | Empresa | Telefone | Segmento | Descrição
 */

var ALERT_EMAIL = 'lrluandersonv9@gmail.com';
var EMAIL_SUBJECT = 'Nova solicitação - Análise Gratuita | Ei Chefe Ads';

function doGet() {
  return jsonResponse_({ success: true, message: 'Ei Chefe form endpoint OK' });
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ success: false, message: 'Body vazio' });
    }

    var data = JSON.parse(e.postData.contents);
    var nome = String(data.nome || '').trim();
    var empresa = String(data.empresa || '').trim() || 'Não informado';
    var telefone = String(data.telefone || '').trim();
    var segmento = String(data.segmento || '').trim() || 'Não informado';
    var descricao = String(data.descricao || '').trim() || 'Não informado';

    if (!nome || !telefone) {
      return jsonResponse_({
        success: false,
        message: 'Nome e telefone são obrigatórios',
      });
    }

    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    var when = Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone() || 'America/Fortaleza',
      'dd/MM/yyyy HH:mm:ss'
    );

    sheet.appendRow([when, nome, empresa, telefone, segmento, descricao]);

    var body = [
      'Nova solicitação de análise gratuita:',
      '',
      'Nome: ' + nome,
      'Empresa: ' + empresa,
      'Telefone: ' + telefone,
      'Segmento: ' + segmento,
      'Descrição: ' + descricao,
      '',
      'Registrado em: ' + when,
    ].join('\n');

    MailApp.sendEmail({
      to: ALERT_EMAIL,
      subject: EMAIL_SUBJECT,
      body: body,
    });

    return jsonResponse_({ success: true });
  } catch (err) {
    Logger.log(err);
    return jsonResponse_({
      success: false,
      message: String(err && err.message ? err.message : err),
    });
  }
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
```

- [ ] **Step 2: Criar o README de implantação**

Criar `docs/google-apps-script/README.md`:

```markdown
# Google Apps Script — Formulário Análise Gratuita

## 1. Criar a planilha

1. Abra [Google Sheets](https://sheets.google.com) → planilha em branco
2. Nomeie (ex.: `Ei Chefe — Leads Análise Gratuita`)
3. Na linha 1, coloque os cabeçalhos:

| Data | Nome | Empresa | Telefone | Segmento | Descrição |

## 2. Colar o script

1. Na planilha: **Extensões → Apps Script**
2. Apague o código padrão
3. Cole o conteúdo de `form-analise.gs`
4. Salve (Ctrl/Cmd+S)

## 3. Implantar como Web App

1. **Implantar → Nova implantação**
2. Tipo: **App da Web**
3. Descrição: `form-analise`
4. Executar como: **Eu**
5. Quem tem acesso: **Qualquer pessoa**
6. **Implantar** → autorize a conta Google quando pedido
7. Copie a **URL da app da Web** (`https://script.google.com/macros/s/.../exec`)

## 4. Configurar o site

No projeto, crie `.env` (não commitado) com:

    PUBLIC_APPS_SCRIPT_URL=https://script.google.com/macros/s/SEU_ID/exec

Reinicie `pnpm dev` ou faça rebuild/deploy.

## 5. Testar

- GET na URL no navegador → `{"success":true,"message":"..."}`
- Submit no formulário `/analise-gratuita` → linha na Sheet + e-mail em `lrluandersonv9@gmail.com`

## Atualizar o script depois

Após editar o `.gs`: **Implantar → Gerenciar implantações → editar (lápis) → Nova versão → Implantar**.
```

- [ ] **Step 3: Commit**

```bash
git add docs/google-apps-script/form-analise.gs docs/google-apps-script/README.md
git commit -m "docs: script Apps Script para leads (Sheets + e-mail)"
```

---

### Task 2: `.env.example` + submit no formulário

**Files:**
- Create: `.env.example`
- Modify: `src/components/analise/form-analise.tsx`

- [ ] **Step 1: Criar `.env.example`**

```
PUBLIC_APPS_SCRIPT_URL=
```

- [ ] **Step 2: Substituir Web3Forms por Apps Script em `form-analise.tsx`**

Remover as constantes e funções Web3Forms:

```tsx
const WEB3FORMS_ACCESS_KEY = '4439a0bd-ebb2-47fa-ba1c-f855853a7410';
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
```

e as funções `buildWeb3FormsPayload` / `submitToWeb3Forms`.

No topo do arquivo (após `WHATSAPP_PHONE` / `GTM_SEND_TO`), adicionar:

```tsx
const APPS_SCRIPT_URL = import.meta.env.PUBLIC_APPS_SCRIPT_URL as string | undefined;
```

Adicionar estas funções exportadas (no lugar das Web3Forms):

```tsx
export function buildAppsScriptPayload(data: FormState) {
  return {
    nome: data.nome.trim(),
    empresa: data.empresa.trim(),
    telefone: data.telefone.trim(),
    segmento: data.segmento,
    descricao: data.descricao.trim(),
  };
}

export async function submitToAppsScript(data: FormState): Promise<void> {
  if (!APPS_SCRIPT_URL) {
    throw new Error('PUBLIC_APPS_SCRIPT_URL não configurada');
  }

  const response = await fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify(buildAppsScriptPayload(data)),
  });

  const result = (await response.json()) as { success?: boolean; message?: string };

  if (!response.ok || !result.success) {
    throw new Error(result.message ?? 'Falha ao enviar formulário');
  }
}
```

Em `handleSubmit`, trocar:

```tsx
await submitToWeb3Forms(data);
```

por:

```tsx
await submitToAppsScript(data);
```

Manter intactos: `validate`, `buildWhatsAppUrl`, GTM conversion, redirect WhatsApp, UI.

Arquivo resultante (trecho de submit) deve ficar assim no `try`:

```tsx
    setLoading(true);

    try {
      await submitToAppsScript(data);
    } catch {
      setSubmitError('Não foi possível enviar. Tente novamente em instantes.');
      setLoading(false);
      return;
    }

    const url = buildWhatsAppUrl(data);
    // ... resto GTM + redirect igual ao atual
```

- [ ] **Step 3: Verificar build**

```bash
pnpm build
```

Esperado: build completa sem erros TypeScript.

- [ ] **Step 4: Commit**

```bash
git add .env.example src/components/analise/form-analise.tsx
git commit -m "feat: enviar formulário via Apps Script (Sheets + e-mail)"
```

---

### Task 3: Checklist manual (usuário)

Não é código — o agente deve listar estes passos no handoff final.

- [ ] **Step 1:** Usuário cria Sheet + cola `form-analise.gs` + implanta Web App (seguir `docs/google-apps-script/README.md`)
- [ ] **Step 2:** Usuário cria `.env` com `PUBLIC_APPS_SCRIPT_URL=...`
- [ ] **Step 3:** `pnpm dev` → submit em `/analise-gratuita` → confirmar Sheet + e-mail + WhatsApp
- [ ] **Step 4:** Submit sem nome → erro local, sem linha nova

---

## Self-review (plan vs spec)

| Spec | Task |
|------|------|
| Remover Web3Forms | Task 2 |
| POST text/plain + JSON body | Task 2 |
| `PUBLIC_APPS_SCRIPT_URL` | Task 2 + `.env.example` |
| Script completo para colar | Task 1 |
| Sheet headers + e-mail | Task 1 |
| GTM + WhatsApp após sucesso | Task 2 (mantém) |
| Erro sem redirect | Task 2 (catch existente) |
| Instruções implantação | Task 1 README + Task 3 |
