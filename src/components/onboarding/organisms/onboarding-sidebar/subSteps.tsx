import { useState } from "react";
import { useOnboardingStore } from "@/store/onboardingStore";
import {
    CORPORATE_BASE_KYC,
    CORPORATE_CATEGORY_STEPS,
    INDIVIDUAL_KYC_SUB_STEPS,
    FUNDRAISER_ACCOUNT_REP_KYC_SUB_STEPS,
    FUNDRAISER_BUSINESS_PROFILE_SUB_STEPS,
    COMPANY_SUB_STEPS,
    PERSONAL_SUB_STEPS,
    FUNDRAISER_COMPANY_SUB_STEPS,
} from "@/constants/subSteps";
import { CORPORATE_CATEGORIES } from "@/constants/investorCategories";
import { useMemo } from "react";

export function SubSteps({ stepKey, isActive }: { stepKey: string; isActive: boolean }) {
    const {
        personalSubStep, setPersonalSubStep,
        companySubStep, setCompanySubStep,
        fundraiserCompanySubStep, setFundraiserCompanySubStep,
        kycSubStep, setKycSubStep,
        formData, investorUserType,
    } = useOnboardingStore();

    const storeRecord = useOnboardingStore() as unknown as {
        businessProfileSubStep?: number;
        setBusinessProfileSubStep?: (step: number) => void;
    };
    const [localBusinessProfileSubStep, setLocalBusinessProfileSubStep] = useState<number>(0);
    const businessProfileSubStep = storeRecord.businessProfileSubStep ?? localBusinessProfileSubStep;
    const setBusinessProfileSubStep = storeRecord.setBusinessProfileSubStep ?? setLocalBusinessProfileSubStep;

    const activeKycSteps = useMemo(() => {
        if (investorUserType === "fundraiser") {
            return FUNDRAISER_ACCOUNT_REP_KYC_SUB_STEPS;
        }

        if (investorUserType !== "corporate") {
            return INDIVIDUAL_KYC_SUB_STEPS;
        }

        const steps = [...CORPORATE_BASE_KYC];
        const selectedId = formData.selectedCategoryId;
        if (selectedId && CORPORATE_CATEGORY_STEPS[selectedId]) {
            steps.push(CORPORATE_CATEGORY_STEPS[selectedId]);
        }
        return steps;
    }, [investorUserType, formData.selectedCategoryId]);

    if (!isActive) return null;

    if (stepKey === "personal" || stepKey === "company") {
        const isCompany = stepKey === "company";
        const isFundraiser = investorUserType === "fundraiser";

        let labels: string[] = [];
        if (isCompany) {
            labels = isFundraiser
                ? FUNDRAISER_COMPANY_SUB_STEPS.map(s => s.title)
                : COMPANY_SUB_STEPS.map(s => s.title);
        } else {
            labels = PERSONAL_SUB_STEPS.map(step => step.title);
        }

        const currentActiveIdx = isCompany
            ? (isFundraiser ? fundraiserCompanySubStep : companySubStep)
            : personalSubStep;

        const setter = isCompany
            ? (isFundraiser ? setFundraiserCompanySubStep : setCompanySubStep)
            : setPersonalSubStep;

        return (
            <div className="ml-[64px] mt-1 flex flex-col space-y-1 items-start">
                {labels.map((label, idx) => (
                    <button
                        key={label}
                        type="button"
                        onClick={() => setter(idx)}
                        className={`text-[15px] transition-colors ${currentActiveIdx >= idx ? "font-medium text-[#4A4A4A]" : "text-[#A8A8A8]"
                            }`}
                    >
                        {label}
                    </button>
                ))}
            </div>
        );
    }

    if (stepKey === "business-profile" && investorUserType === "fundraiser") {
        return (
            <div className="ml-[64px] mt-1 flex flex-col space-y-1 items-start">
                {FUNDRAISER_BUSINESS_PROFILE_SUB_STEPS.map((sub, idx) => (
                    <button
                        key={sub.id}
                        type="button"
                        onClick={() => setBusinessProfileSubStep(idx)}
                        className={`text-[15px] text-left transition-colors ${businessProfileSubStep >= idx ? "font-medium text-[#4A4A4A]" : "text-[#A8A8A8]"
                            }`}
                    >
                        {sub.title}
                    </button>
                ))}
            </div>
        );
    }

    if (stepKey === "profile") {
        const selectedId = formData.selectedCategoryId as string;
        const selectedCategory = CORPORATE_CATEGORIES.find((c) => c.id === selectedId);
        const label = selectedCategory ? selectedCategory.jsonKey : "Category";

        return (
            <div className="ml-[64px] mt-1 flex flex-col space-y-1 items-start">
                <button
                    type="button"
                    className="text-[15px] font-medium text-[#4A4A4A] transition-colors text-left"
                >
                    {label}
                </button>
            </div>
        );
    }

    if (stepKey === "kyc" || stepKey === "representative-kyc") {
        return (
            <div className="ml-[64px] mt-1 flex flex-col space-y-1 items-start">
                {activeKycSteps.map((step, idx) => (
                    <button
                        key={step.id}
                        type="button"
                        onClick={() => setKycSubStep(idx)}
                        className={`text-[15px] text-left transition-colors ${kycSubStep >= idx ? "font-medium text-[#4A4A4A]" : "text-[#A8A8A8]"
                            }`}
                    >
                        {step.sideBarTitle}
                    </button>
                ))}
            </div>
        );
    }

    return null;
}