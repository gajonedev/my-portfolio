/** "Application mobile", "Serveur commun" → "Application mobile, serveur commun". */
export const enumerate = (items: readonly string[]) =>
  items
    .map((item, index) =>
      // acronyms keep their capitals: API, IoT
      index && /^\p{Lu}\p{Ll}+($|[\s-])/u.test(item) ? item[0].toLowerCase() + item.slice(1) : item,
    )
    .join(", ");

/**
 * French typography: curly apostrophes, and no line may start with the mark
 * that closes a sentence.
 */
export const typeset = (text: string) =>
  text
    .replace(/(\p{L})'(?=\p{L})/gu, "$1’")
    .replace(/(?<=[\p{L}\p{N}»)%’]) ([?!:;»])(?=[\s<]|$)/gu, "\u00a0$1")
    .replace(/« /g, "«\u00a0");
