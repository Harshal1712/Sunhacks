import { cn } from "@/lib/utils"
import { ReactNode } from "react"

interface NavLinkProps {
  href: string
  children: ReactNode
  className?: string
  active?: boolean
}

export function NavLink({ href, children, className, active }: NavLinkProps) {
  return (
    <a 
      href={href} 
      className={cn(
        "text-sm font-medium transition-colors hover:text-primary",
        active ? "text-primary" : "text-muted-foreground",
        className
      )}
    >
      {children}
    </a>
  )
}
