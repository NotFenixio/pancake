import { twMerge } from "tailwind-merge";

export const AnimatedPancake = () => {
  const text = "Pancake";
  const letters = text.split("");

  return (
    <span className="roboto-flex text-xl font-semibold text-amber-800 dark:text-amber-600">
      {letters.map((letter, index) => (
        <span
          key={index}
          className="animate-pancake-letter"
          style={{
            // Stagger the animation by 0.1s per letter
            animationDelay: `${index * 0.1}s`,
          }}
        >
          {letter}
        </span>
      ))}
    </span>
  );
};