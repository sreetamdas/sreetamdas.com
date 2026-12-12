/**
 * Accessible transparent-textarea editor over a Shiki preview. The preview and
 * textarea share identical wrapping metrics; the textarea is excluded from PNG
 * capture so caret and selection UI never leak into the exported frame.
 */
"use client";

import type { ThemedToken } from "shiki";

/* oxlint-disable better-tailwindcss/no-unknown-classes -- Route-local classes live in -code-image.css. */
import { Switch } from "@base-ui/react/switch";
import {
	type ChangeEvent,
	type CSSProperties,
	type KeyboardEvent,
	useEffect,
	useId,
	useMemo,
	useRef,
	useState,
} from "react";
import { LuCheck, LuCopy, LuDownload, LuFileCode2, LuLockKeyhole, LuTrash2 } from "react-icons/lu";

import { captureCodeImage, copyImageToClipboard, downloadImage } from "./-export";
import { highlightCode } from "./-highlighter";
import {
	CODE_IMAGE_BLANK_EXPORT_MESSAGE,
	CODE_IMAGE_LANGUAGES,
	clearCodeImageDraft,
	createDefaultDraft,
	calculateExportSize,
	getCodeImageFilenameExtension,
	hasCodeImageContent,
	inferCodeImageLanguageFromFilename,
	isCodeImageLanguage,
	loadCodeImageDraft,
	MAX_CODE_LENGTH,
	MAX_FILENAME_LENGTH,
	MAX_PADDING,
	MIN_PADDING,
	saveCodeImageDraft,
	type CodeImageDraft,
	type CodeImageLanguage,
} from "./-model";
import "./-code-image.css";

type Preview = {
	code: string;
	language: CodeImageLanguage;
	tokens: Array<Array<ThemedToken>>;
	fallback: boolean;
};

type RenderLine = {
	offset: number;
	number: number;
	tokens: Array<ThemedToken>;
};

const FONT_STYLE_ITALIC = 1;
const FONT_STYLE_BOLD = 2;
const FONT_STYLE_UNDERLINE = 4;

function plainTokens(code: string): Array<Array<ThemedToken>> {
	let offset = 0;
	return code.split("\n").map((line) => {
		const lineOffset = offset;
		offset += line.length + 1;
		return line === "" ? [] : [{ content: line, offset: lineOffset, color: "", fontStyle: 0 }];
	});
}

function toRenderLines(tokens: Array<Array<ThemedToken>>): Array<RenderLine> {
	let offset = 0;
	return tokens.map((lineTokens, lineIndex) => {
		const lineOffset = offset;
		offset += lineTokens.reduce((total, token) => total + token.content.length, 0) + 1;
		return { offset: lineOffset, number: lineIndex + 1, tokens: lineTokens };
	});
}

function tokenStyle(token: ThemedToken): CSSProperties {
	const style: CSSProperties = {};
	const fontStyle = token.fontStyle ?? 0;
	if (token.color) style.color = token.color;
	if (fontStyle & FONT_STYLE_ITALIC) style.fontStyle = "italic";
	if (fontStyle & FONT_STYLE_BOLD) style.fontWeight = 700;
	if (fontStyle & FONT_STYLE_UNDERLINE) style.textDecoration = "underline";
	return style;
}

