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
      "One API replaced integrations we spent months building individually.",
    image: "/testimonials/person-1.webp",
    name: "Maya Chen",
    role: "Staff Engineer",
    company: "Northline",
  },
  {
    quote:
      "We can switch between AI providers without rewriting our application.",
    image: "/testimonials/person-2.webp",
    name: "Jonah Reed",
    role: "Head of Platform",
    company: "Orbit Labs",
  },
  {
    quote: "Finally, we're not locked into a single AI vendor.",
    image: "/testimonials/person-3.webp",
    name: "Priya Nair",
    role: "ML Engineer",
    company: "Stackform",
  },
  {
    quote:
      "Having access to over 1,000 models from one place changes everything.",
    image: "/testimonials/person-4.webp",
    name: "Alex Ortiz",
    role: "Founding Engineer",
    company: "Harbor AI",
  },
  {
    quote: "Integration used to be the bottleneck. Now it's the easiest part.",
    image: "/testimonials/person-5.webp",
    name: "Samira Okonkwo",
    role: "CTO",
    company: "Lumen Desk",
  },
  {
    quote:
      "We can test different models without rebuilding our infrastructure.",
    image: "/testimonials/person-6.webp",
    name: "Chris Vogel",
    role: "Backend Lead",
    company: "Fieldnote",
  },
  {
    quote: "One connection, multiple providers, and far less complexity.",
    image: "/testimonials/person-7.webp",
    name: "Elena Park",
    role: "Product Manager",
    company: "Canvasly",
  },
  {
    quote:
      "We have the flexibility to choose the right model for every task.",
    image: "/testimonials/person-8.webp",
    name: "Marcus Hale",
    role: "DevOps",
    company: "Brightwire",
  },
  {
    quote:
      "This is how accessing AI models should have worked from the beginning.",
    image: "/testimonials/person-9.webp",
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
        "w-full max-w-xs rounded-[6px] border border-white/10 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.08),rgba(255,255,255,0.01)_75%),linear-gradient(#0a0a0c,#050506)] p-6",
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
