"use client"

import { useState } from 'react';
import { Info } from 'lucide-react';
import { TYPOGRAPHY } from '@/constants/styles';
import { useOnboardingStore } from '@/store/onboardingStore';
import { OnboardingInput } from '@/components/onboarding/molecules/OnboardingInput';
import { CollapsibleUpload } from '@/components/onboarding/molecules/CollapsibleUpload';
import { useOnboardingFileUpload } from '@/hooks/onboarding/useOnboardingFileUpload';
import { hasOnboardingDocument } from '@/lib/onboarding-file-upload';

interface PitchDeckSubStepProps {
    showErrors: boolean;
}

const PITCH_DECK_GUIDELINES_LEFT = [
    'Company overview',
    'Problem being solved',
    'Product or service and proposed solution',
    'Target market and market opportunity',
    'Business and revenue model',
] as const;

const PITCH_DECK_GUIDELINES_RIGHT = [
    'Competitive advantage',
    'Traction, milestones and achievements',
    'Financial highlights, where available',
    'Founders and management team',
    'Intended fundraising amount and proposed use of funds',
] as const;

export function PitchDeckSubStep({ showErrors }: PitchDeckSubStepProps) {
    const formData = useOnboardingStore((state) => state.formData);
    const updateFormData = useOnboardingStore((state) => state.updateFormData);
    const { uploadBusinessDocument, isUploading } = useOnboardingFileUpload();

    const [openSections, setOpenSections] = useState({
        pitchDeck: true,
        cacCertificate: true,
        productDemo: true,
    });
    const [fileErrors, setFileErrors] = useState<Record<string, string | null>>({});

    const record = formData as unknown as Record<string, unknown>;

    const pitchDeckFile = (formData.fundraisingDeck as File | null | undefined) ?? null;
    const pitchDeckUrl = (formData.fundraisingDeckPathOrKey as string | null | undefined) ?? null;
    const hasPitchDeck = hasOnboardingDocument(pitchDeckFile, pitchDeckUrl);

    const cacFile = (record.cacCertificate as File | null | undefined) ?? null;
    const cacUrl = (record.cacCertificatePathOrKey as string | null | undefined) ?? null;
    const hasCac = hasOnboardingDocument(cacFile, cacUrl);

    const demoFile = (formData.productDemo as File | null | undefined) ?? null;
    const demoUrl = (formData.productDemoPathOrKey as string | null | undefined) ?? null;

    const handleUpload = (
        field: 'fundraisingDeck' | 'cacCertificate' | 'productDemo',
        pathKey: 'fundraisingDeckPathOrKey' | 'cacCertificatePathOrKey' | 'productDemoPathOrKey',
        file: File | null,
        maxMb?: number
    ) => {
        setFileErrors((prev) => ({ ...prev, [field]: null }));

        if (!file) {
            updateFormData({
                [field]: null,
                [pathKey]: null,
            } as Record<string, unknown>);
            return;
        }

        if (maxMb !== undefined && file.size > maxMb * 1024 * 1024) {
            setFileErrors((prev) => ({ ...prev, [field]: `Maximum file size is ${maxMb}MB.` }));
            return;
        }

        void uploadBusinessDocument(field, pathKey, file);
    };

    const toggleSection = (key: keyof typeof openSections) => {
        setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    return (
        <div className="w-full">
            <div className="mb-8">
                <h1 className="text-[28px] lg:text-[32px] text-[#1B1B1B]" style={TYPOGRAPHY.heading}>
                    Business Profile &amp; Pitch Deck
                </h1>
                <p className="text-[16px] text-[#2C2C2C] mt-1" style={TYPOGRAPHY.body}>
                    Your pitch deck is the main document our team reviews during initial screening
                </p>
            </div>

            {/* B. Pitch Deck */}
            <CollapsibleUpload
                title={
                    <>
                        B. Pitch Deck <span className="text-[#D4001A]">*</span>
                    </>
                }
                isOpen={openSections.pitchDeck}
                onToggle={() => toggleSection('pitchDeck')}
                topBanner={
                    <div className="p-2 bg-[#F0F7FF] rounded-lg border border-[#D1E9FF] text-[#3B73B5]">
                        <div className="flex items-center gap-2 mb-3">
                            <Info className="shrink-0" size={16} />
                            <span className="text-[14px]" style={TYPOGRAPHY.body}>
                                What a good pitch deck covers
                            </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-[12px] leading-snug" style={TYPOGRAPHY.body}>
                            <div className="space-y-2">
                                {PITCH_DECK_GUIDELINES_LEFT.map((item, index) => (
                                    <div key={item} className="flex items-center gap-2">
                                        <span className="shrink-0">{index + 1}</span>
                                        <span>{item}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="space-y-2">
                                {PITCH_DECK_GUIDELINES_RIGHT.map((item, index) => (
                                    <div key={item} className="flex items-center gap-2">
                                        <span className="shrink-0">{index + PITCH_DECK_GUIDELINES_LEFT.length + 1}</span>
                                        <span>{item}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <p className="text-[12px] mt-2.5" style={TYPOGRAPHY.body}>
                            These are suggestions. Upload them together as one pitch deck.
                        </p>
                    </div>
                }
                helperText="Click here to upload, or drag and drop files (PDF and PowerPoint (PPT, PPTX) up to 25MB are supported)"
                infoText={
                    fileErrors.fundraisingDeck ||
                    "Mandatory. PDF or PowerPoint, maximum 25 MB. Your pitch deck is shared only with Antital’s screening team and is never published to investors."
                }
                documentsOnly
                maxFileSizeMb={25}
                value={pitchDeckFile}
                uploadedUrl={pitchDeckUrl}
                uploading={isUploading('fundraisingDeck')}
                isError={Boolean(fileErrors.fundraisingDeck) || (showErrors && !hasPitchDeck)}
                onUpload={(file) =>
                    handleUpload('fundraisingDeck', 'fundraisingDeckPathOrKey', file, 25)
                }
            />

            {/* C. CAC Registration Certificate */}
            <CollapsibleUpload
                title="C. CAC Registration Certificate"
                isOpen={openSections.cacCertificate}
                onToggle={() => toggleSection('cacCertificate')}
                helperText="Click here to upload, or drag and drop files (JPG’s, PDF and PNG’s are supported)"
                infoText={
                    fileErrors.cacCertificate ||
                    "Ensure the document is clear and all information is visible"
                }
                maxFileSizeMb={10}
                value={cacFile}
                uploadedUrl={cacUrl}
                uploading={isUploading('cacCertificate')}
                isError={Boolean(fileErrors.cacCertificate) || (showErrors && !hasCac)}
                onUpload={(file) =>
                    handleUpload('cacCertificate', 'cacCertificatePathOrKey', file, 10)
                }
            />

            {/* D. Product Demo (optional) */}
            <CollapsibleUpload
                title={
                    <>
                        D. Product Demo <span className="text-[#858585] font-normal">(optional)</span>
                    </>
                }
                isOpen={openSections.productDemo}
                onToggle={() => toggleSection('productDemo')}
                helperText="Click here to upload, or drag and drop files (MP4 and MOV up to 200MB are supported)"
                infoText={
                    fileErrors.productDemo ||
                    "A short walkthrough of your product or service (under 3 minutes)"
                }
                documentsOnly
                allowVideo
                maxFileSizeMb={200}
                value={demoFile}
                uploadedUrl={demoUrl}
                uploading={isUploading('productDemo')}
                isError={Boolean(fileErrors.productDemo)}
                onUpload={(file) =>
                    handleUpload('productDemo', 'productDemoPathOrKey', file, 200)
                }
            />

            {/* Demo link */}
            <div className="mt-6 mb-4">
                <OnboardingInput
                    name="demoLink"
                    label="Demo link"
                    type="url"
                    placeholder="https://youtu.be/... or https://vimeo.com/..."
                    value={(record.demoLink as string) || ''}
                    onChange={(e) =>
                        updateFormData({ demoLink: e.target.value } as Record<string, unknown>)
                    }
                    inputAreaStyle="bg-[#FFFFFF] border border-[#A8A8A8]"
                />
            </div>

            {/* Bottom info callout */}
            <div className="flex items-center gap-3 p-2 bg-[#EDF4FC] rounded-lg border border-[#C7DDF6]">
                <Info className="text-[#3B73B5] shrink-0" size={20} />
                <p className="text-[14px] text-[#3B73B5] leading-tight" style={TYPOGRAPHY.body}>
                    You do not need a prospectus or terms of offering yet. Once your company is pre-approved, you will add them when you create your fundraise.
                </p>
            </div>
        </div>
    );
}