export function CodeImageEditor() {
	const [draft, setDraft] = useState<CodeImageDraft>(loadCodeImageDraft);
	const [preview, setPreview] = useState<Preview | null>(null);
	const [frameSize, setFrameSize] = useState({ width: 0, height: 0 });
	const [isExporting, setIsExporting] = useState(false);
	const [exportStatus, setExportStatus] = useState("Ready to export.");
	const [autosaveAvailable, setAutosaveAvailable] = useState(true);
	const frameRef = useRef<HTMLElement>(null);
	const textareaRef = useRef<HTMLTextAreaElement>(null);
	const lastFilenameExtensionRef = useRef<string | null>(
		getCodeImageFilenameExtension(draft.filename),
	);
	const filenameId = useId();
	const languageId = useId();
	const lineNumbersId = useId();
	const paddingId = useId();
	const scaleId = useId();
	const settingsTitleId = useId();
	const editorHintId = useId();

	const previewIsCurrent =
		preview !== null && preview.code === draft.code && preview.language === draft.language;
	const isHighlighting = !previewIsCurrent;
	const highlightFallback = previewIsCurrent && preview?.fallback === true;
	const visibleTokens = useMemo(
		() => (previewIsCurrent && preview ? preview.tokens : plainTokens(draft.code)),
		[draft.code, preview, previewIsCurrent],
	);
	const lines = useMemo(() => toRenderLines(visibleTokens), [visibleTokens]);
	const lineCount = lines.length;
	const gutterCharacters = Math.max(2, String(lineCount).length);
	const selectedLanguage =
		CODE_IMAGE_LANGUAGES.find((language) => language.id === draft.language) ??
		CODE_IMAGE_LANGUAGES[0];
	const exportSize = calculateExportSize(frameSize.width, frameSize.height, draft.scale);
	const hasContent = hasCodeImageContent(draft.code);
	const canExport = hasContent && !isHighlighting && !isExporting && exportSize.error === null;
	const dimensionsLabel =
		exportSize.width > 0 && exportSize.height > 0
			? `${exportSize.width.toLocaleString()} × ${exportSize.height.toLocaleString()} px`
			: "Measuring…";
	const statusMessage = !hasContent
		? CODE_IMAGE_BLANK_EXPORT_MESSAGE
		: (exportSize.error ??
			(isHighlighting
				? "Highlighting…"
				: highlightFallback
					? "Syntax highlighting is unavailable; plain text is ready."
					: exportStatus));

	useEffect(() => {
		let cancelled = false;

		const timeout = window.setTimeout(() => {
			void highlightCode(draft.code, draft.language)
				.then((tokens) => {
					if (cancelled) return;
					setPreview({
						code: draft.code,
						language: draft.language,
						tokens,
						fallback: false,
					});
				})
				.catch(() => {
					if (cancelled) return;
					setPreview({
						code: draft.code,
						language: draft.language,
						tokens: plainTokens(draft.code),
						fallback: true,
					});
				});
		}, 120);

		return () => {
			cancelled = true;
			window.clearTimeout(timeout);
		};
	}, [draft.code, draft.language]);

	useEffect(() => {
		const timeout = window.setTimeout(() => {
			setAutosaveAvailable(saveCodeImageDraft(draft));
		}, 250);
		return () => window.clearTimeout(timeout);
	}, [draft]);

	useEffect(() => {
		const frame = frameRef.current;
		if (!frame) return;

		const measure = () => {
			const bounds = frame.getBoundingClientRect();
			setFrameSize({ width: bounds.width, height: bounds.height });
		};
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(frame);
		return () => observer.disconnect();
	}, []);

	function updateDraft<Key extends keyof CodeImageDraft>(key: Key, value: CodeImageDraft[Key]) {
		setDraft((current) => ({ ...current, [key]: value }));
	}

	function handleCodeChange(event: ChangeEvent<HTMLTextAreaElement>) {
		updateDraft("code", event.currentTarget.value);
	}

	function handleLanguageChange(event: ChangeEvent<HTMLSelectElement>) {
		const language = event.currentTarget.value;
		if (isCodeImageLanguage(language)) updateDraft("language", language);
	}

	function handleFilenameChange(event: ChangeEvent<HTMLInputElement>) {
		const nextFilename = event.currentTarget.value;
		const nextExtension = getCodeImageFilenameExtension(nextFilename);
		const previousExtension = lastFilenameExtensionRef.current;

		if (nextExtension !== previousExtension) {
			lastFilenameExtensionRef.current = nextExtension;
			const inferred = inferCodeImageLanguageFromFilename(nextFilename);
			if (inferred) {
				setDraft((current) => ({ ...current, filename: nextFilename, language: inferred }));
				return;
			}
		}

		updateDraft("filename", nextFilename);
	}

	function handleScaleChange(event: ChangeEvent<HTMLSelectElement>) {
		const scale = Number(event.currentTarget.value);
		if (scale === 1 || scale === 2) updateDraft("scale", scale);
	}

	function handleEditorKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
		if (event.key === "Escape") {
			event.currentTarget.blur();
			return;
		}
		if (event.key !== "Tab" || event.nativeEvent.isComposing) return;

		event.preventDefault();
		const textarea = event.currentTarget;
		const { selectionStart, selectionEnd } = textarea;
		let nextCode: string;
		let nextStart: number;
		let nextEnd: number;

		if (event.shiftKey) {
			const lineStart = draft.code.lastIndexOf("\n", selectionStart - 1) + 1;
			let removeCount = 0;
			while (removeCount < 2 && draft.code[lineStart + removeCount] === " ") {
				removeCount += 1;
			}
			nextCode = draft.code.slice(0, lineStart) + draft.code.slice(lineStart + removeCount);
			nextStart = Math.max(lineStart, selectionStart - removeCount);
			nextEnd = Math.max(lineStart, selectionEnd - removeCount);
		} else {
			nextCode = draft.code.slice(0, selectionStart) + "  " + draft.code.slice(selectionEnd);
			nextStart = selectionStart + 2;
			nextEnd = selectionStart + 2;
		}

		updateDraft("code", nextCode);
		window.requestAnimationFrame(() => {
			textarea.setSelectionRange(nextStart, nextEnd);
		});
	}

	function clearDraft() {
		setAutosaveAvailable(clearCodeImageDraft());
		const cleared = { ...createDefaultDraft(), code: "" };
		lastFilenameExtensionRef.current = getCodeImageFilenameExtension(cleared.filename);
		setDraft(cleared);
		setExportStatus("Draft cleared.");
		textareaRef.current?.focus();
	}

	async function handleCopy() {
		const frame = frameRef.current;
		if (!frame || !canExport) return;

		setIsExporting(true);
		setExportStatus("Copying image…");
		const image = captureCodeImage(frame, draft.scale);
		try {
			await copyImageToClipboard(image);
			setExportStatus("Image copied to the clipboard.");
		} catch {
			try {
				const blob = await image;
				downloadImage(blob, draft.filename);
				setExportStatus("Clipboard unavailable — the image was downloaded instead.");
			} catch {
				setExportStatus("Could not create the image. Try a shorter snippet or 1×.");
			}
		} finally {
			setIsExporting(false);
		}
	}

	async function handleSave() {
		const frame = frameRef.current;
		if (!frame || !canExport) return;

		setIsExporting(true);
		setExportStatus("Creating PNG…");
		try {
			const blob = await captureCodeImage(frame, draft.scale);
			downloadImage(blob, draft.filename);
			setExportStatus("PNG saved.");
		} catch {
			setExportStatus("Could not create the image. Try a shorter snippet or 1×.");
		} finally {
			setIsExporting(false);
		}
	}

	return (
		<div className="code-image-tool">
			<div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-10">
				<div className="min-w-0">
					<div className="code-image-export-bar">
						<div className="code-image-export-actions">
							<button
								type="button"
								className="code-image-button code-image-button-primary"
								onClick={() => {
									void handleCopy();
								}}
								disabled={!canExport}
							>
								<LuCopy aria-hidden="true" className="size-4" />
								Copy
							</button>
							<div className="code-image-scale-control">
								<label htmlFor={scaleId}>PNG</label>
								<select
									id={scaleId}
									aria-label="PNG scale"
									value={draft.scale}
									onChange={handleScaleChange}
									disabled={isExporting}
								>
									<option value={1}>1×</option>
									<option value={2}>2×</option>
								</select>
							</div>
							<button
								type="button"
								className="code-image-button"
								onClick={() => {
									void handleSave();
								}}
								disabled={!canExport}
							>
								{isExporting ? (
									<LuCheck aria-hidden="true" className="size-4" />
								) : (
									<LuDownload aria-hidden="true" className="size-4" />
								)}
								Save PNG
							</button>
						</div>
						<p className="code-image-export-dimensions font-mono text-xs text-foreground/65 tabular-nums">
							{dimensionsLabel}
						</p>
					</div>
					<output
						aria-label="Export status"
						aria-live="polite"
						className="code-image-export-status mt-2 min-h-5 text-sm text-foreground/65"
					>
						{statusMessage}
					</output>
					<figure ref={frameRef} aria-label="Code image preview" className="code-image-frame mt-5">
						<div className="code-image-frame-header">
							<LuFileCode2 aria-hidden="true" className="size-4 shrink-0" />
							<span className="min-w-0 truncate font-medium">
								{draft.filename.trim() || "snippet.ts"}
							</span>
							<span className="ml-auto shrink-0 text-xs">{selectedLanguage.label}</span>
						</div>
						<div className="code-image-editor" style={{ padding: `${draft.padding}px` }}>
							<div className="code-image-code-area">
								<pre aria-hidden="true" className="code-image-preview">
									{lines.map((line) => (
										<span
											className="code-image-line"
											key={line.offset}
											style={{
												gridTemplateColumns: draft.lineNumbers
													? `${gutterCharacters}ch minmax(0, 1fr)`
													: "minmax(0, 1fr)",
											}}
										>
											{draft.lineNumbers ? (
												<span aria-hidden="true" className="code-image-line-number">
													{line.number}
												</span>
											) : null}
											<span className="code-image-line-content">
												{line.tokens.length === 0
													? "\u200b"
													: line.tokens.map((token) => (
															<span key={token.offset} style={tokenStyle(token)}>
																{token.content}
															</span>
														))}
											</span>
										</span>
									))}
								</pre>
								<textarea
									ref={textareaRef}
									aria-label="Code"
									aria-describedby={editorHintId}
									className="code-image-textarea"
									data-capture-exclude
									value={draft.code}
									readOnly={isExporting}
									onChange={handleCodeChange}
									onKeyDown={handleEditorKeyDown}
									maxLength={MAX_CODE_LENGTH}
									rows={1}
									wrap="soft"
									spellCheck={false}
									autoCapitalize="off"
									autoCorrect="off"
									placeholder="Paste or type your code here…"
									style={{
										paddingLeft: draft.lineNumbers
											? `calc(${gutterCharacters}ch + var(--ci-gutter-gap))`
											: 0,
									}}
								/>
							</div>
						</div>
					</figure>

					<p id={editorHintId} className="sr-only">
						Tab inserts two spaces. Shift Tab removes indentation. Escape leaves the editor.
					</p>
				</div>

				<aside
					aria-labelledby={settingsTitleId}
					className="min-w-0 border-t border-foreground/15 pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8"
				>
					<h2 id={settingsTitleId} className="text-sm font-semibold tracking-tight">
						Snippet settings
					</h2>

					<div className="mt-5 grid gap-5">
						<div className="code-image-field">
							<label htmlFor={filenameId}>Filename</label>
							<input
								id={filenameId}
								type="text"
								value={draft.filename}
								onChange={handleFilenameChange}
								maxLength={MAX_FILENAME_LENGTH}
								disabled={isExporting}
								autoComplete="off"
								spellCheck={false}
							/>
						</div>

						<div className="code-image-field">
							<label htmlFor={languageId}>Language</label>
							<select
								id={languageId}
								value={draft.language}
								onChange={handleLanguageChange}
								disabled={isExporting}
							>
								{CODE_IMAGE_LANGUAGES.map((language) => (
									<option key={language.id} value={language.id}>
										{language.label}
									</option>
								))}
							</select>
						</div>

						<div className="flex min-h-11 items-center justify-between gap-4">
							<label htmlFor={lineNumbersId} className="text-sm font-medium">
								Line numbers
							</label>
							<Switch.Root
								id={lineNumbersId}
								checked={draft.lineNumbers}
								onCheckedChange={(checked) => updateDraft("lineNumbers", checked)}
								disabled={isExporting}
								className="code-image-switch"
							>
								<Switch.Thumb className="code-image-switch-thumb" />
							</Switch.Root>
						</div>

						<div className="code-image-field">
							<div className="flex items-baseline justify-between gap-3">
								<label htmlFor={paddingId}>Padding</label>
								<output htmlFor={paddingId} className="font-mono text-xs tabular-nums">
									{draft.padding}px
								</output>
							</div>
							<input
								id={paddingId}
								className="code-image-range"
								type="range"
								min={MIN_PADDING}
								max={MAX_PADDING}
								step={8}
								value={draft.padding}
								disabled={isExporting}
								onChange={(event) => updateDraft("padding", Number(event.currentTarget.value))}
							/>
						</div>
					</div>

					<div className="mt-6 border-t border-foreground/15 pt-5">
						<div className="flex items-start gap-2 text-sm leading-6 text-foreground/65">
							<LuLockKeyhole aria-hidden="true" className="mt-1 size-4 shrink-0" />
							<p>Your code stays in this browser and is never sent to a server.</p>
						</div>
						<p className="mt-3 text-xs text-foreground/65">
							{draft.code.length.toLocaleString()} / {MAX_CODE_LENGTH.toLocaleString()} characters
						</p>
						<p className="mt-1 text-xs text-foreground/65">
							{autosaveAvailable
								? "Draft autosaves in this browser."
								: "Local autosave is unavailable in this browser."}
						</p>
						<button
							type="button"
							onClick={clearDraft}
							disabled={isExporting}
							className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-global px-2 text-sm text-foreground/70 hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary focus-visible:outline-dashed disabled:cursor-not-allowed disabled:opacity-45"
						>
							<LuTrash2 aria-hidden="true" className="size-4" />
							Clear
						</button>
					</div>
				</aside>
			</div>
		</div>
	);
}
