import { type ButtonHTMLAttributes } from "react"
import { buttonClass, type ButtonSize, type ButtonVariant } from "./buttonClass"

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
}

export function Button({ variant, size, className, ...props }: ButtonProps) {
  return (
    <button className={buttonClass({ variant, size, className })} {...props} />
  )
}
