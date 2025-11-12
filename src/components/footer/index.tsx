import "./index.css"
import Image from "next/image";
import favicon from "@/icon/favicon.svg" 

export default function Footer(fecha) {
  return (
    <footer >
        <Image src={favicon} alt="favicon" width={60} />
        <p class="">
            Informe preparado por el Laboratorio de Análisis Ambiental (LAA) - Fecha de Emisión: Noviembre 2025
        </p>
    </footer>
  );
}