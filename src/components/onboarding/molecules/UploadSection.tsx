"use client"

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent, type MouseEvent } from 'react'
import NextImage from 'next/image'
import { Info, Upload, FileText, Video, X, Loader2 } from 'lucide-react'
import { TYPOGRAPHY } from '@/constants/styles'
import { displayNameFromPathOrKey } from '@/lib/onboarding-file-upload'

const DEFAULT_ACCEPT = "image/jpeg,image/png,image/svg+xml,application/pdf"
const DOCUMENT_ACCEPT =
    "application/pdf,.pdf,application/vnd.ms-powerpoint,.ppt,application/vnd.openxmlformats-officedocument.presentationml.presentation,.pptx"
const VIDEO_ACCEPT_SUFFIX = "video/mp4,video/quicktime,.mp4,.mov"

const DOCUMENT_MIME_TYPES = new Set([
    "application/pdf",
    "application/vnd.ms-powerpoint",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
])

const IMAGE_MIME_TYPES = new Set([
    "image/jpeg",
    "image/png",
    "image/svg+xml",
])

const VIDEO_MIME_TYPES = new Set([
    "video/mp4",
    "video/quicktime",
])

const DOCUMENT_EXTENSIONS = [".pdf", ".ppt", ".pptx"]
const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".svg"]
const VIDEO_EXTENSIONS = [".mp4", ".mov"]

function isSvgFile(file: File): boolean {
    return file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg")
}

function isAllowedImage(file: File, allowSvg: boolean): boolean {
    if (isSvgFile(file)) return allowSvg
    if (IMAGE_MIME_TYPES.has(file.type)) return true

    const lower = file.name.toLowerCase()
    return IMAGE_EXTENSIONS.some((ext) => ext !== ".svg" && lower.endsWith(ext))
}

function isAllowedDocument(file: File, allowVideo: boolean): boolean {
    if (DOCUMENT_MIME_TYPES.has(file.type)) return true
    if (allowVideo && VIDEO_MIME_TYPES.has(file.type)) return true

    const lower = file.name.toLowerCase()
    if (DOCUMENT_EXTENSIONS.some((ext) => lower.endsWith(ext))) return true
    if (allowVideo && VIDEO_EXTENSIONS.some((ext) => lower.endsWith(ext))) return true

    return false
}

function isVideoFile(file: File | null | undefined, uploadedUrl?: string | null): boolean {
    if (file) {
        if (VIDEO_MIME_TYPES.has(file.type)) return true
        const lower = file.name.toLowerCase()
        if (VIDEO_EXTENSIONS.some((ext) => lower.endsWith(ext))) return true
    }
    if (uploadedUrl) {
        const cleanUrl = uploadedUrl.split("?")[0].toLowerCase()
        return VIDEO_EXTENSIONS.some((ext) => cleanUrl.endsWith(ext))
    }
    return false
}

function validateImageDimensions(file: File, minSquarePixels: number, requireSquare: boolean): Promise<string | null> {
    if (isSvgFile(file) || !file.type.startsWith("image/")) {
        return Promise.resolve(null)
    }

    return new Promise((resolve) => {
        const url = URL.createObjectURL(file)
        const img = new Image()
        img.onload = () => {
            URL.revokeObjectURL(url)
            if (
                img.width < minSquarePixels ||
                img.height < minSquarePixels ||
                (requireSquare && img.width !== img.height)
            ) {
                resolve(requireSquare
                    ? `Image must be at least ${minSquarePixels} x ${minSquarePixels} pixels. It will be cropped square before upload.`
                    : `Image must be square and at least ${minSquarePixels} x ${minSquarePixels} pixels.`)
                return
            }
            resolve(null)
        }
        img.onerror = () => {
            URL.revokeObjectURL(url)
            resolve("Unable to read image dimensions.")
        }
        img.src = url
    })
}

async function cropImageToSquare(file: File): Promise<File> {
    if (isSvgFile(file)) return file;

    const sourceUrl = URL.createObjectURL(file);
    try {
        const image = new Image();
        image.src = sourceUrl;
        await new Promise<void>((resolve, reject) => {
            image.onload = () => resolve();
            image.onerror = () => reject(new Error("Unable to read image."));
        });

        const side = Math.min(image.naturalWidth, image.naturalHeight);
        const canvas = document.createElement("canvas");
        canvas.width = 512;
        canvas.height = 512;
        const context = canvas.getContext("2d");
        if (!context) return file;

        context.drawImage(
            image,
            (image.naturalWidth - side) / 2,
            (image.naturalHeight - side) / 2,
            side,
            side,
            0,
            0,
            512,
            512,
        );

        const outputType = file.type === "image/jpeg" ? "image/jpeg" : "image/png";
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, outputType, 0.92));
        if (!blob) return file;
        const extension = outputType === "image/jpeg" ? "jpg" : "png";
        return new File([blob], file.name.replace(/\.[^.]+$/, `.${extension}`), { type: outputType });
    } finally {
        URL.revokeObjectURL(sourceUrl);
    }
}

