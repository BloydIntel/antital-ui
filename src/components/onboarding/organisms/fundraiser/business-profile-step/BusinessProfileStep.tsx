"use client"

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { FUNDRAISER_BUSINESS_PROFILE_SUB_STEPS } from '@/constants/subSteps';
import { useOnboardingStore } from '@/store/onboardingStore';
import { OnboardingButton } from '@/components/onboarding/molecules/OnboardingButton';
import { useFundraiserOnboardingApi } from '@/hooks/onboarding/useFundraiserOnboardingApi';
import { hasOnboardingDocument } from '@/lib/onboarding-file-upload';
import { showApiErrorToast } from '@/lib/error-feedback';
import { BusinessProfileSubStep, getFundingTargetError } from './BusinessProfileSubStep';
import { PitchDeckSubStep } from './PitchDeckSubStep';

interface BusinessProfileStepProps {
    onBack?: () => void;
    onNext?: () => void;
}

export function BusinessProfileStep({ onBack, onNext }: BusinessProfileStepProps) {
    const router = useRouter();
    const { saveBusinessDocuments } = useFundraiserOnboardingApi();

    const formData = useOnboardingStore((state) => state.formData);
    const investorUserType = useOnboardingStore((state) => state.investorUserType);

    // Uses store sub-step index if available, otherwise local state
    const storeRecord = useOnboardingStore() as unknown as {
        businessProfileSubStep?: number;
        setBusinessProfileSubStep?: (step: number) => void;
    };
    const [localSubStep, setLocalSubStep] = useState<number>(0);
    const subStep = storeRecord.businessProfileSubStep ?? localSubStep;
    const setSubStep = storeRecord.setBusinessProfileSubStep ?? setLocalSubStep;

    const [showErrors, setShowErrors] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const isLastSubStep = subStep === FUNDRAISER_BUSINESS_PROFILE_SUB_STEPS.length - 1;
    const currentSubStep = FUNDRAISER_BUSINESS_PROFILE_SUB_STEPS[subStep];
    const record = formData as unknown as Record<string, unknown>;

    const isProfileSubStepValid = useMemo(() => {
        const hasLogo = hasOnboardingDocument(
            (record.companyLogo as File | null | undefined) ?? null,
            (record.companyLogoPathOrKey as string | null | undefined) ?? null
        );
        const fundingErr = getFundingTargetError(formData.fundingTarget, formData.businessSize);

        return Boolean(
            formData.businessDescription &&
            formData.businessSector &&
            formData.instrumentType &&
            formData.businessSize &&
            formData.fundingTarget &&
            !fundingErr &&
            formData.investmentRound &&
            hasLogo
        );
    }, [formData, record]);

    const isPitchDeckSubStepValid = useMemo(() => {
        const hasPitchDeck = hasOnboardingDocument(
            (formData.fundraisingDeck as File | null | undefined) ?? null,
            (formData.fundraisingDeckPathOrKey as string | null | undefined) ?? null
        );
        const hasCac = hasOnboardingDocument(
            (record.cacCertificate as File | null | undefined) ?? null,
            (record.cacCertificatePathOrKey as string | null | undefined) ?? null
        );

        return hasPitchDeck && hasCac;
    }, [formData, record]);

    const handleNext = async () => {
        if (!isLastSubStep) {
            if (!isProfileSubStepValid) {
                setShowErrors(true);
                return;
            }
            setShowErrors(false);
            setSubStep(subStep + 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        if (!isPitchDeckSubStepValid) {
            setShowErrors(true);
            return;
        }

        if (!isProfileSubStepValid) {
            setShowErrors(true);
            setSubStep(0);
            return;
        }

        try {
            setIsSubmitting(true);
            await saveBusinessDocuments();

            if (onNext) {
                onNext();
            } else {
                const safeType = investorUserType || 'fundraiser';
                router.push(`/onboarding/${safeType}/representative-kyc`);
            }
        } catch (error) {
            showApiErrorToast(error, 'Unable to save business profile and pitch deck.');
            setShowErrors(true);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleBack = () => {
        if (subStep > 0) {
            setShowErrors(false);
            setSubStep(subStep - 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        if (onBack) {
            onBack();
        } else {
            router.back();
        }
    };

    return (
        <div className="w-full lg:w-[558px] mx-auto">
            {currentSubStep?.id === 'pitch-deck' ? (
                <PitchDeckSubStep showErrors={showErrors} />
            ) : (
                <BusinessProfileSubStep showErrors={showErrors} />
            )}

            <div className="flex items-center justify-between pt-14 pb-10">
                <OnboardingButton
                    label="Back"
                    variant="plain"
                    onClick={handleBack}
                    icon={<ArrowLeft size={18} />}
                    className="w-fit"
                />

                <OnboardingButton
                    label={isSubmitting ? 'Saving…' : 'Next'}
                    variant="solid"
                    onClick={handleNext}
                    icon={<ArrowRight size={18} />}
                    loading={isSubmitting}
                    className="w-fit flex-row-reverse"
                />
            </div>
        </div>
    );
}