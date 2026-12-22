/**
 * Loading screens with the same measures as the real pages, so nothing jumps
 * when the content arrives. Keep each one in step with its page.
 */
const block = "animate-pulse rounded bg-white/10";
const soft = "animate-pulse rounded bg-white/5";

function VideoCards({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="overflow-hidden rounded-xl border border-white/10">
          <div className="aspect-video animate-pulse bg-white/10" />
          <div className="space-y-2 p-3 sm:space-y-3 sm:p-5">
            <div className={`h-3 w-1/2 ${soft}`} />
            <div className={`h-9 sm:h-12 ${block}`} />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Horizontal row of cards on phones, a grid on larger screens (Home). */
function CardStrip({ columns }: { columns: string }) {
  return (
    <div className={`-mx-6 flex gap-3 overflow-hidden px-6 pb-2 sm:mx-0 sm:grid sm:gap-4 sm:px-0 sm:pb-0 ${columns}`}>
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="w-[72%] shrink-0 overflow-hidden rounded-xl border border-white/10 sm:w-auto">
          <div className="aspect-video animate-pulse bg-white/10" />
          <div className="space-y-2 p-3 sm:p-4">
            <div className={`h-3 w-1/3 ${soft}`} />
            <div className={`h-10 ${block}`} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function HomeEditorialSkeleton() {
  return (
    <div aria-hidden="true" className="border-t border-white/10">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-10 md:py-14 xl:grid-cols-[2fr_1fr]">
        <div className="min-w-0">
          <div className={`mb-5 h-8 w-48 md:h-9 ${block}`} />
          <CardStrip columns="sm:grid-cols-3 sm:[&>*:nth-child(4)]:hidden" />
        </div>
        <div className="min-w-0">
          <div className={`mb-5 h-8 w-56 md:h-9 ${block}`} />
          <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-1">
            {[0, 1, 2].map((item) => <div key={item} className={`h-20 rounded-xl ${soft} ${item ? "" : "sm:col-span-2 xl:col-span-1"}`} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

export function HomeFreshSkeleton() {
  return (
    <div aria-hidden="true" className="border-t border-white/10">
      <div className="mx-auto max-w-7xl px-6 py-10 md:py-14">
        <div className={`h-8 w-64 md:h-9 ${block}`} />
        <div className={`mt-1 mb-5 h-10 w-72 max-w-full sm:h-5 ${soft}`} />
        <CardStrip columns="sm:grid-cols-2 lg:grid-cols-4" />
      </div>
    </div>
  );
}

/** /watch: cover, eras and collections. */
export function WatchSkeleton() {
  return (
    <main aria-busy="true" className="min-h-screen bg-transparent text-white">
      <section className="min-h-[560px] md:min-h-[clamp(650px,80svh,900px)]">
        <div className="mx-auto max-w-7xl px-6 pt-28 pb-20 md:py-36">
          <div className={`h-3 w-56 ${soft}`} />
          <div className={`mt-9 h-28 max-w-2xl md:h-48 ${block}`} />
          <div className={`mt-8 h-16 max-w-xl ${soft}`} />
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-6 pb-20">
        <div className={`mb-8 h-10 w-56 ${block}`} />
        <VideoCards />
      </div>
    </main>
  );
}

/** Pages with a title and a grid of videos (/watch/[collection] and a member's videos). */
export function VideoListSkeleton() {
  return (
    <main aria-busy="true" className="min-h-screen bg-transparent text-white">
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className={`mb-5 h-4 w-40 ${soft}`} />
        <div className={`h-12 max-w-xl md:h-[4.5rem] ${block}`} />
        <div className={`mt-6 h-16 max-w-2xl md:h-8 ${soft}`} />
        <div className={`mt-9 h-14 ${soft}`} />
        <div className={`mt-6 mb-5 h-10 sm:mt-10 ${soft}`} />
        <div className={`mb-8 h-10 ${soft}`} />
        <VideoCards />
      </section>
    </main>
  );
}

export function VideoPageSkeleton() {
  return (
    <main aria-busy="true" className="min-h-screen bg-transparent text-white">
      <section className="mx-auto max-w-6xl px-6 pb-14 sm:pt-8">
        <div className="-mx-6 aspect-video animate-pulse bg-white/10 sm:mx-0 sm:rounded-xl" />
        <div className={`mt-5 h-16 max-w-3xl md:h-10 ${block}`} />
        <div className={`mt-3 h-4 w-40 ${soft}`} />
        <div className={`mt-5 h-10 max-w-md ${soft}`} />
        <div className={`mt-4 h-10 w-56 ${soft}`} />
        <div className={`mt-10 h-40 ${soft}`} />
      </section>
    </main>
  );
}

/** Pages that start with a small label and a large title. */
export function PageSkeleton() {
  return (
    <main aria-busy="true" className="min-h-screen bg-transparent text-white">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className={`mb-5 h-4 w-48 ${soft}`} />
        <div className={`h-10 max-w-md md:h-16 ${block}`} />
        <div className={`mt-4 h-12 max-w-2xl ${soft}`} />
        <div className="mt-14 space-y-3">
          {[0, 1, 2, 3].map((item) => <div key={item} className={`h-24 rounded-xl ${soft}`} />)}
        </div>
      </div>
    </main>
  );
}
