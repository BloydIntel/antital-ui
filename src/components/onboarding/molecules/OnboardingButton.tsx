import { Loader2 } from "lucide-react"
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { CSSProperties, ReactNode } from "react"

interface OnboardingButtonProps {
    label: ReactNode
    onClick?: () => void
    disabled?: boolean
    /** Shows a spinner like the sign-in button while an async action runs. */
    loading?: boolean
    variant?: 'solid' | 'plain' | 'danger'
    size?: 'default' | 'table-action'
    type?: "button" | "submit" | "reset"
    icon?: ReactNode
    className?: string
    fontFamily?: string
    style?: CSSProperties
}

export function OnboardingButton({
    label,
    onClick,
    disabled,
    loading = false,
    variant = 'solid',
    size = 'default',
    type = "button",
    icon,
    className = "",
    fontFamily,
    style
}: OnboardingButtonProps) {

    const baseStyles = "w-full h-12 px-4 py-2 flex items-center justify-center gap-2 mb-[6px] mt-4 rounded-lg font-medium text-[16px] leading-[21px] cursor-pointer shadow-none transition-all duration-300 border"

    const variants = {
        solid: "bg-[#042E27] text-white border-[#F4F6F5] hover:bg-[#042E27] hover:shadow-[0_6px_0px_#0C4037]",
        plain: "bg-transparent text-[#11110F] border-[#A8A8A8] hover:bg-[#B9C65B]",
        danger: "bg-white text-[#D11313] border-[#D11313] hover:bg-[#FFF7F7] hover:text-[#D11313]"
    }

    const sizes = {
        default: "",
        'table-action': "my-0 !h-10 !w-fit !px-4 !py-2 !text-sm !font-normal",
    }

    const isBusy = loading || disabled

    const combinedStyles: CSSProperties = {
        fontFamily: fontFamily || style?.fontFamily || "var(--font-rethink-sans)",
        ...style,
    }

    return (
        <Button
            type={type}
            className={cn(baseStyles, variants[variant], sizes[size], className, "disabled:opacity-50")}
            style={combinedStyles}
            onClick={onClick}
            disabled={isBusy}
            aria-busy={loading}
        >
            {loading ? (
                <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden />
            ) : (
                icon && <span className="shrink-0">{icon}</span>
            )}
            {label}
        </Button>
    )
}
