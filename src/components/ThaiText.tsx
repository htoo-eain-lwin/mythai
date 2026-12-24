/** A sentence with its Thai parts in the Thai font. */
export const ThaiText = ({ text }: { text: string }) =>
  text.split(/([\u0E00-\u0E7F◌]+)/).map((part, index) =>
    /[\u0E00-\u0E7F]/.test(part) ? (
      <span key={index} lang="th" className="font-thai text-[1.25em] leading-none font-semibold">
        {part}
      </span>
    ) : (
      part
    ),
  )
