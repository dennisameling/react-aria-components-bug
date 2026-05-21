import { useEffect, useRef, useState } from "react";
import { Button, DropZone, FileTrigger } from "react-aria-components";

export function App() {
	const scrollerRef = useRef<HTMLDivElement>(null);
	const [log, setLog] = useState<string[]>([]);
	const [scrollTop, setScrollTop] = useState(0);

	useEffect(() => {
		const scroller = scrollerRef.current;
		if (!scroller) return;
		const handler = () => setScrollTop(scroller.scrollTop);
		scroller.addEventListener("scroll", handler);
		return () => scroller.removeEventListener("scroll", handler);
	}, []);

	const capture = (when: "BEFORE" | "AFTER") => {
		const scroller = scrollerRef.current;
		if (!scroller) return;
		const hidden = document.querySelector('button[aria-label="DropZone"]');
		const r = hidden?.getBoundingClientRect();
		const sr = scroller.getBoundingClientRect();
		setLog((l) => [
			...l,
			`${when} — scrollTop=${scroller.scrollTop.toFixed(1)}, activeEl=${describe(document.activeElement)}, hiddenBtnTop=${r?.top.toFixed(1)}, scroller.top=${sr.top.toFixed(1)}, scroller.bottom=${sr.bottom.toFixed(1)}`,
		]);
	};

	return (
		<div style={{ padding: 16, fontFamily: "system-ui, sans-serif" }}>
			<h1 style={{ fontSize: 20, marginBottom: 8 }}>
				React Aria Components — <code>DropZone</code> + <code>FileTrigger</code>{" "}
				scroll-jump reproducer
			</h1>
			<p style={{ marginBottom: 16, maxWidth: 640 }}>
				<strong>Steps:</strong> scroll the box below until the upload button is
				roughly mid-view → click <strong>1. Capture before</strong> → click{" "}
				<strong>Click to upload</strong> → press <kbd>Escape</kbd> to cancel
				the OS file picker → click <strong>2. Capture after</strong>. If the
				bug reproduces, the AFTER <code>scrollTop</code> will differ from the
				BEFORE one (in our captures: BEFORE 632.5 → AFTER 358.5, delta −274
				px), and <code>activeEl</code> will be{" "}
				<code>BUTTON aria-label="DropZone"</code>.
			</p>

			<div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
				<button type="button" onClick={() => capture("BEFORE")}>
					1. Capture before
				</button>
				<button type="button" onClick={() => capture("AFTER")}>
					2. Capture after
				</button>
				<button type="button" onClick={() => setLog([])}>
					Clear log
				</button>
				<span style={{ alignSelf: "center" }}>
					Live scrollTop: <strong>{scrollTop.toFixed(1)}</strong>
				</span>
			</div>

			{/* This outer wrapper has `position: relative` to match common modal /
			    scrollable-card patterns. It is what makes the AriaDropZone's
			    visually-hidden accessibility button (`position: absolute`)
			    resolve against a scrolling element instead of the viewport. */}
			<div
				ref={scrollerRef}
				style={{
					position: "relative",
					height: 400,
					width: 500,
					overflowY: "auto",
					border: "2px solid #444",
					padding: 16,
				}}
			>
				<div style={{ height: 500, background: "#eef", padding: 8 }}>
					Filler 1 — scroll down to reveal the DropZone.
				</div>

				<DropZone
					style={{
						margin: "16px 0",
						padding: 24,
						border: "1px dashed #888",
						borderRadius: 8,
						textAlign: "center",
					}}
				>
					{/* Inner filler pushes the FileTrigger button toward the bottom of
					    the DropZone. The DropZone's visually-hidden accessibility button
					    sits at the TOP of this region, so when the user scrolls to make
					    the FileTrigger button visible, the hidden button is above the
					    scroll container's visible area. Focus → scrollIntoView then
					    yanks the scroll container. */}
					<div style={{ height: 300, background: "#cce", padding: 8 }}>
						Inner DropZone filler — the hidden DropZone accessibility button
						sits at the top of this region, above the visible upload button.
					</div>
					<FileTrigger
						acceptedFileTypes={["image/*"]}
						onSelect={(files) => console.log("selected", files)}
					>
						<Button>Click to upload</Button>
					</FileTrigger>
					<p style={{ marginTop: 8, fontSize: 12 }}>or drag a file here</p>
				</DropZone>

				<div style={{ height: 800, background: "#fee", padding: 8 }}>
					Filler 2 — content below the DropZone.
				</div>
			</div>

			<pre
				style={{
					marginTop: 16,
					padding: 12,
					background: "#f4f4f4",
					maxHeight: 220,
					overflow: "auto",
					fontSize: 12,
				}}
			>
				{log.length === 0 ? "(no captures yet)" : log.join("\n")}
			</pre>
		</div>
	);
}

function describe(el: Element | null) {
	if (!el) return "null";
	const tag = el.tagName;
	const id = el.id ? `#${el.id}` : "";
	const ariaLabel = el.getAttribute("aria-label");
	const text = el.textContent?.substring(0, 30) ?? "";
	return `${tag}${id}${ariaLabel ? ` aria-label="${ariaLabel}"` : ""} text="${text}"`;
}
