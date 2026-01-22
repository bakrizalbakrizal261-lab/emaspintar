
import { GoldData, Action } from '../types';

export const generateWAStatic = (data: GoldData) => {
  const emoji = data.analysis.recommendation.action === Action.BUY ? '🟢' : 
                data.analysis.recommendation.action === Action.SELL ? '🔴' : '🟡';
  
  const text = `*LAPORAN HARGA EMAS ANTAM* 📊
_Update: ${data.current.date}_

💰 *Harga Beli:* Rp ${data.current.buyPrice.toLocaleString('id-ID')}
📈 *Harga Jual (Buyback):* Rp ${data.current.sellPrice.toLocaleString('id-ID')}
📉 *Perubahan:* ${data.analysis.diffAmount > 0 ? '+' : ''}Rp ${data.analysis.diffAmount.toLocaleString('id-ID')} (${data.analysis.diffPercentage}%)

🤖 *REKOMENDASI AI:*
*${data.analysis.recommendation.action.toUpperCase()}* ${emoji}
_"${data.analysis.recommendation.reason}"_

📅 *Tren 14 Hari Terakhir:*
${data.history.slice(-5).map(h => `- ${h.date}: Rp ${h.buyPrice.toLocaleString('id-ID')}`).join('\n')}

📱 *EmasPintar By L.Husna*
_Grounded by Gemini AI Search_`;

  return encodeURIComponent(text);
};

export const downloadWordReport = (data: GoldData) => {
  const htmlContent = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head><meta charset='utf-8'><title>Laporan EmasPintar</title>
    <style>
      body { font-family: 'Arial', sans-serif; line-height: 1.6; }
      .header { text-align: center; border-bottom: 2px solid #fbbf24; padding-bottom: 10px; margin-bottom: 20px; }
      .title { color: #d97706; font-size: 24pt; font-weight: bold; margin-bottom: 0; }
      .subtitle { color: #64748b; font-size: 10pt; margin-top: 0; }
      .section { margin-bottom: 20px; }
      .section-title { background: #f8fafc; padding: 5px 10px; border-left: 4px solid #fbbf24; font-weight: bold; color: #1e293b; }
      table { width: 100%; border-collapse: collapse; margin-top: 10px; }
      th, td { border: 1px solid #e2e8f0; padding: 8px; text-align: left; }
      th { background-color: #f1f5f9; }
      .recommendation { padding: 15px; border: 1px solid #e2e8f0; border-radius: 8px; background: #fffbeb; }
      .footer { margin-top: 50px; font-size: 9pt; color: #94a3b8; text-align: center; }
    </style>
    </head>
    <body>
      <div class="header">
        <div class="title">EMAS PINTAR</div>
        <div class="subtitle">Analisis AI Harga Emas Antam • By L.Husna</div>
      </div>

      <div class="section">
        <div class="section-title">RINGKASAN HARGI HARI INI (${data.current.date})</div>
        <table>
          <tr><th>Kategori</th><th>Harga Per Gram</th></tr>
          <tr><td>Harga Beli (Buy)</td><td><b>Rp ${data.current.buyPrice.toLocaleString('id-ID')}</b></td></tr>
          <tr><td>Harga Jual (Buyback)</td><td><b>Rp ${data.current.sellPrice.toLocaleString('id-ID')}</b></td></tr>
        </table>
      </div>

      <div class="section">
        <div class="section-title">ANALISIS AI & REKOMENDASI</div>
        <div class="recommendation">
          <p><b>Rekomendasi: ${data.analysis.recommendation.action}</b></p>
          <p><i>"${data.analysis.recommendation.reason}"</i></p>
          <p>Tren Saat Ini: <b>${data.analysis.trend}</b></p>
        </div>
      </div>

      <div class="section">
        <div class="section-title">RIWAYAT 14 HARI TERAKHIR</div>
        <table>
          <tr><th>Tanggal</th><th>Harga Beli</th><th>Harga Buyback</th></tr>
          ${data.history.map(h => `
            <tr>
              <td>${h.date}</td>
              <td>Rp ${h.buyPrice.toLocaleString('id-ID')}</td>
              <td>Rp ${h.sellPrice.toLocaleString('id-ID')}</td>
            </tr>
          `).join('')}
        </table>
      </div>

      <div class="footer">
        Laporan ini dihasilkan secara otomatis oleh sistem EmasPintar AI.<br>
        © ${new Date().getFullYear()} EmasPintar By L.Husna. All Rights Reserved.
      </div>
    </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', htmlContent], {
    type: 'application/msword'
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Laporan_EmasPintar_${data.current.date.replace(/\//g, '-')}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
