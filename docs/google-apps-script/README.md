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
