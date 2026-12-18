import { MEMBER_COLORS } from "@/lib/constants";

type Props = {
  user: { name: string; emoji: string; color: string } | null | undefined;
  size?: number;
  ring?: boolean;
};

/** Círculo con el emoji del integrante sobre su color. Sin usuario = "nadie". */
export function Avatar({ user, size = 32, ring = false }: Props) {
  if (!user) {
    return (
      <span
        className="inline-flex shrink-0 items-center justify-center rounded-full border-2 border-dashed border-separator text-secondary"
        style={{ width: size, height: size, fontSize: size * 0.45 }}
        aria-label="Sin asignar"
      >
        ?
      </span>
    );
  }
  const color = MEMBER_COLORS[user.color] ?? MEMBER_COLORS.blue;
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.55,
        background: `${color}33`,
        boxShadow: ring ? `0 0 0 3px ${color}` : undefined,
      }}
      aria-label={user.name}
      title={user.name}
    >
      <span aria-hidden>{user.emoji}</span>
    </span>
  );
}
