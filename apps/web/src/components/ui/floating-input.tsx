import * as React from "react"

import { cn } from "@/lib/utils"

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
}

const FloatingInput = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, label, id, ...props }, ref) => {
    // We generate a random ID if one is not provided so the label has something to point to.
    const inputId = id || `floating-input-${React.useId()}`

    return (
      <div className="relative">
        <input
          type={type}
          id={inputId}
          className={cn(
            "block px-3 pb-2.5 pt-5 w-full text-sm text-foreground bg-transparent rounded-md border border-input appearance-none focus:outline-none focus:ring-1 focus:ring-ring focus:border-ring peer",
            className
          )}
          placeholder=" " // Important: placeholder must be " " for peer-placeholder-shown to work
          ref={ref}
          {...props}
        />
        <label
          htmlFor={inputId}
          className="absolute text-sm text-muted-foreground duration-200 transform -translate-y-3.5 scale-75 top-4 z-10 origin-[0] left-3 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-3.5 peer-focus:text-primary pointer-events-none"
        >
          {label}
        </label>
      </div>
    )
  }
)
FloatingInput.displayName = "FloatingInput"

export { FloatingInput }
