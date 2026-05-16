"use client";

import { useEffect, useRef } from "react";

export function DocContent({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const cleanups: (() => void)[] = [];

    ref.current.querySelectorAll("pre").forEach((pre) => {
      const code = pre.querySelector("code");
      if (!code) return;

      pre.style.position = "relative";

      const btn = document.createElement("button");
      btn.textContent = "Copy";
      btn.style.cssText =
        "position:absolute;top:8px;right:8px;font-size:11px;padding:3px 10px;" +
        "border-radius:6px;background:rgba(255,255,255,0.07);color:rgba(255,255,255,0.35);" +
        "border:1px solid rgba(255,255,255,0.08);cursor:pointer;font-family:inherit;";

      const handleClick = async () => {
        await navigator.clipboard.writeText(code.textContent ?? "");
        btn.textContent = "Copied";
        btn.style.color = "rgba(167,139,250,0.9)";
        setTimeout(() => {
          btn.textContent = "Copy";
          btn.style.color = "rgba(255,255,255,0.35)";
        }, 2000);
      };

      btn.addEventListener("click", handleClick);
      pre.appendChild(btn);

      cleanups.push(() => {
        btn.removeEventListener("click", handleClick);
        if (pre.contains(btn)) pre.removeChild(btn);
      });
    });

    return () => cleanups.forEach((fn) => fn());
  }, [html]);

  return (
    <div
      ref={ref}
      className="doc-content"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
