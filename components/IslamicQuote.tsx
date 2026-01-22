
import React from 'react';
import { Quote } from 'lucide-react';

const QUOTES = [
  { text: "Sesungguhnya sesudah kesulitan itu ada kemudahan.", source: "QS. Al-Insyirah: 6" },
  { text: "Barangsiapa bertakwa kepada Allah niscaya Dia akan mengadakan baginya jalan keluar.", source: "QS. At-Talaq: 2" },
  { text: "Kekayaan bukanlah dengan banyaknya harta, namun kekayaan adalah hati yang merasa cukup.", source: "HR. Bukhari & Muslim" },
  { text: "Berusahalah untuk duniamu seolah-olah kamu akan hidup selamanya. Berusahalah untuk akhiratmu seolah-olah kamu akan mati besok.", source: "Ali bin Abi Thalib" },
  { text: "Tangan yang di atas lebih baik daripada tangan yang di bawah.", source: "HR. Bukhari & Muslim" },
  { text: "Allah tidak membebani seseorang melainkan sesuai dengan kesanggupannya.", source: "QS. Al-Baqarah: 286" },
  { text: "Janganlah kamu berputus asa dari rahmat Allah.", source: "QS. Az-Zumar: 53" },
  { text: "Sabar itu ada dua: sabar atas apa yang kamu benci dan sabar atas apa yang kamu sayangi.", source: "Ali bin Abi Thalib" },
  { text: "Rezeki itu telah ditentukan, maka janganlah kamu terlalu letih mengejarnya hingga melupakan Pemberi Rezeki.", source: "Nasihat Bijak" },
  { text: "Bekerjalah dengan jujur, karena keberkahan ada pada kejujuran dalam berniaga.", source: "Hadits Nabi" }
];

export const IslamicQuote: React.FC = () => {
  // Select quote based on the day of the month
  const day = new Date().getDate();
  const quote = QUOTES[day % QUOTES.length];

  return (
    <div className="relative mt-6 group overflow-hidden rounded-2xl p-6 shadow-xl transition-all duration-500 hover:scale-[1.01]">
      {/* Metallic Gold Background with Gradient and Gloss */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#fde68a] via-[#fbbf24] to-[#d97706] opacity-90 transition-opacity group-hover:opacity-100"></div>
      
      {/* Reflective Gloss Effect */}
      <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/30 to-transparent pointer-events-none"></div>
      
      {/* Content */}
      <div className="relative z-10 flex items-start gap-4">
        <div className="bg-amber-900/20 p-2 rounded-lg backdrop-blur-sm shrink-0">
          <Quote className="w-6 h-6 text-amber-950" />
        </div>
        <div className="flex flex-col">
          <p className="text-lg font-bold text-amber-950 leading-snug mb-2 italic">
            "{quote.text}"
          </p>
          <div className="flex items-center gap-2">
            <div className="h-[1px] w-8 bg-amber-950/30"></div>
            <span className="text-xs font-bold text-amber-900/80 uppercase tracking-widest">
              {quote.source}
            </span>
          </div>
        </div>
      </div>

      {/* Subtle Texture/Pattern Overlay */}
      <div className="absolute inset-0 opacity-10 pointer-events-none mix-blend-overlay bg-[radial-gradient(circle_at_center,_var(--tw-gradient-from)_0%,_transparent_100%)]"></div>
    </div>
  );
};
