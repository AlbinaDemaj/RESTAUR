import { Leaf, Flame, Wine, HeartHandshake, ArrowRight } from "lucide-react";
import { Button, PageHeader, Reveal, SectionTitle } from "../components/ui";
import { chefs } from "../data/site";

const timeline = [
  ["1950", "Twelve tables on Albemarle Street", "Giulia and Arturo Bellandi open a tiny bistro with a wood oven and a handwritten menu."],
  ["1978", "The oak grill is lit", "The grill that still runs today is built into the old coal cellar."],
  ["2004", "A second generation", "Marco returns from Florence and starts the dry-ageing room and the wine list."],
  ["2019", "The garden terrace", "The courtyard is covered, heated and planted with herbs we cook with."],
  ["Today", "Still learning", "A team of 38, a supper club, and a kitchen that buys from 22 British farms."],
];

const values = [
  { icon: Leaf, title: "Seasonal, always", text: "The menu changes with what our farmers pick. If it isn't good this week, it isn't on." },
  { icon: Flame, title: "Cooked over oak", text: "Our grill burns British oak from managed woodland. It tastes like it." },
  { icon: Wine, title: "Small growers", text: "Half our wine list comes from families making fewer than 20,000 bottles a year." },
  { icon: HeartHandshake, title: "Looked after", text: "Paid fairly, trained well, tipped fully. Great service starts in the staff room." },
];

export default function About() {
  return (
    <>
      <PageHeader eyebrow="Our story" title="Three generations, one oak fire" intro="Restaur has fed Mayfair since 1950. The family is still here, and so is the grill." image="./images/venue-hall.webp" />

      <section className="container-x grid gap-14 py-20 lg:grid-cols-2 lg:items-center">
        <Reveal>
          <SectionTitle eyebrow="How we cook" title="Simple food, done with almost unreasonable care" />
          <p className="mt-6 text-lg leading-relaxed text-smoke">
            We bake bread before dawn, butcher and dry-age our own beef, and make every sauce from scratch. Nothing clever for the
            sake of it, just good produce treated with patience. When you sit down, we want you to feel looked after, whether it's a
            quick lunch or the most important dinner of your year.
          </p>
          <Button to="/reserve" className="mt-8">Book a table <ArrowRight size={16} /></Button>
        </Reveal>
        <Reveal delay={0.1} className="grid grid-cols-2 gap-4">
          <img src="./images/chef-smoke.webp" alt="Chef at the grill" className="aspect-[3/4] w-full rounded-3xl object-cover" loading="lazy" />
          <img src="./images/dish-lamb-rack.webp" alt="Lamb rack" className="mt-12 aspect-[3/4] w-full rounded-3xl object-cover" loading="lazy" />
        </Reveal>
      </section>

      <section className="bg-linen py-20">
        <div className="container-x">
          <SectionTitle center eyebrow="What we believe" title="Four things we won't compromise on" />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, n) => (
              <Reveal key={v.title} delay={n * 0.06}>
                <div className="h-full rounded-3xl bg-cream p-7">
                  <v.icon className="text-wine" />
                  <h3 className="mt-5 font-display text-2xl font-semibold">{v.title}</h3>
                  <p className="mt-2 text-smoke">{v.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-20">
        <SectionTitle eyebrow="Since 1950" title="Our timeline" />
        <ol className="mt-12 border-l-2 border-wine/20">
          {timeline.map(([year, title, text], n) => (
            <Reveal key={year} delay={n * 0.05}>
              <li className="relative pb-10 pl-8 last:pb-0">
                <span className="absolute -left-[9px] top-2 h-4 w-4 rounded-full border-4 border-cream bg-wine" />
                <p className="font-display text-3xl font-semibold text-wine">{year}</p>
                <p className="mt-1 text-xl font-semibold">{title}</p>
                <p className="mt-1 max-w-xl text-smoke">{text}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="bg-ink py-20 text-cream">
        <div className="container-x">
          <SectionTitle light eyebrow="The team" title="Meet the chefs" />
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {chefs.map((c) => (
              <figure key={c.name}>
                <img src={c.image} alt={c.name} className="aspect-square w-full rounded-3xl object-cover" loading="lazy" />
                <figcaption className="mt-4">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-saffron">{c.role}</p>
                  <p className="font-display text-3xl font-semibold">{c.name}</p>
                  <p className="mt-2 text-cream/65">{c.bio}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
