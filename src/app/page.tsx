import { Metadata } from 'next';
import Footer from '@/components/footer';
import Image from 'next/image'
import perso from '@/icon/favicon.svg'
import logo from "@/icon/favicon.svg"
import githut from "@/icon/icons8-github.svg"
import linkedin from "./../icon/icons8-linkedin.svg";
import Buttom from '@/components/buttom/index';
import CardTec from './tecnologias';
import Card from "@/components/card/index";
import './page.css';

export const metadata: Metadata = {
  title: 'Joselmy',
  description: "Portfolio de Joselmy Díaz, desarrollador de software",
  icons:"/favicon.png"
}

function Presentation() {
  return (
    <div className="Presentation">
      <div className="WelcomeDiv">
          <h1>Developer</h1>
          <p className='Des'>Soy Joselmy Díaz, desarrollo software rápido, sencillo y de calidad, hecho para adaptarse a tus necesidades.</p>
        <div className='Buttoms'>
          <Buttom icon={githut} link="https://github.com/joselmy-diaz" text='Githud'/>
          <Buttom icon={linkedin} link="https://www.linkedin.com/in/joselmy-diaz-69808529b/" text='Linkedin'/>
        </div>
      </div>
      <div className='DivImg'>
        <Image alt='logo de la wed' src={logo} width={500}/>
      </div>
    </div>
  );
}


const info ="Soy un desarrollador apasionado por crear software de calidad, rápido y sencillo, que resuelva problemas de forma efectiva sin perder de vista la experiencia del usuario. Me gusta buscar constantemente la manera de diseñar soluciones personalizables, adaptadas a las necesidades específicas de cada proyecto y persona. Creo firmemente que el mejor software no es solo el que funciona bien, sino el que es fácil de entender, mantener y evolucionar. Por eso combino buenas prácticas de desarrollo con un enfoque práctico, buscando siempre el equilibrio entre rendimiento, simplicidad y flexibilidad."



export default function Page() {
  return (
    <>
      <div className='portfolio'>
        <Presentation/>
        <div className='Technologies'> 
          <Card
                id='sobeCar'
                title={"Sobre mi"}
                description={info}
            >
              <Image className='image' src={perso} alt='Imagen sobre mi' />
            </Card>
          <CardTec />
        </div>
      </div>
      <Footer/>
    </>
  );
}