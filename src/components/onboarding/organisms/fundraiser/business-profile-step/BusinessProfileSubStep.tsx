"use client"

import { useMemo, useState } from 'react';
import { Info } from 'lucide-react';
import { TYPOGRAPHY } from '@/constants/styles';
import { useOnboardingStore } from '@/store/onboardingStore';
import { SelectInput, SelectOption } from '@/components/onboarding/molecules/SelectInput';
import { OnboardingInput } from '@/components/onboarding/molecules/OnboardingInput';
import { useOnboardingFileUpload } from '@/hooks/onboarding/useOnboardingFileUpload';
import { hasOnboardingDocument } from '@/lib/onboarding-file-upload';
import { cn } from '@/lib/utils';
import { UploadSection } from '@/components/onboarding/molecules/UploadSection';

interface BusinessProfileSubStepProps {
    showErrors: boolean;
}

const SECTOR_OPTIONS: readonly SelectOption[] = [
    { label: 'Technology', value: 'Technology' },
    { label: 'Fintech', value: 'Fintech' },
    { label: 'Agritech', value: 'Agritech' },
    { label: 'Healthcare', value: 'Healthcare' },
    { label: 'Edtech', value: 'Edtech' },
];

const INSTRUMENT_OPTIONS: readonly SelectOption[] = [
    { label: 'Equity', value: 'Equity' },
    { label: 'Debt', value: 'Debt' },
    { label: 'Simple Investment Contracts (SIC)', value: 'Convertible' },
];

const BUSINESS_SIZE_OPTIONS: readonly SelectOption[] = [
    { label: 'Micro', value: 'Micro' },
    { label: 'Small', value: 'Small' },
    { label: 'Medium', value: 'Medium' },
];

const ROUND_OPTIONS: readonly SelectOption[] = [
    { label: 'Pre-Seed Round', value: 'Pre-Seed Round' },
    { label: 'Seed Round', value: 'Seed Round' },
    { label: 'Series A', value: 'Series A' },
    { label: 'Series B', value: 'Series B' },
    { label: 'Series C', value: 'Series C' },
    { label: 'Initial Public Offering (IPO)', value: 'Initial Public Offering (IPO)' },
];

type SocialFieldKey = 'linkedInUrl' | 'xUrl' | 'instagramUrl' | 'facebookUrl';

const SOCIAL_FIELDS: readonly {
    name: SocialFieldKey;
    label: string;
    placeholder: string;
}[] = [
        { name: 'linkedInUrl', label: 'LinkedIn', placeholder: 'linkedin.com/yourcompany/' },
        { name: 'xUrl', label: 'X (Twitter)', placeholder: '@yourcompany' },
        { name: 'instagramUrl', label: 'Instagram', placeholder: '@yourcompany' },
        { name: 'facebookUrl', label: 'Facebook', placeholder: 'Facebook.com/yourcompany' },
    ];

export function getBusinessSizeInfo(size: string | undefined): string | null {
    switch (size) {
        case 'Micro':
            return 'Choosing the “micro” option will restrict the maximum annual cap to ₦50 million.';
        case 'Small':
            return 'Please specify the funding target within the permitted range: ₦25,000,000 and not more than ₦100,000,000.';
        case 'Medium':
            return 'Choosing the “medium” option restrict the maximum annual cap to ₦100 million.';
        default:
            return null;
    }
}

export function getFundingTargetError(amount: string | undefined, size: string | undefined): string | null {
    if (!amount) return 'Required';
    const val = Number(amount);
    if (!Number.isFinite(val) || val <= 0) {
        return 'Please enter a valid funding amount';
    }

    switch (size) {
        case 'Micro':
            return val > 50000000 ? 'Please input a different amount less than or equal to ₦50 million' : null;
        case 'Small':
            if (val < 25000000 || val > 100000000) {
                return 'Please specify the funding target within the permitted range: ₦25,000,000 to ₦100,000,000';
            }
            return null;
        case 'Medium':
            return val > 100000000 ? 'Please input a different amount less than or equal to ₦100 million' : null;
        default:
            return null;
    }
}

