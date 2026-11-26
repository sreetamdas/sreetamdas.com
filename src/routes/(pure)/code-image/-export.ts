/**
 * PNG capture and clipboard helpers for the code-image frame. The capture
 * dependency loads only when a visitor actually exports an image.
 */
import {
	calculateExportSize,
	MAX_EXPORT_DIMENSION,
	sanitizeDownloadFilename,
	type CodeImageScale,
} from "./-model";

export async function captureCodeImage(node: HTMLElement, scale: CodeImageScale): Promise<Blob> {
	await Promise.all([document.fonts.load("16px Iosevka"), document.fonts.ready]);
	const { domToBlob } = await import("modern-screenshot");
	const bounds = node.getBoundingClientRect();
	const size = calculateExportSize(bounds.width, bounds.height, scale);
	if (size.error) throw new Error(size.error);

	return domToBlob(node, {
		scale,
		maximumCanvasSize: MAX_EXPORT_DIMENSION,
		drawImageInterval: 100,
		backgroundColor: null,
		filter: (element) =>
			!(element instanceof Element && element.hasAttribute("data-capture-exclude")),
		style: {
			margin: "0",
			boxShadow: "none",
			transform: "none",
		},
	});
}

export async function copyImageToClipboard(image: Promise<Blob>): Promise<void> {
	if (typeof ClipboardItem === "undefined" || typeof navigator.clipboard?.write !== "function") {
		throw new Error("Image clipboard writes are not supported in this browser.");
	}

	const item = new ClipboardItem({ "image/png": image });
	await navigator.clipboard.write([item]);
}

export function downloadImage(blob: Blob, filename: string): void {
	const url = URL.createObjectURL(blob);
	const anchor = document.createElement("a");
	anchor.href = url;
	anchor.download = sanitizeDownloadFilename(filename);
	document.body.appendChild(anchor);
	anchor.click();
	anchor.remove();
	window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}
