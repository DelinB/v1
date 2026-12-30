const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function Home() {
  return (
    <main className="h-screen w-screen overflow-hidden bg-[#f1eee7]">
      <iframe
        title="Elio Marchetti portfolio"
        src={`${basePath}/original/index.html`}
        className="h-full w-full border-0"
      />
    </main>
  );
}
