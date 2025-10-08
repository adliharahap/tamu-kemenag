import { useState, useEffect } from "react";

const AnimatedText = () => {
  const sentences = [
    "Kami berkomitmen untuk memberikan pelayanan yang transparan, akuntabel, dan profesional. Silakan isi buku tamu untuk merekam kunjungan Anda.",
    "Integritas dan profesionalisme adalah landasan utama dalam setiap aspek layanan kami kepada masyarakat.",
    "Melalui digitalisasi, kami berupaya meningkatkan efisiensi dan kemudahan akses bagi seluruh warga."
  ];

  const [text, setText] = useState("");
  const [sentenceIndex, setSentenceIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);

  useEffect(() => {
    if (charIndex < sentences[sentenceIndex].length) {
      const timeout = setTimeout(() => {
        setText(sentences[sentenceIndex].slice(0, charIndex + 1));
        setCharIndex(charIndex + 1);
      }, 50);
      return () => clearTimeout(timeout);
    } else {
      // Tunggu 5 detik sebelum pindah ke kalimat berikut
      const timeout = setTimeout(() => {
        setCharIndex(0);
        setSentenceIndex((sentenceIndex + 1) % sentences.length);
        setText("");
      }, 5000);
      return () => clearTimeout(timeout);
    }
  }, [charIndex, sentenceIndex, sentences]);

  return (
    <p className="mt-4 text-lg text-slate-100 min-h-[110px] animate-slide-in-up duration-1000">
      {text}
      <span className="animate-blink">|</span>
    </p>
  );
};

export default AnimatedText;
