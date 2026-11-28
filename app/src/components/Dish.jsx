import { useEffect, useMemo, useState } from "react";
import { Plus, Flame, Star } from "lucide-react";
import { Badge, Button, Choice, Field, Modal, QtyStepper } from "./ui";
import { useStore, useToast } from "../store/store";
import { dietary } from "../data/menu";
import { describeSelections, lineKey, lineUnitPrice, money } from "../lib/utils";

export function DietTags({ tags }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {tags
        .filter((t) => t !== "signature")
        .map((t) => {
          const d = dietary.find((x) => x.id === t);
          return d ? (
            <span key={t} title={d.label} className="rounded-md bg-olive/10 px-1.5 py-0.5 text-[11px] font-bold text-olive">
              {t === "spicy" ? <Flame size={11} className="inline text-wine" /> : d.short}
            </span>
          ) : null;
        })}
    </div>
  );
}

export function DishCard({ dish, onOpen }) {
  const hasImage = Boolean(dish.image);
  return (
    <article
      className={`group relative flex overflow-hidden rounded-3xl bg-white shadow-card transition duration-500 hover:-translate-y-1 hover:shadow-lift ${
        hasImage ? "flex-col" : "flex-col p-6"
      } ${dish.soldOut ? "opacity-60" : ""}`}
    >
      {hasImage && (
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={dish.image}
            alt={dish.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
          <div className="absolute left-3 top-3 flex gap-1.5">
            {dish.tags.includes("signature") && <Badge tone="dark"><Star size={11} /> Signature</Badge>}
            {dish.popular && <Badge tone="gold">Popular</Badge>}
          </div>
          {dish.soldOut && (
            <div className="absolute inset-0 flex items-center justify-center bg-ink/50">
              <span className="rounded-full bg-cream px-4 py-2 text-sm font-bold text-ink">Sold out today</span>
            </div>
          )}
        </div>
      )}
      <div className={`flex flex-1 flex-col ${hasImage ? "p-5" : ""}`}>
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-display text-2xl font-semibold leading-tight">{dish.name}</h3>
          <span className="whitespace-nowrap font-semibold tabular-nums text-wine">{money(dish.price)}</span>
        </div>
        <p className="mt-2 flex-1 text-[15px] leading-relaxed text-smoke">{dish.description}</p>
        <div className="mt-4 flex items-center justify-between gap-3">
          <DietTags tags={dish.tags} />
          <button
            type="button"
            onClick={() => onOpen(dish)}
            disabled={dish.soldOut}
            className="flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-sm font-semibold text-cream transition hover:bg-wine disabled:cursor-not-allowed disabled:bg-ink/30"
            aria-label={`Add ${dish.name}`}
          >
            <Plus size={16} /> {dish.soldOut ? "Sold out" : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
}

/* Dialog that collects options, quantity and a kitchen note, then adds to the cart. */
export function DishModal({ dish, onClose }) {
  const { dispatch } = useStore();
  const toast = useToast();
  const [selections, setSelections] = useState({});
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);

  useEffect(() => {
    if (!dish) return;
    // Pre-select the first choice of required groups.
    const init = {};
    for (const g of dish.options || []) if (g.type === "single" && g.required) init[g.id] = g.choices[0].id;
    setSelections(init);
    setQty(1);
    setNote("");
    setTried(false);
  }, [dish]);

  const unit = useMemo(() => (dish ? lineUnitPrice(dish, selections) : 0), [dish, selections]);
  const missing = (dish?.options || []).filter((g) => g.required && !selections[g.id]);

  const toggleMulti = (groupId, choiceId) =>
    setSelections((s) => {
      const cur = s[groupId] || [];
      return { ...s, [groupId]: cur.includes(choiceId) ? cur.filter((x) => x !== choiceId) : [...cur, choiceId] };
    });

  const add = () => {
    setTried(true);
    if (missing.length) return;
    dispatch({
      type: "cart/add",
      line: {
        key: lineKey(dish.id, selections, note),
        dishId: dish.id,
        name: dish.name,
        image: dish.image || null,
        selections,
        summary: describeSelections(dish, selections),
        note: note.trim(),
        qty,
        unitPrice: unit,
      },
    });
    toast(`${qty} × ${dish.name} added to your order`);
    onClose();
  };

  return (
    <Modal open={Boolean(dish)} onClose={onClose} label={dish?.name}>
      {dish && (
        <div>
          {dish.image && <img src={dish.image} alt={dish.name} className="aspect-[16/9] w-full object-cover" />}
          <div className="p-6 sm:p-8">
            <DietTags tags={dish.tags} />
            <h2 className="mt-3 font-display text-4xl font-semibold leading-tight">{dish.name}</h2>
            <p className="mt-3 leading-relaxed text-smoke">{dish.description}</p>

            {(dish.options || []).map((group) => (
              <fieldset key={group.id} className="mt-7">
                <legend className="mb-3 flex w-full items-center justify-between text-sm font-bold">
                  {group.label}
                  {group.required ? (
                    <span className={`text-xs font-semibold ${tried && !selections[group.id] ? "text-wine" : "text-smoke"}`}>Required</span>
                  ) : (
                    <span className="text-xs font-semibold text-smoke">Optional</span>
                  )}
                </legend>
                <div className="grid gap-2">
                  {group.choices.map((c) => {
                    const checked =
                      group.type === "multi" ? (selections[group.id] || []).includes(c.id) : selections[group.id] === c.id;
                    return (
                      <Choice
                        key={c.id}
                        type={group.type === "multi" ? "checkbox" : "radio"}
                        name={`${dish.id}-${group.id}`}
                        checked={checked}
                        onChange={() =>
                          group.type === "multi"
                            ? toggleMulti(group.id, c.id)
                            : setSelections((s) => ({ ...s, [group.id]: c.id }))
                        }
                      >
                        <span className="flex-1">{c.label}</span>
                        {c.price > 0 && <span className="ml-auto pl-3 text-sm text-smoke">+{money(c.price)}</span>}
                      </Choice>
                    );
                  })}
                </div>
              </fieldset>
            ))}

            <Field
              className="mt-7"
              as="textarea"
              label="Note for the kitchen"
              placeholder="Allergies, no onions, cut in half for the kids…"
              value={note}
              maxLength={160}
              onChange={(e) => setNote(e.target.value)}
            />

            <div className="sticky bottom-0 -mx-6 mt-8 flex items-center gap-4 border-t border-ink/10 bg-cream px-6 pb-1 pt-5 sm:-mx-8 sm:px-8">
              <QtyStepper value={qty} onChange={setQty} />
              <Button className="flex-1" size="lg" onClick={add}>
                Add to order · {money(unit * qty)}
              </Button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
