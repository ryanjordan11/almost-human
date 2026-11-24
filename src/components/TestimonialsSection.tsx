import { cn } from "@/lib/utils";
import { InfiniteSlider } from "@/components/ui/infinite-slider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

type Testimonial = {
  quote: string;
  image: string;
  name: string;
  role: string;
  company?: string;
};

const testimonials: Testimonial[] = [
  {
    quote:
      "We swapped three provider SDKs for one OpenAI-compatible endpoint. Model switches are a config change now.",
    image: "https://api.dicebear.com/9.x/thumbs/svg?seed=Maya",
    name: "Maya Chen",
    role: "Staff Engineer",
    company: "Northline",
  },
  {
    quote:
      "One credit balance across chat, image, and coding models. Finance finally stopped asking which vendor invoice is which.",
    image: "https://api.dicebear.com/9.x/thumbs/svg?seed=Jonah",
    name: "Jonah Reed",
    role: "Head of Platform",
    company: "Orbit Labs",
  },
  {
    quote:
      "The catalog pricing is clear per million tokens. We picked a cheaper coding model in ten minutes and shipped.",
    image: "https://api.dicebear.com/9.x/thumbs/svg?seed=Priya",
    name: "Priya Nair",
    role: "ML Engineer",
    company: "Stackform",
  },
  {
    quote:
      "Playground to production was the same model ID. No surprise diffs when we moved off the demo.",
    image: "https://api.dicebear.com/9.x/thumbs/svg?seed=Alex",
    name: "Alex Ortiz",
    role: "Founding Engineer",
    company: "Harbor AI",
  },
  {
    quote:
      "We route free models for evals and paid ones for prod through the same key. That alone paid for the switch.",
    image: "https://api.dicebear.com/9.x/thumbs/svg?seed=Samira",
    name: "Samira Okonkwo",
    role: "CTO",
    company: "Lumen Desk",
  },
  {
    quote:
      "Docs matched the OpenAI SDK. Our existing client code worked after changing the base URL and key.",
    image: "https://api.dicebear.com/9.x/thumbs/svg?seed=Chris",
    name: "Chris Vogel",
    role: "Backend Lead",
    company: "Fieldnote",
  },
  {
    quote:
      "Image and chat on one balance means our product team iterates without opening five billing tabs.",
    image: "https://api.dicebear.com/9.x/thumbs/svg?seed=Elena",
    name: "Elena Park",
    role: "Product Manager",
    company: "Canvasly",
  },
  {
    quote:
      "Usage logs and keys in one place. We finally have a sane story for who spent what on which model.",
    image: "https://api.dicebear.com/9.x/thumbs/svg?seed=Marcus",
    name: "Marcus Hale",
    role: "DevOps",
    company: "Brightwire",
  },
  {
    quote:
      "When a model got expensive overnight we flipped to another provider in the catalog. No redeploy drama.",
    image: "https://api.dicebear.com/9.x/thumbs/svg?seed=Riley",
    name: "Riley Santos",
    role: "Full-stack Engineer",
    company: "Quillstack",
  },
];

const firstColumn = testimonials.slice(0, 3);
const secondColumn = testimonials.slice(3, 6);
const thirdColumn = testimonials.slice(6, 9);

export function TestimonialsSection() {
  return (
    <section
      className="relative overflow-hidden py-28 text-white"
      aria-labelledby="testimonials-title"
    >
      <video
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
        src="/000labs-hero.mp4"
      />
      <div className="absolute inset-0 bg-black/80" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-5xl px-6">
        <div className="mx-auto flex max-w-sm flex-col items-center justify-center gap-4">
          <div className="flex justify-center">
            <div className="rounded-lg border border-white/15 px-4 py-1 text-sm text-muted-foreground">
              Testimonials
            </div>
          </div>

          <h2
            id="testimonials-title"
            className="text-center font-bold text-3xl tracking-tighter lg:text-4xl"
          >
            What builders say
          </h2>
          <p className="text-center text-muted-foreground text-sm">
            Teams using 000 Labs to ship with one gateway and one balance.
          </p>
        </div>

        <div
          className={cn(
            "mt-10 flex max-h-[40rem] justify-center gap-6 overflow-hidden",
            "[mask-image:linear-gradient(to_bottom,transparent,black_25%,black_75%,transparent)]",
          )}
        >
          <InfiniteSlider direction="vertical" gap={24} speed={30} speedOnHover={15}>
            {firstColumn.map((testimonial) => (
              <TestimonialsCard key={testimonial.name} testimonial={testimonial} />
            ))}
          </InfiniteSlider>
          <InfiniteSlider
            className="hidden md:block"
            direction="vertical"
            gap={24}
            speed={50}
            speedOnHover={25}
          >
            {secondColumn.map((testimonial) => (
              <TestimonialsCard key={testimonial.name} testimonial={testimonial} />
            ))}
          </InfiniteSlider>
          <InfiniteSlider
            className="hidden lg:block"
            direction="vertical"
            gap={24}
            speed={35}
            speedOnHover={17}
          >
            {thirdColumn.map((testimonial) => (
              <TestimonialsCard key={testimonial.name} testimonial={testimonial} />
            ))}
          </InfiniteSlider>
        </div>
      </div>
    </section>
  );
}

function TestimonialsCard({
  testimonial,
  className,
  ...props
}: React.ComponentProps<"figure"> & {
  testimonial: Testimonial;
}) {
  const { quote, image, name, role, company } = testimonial;
  return (
    <figure
      className={cn(
        "w-full max-w-xs rounded-3xl border border-white/12 bg-white/[0.04] p-8 shadow-lg shadow-black/40",
        className,
      )}
      {...props}
    >
      <blockquote className="text-sm leading-relaxed text-white/85">{quote}</blockquote>
      <figcaption className="mt-5 flex items-center gap-2">
        <Avatar className="size-8 rounded-full">
          <AvatarImage alt={`${name}'s profile picture`} src={image} />
          <AvatarFallback>{name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <cite className="font-medium not-italic leading-5 tracking-tight text-white">
            {name}
          </cite>
          <span className="text-muted-foreground text-sm leading-5 tracking-tight">
            {role}
            {company ? `, ${company}` : ""}
          </span>
        </div>
      </figcaption>
    </figure>
  );
}

export default TestimonialsSection;
