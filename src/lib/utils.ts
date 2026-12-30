import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

/** Class names, the later of two that clash winning. Used by shadcn. */
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))
