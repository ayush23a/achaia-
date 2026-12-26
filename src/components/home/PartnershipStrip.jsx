import PartnerBadge from "../common/PartnerBadge";

const PartnershipStrip = () => {
  return (
    <section
      aria-label="Official Hostinger Partnership"
      className="bg-[#111111] border-t border-[#262626]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-margin-desktop py-6 sm:py-8">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:gap-8">
          <div className="space-y-1 max-w-2xl min-w-0">
            <p className="text-[10.5px] sm:text-[11px] font-mono font-semibold uppercase tracking-[0.12em] text-[#315EFB]">
              Official Partnership
            </p>
            <p className="text-sm sm:text-base font-medium text-[#F5F5F3] leading-snug">
              Achaia Labs is now an official Hostinger Partner.
            </p>
            <p className="text-xs sm:text-sm text-[#A6A6A6] leading-snug">
              Strengthening the ecosystem behind our work.
            </p>
          </div>

          <div className="flex items-center justify-end shrink-0">
            <PartnerBadge
              className="h-11 sm:h-[53px] w-auto"
              loading="eager"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default PartnershipStrip;
