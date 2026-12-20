"use client";

export function PrintButton({ children = "Print or save as PDF" }: { children?: React.ReactNode }) {
  return (
    <button type="button" onClick={() => window.print()} className="btn-primary print:hidden">
      {children}
    </button>
  );
}
