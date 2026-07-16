import { Link } from "@tanstack/react-router";
import logo from "@/assets/namaa-logo.png";

interface Props {
  size?: number;
  showTagline?: boolean;
  className?: string;
}

export function NamaaLogo({ size = 88, showTagline = false, className = "" }: Props) {
  return (
    <div className={`flex flex-col items-center ${className}`}>
      <img
        src={logo}
        alt="نماء"
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className="object-contain drop-shadow-[0_6px_20px_rgba(32,63,154,0.18)]"
      />
      {showTagline && (
        <p className="mt-3 text-sm text-muted-foreground">قرارات مالية أذكى تبدأ من هنا.</p>
      )}
    </div>
  );
}

export function AppHeader({
  title,
  back,
}: {
  title?: string;
  back?: string;
}) {
  return (
    <header className="flex items-center justify-between px-5 pt-4 pb-3">
      <div className="w-10">
        {back && (
          <Link
            to={back}
            className="flex h-10 w-10 items-center justify-center rounded-full glass text-primary"
            aria-label="رجوع"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M9 6l6 6-6 6"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        )}
      </div>
      <div className="flex flex-col items-center">
        <img src={logo} alt="نماء" width={44} height={44} className="object-contain" />
        {title && <h1 className="mt-1 text-xs font-semibold text-primary">{title}</h1>}
      </div>
      <div className="w-10" />
    </header>
  );
}
