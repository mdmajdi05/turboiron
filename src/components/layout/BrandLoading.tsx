import Image from "next/image";

export function BrandLoading() {
  return (
    <div className="brand-loading" role="status" aria-live="polite">
      <div className="brand-loading__content">
        <Image
          className="brand-loading__logo"
          src="/images/turboiron-logo.png"
          alt=""
          width={228}
          height={76}
          sizes="(max-width: 300px) 60vw, 180px"
        />
        <span className="brand-loading__name">TurboIron</span>
        <span className="brand-loading__status">
          <span className="brand-loading__spinner" aria-hidden="true" />
          Loading
        </span>
      </div>
    </div>
  );
}