export function BusinessProfileSubStep({ showErrors }: BusinessProfileSubStepProps) {
    const formData = useOnboardingStore((state) => state.formData);
    const updateFormData = useOnboardingStore((state) => state.updateFormData);
    const { uploadBusinessDocument, isUploading } = useOnboardingFileUpload();

    const [isFundingBlurred, setIsFundingBlurred] = useState(false);

    const logoFile = formData.companyLogo ?? null;
    const logoPathOrKey = formData.companyLogoPathOrKey ?? null;
    const hasLogo = hasOnboardingDocument(logoFile, logoPathOrKey);

    const businessSizeInfo = useMemo(
        () => getBusinessSizeInfo(formData.businessSize),
        [formData.businessSize]
    );

    const fundingError = useMemo(
        () => getFundingTargetError(formData.fundingTarget, formData.businessSize),
        [formData.fundingTarget, formData.businessSize]
    );

    const displayFundingError = (showErrors || isFundingBlurred) ? fundingError : null;

    return (
        <div className="w-full">
            <div className="mb-8">
                <h1 className="text-[28px] lg:text-[32px] text-[#1B1B1B]" style={TYPOGRAPHY.heading}>
                    Business Profile &amp; Pitch Deck
                </h1>
                <p className="text-[16px] text-[#2C2C2C] mt-1" style={TYPOGRAPHY.body}>
                    Preliminary business information for our initial screening
                </p>
            </div>

            <h2 className="text-[20px] lg:text-[22px] text-[#1B1B1B] mb-5" style={TYPOGRAPHY.heading}>
                A. Business Profile
            </h2>

            <div className="flex flex-col">
                <OnboardingInput
                    name="businessDescription"
                    label="Business Description"
                    type="textarea"
                    placeholder="Tell us about your business"
                    value={formData.businessDescription || ''}
                    error={showErrors && !formData.businessDescription ? 'Required' : undefined}
                    onChange={(e) => updateFormData({ businessDescription: e.target.value })}
                    inputAreaStyle="bg-[#FFFFFF] border border-[#A8A8A8] min-h-[120px]"
                />

                <SelectInput
                    label="Business Sector"
                    placeholder="Technology"
                    options={SECTOR_OPTIONS}
                    value={formData.businessSector || ''}
                    error={showErrors && !formData.businessSector ? 'Required' : undefined}
                    onChange={(val) => updateFormData({ businessSector: val })}
                    selectAreaStyle="bg-[#FFFFFF] border border-[#A8A8A8]"
                />

                <SelectInput
                    label="Instrument Type"
                    placeholder="Equity"
                    options={INSTRUMENT_OPTIONS}
                    value={formData.instrumentType || ''}
                    error={showErrors && !formData.instrumentType ? 'Required' : undefined}
                    onChange={(val) => updateFormData({ instrumentType: val })}
                    selectAreaStyle="bg-[#FFFFFF] border border-[#A8A8A8]"
                />

                <SelectInput
                    label="Business Size"
                    placeholder="Micro"
                    options={BUSINESS_SIZE_OPTIONS}
                    value={formData.businessSize || ''}
                    error={showErrors && !formData.businessSize ? 'Required' : undefined}
                    onChange={(val) => updateFormData({ businessSize: val })}
                    selectAreaStyle="bg-[#FFFFFF] border border-[#A8A8A8]"
                />

                {businessSizeInfo && (
                    <div className="flex items-center gap-3 p-3 bg-[#F0F7FF] rounded-lg mb-5 border border-[#D1E9FF]">
                        <Info className="text-[#0052CC] shrink-0" size={18} />
                        <p className="text-[12px] text-[#0052CC] leading-tight" style={TYPOGRAPHY.body}>
                            {businessSizeInfo}
                        </p>
                    </div>
                )}

                {/* Intended Funding Target */}
                <div className="flex flex-col gap-2 pb-[16px]">
                    <label className="text-[16px] text-[#1A1A1A] leading-tight" style={TYPOGRAPHY.body}>
                        Intended Funding Target
                    </label>
                    <div className="flex items-stretch h-[48px]">
                        <div
                            className={cn(
                                'flex items-center justify-center px-4 bg-[#EEEEEE] border border-r-0 border-[#A8A8A8] rounded-l-lg shrink-0 transition-colors',
                                displayFundingError && 'border-red-500 bg-red-50'
                            )}
                        >
                            <span
                                className={cn(
                                    'text-[18px] font-medium text-[#858585]',
                                    displayFundingError && 'text-red-500'
                                )}
                            >
                                ₦
                            </span>
                        </div>
                        <OnboardingInput
                            name="fundingTarget"
                            type="number"
                            placeholder="Enter amount"
                            value={formData.fundingTarget || ''}
                            onChange={(e) => updateFormData({ fundingTarget: e.target.value })}
                            onBlur={() => setIsFundingBlurred(true)}
                            className="pb-0 w-full"
                            inputAreaStyle={cn(
                                'bg-[#FFFFFF] border border-[#A8A8A8] rounded-l-none',
                                displayFundingError && 'border-red-500'
                            )}
                        />
                    </div>
                    {displayFundingError && (
                        <span className="text-xs text-red-500 mt-1">{displayFundingError}</span>
                    )}
                </div>

                <SelectInput
                    label="Investment Round"
                    placeholder="Pre-Seed Round"
                    options={ROUND_OPTIONS}
                    value={formData.investmentRound || ''}
                    error={showErrors && !formData.investmentRound ? 'Required' : undefined}
                    onChange={(val) => updateFormData({ investmentRound: val })}
                    selectAreaStyle="bg-[#FFFFFF] border border-[#A8A8A8]"
                />

                {/* Company Logo Upload */}
                <div className="mt-2 mb-6">
                    <UploadSection
                        label="Company Logo"
                        accept="image/png,image/jpeg,image/svg+xml,.png,.jpg,.jpeg,.svg"
                        helperText="Click here to upload, or drag and drop files (PNG, JPG and SVG are supported)"
                        infoText="Minimum 256 x 256 pixels. Images are cropped square automatically. Maximum 5MB"
                        maxFileSizeMb={5}
                        minSquarePixels={256}
                        cropSquare
                        allowSvg
                        value={logoFile}
                        uploadedUrl={logoPathOrKey}
                        uploading={isUploading('companyLogo')}
                        isError={showErrors && !hasLogo}
                        onUpload={(file) => {
                            if (!file) {
                                updateFormData({
                                    companyLogo: null,
                                    companyLogoPathOrKey: null,
                                });
                                return;
                            }
                            void uploadBusinessDocument(
                                'companyLogo',
                                'companyLogoPathOrKey',
                                file
                            );
                        }}
                    />
                </div>

                {/* Social Media (optional) */}
                <div className="mt-2">
                    <h3 className="text-[18px] text-[#1B1B1B] mb-4" style={TYPOGRAPHY.heading}>
                        Social Media <span className="text-[#858585] font-normal">(optional)</span>
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
                        {SOCIAL_FIELDS.map((field) => (
                            <OnboardingInput
                                key={field.name}
                                name={field.name}
                                label={field.label}
                                placeholder={field.placeholder}
                                value={formData[field.name] || ''}
                                onChange={(e) =>
                                    updateFormData({ [field.name]: e.target.value })
                                }
                                inputAreaStyle="bg-[#F4F4F4] border-0 rounded-lg"
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
