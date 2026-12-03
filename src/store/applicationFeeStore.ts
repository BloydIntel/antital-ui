import { create } from "zustand";
import type { PaymentMethod } from "@/types/payment";

export type ApplicationFeePaymentStatus = "pending" | "success" | "failed";

export interface ApplicationFeePaymentState {
    paymentMethod: PaymentMethod | null;
    paymentReference: string | null;
    paymentStatus: ApplicationFeePaymentStatus;
    applicationFeePaid: boolean;
}

interface ApplicationFeeStore extends ApplicationFeePaymentState {
    setPaymentState: (data: Partial<ApplicationFeePaymentState>) => void;
    resetPaymentState: () => void;
}

const initialPaymentState: ApplicationFeePaymentState = {
    paymentMethod: null,
    paymentReference: null,
    paymentStatus: "pending",
    applicationFeePaid: false,
};

export const useApplicationFeeStore = create<ApplicationFeeStore>((set) => ({
    ...initialPaymentState,

    setPaymentState: (data) =>
        set((state) => ({
            ...state,
            ...data,
        })),

    resetPaymentState: () => set(initialPaymentState),
}));