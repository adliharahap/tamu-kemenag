import { useState, useEffect } from "react";
import { useSelector } from "react-redux";

const AnimatedText = () => {
  const { welcomeMessages } = useSelector((state) => state.settings.data);
  const sentences = welcomeMessages || [];

  const [text, setText] = useState("");
  const [sentenceIndex, setSentenceIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);

  useEffect(() => {
    // Pastikan ada kalimat yang bisa dianimasikan
    if (sentences.length > 0 && charIndex < sentences[sentenceIndex].length) {
      const timeout = setTimeout(() => {
        setText(sentences[sentenceIndex].slice(0, charIndex + 1));
        setCharIndex(charIndex + 1);
      }, 50);
      return () => clearTimeout(timeout);
    } else if (sentences.length > 0) {
      // Tunggu sebelum pindah ke kalimat berikut
      const timeout = setTimeout(() => {
        setCharIndex(0);
        setSentenceIndex((prevIndex) => (prevIndex + 1) % sentences.length);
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