interface UploadSectionProps {
    label?: string;
    desc?: string;
    onUpload?: (file: File | null) => void;
    isError?: boolean;
    value?: File | null;
    /** Already-uploaded Cloudinary URL (hydration or eager upload). */
    uploadedUrl?: string | null;
    uploading?: boolean;
    /** File picker accept list. Defaults to images + PDF (KYC). */
    accept?: string;
    /** Helper text under the drop zone. */
    helperText?: string;
    /** Optional bottom callout text under the dropzone; defaults to existing message. */
    infoText?: string;
    /** When true, only PDF / PowerPoint files are accepted unless `allowVideo` is true. */
    documentsOnly?: boolean;
    /** When true alongside default image mode, also allows SVG files. */
    allowSvg?: boolean;
    /** Optional minimum width & height in pixels for raster images (e.g. 400 for 400x400). */
    minSquarePixels?: number;
    /** When true alongside `documentsOnly`, also accepts MP4 / MOV video files. */
    allowVideo?: boolean;
    /** Optional maximum file size in megabytes. */
    maxFileSizeMb?: number;
    /** Automatically center-crop raster images to a 512x512 square before upload. */
    cropSquare?: boolean;
}

export function UploadSection({
    label,
    desc,
    onUpload,
    isError,
    value,
    uploadedUrl,
    uploading = false,
    accept,
    helperText,
    infoText,
    documentsOnly = false,
    allowSvg = false,
    minSquarePixels,
    allowVideo = false,
    maxFileSizeMb,
    cropSquare = false,
}: UploadSectionProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [typeError, setTypeError] = useState<string | null>(null);
    const previewUrl = useMemo(
        () => value instanceof File ? URL.createObjectURL(value) : uploadedUrl ?? null,
        [uploadedUrl, value],
    );

    useEffect(() => {
        return () => {
            if (previewUrl?.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    const baseDocumentAccept = allowVideo
        ? `${DOCUMENT_ACCEPT},${VIDEO_ACCEPT_SUFFIX}`
        : DOCUMENT_ACCEPT;

    const resolvedAccept = accept ?? (documentsOnly ? baseDocumentAccept : DEFAULT_ACCEPT);

    const resolvedHelper =
        helperText ??
        (documentsOnly
            ? allowVideo
                ? "Click here to upload, or drag and drop files (PDF, PowerPoint, MP4 and MOV are supported)"
                : "Click here to upload, or drag and drop files (PDF and PowerPoint are supported)"
            : "Click here to upload, or drag and drop files (JPG's and PNG's are supported)");

    const resolvedInfoText =
        infoText ?? "Ensure the document is clear and all information is visible";

    const handleContainerClick = () => {
        fileInputRef.current?.click();
    };

    const applyFile = async (selectedFile: File | undefined) => {
        if (!selectedFile) return;

        if (!documentsOnly && isSvgFile(selectedFile) && !allowSvg) {
            setTypeError("Please upload a JPG, PNG, or PDF file");
            onUpload?.(null);
            return;
        }

        if (documentsOnly && !isAllowedDocument(selectedFile, allowVideo)) {
            setTypeError(
                allowVideo
                    ? "Please upload a PDF, PowerPoint (.pdf, .ppt, .pptx), or video (.mp4, .mov) file"
                    : "Please upload a PDF or PowerPoint file (.pdf, .ppt, .pptx)"
            );
            onUpload?.(null);
            return;
        }

        if (maxFileSizeMb !== undefined && selectedFile.size > maxFileSizeMb * 1024 * 1024) {
            setTypeError(`Maximum file size is ${maxFileSizeMb}MB`);
            onUpload?.(null);
            return;
        }

        if (minSquarePixels !== undefined) {
            if (!isAllowedImage(selectedFile, allowSvg)) {
                setTypeError(
                    allowSvg
                        ? "Please upload a JPG, PNG, or SVG file"
                        : "Please upload a JPG or PNG file"
                );
                onUpload?.(null);
                return;
            }

            const dimensionError = await validateImageDimensions(selectedFile, minSquarePixels, !cropSquare);
            if (dimensionError) {
                setTypeError(dimensionError);
                onUpload?.(null);
                return;
            }
        } else if (!documentsOnly && selectedFile.type.startsWith("image/") && !isAllowedImage(selectedFile, allowSvg)) {
            setTypeError(
                allowSvg
                    ? "Please upload a JPG, PNG, or SVG file"
                    : "Please upload a JPG or PNG file"
            );
            onUpload?.(null);
            return;
        }

        setTypeError(null);
        onUpload?.(cropSquare ? await cropImageToSquare(selectedFile) : selectedFile);
    };

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        void applyFile(e.target.files?.[0]);
        e.target.value = '';
    };

    const clearFile = (e: MouseEvent) => {
        e.stopPropagation();
        setTypeError(null);
        onUpload?.(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        void applyFile(e.dataTransfer.files?.[0]);
    };

    const hasFile = value instanceof File || (value && typeof value === 'object' && 'name' in value);
    const hasUploaded = Boolean(uploadedUrl);
    const showCompleted = Boolean(hasFile || hasUploaded);
    const displayName = hasFile
        ? (value?.name || "Document Uploaded")
        : hasUploaded
            ? displayNameFromPathOrKey(uploadedUrl!)
            : "Document Uploaded";
    const showError = (isError && !showCompleted && !uploading) || Boolean(typeError);
    const completedIsVideo = isVideoFile(value, uploadedUrl);

    const dropzoneSurfaceClass = showCompleted
        ? 'border-[#A7B832] bg-[#F9FAF5]'
        : allowVideo
            ? 'border-[#D0D5DD] bg-[#F9FAFB] hover:bg-[#F3F4F6]'
            : 'border-[#E6EEDC] bg-white hover:bg-gray-50';

    return (
        <div className="space-y-2">
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept={resolvedAccept}
                className="hidden"
                disabled={uploading}
            />

            {label && (
                <p className="text-[16px] text-[#2C2C2C]" style={TYPOGRAPHY.body}>
                    {label} <span className="text-red-500">*</span>
                </p>
            )}

            {desc && (
                <p className="text-[14px] text-gray-400" style={TYPOGRAPHY.body}>
                    {desc}
                </p>
            )}

            <div
                onClick={uploading ? undefined : handleContainerClick}
                onDragOver={uploading ? undefined : handleDragOver}
                onDrop={uploading ? undefined : handleDrop}
                className={`
                    border-2 border-dashed rounded-xl px-10 py-[72px] flex flex-col items-center justify-center 
                    transition-all text-center
                    ${uploading ? 'cursor-wait opacity-80' : 'cursor-pointer'}
                    ${dropzoneSurfaceClass}
                    ${showError ? 'border-red-500 bg-red-50' : ''} 
                `}
            >
                {uploading ? (
                    <div className="flex flex-col items-center gap-3">
                        <Loader2 className="w-8 h-8 text-[#A7B832] animate-spin" />
                        <p className="text-[14px] text-gray-500" style={TYPOGRAPHY.body}>
                            Uploading…
                        </p>
                    </div>
                ) : !showCompleted ? (
                    <>
                        <Upload className={`w-8 h-8 mb-3 ${showError ? 'text-red-400' : 'text-gray-400'}`} />
                        <p className={`text-[14px] max-w-[446px] ${showError ? 'text-red-500' : 'text-gray-500'}`} style={TYPOGRAPHY.body}>
                            {resolvedHelper}
                        </p>
                    </>
                ) : (
                    <div className="flex flex-col items-center animate-in zoom-in-95 duration-200">
                        <div className="relative p-4 bg-white rounded-lg border border-[#A7B832] shadow-sm mb-3">
                            {completedIsVideo ? (
                                <Video className="w-10 h-10 text-[#A7B832]" />
                            ) : previewUrl ? (
                                <NextImage
                                    src={previewUrl}
                                    alt={`${label ?? "Uploaded file"} preview`}
                                    width={112}
                                    height={112}
                                    unoptimized
                                    className="h-28 w-28 rounded-md object-cover"
                                />
                            ) : (
                                <FileText className="w-10 h-10 text-[#A7B832]" />
                            )}
                            <button
                                onClick={clearFile}
                                type="button"
                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition-colors z-20"
                            >
                                <X size={12} />
                            </button>
                        </div>
                        <p className="text-[14px] font-medium text-[#2C2C2C] max-w-[250px] truncate px-2">
                            {displayName}
                        </p>
                        {value?.size ? (
                            <p className="text-[12px] text-gray-400">
                                {(value.size / 1024).toFixed(1)} KB
                            </p>
                        ) : hasUploaded ? (
                            <p className="text-[12px] text-gray-400">Saved to cloud storage</p>
                        ) : null}
                    </div>
                )}
            </div>

            <div className={`flex items-center gap-3 p-2 rounded-lg border ${showError ? 'bg-red-50 border-red-100' : 'bg-[#F0F7FF] border-[#D1E4F9]'}`}>
                <Info className={`w-5 h-5 shrink-0 ${showError ? 'text-red-500' : 'text-[#3E82D5]'}`} />
                <p className={`text-[14px] ${showError ? 'text-red-500' : 'text-[#3E82D5]'}`} style={TYPOGRAPHY.body}>
                    {typeError
                        ? typeError
                        : isError && !showCompleted
                            ? "This document is required to proceed"
                            : resolvedInfoText}
                </p>
            </div>
        </div>
    );
}
