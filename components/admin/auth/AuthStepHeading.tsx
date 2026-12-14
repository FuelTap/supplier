export default function StepHeading({ title, text }: { title: string; text: string }) {
  return (
    <>
      <h1 className="text-3xl font-medium text-black md:text-4xl">{title}</h1>
      <p className="text-grey-800 mt-2 text-base leading-snug">{text}</p>
    </>
  );
}

