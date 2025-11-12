'use client';
import { useRouter } from 'next/router';
import { redirect } from 'next/navigation'
import Image from 'next/image';
import './index.css';
import { StaticImport } from 'next/dist/shared/lib/get-img-props';

function salusa() {
  console.log("hola mundo");
}
interface BottonI {
  id?: string
  str?: number
  icon?: string | StaticImport
  theme?: number
  link?: string
  text: string
}

export default function Button ({text, theme, icon, link}: BottonI) {
  const handleClick = () => {
    if(link != null) window.location.href = link;
    console.log('Button clicked!');
  }
  if (theme == 1 || theme!){
    return <button className="buttom1" >{text}</button>;
  } else {
    return (
      <button className="buttom2"  onClick={handleClick}>
        {/* <Link href="https://github.com/joselmy-diaz"> */}
          {icon == null ? null:<Image alt='git' src={icon} width={20}/>}
          <p className='BText'>{text}</p>
        {/* </Link> */}
      </button>
    );
  }
}