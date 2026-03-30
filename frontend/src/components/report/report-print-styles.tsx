"use client";

export function ReportPrintStyles() {
  return (
    <style>{`
      @media print {
        aside {
          display: none !important;
        }
        button, [data-print-hide] {
          display: none !important;
        }
        body, main, .print-container {
          background: white !important;
          color: black !important;
        }
        main {
          margin: 0 !important;
          padding: 0 !important;
          width: 100% !important;
          max-width: 100% !important;
        }
        .report-section {
          break-inside: avoid;
        }
        * {
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        h1, h2, h3 {
          color: #111 !important;
        }
        @page {
          margin: 1cm;
        }
      }
    `}</style>
  );
}
