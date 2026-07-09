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
