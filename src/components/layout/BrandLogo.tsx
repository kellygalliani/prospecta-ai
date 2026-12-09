import { SubidoLogo } from "@/components/brand/subido-logo";
import { cn } from "@/lib/utils";

type Props = {
  /** Mostra "Prospecta AI" em caps embaixo do logo. */
  withName?: boolean;
  /** Versão clara, para fundo navy. */
  onDark?: boolean;
  /** Altura do logo em px (24 na sidebar, 18 na barra do celular). */
  height?: number;
  className?: string;
};

// Marca do DS SUBIDO: logo SUBIDO AI vetorial (kit/brand) e o nome do produto embaixo, em caps.
// A marca é a SUBIDO AI; o app é o produto. Nunca recolorir a logo por CSS: use onDark (tone="inverse").
export default function BrandLogo({ withName = false, onDark = false, height = 24, className }: Props) {
  return (
    <span className={cn("ds-brand inline-flex flex-col items-start gap-1.5", className)}>
      <SubidoLogo height={height} animate="hover" tone={onDark ? "inverse" : "default"} title="subido AI" />
      {withName && (
        <span
          className={cn("text-[11px] font-medium uppercase leading-none", onDark ? "text-white/60" : "text-[var(--via-text-muted)]")}
          style={{ letterSpacing: "var(--via-ls-mark, 0.22em)" }}
        >
          Prospecta AI
        </span>
      )}
    </span>
  );
}
