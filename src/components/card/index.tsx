import './index.css'
import { ReactNode } from 'react';


interface CardTecnologiaProps {
  id: string;
  title: string;
  description: string;
  children?: ReactNode;
}

export default function CardTecnologia ({ title, description, id, children, }: CardTecnologiaProps) {
  return (
    <div className={"CardGe " + id}>
      {children}
      <div className="CardData">
        <h2 className='Title'>{title}</h2>
        <p className='description'>{description}</p>
      </div>
    </div>
  );
}