import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

// Disesuaikan dengan sistem desain Kisahrasa (canvas Claude Design → "Tombol"): radius 10px, teks 600,
// fokus = garis luar 2px warna ring. Tinggi: default 48px (pembaca, form), sm 44px (pendamping), xs 36px (dashboard desktop).
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-transparent bg-clip-padding font-semibold transition-colors outline-none select-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 aria-busy:cursor-progress [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[18px]",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground enabled:hover:bg-primary-hover",
        outline: "border-input bg-card text-foreground enabled:hover:bg-accent",
        secondary: "bg-secondary text-secondary-foreground enabled:hover:bg-secondary-hover",
        ghost: "text-primary enabled:hover:bg-accent",
        destructive: "bg-destructive text-destructive-foreground enabled:hover:bg-destructive-hover",
        link: "text-primary underline-offset-4 enabled:hover:text-primary-hover enabled:hover:underline",
      },
      size: {
        default: "min-h-12 px-5 py-2 text-[15px] leading-5",
        sm: "min-h-11 px-4 py-2 text-sm leading-5",
        xs: "min-h-9 px-3.5 py-1.5 text-sm leading-5",
        icon: "size-11",
        "icon-xs": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
