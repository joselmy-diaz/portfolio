// components/Navbar.jsx
"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import Image from 'next/image'
import logo from './../../icon/favicon.svg'
import "./index.css"; // Importa el CSS

export default function Navbar() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Activa la animación tras montar el componente
    setTimeout(() => setIsVisible(true), 100);
  }, []);

  return (
    <nav className={`navbar ${isVisible ? "visible" : ""}`}>
      <div className="logo">
        <Link href="/"> <Image src={logo} alt="Logo" width={50}/> </Link>
      </div>
      <div className="menu">
        <Link href="/">Sobre Mí</Link>
        {/* <Link href="/projects">Proyectos</Link> */}
        <Link href={`/blog/${encodeURIComponent("rio_cola_de_pato")}`}>Río cola de pato</Link>
        {/* <Link href="/perfil"> <Image src={logo} alt="Perfil" width={20}/> </Link> */}
      </div>
    </nav>
  );
}
