"use client"

import { useState } from "react"
import { Document, Page, pdfjs } from "react-pdf"
import { ChevronDown, Download, Maximize2, Minimize2, ZoomIn, ZoomOut } from "lucide-react"

pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString()

interface PdfReaderProps {
  documentName: string
  source: string
}

function PdfReaderToolbar({ page, numPages, zoom, onZoomOut, onZoomIn, downloadUrl, isFullscreen, onToggleFullscreen }: { page: number; numPages: number; zoom: number; onZoomOut: () => void; onZoomIn: () => void; downloadUrl: string; isFullscreen: boolean; onToggleFullscreen: () => void }) {
  return <div className="flex items-center gap-3 border-b border-[#EFEFEF] bg-white px-3 py-2 text-[#5F5F5F]"><button type="button" aria-label="Zoom out" onClick={onZoomOut} className="rounded p-1 hover:bg-[#F4F4F4]"><ZoomOut className="h-4 w-4" /></button><button type="button" aria-label="Zoom in" onClick={onZoomIn} className="rounded p-1 hover:bg-[#F4F4F4]"><ZoomIn className="h-4 w-4" /></button><span className="h-5 w-px bg-[#E8E8E8]" /><span className="text-xs">{page} / {numPages || 1}</span><span className="text-xs">{zoom}%</span><ChevronDown className="h-3 w-3" /><a href={downloadUrl} download aria-label="Download document" className="ml-auto rounded p-1 hover:bg-[#F4F4F4]"><Download className="h-4 w-4" /></a><button type="button" aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"} onClick={onToggleFullscreen} className="rounded p-1 hover:bg-[#F4F4F4]">{isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}</button></div>
}

export function PdfReader({ documentName, source }: PdfReaderProps) {
  const [zoom, setZoom] = useState(100)
  const [page, setPage] = useState(1)
  const [numPages, setNumPages] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const scale = zoom / 100

  return <div className={isFullscreen ? "fixed inset-0 z-[90] flex flex-col bg-white" : "overflow-hidden rounded-xl border border-[#E8E8E8] bg-white"}><PdfReaderToolbar page={page} numPages={numPages} zoom={zoom} onZoomOut={() => setZoom((value) => Math.max(75, value - 25))} onZoomIn={() => setZoom((value) => Math.min(150, value + 25))} downloadUrl={source} isFullscreen={isFullscreen} onToggleFullscreen={() => setIsFullscreen((value) => !value)} /><div className="flex min-h-[360px] flex-1 items-start justify-center overflow-auto bg-white p-6"><Document file={source} onLoadSuccess={({ numPages: loadedPages }) => { setNumPages(loadedPages); setPage(1) }} loading={<p className="text-sm text-[#858585]">Loading PDF preview…</p>} error={<p className="text-sm text-[#D11313]">Unable to load this PDF preview.</p>}><Page pageNumber={page} width={280 * scale} renderTextLayer={false} renderAnnotationLayer={false} aria-label={`${documentName} page ${page}`} /></Document></div></div>
}
