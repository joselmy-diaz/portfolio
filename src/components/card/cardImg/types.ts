export interface CardImgProps {
  title: string;
  description: string;
  img: string;
  width?: number;
  height?: number;
  priority?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export type CardImgVariant = 'normal' | 'featured' | 'minimal';
export type CardImgSize = 'small' | 'normal' | 'large' | 'full';

export interface CardImgStyled extends CardImgProps {
  variant?: CardImgVariant;
  size?: CardImgSize;
}