import { Slot } from 'radix-ui';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
const buttonVariants=cva('button',{variants:{variant:{default:'primary',secondary:'secondary',ghost:'ghost'}},defaultVariants:{variant:'default'}});
export function Button({asChild,variant,className,...props}:ComponentProps<'button'>&VariantProps<typeof buttonVariants>&{asChild?:boolean}){const Comp=asChild?Slot.Root:'button';return <Comp className={buttonVariants({variant,className})} {...props}/>}
