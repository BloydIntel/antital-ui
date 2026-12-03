"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { PaymentMethod } from "@/types/payment"
import { TYPOGRAPHY } from "@/constants/styles"
import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton"
import { PAYMENT_SUBSTEPS } from "@/constants/paymentStep"
import { PaymentSummary } from "@/components/marketplace/organisms/investment-payment/PaymentSummary"
import { PaymentMethodSelect } from "@/components/marketplace/organisms/investment-payment/PaymentMethodSelect"
import { InvestmentPaymentSummary } from "@/app/(dashboard)/marketplace/invest/InvestmentPaymentSummary"
import { PaymentSuccessPage } from "@/components/marketplace/organisms/PaymentSuccessPage"
import investmentOrderService from "@/services/investmentOrderService"
import { showApiErrorToast } from "@/lib/error-feedback"
import { useCurrentUser } from "@/hooks/use-current-user"
import { getUserIdFromAccessToken } from "@/lib/jwt"
import { tokenStorage } from "@/lib/token-storage"
import { saveCheckoutOrderId } from "@/lib/investment-checkout"
import type { CreateInvestmentOrderResponse } from "@/types/investment-order"

interface InvestmentPaymentProps {
    companyName?: string
    unitPrice?: number
    minInvestment?: number
    offeringId?: number
    onBack?: () => void
}

