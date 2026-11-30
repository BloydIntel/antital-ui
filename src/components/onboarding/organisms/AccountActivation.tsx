"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { Clock, Mail, MessageSquare, FileText, UsersRound } from "lucide-react"
import { cn } from "@/lib/utils"
import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton"
import { TYPOGRAPHY } from "@/constants/styles"
import { useOnboardingStore } from "@/store/onboardingStore"
import { InvestorUserType } from "@/constants/steps"

const individualActivationSteps = [
    {
        title: "Verification in Progress",
        desc: "Our compliance team is reviewing your application and will verify your identity.",
        icon: <Clock className="text-[#3B82F6]" size={20} />,
        bgColor: "bg-[#EFF6FF]",
    },
    {
        title: "Email Confirmation",
        desc: "Check your inbox or spam for the confirmation email.",
        icon: <Mail className="text-[#22C55E]" size={20} />,
        bgColor: "bg-[#F0FDF4]",
    },
    {
        title: "Email Updates",
        desc: "We'll text you at each stage of the verification process to keep you informed.",
        icon: <MessageSquare className="text-[#A855F7]" size={20} />,
        bgColor: "bg-[#FAF5FF]",
    },
];

const corporateActivationSteps = [
    {
        title: "Application Under Review",
        desc: "Our business development team is evaluating your submission",
        icon: <FileText className="text-[#3B82F6]" size={20} />,
        bgColor: "bg-[#EFF6FF]",
    },
    {
        title: "Confirmation Email Sent",
        desc: "Check your inbox for detailed next steps",
        icon: <Mail className="text-[#22C55E]" size={20} />,
        bgColor: "bg-[#F0FDF4]",
    },
    {
        title: "Director Verification Required",
        desc: "You will receive KYC completion email within 24 hours",
        icon: <UsersRound className="text-[#A855F7]" size={20} />,
        bgColor: "bg-[#FAF5FF]",
    },
];

const fundraiserSubmissionMessage = [
    "Your application has been submitted successfully. Our team will review your company information and supporting documents to determine your eligibility to proceed with fundraising on Antital. You will be notified when your application status changes or if additional information is required."
];

function formatSubmissionTimestamp(value?: string | Date | null): string {
    const date = value ? new Date(value) : new Date();
    const safeDate = Number.isNaN(date.getTime()) ? new Date() : date;

    const day = safeDate.getDate();
    const month = safeDate.toLocaleString("en-GB", { month: "short" });
    const year = safeDate.getFullYear();
    const time = safeDate.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    });
    return `${day} ${month} ${year}, ${time}`;
}

export function AccountActivation() {
    const router = useRouter();
    const { investorUserType, applicationReference, submittedAt } = useOnboardingStore();
    const activeType: InvestorUserType = investorUserType ?? "individual";
    const isCorporate = activeType === "corporate";
    const isFundraiser = activeType === "fundraiser";

    const steps = isCorporate ? corporateActivationSteps : individualActivationSteps;
    const formattedDate = formatSubmissionTimestamp(submittedAt);

    const headerContent: Record<InvestorUserType, { title: string; subtitle: string }> = {
        corporate: {
            title: "Business Account Application Submitted!",
            subtitle: "Your documents have been received and are now under review by our compliance team.",
        },
        individual: {
            title: "Individual Account Application Submitted Successfully!",
            subtitle: "Your documents have been received and are now under review by our compliance team.",
        },
        fundraiser: {
            title: "Fundraiser Account Application Submitted!",
            subtitle: applicationReference
                ? `Application reference ${applicationReference} · ${formattedDate}`
                : `Submitted · ${formattedDate}`,
        },
    };

    const { title: mainTitle, subtitle } = headerContent[activeType];

    return (
        <div className="max-w-[558px] flex flex-col items-center mx-auto">
            <Image
                src="/onboarding/congratulation.png"
                alt="Success"
                width={80}
                height={80}
                className="mb-4"
            />

            <h4 className="text-[24px] text-center text-[#1F1F1F] leading-tight px-4" style={TYPOGRAPHY.heading}>
                {mainTitle}
            </h4>

            <p className="text-[16px] text-center text-[#858585] mt-2 px-6" style={TYPOGRAPHY.body}>
                {subtitle}
            </p>

            <div className="w-full mt-10">
                {!isFundraiser && (
                    <h2 className="text-[18px] font-medium text-[#1B1B1B] mb-4" style={TYPOGRAPHY.body}>
                        What Happens Next
                    </h2>
                )}

                {isFundraiser ? (
                    <div className="w-full lg:w-[558px] px-2 py-4 text-center border border-[#E6E6E6] rounded-lg gap-6 flex flex-col">
                        {fundraiserSubmissionMessage.map((msg, i) => (
                            <p
                                key={i}
                                className="text-[18px] text-[#505050] leading-tight"
                                style={TYPOGRAPHY.body}
                            >
                                {msg}
                            </p>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col gap-3">
                        {steps.map((step, index) => (
                            <div
                                key={index}
                                className="flex items-center gap-4 p-4 border border-[#EAEAEA] rounded-xl bg-white transition-all"
                            >
                                <div
                                    className={cn(
                                        "flex items-center justify-center min-w-[48px] h-[48px] rounded-lg",
                                        step.bgColor
                                    )}
                                >
                                    {step.icon}
                                </div>

                                <div className="flex flex-col">
                                    <h4 className="text-[16px] font-medium text-[#1B1B1B] leading-snug">
                                        {step.title}
                                    </h4>
                                    <p className="text-[13px] text-[#858585] leading-relaxed mt-0.5">
                                        {step.desc}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <OnboardingButton label="Go to Login" className="mt-[32px]" onClick={() => router.push("/sign-in")} />
        </div>
    );
}