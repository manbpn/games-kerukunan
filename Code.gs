// Apps Script penerima pendaftaran Games HAB ke-81.
// Menulis satu baris ke spreadsheet "Rekap Pendaftaran Games HAB ke-81".
var SPREADSHEET_ID = '1dYQDCvpKXo8lW-jeXuP1yyRhPmlpA37SdZ9d1VQuo20';
var SATKER = ['Kantor Kemenag','MAN Balikpapan','MTSN 1 Balikpapan','MTSN 2 Balikpapan','KUA Balikpapan Kota','KUA Balikpapan Tengah','KUA Balikpapan Timur','KUA Balikpapan Utara','KUA Balikpapan Selatan','KUA Balikpapan Barat','FKUB','MIN Balikpapan','Lainnya'];
var JUMLAH = [5, 6, 7];
var HEADER = ['Waktu daftar','Nama satker','Jumlah anggota','Sambung Lagu','Estafet Sarung','Judul lagu','Link lagu','Catatan'];

function json_(o){ return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function clean_(v, max){ v = String(v == null ? '' : v).replace(/[\r\n\t]+/g,' ').trim().slice(0, max || 200); return /^[=+\-@]/.test(v) ? "'" + v : v; }

function doGet(){ return json_({ok:true, info:'Penerima pendaftaran Games HAB ke-81 aktif.'}); }

function doPost(e){
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.website) return json_({ok:true}); // jebakan spam: kolom tersembunyi terisi
    var satker = clean_(d.satker, 80), lainnya = clean_(d.satkerLain, 80);
    var jumlah = Number(d.jumlah), sl = !!d.sambungLagu, es = !!d.estafetSarung;
    var judul = clean_(d.judul, 120), link = clean_(d.link, 300);
    if (SATKER.indexOf(satker) < 0) return json_({ok:false, error:'Satker tidak dikenal.'});
    if (satker === 'Lainnya') { if (!lainnya) return json_({ok:false, error:'Isi nama satker.'}); satker = 'Lainnya: ' + lainnya; }
    if (JUMLAH.indexOf(jumlah) < 0) return json_({ok:false, error:'Jumlah anggota tidak valid.'});
    if (!sl && !es) return json_({ok:false, error:'Pilih minimal satu games.'});
    if (sl && (!judul || !/^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be|drive\.google\.com|docs\.google\.com)\//i.test(link))) return json_({ok:false, error:'Judul dan link lagu (YouTube atau Google Drive) wajib diisi.'});
    var sh = SpreadsheetApp.openById(SPREADSHEET_ID).getSheets()[0];
    if (sh.getLastRow() === 0) sh.appendRow(HEADER);
    var catatan = '';
    var last = sh.getLastRow();
    if (last > 1) {
      var names = sh.getRange(2, 2, last - 1, 1).getValues();
      for (var i = 0; i < names.length; i++) if (String(names[i][0]).toLowerCase() === satker.toLowerCase()) { catatan = 'Dobel: satker ini sudah pernah mendaftar'; break; }
    }
    sh.appendRow([Utilities.formatDate(new Date(), 'Asia/Makassar', 'dd/MM/yyyy HH:mm:ss'), satker, jumlah, sl ? 'Ya' : '-', es ? 'Ya' : '-', sl ? judul : '', sl ? link : '', catatan]);
    return json_({ok:true});
  } catch (err) {
    return json_({ok:false, error:'Server sibuk atau galat. Coba lagi.'});
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}
