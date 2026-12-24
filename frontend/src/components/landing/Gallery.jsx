import Container from "../layout/Container";

const GALLERY_ITEMS = [
  {
    src: "/gallery/programming-line-art-banner-02-o.webp",
    title: "Structured Question Banks",
    caption: "Organize subject-wise multiple-choice assessments with clear marking rules.",
  },
  {
    src: "/gallery/images-3.jpeg",
    title: "Focused Exam Environment",
    caption: "Timed assessments and draft saving built for distraction-free testing.",
  },
  {
    src: "/gallery/images-4.jpeg",
    title: "Instant Academic Insights",
    caption: "Automated grading, teacher remarks, and real-time result tracking.",
  },
];

export default function Gallery() {
  return (
    <section className="bg-white py-16">
      <Container>
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Inside the Examination Workspace
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Designed for administrators, teachers, and students across every device.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {GALLERY_ITEMS.map((item) => (
            <figure
              key={item.src}
              className="overflow-hidden rounded-lg border border-slate-300 bg-white shadow-xs"
            >
              <img
                src={item.src}
                alt={item.title}
                loading="lazy"
                decoding="async"
                className="h-48 w-full object-cover"
              />
              <figcaption className="p-4">
                <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{item.caption}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}
