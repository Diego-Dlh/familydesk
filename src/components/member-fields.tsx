import { MEMBER_COLORS, MEMBER_EMOJIS } from "@/lib/constants";

type Props = {
  defaults?: { name: string; emoji: string; color: string };
  /** En edición el PIN es opcional (vacío = no cambiarlo). */
  pinOptional?: boolean;
};

/** Campos de un integrante: nombre, carita, color y PIN. Se usa en el primer inicio y en Familia. */
export function MemberFields({ defaults, pinOptional }: Props) {
  return (
    <>
      <section className="group-card">
        <label className="row">
          <span className="row-label">Nombre</span>
          <input
            name="name"
            required
            maxLength={30}
            defaultValue={defaults?.name}
            placeholder="Ej: Ana"
            autoComplete="off"
            className="row-input"
          />
        </label>
      </section>

      <h2 className="section-title">Carita</h2>
      <section className="group-card grid grid-cols-5 gap-2 p-3">
        {MEMBER_EMOJIS.map((e, i) => (
          <label
            key={e}
            className="pressable flex aspect-square items-center justify-center rounded-2xl text-[30px] has-[:checked]:bg-tint/15 has-[:checked]:ring-2 has-[:checked]:ring-tint"
          >
            <input
              type="radio"
              name="emoji"
              value={e}
              defaultChecked={defaults ? defaults.emoji === e : i === 0}
              className="sr-only"
            />
            {e}
          </label>
        ))}
      </section>

      <h2 className="section-title">Color</h2>
      <section className="group-card grid grid-cols-8 justify-items-center gap-1 px-3 py-4">
        {Object.entries(MEMBER_COLORS).map(([key, hex], i) => (
          <label
            key={key}
            className="pressable h-8 w-8 rounded-full ring-offset-2 ring-offset-card has-[:checked]:ring-[3px]"
            style={{ background: hex, ["--tw-ring-color" as string]: hex }}
          >
            <input
              type="radio"
              name="color"
              value={key}
              defaultChecked={defaults ? defaults.color === key : i === 0}
              className="sr-only"
              aria-label={key}
            />
          </label>
        ))}
      </section>

      <h2 className="section-title">{pinOptional ? "Cambiar PIN (opcional)" : "PIN de 4 números"}</h2>
      <section className="group-card">
        <label className="row">
          <span className="row-label">PIN</span>
          <input
            name="pin"
            type="password"
            inputMode="numeric"
            pattern="\d{4}"
            maxLength={4}
            required={!pinOptional}
            placeholder="••••"
            autoComplete="new-password"
            className="row-input tracking-[0.4em]"
          />
        </label>
        <label className="row">
          <span className="row-label">Repetir</span>
          <input
            name="pin2"
            type="password"
            inputMode="numeric"
            pattern="\d{4}"
            maxLength={4}
            required={!pinOptional}
            placeholder="••••"
            autoComplete="new-password"
            className="row-input tracking-[0.4em]"
          />
        </label>
      </section>
    </>
  );
}
