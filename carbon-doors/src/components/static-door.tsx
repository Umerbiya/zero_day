import { cn } from "@/lib/utils";

/**
 * Pure HTML/CSS door. It is painted instantly behind the WebGL canvas (zero layout shift,
 * never blocks first paint) and stays as the high-contrast fallback if WebGL is unavailable.
 */
export function StaticDoor({ visible, highContrast }: { visible: boolean; highContrast: boolean }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-1000 md:justify-end md:pr-[24vw]",
        visible ? "opacity-100" : "opacity-0",
      )}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 55% at 70% 45%, rgba(200,169,106,0.14), transparent 70%), radial-gradient(50% 40% at 70% 100%, rgba(255,255,255,0.05), transparent 70%)",
        }}
      />
      <div
        className={cn(
          "relative mt-[-4vh] aspect-[1/2.15] w-[min(30vw,220px)] min-w-[120px] border-[10px] border-[#17181c] md:w-[min(17vw,250px)]",
          highContrast
            ? "shadow-[0_0_0_2px_#C8A96A,0_0_90px_-10px_rgba(200,169,106,0.5)]"
            : "shadow-[0_0_0_1px_rgba(200,169,106,0.5),0_40px_120px_-20px_rgba(0,0,0,0.9)]",
        )}
      >
        <div className="carbon-weave absolute inset-0" />
        <div className="absolute inset-y-0 right-[16%] w-[2px] bg-gold/80" />
        <div className="absolute right-[7%] top-[38%] h-[22%] w-[5px] rounded-full bg-gold shadow-[0_0_14px_rgba(200,169,106,0.6)]" />
        <div className="absolute right-[7%] top-[41%] size-[5px] rounded-full bg-[#fff2cf]" />
      </div>
    </div>
  );
}
