import { ReactNode } from 'react';
import Image from 'next/image';
import './index.css'

interface CardImgProps {
    title: string;
    description: string;
    img: string;
    width?: number;
    height?: number;
    priority?: boolean;
    className?: string;
    children?: ReactNode;
}

export default function CardImg({title, description, img, className = '', children }: CardImgProps) {
    return (
        <div className={`img-card ${className}`}>
            <div className="img-card-container">
                <Image  src={img} 
                    alt={title} 
                    title={title}  width={400}  height={300} 
                    className="img-card-image" 
                />
            </div>
            <div className="img-card-content">
                <h3 className="img-card-title">{title}</h3>
                <p className="img-card-description">{description}</p>
                {children && (
                    <div className="img-card-children">
                        {children}
                    </div>
                )}
            </div>
        </div>
    );
}