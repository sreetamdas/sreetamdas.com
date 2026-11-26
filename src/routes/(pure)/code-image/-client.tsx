"use client";

/**
 * Keep the editor, Shiki grammars, and capture dependency out of the server
 * render and out of every other route's initial bundle.
 */
import { lazy, Suspense, useSyncExternalStore } from "react";

const CodeImageEditor = lazy(() =>
	import("./-editor").then((module) => ({ default: module.CodeImageEditor })),
);

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

function EditorFallback() {
	return (
		<div
			aria-busy="true"
			aria-live="polite"
			className="grid min-h-96 place-items-center border-t border-foreground/15 font-mono text-sm text-foreground/60"
		>
			Loading the local editor…
		</div>
	);
}

export function CodeImageClient() {
	const mounted = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

	if (!mounted) return <EditorFallback />;

	return (
		<Suspense fallback={<EditorFallback />}>
			<CodeImageEditor />
		</Suspense>
	);
}
