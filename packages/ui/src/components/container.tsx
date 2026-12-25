import type { ElementType, HTMLAttributes } from 'react';
import { cn } from '../lib/cn';

export interface ContainerProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  size?: 'prose' | 'default' | 'wide';
}

const SIZES = { prose: 'max-w-3xl', default: 'max-w-6xl', wide: 'max-w-[90rem]' } as const;

export function Container({
  as: Tag = 'div',
  size = 'default',
  className,
  ...props
}: ContainerProps) {
  return <Tag className={cn('mx-auto w-full px-5 sm:px-8', SIZES[size], className)} {...props} />;
}