export function InvestmentPayment({
    companyName,
    unitPrice,
    minInvestment,
    offeringId,
    onBack,
}: InvestmentPaymentProps) {
    const router = useRouter()
    const { data: currentUser } = useCurrentUser()
    const tokenUserId = getUserIdFromAccessToken(tokenStorage.getAccessToken())
    const displayUserId = tokenUserId?.toString() ?? (currentUser?.id != null ? String(currentUser.id) : null)

    const [unitCount, setUnitCount] = useState(1)
    const [showError, setShowError] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [checkoutOrder, setCheckoutOrder] = useState<CreateInvestmentOrderResponse | null>(null)
    const [subStepIndex, setSubStepIndex] = useState(0)
    const [method, setMethod] = useState<PaymentMethod | null>(null)

    const paymentSubSteps = useMemo(
        () => PAYMENT_SUBSTEPS.filter((step) => step !== "details"),
        [],
    )
    const currentSubStep = paymentSubSteps[subStepIndex]

    const { currentStage, totalStages } = useMemo(() => {
        const investmentMap: Record<string, number> = {
            summary: 1,
            "investment-summary": 2,
            method: 3,
            details: 3,
            success: 4,
        }

        return {
            currentStage: investmentMap[currentSubStep] || 1,
            totalStages: 4,
        }
    }, [currentSubStep])

    const formattedDate = new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    })

    useEffect(() => {
        setShowError(false)
    }, [unitCount])

    const handleNext = async () => {
        if (currentSubStep === "summary" && isBelowMinimum) {
            setShowError(true)
            return
        }

        if (currentSubStep === "summary" && offeringId) {
            try {
                setIsSubmitting(true)
                const order = await investmentOrderService.createOrder(offeringId, unitCount)
                setCheckoutOrder(order)
            } catch (error) {
                showApiErrorToast(error, "Unable to create investment order.")
                return
            } finally {
                setIsSubmitting(false)
            }
        }

        if (currentSubStep === "method") {
            if (!method || !checkoutOrder) return
            await initializeInvestmentPayment(method)
            return
        }

        if (subStepIndex < paymentSubSteps.length - 1) {
            setSubStepIndex((previous) => previous + 1)
        }
    }

    const initializeInvestmentPayment = async (channel: PaymentMethod) => {
        if (!checkoutOrder) return

        try {
            setIsSubmitting(true)
            const session = await investmentOrderService.initializePayment(checkoutOrder.orderId, channel)
            saveCheckoutOrderId(checkoutOrder.orderId)
            window.location.assign(session.authorizationUrl)
        } catch (error) {
            showApiErrorToast(error, "Unable to start Paystack checkout.")
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleBack = () => {
        if (subStepIndex > 0) {
            setSubStepIndex((previous) => previous - 1)
            return
        }

        if (onBack) {
            onBack()
            return
        }

        router.push("/marketplace")
    }

    const unitPriceValue = checkoutOrder?.sharePrice ?? unitPrice ?? 0
    const minInvestmentValue = checkoutOrder?.minInvestment ?? minInvestment ?? 0
    const subtotal = checkoutOrder?.subtotal ?? unitCount * unitPriceValue
    const platformFee = checkoutOrder?.platformFee ?? subtotal * 0.025
    const total = checkoutOrder?.totalAmount ?? subtotal + platformFee
    const isBelowMinimum = subtotal < minInvestmentValue

    const isNextDisabled = useMemo(() => {
        if (isSubmitting) return true
        if (currentSubStep === "method") return !method || !checkoutOrder
        return false
    }, [checkoutOrder, currentSubStep, isSubmitting, method])

    const nextLabel = isSubmitting
        ? "Please wait…"
        : currentSubStep === "method"
            ? "Pay with Paystack"
            : "Next"

    const backLabel = subStepIndex === 0 ? "Cancel" : "Go back"

    return (
        <div className="flex flex-col justify-between lg:justify-start w-full h-screen lg:w-[568px] mx-auto">
            <div>
                <header className="mb-8">
                    <div className="flex justify-between">
                        <h2 className="text-[18px] lg:text-[24px] text-[#1B1B1B]" style={TYPOGRAPHY.heading}>
                            Stage {currentStage}: Invest in {companyName}
                        </h2>
                        <p className="text-[#505050] tabular-nums">
                            {currentStage}/{totalStages}
                        </p>
                    </div>
                    <div className="flex gap-2 mt-4">
                        {Array.from({ length: totalStages }).map((_, index) => {
                            const stageNumber = index + 1
                            return (
                                <div
                                    key={stageNumber}
                                    className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${stageNumber <= currentStage ? "bg-[#042E27]" : "bg-[#CAD484]"}`}
                                />
                            )
                        })}
                    </div>
                </header>

                <main>
                    {currentSubStep === "summary" && (
                        <PaymentSummary
                            userId={displayUserId ?? "Loading…"}
                            unitCount={unitCount}
                            setUnitCount={setUnitCount}
                            unitPrice={unitPriceValue}
                            minInvestment={minInvestmentValue}
                            isBelowMinimum={isBelowMinimum}
                            formattedDate={formattedDate}
                            showError={showError}
                        />
                    )}
                    {currentSubStep === "investment-summary" && (
                        <InvestmentPaymentSummary
                            unitCount={checkoutOrder?.units ?? unitCount}
                            unitPrice={unitPriceValue}
                            userId={displayUserId ?? "Loading…"}
                            formattedDate={formattedDate}
                            platformFee={platformFee}
                            totalAmount={total}
                            subtotal={subtotal}
                        />
                    )}
                    {currentSubStep === "method" && (
                        <PaymentMethodSelect selectedMethod={method} onSelect={setMethod} />
                    )}
                    {currentSubStep === "success" && (
                        <PaymentSuccessPage totalAmount={total} companyName={companyName!} />
                    )}
                </main>
            </div>

            {currentSubStep !== "success" && (
                <footer className="flex gap-4 mt-10">
                    <div className="flex-1">
                        <OnboardingButton label={backLabel} variant="plain" onClick={handleBack} className="mt-0" />
                    </div>
                    <div className="flex-1">
                        <OnboardingButton
                            label={nextLabel}
                            variant="solid"
                            onClick={handleNext}
                            disabled={isNextDisabled}
                            className="mt-0"
                        />
                    </div>
                </footer>
            )}
        </div>
    )
}
