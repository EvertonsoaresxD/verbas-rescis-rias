export function PerplexityAttribution() {
  return (
    <footer className="w-full pt-3 text-center text-[10px] text-muted-foreground space-y-0.5">
      <div>
        <span
          className="font-semibold"
          style={{
            background: "linear-gradient(90deg,#2ec4b6,#2b7be0)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Datally Analytics
        </span>
      </div>
      <div>
        <a
          href="https://www.perplexity.ai/computer"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-foreground transition-colors"
        >
          Perplexity Computer
        </a>
      </div>
    </footer>
  );
}
