import bg from "@/assets/kitchenart/detail-bg.svg"
import divider from "@/assets/kitchenart/detail-divider.svg"
import potFront from "@/assets/kitchenart/detail-pot-front.png"
import potInside from "@/assets/kitchenart/detail-pot-inside.png"
import potLid from "@/assets/kitchenart/detail-pot-lid.png"
import close from "@/assets/kitchenart/close.svg"
import logo from "@/assets/kitchenart/logo-small-light.svg"

const SPECS = [
  { label: "Color", value: "Cream" },
  { label: "Capacity", value: "1.8L" },
  { label: "Material", value: "Ceramic · Wood" },
  { label: "Size", value: "Ø18 × H15cm" },
]

type KitchenartDetailProps = {
  onClose: () => void
}

export function KitchenartDetail({ onClose }: KitchenartDetailProps) {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-6 absolute inset-0 z-20 overflow-y-auto duration-300">
      {/* 390×2028 green panel with grain (the Figma fill, stretched to the content height) */}
      <div
        className="flex min-h-full flex-col bg-[#697254] bg-size-[100%_100%] pt-[52px] pb-[275px] text-[#f5e9dc]"
        style={{ backgroundImage: `url(${bg})` }}
      >
        <header className="relative mx-[20px] h-[28px]">
          <img src={logo} alt="Kitchenart" width={94.3645} height={16} />
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="absolute top-0 -right-[6px] transition-opacity active:opacity-70"
          >
            <img src={close} alt="" width={28} height={28} />
          </button>
        </header>

        <h1 className="font-helvetica mx-[20px] mt-[24px] h-[74px] text-[52px] leading-[normal] font-medium tracking-[-1.04px] whitespace-nowrap">
          Cooking Pot
        </h1>

        <section className="mx-[20px] flex justify-between">
          <div>
            <p className="font-helvetica text-[18px] leading-[22px]">Ceramic Pot 18cm</p>
            <p className="font-sans text-[18px] leading-[24px]">
              세라믹 코팅 냄비
              <br />
              원목 손잡이
            </p>
          </div>
          <div className="relative h-[188px] w-[161px] shrink-0 overflow-hidden bg-[#d9d9d9]">
            <img
              src={potLid}
              alt="Cooking pot lid with beech-wood knob"
              className="absolute top-[-9px] right-[-10px] h-[261px] w-[174px] max-w-none object-cover"
            />
          </div>
        </section>

        <dl className="mx-[20px] mt-[37px] flex flex-col gap-[12px]">
          {SPECS.map((s) => (
            <div key={s.label} className="flex flex-col gap-[12px]">
              <div className="flex justify-between text-[14px] leading-[normal] whitespace-nowrap">
                <dt className="font-helvetica text-[rgba(245,233,220,0.7)]">{s.label}</dt>
                <dd className="font-helvetica font-medium">{s.value}</dd>
              </div>
              <img src={divider} alt="" width={350} height={1} className="w-full" />
            </div>
          ))}
        </dl>

        {/* full-bleed crops: 390×369 in Figma, scaled with the screen width (offsets kept as %) */}
        <div className="relative mt-[32px] aspect-[390/369] w-full shrink-0 overflow-hidden bg-white">
          <img
            src={potLid}
            alt=""
            loading="lazy"
            className="absolute top-[-8.4%] left-0 h-auto w-[100.26%] max-w-none"
          />
        </div>

        <div className="relative mt-[28px] ml-auto h-[295px] w-[269px] shrink-0 overflow-hidden bg-white">
          <img
            src={potInside}
            alt="Inside of the ceramic pot"
            loading="lazy"
            className="absolute top-[-75px] left-0 h-[720px] w-[480px] max-w-none object-cover"
          />
        </div>

        <div className="relative mt-[28px] aspect-[390/369] w-full shrink-0 overflow-hidden bg-white">
          <img
            src={potFront}
            alt="Front view of the cream cooking pot"
            loading="lazy"
            className="absolute top-[-29.81%] left-[0.26%] h-auto w-[99.74%] max-w-none"
          />
        </div>

        <footer className="font-helvetica mx-[20px] mt-[60px] flex justify-between text-[11px] font-medium">
          <span>Modern basics for everyday cooking</span>
          <span>@2026</span>
        </footer>
      </div>
    </div>
  )
}
