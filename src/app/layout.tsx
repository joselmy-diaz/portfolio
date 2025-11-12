import Head from 'next/head';
import { Inter } from "next/font/google";
import Navbar from "./../components/navbar";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({children}: Readonly<{children: React.ReactNode;}>) {
  return (
    <html lang="en">
      <Head>
        <link className="icon" rel="perfil" href="/favicon.png" sizes="any" />
        <meta property="og:title" content="Developer Portfolio" key="title" />
      </Head>
      <body className={inter.className}>
        <Navbar/>
        <div className='contents'>
          {children}
        </div>
      </body>
    </html>
  );
}
